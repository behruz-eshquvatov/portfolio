"use client";

import { useEffect, useRef, useState } from "react";
import s from "./TechnologyBadges.module.scss";

export function TechnologyBadges({
  items,
  label,
  activeIndex,
}: {
  items: readonly string[];
  label: string;
  activeIndex?: number;
}) {
  const list = useRef<HTMLUListElement>(null);
  const [highlighted, setHighlighted] = useState(-1);

  useEffect(() => {
    const element = list.current;
    if (activeIndex !== undefined || !element || !items.length) return;

    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let visible = false;
    let timer: number | undefined;

    function syncAnimation() {
      window.clearInterval(timer);
      const playing = visible && motion.matches;
      setHighlighted(playing ? 0 : -1);
      if (playing) {
        timer = window.setInterval(() => {
          setHighlighted((index) => (index + 1) % items.length);
        }, 1450);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    observer.observe(element);
    motion.addEventListener("change", syncAnimation);

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncAnimation);
      window.clearInterval(timer);
    };
  }, [activeIndex, items.length]);

  return (
    <ul ref={list} className={s.badges} aria-label={label}>
      {items.map((item, index) => (
        <li key={item} data-highlighted={index === (activeIndex ?? highlighted)}>
          {item}
        </li>
      ))}
    </ul>
  );
}
