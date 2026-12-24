"use client";

import Image from "next/image";
import { useEffect, useRef, type PointerEvent } from "react";
import s from "./Projects.module.scss";

type Props = { image: string; imageAlt: string };
const minimumPanDuration = 12_000;
const panPixelsPerSecond = 140;
const topPosition = "50% 0%";
const previewMotion = "(prefers-reduced-motion: no-preference) and (hover: hover)";

export function ProjectPreview({ image, imageAlt }: Props) {
  const photo = useRef<HTMLImageElement>(null);
  const animation = useRef<Animation | null>(null);

  useEffect(() => {
    const motion = window.matchMedia(previewMotion);

    function stop() {
      animation.current?.cancel();
      animation.current = null;
    }

    motion.addEventListener("change", stop);
    return () => {
      motion.removeEventListener("change", stop);
      stop();
    };
  }, []);

  function startPan(event: PointerEvent<HTMLDivElement>) {
    const element = photo.current;
    if (!element || event.pointerType === "touch" || !window.matchMedia(previewMotion).matches) return;

    const scaledHeight = element.clientWidth * element.naturalHeight / (element.naturalWidth || 1);
    const travel = Math.max(0, scaledHeight - element.clientHeight);
    const panDuration = Math.max(minimumPanDuration, travel * 1000 / panPixelsPerSecond);

    // Resume from the current position if the pointer returns during the reset.
    const position = getComputedStyle(element).objectPosition;
    const progress = Number.parseFloat(position.split(" ")[1]) / 100;
    animation.current?.cancel();
    animation.current = element.animate(
      { objectPosition: [topPosition, "50% 100%"] },
      { duration: panDuration, iterations: Infinity, direction: "alternate" },
    );
    animation.current.currentTime = progress * panDuration;
  }

  function resetPan() {
    const element = photo.current;
    if (!element || !animation.current) return;

    const position = getComputedStyle(element).objectPosition;
    animation.current.cancel();
    animation.current = element.animate(
      { objectPosition: [position, topPosition] },
      { duration: 650, easing: "ease-out" },
    );
  }

  return (
    <div className={s.visual}>
      <div className={s.screenshot} onPointerEnter={startPan} onPointerLeave={resetPan}>
        <Image ref={photo} src={image} alt={imageAlt} fill sizes="(width < 900px) 92vw, (width <= 1100px) and (orientation: portrait) 94vw, (width <= 1100px) 62vw, (width < 1480px) 50vw, 740px" />
      </div>
    </div>
  );
}
