"use client";

import { sitePath } from "@/sitePath";
import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { MediaCaption } from "../MediaCaption/MediaCaption";
import { profile } from "@/data/portfolio";
import { makeTilePattern, paintTileField, type FieldBounds, type TileDirection } from "./TileField";
import { createTileHover } from "./tileHover";
import { paintSlideProgress } from "./slideProgress";
import s from "./VoxelPortrait.module.scss";

const photos = Array.from({ length: 6 }, (_, index) => sitePath(`/hero/hero_photo_${index + 1}.webp`));
const leftPhotos = [0, 1, 2, 3];
const bottomPhoto = [3];
const progressSlot = 1;
const photoInterval = 5400;
const transitionDuration = 1200;
const revealStagger = 240;
const revealColors = ["#92ed36", "#eff4d5", "#20623e", "#183027"];
const layerDelay = 0.075;
const PortraitClock = createContext<RefObject<number | null> | null>(null);

export function PortraitSequence({ children }: { children: ReactNode }) {
  const clock = useRef<number | null>(null);
  return <PortraitClock.Provider value={clock}>{children}</PortraitClock.Provider>;
}

export function PortraitField({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const startingPhotos = wide ? bottomPhoto : leftPhotos;
  const columns = wide ? 41 : 40;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const slideProgressRef = useRef<HTMLDivElement>(null);
  const [captionPhotos, setCaptionPhotos] = useState(startingPhotos);
  const portraitClock = useContext(PortraitClock);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const field = fieldRef.current!;
    const slideProgress = slideProgressRef.current;
    const ctx = canvas.getContext("2d");
    const original = document.createElement("canvas");
    const scene = original.getContext("2d");
    if (!ctx || !scene) return;
    const startedAt = portraitClock ? (portraitClock.current ??= performance.now()) : performance.now();

    const pattern = makeTilePattern(scene);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const cards = Array.from(field.querySelectorAll<HTMLElement>(`.${s.card}`));
    const tileFields = Array.from(field.querySelectorAll<HTMLElement>("[data-direction]"));
    const fieldMotion = tileFields.map(element => ({
      direction: element.dataset.direction as TileDirection,
      rewind: element.hasAttribute("data-rewind"),
    }));
    let photoBounds: FieldBounds[] = [];
    let tileBounds: FieldBounds[] = [];
    let interactiveClip = new Path2D();
    let layoutDirty = true;
    let shownPhotos = startingPhotos;
    let visible = false, frame = 0, lastTime = 0, clock = 0;
    let width = 0, height = 0, scale = 1;
    let photoFocus = 0.5;
    const hover = createTileHover();
    const images = photos.map(src => {
      const img = new window.Image();
      img.onload = schedule;
      img.src = src;
      return img;
    });

    function paintPhoto(slot: number, index: number, progress: number) {
      const img = images[index];
      const bounds = photoBounds[slot];
      if (!img.naturalWidth || !scene || !bounds || progress <= 0) return;
      if (!cards[slot].dataset.painted) cards[slot].dataset.painted = "true";
      const { left, top, width: w, height: h } = bounds;
      if (!w || !h) return;
      const right = left + w;
      const bottom = top + h;
      const growth = (delay: number) => {
        const t = Math.max(0, Math.min(1, (progress - delay) / (1 - revealColors.length * layerDelay)));
        return t * t * (3 - 2 * t);
      };
      if (progress < 1) {
        revealColors.forEach((color, layer) => {
          const size = growth(layer * layerDelay);
          scene.fillStyle = color;
          scene.fillRect(right - w * size, bottom - h * size, w * size, h * size);
        });
      }
      const size = growth(revealColors.length * layerDelay);
      const ratio = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const sw = w / ratio, sh = h / ratio;
      if (size > 0) {
        scene.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * photoFocus, sw, sh,
          right - w * size, bottom - h * size, w * size, h * size);
      }
    }

    function draw(time: number) {
      frame = 0;
      if (!ctx || !scene || !width || !height) return;
      const elapsed = lastTime ? Math.min(time - lastTime, 80) : 0;
      lastTime = time;
      clock += motion.matches ? 0 : elapsed;
      if (layoutDirty) readLayout();
      scene.clearRect(0, 0, width, height);
      tileBounds.forEach((bounds, index) => {
        if (!bounds.width || !bounds.height) return;
        paintTileField(scene, bounds, fieldMotion[index], motion.matches ? 0 : clock, columns, pattern);
      });
      const settledPhotos = cards.map((_, slot) => {
        const delay = wide ? 0 : (leftPhotos.length - 1 - slot) * revealStagger;
        const t = motion.matches ? 0 : Math.max(0, time - startedAt - delay);
        const cycle = Math.floor(t / photoInterval);
        const phase = t % photoInterval;
        const index = (startingPhotos[slot] + cycle) % photos.length;
        const reveal = cycle ? Math.min(1, phase / transitionDuration) : 1;
        if (slideProgress && slot === progressSlot) {
          paintSlideProgress(slideProgress, phase, photoInterval, cycle ? transitionDuration : 0);
        }
        if (!images[index].naturalWidth) {
          paintPhoto(slot, shownPhotos[slot], 1);
          return shownPhotos[slot];
        }
        if (reveal < 1) {
          const previous = (index + photos.length - 1) % photos.length;
          const outgoing = images[previous].naturalWidth ? previous : shownPhotos[slot];
          paintPhoto(slot, outgoing, 1);
          paintPhoto(slot, index, reveal);
          return outgoing;
        }
        paintPhoto(slot, index, reveal);
        return index;
      });
      if (settledPhotos.some((index, slot) => index !== shownPhotos[slot])) {
        shownPhotos = settledPhotos;
        setCaptionPhotos(settledPhotos);
      }
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(original, 0, 0, width, height);

      if (tileBounds[0]?.width) {
        hover.paint(ctx, original, width, height, scale, tileBounds[0].width / columns, elapsed / 1000, interactiveClip);
      }
      if (!motion.matches) schedule();
    }

    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function resize() {
      width = field.clientWidth;
      height = field.clientHeight;
      layoutDirty = true;
      scale = Math.min(window.devicePixelRatio, 2);
      for (const buffer of [canvas, original]) {
        buffer.width = Math.ceil(width * scale);
        buffer.height = Math.ceil(height * scale);
      }
      ctx?.setTransform(scale, 0, 0, scale, 0, 0);
      scene?.setTransform(scale, 0, 0, scale, 0, 0);
      schedule();
    }
    function readLayout() {
      const fieldBounds = field.getBoundingClientRect();
      photoFocus = parseFloat(getComputedStyle(field).getPropertyValue("--photo-focus")) / 100;
      function relativeBounds(element: Element): FieldBounds {
        const { left, top, width, height } = element.getBoundingClientRect();
        return { left: left - fieldBounds.left, top: top - fieldBounds.top, width, height };
      }
      photoBounds = cards.map(card => relativeBounds(card.querySelector("img")!));
      tileBounds = tileFields.map(relativeBounds);
      if (slideProgress) {
        const bar = slideProgress.getBoundingClientRect();
        let right = bar.right;
        for (const card of cards) {
          const bounds = card.getBoundingClientRect();
          if (bounds.top < bar.bottom && bounds.bottom > bar.top && bounds.right > bar.left) {
            right = Math.min(right, Math.max(bar.left, bounds.left));
          }
        }
        slideProgress.style.setProperty("--progress-clip", `${bar.right - right}px`);
      }
      interactiveClip = new Path2D();
      for (const { left, top, width, height } of [...tileBounds, ...photoBounds]) {
        interactiveClip.rect(left, top, width, height);
      }
      layoutDirty = false;
    }
    function scroll() {
      layoutDirty = true;
      leave();
      schedule();
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || motion.matches) return;
      if (event.target instanceof Element && event.target.closest(`.${s.caption}`)) {
        leave();
        return;
      }
      const rect = field.getBoundingClientRect();
      if (layoutDirty) readLayout();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const overTiles = [...tileBounds, ...photoBounds].some(({ left, top, width, height }) =>
        x >= left && x < left + width && y >= top && y < top + height);
      if (!overTiles) {
        leave();
        return;
      }
      hover.move(x, y);
    }
    function leave() { hover.leave(); }
    function reset() {
      cancelAnimationFrame(frame);
      frame = lastTime = 0;
      hover.reset();
      schedule();
    }
    const size = new ResizeObserver(resize);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      reset();
    });
    size.observe(field);
    view.observe(field);
    motion.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    window.addEventListener("scroll", scroll, { passive: true });
    field.addEventListener("pointermove", move);
    field.addEventListener("pointerleave", leave);
    field.addEventListener("pointercancel", leave);
    return () => {
      size.disconnect();
      view.disconnect();
      images.forEach(img => { img.onload = null; });
      motion.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
      window.removeEventListener("scroll", scroll);
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerleave", leave);
      field.removeEventListener("pointercancel", leave);
      cancelAnimationFrame(frame);
    };
  }, [startingPhotos, columns, portraitClock, wide]);

  return (
    <div className={wide ? `${s.field} ${s.wide}` : s.field} ref={fieldRef}>
      {children}
      <canvas className={s.tiles} ref={canvasRef} aria-hidden="true" />
      {!wide && <div ref={slideProgressRef} className={s.slideProgress} aria-hidden="true" />}
      <div className={s.photoColumns}>
        {startingPhotos.map((index, slot) => (
          <div key={index} className={s.photoColumn}>
            <div className={s.card}>
              <Image className={s.photo} src={photos[index]} alt={!wide && slot === 0 ? `Portraits of ${profile.name}` : ""}
                width={864} height={1152} unoptimized preload={!wide} />
              <MediaCaption className={s.caption} number={captionPhotos[slot] + 1} label={profile.name} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
