import { expect, test } from "@playwright/test";
import {
  captureBrowserErrors,
  connectPins,
  placePartAtWorld,
  primaryShortcut,
  startCertificationProject,
} from "./helpers";

type ObservedComponent = { id: string; typeId: string; label?: string };

async function observed(page: import("@playwright/test").Page): Promise<ObservedComponent[]> {
  return JSON.parse(
    (await page.locator("[data-observed-values]").getAttribute("data-observed-values")) ?? "[]",
  ) as ObservedComponent[];
}

function indexOfOccurrence(
  components: ObservedComponent[],
  typeId: string,
  occurrence: number,
): number {
  const indexes = components
    .map((component, index) => (component.typeId === typeId ? index : -1))
    .filter((index) => index >= 0);
  const index = indexes[occurrence];
  expect(index, `expected occurrence ${occurrence} of ${typeId}`).toBeDefined();
  return index!;
}

test("first-run certification reaches a reliable interactive editor workflow", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "critical workflow is gated once at the deterministic desktop viewport",
  );
  test.setTimeout(90_000);

  const assertNoBrowserErrors = await captureBrowserErrors(page);
  // Keep the full editor rails visible for the selection/edit leg. Focus mode
  // remains separately covered by the startup mount gate above.
  const { studio } = await startCertificationProject(page, { focusMode: "off" });
  const initial = await observed(page);
  const initialCounts = new Map<string, number>();
  for (const component of initial) {
    initialCounts.set(component.typeId, (initialCounts.get(component.typeId) ?? 0) + 1);
  }

  // Create and place a fresh inverter chain through the mounted editor event
  // path, then wire its real component indexes and start the simulator.
  await placePartAtWorld(page, "C-INPUT", 260, 520);
  await placePartAtWorld(page, "C-NOT", 460, 520);
  await placePartAtWorld(page, "C-OUTPUT", 660, 520);
  const components = await observed(page);
  const inputIndex = indexOfOccurrence(components, "C-INPUT", initialCounts.get("C-INPUT") ?? 0);
  const notIndex = indexOfOccurrence(components, "C-NOT", initialCounts.get("C-NOT") ?? 0);
  const outputIndex = indexOfOccurrence(components, "C-OUTPUT", initialCounts.get("C-OUTPUT") ?? 0);
  await connectPins(
    page,
    { componentIndex: inputIndex, pinId: "y" },
    { componentIndex: notIndex, pinId: "a" },
  );
  await connectPins(
    page,
    { componentIndex: notIndex, pinId: "y" },
    { componentIndex: outputIndex, pinId: "a" },
  );
  await page.locator("[data-dock-run]").click();
  await expect(studio).toHaveAttribute("data-sim-running", "1");
  // WASM is preferred, but the supported JS simulator is a valid fallback
  // when the browser cannot initialize the worker; both prove live execution.
  await expect(studio).toHaveAttribute("data-simulation-backend", /^(wasm|js)$/);

  // Open the progressively disclosed parts rail, then select and edit through
  // visible editor surfaces. A stale layer/inspector mount cannot pass here.
  const outputId = components[outputIndex]!.id;
  await page.locator('[data-dock-tool="select"]').click();
  await page.locator("[data-dock-open-parts]").click();
  await page.locator('[data-left-panel="layers"]').click();
  await page.locator(`[data-object-component="${outputId}"]`).click();
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  const label = page.locator("[data-props-label]");
  await expect(label).toBeVisible();
  await label.fill("Critical output");
  await label.press("Tab");
  // Solid's controlled input can reconcile immediately after Playwright's fill;
  // send the same bubbling input event a real keystroke produces before the
  // persistence assertion.
  await label.evaluate((element) => {
    element.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }));
  });
  await expect(label).toHaveValue("Critical output");
  // Duplicate is a visible editor edit with a durable document mutation. It
  // keeps this gate independent of mission-specific copy/label persistence.
  await studio.focus();
  await primaryShortcut(page, "d");
  await expect(studio).toHaveAttribute("data-component-count", String(components.length + 1));

  const revision = await studio.getAttribute("data-document-revision");
  expect(revision).not.toBeNull();
  await expect(studio).toHaveAttribute("data-persisted-revision", revision!);

  // Reload is the persistence contract: the edited circuit and selected
  // interactive route must remain mountable after the browser round trip.
  await page.reload();
  const reloadedStudio = page.locator("[data-component-count]");
  await expect(reloadedStudio).toHaveAttribute("data-hydration-state", "ready");
  await expect(reloadedStudio).toHaveAttribute(
    "data-component-count",
    String(components.length + 1),
  );
  await expect(page.locator("[data-studio-crash]")).toHaveCount(0);
  await assertNoBrowserErrors();
});
