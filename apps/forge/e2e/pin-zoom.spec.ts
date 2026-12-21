import { test, expect, type Locator, type Page } from "@playwright/test";

async function center(el: Locator) {
  const box = (await el.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function place(page: Page, key: string, x: number, y: number) {
  await page.keyboard.press(key);
  await page.mouse.move(x, y);
  await page.mouse.click(x, y);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-focus-pins]")).toBeVisible();
}

async function connect(page: Page, from: Locator, to: Locator, handle = from) {
  const a = await center(handle);
  const b = await center(to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 12 });
  await page.mouse.up();
  await expect(from.locator("..").locator(".pin")).toHaveAttribute("data-connected", "true");
  await expect(to.locator("..").locator(".pin")).toHaveAttribute("data-connected", "true");
}

test("read every decoder pin and wire the first row even below 9px spacing", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/#/machine/decode");
  const strip = page.locator("[data-lesson-zoom]");
  await expect(strip).toBeVisible({ timeout: 20000 });
  const scale = strip.locator("span");
  await expect(scale).toHaveText(/^1[0-3]\d%$/);
  await place(page, "7", 760, 355);
  await page.locator(".kind-decoder[data-part]").click();
  await page.getByRole("button", { name: "Properties" }).click();
  const bits = page.locator(".gm-inspector input[inputmode=numeric]");
  await bits.fill("4");
  await bits.press("Enter");
  await page.mouse.click(488, 385);
  const pin = (i: number) => page.locator(`.pin-hit[data-pin="o${i}"]`);
  await expect(pin(15)).toBeAttached();
  const before = await center(pin(5));
  await page.mouse.move(before.x, before.y);
  await page.keyboard.press("Minus");
  await page.keyboard.press("Minus");
  await expect(scale).toHaveText(/^[67]\d%$/);
  // The readout updates before the canvas transform. Measure the anchor
  // only once both zoom steps have reached the pins.
  await expect
    .poll(async () => (await center(pin(1))).y - (await center(pin(0))).y)
    .toBeLessThan(9);
  const after = await center(pin(5));
  expect(Math.abs(before.x - after.x)).toBeLessThan(1);
  expect(Math.abs(before.y - after.y)).toBeLessThan(1);
  await expect(page.locator("[data-bit-number]")).toHaveText(
    Array.from({ length: 16 }, (_, i) => String(i)),
  );
  for (let i = 0; i < 16; i++) {
    expect(
      await pin(i).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el;
      }),
    ).toBe(true);
  }
  await connect(page, pin(0), page.locator('.pin-hit[data-part-of="io_BSEL"]'));
  await expect(pin(1).locator("..").locator(".pin")).not.toHaveAttribute("data-connected", "true");
  await connect(
    page,
    pin(15),
    page.locator('.pin-hit[data-part-of="io_JMP"]'),
    pin(15).locator("..").locator("[data-bit-number] text"),
  );
  await strip.getByRole("button", { name: "Zoom to pins" }).click();
  await expect(scale).toHaveText("260%");
  // Canvas transforms land on the next animation frame after the zoom readout.
  await expect
    .poll(async () => (await center(pin(1))).y - (await center(pin(0))).y)
    .toBeGreaterThan(24);
  await expect(page.locator(".kind-decoder[data-part] .pin-label")).toHaveCount(17);
  await expect(page.locator(".kind-decoder[data-part] .pin-label").last()).toBeVisible();
  expect((await center(pin(0))).y).toBeGreaterThan((await center(strip)).y + 25);
  expect((await center(pin(15))).y).toBeLessThan(
    (await center(page.locator(".gm-hotbar-wrap"))).y - 45,
  );
  await page.keyboard.press("Shift+Digit1");
  await expect(scale).toHaveText(/^1[0-3]\d%$/);
});

