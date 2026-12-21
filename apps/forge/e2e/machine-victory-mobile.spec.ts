import { test, expect, type Page, type Locator } from "@playwright/test";

test.use({ hasTouch: true });

async function center(node: Locator) {
  await expect(node).toBeVisible();
  const box = (await node.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function checkVictory(page: Page) {
  const card = page.locator(".lv-card.solved");
  const win = card.locator("[data-machine-win]");
  await expect(win).toBeVisible();
  const sheet = (await card.boundingBox())!;
  const parts = page.locator(".canvas [data-part]");
  await expect(parts.first()).toBeVisible();
  const top = await parts.evaluateAll((nodes) =>
    Math.min(...nodes.map((n) => n.getBoundingClientRect().top)),
  );
  expect(sheet.y + sheet.height).toBeLessThan(top);
  expect(
    await card.evaluate(
      (node) =>
        node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1,
    ),
  ).toBe(true);
  for (const button of await win.locator(".btn").all()) {
    await expect(button).toBeInViewport({ ratio: 1 });
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  return win;
}

for (const [width, height] of [
  [390, 844],
  [375, 667],
] as const)
  test(`phone ${width} keeps the finished circuit visible while continuing the campaign`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const pin = (part: string, id: string) =>
      page.locator(`.pin-hit[data-part-of="${part}"][data-pin="${id}"]`);
    const link = async (from: Locator, to: Locator) => {
      const a = await center(from),
        z = await center(to);
      await page.mouse.move(a.x, a.y);
      await page.mouse.down();
      await page.mouse.move(z.x, z.y, { steps: 10 });
      await page.mouse.up();
    };
    const a = pin("io_A", "o"),
      y = pin("io_Y", "i");
    await page.goto("/#/machine/wire");
    await expect(a).toBeInViewport({ timeout: 20000 });
    await expect(page.locator('[data-wire-guide="connect"]')).toBeVisible();
    await link(a, y);
    await expect(page.locator('[data-wire-guide="flip"]')).toBeVisible();
    await page.locator(".canvas [data-part=io_A]").tap();
    const power = await checkVictory(page);
    await power.getByRole("button", { name: "Next · NOT from NAND" }).tap();
    await expect(page).toHaveURL(/#\/machine\/not$/);
    await page.getByRole("button", { name: "Place NAND", exact: true }).first().tap();
    const ia = await center(a),
      iy = await center(y);
    await page.touchscreen.tap((ia.x + iy.x) / 2, (ia.y + iy.y) / 2);
    const gates = page.locator(".canvas [data-part].kind-nand");
    await expect(gates).toHaveCount(1);
    const id = (await gates.first().getAttribute("data-part"))!;
    await link(a, pin(id, "i0"));
    await link(a, pin(id, "i1"));
    await link(pin(id, "o"), y);
    const inverter = await checkVictory(page);
    const fold = page.locator(".cs-spec-fold");
    await fold.tap();
    await expect(page.locator("[data-performance] summary")).toBeVisible();
    await expect(page.locator(".cs-result-improve")).toBeVisible();
    await fold.tap();
    if (width === 375) {
      await inverter.getByRole("button", { name: "Play Pixel Run" }).tap();
      await expect(page).toHaveURL(/#\/machine\/play$/);
      await expect(page.getByText("Your NOT chip controls the A button.")).toBeVisible();
      return;
    }
    await inverter.getByRole("button", { name: "Next · AND" }).tap();
    await expect(page).toHaveURL(/#\/machine\/and$/);
    await expect(pin("io_B", "o")).toBeVisible();
    const start = await center(a),
      end = await center(y);
    for (const k of [0.31, 0.67]) {
      await page.keyboard.press("1");
      await page.mouse.click(start.x + (end.x - start.x) * k, end.y);
      await page.keyboard.press("Escape");
    }
    await expect(gates).toHaveCount(2);
    const left = (await gates.first().getAttribute("data-part"))!,
      right = (await gates.last().getAttribute("data-part"))!;
    await link(a, pin(left, "i0"));
    await link(pin("io_B", "o"), pin(left, "i1"));
    await link(pin(left, "o"), pin(right, "i0"));
    await link(pin(left, "o"), pin(right, "i1"));
    await link(pin(right, "o"), y);
    const and = await checkVictory(page);
    await expect(and.getByRole("button", { name: "Play Bit Art" })).toBeVisible();
  });
