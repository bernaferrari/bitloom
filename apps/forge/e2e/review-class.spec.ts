import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { rehearsal } from "../scripts/rehearsal";

const portable = process.env.FORGE_PORTABLE_URL;
function file(name: string, data: unknown) {
  return {
    name: name + ".bitloom.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(data)),
  };
}
async function checkAccess(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .include(".cs-path-review")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])])).toEqual(
    [],
  );
}
test("returns a failed circuit from a mixed class, keeps newer wiring and rechecks the response", async ({
  page,
  browser,
  browserName,
}, info) => {
  test.setTimeout(120_000);
  const student = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors: string[] = [];
  const remote: string[] = [];
  for (const p of [student, page]) {
    p.on("pageerror", (error) => errors.push(error.message));
    if (portable) {
      if (browserName !== "webkit") await p.context().setOffline(true);
      p.on("request", (r) => {
        if (/^https?:/.test(r.url())) remote.push(r.url());
      });
    }
  }
  try {
    const { complete, repair, missing, draft } = rehearsal();
    // Submitted claims and traces are untrusted.
    repair.checks = complete.checks;
    const base = portable ?? "/";
    await page.goto(base + "#/teach");
    const area = page.locator(".cs-path-review");
    const choose = area.locator('input[type="file"]');
    const button = (label: string) => area.getByRole("button", { name: label, exact: true });
    const table = area.locator("tbody tr");
    await choose.setInputFiles([
      file("complete", complete),
      file("missing", missing),
      file("repair", repair),
      file("draft", draft),
      file("=duplicate", complete),
      file("invalid", {}),
    ]);
    await expect(table).toHaveCount(6);
    await expect(table.nth(0)).toContainText("9 / 9");
    await expect(table.nth(1)).toContainText("Half adder");
    await expect(table.nth(2)).toContainText("NOT gate");
    await expect(table.nth(3)).toContainText("8 / 9");
    await expect(table.nth(4)).toContainText("Identical file");
    await expect(table.nth(5)).toContainText("Invalid file");
    const through = area.getByRole("combobox", { name: "Grade through" });
    await through.selectOption("half");
    await expect(table.nth(3)).toContainText("3 / 3");
    await expect(table.nth(1)).toContainText("2 / 3");
    const axe = !portable && info.project.name === "chromium-1440x900";
    if (axe) await checkAccess(page);
    if (process.env.FORGE_CAPTURE_PATH)
      await area.screenshot({ path: info.outputPath("class.png") });
    await area.getByRole("button", { name: /draft.bitloom/ }).click();
    await expect(area.getByRole("combobox", { name: "Return to stage" })).toHaveValue("half");
    await button("Computer").click();
    await expect(area.locator(".cs-inspect-stage")).toContainText("Load the edited program");
    await button("Back to class").click();
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await area.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    if (axe) await checkAccess(page);
    if (process.env.FORGE_CAPTURE_PATH)
      await area.screenshot({ path: info.outputPath("phone.png") });
    await area.getByRole("combobox", { name: "Show", exact: true }).selectOption("not");
    await expect(table).toHaveCount(1);
    const csv = page.waitForEvent("download");
    await button("Download all rows as CSV").click();
    const lines = (await readFile(await (await csv).path(), "utf8")).split("\r\n");
    expect(lines).toHaveLength(7);
    expect(lines[4]).toContain('3,3,"half"');
    expect(lines[5]).toContain(`"'=duplicate`);
    expect(lines[6]).toContain(',"",3,"half","invalid"');
    expect(lines.join("")).not.toContain(complete.project.computerPath.explanation);
    const selected = area.getByRole("button", { name: /repair.bitloom/ });
    await selected.click();
    await expect(area.getByRole("combobox", { name: "Return to stage" })).toHaveValue("not");
    await button("NOT gate").click();
    const wires = area.locator(".cs-inspect-stage");
    await expect(wires).toContainText("Unconnected");
    await wires.locator(".cs-path-checks tbody button").last().click();
    await expect(wires.locator("caption")).toContainText("#2");
    if (axe) await checkAccess(page);
    await button("NOT gate").click();
    const comment =
      "What changes at Y if you connect the second NAND input to A? Test both inputs.";
    const text = area.getByLabel("What should the student try next?");
    await text.fill(comment);
    await page.locator(".cs-site-tool").first().click();
    await expect(area).toHaveCount(0);
    await page.goBack();
    await button("Resume review").click();
    await expect(text).toHaveValue(comment);
    if (axe) await checkAccess(page);
    const returning = page.waitForEvent("download");
    await button("Download work with feedback").click();
    const returned = await returning;
    expect(returned.suggestedFilename()).toBe("feedback-3-repair.bitloom.json");
    await button("Back to class").click();
    await expect(selected).toBeFocused();
    await expect(table).toHaveCount(1);
    await button("Close review").click();
    await student.goto(new URL(base + "#/path/not", page.url()).href);
    const resume = student.locator(".cs-path-exits input");
    await resume.setInputFiles(await returned.path());
    await expect(student.locator("[data-feedback]")).toContainText(comment);
    await expect(student.locator('[data-stage="not"]')).toHaveAttribute("aria-current", "step");
    await expect(student.locator("[data-broken]")).toHaveCount(9);
    for (const key of ["a.o", "gate.i1"])
      await student.locator('[data-pin-key="' + key + '"]').click();
    await expect(student.locator("[data-broken]")).toHaveCount(0);
    await expect(student.locator('[data-save-state="saved"]')).toBeVisible();
    await resume.setInputFiles(await returned.path());
    await student.getByRole("button", { name: "Keep my work and add feedback" }).click();
    await expect(student.locator("[data-broken]")).toHaveCount(0);
    const answer = "I tried A=0 and A=1. Y was 1 and then 0, so the repaired NAND inverts A.";
    await student.getByRole("textbox", { name: "Your response" }).fill(answer);
    await expect(student.locator('[data-save-state="saved"]')).toBeVisible();
    await student.locator('[data-stage="half"]').click();
    const reasoning = "A=1 B=0. Carry should be 0 but A gives 1. Both give 1 for 1+1.";
    await student.getByRole("textbox", { name: /Suppose Carry/ }).fill(reasoning);
    await expect(student.locator('[data-save-state="saved"]')).toBeVisible();
    await student.getByRole("button", { name: "Go to feedback" }).click();
    await student.reload();
    await expect(student.getByRole("textbox", { name: "Your response" })).toHaveValue(answer);
    const sending = student.waitForEvent("download");
    await student.getByRole("button", { name: "Export work" }).first().click();
    const corrected = await sending;
    await choose.setInputFiles([
      file("original", repair),
      file("revision", JSON.parse(await readFile(await corrected.path(), "utf8"))),
    ]);
    await expect(table.nth(1)).toContainText("9 / 9");
    await area.getByRole("combobox", { name: "Show", exact: true }).selectOption("responses");
    await expect(table).toHaveCount(1);
    await area.getByRole("button", { name: /revision.bitloom/ }).click();
    await expect(area.locator("[data-review-feedback]")).toContainText(answer);
    await expect(area.locator("[data-review-feedback]")).toContainText(comment);
    await expect(area).toContainText(reasoning);
    expect(errors).toEqual([]);
    expect(remote).toEqual([]);
  } finally {
    await student.close();
  }
});
