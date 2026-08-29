import { expect, test } from "@playwright/test";
import { openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

test("aligns and distributes a selection through visible context actions", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "alignment workflow is covered once at the desktop canvas size",
  );
  const { studio, canvas } = await openBlankProject(page);
  await placePartAtWorld(page, "C-NOT", 240, 280);
  await placePartAtWorld(page, "C-AND", 420, 360);
  await placePartAtWorld(page, "C-OR", 720, 300);

  await studio.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "3");

  const menu = page.getByRole("menu", { name: "Selection actions" });
  await canvas.click({ button: "right", position: { x: 520, y: 340 } });
  await expect(menu.getByRole("menuitem", { name: "Align left" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Distribute horizontally" })).toBeVisible();

  const afterAlign = await studio.getAttribute("data-document-revision");
  expect(afterAlign).not.toBeNull();
  await menu.getByRole("menuitem", { name: "Align left" }).click();
  await expect(studio).not.toHaveAttribute("data-document-revision", afterAlign!);

  await canvas.click({ button: "right", position: { x: 520, y: 340 } });
  const afterDistribute = await studio.getAttribute("data-document-revision");
  await menu.getByRole("menuitem", { name: "Distribute horizontally" }).click();
  await expect(studio).not.toHaveAttribute("data-document-revision", afterDistribute!);
  await expect(canvas).toBeFocused();
});
