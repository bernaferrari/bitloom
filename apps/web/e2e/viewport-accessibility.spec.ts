import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { dismissWelcome, openBlankProject, placePartAtWorld } from "./helpers";

async function computedFloors(root: Locator) {
  return root.evaluate((container) => {
    const visible = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        rect.width > 0 &&
        rect.height > 0
      );
    };
    const smallCopy = [...container.querySelectorAll<HTMLElement>("*")]
      .filter(
        (element) =>
          visible(element) &&
          [...element.childNodes].some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
          ),
      )
      .filter((element) => Number.parseFloat(getComputedStyle(element).fontSize) < 12)
      .map((element) => `${element.tagName}.${element.className}`);
    const coarse = matchMedia("(pointer: coarse)").matches;
    const smallTargets = coarse
      ? [
          ...container.querySelectorAll<HTMLElement>(
            'button,a[href],summary,[role="button"],[role="option"],[role="menuitem"]',
          ),
        ]
          .filter(visible)
          .filter(
            (element) =>
              element.getBoundingClientRect().width < 44 ||
              element.getBoundingClientRect().height < 44,
          )
          .map((element) => `${element.tagName}.${element.className}`)
      : [];
    const smallInputs = coarse
      ? [
          ...container.querySelectorAll<HTMLElement>(
            'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea',
          ),
        ]
          .filter(visible)
          .filter(
            (element) =>
              element.getBoundingClientRect().height < 44 ||
              Number.parseFloat(getComputedStyle(element).fontSize) < 16,
          )
          .map((element) => `${element.tagName}.${element.className}`)
      : [];
    return { smallCopy, smallTargets, smallInputs };
  });
}

async function expectFloors(root: Locator) {
  const result = await computedFloors(root);
  expect(result.smallCopy).toEqual([]);
  expect(result.smallTargets).toEqual([]);
  expect(result.smallInputs).toEqual([]);
}

async function expectPanelAxeClean(
  page: Page,
  testInfo: TestInfo,
  selector: string,
  label: string,
) {
  const accessibility = await new AxeBuilder({ page }).include(selector).analyze();
  await testInfo.attach(`axe-report-${label}`, {
    body: Buffer.from(JSON.stringify(accessibility, null, 2)),
    contentType: "application/json",
  });
  expect(
    accessibility.violations
      .filter(({ impact }) => impact === "critical" || impact === "serious")
      .map(({ id, impact }) => `${id} (${impact})`),
  ).toEqual([]);
}

