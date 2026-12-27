// Measure the production app with real browser input. Keep stdout machine-readable.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { arch, cpus, loadavg, platform, release, tmpdir, totalmem } from "node:os";
import { join } from "node:path";
import { preview } from "vite";

const pairs = Number(process.argv[2] ?? 20);
assert(
  Number.isInteger(pairs) && pairs > 0,
  "Supply a positive number of cold/warm navigation pairs",
);
const viewport = { width: 1280, height: 800 };
const targetHz = 60;
const frames = 180;
const moves = 120;
const modes = ["cold", "warm"];
const drive = 'button.cs-path-drive[aria-label="A"]';
const summary = (times) => {
  assert(times.length && times.every((t) => Number.isFinite(t) && t >= 0));
  const sorted = [...times].sort((a, b) => a - b);
  const quantile = (q) => +sorted[Math.ceil(q * sorted.length) - 1].toFixed(2);
  return { n: times.length, medianMs: quantile(0.5), p95Ms: quantile(0.95), maxMs: quantile(1) };
};
function frameSummary({ times, idle }) {
  const period = summary(idle).medianMs;
  const missed = (step) => times.reduce((n, d) => n + Math.max(0, Math.round(d / step) - 1), 0);
  const gaps = missed(period);
  return {
    ...summary(times),
    idlePeriodMs: period,
    estimatedMissed: gaps,
    estimatedMissedPercent: +((100 * gaps) / (times.length + gaps)).toFixed(2),
    estimatedMissed60Hz: missed(1000 / targetHz),
  };
}

// A real Playwright click, including its input dispatch delay. Do not stop the
// timer on a React commit. Allow an intervening browser rendering opportunity.
async function toggle(page) {
  await page.locator(drive + "[data-high]").click();
  return page.evaluate(async (selector) => {
    const after = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
    await after();
    await after();
    const ms = performance.now();
    const a = document.querySelector(selector)?.querySelector("b")?.textContent;
    const y = document.querySelector('[data-kind="probe"] .cs-path-drive')?.textContent;
    if (a !== "0" || y !== "1") throw Error("Expected A=0 and Y=1, got " + a + " and " + y);
    return { ms, a, y };
  }, drive);
}

async function drag(page) {
  const part = await page.locator("svg.canvas .kind-switch").first().getAttribute("data-part");
  const pin = page.locator(`svg.canvas [data-part-of="${part}"][data-pin="o"]`);
  const box = await pin.boundingBox();
  assert(box, "Missing A pin");
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.locator('.cs-wire-preview[data-wire-status="dragging"]').waitFor();
  // Match delivered pointer events to real preview path changes. Some events
  // coalesce or do not change a snapped path, so report both counts.
  await page.evaluate(() => {
    const path = document.querySelector("svg.canvas .wire-draft");
    if (!path) throw Error("Missing wire preview");
    const state = (window.wireMeasurement = { delivered: 0, changed: 0, times: [] });
    let last,
      prev = path.getAttribute("d");
    const record = (e) => {
      state.delivered++;
      last = e.timeStamp;
    };
    addEventListener("pointermove", record, true);
    const observer = new MutationObserver(() => {
      const d = path.getAttribute("d");
      if (last == null || d === prev) return;
      const start = last;
      last = undefined;
      prev = d;
      state.changed++;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => state.times.push(performance.now() - start)),
      );
    });
    observer.observe(path, { attributes: true, attributeFilter: ["d"] });
    window.stopWireMeasurement = () => {
      removeEventListener("pointermove", record, true);
      observer.disconnect();
    };
  });
  for (let i = 0; i < 4; i++) {
    await page.mouse.move(x + (i % 2 ? 36 : 276), y + (i % 2 ? 140 : 24), { steps: moves / 4 });
  }
  const result = await page.evaluate(async () => {
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    window.stopWireMeasurement();
    return window.wireMeasurement;
  });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert(
    result.changed >= 10 && result.changed === result.times.length,
    "Insufficient rendered drag samples",
  );
  return result;
}

