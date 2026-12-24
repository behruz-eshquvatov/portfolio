import gsap from "gsap";
import { useCallback, useLayoutEffect, useRef, type PointerEvent, type WheelEvent } from "react";

function measureTrack(rail: HTMLDivElement, projectCount: number) {
  const cards = Array.from(rail.children) as HTMLElement[];
  const stops = cards.map(card => card.offsetLeft);
  const width = stops[projectCount];
  // Recenter in the gap so the first project's links are active as it comes into view.
  const previous = cards[projectCount - 1];
  const start = (stops[projectCount - 1] + previous.offsetWidth + width) / 2;
  return { width, stops, wrap: gsap.utils.wrap(start, start + width) };
}

function nearestStop(stops: number[], position: number) {
  return stops.reduce((nearest, stop) => Math.abs(stop - position) < Math.abs(nearest - position) ? stop : nearest);
}

export function useProjectCarousel(projectCount: number) {
  const track = useRef<HTMLDivElement>(null);
  const layout = useRef<ReturnType<typeof measureTrack> | null>(null);
  const slide = useRef(0);
  const drag = useRef<{ pointerId: number; x: number; time: number; velocity: number } | null>(null);

  const stopSlide = useCallback(() => {
    cancelAnimationFrame(slide.current);
    slide.current = 0;
  }, []);

  const slideTo = useCallback((rail: HTMLDivElement, target: number) => {
    const geometry = layout.current;
    if (!geometry?.width) return;
    const { wrap } = geometry;
    const start = rail.scrollLeft;
    stopSlide();

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      rail.scrollLeft = wrap(target);
      return;
    }

    const started = performance.now();
    const distance = target - start;
    const duration = gsap.utils.clamp(280, 720, Math.abs(distance) / 0.9);
    function step(now: number) {
      const progress = Math.min(1, Math.max(0, (now - started) / duration));
      const eased = 1 - (1 - progress) ** 3;
      rail.scrollLeft = wrap(start + distance * eased);
      slide.current = progress < 1 ? requestAnimationFrame(step) : 0;
    }
    slide.current = requestAnimationFrame(step);
  }, [stopSlide]);

  useLayoutEffect(() => {
    const rail = track.current;
    if (!rail || projectCount === 0) return;

    layout.current = measureTrack(rail, projectCount);
    rail.scrollLeft = layout.current.width;

    let settleTimer = 0;
    const settle = () => {
      window.clearTimeout(settleTimer);
      const geometry = layout.current;
      if (!geometry?.width || slide.current || drag.current || rail.contains(document.activeElement)) return;
      const position = geometry.wrap(rail.scrollLeft);
      if (Math.abs(position - rail.scrollLeft) > 1) rail.scrollLeft = position;
      const target = nearestStop(geometry.stops, position);
      if (Math.abs(target - position) > 1) slideTo(rail, target);
    };
    const queueSettle = () => {
      window.clearTimeout(settleTimer);
      if (!slide.current && !drag.current) settleTimer = window.setTimeout(settle, 150);
    };
    const observer = new ResizeObserver(() => {
      const previousWidth = layout.current?.width ?? 0;
      const geometry = measureTrack(rail, projectCount);
      layout.current = geometry;
      if (geometry.width === previousWidth || !geometry.width) return;
      stopSlide();
      rail.scrollLeft = previousWidth ? geometry.wrap(rail.scrollLeft * geometry.width / previousWidth) : geometry.width;
    });
    observer.observe(rail);
    observer.observe(rail.children[0]);
    rail.addEventListener("scroll", queueSettle, { passive: true });
    rail.addEventListener("scrollend", settle);

    return () => {
      stopSlide();
      window.clearTimeout(settleTimer);
      observer.disconnect();
      rail.removeEventListener("scroll", queueSettle);
      rail.removeEventListener("scrollend", settle);
    };
  }, [projectCount, slideTo, stopSlide]);

  function move(direction: -1 | 1) {
    const rail = track.current;
    const geometry = layout.current;
    if (!rail || !geometry?.width) return;
    const { width, stops, wrap } = geometry;
    const position = wrap(rail.scrollLeft);
    rail.scrollLeft = position;
    const left = direction > 0
      ? stops.find(stop => stop > position + 2) ?? 2 * width
      : stops.findLast(stop => stop < position - 2) ?? width;
    slideTo(rail, left);
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    const activeDrag = drag.current;
    if (activeDrag?.pointerId !== event.pointerId) return;
    const rail = event.currentTarget;
    drag.current = null;
    delete rail.dataset.dragging;
    const flicked = event.type === "pointerup" && event.timeStamp - activeDrag.time < 80;
    const glide = flicked ? gsap.utils.clamp(-240, 240, activeDrag.velocity * 140) : 0;
    const geometry = layout.current;
    if (!geometry?.width) return;
    const target = nearestStop(geometry.stops, rail.scrollLeft + glide);
    if (Math.abs(target - rail.scrollLeft) > 1) slideTo(rail, target);
  }

  function onWheel(event: WheelEvent<HTMLDivElement>) {
    if (event.deltaX || event.shiftKey) stopSlide();
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    stopSlide();
    if (event.pointerType !== "mouse" || event.button !== 0 || (event.target as Element).closest("a, button")) return;
    const rail = event.currentTarget;
    drag.current = { pointerId: event.pointerId, x: event.clientX, time: event.timeStamp, velocity: 0 };
    rail.dataset.dragging = "true";
    rail.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const activeDrag = drag.current;
    const geometry = layout.current;
    if (activeDrag?.pointerId === event.pointerId && geometry?.width) {
      const rail = event.currentTarget;
      const distance = activeDrag.x - event.clientX;
      rail.scrollLeft = geometry.wrap(rail.scrollLeft + distance);
      activeDrag.velocity = distance / Math.max(8, event.timeStamp - activeDrag.time);
      activeDrag.x = event.clientX;
      activeDrag.time = event.timeStamp;
    }
  }

  return {
    track,
    move,
    trackEvents: {
      onWheel,
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
      onLostPointerCapture: finishDrag,
    },
  };
}
