import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureBrowserErrors, connectPins, placePartAtWorld, primaryShortcut } from "./helpers";

type ObservedComponent = Readonly<{ id: string; typeId: string; label?: string; value?: string }>;
type CrossroadsStrategy = "wide-stamp" | "deep-reuse";

async function observed(page: Page): Promise<ObservedComponent[]> {
  return JSON.parse(
    (await page.locator("[data-observed-values]").getAttribute("data-observed-values")) ?? "[]",
  ) as ObservedComponent[];
}

function indexesOf(components: readonly ObservedComponent[], typeId: string): number[] {
  return components.flatMap((component, index) => (component.typeId === typeId ? [index] : []));
}

async function openCrossroads(page: Page) {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("circuit-foundry.focusMode.v1", "off");
  });
  await page.goto("/?rebuildMission=sf.factory-crossroads");

  const studio = page.locator("[data-component-count]");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  const missionPanel = page.locator("[data-mission-panel]");
  if ((await missionPanel.count()) === 0) await page.locator("[data-primary-next]").click();
  await expect(missionPanel).toHaveAttribute("data-mission-id", "sf.factory-crossroads");
  await expect(page.locator("[data-dock-timed]")).toHaveAttribute("aria-pressed", "true");

  const keyboardTipDismiss = page.locator("[data-keyboard-tip-dismiss]");
  if (await keyboardTipDismiss.isVisible()) await keyboardTipDismiss.click();

  await expect(page.locator("[data-pred-coach-lite]")).toBeVisible();
  await page.locator('[data-pred-out="Y"] button').last().click();
  await expect(page.locator("html")).toHaveAttribute("data-pred-draft", '{"Y":"1"}');
  const lockPrediction = page.locator("[data-pred-lock]");
  await expect(lockPrediction).toBeEnabled();
  await lockPrediction.focus();
  await lockPrediction.press("Enter");
  await expect(page.locator('[data-pred-locked=""]')).toBeVisible();
  return studio;
}

async function makeInverterChip(page: Page, studio: Locator) {
  await placePartAtWorld(page, "C-INPUT", 260, 300);
  await placePartAtWorld(page, "C-NOT", 440, 300);
  await placePartAtWorld(page, "C-OUTPUT", 620, 300);
  const child = await observed(page);
  await connectPins(
    page,
    { componentIndex: indexesOf(child, "C-INPUT")[0]!, pinId: "y" },
    { componentIndex: indexesOf(child, "C-NOT")[0]!, pinId: "a" },
  );
  await connectPins(
    page,
    { componentIndex: indexesOf(child, "C-NOT")[0]!, pinId: "y" },
    { componentIndex: indexesOf(child, "C-OUTPUT")[0]!, pinId: "a" },
  );

  await studio.focus();
  await primaryShortcut(page, "a");
  const contract = child.find((component) => component.typeId === "C-CONTRACT");
  expect(contract).toBeDefined();
  await page.locator('[data-left-panel="layers"]').click();
  await page.locator(`[data-object-component="${contract!.id}"]`).press("Shift+Enter");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  await page.locator("[data-more-menu]").click();
  await page.locator("[data-make-chip]").click();

  await expect(page.locator("[data-circuit-switch] option")).toHaveCount(2);
  await expect.poll(async () => indexesOf(await observed(page), "C-SUBCIRCUIT").length).toBe(1);
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await expect(studio).toHaveAttribute("data-stamp-mode", "1");
  // Make Chip promotes the child A/Y ports back onto the parent and keeps the
  // newly sealed chip selected, ready for ordinary editor duplication.
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
}

async function stampChipCopies(page: Page, studio: Locator, copies: number) {
  const board = page.locator("[data-board-surface]");
  const inventoryCopies = Math.min(2, copies);
  for (let copy = 0; copy < inventoryCopies; copy += 1) {
    const before = Number(await studio.getAttribute("data-component-count"));
    await page.locator("[data-foundry-stamp-chip]").click();
    await expect(studio).toHaveAttribute("data-stamp-mode", "1");
    await board.click({
      position: { x: 360 + (copy % 2) * 150, y: 500 + Math.floor(copy / 2) * 120 },
    });
    await expect(studio).toHaveAttribute("data-component-count", String(before + 1));
    await expect(studio).toHaveAttribute("data-selection-count", "1");
    await expect(studio).toHaveAttribute("data-stamp-mode", "1");
  }
  for (let copy = inventoryCopies; copy < copies; copy += 1) {
    const before = Number(await studio.getAttribute("data-component-count"));
    await primaryShortcut(page, "d");
    await expect(studio).toHaveAttribute("data-component-count", String(before + 1));
    await expect(studio).toHaveAttribute("data-selection-count", "1");
  }
}

async function addOutputSinks(page: Page, count: number) {
  for (let output = 0; output < count; output += 1) {
    await placePartAtWorld(page, "C-OUTPUT", 800, 160 + output * 110);
  }
}

