"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./NoiseReveal.module.scss";

type Band = { bandWidth?: number; bandRatio?: number };

type ScrollSettings = Band & {
  /** Fraction of the viewport measured from the top. */
  startAt?: number;
  /** Scroll distance in pixels. The default scales with viewport height. */
  distance?: number;
  /** Extra scroll distance before the first line, and between successive lines. */
  delay?: number;
  stagger?: number;
};

type NoiseRevealProps = {
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  className?: string;
} & (
  | { mode: "manual"; text: string }
  | ({ mode?: "scroll" } & ScrollSettings & (
    | { text: string; children?: never }
    | { text?: never; children: ReactNode }
  ))
);

type Word = { element: HTMLElement; left: number; width: number };
type Line = { top: number; left: number; right: number; words: Word[] };

// The 2048px mask has a 128px dithered edge centered at x = 1024.
const maskCenter = 1024;
const halfEdge = 64;
const clampProgress = (value: number) => Math.max(0, Math.min(1, value));

function maskOffset(front: number, word: Word) {
  const local = Math.max(-halfEdge, Math.min(word.width + halfEdge, front - word.left));
  return `${Math.round(local - maskCenter)}px`;
}

function paintLine(line: Line, progress: number, { bandWidth = 184, bandRatio = .21 }: Band) {
  const width = line.right - line.left;
  const band = Math.min(bandWidth, width * bandRatio);
  const front = line.left - halfEdge + progress * (width + halfEdge * 2 + band);
  for (const word of line.words) {
    word.element.style.setProperty("--green-mask-x", maskOffset(front, word));
    word.element.style.setProperty("--ink-mask-x", maskOffset(front - band, word));
    word.element.toggleAttribute("data-noise-revealed", progress >= 1);
  }
}

/** Drive a manual reveal from an existing timeline using a progress value from 0 to 1. */
export function bindNoiseReveal(element: HTMLElement, band: Band = {}) {
  const word = element.querySelector<HTMLElement>("[data-noise-word]");
  const supported = CSS.supports("mask-image", 'url("/textures/about-dither.png")');

  return {
    paint(progress: number) {
      if (!supported || !word) return;
      const width = word.getBoundingClientRect().width;
      paintLine({ top: 0, left: 0, right: width, words: [{ element: word, left: 0, width }] },
        clampProgress(progress), band);
      element.setAttribute("data-noise-active", "");
    },
    reset() {
      element.removeAttribute("data-noise-active");
    },
  };
}

export function NoiseRevealWord({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <span className={s.word} data-noise-word="">
      {children ?? text}
      <span className={s.green} aria-hidden="true">{text}</span>
      <span className={s.ink} aria-hidden="true">{text}</span>
    </span>
  );
}

export function NoiseReveal(props: NoiseRevealProps) {
  const { as: Tag = "span", className, mode = "scroll", text } = props;
  const root = useRef<HTMLElement | null>(null);
  const settings: ScrollSettings = props.mode === "manual" ? {} : props;
  const { startAt = .84, distance, delay = 0, stagger = 0, bandWidth, bandRatio } = settings;

  useEffect(() => {
    const element = root.current;
    if (!element || mode === "manual" || !CSS.supports("mask-image", 'url("/textures/about-dither.png")')) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lines: Line[] = [];

    function render() {
      frame = 0;
      if (!element || motion.matches) return;
      const top = element.getBoundingClientRect().top;
      const start = window.innerHeight * startAt - delay;
      const travel = Math.max(1, distance ?? Math.min(420, window.innerHeight * .56));

      lines.forEach((line, index) => {
        const progress = clampProgress((start - top - line.top - index * stagger) / travel);
        paintLine(line, progress, { bandWidth, bandRatio });
      });
      element.setAttribute("data-noise-active", "");
    }

    function schedule() {
      if (!frame && !motion.matches) frame = requestAnimationFrame(render);
    }

    function measure() {
      if (!element || motion.matches) return;
      const bounds = element.getBoundingClientRect();
      lines = [];
      for (const node of element.querySelectorAll<HTMLElement>("[data-noise-word]")) {
        const rect = node.getBoundingClientRect();
        const top = rect.top - bounds.top;
        const left = rect.left - bounds.left;
        const word = { element: node, left, width: rect.width };
        const lastLine = lines.at(-1);
        if (lastLine && Math.abs(top - lastLine.top) < 1) {
          lastLine.words.push(word);
          lastLine.right = left + word.width;
        } else {
          lines.push({ top, left, right: left + word.width, words: [word] });
        }
      }
      schedule();
    }

    function syncMotion() {
      if (motion.matches) {
        element?.removeAttribute("data-noise-active");
      } else {
        measure();
      }
    }

    const resize = new ResizeObserver(measure);
    resize.observe(element);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.fonts.addEventListener("loadingdone", measure);
    motion.addEventListener("change", syncMotion);
    syncMotion();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", schedule);
      document.fonts.removeEventListener("loadingdone", measure);
      motion.removeEventListener("change", syncMotion);
      element.removeAttribute("data-noise-active");
    };
  }, [mode, text, startAt, distance, delay, stagger, bandWidth, bandRatio]);

  let content: ReactNode;
  if (props.mode === "manual") {
    content = <NoiseRevealWord text={props.text} />;
  } else if (props.text !== undefined) {
    content = props.text.split(/(\s+)/).filter(Boolean).map((part, index) =>
      part.trim() ? <NoiseRevealWord key={index} text={part} /> : part,
    );
  } else {
    content = props.children;
  }

  return (
    <Tag
      className={mode === "manual" ? [s.manual, className].filter(Boolean).join(" ") : className}
      data-noise-reveal={mode}
      ref={element => { root.current = element; }}
    >
      {content}
    </Tag>
  );
}
