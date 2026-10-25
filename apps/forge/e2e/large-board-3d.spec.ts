import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { selectView } from "./editor-controls";

// Synthetic stress board, deliberately not called a CPU: 3,700 word-wide gates and their cables.
const count = 3700;
const fixture = { id: "stress3700", main: "c", name: "3,700-part rendering stress board", updatedAt: 0, circuits: { c: { id: "c", name: "Stress", notes: [],
  parts: Array.from({ length: count }, (_, i) => ({ id: `p${i}`, kind: "and", x: i % 62 * 12, y: Math.floor(i / 62) * 8, rot: 0, props: { bits: 8 } })),
  wires: Array.from({ length: count - 1 }, (_, i) => ({ id: `w${i}`, from: { part: `p${i}`, pin: "o" }, to: { part: `p${i + 1}`, pin: "i0" } })),
} } };
test("batches repeated pads on a synthetic 3700-part board and keeps selection across views", async ({ page }, info) => {
  test.setTimeout(240_000);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "stress.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator('.canvas [data-part="p0"]')).toBeVisible({ timeout: 30_000 });
  await page.locator('.canvas [data-part="p0"]').click();
  await selectView(page, "3D", false);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.perf.draws ?? 0), { timeout: 90_000 }).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.pose().anim ?? true), { timeout: 90_000 }).toBe(false);
  const orbitSample = async () => {
    const box = (await page.locator(".scene3d-gl").boundingBox())!;
    const before = await page.evaluate(() => ({ at: performance.now(), draws: (window as any).__forge3d.perf.draws }));
    await page.keyboard.down("Alt"); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
    for (let i = 0; i < 30; i++) {
      await page.mouse.move(box.x + box.width / 2 + Math.sin(i / 5) * 4, box.y + box.height / 2 + Math.cos(i / 5) * 4);
      await page.waitForTimeout(16);
    }
    await page.mouse.up(); await page.keyboard.up("Alt");
    const after = await page.evaluate(() => ({ at: performance.now(), draws: (window as any).__forge3d.perf.draws }));
    return { frames: after.draws - before.draws, milliseconds: after.at - before.at, fps: (after.draws - before.draws) * 1000 / (after.at - before.at) };
  };
  const batchedOrbit = await orbitSample();
  const batched = await page.evaluate(() => {
    const entry = (window as any).__forge3dAll.findLast((view: any) => view.interactive);
    let pad: any; entry.scene.traverse((object: any) => { const p = object.geometry?.parameters; if (object.isInstancedMesh && p?.width === .026 && p?.height === .005 && p?.depth === .036) pad = object; });
    if (!pad) throw new Error("Instanced pin pads not found");
    (window as any).__stressPads = { entry, pad };
    return { parts: 3700, pads: pad.count, calls: entry.renderer.info.render.calls, graphics: entry.graphics, perf: { ...entry.perf } };
  });
  expect(batched.pads).toBe(count * 3);
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await page.screenshot({ path: resolve(directory, "forge-3700-parts-batched.png") });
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
  expect(baseline.calls).toBeGreaterThan(batched.calls + 1000);
  await page.evaluate(() => { const { entry, pad, copies } = (window as any).__stressPads; for (const mesh of copies) entry.scene.remove(mesh); pad.visible = true; });
  await selectView(page, "Schematic", false);
  await expect(page.locator('.canvas [data-part="p0"]')).toBeVisible();
  expect(await page.evaluate(() => (window as any).__forge3d.editor.get().selection)).toContain("p0");
  const reportDir = resolve(info.config.rootDir, "../../../.local"); await mkdir(reportDir, { recursive: true });
  await writeFile(resolve(reportDir, "forge-3700-pad-benchmark.json"), JSON.stringify({ fixture: "synthetic word-wide gate stress board, not an actual CPU", batched: { ...batched, orbit: batchedOrbit }, reconstructedUnbatchedPads: { ...baseline, orbit: baselineOrbit } }, null, 2));
});

for (const theme of ["light", "dark"] as const) test(`metal pin pads stay legible on the ${theme} board`, async ({ page }, info) => {
  await page.addInitScript(theme => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", theme); }, theme);
  await page.goto("/");
  const small = { ...fixture, id: `pad-${theme}`, name: "Metal contact pads", circuits: { c: { id: "c", name: "Pads", notes: [], parts: fixture.circuits.c.parts.slice(0, 2), wires: [fixture.circuits.c.wires[0]] } } };
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "pads.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(small)) });
  await selectView(page, "3D", false);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.perf.draws ?? 0)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.pose().anim ?? true)).toBe(false);
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await page.screenshot({ path: resolve(directory, `forge-metal-pads-${theme}.png`) });
});
