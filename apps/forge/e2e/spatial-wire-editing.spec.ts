import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { cameraAction, selectView } from "./editor-controls";
import { partGeom } from "../src/model/library";
import { placedPins } from "../src/model/geometry";
import type { Project } from "../src/model/types";

const fixture: Project = {
  id: "spatial-editing", name: "A machine stays together", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [],
    parts: [
      { id: "source", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
      { id: "lamp", kind: "led", x: 22, y: 8, rot: 0, props: {} },
      { id: "other", kind: "led", x: 22, y: 18, rot: 0, props: {} },
    ],
    wires: [{ id: "wire", from: { part: "source", pin: "o" }, to: { part: "lamp", pin: "i" }, via: [{ x: 12, y: 1 }, { x: 12, y: 9 }] }],
  } },
};

async function observed(page: Page) {
  return page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor } = await import(source);
    const state = editor.get();
    return { project: state.project as Project, selection: state.selection as string[], past: state.past.length as number, future: state.future.length as number };
  });
}

async function projected(page: Page, x: number, y: number, height = .03) {
  return page.evaluate(({ x, y, height }) => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(x, y, height), { x, y, height });
}
async function pin(page: Page, part: string, id: string) {
  const component = fixture.circuits.main!.parts.find((candidate) => candidate.id === part)!;
  const p = placedPins(component, fixture).find((candidate) => candidate.spec.id === id)!;
  return projected(page, p.pos.x, p.pos.y);
}
async function wireMiddle(page: Page) {
  return page.evaluate(() => {
    const view = (window as unknown as { __forge3d: { wires(): { id: string; points: { x: number; y: number; h: number }[] }[]; screenOf(x: number, y: number, h: number): { x: number; y: number } } }).__forge3d;
    const points = view.wires().find((wire) => wire.id === "wire")!.points;
    let distance = Infinity, p = points[0]!;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!, b = points[i]!;
      const dx = b.x - a.x, dy = b.y - a.y, length = dx * dx + dy * dy;
      const t = length ? Math.max(0, Math.min(1, ((12 - a.x) * dx + (5 - a.y) * dy) / length)) : 0;
      const candidate = { x: a.x + dx * t, y: a.y + dy * t, h: a.h + (b.h - a.h) * t };
      const d = Math.hypot(candidate.x - 12, candidate.y - 5);
      if (d < distance) { distance = d; p = candidate; }
    }
    return { ...view.screenOf(p.x, p.y, p.h), grid: p };
  });
}
async function startDrag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }, touch: boolean) {
  if (!touch) {
    await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(to.x, to.y, { steps: 14 });
    return () => page.mouse.up();
  }
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...from, id: 1 }] });
  for (let i = 1; i <= 14; i++) await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + (to.x - from.x) * i / 14, y: from.y + (to.y - from.y) * i / 14, id: 1 }] });
  return async () => { await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await session.detach(); };
}

