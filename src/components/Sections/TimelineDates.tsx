"use client";

import { useEffect, useRef, useState } from "react";
import s from "./About.module.scss";

export function TimelineDates({ periods }: { periods: readonly { start: string; end: string }[] }) {
  const panel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const element = panel.current;
    const section = element?.closest("section");
    if (!element || !section || periods.length < 2) return;
    const dividers = Array.from(section.querySelectorAll("[data-timeline-entry]")).slice(0, -1);
    let frame = 0;

    const update = () => {
      frame = 0;
      const stickyTop = Number.parseFloat(getComputedStyle(element).top);
      const lastDivider = dividers.findLastIndex(row => row.getBoundingClientRect().bottom <= stickyTop);
      setActive(lastDivider + 1);
    };

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(section);
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule);
    };
  }, [periods.length]);

  return (
    <div className={s.datePanel} ref={panel} aria-hidden="true">
      <div className={s.dateWindow}>
        {periods.map(({ start, end }, index) => (
          <div
            key={start}
            className={s.datePair}
            data-roll-position={index < active ? "above" : index > active ? "below" : "front"}
          >
            <span>{start}</span>
            <span>{end}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
