import type { CSSProperties, ReactNode } from "react";
import { slideSweepDuration } from "../VoxelPortrait/slideProgress";
import s from "./ScrollHighlight.module.scss";

export function paintScrollHighlight(item: HTMLElement, fill: number) {
  item.style.setProperty("--highlight-fill", `${Math.min(1, Math.max(0, fill)) * 100}%`);
}

export function ScrollHighlight({ className, children }: {
  className: string;
  children: ReactNode;
}) {
  return (
    <div className={`${className} ${s.highlight}`} style={{
      "--highlight-sweep-duration": `${slideSweepDuration}ms`,
    } as CSSProperties}>
      {children}
    </div>
  );
}
