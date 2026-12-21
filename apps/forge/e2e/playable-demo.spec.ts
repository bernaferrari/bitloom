import { expect, test, type Page } from "@playwright/test";
import { openProjectOptions } from "./project-options";
import type { Project } from "../src/model/types";
import { partGeom } from "../src/model/library";

const fixture: Project = { id: "demo-source", name: "A light remembers", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "data", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "clock", kind: "clock", x: 0, y: 8, rot: 0, props: {} },
    { id: "memory", kind: "dff", x: 12, y: 0, rot: 0, props: {} },
    { id: "light", kind: "led", x: 24, y: 0, rot: 0, props: {} },
  ], wires: [
    { id: "d", from: { part: "data", pin: "o" }, to: { part: "memory", pin: "d" } },
    { id: "c", from: { part: "clock", pin: "o" }, to: { part: "memory", pin: "clk" } },
    { id: "q", from: { part: "memory", pin: "q" }, to: { part: "light", pin: "i" } },
  ] } } };

async function observed(page: Page) {
  return page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    return { project: editor.get().project as Project, input: engine.getInput("data") as number, light: engine.value(engine.netAt("light", "i", "in"), 1) as { v: number; u: number }, ticks: engine.ticks as number };
  });
}

test("an author shares real recorded inputs and clock edges; a recipient runs, inspects and copies the machine", async ({ page, context }, info) => {
  test.setTimeout(90_000);
  const touch = !!info.project.use.hasTouch;
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "memory.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  if (await pause.isVisible() && await pause.isEnabled()) await pause.click();
  const hide = page.getByRole("button", { name: "Hide panels", exact: true });
  if (await hide.isVisible()) await hide.click();
  await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  await openProjectOptions(page);
  await page.getByRole("button", { name: "Record a demo…", exact: true }).click();
  const panel = page.getByRole("region", { name: "Circuit demonstration", exact: true });
  await expect(panel).toHaveAttribute("data-demo-phase", "recording");
  await expect(panel).toContainText("Memory reset");
  const geometry = partGeom(fixture.circuits.main!.parts[0]!, fixture);
  const at = await page.locator('[data-part="data"] .cv-lift > g').evaluate((element, p) => {
    const point = new DOMPoint(p.x, p.y).matrixTransform((element as SVGGElement).getScreenCTM()!);
    return { x: point.x, y: point.y };
  }, { x: geometry.w * 5, y: geometry.h * 5 });
  if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  await expect.poll(async () => (await observed(page)).input).toBe(1);
  // The public single-edge shortcut runs the actual clock, without a test-only playback path.
  await page.keyboard.press(".");
  await expect.poll(async () => (await observed(page)).light).toEqual({ v: 1, u: 0 });
  await panel.getByRole("button", { name: "Finish recording", exact: true }).click();
  await panel.getByRole("button", { name: "Copy demo link", exact: true }).click();
  await expect(page.getByText("Playable demo link copied", { exact: true })).toBeVisible();
  const url = await page.evaluate(() => navigator.clipboard.readText());
  expect(url).toContain("#c=");
  const author = await observed(page);

  const recipient = await context.newPage();
  await recipient.goto(url);
  const received = recipient.getByRole("region", { name: "Circuit demonstration", exact: true });
  await expect(received).toHaveAttribute("data-demo-phase", "received");
  expect((await observed(recipient)).project.id).not.toBe(author.project.id);
  await received.getByRole("button", { name: "Run demo", exact: true }).click();
  await expect(received).toHaveAttribute("data-demo-phase", "finished");
  const replayed = await observed(recipient);
  expect(replayed.light).toEqual(author.light);
  expect(replayed.ticks).toBe(author.ticks);
  await received.getByRole("button", { name: "Make a copy", exact: true }).click();
  await expect(received).toHaveCount(0);
  expect((await observed(recipient)).project.id).not.toBe(replayed.project.id);
  expect((await observed(recipient)).project.name).toContain("My copy");
  await recipient.close();
  await panel.getByRole("button", { name: "Inspect", exact: true }).click();
  await expect(panel).toHaveCount(0);
  // Plain links remain ordinary editable projects without a demonstration dock.
  await openProjectOptions(page);
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.getByText("Share link copied", { exact: true })).toBeVisible();
  const plain = await page.evaluate(() => navigator.clipboard.readText());
  const legacy = await context.newPage(); await legacy.goto(plain);
  await expect(legacy.locator(".editor")).toBeVisible();
  await expect(legacy.getByRole("region", { name: "Circuit demonstration", exact: true })).toHaveCount(0);
  await legacy.close();
});
