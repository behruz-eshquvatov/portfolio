import s from "./VoxelPortrait.module.scss";

export type TileDirection = "down" | "up";
export type FieldBounds = { left: number; top: number; width: number; height: number };

export function TileField({ direction, rewind = false }: { direction: TileDirection; rewind?: boolean }) {
  return <div className={s.tileField} data-direction={direction} data-rewind={rewind || undefined} aria-hidden="true" />;
}

const bands = [
  { end: 0.16, color: "#060907" },
  { end: 0.33, color: "#e8f5d0" },
  { end: 0.61, color: "#6aef24" },
  { end: 1, color: "#12692d" },
];
const stampSize = 16;
const cycleDuration = 4200;
const returnStart = 0.88;
const ease = (t: number) => t * t * (3 - 2 * t);

export function makeTilePattern(ctx: CanvasRenderingContext2D) {
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = stampSize;
  const ink = stamp.getContext("2d")!;
  ink.strokeStyle = "#07140e99";
  ink.strokeRect(0.5, 0.5, stampSize - 1, stampSize - 1);
  ink.fillStyle = "#ffffff33";
  ink.fillRect(1, 1, stampSize - 2, 1);
  ink.fillRect(1, 2, 1, stampSize - 3);
  ink.fillStyle = "#ffffff20";
  ink.fillRect(4, 4, 3, 3);
  ink.fillStyle = "#091b1940";
  ink.fillRect(2, stampSize - 2, stampSize - 3, 1);
  return ctx.createPattern(stamp, "repeat")!;
}

export function paintTileField(
  ctx: CanvasRenderingContext2D,
  { left, top, width, height }: FieldBounds,
  { direction, rewind }: { direction: TileDirection; rewind: boolean },
  clock: number,
  columns: number,
  pattern: CanvasPattern,
) {
  const cycle = (clock % cycleDuration) / cycleDuration;
  const returning = rewind && cycle >= returnStart;
  const returnProgress = returning ? (cycle - returnStart) / (1 - returnStart) : 0;
  const travel = returning ? 1 - ease(returnProgress) : rewind ? cycle / returnStart : cycle;
  const offset = direction === "down" ? -travel : travel + 0.35;
  const turn = ease(Math.min(1, returnProgress * 4, (1 - returnProgress) * 4));
  const facing = (direction === "down" ? -1 : 1) * (1 - 2 * turn);
  const tile = width / columns;
  const steps = [0, 0.06, 0.06, 0];
  for (let col = 0; col < steps.length; col++) {
    const x = Math.round(col * columns / steps.length) * tile;
    const nextX = Math.round((col + 1) * columns / steps.length) * tile;
    for (let y = 0; y < height; y += tile) {
      const phase = (y + tile / 2) / height + offset + steps[col] * facing;
      const band = bands.find(({ end }) => (phase - Math.floor(phase)) < end)!;
      ctx.fillStyle = band.color;
      ctx.fillRect(left + x, top + y, nextX - x, Math.min(tile, height - y));
    }
  }
  const scale = tile / stampSize;
  pattern.setTransform(new DOMMatrix([scale, 0, 0, scale, left, top]));
  ctx.fillStyle = pattern;
  ctx.fillRect(left, top, width, height);
}
