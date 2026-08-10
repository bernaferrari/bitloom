import { expect, test } from "@playwright/test";
import { openBlankProject, placePart, primaryShortcut } from "./helpers";

test("selects, copies, pastes, undoes, redoes, and restores a saved board", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "coordinate workflow is covered at the desktop canvas size");
  const { studio, canvas } = await openBlankProject(page);
  await placePart(page, canvas, "C-INPUT", 260, 300);
  await placePart(page, canvas, "C-NOT", 460, 300);
  await placePart(page, canvas, "C-OUTPUT", 660, 300);

  await page.locator('[data-dock-tool="select"]').click();
  await canvas.click({ position: { x: 287, y: 313 } });
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await canvas.click({ position: { x: 487, y: 313 }, modifiers: ["Shift"] });
  await expect(studio).toHaveAttribute("data-selection-count", "2");

  await studio.focus();
  await primaryShortcut(page, "c");
  await primaryShortcut(page, "v");
  await expect(studio).toHaveAttribute("data-component-count", "5");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-component-count", "5");

  const documentRevision = await studio.getAttribute("data-document-revision");
  expect(documentRevision).not.toBeNull();
  await expect(studio).toHaveAttribute("data-persisted-revision", documentRevision!);
  await page.reload();
  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-component-count", "5");
  await expect(page.locator("[data-studio-crash]")).toHaveCount(0);
});
