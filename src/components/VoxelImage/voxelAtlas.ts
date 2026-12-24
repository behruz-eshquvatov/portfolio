export const shades = 32;
export const tile = 18;

export function createVoxelAtlas(ink: string, paper: string, accent: string) {
  const mix = (base: string, ratio: number) =>
    "color-mix(in srgb, " + base + " " + ratio + "%, " + ink + ")";
  // Pre-render the three faces for each shade. Each animated cube costs one blit.
  const atlas = document.createElement("canvas");
  atlas.width = (shades + 1) * tile;
  atlas.height = tile;
  const brush = atlas.getContext("2d")!;
  for (let i = 0; i <= shades; i++) {
    const base =
      i === shades ? accent : mix(paper, 4 + (89 * i) / (shades - 1));
    brush.save();
    brush.translate(i * tile, 0);
    brush.fillStyle = base;
    brush.fillRect(0, 3, 14, 14);
    brush.fillStyle = "color-mix(in srgb, " + base + " 85%, " + paper + ")";
    brush.beginPath();
    brush.moveTo(0, 3);
    brush.lineTo(3, 0);
    brush.lineTo(17, 0);
    brush.lineTo(14, 3);
    brush.fill();
    brush.fillStyle = mix(base, 68);
    brush.beginPath();
    brush.moveTo(14, 3);
    brush.lineTo(17, 0);
    brush.lineTo(17, 14);
    brush.lineTo(14, 17);
    brush.fill();
    brush.restore();
  }
  return atlas;
}
