import { test, expect } from "@playwright/test";
test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
test("drag a gate directly from the touch shelf or tap twice", async ({ page }) => {
  await page.goto("/#/machine/and");
  const slot = page.locator(".cs-hotbar .cs-slot").filter({ hasText: "NAND" });
  const box = (await slot.boundingBox())!;
  const a = (await page.locator('.pin-hit[data-part-of="io_A"]').boundingBox())!;
  const y = (await page.locator('.pin-hit[data-part-of="io_Y"]').boundingBox())!;
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const to = { x: (a.x + y.x) / 2, y: y.y + 5 };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [from] });
  for (let i = 1; i <= 12; i++)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [
        { x: from.x + ((to.x - from.x) * i) / 12, y: from.y + ((to.y - from.y) * i) / 12 },
      ],
    });
  await expect(page.locator(".gm-ghost")).toBeVisible();
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(page.locator(".canvas .kind-nand[data-part]")).toHaveCount(1);
  await expect(slot).toHaveAttribute("aria-pressed", "false");
  await slot.tap();
  await expect(page.locator(".cs-place-hint")).toContainText("Tap the board");
  await page.touchscreen.tap(to.x + 60, to.y);
  await expect(page.locator(".canvas .kind-nand[data-part]")).toHaveCount(2);
  await expect(slot).toHaveAttribute("aria-pressed", "false");
});
