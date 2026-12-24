import type { CSSProperties } from "react";
import { Infinity as Pipeline } from "lucide-react";
import {
  SiC, SiDocker, SiExpress, SiFastapi, SiGit, SiJavascript, SiLinux, SiMongodb, SiMysql,
  SiNestjs, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPython, SiReact,
  SiRedis, SiSass, SiSqlite, SiSvelte, SiTailwindcss, SiTypescript,
} from "@icons-pack/react-simple-icons";
import { stack } from "@/data/portfolio";
import { NoiseReveal } from "@/components/NoiseReveal/NoiseReveal";
import { StackSequence } from "./StackSequence";
import { StackGallery } from "./StackGallery";
import s from "./Skills.module.scss";

const skillTiles = {
  PostgreSQL: { icon: SiPostgresql, color: "#4169e1" },
  SQLite: { icon: SiSqlite, color: "#003b57" },
  MySQL: { icon: SiMysql, color: "#4479a1" },
  MongoDB: { icon: SiMongodb, color: "#47a248", ink: "#082710" },
  Redis: { icon: SiRedis, color: "#ff4438", ink: "#2a0b0a" },
  "Node.js": { icon: SiNodedotjs, color: "#5fa04e", ink: "#102910" },
  Express: { icon: SiExpress, color: "#242424" },
  NestJS: { icon: SiNestjs, color: "#e0234e", ink: "#24070e" },
  Python: { icon: SiPython, color: "#3776ab", ink: "#ffe477" },
  FastAPI: { icon: SiFastapi, color: "#009688", ink: "#052621" },
  C: { icon: SiC, color: "#a8b9cc", ink: "#142435" },
  Docker: { icon: SiDocker, color: "#2496ed", ink: "#071e33" },
  Linux: { icon: SiLinux, color: "#fcc624", ink: "#271a04" },
  Git: { icon: SiGit, color: "#f03c2e", ink: "#270906" },
  "CI/CD": { icon: Pipeline, color: "#365268" },
  JavaScript: { icon: SiJavascript, color: "#f7df1e", ink: "#252105" },
  TypeScript: { icon: SiTypescript, color: "#3178c6" },
  React: { icon: SiReact, color: "#61dafb", ink: "#102732" },
  "Next.js": { icon: SiNextdotjs, color: "#191919" },
  SvelteKit: { icon: SiSvelte, color: "#ff3e00", ink: "#2a0c02" },
  "React Native": { icon: SiReact, color: "#61dafb", ink: "#102732" },
  "Tailwind CSS": { icon: SiTailwindcss, color: "#06b6d4", ink: "#06282f" },
  SCSS: { icon: SiSass, color: "#cc6699", ink: "#2d0d22" },
} satisfies Record<(typeof stack)[number]["items"][number], {
  icon: React.ElementType;
  color: string;
  ink?: string;
}>;

const order = { database: 0, stack: 1, terminal: 2, code: 3 };
const groups = [...stack].sort((a, b) => order[a.icon] - order[b.icon]);

const bandPalette = [
  "var(--color-bg-primary)", "#e6dfc5", "#d6cba3", "#97a486",
  "#3e684c", "#2a4938", "#1a2d23", "var(--color-text-primary)",
];

function StackBands() {
  return (
    <div className={s.bands} aria-hidden="true">
      {bandPalette.map((color, index) => (
        <div
          className={s.band}
          key={color}
          style={{
            "--band-index": index,
            "--band-before": color,
            "--band-after": bandPalette[bandPalette.length - 1 - index],
          } as CSSProperties}
        >
          <div className={s.bandRoll} />
        </div>
      ))}
    </div>
  );
}

export function Skills() {
  return (
    <section id="stack" className={s.section}>
      <StackBands />
      <StackSequence title={<NoiseReveal mode="manual" text="Technical stack" />} gallery={<StackGallery />}>
        {groups.map(({ label, items }) => (
          <article key={label}>
            <h3 data-progress-label=""><NoiseReveal mode="manual" text={label} /></h3>
            <ul>
              {items.map((item, index) => {
                const theme = skillTiles[item];
                const { icon: Icon, color } = theme;
                const ink = "ink" in theme ? theme.ink : undefined;
                // Alternate sides, spacing each side independently for odd-sized groups.
                const count = Math.ceil((items.length - index % 2) / 2);
                const position = (Math.floor(index / 2) + .5) / count;
                return (
                  <li key={item} style={{ "--position": position, "--index": index } as CSSProperties}>
                    <div className={s.flight}>
                      <div className={s.tile}>
                        <span style={{ "--tile-color": color, "--tile-ink": ink } as CSSProperties}>
                          <Icon aria-hidden="true" />
                        </span>
                        {item}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>
        ))}
      </StackSequence>
    </section>
  );
}
