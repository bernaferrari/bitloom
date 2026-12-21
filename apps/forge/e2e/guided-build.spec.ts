import { expect, test, type Locator } from "@playwright/test";
test("program real eight-bit overflow, rewind, and resume the chosen build", async ({
  page,
}) => {
  await page.goto("/#/machine");
  await page.locator("[data-open-chapters]").click();
  await page.locator("[data-guided-entry]").click();
  const trace = page.locator("[data-cpu-step]");
  await expect(trace).toContainText("LDI(1, R0)");
  await page.locator("[data-live] select").selectOption("65");
  const step = page.locator("[data-clock-step]");
  const y = (await step.boundingBox())!.y;
  for (let i = 0; i < 7; i++) {
    await step.click();
    expect(Math.abs((await step.boundingBox())!.y - y)).toBeLessThan(1);
  }
  await expect(page.locator("[data-ports] b")).toHaveText([
    "65",
    "130",
    "4",
    "8",
  ]);
  await step.click();
  await expect(page.locator("[data-ports] b")).toHaveText(["·", "·", "·", "·"]);
  await page.reload();
  await expect(page.locator("[data-project-head] select")).toHaveValue("cpu");
  await page.locator("[data-go]").click();
  await expect(page).toHaveURL(/#\/machine\/decode$/);
  await page
    .getByRole("button", { name: "My console", exact: true })
    .first()
    .click();
  await expect(page.locator("[data-project-head] select")).toHaveValue("cpu");
});
test("build the inverter and use it in a calculator", async ({ page }) => {
  const middle = async (node: Locator) => {
    await expect(node).toBeVisible();
    const box = (await node.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const pin = (part: string, name: string) =>
    page.locator(`.pin-hit[data-part-of="${part}"][data-pin="${name}"]`);
  const link = async (source: Locator, target: Locator) => {
    const from = await middle(source),
      to = await middle(target);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  };
  await page.goto("/#/machine");
  await page.locator("[data-guided-entry]").click();
  await page.getByRole("button", { name: "A · 8" }).click();
  await expect(page.locator("[data-sum] strong")).toHaveText("16");
  await page.locator("[data-go]").click();
  await expect(page).toHaveURL(/#\/machine\/not$/);
  await page.getByRole("button", { name: "Place NAND", exact: true }).click();
  const input = pin("io_A", "o"),
    output = pin("io_Y", "i");
  const a = await middle(input),
    y = await middle(output);
  await page.mouse.click((a.x + y.x) / 2, (a.y + y.y) / 2);
  const gate = page.locator(".canvas [data-part].kind-nand");
  await expect(gate).toHaveCount(1);
  const id = (await gate.getAttribute("data-part"))!;
  await link(input, pin(id, "i0"));
  await link(input, pin(id, "i1"));
  await link(pin(id, "o"), output);
  await expect(page.locator("[data-lab-earned]")).toContainText("+1");
  await page.locator("[data-machine-win] .primary").click();
  await expect(page.locator("[data-live]")).toContainText("NOT");
  await expect(page.locator("[data-project-head]")).toContainText("1 / 7");
  await page.locator("[data-lab-tool] summary").click();
  await page.locator("[data-install]").click();
  await expect(page.locator("[data-byte] output")).toHaveText("256");
  await page.reload();
  await expect(page.locator("[data-byte] output")).toHaveText("256");
  await page.locator("[data-byte] input").last().fill("255");
  await expect(page.locator("[data-byte] output")).toHaveText("510");
  await page.locator("[data-go]").click();
  await expect(page).toHaveURL(/#\/machine\/and$/);
});
test("find a missing CPU part and build it without losing the destination", async ({
  page,
}) => {
  await page.goto("/#/machine/breath");
  await page
    .getByRole("button", { name: /All parts/ })
    .first()
    .click();
  const search = page.getByRole("searchbox").first();
  await search.fill("ALU");
  await search.press("Enter");
  const build = page.locator("[data-build-missing=alu8]");
  await expect(build).toBeFocused();
  await build.click();
  await expect(page).toHaveURL(/#\/machine\/alu8$/);
  await expect(page.locator(".lv-card")).toContainText("First breath");
});
test("credits from lessons buy a seekable logic analyzer, once", async ({
  page,
}) => {
  await page.goto("/#/machine");
  await page.evaluate(() =>
    localStorage.setItem(
      "forge:course",
      JSON.stringify({
        "info/what": true,
        "info/entropy": true,
        "info/binary": true,
      }),
    ),
  );
  await page.locator("[data-open-chapters]").click();
  await page.locator("[data-guided-entry]").click();
  await page.locator("[data-lab-tool] summary").click();
  await page.locator("[data-install]").click();
  await page.locator("[data-cpu-scope] summary").click();
  await page.locator("[data-clock-step]").click();
  await page.locator("[data-scope-chart]").press("ArrowLeft");
  await expect(page.locator("[data-cpu-step]")).toContainText("LDI(1, R0)");
  await expect(page.locator("[data-lab-tool]")).toContainText("0 ◆");
});
