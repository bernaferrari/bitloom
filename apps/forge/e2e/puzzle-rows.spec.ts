import { expect, test } from "@playwright/test";

test("a failed truth table row drives the switches, output and diagnosis", async ({
  page,
}, info) => {
  await page.goto("/#/machine/not");
  // Bypass the inverter so both rows give the opposite of the requested value.
  const source = page.locator('.pin-hit[data-part-of="io_A"][data-pin="o"]');
  const target = page.locator('.pin-hit[data-part-of="io_Y"][data-pin="i"]');
  await source.dragTo(target, { steps: 14 });
  const rows = page.locator('.cs-spec-table tr[data-mark="fail"]');
  await expect(rows).toHaveCount(2);
  const cell = rows.last().locator("td").first();
  const bounds = await cell.boundingBox();
  if (!bounds) throw new Error("Missing input column");
  // Hit the input value, away from the small check mark at the end of the row.
  const x = bounds.x + bounds.width / 2;
  const y = bounds.y + bounds.height / 2;
  if (info.project.use.hasTouch) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  const monitor = page.locator("[data-monitor]");
  await expect(monitor).toContainText("A=1");
  await expect(monitor).toContainText("Y=1");
  await expect(rows.last().getByRole("button")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cs-spec-row")).toHaveText("A=1 → Y=1 (expected 0)");

  await rows.first().getByRole("button").press("Enter");
  await expect(monitor).toContainText("A=0");
  await expect(monitor).toContainText("Y=0");
  await expect(page.locator(".cs-spec-row")).toHaveText("A=0 → Y=0 (expected 1)");

  await page.locator('.canvas [data-part="io_A"] .interactive').click();
  await expect(rows.last().getByRole("button")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".cs-spec-row")).toHaveText("A=1 → Y=1 (expected 0)");
});