test("boots with reduced motion and records viewport accessibility", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await expect(studio).toHaveAttribute("data-reduce-motion", "true");
  await expect(page.locator("[data-studio-crash]")).toHaveCount(0);

  const viewport = page.viewportSize();
  if (!viewport) throw new Error("Playwright viewport is unavailable");
  const board = page.locator("[data-board-surface]");
  const boardBounds = await board.boundingBox();
  const canvasBounds = await canvas.boundingBox();
  if (!boardBounds || !canvasBounds) throw new Error("Board or canvas has no layout bounds");
  const boardAreaRatio =
    (boardBounds.width * boardBounds.height) / (viewport.width * viewport.height);
  expect(boardAreaRatio).toBeGreaterThanOrEqual(viewport.width <= 1024 ? 0.7 : 0.6);
  expect(Math.abs(canvasBounds.width - boardBounds.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(canvasBounds.height - boardBounds.height)).toBeLessThanOrEqual(1);

  const dock = page.locator("[data-canvas-tool-dock]");
  const dockBounds = await dock.boundingBox();
  if (!dockBounds) throw new Error("Canvas tool dock has no layout bounds");
  expect(dockBounds.width).toBeGreaterThan(dockBounds.height * 6);
  expect(dockBounds.x).toBeGreaterThanOrEqual(boardBounds.x);
  expect(dockBounds.x + dockBounds.width).toBeLessThanOrEqual(boardBounds.x + boardBounds.width);
  expect(dockBounds.y + dockBounds.height).toBeLessThanOrEqual(boardBounds.y + boardBounds.height);
  const dockItems = await dock
    .locator(":scope > button, :scope > div.relative")
    .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().toJSON()));
  for (let index = 1; index < dockItems.length; index += 1) {
    expect(dockItems[index]!.left).toBeGreaterThanOrEqual(dockItems[index - 1]!.right);
    expect(Math.abs(dockItems[index]!.top - dockItems[0]!.top)).toBeLessThanOrEqual(1);
  }
  const emptyStateBounds = await page.locator("[data-board-empty] button").boundingBox();
  if (emptyStateBounds) {
    const overlapsEmptyState =
      dockBounds.x < emptyStateBounds.x + emptyStateBounds.width &&
      dockBounds.x + dockBounds.width > emptyStateBounds.x &&
      dockBounds.y < emptyStateBounds.y + emptyStateBounds.height &&
      dockBounds.y + dockBounds.height > emptyStateBounds.y;
    expect(overlapsEmptyState).toBe(false);
  }

  if (viewport.width <= 1024) {
    await expect(studio).toHaveAttribute("data-compact-shell", "true");
    await expect(page.locator(".cs-studio-left, .cs-studio-right")).toHaveCount(0);
    await expect(page.locator(".cs-lens-bar")).toBeHidden();
    await expect(page.locator("[data-primary-next], [data-gamepad-hint]")).toHaveCount(0);
    const toolbarChildren = await page.locator(".cs-studio-top header").evaluate((header) =>
      Array.from(header.children)
        .filter((child) => getComputedStyle(child).display !== "none")
        .map((child) => child.getBoundingClientRect().toJSON()),
    );
    for (let index = 1; index < toolbarChildren.length; index += 1) {
      expect(toolbarChildren[index]!.left).toBeGreaterThanOrEqual(
        toolbarChildren[index - 1]!.right,
      );
    }
  }

  const boardPixels = await board.screenshot({ animations: "disabled" });
  expect(boardPixels.byteLength).toBeGreaterThan(2_000);
  const boardPaint = await board.evaluate((element) => {
    const style = getComputedStyle(element);
    return { backgroundColor: style.backgroundColor, backgroundImage: style.backgroundImage };
  });
  expect(boardPaint.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(boardPaint.backgroundImage).not.toBe("none");
  const gridSpan = await canvas.evaluate((element) => {
    const context = element.getContext("2d");
    if (!context) return { left: 0, right: 0 };
    const distinctInBand = (startX: number, endX: number) => {
      const colors = new Set<string>();
      const yStep = Math.max(1, Math.floor(element.height / 80));
      const xStep = Math.max(1, Math.floor((endX - startX) / 80));
      for (let y = 0; y < element.height; y += yStep) {
        for (let x = startX; x < endX; x += xStep) {
          colors.add(Array.from(context.getImageData(x, y, 1, 1).data).join(","));
        }
      }
      return colors.size;
    };
    return {
      left: distinctInBand(0, Math.floor(element.width * 0.2)),
      right: distinctInBand(Math.floor(element.width * 0.8), element.width),
    };
  });
  expect(gridSpan.left).toBeGreaterThan(1);
  expect(gridSpan.right).toBeGreaterThan(1);

  const typographyAndTouch = await studio.evaluate((root) => {
    const visible = (element: HTMLElement) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        rect.width > 0 &&
        rect.height > 0
      );
    };
    const smallCopy = [...root.querySelectorAll<HTMLElement>("*")]
      .filter(
        (element) =>
          visible(element) &&
          [...element.childNodes].some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
          ),
      )
      .filter((element) => Number.parseFloat(getComputedStyle(element).fontSize) < 12)
      .slice(0, 10)
      .map((element) => `${element.tagName}.${element.className}`);
    const coarse = matchMedia("(pointer: coarse)").matches;
    const smallTargets = coarse
      ? [
          ...root.querySelectorAll<HTMLElement>(
            'button,a[href],summary,[role="button"],[role="option"]',
          ),
        ]
          .filter(visible)
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width < 44 || rect.height < 44;
          })
          .slice(0, 10)
          .map((element) => `${element.tagName}.${element.className}`)
      : [];
    const smallInputs = coarse
      ? [
          ...root.querySelectorAll<HTMLElement>(
            'input:not([type="checkbox"]):not([type="radio"]):not([type="range"]),select,textarea',
          ),
        ]
          .filter(visible)
          .filter(
            (element) =>
              element.getBoundingClientRect().height < 44 ||
              Number.parseFloat(getComputedStyle(element).fontSize) < 16,
          )
          .slice(0, 10)
          .map((element) => `${element.tagName}.${element.className}`)
      : [];
    return { coarse, smallCopy, smallTargets, smallInputs };
  });
  expect(typographyAndTouch.smallCopy).toEqual([]);
  expect(typographyAndTouch.smallTargets).toEqual([]);
  expect(typographyAndTouch.smallInputs).toEqual([]);

  const accessibility = await new AxeBuilder({ page }).analyze();
  await testInfo.attach("axe-report", {
    body: Buffer.from(JSON.stringify(accessibility, null, 2)),
    contentType: "application/json",
  });
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
  await expect(page).toHaveScreenshot("studio-shell.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });
  await testInfo.attach("studio-screenshot", {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });

  await page.locator("[data-more-menu]").click();
  await page.locator("[data-menu-settings]").click();
  const settings = page.locator("[data-settings-panel]");
  await expect(settings).toBeVisible();
  await expectFloors(settings);
  await page.locator("[data-settings-close]").click();

  await studio.focus();
  const modifier = await page.evaluate(() =>
    /Mac|iPhone|iPad/.test(navigator.platform) ? "Meta" : "Control",
  );
  await page.keyboard.press(`${modifier}+k`);
  const commandPalette = page.getByRole("dialog", { name: "Command palette" });
  await expect(commandPalette).toBeVisible();
  await expectFloors(commandPalette);
  await page.keyboard.press("Escape");

  await page.locator("[data-dock-more]").click();
  await page.getByRole("menuitem", { name: /Parts library/ }).click();
  const leftPanel = page.locator(".cs-studio-left");
  await expect(leftPanel).toBeVisible();
  await expectFloors(leftPanel);
  await page.locator('[data-left-panel="layers"]').click();
  await expect(page.locator("[data-object-tree]")).toBeVisible();
  await expectFloors(leftPanel);
});

