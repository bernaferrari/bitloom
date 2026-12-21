import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { cameraAction, selectView } from "./editor-controls";

// Synthetic stress board, deliberately not called a CPU: 3,700 word-wide gates and their cables.
const count = 3700;
const fixture = { id: "stress3700", main: "c", name: "3,700-part rendering stress board", updatedAt: 0, circuits: { c: { id: "c", name: "Stress", notes: [],
  parts: Array.from({ length: count }, (_, i) => ({ id: `p${i}`, kind: "and", x: i % 62 * 12, y: Math.floor(i / 62) * 8, rot: 0, props: { bits: 8 } })),
  wires: Array.from({ length: count - 1 }, (_, i) => i).filter(i => i % 62 !== 61).map(i => ({ id: `w${i}`, from: { part: `p${i}`, pin: "o" }, to: { part: `p${i + 1}`, pin: "i0" } })),
} } };
test("batches repeated pads on a synthetic 3700-part board and keeps selection across views", async ({ page }, info) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const loadStarted = Date.now();
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "stress.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator('.canvas [data-part="p0"]')).toBeVisible({ timeout: 30_000 });
  await page.locator('.canvas [data-part="p0"]').click();
  await expect(page.locator('.canvas [data-part="p0"]')).toHaveClass(/selected/);
  await selectView(page, "3D", false);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.perf.draws ?? 0), { timeout: 90_000 }).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.pose().anim ?? true), { timeout: 90_000 }).toBe(false);
  expect(await page.evaluate(() => (window as any).__forge3d.editor.get().selection)).toContain("p0");
  const orbitSample = async () => {
    const box = (await page.locator(".scene3d-gl").boundingBox())!;
    const before = await page.evaluate(() => ({ at: performance.now(), draws: (window as any).__forge3d.perf.draws }));
    await page.keyboard.down("Alt"); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    for (let i = 0; i < 1; i++) {
      await page.mouse.move(box.x + box.width / 2 + Math.sin(i / 5) * 4, box.y + box.height / 2 + Math.cos(i / 5) * 4);
      await page.waitForTimeout(16);
    }
    await page.mouse.up(); await page.keyboard.up("Alt");
    const after = await page.evaluate(() => ({ at: performance.now(), draws: (window as any).__forge3d.perf.draws }));
    return { frames: after.draws - before.draws, milliseconds: after.at - before.at, fps: (after.draws - before.draws) * 1000 / (after.at - before.at) };
  };
  const firstFrameMilliseconds = Date.now() - loadStarted;
  const startup = await page.evaluate(() => ({ ...((window as any).__forge3d?.perf ?? {}) }));
  const startupDirectory = resolve(info.config.rootDir, "../../../.local"); await mkdir(startupDirectory, { recursive: true });
  await writeFile(resolve(startupDirectory, "forge-3700-startup.json"), JSON.stringify({ firstFrameMilliseconds, startup }, null, 2));
  console.log("3700 startup", JSON.stringify({ firstFrameMilliseconds, startup }));
  const batched = await page.evaluate(() => {
    const entry = (window as any).__forge3dAll.findLast((view: any) => view.interactive);
    let pad: any; entry.scene.traverse((object: any) => { const p = object.geometry?.parameters; if (object.isInstancedMesh && p?.width === .026 && p?.height === .005 && p?.depth === .036) pad = object; });
    if (!pad) throw new Error("Instanced pin pads not found");
    (window as any).__stressPads = { entry, pad };
    return { parts: 3700, pads: pad.count, calls: entry.renderer.info.render.calls, graphics: entry.graphics, triangles: entry.renderer.info.render.triangles, perf: { ...entry.perf } };
  });
  console.log("3700 full-scene", JSON.stringify(batched));
  expect(batched.pads).toBe(count * 3);
  const partialDirectory = resolve(info.config.rootDir, "../../../.local"); await mkdir(partialDirectory, { recursive: true });
  await writeFile(resolve(partialDirectory, "forge-3700-pad-benchmark-partial.json"), JSON.stringify({ firstFrameMilliseconds, fullScene: batched }, null, 2));
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await page.screenshot({ path: resolve(directory, "forge-3700-parts-batched.png") });
  // Isolate pads after recording the complete 3700-part scene. This microbenchmark deliberately
  // makes no claim about full-scene orbit FPS on software WebGL.
  await page.evaluate(() => {
    const state = (window as any).__stressPads; state.hidden = [];
    state.entry.scene.traverse((object: any) => {
      if ((object.isMesh || object.isLine || object.isPoints || object.isSprite) && object !== state.pad) {
        state.hidden.push([object, object.visible]); object.visible = false;
      }
    });
  });
  const batchedOrbit = await orbitSample();
  const isolatedBatched = await page.evaluate(() => { const { entry } = (window as any).__stressPads; return { calls: entry.renderer.info.render.calls, triangles: entry.renderer.info.render.triangles }; });
  // Reconstruct the former one-Mesh-per-pad arrangement using the exact geometry/transforms.
  // This is a controlled rendering comparison, without changing the user's circuit or repository.
  await page.evaluate(() => {
    const state = (window as any).__stressPads, { entry, pad } = state;
    const Mesh = Object.getPrototypeOf(pad.constructor), copies: any[] = [];
    for (let i = 0; i < pad.count; i++) {
      const copy = new Mesh(pad.geometry, pad.material); copy.matrixAutoUpdate = false;
      copy.matrix.copy(pad.matrixWorld).multiply(pad.matrixWorld.clone().fromArray(pad.instanceMatrix.array, i * 16));
      copy.receiveShadow = true; entry.scene.add(copy); copies.push(copy);
    }
    pad.visible = false; state.copies = copies;
  });
  const baselineOrbit = await orbitSample();
  const baseline = await page.evaluate(() => { const { entry } = (window as any).__stressPads; return { calls: entry.renderer.info.render.calls, perf: { ...entry.perf } }; });
  expect(baseline.calls).toBeGreaterThan(isolatedBatched.calls + 1000);
  await page.evaluate(() => { const { entry, pad, copies } = (window as any).__stressPads; for (const mesh of copies) entry.scene.remove(mesh); pad.visible = true; });
  const reportDir = resolve(info.config.rootDir, "../../../.local"); await mkdir(reportDir, { recursive: true });
  await writeFile(resolve(reportDir, "forge-3700-pad-benchmark.json"), JSON.stringify({ fixture: "synthetic 3700 word-wide gates, 3640 short local cables, not an actual CPU", comparison: "isolated pad rendering: non-pad drawables hidden after full-scene capture; no full-scene FPS claim", firstFrameMilliseconds, fullScene: batched, isolatedBatchedPads: { ...isolatedBatched, orbit: batchedOrbit }, isolatedReconstructedUnbatchedPads: { ...baseline, orbit: baselineOrbit } }, null, 2));
  await selectView(page, "Schematic", false);
  await expect(page.locator('.canvas [data-part="p0"]')).toBeVisible();
  expect(await page.evaluate(() => (window as any).__forge3d.editor.get().selection)).toContain("p0");
  await page.evaluate(() => { for (const [object, visible] of (window as any).__stressPads.hidden) object.visible = visible; });
});

