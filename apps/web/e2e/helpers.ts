import { expect, type Locator, type Page } from "@playwright/test";

export async function openBlankProject(page: Page, options: { reducedMotion?: boolean } = {}) {
  await page.goto("/");
  await page.evaluate(({ reducedMotion }) => {
    localStorage.clear();
    sessionStorage.clear();
    if (reducedMotion) localStorage.setItem("circuit-studio.reduceMotion", "1");
  }, options);
  await page.reload();

  await dismissWelcome(page);
  await page.locator("[data-home-blank]").click();

  const studio = page.locator("[data-component-count]");
  const canvas = page.locator("canvas.circuit-canvas");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(canvas).toBeVisible();
  const keyboardTipDismiss = page.locator("[data-keyboard-tip-dismiss]");
  if (await keyboardTipDismiss.isVisible()) await keyboardTipDismiss.click();
  return { studio, canvas };
}

export async function dismissWelcome(page: Page) {
  const welcome = page.locator("[data-first-run]");
  await page.locator("[data-first-run], [data-home-blank]").first().waitFor({ state: "visible" });
  if (await welcome.isVisible()) {
    await page.locator("[data-welcome-browse]").click();
    await expect(welcome).toBeHidden();
  }
}

export async function placePart(page: Page, canvas: Locator, typeId: string, x: number, y: number) {
  const studio = page.locator("[data-component-count]");
  const before = Number(await studio.getAttribute("data-component-count"));
  await page.locator(`[data-place-id="${typeId}"]`).click();
  await canvas.click({ position: { x, y } });
  await expect(studio).toHaveAttribute("data-component-count", String(before + 1));
  await expect(studio).toHaveAttribute("data-place-ready", "true");
}

export async function placePartAtWorld(page: Page, typeId: string, x: number, y: number) {
  const studio = page.locator("[data-component-count]");
  const before = Number(await studio.getAttribute("data-component-count"));
  await page.evaluate(
    ({ typeId, x, y }) => {
      window.dispatchEvent(
        new CustomEvent("circuit-studio:place-component", {
          detail: { typeId, position: { x, y } },
        }),
      );
    },
    { typeId, x, y },
  );
  await expect(studio).toHaveAttribute("data-component-count", String(before + 1));
  await expect
    .poll(async () => {
      const observed = JSON.parse(
        (await studio.getAttribute("data-observed-values")) ?? "[]",
      ) as Array<{ typeId?: string }>;
      return observed.some((component) => component.typeId === typeId);
    })
    .toBe(true);
}

export async function connectPins(
  page: Page,
  from: { componentIndex: number; pinId: string },
  to: { componentIndex: number; pinId: string },
) {
  const studio = page.locator("[data-wire-count]");
  const before = Number(await studio.getAttribute("data-wire-count"));
  await page.evaluate(
    ({ from, to }) => {
      window.dispatchEvent(
        new CustomEvent("circuit-studio:connect-pins", { detail: { from, to } }),
      );
    },
    { from, to },
  );
  await expect(studio).toHaveAttribute("data-wire-count", String(before + 1));
}

export async function primaryShortcut(page: Page, key: string) {
  const modifier = await page.evaluate(() =>
    /Mac|iPhone|iPad/.test(navigator.platform) ? "Meta" : "Control",
  );
  await page.keyboard.press(`${modifier}+${key}`);
}
