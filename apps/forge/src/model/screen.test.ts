import { expect, it } from "vitest";
import { screenArea, screenPixel } from "./screen";

it("centres the glass on a square bezel and excludes all four margins from hit testing", () => {
  expect(screenArea(160, 160)).toEqual({ left: 16, top: 16, size: 128 });
  for (const [x, y] of [
    [15, 80],
    [80, 15],
    [144, 80],
    [80, 144],
  ] as const)
    expect(screenPixel(x, y, 160, 160, 16)).toBeUndefined();
});

it.each([8, 16, 32])("maps every pixel centre on a %i-wide display to its row-major index", (n) => {
  const { left, top, size } = screenArea(240, 160);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      expect(
        screenPixel(left + ((x + 0.5) * size) / n, top + ((y + 0.5) * size) / n, 240, 160, n),
      ).toBe(y * n + x);
});

it("tracks the first pixel when the display rotates", () => {
  expect(screenPixel(140, 20, 160, 160, 16, 1)).toBe(0);
  expect(screenPixel(140, 140, 160, 160, 16, 2)).toBe(0);
  expect(screenPixel(20, 140, 160, 160, 16, 3)).toBe(0);
});
