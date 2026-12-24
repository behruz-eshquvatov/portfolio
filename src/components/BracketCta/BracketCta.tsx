"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import s from "./BracketCta.module.scss";

export function BracketCta({
  href,
  label,
  icon,
  newTab = false,
  accessibleLabel,
  onPress,
  controls,
}: {
  href?: string;
  label: string;
  icon?: ReactNode;
  newTab?: boolean;
  accessibleLabel?: string;
  onPress?: () => void;
  controls?: string;
}) {
  const control = useRef<HTMLElement | null>(null);
  const navigationTimer = useRef<number | undefined>(undefined);
  const replaying = useRef(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const anchor = control.current;
    if (!anchor) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setClosing(false);
    });
    observer.observe(anchor);

    return () => {
      observer.disconnect();
      window.clearTimeout(navigationTimer.current);
    };
  }, []);

  function activate(event: MouseEvent<HTMLAnchorElement>) {
    if (
      !href?.startsWith('#') ||
      replaying.current ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    event.preventDefault();
    // Lenis listens on the window, so hold the click until the brackets close.
    event.stopPropagation();
    if (closing || navigationTimer.current !== undefined) return;

    const anchor = event.currentTarget;
    setClosing(true);
    navigationTimer.current = window.setTimeout(() => {
      replaying.current = true;
      navigationTimer.current = undefined;
      anchor.click();
      replaying.current = false;
    }, 280);
  }

  function press() {
    if (navigationTimer.current !== undefined) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onPress?.();
      return;
    }
    setClosing(true);
    navigationTimer.current = window.setTimeout(() => {
      navigationTimer.current = undefined;
      onPress?.();
      setClosing(false);
    }, 280);
  }

  const shared = {
    ref: (element: HTMLElement | null) => { control.current = element; },
    className: s.cta,
    "aria-label": accessibleLabel,
    "data-open": !closing,
  };
  const content = (
    <>
      <span className={s.bracket} aria-hidden="true">
        [
      </span>
      <span className={s.ctaContent}>
        {label}
        {icon}
      </span>
      <span className={s.bracket} aria-hidden="true">
        ]
      </span>
      <span className={s.voxels} aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </span>
    </>
  );

  return onPress ? (
    <button {...shared} type="button" aria-controls={controls} onClick={press}>{content}</button>
  ) : (
    <a {...shared} href={href} target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined} onClick={activate}>{content}</a>
  );
}
