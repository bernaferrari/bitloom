import { chromium } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";

const file = pathToFileURL(resolve(import.meta.dirname, "../dist-portable/Bitloom.html")).href;
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  const context = await browser.newContext({
    offline: true,
    viewport: { width: 1360, height: 850 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const resources = [];
  const errors = [];
  page.on("request", (r) => {
    if (
      !r.url().startsWith("data:") &&
      !r.url().startsWith("blob:") &&
      r.url().split("#")[0] !== file
    )
      resources.push(r.url().slice(0, 150));
  });
  page.on("pageerror", (err) => {
    console.error(err.message);
    errors.push(err.message);
  });
  const click = async (selector) => page.locator(selector).first().click();
  const name = async (label) => page.getByRole("button", { name: label, exact: true }).click();
  await page.goto(file);
  await page.locator('[data-stage="not"][aria-current]').waitFor();
  await click('[data-pin-key="a.o"]');
  await click('[data-pin-key="gate.i1"]');
  await click("[data-package-chip]");
  await page.locator('[data-stage="and"][aria-current]').waitFor();
  await page.locator('[data-save-state="saved"]').waitFor();
  await page.reload();
  await page.locator('[data-stage="and"][aria-current]').waitFor();
  await page.goto(file + "#/starter");
  await page.locator("svg.canvas .kind-and").waitFor();
  await page.goto(file + "#/machine");
  await name("Start repair");
  await name("XOR");
  await page
    .locator("[data-repair][data-solved=true] footer")
    .getByRole("button", { name: "My console" })
    .click();
  await page.locator("[data-equation]").filter({ hasText: "1+1=2" }).waitFor();
  await page.reload();
  await name("All chapters");
  assert.equal(await page.locator("[data-package]").count(), 13);
  await click("[data-map-unit] [data-stage-label] button");
  await click("[data-cart-cover=loops]");
  await name("Studio");
  const download = page.waitForEvent("download");
  await name("Save WAV");
  assert.match((await download).suggestedFilename(), /\.wav$/);
  await name("Learn");
  await page.locator(".cs-path").waitFor();
  await page.goto(file + "#/machine");
  await click("[data-cart-cover=crew]");
  await click("[data-crew-close]");
  await click("[data-cart-cover=art]");
  await page.locator("[data-art-board]").waitFor();
  await name("Learn");
  await page.locator(".cs-path").waitFor();
  await page.goto(file + "#/machine");
  await click("[data-cart-cover=run]");
  await click("[data-daily-start]");
  await page.locator("[data-daily-run]").waitFor();
  await name("Learn");
  await page.locator(".cs-path").waitFor();
  await page.goto(file + "#/machine");
  await name("Open circuit");
  await page.locator(".canvas .kind-switch").first().waitFor();
  await click("[data-view-toggle]");
  await page.locator(".scene3d-gl canvas").waitFor();
  assert.deepEqual(errors, []);
  assert.deepEqual(resources, []);
  console.log(
    "Offline HTML passed chip reuse, repair, save reload, 13 chapters, four cartridges, WAV export, daily puzzle and 3D.",
  );
} finally {
  await browser.close();
}
