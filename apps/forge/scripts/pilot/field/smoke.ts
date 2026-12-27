// Exercise the packaged recorder offline. Synthetic files stay outside the kit.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { validate } from "./protocol";

assert(process.argv[2], "Pass the packaged Field directory");
const dir = resolve(process.argv[2]);
const temp = mkdtempSync(join(tmpdir(), "field-rehearsal-"));
const input = join(temp, "responses"),
  review = join(temp, "review");
mkdirSync(input);
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ offline: true });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (request) => {
    if (/^https?:/.test(request.url())) errors.push("Unexpected network request");
  });
  page.setDefaultTimeout(10000);
  const button = (name: string) => page.getByRole("button", { name }).click();
  await page.clock.install();
  for (const track of ["editor", "teacher", "lesson", "week"]) {
    await page.goto(pathToFileURL(join(dir, "index.html")).href);
    await page.getByLabel("Assigned number").fill("1");
    await page.getByRole("combobox", { name: "Session" }).selectOption(track);
    if (track === "week") await page.getByLabel("Days since").fill("7");
    await page.getByRole("checkbox").check();
    await button("Show assigned session");
    const n = track === "teacher" ? 8 : track === "editor" ? 2 : 1;
    for (let i = 0; i < n; i++) {
      if (track !== "week" && (i === 0 || i === n / 2)) {
        await button("Start practice");
        await page.clock.fastForward((track === "lesson" ? 601 : 181) * 1000);
      }
      await button("Reveal and start task");
      await button("Finish task");
      await page.getByLabel("Observed result").selectOption("uncertain");
      await page.getByLabel("Facilitator interventions").fill("0");
      await page.getByLabel("Wrong turns").fill("0");
      if (track !== "teacher")
        await page.getByLabel("Optional explanation").fill("Synthetic check");
      await button("Record and continue");
    }
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      button("Download private record"),
    ]);
    const name = download.suggestedFilename();
    const path = join(input, name);
    await download.saveAs(path);
    const s = validate(JSON.parse(readFileSync(path, "utf8")), name);
    assert.equal(s.rows.length, n);
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  }
  assert.deepEqual(errors, []);
  for (const action of ["blind", "report"])
    execFileSync(process.execPath, [join(dir, "review.mjs"), action, input, review]);
  const result = JSON.parse(readFileSync(join(review, "summary.json"), "utf8"));
  assert.equal(result.teacherWorkflow.tasks.length, 4);
  assert.equal(result.editorProductivity.tasks[0].needsReview, 1);
  assert.equal(result.puzzleLearning[0].daySeven.uncertain, 1);
  console.log(
    "Offline editor, lesson, follow-up and teacher rehearsals passed. Synthetic records only.",
  );
} finally {
  await browser.close();
  rmSync(temp, { recursive: true, force: true });
}
