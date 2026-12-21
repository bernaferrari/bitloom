import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
});

test("Mini ALU opens a reusable carry chain and its working gates", async ({ page }, info) => {
  await page.getByRole("button", { name: "Open Mini ALU", exact: true }).click();
  await expect(page.locator('[data-part="add"]')).toBeVisible({ timeout: 30000 });
  await page.locator('[data-part="add"]').dblclick();
  await expect(page.locator('[data-part="bit-0"]')).toBeVisible();
  await expect(page.locator('[data-part].kind-chip')).toHaveCount(4);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-carry-chain-${info.project.name}.png`) });
  await page.locator('[data-part="bit-0"]').dblclick();
  await expect(page.locator('[data-part="different"].kind-xor')).toBeVisible();
  await expect(page.locator('[data-part="carry-out"].kind-or')).toBeVisible();
});

test("a working lock becomes a component with reuse and sharing actions", async ({ page }, info) => {
  const part = (id: string, kind: string, x: number, y: number, props = {}) => ({ id, kind, x, y, rot: 0, props });
  const wire = (id: string, from: string, to: string, pin: string) => ({ id, from: { part: from, pin: "o" }, to: { part: to, pin } });
  const project = { id: "lock-walkthrough", name: "Your code lock", main: "first_controller", sandbox: true, updatedAt: 0, circuits: { first_controller: { id: "first_controller", name: "Main", notes: [],
    parts: [part("lock_a", "switch", 0, 0), part("lock_b", "switch", 0, 5), part("lock_c", "switch", 0, 10), part("lock_invert", "not", 8, 5), part("lock_gate", "and", 16, 3, { inputs: 3 }), part("lock_output", "led", 27, 5)],
    wires: [wire("a", "lock_a", "lock_gate", "i0"), wire("b", "lock_b", "lock_invert", "i0"), wire("not-b", "lock_invert", "lock_gate", "i1"), wire("c", "lock_c", "lock_gate", "i2"), wire("unlock", "lock_gate", "lock_output", "i")],
  } } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "lock.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  const guide = page.getByRole("region", { name: "Your code lock", exact: true });
  await expect(guide).toBeVisible({ timeout: 30000 });
  await expect(guide.getByRole("button", { name: "Make a component", exact: true })).toBeDisabled();
  for (const id of ["lock_a", "lock_c"]) await page.locator(`[data-part="${id}"] [data-switch-state]`).click();
  await guide.getByRole("button", { name: "Make a component", exact: true }).click();
  await expect(page.locator('[data-part].kind-chip')).toHaveCount(1);
  await expect(guide.getByRole("button", { name: "Place another", exact: true })).toBeVisible();
  await page.mouse.move(10, 50);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-code-lock-${info.project.name}.png`) });
  await guide.getByRole("button", { name: "Open component", exact: true }).click();
  await expect(page.locator('[data-part="lock_gate"]')).toBeVisible();
});
