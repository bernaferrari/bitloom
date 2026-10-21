import type { Page } from "@playwright/test";

/** Trusted, ordered touch input with a deliberate human double-tap cadence. Awaiting two
 * touchscreen.tap calls can put hundreds of milliseconds of rendering between their timestamps. */
export async function doubleTap(page: Page, x: number, y: number) {
  const input = await page.context().newCDPSession(page);
  const start = Date.now() / 1000;
  try {
    for (const [type, offset] of [["touchStart", 0], ["touchEnd", .04], ["touchStart", .18], ["touchEnd", .22]] as const)
      await input.send("Input.dispatchTouchEvent", { type, timestamp: start + offset, touchPoints: type === "touchStart" ? [{ x, y, id: 1, radiusX: 1, radiusY: 1 }] : [] });
  } finally { await input.detach(); }
}
