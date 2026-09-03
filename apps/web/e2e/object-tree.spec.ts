import { expect, test } from "@playwright/test";
import { openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

test("keeps object-tree keyboard selection synchronized with the canvas", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "interaction is covered once; viewport layout has its own matrix",
  );
  const { studio } = await openBlankProject(page);
  await placePartAtWorld(page, "C-INPUT", 260, 300);
  await placePartAtWorld(page, "C-NOT", 460, 300);

  await page.locator("[data-dock-open-parts]").click();
  await page.locator('[data-left-panel="layers"]').click();
  const rows = page.locator("[data-object-component]");
  await expect(rows).toHaveCount(2);

  await studio.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "2");
  await expect(rows.nth(0)).toHaveAttribute("aria-selected", "true");
  await expect(rows.nth(1)).toHaveAttribute("aria-selected", "true");
  const revisionBeforeNavigation = await studio.getAttribute("data-document-revision");

  await rows.nth(0).focus();
  await rows.nth(0).press("ArrowRight");
  await expect(page.locator("[data-object-pin]")).not.toHaveCount(0);
  await rows.nth(0).press("ArrowLeft");
  await expect(page.locator("[data-object-pin]")).toHaveCount(0);
  await rows.nth(0).focus();
  await page.keyboard.press("ArrowDown");
  await expect(rows.nth(1)).toBeFocused();
  await rows.nth(1).press("Enter");
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await expect(rows.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(rows.nth(0)).toHaveAttribute("aria-selected", "false");
  await expect(studio).toHaveAttribute("data-document-revision", revisionBeforeNavigation!);
});
