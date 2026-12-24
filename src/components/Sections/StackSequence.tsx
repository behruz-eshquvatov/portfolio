"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { bindNoiseReveal } from "@/components/NoiseReveal/NoiseReveal";
import { paintScrollHighlight, ScrollHighlight } from "@/components/ScrollHighlight/ScrollHighlight";
import { categoryFillRate, categoryRevealTravel, categorySelectionTravel } from "./stackTiming";
import s from "./Skills.module.scss";

// The first 80svh of the category track reveals the text before selection.
const revealShare = categoryRevealTravel / (categoryRevealTravel + categorySelectionTravel);
const stackBand = { bandWidth: 110, bandRatio: .24 };

export function StackSequence({ title, gallery, children }: {
  title: ReactNode;
  gallery: ReactNode;
  children: ReactNode;
}) {
  const sequence = useRef<HTMLDivElement>(null);
  const titleBar = useRef<HTMLElement>(null);
  const categories = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sequence.current!;
    const header = titleBar.current!;
    const titleText = header.querySelector<HTMLElement>('[data-noise-reveal="manual"]')!;
    const titleReveal = bindNoiseReveal(titleText, stackBand);
    const track = categories.current!;
    const scene = track.firstElementChild as HTMLElement;
    const groups = Array.from(scene.querySelectorAll("article"));
    const labels = Array.from(scene.querySelectorAll<HTMLElement>('[data-noise-reveal="manual"]'));
    const labelReveals = labels.map(label => bindNoiseReveal(label, stackBand));
    let labelsSettled = false;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 500px)");
    let frame = 0;
    let active = -1;
    let endingStack = false;
    let slots: HTMLLIElement[] = [];
    let pointer: { x: number; y: number } | null = null;

    function clearActive() {
      const group = groups[active];
      group?.removeAttribute("data-state");
      group?.removeAttribute("data-progress-active");
      group?.removeAttribute("data-sweeping");
      active = -1;
      endingStack = false;
      slots = [];
    }

    function finishSweep(event: AnimationEvent) {
      const group = groups[active];
      if (event.pseudoElement !== "::before" || !group?.hasAttribute("data-sweeping")
        || event.target !== group.querySelector("h3")) return;
      if (endingStack) section.setAttribute("data-stack-complete", "");
      clearActive();
      schedule();
    }

    function update() {
      frame = 0;
      const titleTop = section.getBoundingClientRect().top;
      const headerBounds = header.getBoundingClientRect();
      const revealLine = window.innerHeight * .84;
      // Start at the same viewport line as About and finish at the sticky inset.
      const titleInset = parseFloat(getComputedStyle(header).top);
      const titleOffset = titleText.getBoundingClientRect().top - headerBounds.top;
      const titleTravel = Math.max(1, revealLine - titleInset - titleOffset);
      titleReveal.paint(1 - (titleTop - titleInset) / titleTravel);

      const sticky = scene.getBoundingClientRect();
      if (sticky.top > window.innerHeight * .9 || sticky.bottom < window.innerHeight * .1) {
        // Direct navigation can skip the stack animation entirely.
        section.toggleAttribute("data-stack-complete", sticky.bottom < window.innerHeight * .1);
        clearActive();
        pointer = null;
        return;
      }
      const bounds = track.getBoundingClientRect();
      const travel = bounds.height - sticky.height;
      if (travel <= 0) return;
      const scrollProgress = (sticky.top - bounds.top) / travel;
      // Let the category sweep begin on entry, before the category panel pins.
      const firstLabelOffset = labels[0].getBoundingClientRect().top - sticky.top;
      const categoryInset = titleInset + headerBounds.height;
      const revealLead = Math.max(0, revealLine - categoryInset - firstLabelOffset);
      const categoryTravel = categoryInset - bounds.top;
      const intro = (categoryTravel + revealLead) / (travel * revealShare + revealLead);
      const revealing = intro < 1;
      if (revealing || !labelsSettled) {
        labelReveals.forEach((label, index) => {
          label.paint((intro - index * .12) / .64);
        });
        labelsSettled = !revealing;
      }
      if (revealing) {
        section.removeAttribute("data-stack-complete");
        clearActive();
        return;
      }

      const progress = (scrollProgress - revealShare) / (1 - revealShare) * groups.length;
      const index = Math.max(0, Math.min(groups.length - 1, Math.floor(progress)));
      const fill = Math.min(1, Math.max(0, progress - index) * categoryFillRate);
      const lastHighlightFull = index === groups.length - 1 && fill === 1;
      if (!lastHighlightFull) {
        section.removeAttribute("data-stack-complete");
        if (endingStack) {
          groups[active].removeAttribute("data-sweeping");
          endingStack = false;
        }
      }
      if (endingStack || section.hasAttribute("data-stack-complete")) return;

      if (active !== -1 && index !== active) {
        groups[active].setAttribute("data-sweeping", "");
        return;
      }
      if (index !== active) {
        active = index;
        groups.forEach((group, i) => {
          group.toggleAttribute("data-progress-active", i === index);
          group.dataset.state = i === index ? "active" : i < index ? "filled" : "pending";
        });
        slots = Array.from(groups[index].querySelectorAll("li"));
      }
      groups[active].removeAttribute("data-sweeping");
      paintScrollHighlight(groups[index], fill);
      if (lastHighlightFull) {
        endingStack = true;
        groups[index].setAttribute("data-sweeping", "");
        return;
      }

      // Measure the stationary anchors so the moving icons never chase their own transforms.
      const anchors = pointer ? slots.map(slot => slot.getBoundingClientRect()) : [];
      if (!pointer) {
        slots.forEach(slot => slot.style.removeProperty("--pull"));
        return;
      }
      const mouse = pointer;
      anchors.forEach(({ x, y, width }, i) => {
        const dx = mouse.x - (x + width / 2);
        const dy = mouse.y - (y + width / 2);
        const distance = Math.hypot(dx, dy);
        const radius = width * 2.4;
        const pull = Math.max(0, 1 - distance / radius) ** 2;
        slots[i].style.setProperty("--pull", `${dx * pull}px ${dy * pull}px`);
      });
    }

    function schedule() {
      if (!frame && motion.matches) frame = requestAnimationFrame(update);
    }

    function move(event: PointerEvent) {
      if (!motion.matches || event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    }

    function reset() {
      pointer = null;
      schedule();
    }

    function sync() {
      section.toggleAttribute("data-animated", motion.matches);
      cancelAnimationFrame(frame);
      frame = 0;
      if (motion.matches) {
        update();
      } else {
        clearActive();
        section.removeAttribute("data-stack-complete");
        titleReveal.reset();
        labelReveals.forEach(label => label.reset());
        labelsSettled = false;
      }
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(section);
    resize.observe(scene);
    scene.addEventListener("animationend", finishSweep);
    scene.addEventListener("pointermove", move);
    scene.addEventListener("pointerleave", reset);
    scene.addEventListener("pointercancel", reset);
    window.addEventListener("scroll", schedule, { passive: true });
    motion.addEventListener("change", sync);
    sync();
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      scene.removeEventListener("animationend", finishSweep);
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerleave", reset);
      scene.removeEventListener("pointercancel", reset);
      window.removeEventListener("scroll", schedule);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={sequence} className={s.sequence} data-stack-sequence="" style={{
      "--category-track-height": `${100 + categoryRevealTravel + categorySelectionTravel}svh`,
    } as CSSProperties}>
      <div className={s.titleTrack}>
        <header ref={titleBar} className={s.titleBar}><h2>{title}</h2></header>
      </div>
      {gallery}
      <div ref={categories} className={s.categories}>
        <ScrollHighlight className={s.scene}>{children}</ScrollHighlight>
      </div>
    </div>
  );
}
