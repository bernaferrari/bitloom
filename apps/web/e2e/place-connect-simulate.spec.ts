import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { connectPins, openBlankProject, placePartAtWorld } from "./helpers";

test("creates a project, places and connects an inverter, then simulates", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "full workflow is covered once; viewport framing has its own matrix",
  );
  const { studio } = await openBlankProject(page);

  await placePartAtWorld(page, "C-INPUT", 260, 300);
  await placePartAtWorld(page, "C-NOT", 460, 300);
  await placePartAtWorld(page, "C-OUTPUT", 660, 300);
  await expect(studio).toHaveAttribute("data-component-count", "3");

  await connectPins(page, { componentIndex: 0, pinId: "y" }, { componentIndex: 1, pinId: "a" });
  await connectPins(page, { componentIndex: 1, pinId: "y" }, { componentIndex: 2, pinId: "a" });

  await page.locator("[data-dock-run]").click();
  await expect(studio).toHaveAttribute("data-sim-running", "1");
  await expect(page.locator("[data-studio-crash]")).toHaveCount(0);

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
});
