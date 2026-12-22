import { expect, test } from "@playwright/test";

test("repair a wrong sum, rewind, share and open the actual gates", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#/starter");
  await expect(page.getByRole("button", { name: "Fix the calculator" })).toBeHidden();
  await page.locator("[data-processor-menu] summary").click();
  await page.getByRole("button", { name: "Fix the calculator" }).click();
  await expect(page).toHaveURL(/#\/repair$/);
  const display = page.locator("[data-display]");
  await expect(display).toHaveAccessibleName(/1 \+ 1 = 3/);
  await page.locator("[data-trace-key]").click();
  await expect(page.locator("[data-wiring]")).toHaveAttribute("data-traced", "sum");
  await page.locator('[data-light="1"]').click();
  await expect(page.locator("[data-wiring]")).toHaveAttribute("data-traced", "carry");
  await page.locator("[data-keys] button").first().click();
  await page.getByRole("button", { name: "Show a failing sum" }).click();
  await page.getByRole("button", { name: "AND", exact: true }).click();
  await expect(page.locator("[data-solved]")).toHaveAttribute("data-solved", "false");
  await page.getByRole("button", { name: "XOR", exact: true }).press("Enter");
  await expect(display).toHaveAccessibleName(/1 \+ 1 = 2/);
  await expect(page.locator("h1")).toHaveText("Calculator fixed");
  await page.getByRole("button", { name: "Undo gate change" }).click();
  await expect(page.locator("[data-solved]")).toHaveAttribute("data-solved", "false");
  await page.getByRole("button", { name: "Redo gate change" }).click();
  await page.getByRole("button", { name: "Share repair" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/#\/repair\/3abc$/);
  await page.goto(link);
  const history = page.getByRole("combobox", { name: "Gate history" });
  await expect(history).toHaveValue("2");
  await expect(history.locator("option")).toHaveText([
    "1 · OR · 3/4 correct",
    "2 · AND · 1/4 correct",
    "3 · XOR · 4/4 correct",
  ]);
  await history.selectOption("0");
  await expect(display).toHaveAccessibleName(/1 \+ 1 = 3/);
  await history.selectOption("2");
  await page.getByRole("button", { name: "Repair tools" }).click();
  await page.getByRole("button", { name: "Open in editor" }).click();
  await expect(page.locator("svg.canvas .kind-xor")).toHaveCount(1);
  await expect(page.locator('svg.canvas [data-switch-state="on"]')).toHaveCount(2);
  await expect(
    page.locator("svg.canvas .kind-led").filter({ hasText: "Carry" }).locator("[data-light-state]"),
  ).toHaveAttribute("data-light-state", "high");
});

test("the console shows gate predictions and sends a repaired calculator straight to the power mission", async ({
  page,
}) => {
  await page.goto("/#/machine/repair");
  const xor = page.getByRole("button", { name: "XOR", exact: true });
  const or = page.getByRole("button", { name: "OR", exact: true });
  const next = page.getByRole("button", { name: /Next · Make the light turn on/ });
  await expect(next).toHaveCount(0);
  await expect(xor).toHaveAccessibleDescription(/^Sum 0/);
  await expect(or).toHaveAccessibleDescription(/^Sum 1/);
  await page.locator('[data-source="0"]').click();
  await expect(xor).toHaveAccessibleDescription(/^Sum 1/);
  await expect(or).toHaveAttribute("aria-pressed", "true");
  await page.locator('[data-source="0"]').click();
  await xor.click();
  await expect(page.locator("[data-heading]")).toContainText("Carry adds 2");
  const compare = page.locator("[data-compare]");
  await expect(compare).toContainText("1 OR 1 → 1");
  await expect(compare).toContainText("1 XOR 1 → 0");
  await page.locator('[data-source="1"]').click();
  await expect(compare).toContainText("1 XOR 0 → 1");
  await expect(page.getByRole("button", { name: "My console", exact: true })).toHaveCount(1);
  await expect(page.locator("[data-repair] footer button").first()).toHaveAccessibleName(
    "My console",
  );
  await next.click();
  await expect(page).toHaveURL(/#\/machine\/wire$/);
  await expect(page.locator('[data-wire-guide="connect"]')).toBeVisible();
});

test("predict four XOR changes on the live calculator without blocking the next mission", async ({
  page,
}) => {
  await page.goto("/#/machine/repair");
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("XOR").press("Enter");
  const quiz = page.locator("[data-prediction]");
  await expect(page.locator("[data-build-power]")).toBeEnabled();
  await expect(quiz).toContainText("1 XOR 0 → ?");
  await expect(button("Sum 0")).toBeFocused();
  for (const [a, b, sum] of [
    [1, 0, 1],
    [0, 0, 0],
    [0, 1, 1],
    [1, 1, 0],
  ] as const) {
    await expect(quiz).toContainText(`${a} XOR ${b} → ?`);
    const guess = a === 1 && b === 0 ? 0 : sum;
    await button("Sum " + guess).press("Enter");
    await expect(page.locator("[data-display]")).toHaveAccessibleName(
      new RegExp(`^${a} \\+ ${b} = ${a + b}`),
    );
    await expect(quiz.locator("[data-hit]")).toHaveAttribute("data-hit", String(guess === sum));
    await expect(quiz).toContainText(sum ? "inputs differ" : "inputs match");
    await expect(button("Try another")).toBeFocused();
    await button("Try another").press("Enter");
  }
  await button("Try a different gate").click();
  await button("AND").click();
  await expect(quiz).toHaveCount(0);
  await button("Undo gate change").click();
  await expect(quiz).toContainText("1 XOR 0 → ?");
});

test("a phone prediction follows manual switch changes and leaves the console unlocked", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/machine");
  await page.locator("[data-tools] select").selectOption("pt");
  await page.locator("[data-go]").click();
  await page.getByRole("button", { name: "XOR", exact: true }).click();
  const quiz = page.locator("[data-prediction]");
  await expect(quiz).toContainText("Se inverter B");
  await quiz.locator('[data-predict-bit="0"]').click();
  await expect(quiz).toContainText("Você escolheu 0");
  await expect(quiz).toContainText("Entradas diferentes");
  await page.locator('[data-source="0"]').click();
  await expect(quiz).toContainText("0 XOR 1 → ?");
  await expect(page.locator("[data-build-power]")).toBeInViewport({ ratio: 1 });
  await page.locator("[data-build-power]").click();
  await expect(page).toHaveURL(/#\/machine\/wire$/);
});

test("keep the repair steady while tracing, swapping, solving and guessing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/machine/repair");
  const bench = page.locator("[data-bench]");
  await expect(bench).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const positions = () =>
    page
      .locator("[data-display],[data-wiring],[data-readout],footer[data-power-next]")
      .evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().top)));
  const baseline = await positions();
  const gate = (name: string) => page.getByRole("button", { name, exact: true });
  await expect(page.locator("[data-tray] button")).toHaveCount(4);
  await expect(gate("Open in editor")).toBeHidden();
  await page.locator("[data-display]").click();
  expect(await positions()).toEqual(baseline);
  await gate("AND").click();
  expect(await positions()).toEqual(baseline);
  await gate("XOR").click();
  expect(await positions()).toEqual(baseline);
  await gate("Sum 0").click();
  expect(await positions()).toEqual(baseline);
  await gate("Try a different gate").click();
  await gate("More gates").click();
  await gate("NAND").click();
  await expect(gate("NAND")).toHaveAttribute("aria-pressed", "true");
  await gate("Repair tools").click();
  await gate("Restart").click();
  await expect(gate("OR")).toHaveAttribute("aria-pressed", "true");
  await expect(gate("NAND")).toHaveCount(0);
});
