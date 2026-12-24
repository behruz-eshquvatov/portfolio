import { sitePath } from "@/sitePath";
import { VoxelImage } from "../VoxelImage/VoxelImage";
import avenLogo from "../../../public/logos/aven-logo.png";
import gigaplayLogo from "../../../public/logos/gigaplay-logo.png";
import s from "./ProjectLogo.module.scss";

const logoSettings = {
  columns: 104,
  rows: 24,
  widthScale: 0.96,
  heightScale: 0.96,
  sourceAccents: true,
  crop: { x: 12 / 517, y: 28 / 152, width: 480 / 517, height: 96 / 152 },
};

const logos = new Map([
  ["Samo", {
    src: sitePath("/logos/samo-logo.png"),
    settings: {
      ...logoSettings,
      columns: 56,
      rows: 64,
      maxLight: 0.95,
      crop: { x: 285 / 1024, y: 264 / 1024, width: 430 / 1024, height: 510 / 1024 },
      palette: { ink: "#092341", paper: "#dce9f5" },
    },
    className: `${s.logo} ${s.compactLogo}`,
  }],
  ["Unitest", {
    src: sitePath("/logos/uni-test-logo.png"),
    settings: {
      ...logoSettings,
      columns: 56,
      rows: 64,
      crop: { x: 30 / 341, y: 21 / 364, width: 288 / 341, height: 331 / 364 },
      palette: { ink: "#031439", paper: "#18b9ff" },
    },
    className: `${s.logo} ${s.compactLogo}`,
  }],
  ["Tire Media", {
    src: sitePath("/logos/tire-media-logo.png"),
    settings: {
      ...logoSettings,
      rows: 32,
      maxLight: 0.65,
      crop: { x: 15 / 283, y: 26 / 109, width: 211 / 283, height: 64 / 109 },
    },
    className: `${s.logo} ${s.tireMediaLogo}`,
  }],
  ["Tech House", {
    src: sitePath("/logos/tech-house-logo.png"),
    settings: {
      ...logoSettings,
      maxLight: 0.72,
      crop: { x: 28 / 274, y: 11 / 75, width: 202 / 274, height: 54 / 75 },
      palette: { ink: "#111016", paper: "#a26aff" },
    },
    className: s.logo,
  }],
  ["M-Family", {
    src: sitePath("/logos/m-family-logo.svg"),
    settings: { ...logoSettings, crop: undefined },
    className: s.logo,
  }],
  ["CareTrack MRMS", {
    src: sitePath("/logos/caretrack-logo.svg"),
    settings: { ...logoSettings, crop: undefined, palette: { ink: "#0f172a", paper: "#5eead4" } },
    className: s.logo,
  }],
  ["Aven", { src: avenLogo.src, settings: { ...logoSettings, palette: { ink: "#091324", paper: "#00ffcf" } }, className: s.logo }],
  ["Trekbook", {
    src: sitePath("/logos/trekbook-logo.svg"),
    settings: { ...logoSettings, columns: 142, rows: 68, crop: undefined, palette: { ink: "#292d79", paper: "#d0d1ec" } },
    className: `${s.logo} ${s.trekbookLogo}`,
  }],
  ["Gigaplay", {
    src: gigaplayLogo.src,
    settings: { ...logoSettings, rows: 35, crop: undefined, palette: { ink: "#06272e", paper: "#ffffff" } },
    className: `${s.logo} ${s.gigaplayLogo}`,
  }],
]);

export function ProjectLogo({ title, still }: { title: string; still?: boolean }) {
  const logo = logos.get(title);
  return logo ? <VoxelImage {...logo} label={title} motionMode={still ? "still" : "on-hover"} /> : <span>{title}</span>;
}
