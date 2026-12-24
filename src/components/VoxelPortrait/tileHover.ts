type Spring = { value: number; velocity: number; target: number };

// Critical damping preserves momentum on turns and brakes smoothly at rest.
function advanceSpring(spring: Spring, seconds: number, rate: number) {
  const offset = spring.value - spring.target;
  const momentum = spring.velocity + rate * offset;
  const decay = Math.exp(-rate * seconds);
  spring.value = spring.target + (offset + momentum * seconds) * decay;
  spring.velocity = (spring.velocity - rate * momentum * seconds) * decay;
}

export function createTileHover() {
  const cursorX = { value: 0, velocity: 0, target: 0 };
  const cursorY = { value: 0, velocity: 0, target: 0 };
  const hover = { value: 0, velocity: 0, target: 0 };

  return {
    move(x: number, y: number) {
      cursorX.target = x;
      cursorY.target = y;
      if (hover.target === 0 && hover.value < 0.005) {
        for (const spring of [cursorX, cursorY]) {
          spring.value = spring.target;
          spring.velocity = 0;
        }
        hover.value = hover.velocity = 0;
      }
      hover.target = 1;
    },
    leave() { hover.target = 0; },
    reset() { hover.value = hover.velocity = hover.target = 0; },
    paint(ctx: CanvasRenderingContext2D, original: HTMLCanvasElement,
      width: number, height: number, scale: number, tileSize: number, seconds: number, clip?: Path2D) {
      advanceSpring(cursorX, seconds, 12);
      advanceSpring(cursorY, seconds, 12);
      advanceSpring(hover, seconds, 15);
      const { value: strength } = hover;
      if (strength <= 0.005) return;

      // Replace just the cursor neighborhood with displaced pieces of the composed frame.
      const x = cursorX.value, y = cursorY.value;
      const tile = Math.max(1, Math.round(tileSize));
      const radius = tile * 7;
      const left = Math.max(0, Math.floor((x - radius) / tile) * tile);
      const top = Math.max(0, Math.floor((y - radius) / tile) * tile);
      const right = Math.min(width, Math.ceil((x + radius) / tile) * tile);
      const bottom = Math.min(height, Math.ceil((y + radius) / tile) * tile);
      if (right <= left || bottom <= top) return;

      ctx.save();
      if (clip) ctx.clip(clip);
      ctx.fillStyle = "#e8efd2";
      ctx.fillRect(left, top, right - left, bottom - top);
      for (let ty = top; ty < bottom; ty += tile) {
        for (let tx = left; tx < right; tx += tile) {
          const dx = tx + tile / 2 - x, dy = ty + tile / 2 - y;
          const distance = Math.hypot(dx, dy);
          const influence = Math.max(0, 1 - distance / radius) ** 2 * strength;
          const shift = 29 * influence / Math.hypot(distance, tile * 0.65);
          const inset = tile * 0.31 * influence;
          const w = Math.min(tile, width - tx), h = Math.min(tile, height - ty);
          ctx.drawImage(original, tx * scale, ty * scale, w * scale, h * scale,
            tx + dx * shift + inset, ty + dy * shift + inset,
            w * (1 - 2 * inset / tile), h * (1 - 2 * inset / tile));
        }
      }
      ctx.restore();
    },
  };
}
