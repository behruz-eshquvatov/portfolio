"use client";
import { useEffect, useRef, type RefObject } from "react";
import { createVoxelAtlas, shades, tile } from "./voxelAtlas";
import { sampleVoxelCells, type Cell, type ImageSettings } from "./sampleVoxelCells";
import s from "./VoxelImage.module.scss";

const revealDuration = 1800;
const cellFadeDuration = 240;
type Props = {
  src: string;
  settings: ImageSettings;
  openingRef?: RefObject<HTMLElement | null>;
  pulseStart?: RefObject<number>;
  className?: string;
  label?: string;
  fallback?: string;
  motionMode?: "always" | "on-hover" | "still";
};

export function VoxelImage({
  src,
  settings,
  openingRef,
  pulseStart,
  className,
  label,
  fallback,
  motionMode = "always",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { columns, rows } = settings;
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx = context;
    const theme = getComputedStyle(canvas);
    const color = (name: string) =>
      theme.getPropertyValue("--color-" + name).trim();
    const ink = settings.palette?.ink ?? color("text-primary"),
      paper = settings.palette?.paper ?? color("bg-primary"),
      accent = color("accent");
    const atlas = createVoxelAtlas(ink, paper, accent);
    let cells: Cell[] = [],
      width = 1,
      height = 1,
      unit = 1,
      frame = 0,
      visible = false,
      hovered = false,
      disposed = false,
      last = 0;
    let hoverStarted = 0;
    let sparkleX = 0;
    let sparkleY = 0;
    let sparkleOpacity = 0;
    let pointerX = -10000,
      pointerY = -10000;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const opening = openingRef?.current?.getAnimations()[0];
    let frameOpen = !opening;
    function finishOpening() {
      if (disposed) return;
      frameOpen = true;
      refresh();
    }
    opening?.finished.then(finishOpening, finishOpening);
    let revealStart: number | undefined;
    function paint(time: number) {
      frame = 0;
      const motion = !reduced.matches && (motionMode === "always" || (motionMode === "on-hover" && hovered));
      const dt = Math.min(2, Math.max(0.1, (time - last) / 16.67));
      last = time;
      ctx.clearRect(0, 0, width, height);
      const t = motion ? time * 0.001 : 0;
      const pulse = motion ? (time - (pulseStart?.current ?? -Infinity)) / 400 : 1;
      if (cells.length && revealStart === undefined) revealStart = time;
      const elapsed =
        !motion || !openingRef
          ? revealDuration
          : time - (revealStart ?? time);
      const revealing = elapsed < revealDuration;
      if (!motion && cells.length) revealStart = -Infinity;
      for (const cell of cells) {
        if (revealing) {
          const age =
            elapsed -
            cell.revealThreshold * (revealDuration - cellFadeDuration);
          if (age <= 0) continue;
          ctx.globalAlpha = Math.min(age / cellFadeDuration, 1);
        }
        const wave = Math.sin(t * 1.25 + cell.phase);
        const x = width * 0.5 + (cell.x + wave * 0.095) * unit,
          y = height * 0.5 + (cell.y + Math.sin(t + cell.phase) * 0.13) * unit;
        const dx = x - pointerX,
          dy = y - pointerY,
          d = Math.hypot(dx, dy);
        const force = motion && hovered ? Math.max(0, 1 - d / (unit * 13)) ** 2 : 0;
        const stretch = (force * unit * 5) / Math.max(1, d);
        const damping = 0.77 ** dt;
        cell.vx =
          (cell.vx + (dx * stretch - cell.offsetX) * 0.11 * dt) * damping;
        cell.vy =
          (cell.vy + (dy * stretch - cell.offsetY) * 0.11 * dt) * damping;
        cell.offsetX += cell.vx * dt;
        cell.offsetY += cell.vy * dt;
        const size =
          unit *
          (0.9 + 0.11 * (1 - cell.tone / shades) + 0.02 * wave + force * 0.25);
        const rippling =
          pulse >= 0 &&
          pulse < 1 &&
          Math.abs(cell.y + rows / 2 - pulse * rows) < 3 &&
          Math.sin(cell.phase * 13) > 0.85;
        const tone = (force > 0.38 && Math.sin(cell.phase * 21) > 0.82) || rippling
          ? shades
          : cell.tone;
        const left = x + cell.offsetX,
          top = y + cell.offsetY - Math.abs(cell.offsetX) * 0.14;
        if (Math.abs(cell.offsetX) > 0.12) {
          ctx.save();
          ctx.translate(left + size / 2, top + size / 2);
          ctx.rotate(Math.atan(cell.offsetX / unit) * 0.25);
          ctx.drawImage(
            atlas,
            tone * tile,
            0,
            tile,
            tile,
            -size / 2,
            -size / 2,
            size,
            size,
          );
          ctx.restore();
        } else {
          ctx.drawImage(
            atlas,
            tone * tile,
            0,
            tile,
            tile,
            left,
            top,
            size,
            size,
          );
        }
      }
      ctx.globalAlpha = 1;
      const drawingSparkle = !reduced.matches && (hovered || sparkleOpacity > 0.01);
      if (drawingSparkle) {
        sparkleOpacity += ((hovered ? 1 : 0) - sparkleOpacity) * (1 - 0.71 ** dt);
        if (hovered) {
          sparkleX += (pointerX - sparkleX) * (1 - 0.57 ** dt);
          sparkleY += (pointerY - sparkleY) * (1 - 0.57 ** dt);
        }
        const age = Math.max(0, time - hoverStarted);
        const flare = 1 + 0.45 * Math.exp(-((age - 125) ** 2) / 10000);
        const step = (width > 400 ? 3 : 2.5) * flare;
        const centerX = Math.round(sparkleX / 2) * 2;
        const centerY = Math.round(sparkleY / 2) * 2;

        ctx.fillStyle = "#fffeed";
        // Taper both arms into individual pixels at their ends.
        for (let offset = -9; offset <= 9; offset++) {
          const distance = Math.abs(offset);
          const thickness = distance <= 1 ? 5 : distance <= 3 ? 3 : 1;
          ctx.globalAlpha = sparkleOpacity * (1 - distance * 0.075);
          ctx.fillRect(centerX + (offset - 0.5) * step, centerY - thickness * step / 2, step, thickness * step);
          ctx.fillRect(centerX - thickness * step / 2, centerY + (offset - 0.5) * step, thickness * step, step);
        }
        ctx.globalAlpha = 1;
      }
      if (visible && !disposed && (motion || drawingSparkle))
        frame = requestAnimationFrame(paint);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (visible && !disposed && (frameOpen || reduced.matches))
        frame = requestAnimationFrame(paint);
    }
    function resize([{ contentRect }]: ResizeObserverEntry[]) {
      width = contentRect.width;
      height = contentRect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      unit = Math.min(
        (width * settings.widthScale) / columns,
        (height * settings.heightScale) / rows,
      );
      refresh();
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;
      const sampled = sampleVoxelCells(img, settings);
      if (!sampled) {
        loadFallback();
        return;
      }
      cells = sampled;
      refresh();
    };
    function loadFallback() {
      if (fallback && img.src !== new URL(fallback, location.href).href)
        img.src = fallback;
    }
    img.onerror = loadFallback;
    img.src = src;
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(canvas);
    function move(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const rect = canvas!.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) * width) / rect.width;
      pointerY = ((event.clientY - rect.top) * height) / rect.height;
    }
    function enter(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      move(event);
      hoverStarted = performance.now();
      sparkleX = pointerX;
      sparkleY = pointerY;
      hovered = true;
      refresh();
    }
    function leave() {
      pointerX = pointerY = -10000;
      hovered = false;
      if (motionMode === "on-hover") {
        for (const cell of cells) cell.offsetX = cell.offsetY = cell.vx = cell.vy = 0;
        refresh();
      }
    }
    if (motionMode !== "still") {
      canvas.addEventListener("pointerenter", enter);
      canvas.addEventListener("pointermove", move);
      canvas.addEventListener("pointerleave", leave);
      canvas.addEventListener("pointercancel", leave);
      reduced.addEventListener("change", refresh);
    }
    return () => {
      disposed = true;
      img.onload = img.onerror = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerenter", enter);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
      reduced.removeEventListener("change", refresh);
    };
  }, [src, settings, columns, rows, pulseStart, openingRef, fallback, motionMode]);
  return (
    <div className={className ? `${s.surface} ${className}` : s.surface}>
      <canvas
        ref={canvasRef}
        className={s.canvas}
        aria-label={label}
        aria-hidden={!label}
      />
    </div>
  );
}
