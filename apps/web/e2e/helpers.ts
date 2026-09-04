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
  await page.locator("[data-home-blank], [data-home-new-project]").first().click();

  const studio = page.locator("[data-component-count]");
  const canvas = page.locator("canvas.circuit-canvas");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(canvas).toBeVisible();
  const keyboardTipDismiss = page.locator("[data-keyboard-tip-dismiss]");
  if (await keyboardTipDismiss.isVisible()) await keyboardTipDismiss.click();
  return { studio, canvas };
}

/**
 * Exercise the first-run path users actually see before they reach the editor.
 * Keep this separate from openBlankProject: most editor mechanics need an
 * empty board, while the critical smoke must confirm that the welcome action
 * mounts the real starter project without falling into an error boundary.
 */
export async function startPlayProject(
  page: Page,
  options: { reducedMotion?: boolean; focusMode?: "off" } = {},
) {
  await page.goto("/");
  await page.evaluate(({ reducedMotion, focusMode }) => {
    localStorage.clear();
    sessionStorage.clear();
    if (reducedMotion) localStorage.setItem("circuit-studio.reduceMotion", "1");
    if (focusMode === "off") localStorage.setItem("circuit-foundry.focusMode.v1", "off");
  }, options);
  await page.reload();

  const welcome = page.locator("[data-first-run]");
  await expect(welcome).toBeVisible();
  await page.locator("[data-welcome-start-play]").click();

  const studio = page.locator("[data-component-count]");
  const canvas = page.locator("canvas.circuit-canvas");
  await expect(studio).toBeVisible();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(canvas).toBeVisible();
  const keyboardTipDismiss = page.locator("[data-keyboard-tip-dismiss]");
  if (await keyboardTipDismiss.isVisible()) await keyboardTipDismiss.click();
  return { studio, canvas };
}

/**
 * Capture browser-level failures before the app boots. This catches errors
 * that an in-app error boundary would otherwise hide from a mounted smoke.
 */
export async function captureBrowserErrors(page: Page) {
  const errors: string[] = [];
  await page.addInitScript(() => {
    const target = window as typeof window & {
      __circuitStudioE2eUnhandledRejections?: string[];
    };
    target.__circuitStudioE2eUnhandledRejections = [];
    window.addEventListener("unhandledrejection", (event) => {
      target.__circuitStudioE2eUnhandledRejections?.push(String(event.reason));
    });
  });
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });

  return async () => {
    const unhandled = await page.evaluate(() => {
      return (
        (
          window as typeof window & {
            __circuitStudioE2eUnhandledRejections?: string[];
          }
        ).__circuitStudioE2eUnhandledRejections ?? []
      ).slice();
    });
    expect([...errors, ...unhandled], "browser errors during critical workflow").toEqual([]);
  };
}

export async function dismissWelcome(page: Page) {
  const welcome = page.locator("[data-first-run]");
  await page
    .locator("[data-first-run], [data-home-blank], [data-home-new-project]")
    .first()
    .waitFor({ state: "visible" });
  if (await welcome.isVisible()) {
    await page.locator("[data-welcome-browse]").click();
    await expect(welcome).toBeHidden();
  }
}

export async function placePart(page: Page, canvas: Locator, typeId: string, x: number, y: number) {
  const studio = page.locator("[data-component-count]");
  const before = Number(await studio.getAttribute("data-component-count"));
  const placeTile = page.locator(`[data-place-id="${typeId}"]`);
  const search = page.locator("[data-palette-search]");
  if (!(await search.isVisible())) {
    await page.locator("[data-dock-open-parts]").click();
    await expect(search).toBeVisible();
  }
  if (!(await placeTile.isVisible())) {
    await search.fill(typeId.replace(/^C-/, ""));
    await expect(placeTile).toBeVisible();
  }
  await placeTile.click();
  await canvas.click({ position: { x, y } });
  await expect(studio).toHaveAttribute("data-component-count", String(before + 1));
  await expect(studio).toHaveAttribute("data-place-ready", "true");
  if (await search.isVisible()) await search.fill("");
}

export async function placePartAtWorld(page: Page, typeId: string, x: number, y: number): Promise<string> {
  const studio = page.locator("[data-component-count]");
  const before = Number(await studio.getAttribute("data-component-count"));
  const beforeObserved = JSON.parse(
    (await studio.getAttribute("data-observed-values")) ?? "[]",
  ) as Array<{ id?: string; typeId?: string }>;
  const beforeIds = new Set(beforeObserved.map((component) => component.id).filter(Boolean));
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
  const expectedCount = before + 1;
  await expect(studio).toHaveAttribute("data-component-count", String(expectedCount));
  await expect
    .poll(async () => {
      const observed = JSON.parse(
        (await studio.getAttribute("data-observed-values")) ?? "[]",
      ) as Array<{ typeId?: string }>;
      // The count attribute and observed snapshot are published by separate
      // reactive updates. Wait for the post-placement snapshot, not merely an
      // older component of the same type already present on the board.
      return observed.length;
    })
    .toBe(expectedCount);
  await expect
    .poll(async () => {
      const observed = JSON.parse(
        (await studio.getAttribute("data-observed-values")) ?? "[]",
      ) as Array<{ id?: string; typeId?: string }>;
      const added = observed.filter((component) => component.id && !beforeIds.has(component.id));
      return added.length === 1 && added[0]?.typeId === typeId ? added[0].id : null;
    })
    .not.toBeNull();
  const observed = JSON.parse(
    (await studio.getAttribute("data-observed-values")) ?? "[]",
  ) as Array<{ id?: string; typeId?: string }>;
  const added = observed.filter((component) => component.id && !beforeIds.has(component.id));
  return added[0]!.id!;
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
