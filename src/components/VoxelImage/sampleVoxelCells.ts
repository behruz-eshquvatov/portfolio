import { shades } from "./voxelAtlas";

export type Cell = {
  x: number;
  y: number;
  tone: number;
  phase: number;
  revealThreshold: number;
  offsetX: number;
  offsetY: number;
  vx: number;
  vy: number;
};

export type ImageSettings = {
  columns: number;
  rows: number;
  widthScale: number;
  heightScale: number;
  crop?: { x: number; y: number; width: number; height: number };
  minLight?: number;
  maxLight?: number;
  sourceAccents?: boolean;
  palette?: { ink: string; paper: string };
};

export function sampleVoxelCells(img: HTMLImageElement, settings: ImageSettings) {
  const { columns, rows } = settings;
  const map = document.createElement("canvas");
  map.width = columns;
  map.height = rows;
  const sampler = map.getContext("2d");
  if (!sampler) return;
  const crop = settings.crop;
  const sourceX = img.naturalWidth * (crop?.x ?? 0);
  const sourceY = img.naturalHeight * (crop?.y ?? 0);
  const sourceWidth = img.naturalWidth * (crop?.width ?? 1);
  const sourceHeight = img.naturalHeight * (crop?.height ?? 1);
  const scale = Math.min(columns / sourceWidth, rows / sourceHeight);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  sampler.imageSmoothingQuality = "high";
  sampler.drawImage(
    img,
    sourceX,
    sourceY,
    sourceWidth,
    sourceHeight,
    (columns - width) / 2,
    (rows - height) / 2,
    width,
    height,
  );
  let pixels: Uint8ClampedArray;
  try {
    pixels = sampler.getImageData(0, 0, columns, rows).data;
  } catch {
    return;
  }
  const cells: Cell[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const i = (y * columns + x) * 4;
      if (pixels[i + 3] < 90) continue;
      const light =
        (0.2126 * pixels[i] +
          0.7152 * pixels[i + 1] +
          0.0722 * pixels[i + 2]) /
        255;
      if (light < (settings.minLight ?? 0) || light > (settings.maxLight ?? 1)) continue;
      const noise = (Math.sin(x * 91.7 + y * 13.8) * 43758.5453) % 1;
      const accent = settings.sourceAccents
        ? pixels[i] - pixels[i + 2] > 40 && pixels[i + 1] - pixels[i + 2] > 26
        : noise > 0.997;
      const tone = accent
        ? shades
        : Math.round(
            Math.max(0, Math.min(1, light + noise * 0.025)) * (shades - 1),
          );
      cells.push({
        x: x - columns / 2,
        y: y - rows / 2,
        tone,
        revealThreshold: Math.random(),
        phase: y * 0.16 + x * 0.09 + noise,
        offsetX: 0,
        offsetY: 0,
        vx: 0,
        vy: 0,
      });
    }
  }
  return cells;
}
