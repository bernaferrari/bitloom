import { expect, test, type Locator } from "@playwright/test";
import { captureBrowserErrors, startCertificationProject } from "./helpers";

const OVERLAY_SLOTS = [
  "canvas-meta",
  "mission",
  "metrics",
  "coach-nav",
  "decision",
  "progress",
  "coach-left",
  "tool-status",
  "coach-right",
  "coach-mode",
] as const;

type Rect = Readonly<{ left: number; top: number; right: number; bottom: number }>;

function overlapArea(first: Rect, second: Rect): number {
  const width = Math.max(
    0,
    Math.min(first.right, second.right) - Math.max(first.left, second.left),
  );
  const height = Math.max(
    0,
    Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top),
  );
  return width * height;
}

async function installDeterministicOverlayFixture(board: Locator) {
  await board.evaluate((root, slots) => {
    const boardElement = root as HTMLElement;
    const slotClass = (slot: string) => `cs-board-overlay-region--${slot}`;

    for (const slot of slots) {
      let region = boardElement.querySelector<HTMLElement>(`[data-board-overlay-region="${slot}"]`);
      if (!region) {
        region = document.createElement("div");
        region.className = `cs-board-overlay-region ${slotClass(slot)}`;
        region.dataset.boardOverlayRegion = slot;
        boardElement.append(region);
      }
      region.dataset.overlayAcceptanceActive = "true";

      if (slot === "decision") {
        const acknowledgement = document.createElement("div");
        acknowledgement.className = "cs-board-ack";
        acknowledgement.dataset.overlayAcceptanceFixture = slot;
        acknowledgement.dataset.overlayItem = "decision";
        acknowledgement.innerHTML = `
          <div class="cs-board-ack__header">
            <span class="cs-toast-kicker">Build next</span>
            <button type="button" class="cs-board-ack__dismiss" aria-label="Close">×</button>
          </div>
          <button type="button" class="cs-btn cs-btn--sm">Arm NOT</button>
          <details class="cs-board-ack__details">
            <summary>Details</summary>
            <div class="cs-board-ack__body">Prediction and support stay on demand.</div>
          </details>`;
        acknowledgement
          .querySelector<HTMLButtonElement>("[aria-label=Close]")!
          .addEventListener("click", () => acknowledgement.remove());
        region.append(acknowledgement);
      } else {
        const marker = document.createElement("div");
        marker.className = "cs-pill px-2 py-1 text-[12px]";
        marker.dataset.overlayAcceptanceFixture = slot;
        marker.textContent = slot;
        marker.style.width = "max-content";
        if (slot === "mission" || slot === "coach-mode" || slot === "tool-status")
          marker.style.marginInline = "auto";
        if (slot === "metrics" || slot === "progress" || slot === "coach-right")
          marker.style.marginLeft = "auto";
        region.append(marker);
      }
    }

    const criticalState = document.createElement("button");
    criticalState.type = "button";
    criticalState.dataset.circuitCriticalState = "true";
    criticalState.setAttribute("aria-label", "Circuit critical state");
    criticalState.style.cssText =
      "position:absolute;left:50%;top:62%;width:44px;height:44px;transform:translate(-50%,-50%);z-index:8";
    criticalState.dataset.clickCount = "0";
    criticalState.addEventListener("click", () => {
      criticalState.dataset.clickCount = String(Number(criticalState.dataset.clickCount) + 1);
    });
    boardElement.append(criticalState);
  }, OVERLAY_SLOTS);
}

