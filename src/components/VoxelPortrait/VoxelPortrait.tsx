import type { ReactNode } from "react";
import { profile } from "@/data/portfolio";
import { PortraitField } from "./PortraitField";
import { TileField } from "./TileField";
import s from "./VoxelPortrait.module.scss";

export function VoxelPortrait() {
  return (
    <figure className={s.panel}>
      <PortraitField>
        <TileField direction="down" rewind />
        <TileField direction="up" rewind />
        <div className={s.staticPanel} aria-hidden="true" />
        <div className={s.staticPanel} aria-hidden="true" />
      </PortraitField>
    </figure>
  );
}

export function FixedProfile() {
  return (
    <div className={s.profile}>
      <strong>{profile.focus}</strong>
      <span>TASHKENT, PDP UNIVERSITY</span>
    </div>
  );
}

export function LowerPortrait({ children }: { children: ReactNode }) {
  return (
    <PortraitField wide>
      <TileField direction="down" />
      {children}
    </PortraitField>
  );
}
