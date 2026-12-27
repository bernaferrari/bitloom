import { expect, test } from "@playwright/test";
import { visibleParts } from "./editor-controls";

test("connect two parts by clicking, cancel, undo and reconnect by dragging", async ({
  page,
}, info) => {
  await page.goto("/#/build");
  const canvas = page.locator("svg.canvas");
  const touch = !!info.project.use.hasTouch;
  const box = (await canvas.boundingBox())!;
  for (const [name, fraction] of [
    ["Switch", 0.28],
    ["Light", 0.72],
  ] as const) {
    await visibleParts(page).getByRole("button", { name, exact: true }).click();
    await page.mouse.click(box.x + box.width * fraction, box.y + box.height * 0.4);
  }
  const source = canvas.locator('[data-pin="o"]');
  const sink = canvas.locator('[data-pin="i"]');
  const draft = canvas.locator(".wire-draft");
  const begin = () => (touch ? source.tap({ force: true }) : source.click({ force: true }));
  await begin();
  await expect(draft).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(draft).toHaveCount(0);
  await begin();
  if (touch) await sink.tap({ force: true });
  else await sink.click({ force: true });
  const light = canvas.locator("[data-light-state]");
  await expect(light).toHaveAttribute("data-light-state", "low");
  await canvas.locator("[data-switch-state]").click();
  await expect(light).toHaveAttribute("data-light-state", "high");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(canvas.locator(".pin[data-connected]")).toHaveCount(0);
  await source.dragTo(sink, { force: true });
  await expect(canvas.locator(".pin[data-connected]")).toHaveCount(2);
});

test("layers find parts and share the canvas selection", async ({ page }) => {
  await page.goto("/#/starter");
  const shelf = page.locator(".cs-shelf");
  test.skip(!(await page.evaluate(() => matchMedia("(min-width: 1100px)").matches)));
  await page.getByRole("switch", { name: "B", exact: true }).click();
  await expect(page.locator(".cs-starter-lab output")).toContainText("1 + 1 = 2");
  await shelf.getByRole("button", { name: "Layers" }).click();
  const carry = shelf.locator("[data-layers] button").filter({ hasText: "Carry" }).locator("svg");
  await expect(carry).toHaveAttribute("data-layer-bit", "1");
  await page.getByRole("switch", { name: "B", exact: true }).click();
  await expect(carry).toHaveAttribute("data-layer-bit", "0");
  const search = shelf.getByRole("searchbox");
  await search.fill("xor");
  await search.press("Enter");
  await expect(page.locator("svg.canvas .kind-xor")).toHaveClass(/selected/);
  await search.fill("");
  await shelf
    .locator("[data-layers] button")
    .filter({ hasText: "AND" })
    .click({ modifiers: ["Shift"] });
  await expect(page.locator("svg.canvas .part.selected")).toHaveCount(2);
  await shelf.getByRole("button", { name: "New circuit" }).click();
  await expect(page.locator(".cs-workbench-welcome")).toBeVisible();
  await page.getByRole("button", { name: "Light switch", exact: true }).click();
  await expect(page.locator("svg.canvas .part")).toHaveCount(2);
});
