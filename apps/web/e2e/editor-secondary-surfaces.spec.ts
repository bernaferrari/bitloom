import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { startPlayProject } from "./helpers";

test.use({ baseURL: process.env.EDITOR_SECONDARY_BASE_URL ?? "http://127.0.0.1:4173" });

async function expectContained(page: Page, surface: Locator) {
  const viewport = page.viewportSize();
  const bounds = await surface.boundingBox();
  if (!viewport || !bounds) throw new Error("Secondary surface has no layout bounds");
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    viewport.width,
  );
}

async function expectSeriousAxeClean(page: Page, testInfo: TestInfo, selector: string) {
  const result = await new AxeBuilder({ page }).include(selector).analyze();
  await testInfo.attach(`axe-${selector.replaceAll(/\W/g, "-")}`, {
    body: Buffer.from(JSON.stringify(result, null, 2)),
    contentType: "application/json",
  });
  expect(
    result.violations
      .filter(({ impact }) => impact === "critical" || impact === "serious")
      .flatMap(({ id, nodes }) =>
        nodes.map(({ target, failureSummary }) => `${id}: ${target.join(" ")} · ${failureSummary}`),
      ),
  ).toEqual([]);
}

async function openInspector(page: Page) {
  const inspectorButton = page.locator("[data-dock-open-inspector]");
  if (await inspectorButton.isVisible()) {
    await inspectorButton.click();
  } else {
    await page.locator("[data-dock-more]").click();
    await page.getByRole("menuitem", { name: "Inspector", exact: true }).click();
  }
  await expect(page.locator("[data-studio-right-panel]")).toBeVisible();
}

test("editor secondary surfaces keep the next action visible and advanced controls on demand", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startPlayProject(page, { reducedMotion: true, focusMode: "off" });

  await page.locator("[data-more-menu]").click();
  await page.locator("[data-menu-settings]").click();
  const settings = page.locator("[data-settings-panel]");
  await expect(settings).toBeVisible();
  await expectContained(page, settings.locator(".cs-settings-card"));
  await expect(settings.locator(".cs-settings-primary")).toBeVisible();
  await expect(settings.locator(".cs-settings-group")).toHaveCount(7);
  await expect(settings.locator(".cs-settings-group[open]")).toHaveCount(0);
  await expect(settings.locator("[data-settings-support][open]")).toHaveCount(0);
  const summaryHeights = await settings
    .locator(":is(.cs-settings-group, [data-settings-support]) > summary")
    .evaluateAll((summaries) => summaries.map((summary) => summary.getBoundingClientRect().height));
  expect(summaryHeights.every((height) => height >= 44)).toBe(true);
  await expectSeriousAxeClean(page, testInfo, "[data-settings-panel]");
  await expect(page).toHaveScreenshot("editor-settings.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });
  await page.locator("[data-settings-close]").click();

  await openInspector(page);
  await page.getByRole("tab", { name: "Quest", exact: true }).click();
  const mission = page.locator("[data-mission-panel]");
  const missionContext = page.locator(".cs-mission-context");
  await expect(mission).toBeVisible();
  await expect(missionContext).toBeVisible();
  await expect(missionContext).not.toHaveAttribute("open", "");
  expect(
    await page.locator(".cs-mission-primary").evaluate((primary) => {
      const context = primary.parentElement?.querySelector(".cs-mission-context");
      return (
        !!context && !!(primary.compareDocumentPosition(context) & Node.DOCUMENT_POSITION_FOLLOWING)
      );
    }),
  ).toBe(true);
  await expectContained(page, page.locator("[data-studio-right-panel]"));
  await expectSeriousAxeClean(page, testInfo, "[data-studio-right-panel]");
  await page.locator("[data-studio-right-panel]").evaluate((panel) => panel.scrollTo(0, 0));
  await expect(page).toHaveScreenshot("editor-mission.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });

  await page.goto("/");
  await page.locator('[data-home-open-project-as="studio"]').click();
  await expect(page.locator("[data-experience-chrome]")).toContainText("Studio");
  await openInspector(page);
  await page.getByRole("tab", { name: "Share", exact: true }).click();
  const share = page.locator("[data-share-card]");
  await expect(share).toBeVisible();
  await expect(share.locator("[data-share-copy-card]")).toBeVisible();
  await expect(share.locator("[data-share-copy-remix]")).toBeVisible();
  await expect(share.locator("[data-share-tip][open]")).toHaveCount(0);
  await expect(share.locator("[data-share-collaboration][open]")).toHaveCount(0);
  await expect(share.locator("[data-share-advanced][open]")).toHaveCount(0);
  await expectContained(page, page.locator("[data-studio-right-panel]"));
  await expectSeriousAxeClean(page, testInfo, "[data-studio-right-panel]");
  await page.locator("[data-studio-right-panel]").evaluate((panel) => panel.scrollTo(0, 0));
  await expect(page).toHaveScreenshot("editor-share.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });
});
