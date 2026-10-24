// Browser benchmark for the stress designs (src/perf/designs.ts), driven through Vite's dev server.
//
//   node apps/forge/src/perf/browser-bench.mjs [--url http://localhost:5180/] [--only cpu8-flat] [--trace] [--out DIR]
//
// For each design: load to first paint, pan and zoom frame times, a sim step at the default clock,
// timing analysis, a single part move (re-route), a wire drag, entering and leaving a chip, and for
// the CPU the 3D first frame and an orbit. Writes JSON (and Chrome traces with --trace) to --out.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const require = createRequire("/Users/bernardoferrari/Downloads/logigood/apps/forge/package.json");
const { chromium } = require("@playwright/test");

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : fallback;
};
const URL_ = arg("--url", "http://localhost:5180/");
const OUT = arg("--out", "/Users/bernardoferrari/Downloads/logigood/.local/perf");
const ONLY = arg("--only", "");
const LABEL = arg("--label", "after");
const TRACE = process.argv.includes("--trace");
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ args: ["--use-gl=angle", "--enable-unsafe-swiftshader", "--enable-precise-memory-info"] });
let context = null;
let page = null;
const errors = [];
/** A fresh tab per design, so one design that crashes the renderer does not take the others with it. */
async function freshPage() {
  if (context) await context.close().catch(() => {});
  context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  page = await context.newPage();
  // The app's own module instance: after a hot update Vite serves it with a ?t= query.
  await page.addInitScript(() => {
    window.__mod = (path) => performance.getEntriesByType("resource").map((e) => e.name).find((n) => new URL(n).pathname === path) ?? path;
  });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  await page.goto(`${URL_}#/build`);
  await page.waitForTimeout(2500);
}
await freshPage();

const stats = (a) => {
  const s = [...a].sort((x, y) => x - y);
  const q = (k) => (s.length ? s[Math.min(s.length - 1, Math.floor(k * s.length))] : NaN);
  const r = (v) => Math.round(v * 10) / 10;
  return { n: s.length, median: r(q(0.5)), p95: r(q(0.95)), max: r(s[s.length - 1] ?? NaN) };
};

