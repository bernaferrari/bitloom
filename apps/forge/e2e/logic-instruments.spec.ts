import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { cameraAction, selectView } from "./editor-controls";

for (const theme of ["light", "dark"]) test(`logic instruments expose a working half-adder in ${theme}`, async ({ page }, info) => {
  await page.addInitScript(theme => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", theme); }, theme);
  await page.goto("/#/");
  const part = (id: string, kind: string, x: number, y: number, label: string) => ({ id, kind, x, y, rot: 0, props: {}, label });
  const gates = ["xor", "and", "or"];
  const parts = [part("a", "switch", 0, 2, "A"), part("b", "switch", 0, 10, "B"), ...gates.flatMap((kind, i) => [part(kind, kind, 12, i * 7, ""), part(`${kind}-out`, "led", 24, i * 7 + 1, ["Sum", "Carry", "Either"][i]!)])];
  const wires = gates.flatMap(kind => [
    ...["a", "b"].map((source, i) => ({ id: `${source}-${kind}`, from: { part: source, pin: "o" }, to: { part: kind, pin: `i${i}` } })),
    { id: `${kind}-out`, from: { part: kind, pin: "o" }, to: { part: `${kind}-out`, pin: "i" } },
  ]);
  const project = { id: "instruments", name: "Living logic · Half adder", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", parts, wires, notes: [] } } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "instruments.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await expect(page.locator('[data-part="and"]')).toBeVisible();
  await selectView(page, "3D");
  await cameraAction(page, "Fit circuit");
  const machines = () => page.evaluate(() => (window as unknown as { __forge3d: { machines(): { id: string; output: string }[] } }).__forge3d.machines().map(item => [item.id, item.output]).sort());
  await expect.poll(machines).toEqual([["and", "0"], ["or", "0"], ["xor", "0"]]);
  for (const [y, and, or, xor] of [[3, "0", "1", "1"], [11, "1", "1", "0"], [3, "0", "1", "1"], [11, "0", "0", "0"]] as const) {
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
    const point = await page.evaluate(y => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(2, y, .065), y);
    await page.mouse.click(point.x, point.y);
    await expect.poll(machines).toEqual([["and", and], ["or", or], ["xor", xor]]);
    if (and === "1") {
      await page.mouse.move(20, 50);
      await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-instruments-${theme}-${info.project.name}.png`) });
    }
  }
  await page.mouse.move(20, 50);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-instruments-off-${theme}-${info.project.name}.png`) });
});
