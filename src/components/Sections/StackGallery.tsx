"use client";

import { sitePath } from "@/sitePath";
import Image, { getImageProps } from "next/image";
import { useEffect, useRef } from "react";
import { makeTilePattern, paintTileField, type FieldBounds } from "../VoxelPortrait/TileField";
import { createTileHover } from "../VoxelPortrait/tileHover";
import { paintSlideProgress } from "../VoxelPortrait/slideProgress";
import s from "./Skills.module.scss";

const shaderNumbers = [1, 2, 3, 5, 6, 7];
const photos = shaderNumbers.map(number => sitePath(`/shaders/shader${number}.webp`));
const photoLabels = shaderNumbers.map(number => `Shader ${String(number).padStart(2, "0")}`);
const startingPhotos = [0, 3];
const sizes = "(width < 600px) 65vw, (width <= 1100px) 56vw, (width <= 1280px) 50vw, 600px";
const slideInterval = 3000;
const slideStagger = 210;
const photoDelay = 150;
const photoDuration = 560;
const transitionEnd = photoDelay + photoDuration + slideStagger * (startingPhotos.length - 1);
const wipeColors = ["#70e91c", "#e8f5d0", "#164d2b"];

function paintPhoto(context: CanvasRenderingContext2D, image: HTMLImageElement,
  bounds: FieldBounds, destination = bounds) {
  const fit = Math.max(bounds.width / image.naturalWidth, bounds.height / image.naturalHeight);
  const cropWidth = bounds.width / fit;
  const cropHeight = bounds.height / fit;
  context.drawImage(image, (image.naturalWidth - cropWidth) / 2, (image.naturalHeight - cropHeight) / 2,
    cropWidth, cropHeight, destination.left, destination.top, destination.width, destination.height);
}

function wipeBounds(bounds: FieldBounds, elapsed: number, duration: number): FieldBounds {
  const progress = Math.max(0, Math.min(1, elapsed / duration));
  const amount = progress * progress * (3 - 2 * progress);
  const width = bounds.width * amount, height = bounds.height * amount;
  return {
    left: bounds.left + bounds.width - width,
    top: bounds.top + bounds.height - height,
    width,
    height,
  };
}