test("the phone strip stays between the goal and board and frames a splitter", async ({
  page,
  hasTouch,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/machine/decode");
  const strip = page.locator("[data-lesson-zoom]");
  await expect(strip).toBeVisible({ timeout: 20000 });
  const scale = strip.locator("span");
  // Font and toolbar metrics change how much space Fit can use. Check the
  // actual work area, including the lowest pin just above the parts tray.
  const expectBoardFit = async () => {
    await expect(scale).toHaveText(/^[6-9]\d%$/);
    const pins = page.locator('.pin-hit[data-part-of^="io_"]');
    await expect(pins).toHaveCount(10);
    const tools = (await strip.boundingBox())!;
    const tray = (await page.locator(".cs-hotbar").boundingBox())!;
    const bounds = await pins.evaluateAll((items) =>
      items.map((el) => el.getBoundingClientRect().toJSON()),
    );
    for (const pin of bounds) {
      expect(pin.top).toBeGreaterThan(tools.y + tools.height);
      expect(pin.bottom).toBeLessThan(tray.y);
      expect(pin.left).toBeGreaterThan(0);
      expect(pin.right).toBeLessThan(390);
    }
  };
  await expectBoardFit();
  await place(page, "5", 194, 469);
  const goal = (await page.locator(".lv-card").boundingBox())!;
  const bar = (await strip.boundingBox())!;
  expect(bar.y).toBeGreaterThan(goal.y + goal.height);
  expect(bar.x).toBeGreaterThan(0);
  expect(bar.y + bar.height).toBeLessThan(
    (await center(page.locator('.pin-hit[data-part-of="io_ALUFN"]'))).y,
  );
  await expect(page.locator("[data-bit-number]")).toHaveText(["0", "1", "2", "3"]);
  const activate = (name: string) => {
    const button = strip.getByRole("button", { name, exact: true });
    return hasTouch ? button.tap() : button.click();
  };
  await activate("Zoom to pins");
  await expect(scale).toHaveText("260%");
  await expect(page.locator(".kind-split .cs-bit-index").last()).toBeVisible();
  await activate("Zoom out");
  await expect(scale).toHaveText("208%");
  await activate("Zoom in");
  await expect(scale).toHaveText("260%");
  await activate("Fit");
  await expectBoardFit();
  await connect(
    page,
    page.locator('.pin-hit[data-pin="b0"]'),
    page.locator('.pin-hit[data-part-of="io_BSEL"]'),
  );
});

test("16-way splitter targets remain distinct after rotation and an overview zoom", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/#/machine/decode");
  const strip = page.locator("[data-lesson-zoom]");
  await expect(strip).toBeVisible({ timeout: 20000 });
  await expect(strip.locator("span")).toHaveText(/^1[0-3]\d%$/);
  await place(page, "5", 698, 305);
  const splitter = page.locator(".kind-split[data-part]");
  await splitter.click();
  await page.getByRole("button", { name: "Properties" }).click();
  await page.getByRole("button", { name: "Bits: 16", exact: true }).click();
  await page.mouse.click(488, 349);
  const pins = page.locator('.pin-hit[data-pin^="b"]');
  await expect(pins).toHaveCount(16);
  await expect(page.locator("[data-bit-number]")).toHaveCount(16);
  await splitter.click();
  await page.keyboard.press("r");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Minus");
  await page.keyboard.press("Minus");
  // Sample both pins in the same frame. A camera update can land between independent reads.
  await expect(strip.locator("span")).toHaveText(/^[67]\d%$/);
  await expect(async () => {
    const [b0, b1] = await pins.evaluateAll((nodes) =>
      nodes.slice(0, 2).map((node) => {
        const r = node.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      }),
    );
    expect(b0!.y).toBeCloseTo(b1!.y, 1);
    expect(Math.abs(b1!.x - b0!.x)).toBeLessThan(9);
  }).toPass({ timeout: 3000 });
  expect(
    await pins.evaluateAll((nodes) =>
      nodes.every((node) => {
        const r = node.getBoundingClientRect();
        return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === node;
      }),
    ),
  ).toBe(true);
  await strip.getByRole("button", { name: "Zoom to pins" }).click();
  await expect(strip.locator("span")).toHaveText("260%");
  await expect(splitter.locator(".cs-bit-index").last()).toBeVisible();
});

test("short phone controls sit beside the output column", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/#/machine/decode");
  const strip = page.locator("[data-lesson-zoom][data-compact]");
  await expect(strip).toBeVisible({ timeout: 20000 });
  await expect(strip.locator("span")).toHaveText(/^[34]\d%$/);
  await place(page, "5", 142, 403);
  const clip = (await strip.boundingBox())!;
  const names = page.locator(".canvas .kind-led .part-label, .canvas .kind-probe .part-label");
  await expect(names).toHaveCount(9);
  expect(
    await names.evaluateAll(
      (nodes, limit) => nodes.every((node) => node.getBoundingClientRect().right < limit),
      clip.x,
    ),
  ).toBe(true);
  await strip.getByRole("button", { name: "Zoom to pins" }).click();
  await expect(page.locator(".kind-split .cs-bit-index").first()).toBeVisible();
  expect((await center(page.locator('.pin-hit[data-pin="b0"]'))).x).toBeLessThan(clip.x);
});