/** Frame intervals (rAF to rAF) while `drive` runs. */
async function frames(drive) {
  await page.evaluate(() => {
    const w = window;
    w.__frames = [];
    w.__run = true;
    let last = performance.now();
    const loop = (t) => {
      if (!w.__run) return;
      w.__frames.push(t - last);
      last = t;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame((t) => {
      last = t;
      requestAnimationFrame(loop);
    });
  });
  await drive();
  return stats(await page.evaluate(() => ((window.__run = false), window.__frames.slice(1))));
}

const designs = await page.evaluate(async () => (await import(window.__mod("/src/perf/designs.ts"))).DESIGNS.map((d) => d.name));
const results = {};
const save = () => writeFileSync(join(OUT, `${LABEL}.json`), JSON.stringify({ ...results, errors: errors.slice(0, 10) }, null, 2));
for (const name of designs) {
  if (ONLY && !ONLY.split(",").includes(name)) continue;
  await freshPage();
  const cdp = TRACE ? await context.newCDPSession(page) : null;
  let traceChunks = [];
  if (cdp) {
    cdp.on("Tracing.dataCollected", (e) => traceChunks.push(...e.value));
    await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline,v8.execute,disabled-by-default-v8.cpu_profiler,blink.user_timing", transferMode: "ReportEvents" });
  }
  const r = { name };
  try {
  // Load: build the document, hand it to the editor, wait for two frames (the first paint is committed).
  Object.assign(r, await page.evaluate(async (name) => {
    const D = await import(window.__mod("/src/perf/designs.ts"));
    const E = await import(window.__mod("/src/state/editor.ts"));
    E.editor.set({ running: false });
    const p = D.DESIGNS.find((d) => d.name === name).build();
    const size = D.flatSize(p);
    const t0 = performance.now();
    E.loadProject(p, { fit: true });
    const sync = performance.now() - t0;
    await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const first = performance.now() - t0;
    await new Promise((res) => setTimeout(res, 300));
    return { parts: size.parts, wires: size.wires, topParts: p.circuits[p.main].parts.length, loadSyncMs: Math.round(sync), loadToPaintMs: Math.round(first) };
  }, name));
  await page.waitForTimeout(800);
  await page.mouse.move(800, 500);

  // Pan at the fitted zoom (the whole design visible) and at 100 %.
  const pan = async () => {
    await page.evaluate(async () => {
      const E = await import(window.__mod("/src/state/editor.ts"));
      for (let i = 0; i < 90; i++) {
        await new Promise((res) => requestAnimationFrame(res));
        const c = E.editor.get().camera;
        E.editor.set({ camera: { ...c, x: c.x + (i < 45 ? 6 : -6) / c.zoom } });
      }
    });
  };
  r.panFit = await frames(pan);
  r.zoomWheel = await frames(async () => {
    for (let i = 0; i < 24; i++) {
      await page.mouse.wheel(0, i < 12 ? -60 : 60);
      await page.waitForTimeout(16);
    }
  });
  await page.evaluate(async () => {
    const E = await import(window.__mod("/src/state/editor.ts"));
    // 100 % at the middle of the design, the same spot whatever Fit chose.
    const parts = E.activeCircuit().parts;
    const cx = (Math.min(...parts.map((p) => p.x)) + Math.max(...parts.map((p) => p.x))) / 2;
    const cy = (Math.min(...parts.map((p) => p.y)) + Math.max(...parts.map((p) => p.y))) / 2;
    E.editor.set({ camera: { x: cx * 10 - 800, y: cy * 10 - 500, zoom: 1 } });
  });
  await page.waitForTimeout(300);
  r.pan100 = await frames(pan);

  // Simulation: one clock step (sync work, React updates flush on the next frame), and frames while running.
  r.simStep = await page.evaluate(async () => {
    const E = await import(window.__mod("/src/state/editor.ts"));
    const a = [];
    for (let i = 0; i < 30; i++) {
      const t0 = performance.now();
      E.engine.tick();
      a.push(performance.now() - t0);
      await new Promise((res) => requestAnimationFrame(res));
    }
    a.sort((x, y) => x - y);
    return { median: Math.round(a[15] * 100) / 100, max: Math.round(a[29] * 100) / 100 };
  });
  r.running = await frames(async () => {
    await page.evaluate(async () => (await import(window.__mod("/src/state/editor.ts"))).editor.set({ running: true, speed: 2 }));
    await page.waitForTimeout(2000);
    await page.evaluate(async () => (await import(window.__mod("/src/state/editor.ts"))).editor.set({ running: false }));
  });

  // Timing analysis on a fresh copy (nothing cached), and again (cached per circuit version).
  r.timing = await page.evaluate(async () => {
    const E = await import(window.__mod("/src/state/editor.ts"));
    const T = await import(window.__mod("/src/sim/timing.ts"));
    const s = E.editor.get();
    const c = { ...s.project.circuits[s.active] };
    const p = { ...s.project, circuits: { ...s.project.circuits, [c.id]: c } };
    const t0 = performance.now();
    T.circuitTiming(c, p);
    const t1 = performance.now();
    T.circuitTiming(c, p);
    return { coldMs: Math.round((t1 - t0) * 10) / 10, cachedMs: Math.round((performance.now() - t1) * 100) / 100 };
  });

  // Move one part (a live drag step): the synchronous re-plan and render, then the frame.
  r.partMove = await page.evaluate(async () => {
    const E = await import(window.__mod("/src/state/editor.ts"));
    const c0 = E.activeCircuit();
    const id = c0.parts[Math.floor(c0.parts.length / 2)].id;
    E.beginGesture();
    const sync = [];
    const frame = [];
    for (let i = 0; i < 24; i++) {
      const t0 = performance.now();
      E.live((c) => ({ ...c, parts: c.parts.map((p) => (p.id === id ? { ...p, x: p.x + (i % 2 ? -1 : 1) } : p)) }));
      sync.push(performance.now() - t0);
      await new Promise((res) => requestAnimationFrame(res));
      frame.push(performance.now() - t0);
    }
    E.endGesture();
    const st = (a) => (a.sort((x, y) => x - y), { median: Math.round(a[12] * 10) / 10, max: Math.round(a[23] * 10) / 10 });
    return { sync: st(sync), toFrame: st(frame) };
  });

  // Wire drag from an output pin in view.
  const pin = await page.evaluate(() => {
    for (const el of document.querySelectorAll(".pin-hit")) {
      const b = el.getBoundingClientRect();
      if (b.x > 200 && b.y > 150 && b.x < 1300 && b.y < 850 && el.closest("[data-pins]")) return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    }
    return null;
  });
  if (pin) {
    await page.mouse.move(pin.x, pin.y);
    await page.mouse.down();
    r.wireDrag = await frames(async () => {
      for (let i = 0; i < 40; i++) {
        await page.mouse.move(pin.x + 4 * i, pin.y + 2 * i);
        await page.waitForTimeout(16);
      }
    });
    await page.keyboard.press("Escape");
    await page.mouse.up();
  }

  // Enter the biggest chip on the board and come back.
  r.chip = await page.evaluate(async () => {
    const E = await import(window.__mod("/src/state/editor.ts"));
    const s = E.editor.get();
    const chips = E.activeCircuit().parts.filter((p) => p.kind === "chip");
    if (!chips.length) return null;
    const size = (p) => s.project.circuits[p.props.circuit]?.parts.length ?? 0;
    const chip = chips.sort((a, b) => size(b) - size(a))[0];
    const paint = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
    const t0 = performance.now();
    E.enterChip(chip.id);
    await paint();
    const enter = performance.now() - t0;
    await new Promise((res) => setTimeout(res, 300));
    const t1 = performance.now();
    E.exitChip();
    await paint();
    return { chip: s.project.circuits[chip.props.circuit].name, enterMs: Math.round(enter), exitMs: Math.round(performance.now() - t1) };
  });

  // 3D for the CPU: first frame, then an orbit drag.
  if (name.startsWith("cpu8")) try {
    r.view3d = await page.evaluate(async () => {
      const E = await import(window.__mod("/src/state/editor.ts"));
      const t0 = performance.now();
      E.setView("3d");
      for (let i = 0; i < 600 && !E.editor.get().view3dReady; i++) await new Promise((res) => setTimeout(res, 20));
      return { firstFrameMs: Math.round(performance.now() - t0), ready: E.editor.get().view3dReady };
    });
    await page.waitForTimeout(1000);
    r.orbit3d = await frames(async () => {
      await page.mouse.move(800, 500);
      await page.mouse.down();
      for (let i = 0; i < 40; i++) {
        await page.mouse.move(800 + i * 8, 500 + i * 2);
        await page.waitForTimeout(16);
      }
      await page.mouse.up();
    });
    await page.evaluate(async () => (await import(window.__mod("/src/state/editor.ts"))).setView("2d"));
    await page.waitForTimeout(1800);
  } catch (e) {
    r.view3d = { error: String(e).split("\n")[0] };
  }
  } catch (e) {
    r.error = String(e).split("\n")[0];
  }
  if (cdp)
    try {
      await new Promise((res, rej) => {
        cdp.once("Tracing.tracingComplete", res);
        cdp.send("Tracing.end").catch(rej);
      });
      writeFileSync(join(OUT, `${LABEL}-${name}.trace.json`), JSON.stringify({ traceEvents: traceChunks }));
      traceChunks = [];
    } catch {
      /* the tab crashed: no trace */
    }
  results[name] = r;
  console.log(JSON.stringify(r));
  save();
}
save();
await browser.close();
