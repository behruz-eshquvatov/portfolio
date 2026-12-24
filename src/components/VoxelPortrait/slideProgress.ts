export const slideSweepDuration = 250;

export function paintSlideProgress(
  bar: HTMLElement,
  phase: number,
  interval: number,
  countdownStart: number,
) {
  const sweepStart = interval - slideSweepDuration;
  const sweeping = phase >= sweepStart;
  const fill = sweeping
    ? (interval - phase) / slideSweepDuration
    : Math.max(0, (phase - countdownStart) / (sweepStart - countdownStart));

  bar.style.setProperty("--slide-progress-origin", sweeping ? "right" : "left");
  bar.style.setProperty("--slide-progress", String(fill));
}