test("active overlay lanes preserve the circuit work corridor and dismiss coaching", async ({
  page,
}) => {
  const assertNoBrowserErrors = await captureBrowserErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await startCertificationProject(page, { reducedMotion: true, focusMode: "off" });

  const board = page.locator("[data-board-surface]");
  await expect(board).toBeVisible();
  await expect(
    page.locator("[data-postboss-coach]"),
    "one local next action is visible",
  ).toBeVisible();
  await expect(
    page.locator(".cs-mission-pin"),
    "the mission summary does not duplicate the local next action",
  ).toBeHidden();
  await installDeterministicOverlayFixture(board);

  const geometry = await board.evaluate((root) => {
    const boardRect = root.getBoundingClientRect();
    const regions = [
      ...root.querySelectorAll<HTMLElement>("[data-overlay-acceptance-active=true]"),
    ].map((region) => {
      const fixture = region.querySelector<HTMLElement>("[data-overlay-acceptance-fixture]");
      const rect = (fixture ?? region).getBoundingClientRect();
      const style = getComputedStyle(region);
      return {
        slot: region.dataset.boardOverlayRegion ?? "unknown",
        rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
        overflowX: style.overflowX,
        overflowY: style.overflowY,
        visible:
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          rect.width > 0 &&
          rect.height > 0,
        scrollWidth: region.scrollWidth,
        clientWidth: region.clientWidth,
        scrollHeight: region.scrollHeight,
        clientHeight: region.clientHeight,
      };
    });
    const critical = root.querySelector<HTMLElement>("[data-circuit-critical-state]")!;
    const criticalRect = critical.getBoundingClientRect();
    const centerStack = document.elementsFromPoint(
      criticalRect.left + criticalRect.width / 2,
      criticalRect.top + criticalRect.height / 2,
    );
    return {
      board: {
        left: boardRect.left,
        top: boardRect.top,
        right: boardRect.right,
        bottom: boardRect.bottom,
      },
      regions,
      critical: {
        left: criticalRect.left,
        top: criticalRect.top,
        right: criticalRect.right,
        bottom: criticalRect.bottom,
      },
      criticalIsTopmost: centerStack[0] === critical,
      coarse: matchMedia("(pointer: coarse)").matches,
    };
  });

  expect(geometry.regions.map(({ slot }) => slot).sort()).toEqual([...OVERLAY_SLOTS].sort());
  const visibleRegions = geometry.regions.filter(({ visible }) => visible);
  expect(
    geometry.regions
      .filter(({ visible }) => !visible)
      .map(({ slot }) => slot)
      .sort(),
    "redundant coach/status lanes stay suppressed while the next-action coach is present",
  ).toEqual(["coach-mode", "coach-nav", "coach-right", "mission", "tool-status"]);
  for (const region of visibleRegions) {
    expect(region.rect.left, `${region.slot} starts outside the board`).toBeGreaterThanOrEqual(
      geometry.board.left - 1,
    );
    expect(region.rect.top, `${region.slot} starts outside the board`).toBeGreaterThanOrEqual(
      geometry.board.top - 1,
    );
    expect(region.rect.right, `${region.slot} ends outside the board`).toBeLessThanOrEqual(
      geometry.board.right + 1,
    );
    expect(region.rect.bottom, `${region.slot} ends outside the board`).toBeLessThanOrEqual(
      geometry.board.bottom + 1,
    );
    if (region.scrollWidth > region.clientWidth + 1)
      expect(region.overflowX).toMatch(/auto|scroll/);
    if (region.scrollHeight > region.clientHeight + 1)
      expect(region.overflowY).toMatch(/auto|scroll/);
  }

  for (let index = 0; index < visibleRegions.length; index += 1) {
    for (let other = index + 1; other < visibleRegions.length; other += 1) {
      const first = visibleRegions[index]!;
      const second = visibleRegions[other]!;
      expect(
        overlapArea(first.rect, second.rect),
        `${first.slot} overlaps ${second.slot}`,
      ).toBeLessThanOrEqual(1);
    }
  }
  for (const region of visibleRegions) {
    expect(
      overlapArea(region.rect, geometry.critical),
      `${region.slot} hides the circuit work corridor`,
    ).toBe(0);
  }
  expect(geometry.criticalIsTopmost).toBe(true);

  const viewport = page.viewportSize();
  if (viewport && viewport.width <= 1024) {
    const designRail = page.locator(".cs-studio-right");
    if (await designRail.isVisible()) {
      await designRail.getByRole("button", { name: /^Collapse inspector/ }).click();
      await expect(designRail).toHaveCount(0);
    }
  }
  const zoomLabel = page.locator("[data-canvas-controls] button").nth(1);
  const zoomBefore = await zoomLabel.textContent();
  const zoomPercent = Number.parseInt(zoomBefore ?? "0", 10);
  await page.locator(zoomPercent >= 135 ? "[data-zoom-out]" : "[data-zoom-in]").click();
  await expect(zoomLabel).not.toHaveText(zoomBefore ?? "");
  const afterZoom = await board.evaluate((root) => {
    const critical = root.querySelector<HTMLElement>("[data-circuit-critical-state]")!;
    const criticalRect = critical.getBoundingClientRect();
    return {
      regions: [...root.querySelectorAll<HTMLElement>("[data-overlay-acceptance-active=true]")].map(
        (region) => {
          const fixture = region.querySelector<HTMLElement>("[data-overlay-acceptance-fixture]");
          const rect = (fixture ?? region).getBoundingClientRect();
          const style = getComputedStyle(region);
          return {
            slot: region.dataset.boardOverlayRegion ?? "unknown",
            rect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
            visible:
              style.display !== "none" &&
              style.visibility !== "hidden" &&
              rect.width > 0 &&
              rect.height > 0,
          };
        },
      ),
      critical: {
        left: criticalRect.left,
        top: criticalRect.top,
        right: criticalRect.right,
        bottom: criticalRect.bottom,
      },
    };
  });
  const visibleAfterZoom = afterZoom.regions.filter(({ visible }) => visible);
  for (let index = 0; index < visibleAfterZoom.length; index += 1) {
    const first = visibleAfterZoom[index]!;
    expect(
      overlapArea(first.rect, afterZoom.critical),
      `${first.slot} hides the circuit work corridor after canvas zoom`,
    ).toBe(0);
    for (let other = index + 1; other < visibleAfterZoom.length; other += 1) {
      const second = visibleAfterZoom[other]!;
      expect(
        overlapArea(first.rect, second.rect),
        `${first.slot} overlaps ${second.slot} after canvas zoom`,
      ).toBeLessThanOrEqual(1);
    }
  }

  const details = page.locator(
    '[data-overlay-acceptance-fixture="decision"] .cs-board-ack__details',
  );
  await expect(details).not.toHaveAttribute("open", "");
  await details.locator("summary").click();
  await expect(details).toHaveAttribute("open", "");

  const criticalState = page.locator("[data-circuit-critical-state]");
  await criticalState.click();
  await page.waitForTimeout(250);
  await criticalState.click();
  await expect(criticalState).toHaveAttribute("data-click-count", "2");

  const dismiss = page.locator('[data-overlay-acceptance-fixture="decision"] [aria-label="Close"]');
  if (geometry.coarse) {
    const dismissBox = await dismiss.boundingBox();
    expect(dismissBox?.width).toBeGreaterThanOrEqual(44);
    expect(dismissBox?.height).toBeGreaterThanOrEqual(44);
  }
  await dismiss.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-overlay-acceptance-fixture="decision"]')).toHaveCount(0);
  await assertNoBrowserErrors();
});
