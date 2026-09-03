import { expect, test } from "@playwright/test";
import { openBlankProject, startPlayProject } from "./helpers";

test("boots each lazy route without preloading the Studio editor on Home", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "route loading is viewport independent");

  await page.goto("/");
  await expect(page.locator("[data-home-page]")).toBeVisible();
  const homeResources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map(({ name }) => name),
  );
  expect(homeResources.some((name) => /ProjectPage-[^/]+\.js/.test(name))).toBe(false);
  expect(homeResources.some((name) => /QuizPage-[^/]+\.js/.test(name))).toBe(false);
  expect(homeResources.some((name) => /AssessmentPanel-[^/]+\.js/.test(name))).toBe(false);

  await page.goto("/quiz");
  await expect(page.locator("[data-quiz-page]")).toBeVisible();
  const quizResources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map(({ name }) => name),
  );
  expect(quizResources.some((name) => /QuizPage-[^/]+\.js/.test(name))).toBe(true);
  expect(quizResources.some((name) => /AssessmentPanel-[^/]+\.js/.test(name))).toBe(true);

  await page.goto("/analytics");
  await expect(page.locator("[data-analytics-page]")).toBeVisible();

  await page.goto("/");
  await startPlayProject(page);
  await expect
    .poll(async () =>
      Number(
        (await page.locator("[data-component-count]").getAttribute("data-component-count")) ?? 0,
      ),
    )
    .toBeGreaterThan(0);
  // First-hour Play owns the initial guidance in its campaign chrome. The
  // post-boss coach is reserved for completed mission handoffs.
  await expect(page.locator("[data-play-campaign]")).toBeVisible();
  await expect(page.locator("[data-play-campaign-progress]")).toHaveText(/First hour/);
  const studioResources = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .filter(
        (entry): entry is PerformanceResourceTiming => entry instanceof PerformanceResourceTiming,
      )
      .map(({ name, startTime, responseEnd }) => ({ name, startTime, responseEnd })),
  );
  const projectPage = studioResources.find(({ name }) => /ProjectPage-[^/]+\.js/.test(name));
  const coreEditor = studioResources.find(({ name }) => /CircuitStudioApp-[^/]+\.js/.test(name));
  const starterSeeds = studioResources.find(({ name }) => /starterSeeds-[^/]+\.js/.test(name));
  expect(projectPage).toBeDefined();
  expect(coreEditor).toBeDefined();
  expect(starterSeeds).toBeDefined();
  expect(
    starterSeeds!.startTime,
    "a requested starter seed must begin loading alongside the editor, not after its core chunk",
  ).toBeLessThan(coreEditor!.responseEnd);
  expect(studioResources.some(({ name }) => /LabCoachDock-[^/]+\.js/.test(name))).toBe(false);
  expect(studioResources.some(({ name }) => /StudioRecoveryPostBoss-[^/]+\.js/.test(name))).toBe(
    false,
  );

  // Play intentionally hides collaboration controls. Verify the shared
  // design rail's deferred chunk on the Studio presentation of a blank desk.
  await openBlankProject(page);
  await page.locator("[data-open-share]").click();
  await expect(page.locator("[data-share-card]")).toBeVisible();
  const designRailResources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map(({ name }) => name),
  );
  expect(designRailResources.some((name) => /StudioDesignRailSection-[^/]+\.js/.test(name))).toBe(
    true,
  );
});

test("keeps seed and coach catalogs off an unseeded blank workspace", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "route loading is viewport independent");

  await openBlankProject(page);
  const resources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map(({ name }) => name),
  );

  expect(resources.some((name) => /CircuitStudioApp-[^/]+\.js/.test(name))).toBe(true);
  expect(resources.some((name) => /starterSeeds-[^/]+\.js/.test(name))).toBe(false);
  expect(resources.some((name) => /LabCoachDock-[^/]+\.js/.test(name))).toBe(false);
  expect(resources.some((name) => /StudioRecoveryPostBoss-[^/]+\.js/.test(name))).toBe(false);
  expect(resources.some((name) => /StudioDesignRailSection-[^/]+\.js/.test(name))).toBe(false);
});
