// Exercise the packaged HTML and scorer together. No test response goes in the kit.
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { exportCirc } from "../../src/interop/logisim/export";
import { fixture } from "./fixtures";
import { assignment, validateSession } from "./results";

assert(process.argv[2], "Provide the packaged study directory");
const dir = resolve(process.argv[2]);
const browser = await chromium.launch();
try {
  for (const dual of [false, true]) {
    const temp = mkdtempSync(join(tmpdir(), "synthetic-pilot-"));
    const track = dual ? "Shared" : "Pipeline";
    try {
      const repaired = new Map<string, Buffer>();
      for (const task of ["build", "understand", "debug"]) {
        for (const variant of ["A", "B"]) {
          const editor = await browser.newPage({
            offline: true,
            viewport: { width: 1440, height: 900 },
          });
          editor.setDefaultTimeout(5000);
          const pageErrors: string[] = [];
          editor.on("pageerror", (e) => pageErrors.push(e.message));
          await editor.goto(pathToFileURL(join(dir, "Logigood.html")).href + "#/");
          const [picker] = await Promise.all([
            editor.waitForEvent("filechooser"),
            editor.getByRole("button", { name: "Open file", exact: true }).first().click(),
          ]);
          await picker.setFiles(join(dir, track, task + "-" + variant + ".forge.json"));
          await editor
            .locator(dual ? '[data-machine-lab="duo"]' : '[data-machine-lab="pipeline"]')
            .waitFor();
          if (dual && task === "debug") {
            await editor.getByRole("button", { name: "Enable invalidation" }).click();
            await editor.getByText(/Run complete/).waitFor();
            const [file] = await Promise.all([
              editor.waitForEvent("download"),
              editor.getByRole("button", { name: "Download file", exact: true }).first().click(),
            ]);
            repaired.set(variant, readFileSync(await file.path()));
          }
          assert.deepEqual(pageErrors, []);
          await editor.close();
        }
      }
      const page = await browser.newPage({ offline: true });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.setDefaultTimeout(4000);
      await page.clock.install();
      const button = (name: string) => page.getByRole("button", { name, exact: true }).click();
      for (const id of [5, 22]) {
        await page.goto(pathToFileURL(join(dir, track, "index.html")).href + "?test=" + id);
        await page.getByRole("spinbutton").fill(String(id));
        await page.locator("#experience").selectOption("course");
        await page.locator("#previous").selectOption("Neither");
        await page.getByRole("checkbox").check();
        await button("Get first file");
        for (let i = 0; i < 6; i++) {
          const { task, tool, variant } = assignment(id, i);
          const b = variant === "B";
          const ext = tool === "Logisim" ? ".circ" : ".forge.json";
          const name = task + "-" + variant + ext;
          assert.equal(await page.locator("code").textContent(), name);
          assert(readFileSync(join(dir, track, name)).length > 1000);
          await button("Start task");
          if (id === 22) {
            if (i === 0) {
              await page.clock.fastForward(602000);
              await page.getByText("Time limit reached").waitFor();
            } else await button("Stop early");
          } else {
            if (task === "understand") {
              const expected = dual ? (b ? [16, 5, 9] : [0, 7, 10]) : b ? [24, 15, 3] : [28, 13, 2];
              for (const [j, value] of expected.entries())
                await page.getByRole("spinbutton").nth(j).fill(String(value));
            }
            await button("Finish task");
            if (task !== "understand") {
              const solved = fixture(dual, task, b, true);
              const board = tool === "Logisim" ? exportCirc(solved).xml : JSON.stringify(solved);
              await page
                .locator('[type="file"]')
                .setInputFiles({
                  name,
                  mimeType: "application/octet-stream",
                  buffer:
                    dual && task === "debug" && tool === "Logigood"
                      ? repaired.get(variant)!
                      : Buffer.from(board),
                });
            }
          }
          for (const [j, rating] of ["4", "4", "0"].entries())
            await page.getByRole("combobox").nth(j).selectOption(rating);
          await page.locator("textarea").fill("Synthetic test only");
          await button("Continue");
        }
        const download = page.waitForEvent("download");
        await page.getByText("Download results").click();
        const file = await download;
        const dest = join(temp, file.suggestedFilename());
        await file.saveAs(dest);
        const input = JSON.parse(readFileSync(dest, "utf8"));
        assert.throws(() =>
          validateSession(input, dual ? "pipeline" : "shared-memory", file.suggestedFilename()),
        );
      }
      assert.deepEqual(errors, []);
      await page.close();
      execFileSync(
        process.execPath,
        [join(dir, "Review/score.mjs"), "score", temp, ...(dual ? ["--duo"] : [])],
        { timeout: 90000 },
      );
      const report = JSON.parse(readFileSync(join(temp, "summary.json"), "utf8"));
      assert.equal(report.participants, 2);
      for (const item of report.tasks) {
        assert.equal(item.bothPassed, 1, JSON.stringify(item));
        assert.equal(item.neither, 1);
        assert.equal(item.needsReview, 0);
        assert(item.secondsSavedWithLogigoodWhenBothPass != null);
      }
      assert.equal(
        report.tasks.reduce(
          (n: number, r: { logigood: { timeouts: number }; logisim: { timeouts: number } }) =>
            n + r.logigood.timeouts + r.logisim.timeouts,
          0,
        ),
        1,
      );
      console.log(
        track,
        "passed offline synthetic completion, early stop, timeout, attachment, assessment and protocol checks",
      );
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }
  }
} finally {
  await browser.close();
}
