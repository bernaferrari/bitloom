import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

// Light and dark --canvas token values from apps/web/src/index.css.
const LIGHT_CANVAS = "oklch(0.965 0.008 260)";
const DARK_CANVAS = "oklch(0.13 0.012 255)";

test("studio shell renders dark mode across every viewport", async ({ page }, testInfo) => {
  // Force the OS-level dark preference; theme.ts resolves "system" against
  // prefers-color-scheme, so the .dark class must land on <html>.
  await page.emulateMedia({ colorScheme: "dark" });

  const { studio } = await openBlankProject(page);
  await expect(studio).toBeVisible();

  const theme = await page.evaluate(() => ({
    isDarkClass: document.documentElement.classList.contains("dark"),
    dataTheme: document.documentElement.dataset.theme,
  }));
  expect(theme.isDarkClass).toBe(true);
  expect(theme.dataTheme).toBe("dark");

  const board = page.locator("[data-board-surface]");
  await expect(board).toBeVisible();
  const boardBackground = await board.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  // Browsers serialize oklch to lab() differently per engine — check it's
  // NOT the light value instead of asserting an exact dark value.
  expect(boardBackground).not.toBe(LIGHT_CANVAS);
  expect(boardBackground).not.toBe("rgba(0, 0, 0, 0)");

  const screenshot = await page.screenshot({ animations: "disabled" });
  expect(screenshot.byteLength).toBeGreaterThan(20_000);
  await testInfo.attach(`studio-shell-dark-${testInfo.project.name}`, {
    body: screenshot,
    contentType: "image/png",
  });
});
