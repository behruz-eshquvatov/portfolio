"use client";

import { useEffect, useRef } from "react";
import s from "./Footer.module.scss";

const squareSize = 10;

// Give each square a stable threshold so reverse scrolling restores the same pattern.
function threshold(column: number, row: number) {
  let hash = Math.imul(column + 1, 73856093) ^ Math.imul(row + 1, 19349663);
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  return ((hash ^ (hash >>> 16)) >>> 0) / 0x100000000;
}

function contour(column: number, span: number) {
  const segment = Math.floor(column / span);
  const t = (column % span) / span;
  const blend = t * t * (3 - 2 * t);
  const start = threshold(segment, span);
  return start + (threshold(segment + 1, span) - start) * blend;
}

export function FooterTransition() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;

    function draw() {
      frame = 0;
      if (!canvas || !ctx) return;
      const { width, height, top } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(window.devicePixelRatio, 2);
      const pixels = Math.round(width * scale);
      const lines = Math.round(height * scale);
      if (canvas.width !== pixels || canvas.height !== lines) {
        canvas.width = pixels;
        canvas.height = lines;
      }
      // Snap shared edges to physical pixels so adjacent squares meet at fractional zoom.
      const pixelX = (column: number) => Math.round(column * squareSize * pixels / width);
      const pixelY = (row: number) => Math.round(row * squareSize * lines / height);
      const style = getComputedStyle(canvas);
      const seam = height - parseFloat(style.getPropertyValue("--footer-overlap"));
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, pixels, lines);
      ctx.fillStyle = style.backgroundColor;
      const progress = motion.matches ? 0.6 : Math.min(1, Math.max(0, (innerHeight - top) / innerHeight));
      const rows = Math.ceil(height / squareSize);
      for (let column = 0; column * squareSize < width; column++) {
        const left = pixelX(column);
        const cellWidth = pixelX(column + 1) - left;
        const ridge = 0.72 * contour(column, 13) + 0.28 * contour(column, 4);
        const edge = seam * (0.34 + 0.82 * ridge - 0.22 * progress);
        for (let row = 0; row < rows; row++) {
          const y = (row + 0.5) * squareSize;
          const distance = y - edge;
          // Leave isolated cells on either side of the denser broken edge.
          const scatter = 0.43 * Math.exp(-Math.abs(distance) / (squareSize * 1.6));
          const lightDensity = distance < 0 ? 1 - scatter : scatter * Math.min(1, (height - y) / squareSize);
          if (threshold(column, row) < lightDensity) {
            const cellTop = pixelY(row);
            ctx.fillRect(left, cellTop, cellWidth, pixelY(row + 1) - cellTop);
          }
        }
      }
    }

    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    const footer = document.getElementById("contact");
    const footerObserver = new IntersectionObserver(([entry]) => {
      document.body.toggleAttribute("data-contact-visible", entry.isIntersecting);
    });
    if (footer) footerObserver.observe(footer);
    const resize = new ResizeObserver(schedule);
    observer.observe(canvas);
    resize.observe(canvas);
    window.addEventListener("scroll", schedule, { passive: true });
    motion.addEventListener("change", schedule);
    return () => {
      observer.disconnect();
      footerObserver.disconnect();
      document.body.removeAttribute("data-contact-visible");
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      motion.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={ref} className={s.transition} aria-hidden="true" />;
}