export function StackGallery() {
  const gallery = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const progress = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = gallery.current!;
    const surface = canvas.current!;
    const progressBar = progress.current!;
    const context = surface.getContext("2d");
    const original = document.createElement("canvas");
    const scene = original.getContext("2d");
    if (!context || !scene) return;

    const pattern = makeTilePattern(scene);
    const hover = createTileHover();
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const sliders = Array.from(field.querySelectorAll<HTMLElement>(`.${s.gallerySlider}`));
    const captions = sliders.map(slider => slider.querySelector<HTMLElement>(`.${s.galleryCaption}`)!);
    const images = new Map<number, HTMLImageElement>();
    let bounds: FieldBounds[] = [];
    let width = 0, height = 0, scale = 1;
    let visible = false, frame = 0, lastTime = 0, clock = 0;

    function loadPhoto(index: number) {
      const loaded = images.get(index);
      if (loaded) return loaded;

      const { props } = getImageProps({ src: photos[index], alt: "", fill: true, sizes });
      const image = new window.Image();
      image.sizes = sizes;
      if (props.srcSet) image.srcset = props.srcSet;
      image.src = props.src;
      images.set(index, image);
      return image;
    }

    function draw(time: number) {
      frame = 0;
      if (!scene || !context || !pattern || !width || !height) return;
      const elapsed = lastTime ? Math.min(time - lastTime, 80) : 0;
      lastTime = time;
      clock += elapsed;
      const half = width / 2;
      const columns = Math.max(1, Math.round(half / 13));
      paintTileField(scene, { left: 0, top: 0, width: half, height },
        { direction: "down", rewind: true }, clock, columns, pattern);
      paintTileField(scene, { left: half, top: 0, width: half, height },
        { direction: "up", rewind: true }, clock, columns, pattern);

      const step = Math.floor(clock / slideInterval);
      const phase = clock % slideInterval;
      const firstPhotos = startingPhotos.map(loadPhoto);
      if (!firstPhotos.every(image => image.complete && image.naturalWidth > 0)) {
        clock = 0;
        schedule();
        return;
      }
      paintSlideProgress(progressBar, phase, slideInterval, step ? transitionEnd : 0);

      bounds.forEach((box, slot) => {
        const start = startingPhotos[slot];
        const slideElapsed = phase - (slot === 0 ? slideStagger : 0);
        const index = (start + step) % photos.length;
        const previous = (index + photos.length - 1) % photos.length;
        const current = loadPhoto(index);
        loadPhoto((index + 1) % photos.length);

        if (!step || (current.complete && current.naturalWidth && slideElapsed >= photoDelay + photoDuration)) {
          if (captions[slot].textContent !== photoLabels[index]) captions[slot].textContent = photoLabels[index];
          paintPhoto(scene, current, box);
          return;
        }
        const outgoing = loadPhoto(previous);
        paintPhoto(scene, outgoing.complete && outgoing.naturalWidth ? outgoing : firstPhotos[slot], box);
        if (!current.complete || !current.naturalWidth) return;

        wipeColors.forEach((color, layer) => {
          const wipe = wipeBounds(box, slideElapsed - layer * 70, photoDuration);
          scene.fillStyle = color;
          scene.fillRect(wipe.left, wipe.top, wipe.width, wipe.height);
        });
        const wipe = wipeBounds(box, slideElapsed - photoDelay, photoDuration);
        if (!wipe.width || !wipe.height) return;
        paintPhoto(scene, current, box, wipe);
      });

      context.clearRect(0, 0, width, height);
      context.drawImage(original, 0, 0, width, height);
      hover.paint(context, original, width, height, scale, half / columns, elapsed / 1000);
      schedule();
    }

    function resize() {
      width = field.clientWidth;
      height = field.clientHeight;
      if (!width || !height) return;
      scale = Math.min(window.devicePixelRatio || 1, 1.5);
      for (const buffer of [surface, original]) {
        buffer.width = Math.ceil(width * scale);
        buffer.height = Math.ceil(height * scale);
      }
      context?.setTransform(scale, 0, 0, scale, 0, 0);
      scene?.setTransform(scale, 0, 0, scale, 0, 0);
      bounds = sliders.map(slider => ({
        left: slider.offsetLeft, top: slider.offsetTop, width: slider.offsetWidth, height: slider.firstElementChild!.clientHeight,
      }));
      schedule();
    }

    function schedule() {
      if (!frame && visible && motion.matches && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function sync() {
      cancelAnimationFrame(frame);
      frame = lastTime = 0;
      hover.reset();
      if (!motion.matches) context?.clearRect(0, 0, width, height);
      schedule();
    }

    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || !motion.matches) return;
      const rect = field.getBoundingClientRect();
      hover.move(event.clientX - rect.left, event.clientY - rect.top);
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(resize);
    size.observe(field);
    observer.observe(field);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("scroll", hover.leave, { passive: true });
    field.addEventListener("pointermove", move);
    field.addEventListener("pointerleave", hover.leave);
    field.addEventListener("pointercancel", hover.leave);
    return () => {
      size.disconnect();
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("scroll", hover.leave);
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerleave", hover.leave);
      field.removeEventListener("pointercancel", hover.leave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={gallery} className={s.gallery}>
      {startingPhotos.map(index => (
        <div className={s.gallerySlider} key={index}>
          <div className={s.galleryPhoto}><Image src={photos[index]} alt="" fill sizes={sizes} /></div>
          <div className={s.galleryCaption}>{photoLabels[index]}</div>
        </div>
      ))}
      <canvas ref={canvas} className={s.galleryTiles} aria-hidden="true" />
      <div ref={progress} className={s.galleryProgress} aria-hidden="true" />
    </div>
  );
}
