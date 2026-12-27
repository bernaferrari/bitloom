import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { diagnosticBody, forwardExample, forwardStarter } from "../scripts/forwardExample";
import { evidence } from "../src/campaign/evidence";

const portable = process.env.FORGE_PORTABLE_URL;
const starter = () => ({
  name: "forwarding-start.bitloom.json",
  mimeType: "application/json",
  buffer: Buffer.from(JSON.stringify(evidence(forwardStarter()))),
});

async function checkLab(page: Page) {
  const lab = page.locator(".cs-forward-lab");
  expect(await lab.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page })
    .include(".cs-forward-lab")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])).toEqual(
    [],
  );
}

test("designs forwarding, exposes both faults, grades the export, and returns to the same lab", async ({
  page,
  browser,
  browserName,
}, info) => {
  test.setTimeout(150_000);
  const staff = await browser.newContext();
  const teacher = await staff.newPage();
  const errors: string[] = [],
    remote: string[] = [];
  const axe = !portable && info.project.name === "chromium-1440x900";
  for (const p of [page, teacher]) {
    p.on("pageerror", (e) => errors.push(e.message));
    if (portable) {
      if (browserName !== "webkit") await p.context().setOffline(true);
      p.on("request", (req) => {
        if (/^https?:/.test(req.url())) remote.push(req.url());
      });
    }
  }
  try {
    const base = portable ?? "/";
    await page.goto(base + "#/path");
    const resume = page.locator(".cs-path-exits input");
    const draft = starter();
    await resume.setInputFiles(draft);
    const lab = page.locator(".cs-forward-lab");
    const run = lab.getByRole("button", { name: "Test both faults" });
    await expect(run).toBeDisabled();
    if (process.env.FORGE_CAPTURE_PATH)
      await page.screenshot({ path: info.outputPath("starter.png") });
    await expect(page).toHaveURL(/#\/path\/forwarding$/);
    await page.locator(".cs-rv-steps button").first().click();
    await expect(page.locator(".cs-rv-chain")).toBeVisible();
    await page.locator(".cs-rv-steps button").last().click();
    const choices = ["raw", "wb", "mem", "mem", "raw", "raw", "raw", "raw"];
    for (const [i, choice] of choices.entries())
      await lab.locator("select").nth(i).selectOption(choice);
    const prediction =
      "A younger producer should win because it was written later in program order.";
    await lab.locator("textarea").nth(1).fill(prediction);
    await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
    await page.reload();
    await expect(lab.locator("textarea").nth(1)).toHaveValue(prediction);
    const score = lab.locator("[data-forward-result] [role=status]");
    await run.click();
    await expect(score).toHaveText("6 / 8");
    await lab.locator(".cs-forward-source").fill(diagnosticBody);
    await expect(score).toHaveCount(0);
    await run.click();
    await expect(score).toHaveText("8 / 8");
    const trials = lab.locator(".cs-forward-trials button");
    await expect(trials.locator("code")).toHaveText(["14", "8", "15"]);
    const trace = lab.locator(".cs-forward-trace");
    for (const [i, cycle, reg] of [
      [1, 51, 5],
      [2, 54, 6],
    ] as const) {
      await trials.nth(i).click();
      await expect(trace).toContainText("PC " + (i === 1 ? 12 : 24));
      await expect(trace.locator("input")).toHaveAttribute(
        "aria-valuetext",
        new RegExp(String(cycle) + "$"),
      );
      await expect(trace.locator("[data-changed]")).toContainText("x" + reg);
    }
    if (axe) await checkLab(page);
    if (process.env.FORGE_CAPTURE_PATH) await page.screenshot({ path: info.outputPath("lab.png") });
    await page.setViewportSize({ width: 390, height: 844 });
    if (axe) await checkLab(page);
    if (process.env.FORGE_CAPTURE_PATH)
      await page.screenshot({ path: info.outputPath("mobile.png") });
    const note = "At cycle 54 the previous iteration's x6 is 7. It should be 6.";
    await lab.locator("textarea").last().fill(note);
    await expect(score).toHaveText("8 / 8");
    const sending = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export work" }).first().click();
    const solved = {
      ...draft,
      name: "diagnostic.bitloom.json",
      buffer: await readFile(await (await sending).path()),
    };
    await teacher.goto(new URL(base + "#/teach", page.url()).href);
    const area = teacher.locator(".cs-path-review");
    await area.locator('input[type="file"]').setInputFiles([draft, solved]);
    const rows = area.locator("tbody tr");
    await expect(rows.nth(0)).toContainText("9 / 9");
    await area.getByRole("combobox", { name: "Grade through" }).selectOption("forwarding");
    await expect(rows.nth(0)).toContainText("0 / 8");
    await expect(rows.nth(1)).toContainText("8 / 8");
    await area.locator("[data-forward-totals] summary").click();
    await expect(area.locator("[data-forward-totals] progress")).toHaveCount(8);
    const csv = teacher.waitForEvent("download");
    await area.getByRole("button", { name: "Download all rows as CSV" }).click();
    const lines = (await readFile(await (await csv).path(), "utf8")).split("\r\n");
    expect(lines[1]).toContain('0,8,"forwarding"');
    expect(lines[2]).toContain('8,8,"forwarding"');
    expect(lines.join("")).not.toContain(note);
    await area.getByRole("button", { name: /diagnostic.bitloom/ }).click();
    await expect(area.locator("[data-forward-grade]")).toContainText("8 / 8");
    await expect(area.locator(".cs-forward-lab")).toContainText(note);
    await area.getByRole("button", { name: "Replay forwarding lab" }).click();
    await expect(area.locator(".cs-forward-trials code")).toHaveText(["14", "8", "15"]);
    if (axe) await checkLab(teacher);
    await expect(area.getByRole("combobox", { name: "Return to stage" })).toHaveValue("forwarding");
    const comment = "Which iteration first exposes this fault? Explain why.";
    await area.getByLabel("What should the student try next?").fill(comment);
    const returning = teacher.waitForEvent("download");
    await area.getByRole("button", { name: "Download work with feedback" }).click();
    const feedbackFile = await (await returning).path();
    await page.bringToFront();
    const explanation = lab.locator("textarea").last();
    await explanation.fill(note + " My revision.");
    await expect(explanation).toHaveValue(note + " My revision.");
    await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
    await resume.setInputFiles(feedbackFile);
    await page.getByRole("button", { name: "Keep my work and add feedback" }).click();
    await expect(page.locator("[data-feedback]")).toContainText(comment);
    await expect(lab.locator("textarea").last()).toHaveValue(note + " My revision.");
    await run.click();
    await expect(score).toHaveText("8 / 8");
    await lab.getByRole("button", { name: "Open processor in editor" }).click();
    await expect(page.locator("svg.canvas")).toBeVisible();
    expect(errors).toEqual([]);
    expect(remote).toEqual([]);
  } finally {
    await staff.close();
  }
});

// Run the full class at the file limit once in the portable CI job.
if (portable)
  test("grades 200 offline forwarding submissions and exports every row after filtering", async ({
    page,
  }, info) => {
    test.skip(info.project.name !== "chromium-1440x900", "Run once on the offline release.");
    test.setTimeout(300_000);
    await page.context().setOffline(true);
    await page.goto(portable + "#/teach");
    const blank = evidence(forwardStarter());
    const solved = evidence(forwardExample());
    const original = blank.project.computerPath.processor!.forwarding!.source;
    const scores = [0, 7, 6, 8];
    const files = Array.from({ length: 200 }, (_, i) => {
      const work = structuredClone(i % 4 === 0 ? blank : solved);
      const lab = work.project.computerPath.processor!.forwarding!;
      lab.prediction = "Private response " + i;
      if (i % 4 === 1) lab.source = lab.source.replace("addi x6, x31, 4", "addi x6, x0, 5");
      if (i % 4 === 2) lab.source = original;
      return {
        name: "test-" + i + ".bitloom.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(work)),
      };
    });
    const area = page.locator(".cs-path-review");
    const rows = area.locator("tbody tr");
    await area.locator("input[type=file]").setInputFiles(files);
    await expect(rows).toHaveCount(200, { timeout: 120_000 });
    await area.getByRole("combobox", { name: "Grade through" }).selectOption("forwarding");
    await area.locator("[data-forward-totals] summary").click({ timeout: 180_000 });
    await expect(rows.locator("td:first-of-type")).toHaveText(
      files.map((_, i) => scores[i % 4] + " / 8"),
    );
    const totals = await area
      .locator("[data-forward-totals] progress")
      .evaluateAll((items: HTMLProgressElement[]) => items.map((item) => [item.value, item.max]));
    expect(totals).toEqual([150, 150, 150, 150, 150, 150, 100, 50].map((n) => [n, 200]));
    await area.getByRole("combobox", { name: "Show", exact: true }).selectOption("dropped");
    await expect(rows).toHaveCount(50);
    const download = page.waitForEvent("download");
    await area.getByRole("button", { name: "Download all rows as CSV" }).click();
    const csv = await readFile(await (await download).path(), "utf8");
    expect(csv.split("\r\n")).toHaveLength(201);
    expect(csv).not.toContain("Private response");
  });