for (const theme of ["light", "dark"] as const) test(`metal pin pads stay legible on the ${theme} board`, async ({ page }, info) => {
  await page.addInitScript(theme => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", theme); }, theme);
  await page.goto("/#/");
  const small = { ...fixture, id: `pad-${theme}`, name: "Metal contact pads", circuits: { c: { id: "c", name: "Pads", notes: [], parts: fixture.circuits.c.parts.slice(0, 2), wires: [fixture.circuits.c.wires[0]] } } };
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "pads.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(small)) });
  await selectView(page, "3D", false);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.perf.draws ?? 0)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.pose().anim ?? true)).toBe(false);
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await page.screenshot({ path: resolve(directory, `forge-metal-pads-${theme}.png`) });

});

for (const width of [375, 800]) test(`live-room control stays in the header at ${width}px`, async ({ page }, info) => {
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await page.getByRole("button", { name: "New circuit", exact: true }).first().click();
  const trigger = page.getByRole("button", { name: "Live room", exact: true });
  await expect(trigger).toBeVisible();
  const control = (await trigger.boundingBox())!;
  const header = (await page.getByRole("banner").boundingBox())!;
  expect(control.y + control.height).toBeLessThanOrEqual(header.y + header.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Build together", exact: true });
  await expect(dialog).toBeVisible(); const box = (await dialog.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(width); expect(Math.round(box.y)).toBeGreaterThanOrEqual(Math.round(header.y + header.height));
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await page.screenshot({ path: resolve(directory, `forge-live-room-${width}.png`) });
  await page.keyboard.press("Escape"); await expect(dialog).toHaveCount(0); await expect(trigger).toBeFocused();
});


test("detail returns when a distant board is focused, and native wheel wakes the idle renderer", async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const mediumCount = 70;
  const medium = { ...fixture, id: "detail70", circuits: { c: { id: "c", name: "Detail", notes: [], parts: fixture.circuits.c.parts.slice(0, mediumCount), wires: fixture.circuits.c.wires.filter(wire => Number(wire.to.part.slice(1)) < mediumCount) } } };
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "detail.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(medium)) });
  // At a whole-board overview, large pin hit areas intentionally win. Zoom at the part before
  // selecting it, the same Ctrl+wheel gesture documented for the schematic.
  const partBox = (await page.locator('.canvas [data-part="p0"]').boundingBox())!;
  await page.mouse.move(partBox.x + partBox.width / 2, partBox.y + partBox.height / 2);
  await page.keyboard.down("Control");
  for (let i = 0; i < 8; i++) await page.mouse.wheel(0, -100);
  await page.keyboard.up("Control");
  await page.locator('.canvas [data-part="p0"]').click();
  await expect(page.locator('.canvas [data-part="p0"]')).toHaveClass(/selected/);
  await selectView(page, "3D", false);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.perf.draws ?? 0)).toBeGreaterThan(0);
  const detailVertices = () => page.evaluate(count => {
    const entry = (window as any).__forge3dAll.findLast((view: any) => view.interactive);
    let vertices = 0; entry.scene.traverse((mesh: any) => { if (mesh.isInstancedMesh && mesh.count === count && Array.isArray(mesh.material)) vertices = Math.max(vertices, mesh.geometry.attributes.position.count); });
    return vertices;
  }, mediumCount);
  await cameraAction(page, "Fit circuit");
  await expect.poll(detailVertices).toBeLessThan(1000);
  await cameraAction(page, "Fit selection");
  await expect.poll(detailVertices).toBeGreaterThan(1000);
  const detailed = await detailVertices();
  const canvas = (await page.locator(".scene3d-gl").boundingBox())!;
  await page.mouse.move(canvas.x + canvas.width / 2, canvas.y + canvas.height / 2);
  const drawsBeforeWheel = await page.evaluate(() => (window as any).__forge3d.perf.draws);
  await page.mouse.wheel(0, 10000);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.perf.draws)).toBeGreaterThan(drawsBeforeWheel);
  await expect.poll(detailVertices).toBeLessThan(detailed / 8);
  await page.mouse.wheel(0, -10000);
  await expect.poll(detailVertices).toBe(detailed);
});
