import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "chromium-1280x800", "Three product target viewports only");
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
});

test("first run is a focused, accessible lesson launch", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const dialog = page.locator("[data-accessible-modal]");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Make the light turn on");
  await expect(page.locator("[data-welcome-start-play]")).toBeFocused();
  await expect(page.locator("[data-welcome-start-play]")).toContainText("Play first light");
  await expect(dialog.locator(".cs-btn--primary")).toHaveCount(1);
  const stablePaint = await dialog.evaluate((element) => {
    const style = getComputedStyle(element);
    return { opacity: style.opacity, visibility: style.visibility };
  });
  expect(stablePaint).toEqual({ opacity: "1", visibility: "visible" });

  const accessibility = await new AxeBuilder({ page }).include("[data-accessible-modal]").analyze();
  expect(
    accessibility.violations
      .filter(({ impact }) => impact === "critical" || impact === "serious")
      .map(({ id, impact }) => `${id} (${impact})`),
  ).toEqual([]);

  await expect(page).toHaveScreenshot("home-welcome.png", {
    animations: "disabled",
    fullPage: true,
  });
});

test("empty and recent project launchers use the viewport deliberately", async ({ page }) => {
  await page.locator("[data-welcome-browse]").click();
  const home = page.locator("[data-home-page]");
  await expect(home).toBeVisible();

  const layout = await page
    .locator("[data-home-destination-panel='projects']")
    .evaluate((panel) => {
      const viewportHeight = window.innerHeight;
      const bounds = panel.getBoundingClientRect();
      const visibleTargets = [...panel.querySelectorAll<HTMLElement>("button,a[href]")].filter(
        (target) => {
          const style = getComputedStyle(target);
          const rect = target.getBoundingClientRect();
          return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0;
        },
      );
      return {
        bottomCoverage: Math.min(bounds.bottom, viewportHeight) / viewportHeight,
        coarse: matchMedia("(pointer: coarse)").matches,
        smallTargets: visibleTargets
          .filter((target) => {
            const rect = target.getBoundingClientRect();
            return rect.width < 44 || rect.height < 44;
          })
          .map(
            (target) => target.getAttribute("data-home-new-project") ?? target.textContent?.trim(),
          ),
      };
    });
  expect(layout.bottomCoverage).toBeGreaterThanOrEqual(0.82);
  if (layout.coarse) expect(layout.smallTargets).toEqual([]);

  const accessibility = await new AxeBuilder({ page }).include(".cs-home").analyze();
  expect(
    accessibility.violations
      .filter(({ impact }) => impact === "critical" || impact === "serious")
      .map(({ id, impact }) => `${id} (${impact})`),
  ).toEqual([]);

  await expect(page).toHaveScreenshot("home-projects-empty.png", {
    animations: "disabled",
    fullPage: true,
  });

  await page.locator("[data-home-new-project]").click();
  await expect(page).toHaveURL(/\/project\//);
  await page.goto("/");
  await expect(page.locator("[data-home-continue-project]")).toBeVisible();
  await expect(page).toHaveScreenshot("home-projects-recent.png", {
    animations: "disabled",
    fullPage: true,
  });
});

test("theme switch preserves shell geometry", async ({ page }) => {
  await page.locator("[data-welcome-browse]").click();
  const shell = page.locator("[data-home-page]");
  const before = await shell.boundingBox();
  const darkFoundation = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const button = document.querySelector<HTMLElement>(".cs-btn");
    const buttonStyle = button ? getComputedStyle(button) : null;
    return {
      background: root.getPropertyValue("--background").trim(),
      colorScheme: root.colorScheme,
      control: root.getPropertyValue("--control-desktop").trim(),
      elevation: root.getPropertyValue("--elevation-1").trim(),
      panelRadius: root.getPropertyValue("--radius-panel").trim(),
      buttonMinHeight: buttonStyle ? Number.parseFloat(buttonStyle.minHeight) : 0,
      buttonRadius: buttonStyle ? Number.parseFloat(buttonStyle.borderRadius) : 0,
    };
  });
  expect(darkFoundation.background).not.toBe("");
  expect(darkFoundation.colorScheme).toBe("dark");
  expect(darkFoundation.control).not.toBe("");
  expect(darkFoundation.elevation).not.toBe("");
  expect(darkFoundation.panelRadius).not.toBe("");
  expect(darkFoundation.buttonMinHeight).toBeGreaterThanOrEqual(36);
  expect(darkFoundation.buttonRadius).toBeGreaterThan(0);

  await page.locator("[data-theme-toggle]").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const after = await shell.boundingBox();
  const lightFoundation = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    return {
      background: root.getPropertyValue("--background").trim(),
      colorScheme: root.colorScheme,
    };
  });
  expect(lightFoundation.colorScheme).toBe("light");
  expect(lightFoundation.background).not.toBe(darkFoundation.background);
  expect(before).not.toBeNull();
  expect(after).not.toBeNull();
  expect(after?.width).toBe(before?.width);
  expect(after?.height).toBe(before?.height);
  await expect(page).toHaveScreenshot("home-projects-light.png", {
    animations: "disabled",
    fullPage: true,
  });
});
