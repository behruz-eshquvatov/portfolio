"use client";

import { useEffect, useRef } from "react";
import s from "./SectionTitle.module.scss";

export function SectionLabel({
  index,
  title,
}: {
  index: string;
  title: string;
}) {
  return (
    <div className={s.label}>
      <b>[ {index} ]</b> <span aria-hidden="true">//</span> {title}
    </div>
  );
}

export function SectionTitle({
  index,
  title,
}: {
  index?: string;
  title: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const element = heading.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.revealed = "true";
      observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <header className={s.header}>
      {index && <div className={s.label} aria-hidden="true">[ {index} ]</div>}
      <h2 ref={heading}>{title}</h2>
    </header>
  );
}
