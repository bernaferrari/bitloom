import { expect, test, type Page } from "@playwright/test";

async function chapter(page: Page, pack: string, title: string) {
  await page.goto("/#/machine");
  await page.getByRole("button", { name: "All chapters" }).click();
  await page.locator('[data-package="' + pack + '"]').click();
  await page
    .locator("[data-chapters] details[open]")
    .getByRole("button", { name: title, exact: true })
    .click();
}

test("try an instruction on a real decoder and keep the opcode visible across a wide table", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await chapter(page, "cpu", "Read the instruction");
  await page.locator("[data-go]").click();
  await page.locator("[data-open-scope]").click();
  const guide = page.locator("[data-cpu-guide]");
  await expect(guide.locator("[data-scope-asm]")).toContainText("LDI(7");
  await expect(guide.locator("[data-scope-write=true]")).toHaveText("R0 7");
  await guide.locator("[data-scope-step]").click();
  await expect(guide.locator("[data-scope-flow]")).toContainText("7 → OUT");
  await expect(guide.locator("[data-pin=MWR]")).toHaveAttribute("data-on", "true");
  await guide.locator("[data-scope-apply]").click();
  await expect(guide).toHaveCount(0);
  await page.getByText("Truth table", { exact: true }).click();
  const wrap = page.locator("[data-truth-sheet] [data-truth-scroll]");
  await expect(wrap.locator("tr[data-current] td[data-arg]")).toHaveText("11");
  const op = wrap.locator("thead [data-arg]");
  const old = (await op.boundingBox())!.x;
  await wrap.evaluate((node) => {
    node.scrollLeft = node.scrollWidth;
    node.scrollTop = node.scrollHeight;
  });
  expect(await wrap.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  expect((await op.boundingBox())!.x).toBeCloseTo(old, 0);
  await page.locator("[data-truth-expand]").click();
  const full = page.locator("[data-truth-dialog]");
  await expect(full.locator("tbody tr")).toHaveCount(16);
  expect(
    await full.locator("[data-truth-scroll]").evaluate((n) => n.scrollWidth <= n.clientWidth),
  ).toBe(true);
  await full.locator(".cs-spec-try").nth(3).click();
  await expect(full.locator("tr[data-current] td[data-arg]")).toHaveText("3");
  await page.keyboard.press("Escape");
  await expect(full).toHaveCount(0);
  await expect(wrap.locator("tr[data-current] td[data-arg]")).toHaveText("3");
});

test("show earlier revisions and return to the next upgrade after a jump to First breath", async ({
  page,
}) => {
  await chapter(page, "assembly", "The Mini-Beta");
  await expect(page.locator("[data-cpu-path] [data-upgrade]")).toHaveCount(3);
  await page.locator("[data-go]").click();
  await page.locator("[data-upgrade=breath]").click();
  await expect(page.locator(".cs-spec-link").first()).toContainText("Loops");
  await page.locator("[data-open-scope]").click();
  await expect(page.locator("[data-scope-asm]")).toContainText("LDI(7");
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-cpu-guide]")).toHaveCount(0);
});

test("repair three starter programs in the assembly lab opened directly from the console", async ({
  page,
}) => {
  await page.goto("/#/machine");
  await page
    .locator("[data-links]")
    .getByRole("button", { name: /Assembly lab|Program the CPU/ })
    .click();
  const choices = page.locator("[data-first-program]");
  const result = page.locator(".cs-cpu-result");
  await expect(choices).toContainText("R0");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(result).toBeVisible();
  await expect(result).not.toHaveAttribute("data-pass", "true");
  for (const [index, op] of ["OUT(R0)", "ADD(R0, R1, R2)", "BNE(R0, loop)"].entries()) {
    if (index > 0) await result.getByRole("button").last().click();
    await choices.getByRole("button", { name: op, exact: true }).click();
    await page.getByRole("button", { name: "Check all tests", exact: true }).click();
    await expect(result).toHaveAttribute("data-pass", "true");
  }
});
