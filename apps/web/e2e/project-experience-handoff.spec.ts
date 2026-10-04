import { expect, test } from "@playwright/test";
import { placePartAtWorld } from "./helpers";

test("one saved project moves between Studio and Play without conversion", async ({ page }) => {
  test.skip(
    test.info().project.name !== "chromium-1440x900",
    "The canonical-artifact handoff is covered once on the desktop target",
  );

  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await page.locator("[data-welcome-browse]").click();
  await page.locator('[data-experience="studio"] [data-home-new-project]').click();
  await expect(page).toHaveURL(/\/project\/[^/]+$/);

  const projectId = new URL(page.url()).pathname.split("/").at(-1);
  if (!projectId) throw new Error("Studio did not create a project id");
  const studio = page.locator("[data-component-count]");
  await expect(page.locator("[data-experience-chrome]")).toContainText("Studio");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");

  await placePartAtWorld(page, "C-NOT", 640, 320);
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  const componentIds = await studio.getAttribute("data-component-ids");
  expect(componentIds).toBeTruthy();

  await page.goto("/");
  await page.locator('[data-home-open-project-as="play"]').click();
  await expect(page).toHaveURL(new RegExp(`/project/${projectId}$`));
  await expect(page.locator("[data-experience-chrome]")).toContainText("Play");
  await expect(studio).toHaveAttribute("data-component-ids", componentIds!);
  await expect(page.locator("[data-play-campaign-progress]")).toHaveCount(0);

  await page.goto("/");
  await page.locator('[data-home-open-project-as="studio"]').click();
  await expect(page).toHaveURL(new RegExp(`/project/${projectId}$`));
  await expect(page.locator("[data-experience-chrome]")).toContainText("Studio");
  await expect(studio).toHaveAttribute("data-component-ids", componentIds!);
});

test("moving an active Play project into Studio removes campaign coaching", async ({ page }) => {
  test.skip(
    test.info().project.name !== "chromium-1440x900",
    "The active-mission handoff is covered once on the desktop target",
  );

  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await page.locator("[data-welcome-start-play]").click();
  await expect(page).toHaveURL(/\/project\/[^/]+$/);
  const projectId = new URL(page.url()).pathname.split("/").at(-1);
  if (!projectId) throw new Error("Play did not create a project id");
  await expect(page.locator("[data-play-campaign-progress]")).toBeVisible();
  await expect(page.locator("[data-primary-next]")).toBeVisible();

  await page.goto("/");
  await page.locator('[data-home-open-project-as="studio"]').click();
  await expect(page).toHaveURL(new RegExp(`/project/${projectId}$`));
  await expect(page.locator("[data-experience-chrome]")).toContainText("Studio");
  await expect(page.locator("html")).not.toHaveAttribute("data-session-mid", /.+/);
  await expect(page.locator("[data-play-campaign-progress]")).toHaveCount(0);
});
