import { useEffect, useRef, useState, type ReactNode } from "react";
import { navigation } from "@/data/portfolio";
import s from "./Preloader.module.scss";

export function Preloader({ children }: { children: ReactNode }) {
  const layer = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || location.hash || window.scrollY > 0) {
      setFinished(true);
      return;
    }

    const start = performance.now();
    let frame = 0;
    let previous = 0;
    function finish() {
      setFinished(true);
    }

    function tick(now: number) {
      const elapsed = now - start;
      // Pace the indicator, holding the final stretch for page and font readiness.
      const ready = document.readyState === "complete" && document.fonts.status === "loaded";
      const limit = ready || elapsed > 4000 ? 100 : 92;
      const value = Math.min(limit, Math.floor(elapsed / 16), previous + 4);
      if (value !== previous) {
        previous = value;
        counter.current!.textContent = String(value);
        element!.style.setProperty("--progress", String(value / 100));
      }
      if (value === 100) element!.setAttribute("data-docking", "");
      else frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    const timeout = window.setTimeout(finish, 5600);
    motion.addEventListener("change", finish);
    window.addEventListener("keydown", finish);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      motion.removeEventListener("change", finish);
      window.removeEventListener("keydown", finish);
    };
  }, []);

  if (finished) return null;
  return (
    <div ref={layer} className={s.layer} aria-hidden="true" data-lenis-prevent=""
      onAnimationEnd={event => {
        if (event.target === event.currentTarget) setFinished(true);
      }}>
      <div className={s.bar}>
        <div className={s.identity}>
          {children}
          <span className={s.status}>Loading<br /><span ref={counter}>0</span>%</span>
        </div>
        <div className={s.track}><span /></div>
        {navigation.map((label, index) => (
          <div className={s.item} key={label}><small>0{index + 1}</small>{label}</div>
        ))}
      </div>
    </div>
  );
}