for (const mode of ["2.5D", "3D"]) test(`${mode} edits real wire routes and endpoints with one Undo and safe cancellation`, async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "spatial.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const hide = page.getByRole("button", { name: "Hide panels", exact: true });
  if (await hide.isVisible()) await hide.click();
  await selectView(page, mode);
  await cameraAction(page, "Fit circuit");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  let original = await observed(page);
  const switchPart = fixture.circuits.main!.parts[0]!, switchGeom = partGeom(switchPart, fixture);
  const switchPoint = await projected(page, switchPart.x + switchGeom.w / 2, switchPart.y + switchGeom.h / 2, .08);
  const releaseSwitch = await startDrag(page, switchPoint, switchPoint, touch);
  expect((await observed(page)).selection).toEqual(original.selection);
  await releaseSwitch();
  expect((await observed(page)).selection).toEqual(original.selection);
  if (!touch) {
    const point = await wireMiddle(page);
    await page.mouse.move(point.x, point.y);
    const reading = page.locator("[data-wire-reading]");
    await expect(reading).toBeVisible();
    await expect(reading.locator("b")).toContainText("→");
    await expect(reading.locator("span")).toHaveText("1");
    await page.mouse.move(switchPoint.x, switchPoint.y);
    await expect(reading).toHaveCount(0);
  }
  // Reconnect directly from a filled input pad, without selecting the wire first.
  const releaseConnection = await startDrag(page, await pin(page, "lamp", "i"), await pin(page, "other", "i"), touch);
  await expect(page.getByRole("status", { name: "Wire connection", exact: true })).toHaveAttribute("data-wire-mode", "reattach");
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-reconnect-${mode}-${info.project.name}.png`) });
  await releaseConnection();
  expect((await observed(page)).project.circuits.main!.wires).toHaveLength(1);
  expect((await observed(page)).project.circuits.main!.wires[0]!.to.part).toBe("other");
  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await observed(page)).project).toEqual(original.project);
  original = await observed(page);
  let middle = await wireMiddle(page);
  const moved = await projected(page, middle.grid.x + 3, middle.grid.y, middle.grid.h);
  let end = await startDrag(page, middle, moved, touch);
  await expect.poll(async () => (await observed(page)).project.circuits.main!.wires[0]!.via![0]!.x).toBe(15);
  await page.keyboard.press("Escape"); await end();
  expect((await observed(page)).project).toEqual(original.project);
  expect((await observed(page)).past).toBe(original.past);
  expect((await observed(page)).future).toBe(original.future);

  middle = await wireMiddle(page);
  end = await startDrag(page, middle, await projected(page, middle.grid.x + 3, middle.grid.y, middle.grid.h), touch);
  await end();
  await expect.poll(async () => (await observed(page)).past).toBe(original.past + 1);
  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await observed(page)).project).toEqual(original.project);

  // The selected wire exposes its endpoints; lifting one repairs that wire instead of creating another.
  end = await startDrag(page, await pin(page, "lamp", "i"), await pin(page, "other", "i"), touch);
  await expect(page.getByRole("status", { name: "Wire connection", exact: true })).toHaveAttribute("data-wire-target", "other:i");
  await end();
  await expect.poll(async () => (await observed(page)).project.circuits.main!.wires[0]!.to.part).toBe("other");
  expect((await observed(page)).project.circuits.main!.wires).toHaveLength(1);
  expect((await observed(page)).past).toBe(original.past + 1);
  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await observed(page)).project).toEqual(original.project);

  // Native multi-selection followed by a native group drag carries the manual route along.
  await page.keyboard.down("Shift");
  for (const id of ["source", "lamp"]) {
    const p = fixture.circuits.main!.parts.find((candidate) => candidate.id === id)!;
    const g = partGeom(p, fixture);
    const point = await projected(page, p.x + g.w / 2, p.y + g.h / 2, .1005);
    if (touch) await page.touchscreen.tap(point.x, point.y); else await page.mouse.click(point.x, point.y);
  }
  await page.keyboard.up("Shift");
  await expect.poll(async () => (await observed(page)).selection).toEqual(expect.arrayContaining(["source", "lamp"]));
  const source = fixture.circuits.main!.parts[0]!, g = partGeom(source, fixture);
  end = await startDrag(page, await projected(page, source.x + g.w / 2, source.y + g.h / 2, .08), await projected(page, source.x + g.w / 2 + 2, source.y + g.h / 2 + 3, .08), touch);
  await end();
  const group = await observed(page);
  const offset = { x: group.project.circuits.main!.parts[0]!.x - source.x, y: group.project.circuits.main!.parts[0]!.y - source.y };
  expect(offset).toEqual({ x: 2, y: 3 });
  expect(group.project.circuits.main!.wires[0]!.via).toEqual(original.project.circuits.main!.wires[0]!.via!.map((p) => ({ x: p.x + offset.x, y: p.y + offset.y })));
  expect(group.past).toBe(original.past + 1);
  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await observed(page)).project).toEqual(original.project);
  expect(errors).toEqual([]);
});

for (const mode of ["2.5D", "3D"]) test(`${mode} branches and attaches lights without breaking the through-wire`, async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "spatial.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const hide = page.getByRole("button", { name: "Hide panels", exact: true });
  if (await hide.isVisible()) await hide.click();
  await selectView(page, mode);
  await cameraAction(page, "Fit circuit");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  const original = await observed(page);
  const assertBranch = async (part: string) => {
    await expect.poll(async () => (await observed(page)).project.circuits.main!.wires.length).toBe(2);
    const after = await observed(page), circuit = after.project.circuits.main!;
    expect(circuit.wires.find(w => w.id === "wire")).toEqual(original.project.circuits.main!.wires[0]);
    expect(circuit.wires.find(w => w.id !== "wire")).toMatchObject({ from: { part: "source", pin: "o" }, to: { part, pin: "i" } });
    expect(after.past).toBe(original.past + 1);
  };
  const undo = async () => {
    await page.keyboard.press("ControlOrMeta+z");
    await expect.poll(async () => (await observed(page)).project).toEqual(original.project);
  };

  // Starting from an empty input preserves the tapped wire and its existing reader.
  let end = await startDrag(page, await pin(page, "other", "i"), await wireMiddle(page), touch);
  await expect(page.getByRole("status", { name: "Wire connection", exact: true })).toHaveAttribute("data-wire-target", "source:o");
  await end(); await assertBranch("other"); await undo();

  // The wire tool makes the opposite gesture a branch; Select still moves a route.
  await page.getByRole("button", { name: "Wire", exact: true }).click();
  end = await startDrag(page, await wireMiddle(page), await pin(page, "other", "i"), touch);
  await end(); await assertBranch("other"); await undo();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Select", exact: true }).click();

  // A catalog light previews and lands beside the conductor, electrically attached.
  await page.locator(".cs-add-tool").click();
  await page.locator(".cs-catalog-scrim").getByRole("button", { name: "Light", exact: true }).click({ timeout: 5000 });
  const point = await wireMiddle(page);
  if (touch) await page.touchscreen.tap(point.x, point.y); else await page.mouse.click(point.x, point.y);
  await expect.poll(async () => (await observed(page)).project.circuits.main!.parts.length).toBe(4);
  const added = (await observed(page)).project.circuits.main!.parts.find(p => !fixture.circuits.main!.parts.some(old => old.id === p.id))!;
  expect(added.kind).toBe("led");
  await assertBranch(added.id); await page.keyboard.press("Escape"); await undo();

  // An existing disconnected light snaps and attaches as a single undoable gesture.
  const other = fixture.circuits.main!.parts.find(p => p.id === "other")!, geom = partGeom(other, fixture);
  end = await startDrag(page, await projected(page, other.x + geom.w / 2, other.y + geom.h / 2, .08), await wireMiddle(page), touch);
  await end(); await assertBranch("other");
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-spatial-attachment-${mode}-${info.project.name}.png`) });
  await undo();
  expect(errors).toEqual([]);
});