function intervals(page, count) {
  return page.evaluate(
    (n) =>
      new Promise((resolve) => {
        const intervals = [];
        let prev;
        function next(time) {
          if (prev !== undefined) intervals.push(time - prev);
          prev = time;
          if (intervals.length < n) requestAnimationFrame(next);
          else resolve(intervals);
        }
        requestAnimationFrame(next);
      }),
    count,
  );
}

async function pipeline(page) {
  await page.locator('[data-machine-lab="pipeline"]').waitFor();
  const run = page.locator(".cs-sim-run");
  const counter = page.locator(".cs-time-button");
  if (await page.locator(".cs-sim-cluster[data-running]").count()) await run.click();
  await page.locator(".cs-sim-speed").selectOption("10");
  const idle = await intervals(page, 30);
  const from = await counter.textContent();
  await run.click();
  await page.locator(".cs-sim-cluster[data-running]").waitFor();
  const times = await intervals(page, frames);
  const to = await counter.textContent();
  assert.notEqual(to, from, "Pipeline did not advance");
  await run.click();
  return { from, to, idle, times };
}

async function pair(browser, base, route, measure) {
  const context = await browser.newContext({ viewport, reducedMotion: "reduce", locale: "en-US" });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base + route, { waitUntil: "commit" });
    const cold = await measure(page);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await page.waitForLoadState("networkidle");
    await page.reload({ waitUntil: "commit" });
    const warm = await measure(page);
    assert.deepEqual(errors, []);
    return { cold, warm };
  } finally {
    await context.close();
  }
}

// Freeze a single production build for all samples, even during another build.
const dist = await mkdtemp(join(tmpdir(), "forge-classroom-"));
let server, browser;
try {
  await cp(join(import.meta.dirname, "../dist"), dist, { recursive: true });
  const indexSha256 = createHash("sha256")
    .update(await readFile(join(dist, "index.html")))
    .digest("hex");
  server = await preview({
    build: { outDir: dist },
    preview: { host: "127.0.0.1", port: 0 },
    logLevel: "error",
  });
  const base = server.resolvedUrls.local[0];
  browser = await chromium.launch({
    args: [
      "--host-resolver-rules=MAP fonts.googleapis.com ~NOTFOUND, MAP fonts.gstatic.com ~NOTFOUND",
    ],
  });
  const metadata = {
    start: new Date().toISOString(),
    indexSha256,
    browser: "Chromium " + browser.version(),
    node: process.version,
    platform: platform() + " " + release() + " " + arch(),
    cpu: cpus()[0].model,
    logicalCpus: cpus().length,
    ramGiB: totalmem() / 2 ** 30,
    viewport,
    loadAverageStart: loadavg(),
    pairs,
    moves,
    frames,
    clockHz: 10,
    targetHz,
  };
  const data = { firstToggle: [] };
  for (let i = 0; i < pairs; i++) {
    data.firstToggle.push(await pair(browser, base, "#/path/not", toggle));
    console.error("Navigation pair", i + 1, "of", pairs);
  }
  data.wire = await pair(browser, base, "#/starter", drag);
  data.pipeline = await pair(browser, base, "#/pipeline", pipeline);
  const results = Object.fromEntries(
    modes.map((mode) => [
      mode,
      {
        navigationToToggle: summary(data.firstToggle.map((pair) => pair[mode].ms)),
        pointerToPreview: summary(data.wire[mode].times),
        pipelineIntervals: frameSummary(data.pipeline[mode]),
      },
    ]),
  );
  console.log(
    JSON.stringify(
      {
        metadata: { ...metadata, end: new Date().toISOString(), loadAverageEnd: loadavg() },
        results,
        data,
      },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  await server?.close();
  await rm(dist, { recursive: true, force: true });
}
