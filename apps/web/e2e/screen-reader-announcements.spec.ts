import { expect, test, type Page } from "@playwright/test";
import { connectPins, openBlankProject, placePartAtWorld } from "./helpers";

/**
 * Screen-reader announcement e2e — desktop studio only.
 *
 * The studio exposes live regions for assistive tech:
 * - `#circuit-canvas-description`  (aria-live=polite)  canvas summary
 * - `[data-object-tree-announcement]` (aria-live=polite) object-tree events
 * - `[data-canvas-wire-summary]`   (role=status)       wire/component counts
 * - top-bar status span            (role=status)       last action copy
 *
 * The contract under test: every meaningful editor event (place, wire)
 * reaches exactly ONE live region — present, populated, and never
 * duplicated across regions (double announcement).
 */

const EN_INPUT_NAME = "Input";

type Observed = { id: string; typeId: string; value: string };

async function observed(page: Page): Promise<Observed[]> {
  return JSON.parse(
    (await page.locator("[data-observed-values]").getAttribute("data-observed-values")) ?? "[]",
  ) as Observed[];
}

/** Trimmed text of every live region (`aria-live` or `role="status"`). */
async function liveRegionTexts(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    return [...document.querySelectorAll("[aria-live], [role='status']")].map((region) =>
      (region.textContent ?? "").trim(),
    );
  });
}

test.describe("screen-reader announcements (desktop)", () => {
  test("live regions exist, announce placement and wiring once", async ({ page }) => {
    const { studio } = await openBlankProject(page);

    // (a) Live regions are present on a blank project.
    const liveRegions = page.locator("[aria-live]");
    expect(await liveRegions.count()).toBeGreaterThanOrEqual(2);
    await expect(page.locator("#circuit-canvas-description")).toHaveCount(1);
    await expect(page.locator("[data-canvas-wire-summary]")).toHaveCount(1);
    await page.locator("[data-dock-open-parts]").click();
    await page.locator('[data-left-panel="layers"]').click();
    await expect(page.locator("[data-object-tree-announcement]")).toHaveCount(1);

    // Blank canvas: counts start at zero, announced only by the summary region.
    await expect(page.locator("[data-canvas-wire-summary]")).toHaveText("0 wires · 0 components");

    // (b) Semantic placement: the placed component's name reaches a live region.
    await placePartAtWorld(page, "C-INPUT", 260, 300);
    const parts = await observed(page);
    const inputId = parts.find((part) => part.typeId === "C-INPUT")?.id;
    expect(inputId, "placed C-INPUT should be observable").toBeDefined();
    await page.locator(`[data-object-component="${inputId}"]`).click();
    await expect(studio).toHaveAttribute("data-selection-count", "1");
    await expect(page.locator("[data-object-tree-announcement]")).toContainText(EN_INPUT_NAME);

    // (c) Semantic wiring: the wire-count announcement fires in a live region.
    await placePartAtWorld(page, "C-NOT", 460, 300);
    const after = await observed(page);
    const notId = after.find((part) => part.typeId === "C-NOT")?.id;
    expect(notId, "placed C-NOT should be observable").toBeDefined();
    await connectPins(
      page,
      { componentIndex: parts.findIndex((part) => part.id === inputId), pinId: "y" },
      { componentIndex: after.findIndex((part) => part.id === notId), pinId: "a" },
    );
    const wireSummary = page.locator("[data-canvas-wire-summary]");
    await expect(wireSummary).toHaveText("1 wires · 2 components");
    // The canvas-description live region reflects the same growth.
    await expect(page.locator("#circuit-canvas-description")).toContainText("2 parts");
    await expect(page.locator("#circuit-canvas-description")).toContainText("1 wires");

    // (d) No duplicate announcements: identical non-empty text must never
    // appear in two different live regions for the same event.
    const texts = await liveRegionTexts(page);
    const seen = new Map<string, number>();
    for (const text of texts) {
      if (!text) continue;
      seen.set(text, (seen.get(text) ?? 0) + 1);
    }
    const duplicated = [...seen.entries()].filter(([, count]) => count > 1);
    expect(
      duplicated,
      `the same announcement text appeared in multiple live regions: ${JSON.stringify(duplicated)}`,
    ).toEqual([]);
    // The wiring event actually landed in exactly one region.
    expect(seen.get("1 wires · 2 components")).toBe(1);
  });
});
