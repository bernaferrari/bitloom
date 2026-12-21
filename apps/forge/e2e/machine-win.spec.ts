import { expect, test, type Locator } from "@playwright/test";

async function middle(node: Locator) {
  await expect(node).toBeVisible();
  const box = (await node.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test("wire the power switch, continue directly and play with the newly built NOT chip", async ({
  page,
}) => {
  const pin = (part: string, name: string) =>
    page.locator(`.pin-hit[data-part-of="${part}"][data-pin="${name}"]`);
  const link = async (source: Locator, target: Locator) => {
    const from = await middle(source);
    const to = await middle(target);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  };
  const input = pin("io_A", "o"),
    output = pin("io_Y", "i");
  const result = page.locator("[data-machine-win]");
  await page.goto("/#/machine");
  await page.getByRole("button", { name: "Start repair" }).click();
  await page.getByRole("button", { name: "XOR", exact: true }).click();
  await page.locator("[data-build-power]").click();
  await expect(page).toHaveURL(/#\/machine\/wire$/);
  await link(input, output);
  const monitor = page.locator("[data-live-device]");
  await expect(monitor).toContainText("Y=0");
  await monitor.locator('[data-handheld-key="a"]').click();
  await expect(monitor).toContainText("Y=1");
  await expect(result).toContainText("power switch");
  const power = monitor.getByRole("button", { name: "Power" });
  await power.click();
  await expect(monitor).toContainText("Y=0");
  await power.click();
  await expect(monitor).toContainText("Y=1");
  await expect(result.getByRole("button", { name: "My console" })).toBeVisible();
  await result.getByRole("button", { name: "Next · NOT from NAND" }).click();
  await expect(page).toHaveURL(/#\/machine\/not$/);
  await expect(page.locator(".lv-card")).toContainText("NOT from NAND");
  await page.getByRole("button", { name: "Place NAND", exact: true }).click();
  const a = await middle(input),
    y = await middle(output);
  await page.mouse.click((a.x + y.x) / 2, (a.y + y.y) / 2);
  const gate = page.locator(".canvas [data-part].kind-nand");
  await expect(gate).toHaveCount(1);
  const id = (await gate.getAttribute("data-part"))!;
  const guide = page.locator("[data-machine-guide]");
  await expect(guide).toHaveCount(0);
  await page.getByRole("button", { name: "Show wiring" }).click();
  await expect(guide).toBeVisible();
  await link(input, pin(id, "i0"));
  await link(input, pin(id, "i1"));
  await link(pin(id, "o"), output);
  await expect(result).toContainText("A button");
  await expect(result.locator(".primary")).toContainText("Board 4");
  await result.getByRole("button", { name: "Play Pixel Run" }).click();
  await expect(page).toHaveURL(/#\/machine\/play$/);
  await expect(page.getByText("Your NOT chip controls the A button.")).toBeVisible();
  for (const key of ["a", "right", "down", "a", "left"])
    await page.locator('[data-handheld-key="' + key + '"]').click();
  await expect(page.locator("[data-pixel-victory]")).toBeVisible();
  const route = page.locator("[data-winning-route]");
  await expect(route.locator("code")).toContainText("LDI(4, R0)");
  await route.locator("button").nth(1).click();
  await expect(route.locator("code")).toContainText("LDI(1, R0)");
  await page.locator("[data-record]").click();
  await expect(page.locator("[data-arcade-program] textarea")).toHaveValue(
    /flip[\s\S]*right[\s\S]*down[\s\S]*flip[\s\S]*left/,
  );
  await page
    .locator("[data-arcade-program]")
    .getByRole("button", { name: "Run", exact: true })
    .click();
  await expect(page.locator("[data-pixel-victory]")).toBeVisible({ timeout: 10000 });
  await page.locator("[data-missions]").getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Build · AND", exact: true }).click();
  await expect(page).toHaveURL(/#\/machine\/and$/);
});