async function buildArchitecture(page: Page, studio: Locator, strategy: CrossroadsStrategy) {
  await makeInverterChip(page, studio);
  const chipCopies = strategy === "wide-stamp" ? 3 : 1;
  const addedSinks = strategy === "wide-stamp" ? 3 : 4;
  await stampChipCopies(page, studio, chipCopies);
  await addOutputSinks(page, addedSinks);

  const components = await observed(page);
  const inputIndex = indexesOf(components, "C-INPUT")[0]!;
  const chipIndexes = indexesOf(components, "C-SUBCIRCUIT");
  const outputIndexes = indexesOf(components, "C-OUTPUT");
  expect(chipIndexes).toHaveLength(strategy === "wide-stamp" ? 4 : 2);
  expect(outputIndexes).toHaveLength(strategy === "wide-stamp" ? 4 : 5);

  for (let branch = 0; branch < addedSinks; branch += 1) {
    const branchChip = strategy === "wide-stamp" ? chipIndexes[branch + 1]! : chipIndexes[1]!;
    if (strategy === "wide-stamp" || branch === 0) {
      await connectPins(
        page,
        strategy === "wide-stamp"
          ? { componentIndex: inputIndex, pinId: "y" }
          : { componentIndex: chipIndexes[0]!, pinId: "out" },
        { componentIndex: branchChip, pinId: "in" },
      );
    }
    await connectPins(
      page,
      { componentIndex: branchChip, pinId: "out" },
      { componentIndex: outputIndexes[branch + 1]!, pinId: "a" },
    );
    if (branch === addedSinks - 2) {
      const bottleneck = page.locator("[data-crossroads-result]");
      await expect(bottleneck).toHaveAttribute("data-crossroads-passed", "0");
      await expect
        .poll(async () => Number(await bottleneck.getAttribute("data-crossroads-delivered")))
        .toBeLessThan(4);
      await expect(bottleneck).toContainText(/delivered|Probe/i);
    }
  }

  const expectedWires = strategy === "wide-stamp" ? 8 : 7;
  await expect(studio).toHaveAttribute("data-wire-count", String(expectedWires));
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  return { inputId: components[inputIndex]!.id };
}

async function assertVerdict(
  page: Page,
  strategy: CrossroadsStrategy,
  passed: boolean,
  delivered?: number,
) {
  const result = page.locator("[data-crossroads-result]");
  await expect(result).toHaveAttribute("data-crossroads-strategy", strategy);
  await expect(result).toHaveAttribute("data-crossroads-passed", passed ? "1" : "0");
  if (delivered !== undefined) {
    const measured = expect.poll(async () =>
      Number(await result.getAttribute("data-crossroads-delivered")),
    );
    if (passed) await measured.toBeGreaterThanOrEqual(delivered);
    else await measured.toBeLessThan(delivered);
  }
  return result;
}

async function toggleInput(page: Page, inputId: string) {
  await page.locator('[data-dock-tool="select"]').click();
  await page.locator('[data-left-panel="layers"]').click();
  await page.locator(`[data-object-component="${inputId}"]`).click();
  const beforeValue = (await observed(page)).find((component) => component.id === inputId)?.value;
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent("circuit-studio:toggle-selected-input")),
  );
  await expect
    .poll(async () => (await observed(page)).find((component) => component.id === inputId)?.value)
    .not.toBe(beforeValue);
}

for (const strategy of ["wide-stamp", "deep-reuse"] as const) {
  test(`${strategy} clears measured Crossroads demand and restores its saved verdict`, async ({
    page,
  }, testInfo) => {
    test.skip(
      testInfo.project.name !== "chromium-1440x900",
      "Crossroads production proof is gated once at the deterministic desktop viewport",
    );
    test.setTimeout(90_000);
    const assertNoBrowserErrors = await captureBrowserErrors(page);
    const studio = await openCrossroads(page);
    const { inputId } = await buildArchitecture(page, studio, strategy);

    // Each committed connection uses the same production simulation pipeline;
    // buildArchitecture has already proved the bottleneck before its recovery lane.
    await expect(studio).toHaveAttribute("data-sim-running", "1");
    await expect(studio).toHaveAttribute("data-simulation-backend", /^(wasm|js)$/);
    if (strategy === "deep-reuse") {
      // The first deep run only reaches the promoted first-stage sink. The
      // next full input cycle fills all four second-stage lanes; replaying the
      // rising edge is the intended deep-reuse cost named by the mission.
      await assertVerdict(page, strategy, false, 4);
      await toggleInput(page, inputId);
      await toggleInput(page, inputId);
      await toggleInput(page, inputId);
    } else {
      // Re-run three full cycles, the visible recovery action the bottleneck
      // coach asks for, so every stamped lane produces a fresh settled item.
      for (let transition = 0; transition < 6; transition += 1) {
        await toggleInput(page, inputId);
      }
    }

    const passed = await assertVerdict(page, strategy, true, 4);
    await expect(passed).toContainText(strategy);
    const delivered = Number(await passed.getAttribute("data-crossroads-delivered"));
    expect(delivered).toBeGreaterThanOrEqual(4);

    const revision = await studio.getAttribute("data-document-revision");
    expect(revision).not.toBeNull();
    await expect(studio).toHaveAttribute("data-persisted-revision", revision!);
    await page.reload();

    const restoredStudio = page.locator("[data-component-count]");
    await expect(restoredStudio).toHaveAttribute("data-hydration-state", "ready");
    const restored = await assertVerdict(page, strategy, true, 4);
    await expect(restored).toHaveAttribute("data-crossroads-delivered", String(delivered));
    await expect(restoredStudio).toHaveAttribute(
      "data-component-count",
      strategy === "wide-stamp" ? "10" : "9",
    );
    await expect(page.locator("[data-circuit-switch] option")).toHaveCount(2);
    await expect(restoredStudio).toHaveAttribute("data-simulation-backend", /^(wasm|js)$/);
    await expect(page.locator("[data-studio-crash]")).toHaveCount(0);
    await assertNoBrowserErrors();
  });
}
