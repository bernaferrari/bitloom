import { expect, test, type Page } from "@playwright/test";
import type { Project } from "../src/model/types";
import { cameraAction, selectView } from "./editor-controls";

type Occurrence = "zero" | "one" | "floating";
type Hardware = { id: string; state: "low" | "high" | "unknown"; driven: boolean; at: { x: number; y: number }; bounds: { width: number; height: number } };
type Spatial = { ioHardware(): Hardware[]; pose(): { anim: boolean } & Record<string, unknown> };

const fixture: Project = { id: "io-occurrences", name: "One definition, three real inputs", main: "main", updatedAt: 1, circuits: {
  main: { id: "main", name: "Parent", notes: [], parts: [
    { id: "low", kind: "const", x: 0, y: 0, rot: 0, props: { bits: 1, value: 0 } },
    { id: "high", kind: "const", x: 0, y: 8, rot: 0, props: { bits: 1, value: 1 } },
    ...(["zero", "one", "floating"] as const).map((id, index) => ({ id, kind: "chip", x: 10, y: index * 8, rot: 0 as const, props: { circuit: "child" } })),
  ], wires: [
    { id: "zero-wire", from: { part: "low", pin: "o" }, to: { part: "zero", pin: "boundary" } },
    { id: "one-wire", from: { part: "high", pin: "o" }, to: { part: "one", pin: "boundary" } },
  ] },
  child: { id: "child", name: "Same light", isChip: true, notes: [], parts: [
    { id: "boundary", kind: "switch", label: "Parent input", x: 0, y: 0, rot: 0, props: {} },
    { id: "light", kind: "led", label: "Observed light", x: 12, y: 0, rot: 0, props: { color: "#5aa9ff" } },
  ], wires: [{ id: "inside", from: { part: "boundary", pin: "o" }, to: { part: "light", pin: "i" } }] },
} };

async function observe(page: Page, occurrence?: Occurrence) {
  return page.evaluate(async (next) => {
    const url = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(url);
    // Exact Watch-locate transition: navigate a running occurrence without editing its definition or simulator.
    if (next) editor.set({ active: "child", trail: ["main"], instanceTrail: [next], selection: [] });
    const state = editor.get();
    return { project: JSON.stringify(state.project), past: JSON.stringify(state.past), future: JSON.stringify(state.future), camera2D: state.camera,
      active: state.active, instances: state.instanceTrail,
      input: engine.value(engine.netAt("boundary", "o", "out"), 1), light: engine.value(engine.netAt("light", "i", "in"), 1),
      hardware: (window as unknown as { __forge3d?: Spatial }).__forge3d?.ioHardware(),
      pose: (window as unknown as { __forge3d?: Spatial }).__forge3d?.pose() };
  }, occurrence ?? null);
}

async function pixels(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const png = await page.screenshot({ clip });
  const rgba = await page.evaluate(async (source) => {
    const image = new Image(); image.src = source; await image.decode();
    const canvas = document.createElement("canvas"); canvas.width = image.width; canvas.height = image.height;
    const context = canvas.getContext("2d")!; context.drawImage(image, 0, 0);
    return [...context.getImageData(0, 0, canvas.width, canvas.height).data];
  }, `data:image/png;base64,${png.toString("base64")}`);
  return { png, rgba };
}

function difference(a: number[], b: number[]) {
  expect(a.length).toBe(b.length);
  return a.reduce((sum, channel, index) => sum + (index % 4 === 3 ? 0 : Math.abs(channel - b[index]!)), 0) / (a.length * .75);
}

function expectSamePose(actual: ReturnType<Spatial["pose"]> | undefined, expected: ReturnType<Spatial["pose"]> | undefined) {
  expect(actual).toBeDefined(); expect(expected).toBeDefined();
  if (!actual || !expected) throw new Error("Both spatial camera poses must be available");
  expect(Object.keys(actual).sort()).toEqual(Object.keys(expected).sort());
  for (const [key, value] of Object.entries(expected)) {
    if (typeof value === "number") expect(actual[key], `camera ${key}`).toBeCloseTo(value, 9);
    else if (Array.isArray(value)) {
      expect(Array.isArray(actual[key]), `camera ${key} is a vector`).toBe(true);
      const vector = actual[key] as number[];
      expect(vector).toHaveLength(value.length);
      for (let index = 0; index < value.length; index++) expect(vector[index], `camera ${key}[${index}]`).toBeCloseTo(value[index], 9);
    } else expect(actual[key], `camera ${key}`).toEqual(value);
  }
}

test("spatial readouts follow exact chip occurrences without editing the circuit or moving the camera", async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "io-occurrences.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await observe(page, "zero");

  for (const mode of ["2.5D", "3D"] as const) {
    await selectView(page, mode, touch); await cameraAction(page, "Fit circuit", touch);
    await expect.poll(async () => (await observe(page)).pose?.anim).toBe(false);
    await expect.poll(async () => (await observe(page)).hardware?.find((item) => item.id === "boundary")?.state).toBe("low");
    const before = await observe(page), boundary = before.hardware!.find((item) => item.id === "boundary")!;
    expect(boundary.driven).toBe(true);
    expect(await page.locator(".scene3d-gl canvas").evaluate((canvas, at) => document.elementFromPoint(at.x, at.y) === canvas, boundary.at)).toBe(true);
    const radius = Math.max(4, Math.min(12, boundary.bounds.width * .15, boundary.bounds.height * .15));
    const clip = { x: Math.floor(boundary.at.x - radius), y: Math.floor(boundary.at.y - radius), width: Math.ceil(radius * 2), height: Math.ceil(radius * 2) };
    const frames: Partial<Record<Occurrence, Awaited<ReturnType<typeof pixels>>>> = {};
    for (const [occurrence, state, value] of [["zero", "low", { v: 0, u: 0 }], ["one", "high", { v: 1, u: 0 }], ["floating", "unknown", { v: 0, u: 1 }], ["zero", "low", { v: 0, u: 0 }]] as const) {
      await observe(page, occurrence);
      await expect.poll(async () => {
        const snapshot = await observe(page);
        return { active: snapshot.active, instances: snapshot.instances, input: snapshot.input, light: snapshot.light,
          rendered: snapshot.hardware?.map((item) => ({ id: item.id, state: item.state, driven: item.driven })) };
      }).toEqual({ active: "child", instances: [occurrence], input: value, light: value,
        rendered: [{ id: "boundary", state, driven: true }, { id: "light", state, driven: false }] });
      const after = await observe(page);
      expect({ project: after.project, past: after.past, future: after.future, camera2D: after.camera2D })
        .toEqual({ project: before.project, past: before.past, future: before.future, camera2D: before.camera2D });
      expectSamePose(after.pose, before.pose);
      const captured = await pixels(page, clip);
      if (!frames[occurrence]) {
        frames[occurrence] = captured;
        await info.attach(`io-context-${mode}-${occurrence}`, { body: captured.png, contentType: "image/png" });
      } else expect(difference(frames[occurrence]!.rgba, captured.rgba), `${mode}: returning to the same occurrence restores its actual pixels`).toBeLessThan(1);
    }
    expect(difference(frames.zero!.rgba, frames.one!.rgba), `${mode}: actual inset zero and one differ`).toBeGreaterThan(2);
    expect(difference(frames.zero!.rgba, frames.floating!.rgba), `${mode}: actual unknown readout differs from zero`).toBeGreaterThan(2);
    expect(difference(frames.one!.rgba, frames.floating!.rgba), `${mode}: actual unknown readout differs from one`).toBeGreaterThan(2);
  }
  expect(errors).toEqual([]);
});
