import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { cameraAction, selectView } from "./editor-controls";

test("restores a legacy AND wrapper and retains its symbol after exploring and reloading", async ({ page }, info) => {
  await page.addInitScript(() => { if (!sessionStorage.getItem("identity-initialized")) { localStorage.clear(); localStorage.setItem("forge:locale", "en"); sessionStorage.setItem("identity-initialized", "1"); } });
  await page.goto("/#/");
  const part = (id: string, kind: string, x: number, y: number, props = {}, label?: string) => ({ id, kind, x, y, rot: 0, props, label });
  const wire = (id: string, a: string, b: string, pin = "i") => ({ id, from: { part: a, pin: "o" }, to: { part: b, pin } });
  const project = { id: "identity", name: "Recognizable logic", main: "main", updatedAt: 0, circuits: {
    main: { id: "main", name: "Main", notes: [], parts: [part("a", "switch", 0, 0, {}, "A"), part("b", "switch", 0, 6, {}, "B"), part("gate", "chip", 10, 2, { circuit: "inner" }, "AND"), part("y", "led", 25, 3, {}, "Y")], wires: [wire("a", "a", "gate", "i0"), wire("b", "b", "gate", "i1"), wire("y", "gate", "y")] },
    inner: { id: "inner", name: "AND", glyph: "AND", isChip: true, notes: [], parts: [part("i0", "switch", 0, 2, { bits: 1 }), part("i1", "switch", 0, 8, { bits: 1 }), part("g0", "and", 16, 2, { bits: 1, inputs: 2 }), part("o", "led", 32, 2, { bits: 1 })], wires: [wire("a", "i0", "g0", "i0"), wire("b", "i1", "g0", "i1"), wire("y", "g0", "o")] },
  } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "identity.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await page.locator('[data-part="gate"]').click();
  await expect(page.locator('[data-part="gate"].kind-and')).toBeVisible();
  for (const id of ["a", "b"]) {
    const toggle = page.locator(`[data-part="${id}"] [data-switch-state]`);
    await toggle.click();
    await expect(toggle).toHaveAttribute("data-switch-state", "on");
    await expect(toggle.locator(".switch-text")).toHaveText("1");
    await toggle.click();
    await expect(toggle).toHaveAttribute("data-switch-state", "off");
  }
  await page.mouse.move(20, 20);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-simple-switch-${info.project.name}.png`) });
  const source = (await page.locator('[data-part="gate"] .cs-gate > path').first().boundingBox())!;
  await page.mouse.move(source.x + source.width + 35, source.y + source.height / 2);
  const wireTip = page.locator('.cs-board-tip[data-kind="wire"]');
  await expect(wireTip).toBeVisible();
  await expect(wireTip).toHaveText("0");
  await expect(page.locator(".ix-seg-hover")).toHaveCount(0);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-quiet-hover-${info.project.name}.png`) });
  await page.mouse.move(20, 20);
  await page.getByRole("button", { name: /Open circuit/ }).click();
  await expect(page.locator('[data-part].kind-nand')).toHaveCount(1);
  // Reload from a genuine inspection: autosave must retain the familiar external gate.
  await expect.poll(() => page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith("forge:project:")).map(key => JSON.parse(localStorage.getItem(key)!)).find(saved => saved.name === "Recognizable logic")?.circuits.main.parts.find((p: { id: string }) => p.id === "gate")?.kind)).toBe("and");
  await page.reload();
  await expect(page.locator('[data-part="gate"].kind-and')).toBeVisible();
  await selectView(page, "3D");
  await cameraAction(page, "Fit circuit");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim), { timeout: 30000 }).toBe(false);
  const machine = () => page.evaluate(() => (window as unknown as { __forge3d: { machines(): { id: string; inputs: string[]; output: string }[] } }).__forge3d.machines().find(item => item.id === "gate"));
  await expect.poll(machine).toMatchObject({ inputs: ["0", "0"], output: "0" });
  for (const [x, y, inputs, output] of [[2, 1, ["1", "0"], "0"], [2, 7, ["1", "1"], "1"], [2, 1, ["0", "1"], "0"], [2, 7, ["0", "0"], "0"]] as const) {
    const point = await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(x, y, .065), { x, y });
    await page.mouse.click(point.x, point.y);
    await expect.poll(machine).toMatchObject({ inputs: [...inputs], output });
  }
  await page.mouse.move(20, 20);
  const focusPoint = await page.evaluate(() => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(12.5, 4, .05));
  await page.mouse.click(focusPoint.x, focusPoint.y);
  await cameraAction(page, "Fit selection");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim), { timeout: 30000 }).toBe(false);
  await page.mouse.move(20, 20);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-and-machine-${info.project.name}.png`) });

});
