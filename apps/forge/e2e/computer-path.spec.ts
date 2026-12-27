import { expect, test } from "@playwright/test";

test("builds one machine, rechecks every dependent chip and replays a student's file", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const pin = (key: string) => page.locator('[data-pin-key="' + key + '"]');
  const pack = page.locator("[data-package-chip]");
  const explanation = "The sign flips from positive to negative without a carry out of bit 3.";
  await page.goto("/");
  await expect(page).toHaveURL(/#\/path\/not$/);
  await page.locator(".cs-path-failure").click();
  await expect(page.locator("[data-trace]")).not.toHaveCount(0);
  await pin("a.o").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(pin("gate.i1")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(pack).toBeEnabled();
  await button("Undo").click();
  await expect(pack).toBeDisabled();
  await button("Redo").click();
  await pack.click();
  await page.goBack();
  await expect(page.locator('[data-stage="not"]')).toHaveAttribute("aria-current", "step");
  await page.goForward();
  for (const stage of ["and", "half", "full", "word", "alu", "cpu", "pipeline", "computer"]) {
    await expect(page.locator('[data-stage="' + stage + '"]')).toHaveAttribute(
      "aria-current",
      "step",
    );
    if (stage === "half") await button("10").click();
    const hint = button("Show next wire");
    await expect(hint).toBeVisible();
    for (let i = 0; i < 10 && (await hint.isVisible()); i++) {
      await hint.click();
      const endpoints = page.locator('[data-pin-key][data-guide="true"]');
      await expect(endpoints).toHaveCount(2);
      await endpoints.first().click();
      await endpoints.last().click();
    }
    await expect(page.locator(".cs-path-checks [data-passed]")).toBeVisible();
    if (stage === "half") {
      await expect(pack).toBeDisabled();
      await button("B").click();
      await expect(pack).toBeDisabled();
      await pin("sum.i").click();
      await expect(pack).toBeDisabled();
      await pin("carry.i").click();
      await expect(page.locator(".cs-path-instruction")).toContainText("1 + 1 = 10");
      await page.reload();
      await expect(pack).toBeEnabled();
    }
    if (stage === "alu") {
      await button("Overflow").click();
      await page.locator(".cs-path-transfer textarea").fill(explanation);
    }
    if (stage === "computer") {
      await expect(pack).toBeDisabled();
      await button("Run program").click();
      await expect(page.locator(".cs-path-clock output")).toContainText("→ 15", {
        timeout: 30_000,
      });
    }
    if (process.env.FORGE_CAPTURE_PATH)
      await page.screenshot({ path: info.outputPath(stage + ".png"), fullPage: true });
    await expect(pack).toBeEnabled({ timeout: 20_000 });
    await pack.click();
  }
  await expect(page.getByRole("heading", { name: "Your computer runs!" })).toBeVisible();
  await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Your computer runs!" })).toBeVisible();
  const downloading = page.waitForEvent("download");
  await button("Export work").first().click();
  const work = await downloading;
  const teacher = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await teacher.goto(new URL("/#/teach", page.url()).href);
    await teacher.locator(".cs-path-review input").setInputFiles(await work.path());
    const report = teacher.locator("[data-student-review]");
    await expect(report).toContainText(explanation);
    await expect(report.locator("li")).toHaveCount(9);
    await expect(report.locator("output")).toHaveText("0 → 3 → 7 → 6 → 9 → 0 → 5 → 7 → 15");
    await report.getByRole("button", { name: /Open a copy/ }).click();
    await expect(teacher.locator("svg.canvas .kind-rom")).toBeVisible();
    await teacher.goto(new URL("/#/path/computer", page.url()).href);
    await expect(teacher.locator('[data-stage="not"]')).toHaveAttribute("aria-current", "step");
    await teacher.locator(".cs-path-exits input").setInputFiles(await work.path());
    await expect(teacher.locator('[data-stage="computer"]')).toHaveAttribute(
      "aria-current",
      "step",
    );
    await expect(teacher.locator(".cs-path-checks [data-passed]")).toBeVisible();
    await teacher.getByRole("button", { name: "Build with my chips" }).click();
    await expect(teacher.locator("svg.canvas")).toBeVisible();
    await expect(teacher.locator("svg.canvas [data-part]")).toHaveCount(0);
    await expect(
      teacher
        .locator(".cs-shelf")
        .getByRole("button", { name: /Half adder/ })
        .first(),
    ).toBeVisible();
  } finally {
    await teacher.close();
  }
  await page.locator('[data-stage="alu"]').click();
  await button("Carry").click();
  await page.locator('[data-stage="computer"]').click();
  await expect(page.locator(".cs-path-repair")).toContainText("ALU");
  await expect(page.locator(".cs-path-victory")).toHaveCount(0);
  await page.locator(".cs-path-repair").click();
  await button("Overflow").click();
  await page.locator('[data-stage="computer"]').click();
  await expect(page.locator(".cs-path-victory")).toBeVisible();
  await page.locator('[data-stage="not"]').click();
  await pin("gate.i1").click();
  await button("Disconnect").click();
  await expect(page.locator("[data-broken]")).toHaveCount(9);
  await button("Undo").click();
  await expect(page.locator("[data-broken]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the first board supports touch and a narrow, enlarged viewport in both themes", async ({
  browser,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Chromium emulates device scale and touch here");
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.addInitScript((t) => localStorage.setItem("forge:theme", t), theme);
      await page.goto("/#/path/not");
      const pin = (key: string) => page.locator('[data-pin-key="' + key + '"]');
      await pin("a.o").tap();
      await pin("gate.i1").tap();
      await expect(page.locator("[data-package-chip]")).toBeEnabled();
      await expect(page.locator(".cs-path")).toHaveJSProperty("scrollWidth", 390);
      const results = await new AxeBuilder({ page })
        .include(".cs-path-shell")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        results.violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
      ).toEqual([]);
      await page.locator("[data-package-chip]").tap();
      await page.locator("[data-hint-button]").tap();
      const ends = page.locator("[data-guide=true]");
      await ends.first().tap();
      await ends.last().tap();
      await expect(page.locator(".cs-path-wires g")).toHaveCount(1);
    } finally {
      await context.close();
    }
  }
});

test("dragging previews a real wire and cancellation leaves no edit", async ({ page }) => {
  await page.goto("/#/path/not");
  const start = page.locator('[data-pin-key="a.o"] i'),
    end = page.locator('[data-pin-key="gate.i1"] i');
  await start.scrollIntoViewIfNeeded();
  const a = (await start.boundingBox())!,
    b = (await end.boundingBox())!;
  await page.mouse.move(a.x + 8, a.y + 8);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, a.y + 8, { steps: 5 });
  await expect(page.locator("[data-drag-preview]")).toHaveAttribute("d", /^M/);
  await page.mouse.up();
  await expect(page.locator("[data-package-chip]")).toBeDisabled();
  await start.dragTo(end);
  await expect(page.locator("[data-package-chip]")).toBeEnabled();
});
