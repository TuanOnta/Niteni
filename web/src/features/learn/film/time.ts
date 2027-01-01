export const clamp = (value: number, least = 0, most = 1) => Math.max(least, Math.min(most, value));

/** How much of something has happened, from 0 to 1. */
export const part = (now: number, start: number, length: number) =>
  length <= 0 ? Number(now >= start) : clamp((now - start) / length);

export const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** Starts and ends slowly. */
export const smooth = (p: number) => p * p * (3 - 2 * p);

/** Starts fast and comes to rest. */
export const settle = (p: number) => 1 - (1 - p) ** 3;

/** Goes a little too far and comes back, like something that has weight. */
export const spring = (p: number) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;

/** Goes up and comes down again. */
export const bump = (p: number) => Math.sin(Math.PI * clamp(p));

/** Falls, and jumps up twice, lower each time. From 1 at the top to 0 on the ground. */
export const bounce = (p: number) =>
  p < 0.55
    ? 1 - (p / 0.55) ** 2
    : p < 0.83
      ? 0.11 * (1 - ((p - 0.69) / 0.14) ** 2)
      : 0.025 * (1 - ((p - 0.915) / 0.085) ** 2);
