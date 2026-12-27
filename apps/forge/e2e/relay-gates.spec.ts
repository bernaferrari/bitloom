import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import type { Project } from "../src/model/types";
import { cameraAction, selectView } from "./editor-controls";
import { chooseSignalMode } from "./signal-modes";

const fixture: Project = { id: "relay-lab", name: "See the mechanism", main: "c", updatedAt: 0, circuits: { c: {
  id: "c", name: "Relay lab", notes: [], parts: [
    { id: "a", kind: "switch", label: "A", x: 0, y: 2, rot: 0, props: {} },
    { id: "b", kind: "switch", label: "B", x: 0, y: 8, rot: 0, props: {} },
    { id: "and", kind: "and", x: 7, y: 0, rot: 0, props: { bits: 1 } },
    { id: "or", kind: "or", x: 7, y: 6, rot: 0, props: { bits: 1 } },
    { id: "not", kind: "not", x: 7, y: 12, rot: 0, props: { bits: 1 } },
    { id: "and-out", kind: "led", label: "Both", x: 16, y: 1, rot: 0, props: {} },
    { id: "or-out", kind: "led", label: "Either", x: 16, y: 7, rot: 0, props: {} },
    { id: "not-out", kind: "led", label: "Opposite", x: 16, y: 12, rot: 0, props: {} },
  ], wires: [
    ...["and", "or", "not"].map(gate => ({ id: `${gate}-a`, from: { part: "a", pin: "o" }, to: { part: gate, pin: "i0" } })),
    ...["and", "or"].map(gate => ({ id: `${gate}-b`, from: { part: "b", pin: "o" }, to: { part: gate, pin: "i1" } })),
    ...["and", "or", "not"].map(gate => ({ id: `${gate}-out`, from: { part: gate, pin: "o" }, to: { part: `${gate}-out`, pin: "i" } })),
  ],
} } };

test("relay contacts explain AND, OR and NOT from the real simulator", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "relay-lab.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await selectView(page, "3D", !!info.project.use.hasTouch);
  await chooseSignalMode(page, "Hidden", !!info.project.use.hasTouch);
  await expect(page.getByRole("button", { name: "Fit circuit", exact: true })).toBeEnabled({ timeout: 30_000 });
  await page.getByRole("button", { name: "Fit circuit", exact: true }).click();
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.relays().length)).toBe(3);
  const setInputs = async (a: number, b: number) => page.evaluate(async inputs => {
    const source = performance.getEntriesByType("resource").map(entry => entry.name).find(name => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { engine } = await import(source); engine.setInput("a", inputs.a); engine.setInput("b", inputs.b);
  }, { a, b });
  for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    await setInputs(a!, b!);
    await expect.poll(() => page.evaluate(() => (window as any).__forge3d.relays().map((relay: any) => ({ kind: relay.kind, contacts: relay.contacts, output: relay.output, actual: relay.actualOutput })))).toEqual([
      { kind: "and", contacts: [a, b], output: a! & b!, actual: a! & b! },
      { kind: "or", contacts: [a, b], output: a! | b!, actual: a! | b! },
      { kind: "not", contacts: [a! ^ 1], output: a! ^ 1, actual: a! ^ 1 },
    ]);
  }
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.relays().every((relay: any) => relay.angles.every((angle: number, i: number) => Math.abs(angle - (relay.contacts[i] ? 0 : .52)) < .001)))).toBe(true);
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await page.screenshot({ path: resolve(directory, `forge-relay-overview-${info.project.name}.png`) });
  const target = await page.evaluate(() => (window as any).__forge3d.screenOf(12.1, .3, .05));
  await page.mouse.click(target.x, target.y);
  await expect(page.getByRole("region", { name: "Relay mechanism", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Relay mechanism", exact: true })).toContainText("contacts in series");
  await cameraAction(page, "Fit selection", !!info.project.use.hasTouch);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
  await page.screenshot({ path: resolve(directory, `forge-relay-and-closed-${info.project.name}.png`) });
  await setInputs(1, 0);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.relays().find((relay: any) => relay.kind === "and").output)).toBe(0);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.relays().find((relay: any) => relay.kind === "and").angles[1])).toBeCloseTo(.52);
  await page.screenshot({ path: resolve(directory, `forge-relay-and-open-${info.project.name}.png`) });
  // Picking up a connected gate must not detach its body from floor-level wires.
  const grip = await page.evaluate(() => (window as any).__forge3d.screenOf(8, 2, .035));
  await page.mouse.move(grip.x, grip.y); await page.mouse.down();
  await page.mouse.move(grip.x + 9, grip.y, { steps: 4 });
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.state().drag)).toBe("part");
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.state().anims.length)).toBe(0);
  const seated = await page.evaluate(() => (window as any).__forge3d.state().partMotion.find((part: any) => part.id === "and"));
  expect(seated.lift).toBe(0); expect(seated.scaleY).toBe(1);
  await page.keyboard.press("Escape"); await page.mouse.up();
  for (const [kind, x, y, a, b] of [["or", 12.1, 6.3, 0, 1], ["not", 9.2, 12.3, 1, 1]] as const) {
    await page.getByRole("button", { name: "Fit circuit", exact: true }).click();
    await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
    await setInputs(a, b);
    const point = await page.evaluate(pos => (window as any).__forge3d.screenOf(pos.x, pos.y, .05), { x, y });
    await page.mouse.click(point.x, point.y);
    await expect(page.getByRole("region", { name: "Relay mechanism", exact: true })).toContainText(kind === "or" ? "parallel contacts" : "normally closed");
    await cameraAction(page, "Fit selection", !!info.project.use.hasTouch);
    await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
    await page.screenshot({ path: resolve(directory, `forge-relay-${kind}-${info.project.name}.png`) });
  }
  expect(errors).toEqual([]);
});

test("the built-in relay lab opens directly in 3D and its physical switches operate both contacts", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/library");
  await page.getByRole("button", { name: "Open Relay lab", exact: true }).click();
  await expect(page.getByRole("button", { name: "Fit circuit", exact: true })).toBeEnabled({ timeout: 30_000 });
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.relays().length)).toBe(3);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
  const hardware = await page.evaluate(() => (window as any).__forge3d.ioHardware().map((item: any) => item.at));
  for (const point of hardware) {
    expect(point.x).toBeGreaterThan(20); expect(point.x).toBeLessThan(page.viewportSize()!.width - 20);
    expect(point.y).toBeGreaterThan(80); expect(point.y).toBeLessThan(page.viewportSize()!.height - 60);
  }
  const controls = await page.evaluate(() => {
    const view = (window as any).__forge3d, state = view.editor.get(), circuit = state.project.circuits[state.active];
    const gate = circuit.parts.find((part: any) => part.kind === "and");
    const inputs = circuit.wires.filter((wire: any) => wire.to.part === gate.id).map((wire: any) => wire.from.part);
    return view.ioHardware().filter((hardware: any) => inputs.includes(hardware.id)).map((hardware: any) => hardware.at);
  });
  expect(controls).toHaveLength(2);
  for (const point of controls) {
    if (info.project.use.hasTouch) await page.touchscreen.tap(point.x, point.y);
    else await page.mouse.click(point.x, point.y);
  }
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.relays().find((relay: any) => relay.kind === "and").actualOutput)).toBe(1);
});
