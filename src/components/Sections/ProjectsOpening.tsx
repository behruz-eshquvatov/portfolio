"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { stack } from "@/data/portfolio";
import { bindNoiseReveal, NoiseReveal } from "@/components/NoiseReveal/NoiseReveal";
import { categoryFillRate, categorySelectionTravel } from "./stackTiming";
import s from "./ProjectsOpening.module.scss";

const ringCount = 6;
// Align the opening track with the point where the last highlight starts to clear.
const handoffLead = categorySelectionTravel / stack.length * (1 - 1 / categoryFillRate);
const ringLaunchDuration = 360;
const titleRevealInset = 16;
const clampProgress = (value: number) => Math.max(0, Math.min(1, value));

export function ProjectsOpening({ children }: { children: ReactNode }) {
  const opening = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLElement>(null);

  useEffect(() => {
    const container = opening.current!;
    const scrollTrack = track.current!;
    const scene = backdrop.current!;
    const content = intro.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 450px)");
    const stackMotion = window.matchMedia("(min-height: 500px)");
    const stackSequence = document.querySelector("#stack [data-stack-sequence]");
    const heading = content.querySelector<HTMLElement>('[data-noise-reveal="manual"]')!;
    const titleReveal = bindNoiseReveal(heading);
    let frame = 0;
    let launchStarted: number | null = null;

    function render(time: number) {
      frame = 0;
      const bounds = scrollTrack.getBoundingClientRect();
      const viewport = scene.getBoundingClientRect();
      const travel = bounds.height - viewport.height;
      if (travel <= 0) return;

      const canOpen = !stackMotion.matches || !stackSequence || stackSequence.hasAttribute("data-stack-complete");
      const scrollProgress = canOpen ? clampProgress((viewport.top - bounds.top) / travel) : 0;
      // If a scroll jump crossed the handoff, ease into its current position from zero.
      launchStarted = scrollProgress > 0 ? (launchStarted ?? time) : null;
      const launch = launchStarted === null ? 0 : clampProgress((time - launchStarted) / ringLaunchDuration);
      const progress = scrollProgress * launch ** 2 * (3 - 2 * launch);
      const { width, height } = viewport;
      const bandWidth = Math.max(42, Math.min(width * .108, 186));
      const bandDepth = bandWidth * ringCount;
      const coverage = Math.hypot(width / 2, height);
      const endRadius = coverage * 1.04 + bandDepth;
      const radius = endRadius * (.22 * progress + .78 * progress ** 1.65);
      const headingBounds = heading.getBoundingClientRect();
      const revealDistance = Math.max(160, headingBounds.height * 2.6);
      const titleEdgeDistance = Math.hypot(headingBounds.width / 2, viewport.bottom - headingBounds.top);
      const viewportReveal = (window.innerHeight - headingBounds.bottom - titleRevealInset) / revealDistance;
      const ringReveal = (radius - bandDepth - titleEdgeDistance) / revealDistance;

      // Match the text clip to the rings until the outer circle covers the stage.
      const introClip = radius < coverage
        ? `circle(var(--ring-radius) at center ${viewport.bottom - content.getBoundingClientRect().top}px)`
        : "none";
      container.style.setProperty("--ring-radius", `${radius.toFixed(1)}px`);
      container.style.setProperty("--ring-band-width", `${bandWidth.toFixed(1)}px`);
      content.style.setProperty("--intro-clip", introClip);
      titleReveal.paint(Math.min(viewportReveal, ringReveal));
      if (launchStarted !== null && launch < 1) schedule();
    }

    function schedule() {
      if (!frame && motion.matches) frame = requestAnimationFrame(render);
    }

    function sync() {
      container.toggleAttribute("data-animated", motion.matches);
      if (motion.matches) schedule();
      else {
        launchStarted = null;
        titleReveal.reset();
      }
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(scene);
    const handoff = new MutationObserver(schedule);
    if (stackSequence) handoff.observe(stackSequence, { attributes: true, attributeFilter: ["data-stack-complete"] });
    motion.addEventListener("change", sync);
    window.addEventListener("scroll", schedule, { passive: true });
    sync();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      handoff.disconnect();
      motion.removeEventListener("change", sync);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  return (
    <div className={s.opening} ref={opening} style={{ "--stack-handoff": `${handoffLead}svh` } as CSSProperties}>
      <div className={s.track} ref={track} aria-hidden="true">
        <div className={s.backdrop} ref={backdrop} />
        <div className={s.rings} />
      </div>
      <header className={s.intro} ref={intro}>
        <h2 className={s.heading} id="projects-title">
          <NoiseReveal mode="manual" text="Selected projects" />
        </h2>
        {children}
      </header>
    </div>
  );
}
