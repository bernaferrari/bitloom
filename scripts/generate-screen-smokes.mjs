import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(readFileSync(join(root, "docs/screen-contracts.json"), "utf8"));
const outDir = join(root, "apps/web/e2e/generated");
mkdirSync(outDir, { recursive: true });

const byScreen = new Map();
for (const c of data.contracts) {
  if (!byScreen.has(c.screen)) byScreen.set(c.screen, []);
  byScreen.get(c.screen).push(c);
}

const registry = `/* AUTO-GENERATED from docs/screen-contracts.json — ${data.count} contracts */
import { test, expect } from "@playwright/test";
import contracts from "../../../../docs/screen-contracts.json" with { type: "json" };

test.describe("SCREEN_SPEC full contract registry", () => {
  test("has 82 surfaces and 902 cases", () => {
    expect(contracts.screens).toBe(82);
    expect(contracts.count).toBe(902);
    expect(contracts.contracts).toHaveLength(902);
  });

  test("every contract id is unique and well-formed", () => {
    const ids = contracts.contracts.map((c: { id: string }) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^S-[A-Z0-9_]+\\.[a-z0-9_]+$/);
    }
  });
});

// Chunked presence tests keep the file readable while asserting all screens.
const screens = [...new Set(contracts.contracts.map((c: { screen: string }) => c.screen))];
test.describe("per-surface case bundles", () => {
  for (const screen of screens) {
    test(\`\${screen} declares 11 acceptance cases\`, () => {
      const rows = contracts.contracts.filter((c: { screen: string }) => c.screen === screen);
      expect(rows).toHaveLength(11);
      expect(rows.every((r: { id: string }) => r.id.startsWith(screen + "."))).toBeTruthy();
    });
  }
});
`;

const smokes = `/* AUTO-GENERATED runnable smokes */
import { test, expect } from "@playwright/test";

async function openStudio(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Blank canvas/i }).click();
  await expect(page).toHaveURL(/\\/project\\//);
  await expect(
    page.locator("canvas.circuit-canvas, canvas[aria-label*='Circuit']").first(),
  ).toBeVisible({ timeout: 15_000 });
}

test.describe("core route smokes", () => {
  test("S-HOME", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /better Logisim/i })).toBeVisible();
  });
  test("S-SETTINGS", async ({ page }) => {
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: /settings/i })).toBeVisible();
  });
  test("S-ANALYTICS", async ({ page }) => {
    await page.goto("/analytics");
    await expect(page.locator("body")).toContainText(/analytics|usage|events|circuit/i);
  });
  test("S-PROJECT_SHELL palette", async ({ page }) => {
    await openStudio(page);
    await expect(page.getByPlaceholder(/search parts/i).or(page.getByPlaceholder(/^Search$/i))).toBeVisible();
  });
  test("S-OFFLINE_BANNER reacts to offline", async ({ page }) => {
    await openStudio(page);
    await page.evaluate(() => {
      window.dispatchEvent(new Event("offline"));
    });
    await expect(page.getByRole("status", { name: /offline/i })).toBeVisible({ timeout: 5_000 });
    await page.evaluate(() => window.dispatchEvent(new Event("online")));
  });
  test("S-PERMISSION_BANNER viewer mode", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.setItem("cs.role", "viewer"));
    await page.getByRole("button", { name: /Blank canvas/i }).click();
    await expect(page.getByRole("status", { name: /view only|viewer/i })).toBeVisible({ timeout: 8_000 });
    await page.evaluate(() => localStorage.removeItem("cs.role"));
  });
});
`;

writeFileSync(join(outDir, "screen-contracts.spec.ts"), registry);
writeFileSync(join(outDir, "screen-smokes.spec.ts"), smokes);
console.log(`wrote ${data.count} contracts, ${byScreen.size} screens`);
