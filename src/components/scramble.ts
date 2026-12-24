const glyphs = "#%+*?[]{}<>/=!_";

export function scramble(text: string, progress: number) {
  return text.replace(/[A-Z0-9]/gi, (letter, index: number) =>
    index < text.length * progress
      ? letter
      : glyphs[Math.floor(Math.random() * glyphs.length)],
  );
}
