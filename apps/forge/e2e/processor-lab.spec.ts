import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { completedPath } from "../src/campaign/exampleComputer";
import { evidence } from "../src/campaign/evidence";

test("installs a student's adder in RISC-V, compares caches and replays the export on a new device", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(160000);
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const capture = async (name: string) => {
    if (process.env.FORGE_CAPTURE_PATH)
      await page.screenshot({ path: info.outputPath(name + ".png"), fullPage: true });
  };
  const portable = process.env.FORGE_PORTABLE_URL;
  if (portable) await page.context().setOffline(true);
  const url = portable ?? "/";
  await page.goto(url + "#/path/processor");
  await expect(page.locator('[data-stage="not"]')).toHaveAttribute("aria-current", "step");
  await page.locator(".cs-path-exits input").setInputFiles({
    name: "processor-start.bitloom.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(evidence(completedPath()))),
  });
  await button("Run program").click();
  await page.locator("[data-package-chip]").click();
  await button("Build a 32-bit RISC-V processor").click();
  await expect(page).toHaveURL(/#\/path\/processor$/);
  const select = page.locator(".cs-rv-slices select");
  await expect(select).toHaveCount(8);
  await expect(button("Install in RISC-V")).toBeDisabled();
  await expect(page.locator(".cs-rv-steps button").last()).toBeDisabled();
  await capture("carry");
  for (const i of [2, 4, 6, 7]) await select.nth(i).selectOption(i === 4 ? "s1" : "s" + (i - 1));
  await expect(button("Install in RISC-V")).toBeDisabled();
  await expect(button("Download Verilog")).toBeEnabled();
  await select.nth(4).selectOption("s3");
  await expect(page.locator(".cs-rv-chain")).toContainText("128 / 128");
  await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
  const downloading = page.waitForEvent("download");
  await button("Download Verilog").click();
  const file = await downloading;
  expect(await readFile(await file.path(), "utf8")).toContain("module bitloom_adder");
  await button("Install in RISC-V").click();
  await expect(button("Run both caches")).toBeDisabled();
  await page.getByRole("radio", { name: "16 lines" }).check();
  await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
  await page.reload();
  await expect(page.getByRole("radio", { name: "16 lines" })).toBeChecked();
  await expect(page.getByRole("radio", { name: "4 lines" })).toBeEnabled();
  await button("Run both caches").click();
  await expect(page.getByRole("radio", { name: "4 lines" })).toBeDisabled();
  const summary = page.locator(".cs-rv-summary");
  await expect(summary).toContainText("Hardware matches");
  await expect(summary.locator("tbody tr").first().locator("td")).toHaveText(["40", "40"]);
  const source = page.locator("#rv-source");
  const original = await source.inputValue();
  await source.fill("unexpected");
  await expect(summary).toHaveCount(0);
  await button("Run both caches").click();
  await expect(page.locator(".cs-rv-program [role=alert]")).toContainText("Line 1");
  const solution = original.replace("x2, x0, 4", "x2, x0, 6");
  await source.fill(solution);
  await expect(page.locator('[data-save-state="saved"]')).toBeVisible();
  await page.reload();
  await expect(source).toHaveValue(solution);
  await button("Run both caches").click();
  await expect(summary).toContainText("Loop goal reached");
  await expect(summary.locator("tbody tr").first().locator("td")).toHaveText(["60", "60"]);
  await capture("program");
  await button("Explore the trace").click();
  const trace = page.locator(".cs-rv-trace");
  await expect(trace.locator(".cs-rv-data dd")).toHaveText(["0", "0", "16", "Miss"]);
  await trace.getByRole("button", { name: "16 lines" }).click();
  await expect(trace.locator(".cs-rv-data dd")).toHaveText(["0", "0", "0", "Hit"]);
  const explanation = "Cycle 32. Bytes 0 and 16 alias at index 0 with four direct-mapped lines.";
  await page.locator(".cs-rv-analysis textarea").fill(explanation);
  await capture("trace");
  if (!portable && info.project.name === "chromium-1440x900") {
    const violations = (await new AxeBuilder({ page }).include(".cs-processor").analyze())
      .violations;
    expect(violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
  }
  const submission = page.waitForEvent("download");
  await button("Export work").first().click();
  const downloaded = await submission;
  const teacher = await browser.newPage({ viewport: { width: 1350, height: 880 } });
  try {
    if (portable) await teacher.context().setOffline(true);
    await teacher.goto(new URL(url + "#/teach", page.url()).href);
    await teacher.locator(".cs-path-review input").setInputFiles(await downloaded.path());
    const review = teacher.locator(".cs-rv-review");
    await expect(review).toContainText(explanation);
    await review.getByRole("button", { name: "Replay both caches" }).click();
    await expect(review).toContainText("Loop goal reached");
    // A completed library has ten chips. The last chip must still be reachable on phones.
    await teacher.setViewportSize({ width: 390, height: 844 });
    await teacher.goto(new URL(url + "#/path", page.url()).href);
    await teacher.locator(".cs-path-exits input").setInputFiles(await downloaded.path());
    await teacher.getByRole("button", { name: "Build with my chips" }).click();
    await teacher.getByRole("button", { name: "Your chips", exact: true }).click();
    const adder = teacher.getByRole("button", { name: "ADD32", exact: true });
    await expect(adder).toBeVisible();
    await expect(adder).not.toHaveAttribute("aria-keyshortcuts", "10");
    await adder.click();
    await expect(adder).toHaveAttribute("aria-pressed", "true");
    await teacher.locator("svg.canvas").click();
    await expect(teacher.locator("svg.canvas [data-part]")).toHaveCount(1);
  } finally {
    await teacher.close();
  }
  // Continue on the actual stitched ADD32 without importing the advanced starter.
  await page.locator(".cs-rv-analysis").getByRole("button", { name: "Forwarding lab" }).click();
  await expect(page.locator(".cs-forward-lab select")).toHaveCount(8);
  await page.locator(".cs-forward-lab select").first().selectOption("raw");
  await page.locator(".cs-rv-steps button").nth(2).click();
  await expect(page.locator(".cs-rv-analysis textarea")).toHaveValue(explanation);
  await expect(page.locator(".cs-rv-analysis")).toContainText("Loop goal reached");
  await page.locator("[data-forwarding]").click();
  await expect(page.locator(".cs-forward-lab select").first()).toHaveValue("raw");
  await page.locator(".cs-rv-steps button").nth(1).click();
  await expect(source).toHaveValue(solution);
  await button("Open processor in editor").click();
  await expect(page.locator("svg.canvas")).toBeVisible();
  expect(errors).toEqual([]);
});