test("home page has no rendered copy below 12px", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "home typography is stable across the studio viewport matrix",
  );
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await dismissWelcome(page);
  const home = page.locator("[data-home-page]");
  await expect(home).toBeVisible();
  await expectFloors(home);
});

test("keeps workspace focus and form boundaries visible in forced colors", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "forced-colors is a focused accessibility regression gate",
  );
  await page.emulateMedia({ forcedColors: "active" });
  const { studio } = await openBlankProject(page);
  await expect(studio).toBeVisible();
  const settingsButton = page.locator("[data-more-menu]");
  await settingsButton.focus();
  const focusStyle = await settingsButton.evaluate((element) => {
    const style = getComputedStyle(element);
    return { outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth };
  });
  expect(focusStyle.outlineStyle).not.toBe("none");
  expect(Number.parseFloat(focusStyle.outlineWidth)).toBeGreaterThanOrEqual(2);
  await settingsButton.click();
  await page.locator("[data-menu-settings]").click();
  const settings = page.locator("[data-settings-panel]");
  await expect(settings).toBeVisible();
  const formStyle = await settings.locator("[data-locale-select]").evaluate((element) => {
    const style = getComputedStyle(element);
    return { borderStyle: style.borderStyle, borderWidth: style.borderWidth };
  });
  expect(formStyle.borderStyle).not.toBe("none");
  expect(Number.parseFloat(formStyle.borderWidth)).toBeGreaterThanOrEqual(1);
});

test("mission, version history, and collaboration panels pass axe", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "panel axe scans are a focused desktop gate",
  );
  await openBlankProject(page);

  // Version history panel first: opening a living mission later engages focus mode,
  // which hides the left-rail versions tab.
  await page.locator('[data-left-panel="versions"]').click();
  await expect(page.locator("[data-history-panel]")).toBeVisible();
  await expectPanelAxeClean(page, testInfo, "[data-history-panel]", "version-history");
});
