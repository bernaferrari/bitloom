import { expect, test } from "@playwright/test";
import { connectPins, placePartAtWorld } from "./helpers";

const assignmentUrl = "/quiz?mode=practice&experience=classroom&assignment=intro-inverter-v1";

test("Classroom repairs, tests, invalidates, and submits one saved project", async ({ page }) => {
  test.skip(
    test.info().project.name !== "chromium-1440x900",
    "Critical Classroom proof uses the desktop target",
  );
  test.setTimeout(45_000);

  await page.goto(assignmentUrl);
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();

  await expect(page.locator("[data-classroom-empty]")).toBeVisible();
  await page.locator("[data-open-assignment-starter]").click();
  await expect(page).toHaveURL(/\/project\/[^?]+\?assignment=intro-inverter-v1/);

  const projectId = new URL(page.url()).pathname.split("/").at(-1);
  if (!projectId) throw new Error("Classroom starter did not create a project id");

  const studio = page.locator("[data-component-count]");
  await expect(page.locator('[data-experience="classroom"]')).toBeVisible();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  const canvasBounds = await page.locator(".cs-studio-canvas").boundingBox();
  expect(canvasBounds?.height).toBeGreaterThan(300);

  // The shared editor derives its available parts from this assignment artifact.
  const paletteSearch = page.locator("[data-palette-search]");
  if (!(await paletteSearch.isVisible())) await page.locator("[data-dock-open-parts]").click();
  await paletteSearch.fill("AND");
  await expect(page.locator('[data-place-id="C-AND"]')).toHaveCount(0);
  await paletteSearch.fill("NOT");
  await expect(page.locator('[data-place-id="C-NOT"]')).toBeVisible();
  await paletteSearch.fill("");

  // Repair the deliberately incomplete starter in the same editor and project
  // that Studio uses. Persistence, not an in-memory test fixture, is the handoff.
  const initialPersistedRevision = await studio.getAttribute("data-persisted-revision");
  const observed = JSON.parse(
    (await studio.getAttribute("data-observed-values")) ?? "[]",
  ) as Array<{ typeId?: string }>;
  const notIndex = observed.findIndex(({ typeId }) => typeId === "C-NOT");
  const outputIndex = observed.findIndex(({ typeId }) => typeId === "C-OUTPUT");
  expect(notIndex).toBeGreaterThanOrEqual(0);
  expect(outputIndex).toBeGreaterThanOrEqual(0);
  await connectPins(
    page,
    { componentIndex: notIndex, pinId: "y" },
    { componentIndex: outputIndex, pinId: "a" },
  );
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  await expect(studio).not.toHaveAttribute("data-persisted-revision", initialPersistedRevision!);

  const projectAssignmentUrl = `${assignmentUrl}&project=${encodeURIComponent(projectId)}`;
  await page.goto(projectAssignmentUrl);
  await expect(page.locator("[data-classroom-project]")).toBeVisible();
  const runTests = page.locator("[data-run-assignment-tests]");
  const submit = page.locator("[data-submit-assignment]");
  await expect(submit).toBeDisabled();
  await runTests.click();
  await expect(page.locator('[data-classroom-test="on"]')).toHaveAttribute("data-test-ok", "true");
  await expect(page.locator("[data-classroom-status]")).toHaveAttribute("data-tone", "success");
  await expect(submit).toBeEnabled();

  // Editing the project invalidates otherwise passing evidence. A disconnected,
  // allowed NOT gate leaves the truth table intact while changing the saved artifact.
  await page.locator("[data-open-classroom-project]").click();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await placePartAtWorld(page, "C-NOT", 720, 300);
  await expect(studio).toHaveAttribute("data-document-persisted", "true");

  await page.goto(projectAssignmentUrl);
  await expect(page.locator('[data-evidence-kind="test-results"]')).toHaveAttribute(
    "data-evidence-ready",
    "false",
  );
  await expect(submit).toBeDisabled();

  await runTests.click();
  await expect(page.locator('[data-classroom-test="on"]')).toHaveAttribute("data-test-ok", "true");
  await expect(submit).toBeEnabled();
  await submit.click();
  await expect(submit).toBeDisabled();
  await expect(submit).toHaveText(/submitted/i);
  await expect(page.locator("[data-classroom-status]")).toHaveAttribute("data-tone", "success");
});

test("Classroom remains wheel-scrollable after a visible test fails", async ({ page }) => {
  test.skip(
    test.info().project.name !== "chromium-1440x900",
    "Classroom viewport regression uses the desktop browser target",
  );
  await page.setViewportSize({ width: 968, height: 885 });
  await page.goto(assignmentUrl);
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();

  await page.locator("[data-open-assignment-starter]").click();
  await expect(page).toHaveURL(/\/project\/[^?]+\?assignment=intro-inverter-v1/);
  const projectId = new URL(page.url()).pathname.split("/").at(-1);
  if (!projectId) throw new Error("Classroom starter did not create a project id");
  await page.goto(`${assignmentUrl}&project=${encodeURIComponent(projectId)}`);
  await page.locator("[data-run-assignment-tests]").click();
  await expect(page.locator("[data-classroom-status]")).toHaveAttribute("data-tone", "error");

  const assessment = page.locator(".cs-quiz-assessment");
  expect(await assessment.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(
    true,
  );
  const assignmentBounds = await page.locator("[data-classroom-workspace]").boundingBox();
  if (!assignmentBounds) throw new Error("Classroom workspace is not visible");
  await page.mouse.move(
    assignmentBounds.x + assignmentBounds.width / 2,
    assignmentBounds.y + Math.min(300, assignmentBounds.height / 2),
  );
  await page.mouse.wheel(0, 900);
  await expect.poll(() => assessment.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
});
