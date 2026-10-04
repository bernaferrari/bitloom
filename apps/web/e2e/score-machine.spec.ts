import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { ProjectDocument } from "@signal-foundry/project-model";
import {
  scoreMachineCircuit,
  type ScoreMachineCircuitFault,
} from "../src/lib/testing/scoreMachineCircuit";
import { captureBrowserErrors, dismissWelcome, primaryShortcut } from "./helpers";

async function startScoreMachine(page: Page, fullEditor = false) {
  await page.goto("/");
  await page.evaluate((showAllTools) => {
    localStorage.clear();
    sessionStorage.clear();
    if (showAllTools) localStorage.setItem("circuit-foundry.focusMode.v1", "off");
  }, fullEditor);
  await page.reload();
  await dismissWelcome(page);
  await page.locator("[data-home-score-machine]").click();
  await expect(page).toHaveURL(/\/project\/[^/]+$/);
  await expect(page.locator("[data-component-count]")).toHaveAttribute(
    "data-hydration-state",
    "ready",
  );
  await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter4");
  return new URL(page.url()).pathname.split("/").at(-1)!;
}

async function savedProject(page: Page, projectId: string): Promise<ProjectDocument> {
  return page.evaluate(
    (id) => JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[id],
    projectId,
  );
}

async function testActualBuild(page: Page, pass: boolean) {
  const review = page.getByRole("button", { name: "Keep exploring", exact: true });
  if (await review.isVisible()) await review.click();
  await page.locator("[data-play-machine-test]").click();
  await expect(page.locator("html")).toHaveAttribute("data-session-ok", pass ? "1" : "0");
}

// Import through the same visible file chooser used by players. No mission,
// checkpoint, campaign, or simulation result is manufactured in browser storage.
async function importBuild(
  page: Page,
  projectId: string,
  stage: "counter" | "display" | "controls",
  fault: ScoreMachineCircuitFault = "none",
) {
  const circuitId = await page.locator("[data-circuit-switch]").inputValue();
  await page.goto("/");
  await page.locator('[data-home-open-project-as="studio"]').click();
  await expect(page).toHaveURL(new RegExp(`/project/${projectId}$`));
  await expect(page.locator("[data-circuit-switch]")).toHaveValue(circuitId);
  await expect(page.locator("[data-component-count]")).toHaveAttribute(
    "data-hydration-state",
    "ready",
  );
  await page.locator("[data-open-share]").click();
  await page.locator("[data-share-advanced] > summary").click();
  const chooserPromise = page.waitForEvent("filechooser");
  await page.locator("[data-share-open-snapshot]").click();
  const chooser = await chooserPromise;
  const circuit = scoreMachineCircuit(stage, fault);
  await chooser.setFiles({
    name: `${stage}-${fault}.json`,
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ format: "circuit-studio-circuit@1", ...circuit })),
  });
  const board = page.locator("[data-component-count]");
  await expect(board).toHaveAttribute("data-component-count", String(circuit.components.length));
  await expect(board).toHaveAttribute("data-wire-count", String(circuit.wires.length));
  await expect(board).toHaveAttribute("data-document-persisted", "true");
  await page.goto("/");
  await page.locator('[data-home-open-project-as="play"]').click();
  await expect(page).toHaveURL(new RegExp(`/project/${projectId}$`));
  await expect(page.locator("[data-circuit-switch]")).toHaveValue(circuitId);
  await expect(board).toHaveAttribute("data-hydration-state", "ready");
}

test("the player's score machine grows through three real tested builds", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "Full construction proof runs once at desktop size",
  );
  test.setTimeout(120_000);
  page.setDefaultTimeout(10_000);
  const assertNoErrors = await captureBrowserErrors(page);
  const projectId = await startScoreMachine(page, true);
  const initial = await savedProject(page, projectId);
  expect(initial.metadata.playCampaign).toBeUndefined();
  expect(initial.metadata.playScoreCompleted).toBeUndefined();
  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-component-count", "5");
  await expect(page.locator("[data-play-campaign-progress]")).toHaveCount(0);
  await expect(page.locator('[data-living-device-variant="mission"]')).toHaveCount(0);
  await testActualBuild(page, false);
  expect((await savedProject(page, projectId)).metadata.playScoreCompleted).toBeUndefined();

  await importBuild(page, projectId, "counter");
  await page.locator("canvas.circuit-canvas").focus();
  await primaryShortcut(page, "a");
  await page.locator("[data-score-make-chip]").click();
  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-selection-count", "1");
  await page.locator('[data-dock-tool="select"]').click();
  await testActualBuild(page, true);
  await expect
    .poll(async () => (await savedProject(page, projectId)).metadata.playScoreCompleted)
    .toBe('["sf.counter4"]');
  const counter = await savedProject(page, projectId);
  const counterId = counter.activeCircuitId!;
  await expect(page.locator("[data-next-mission]")).toContainText("Give it a display");
  await page.locator("[data-next-mission]").click();
  await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter-display");
  const display = await savedProject(page, projectId);
  const displayId = display.activeCircuitId!;
  expect(displayId).not.toBe(counterId);
  expect(display.circuitDocuments[counterId]).toEqual(counter.circuitDocuments[counterId]);
  expect(display.circuitDocuments[displayId]!.components.length).toBe(
    counter.circuitDocuments[counterId]!.components.length + 1,
  );
  expect(display.circuitDocuments[displayId]!.wires).toEqual(
    counter.circuitDocuments[counterId]!.wires,
  );
  await testActualBuild(page, false);
  expect((await savedProject(page, projectId)).metadata.playScoreCompleted).toBe('["sf.counter4"]');

  // A newer Studio project must not hide this unfinished Play machine.
  await page.goto("/");
  await page.locator('[data-experience="studio"] [data-home-new-project]').click();
  await expect(page).not.toHaveURL(new RegExp(`/project/${projectId}$`));
  await page.goto("/");
  await expect(page.locator("[data-home-machine-journey]")).toContainText("Give it a display");
  await page.locator("[data-home-continue-machine]").click();
  await expect(page).toHaveURL(new RegExp(`/project/${projectId}$`));
  await expect(page.locator("[data-circuit-switch]")).toHaveValue(displayId);

  await importBuild(page, projectId, "display");
  await testActualBuild(page, true);
  await expect
    .poll(async () => (await savedProject(page, projectId)).metadata.playScoreCompleted)
    .toBe('["sf.counter4","sf.counter-display"]');
  const displayed = await savedProject(page, projectId);
  await expect(page.locator("[data-next-mission]")).toContainText("Take control");
  await page.locator("[data-next-mission]").click();
  await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.score-controls");
  const controls = await savedProject(page, projectId);
  const controlsId = controls.activeCircuitId!;
  expect(controls.circuitDocuments[counterId]).toEqual(counter.circuitDocuments[counterId]);
  expect(controls.circuitDocuments[displayId]).toEqual(displayed.circuitDocuments[displayId]);
  expect(controls.circuitDocuments[controlsId]!.components.length).toBe(
    displayed.circuitDocuments[displayId]!.components.length + 2,
  );
  expect(controls.circuitDocuments[controlsId]!.wires).toEqual(
    displayed.circuitDocuments[displayId]!.wires,
  );
  await testActualBuild(page, false); // Unconnected controls cannot pass.
  await importBuild(page, projectId, "controls", "gated-clock");
  await testActualBuild(page, false); // Resuming during high CLK cannot create an edge.
  expect((await savedProject(page, projectId)).metadata.playScoreCompleted).toBe(
    '["sf.counter4","sf.counter-display"]',
  );
  await importBuild(page, projectId, "controls");
  await testActualBuild(page, true);
  await expect
    .poll(async () => (await savedProject(page, projectId)).metadata.playScoreCompleted)
    .toBe('["sf.counter4","sf.counter-display","sf.score-controls"]');
  await expect(page.locator("[data-next-mission]")).toHaveCount(0);
  await page.getByRole("button", { name: "Keep exploring", exact: true }).click();
  await expect(page.locator("[data-ghost-cost]")).toHaveCount(0);
  await expect(page.locator("[data-next-unlock]")).toHaveCount(0);
  const enable = page.locator("[data-score-enable]");
  const reset = page.locator("[data-score-reset]");
  const clock = page.locator("[data-seq-edge-step]");
  const count = page.locator("[data-sequential-output-decimal]");
  await expect(enable).toContainText("Resume score");
  await expect(count).toHaveText("0");
  await enable.click();
  await expect(enable).toContainText("Pause score");
  await clock.click();
  await expect(count).toHaveText("1");
  await enable.click(); // Pause while CLK is already high.
  await clock.click();
  await clock.click();
  await expect(count).toHaveText("1");
  await enable.click(); // Resuming at high CLK cannot invent a rising edge.
  await expect(count).toHaveText("1");
  await clock.click();
  await clock.click();
  await expect(count).toHaveText("2");
  await enable.click();
  await reset.click(); // A synchronous reset still waits while CLK is high.
  await expect(count).toHaveText("2");
  await clock.click();
  await expect(count).toHaveText("2");
  await clock.click();
  await expect(count).toHaveText("0"); // RESET also works while paused.
  await reset.click();
  await enable.click();
  await expect(count).toHaveText("0");
  await clock.click();
  await clock.click();
  await expect(count).toHaveText("1");
  const controlsAccessibility = await new AxeBuilder({ page })
    .include("[data-seq-coach]")
    .analyze();
  expect(
    controlsAccessibility.violations.filter(
      ({ impact }) => impact === "serious" || impact === "critical",
    ),
  ).toEqual([]);
  await page.screenshot({
    path: testInfo.outputPath("score-machine-live-controls.png"),
    fullPage: true,
  });
  // A real native-file edit must revoke the current pass without rewriting
  // the history of the completed construction.
  await importBuild(page, projectId, "controls", "gated-clock");
  await testActualBuild(page, false);
  expect((await savedProject(page, projectId)).metadata.playScoreCompleted).toBe(
    '["sf.counter4","sf.counter-display","sf.score-controls"]',
  );
  await page.locator("[data-play-machine-progress]").click();
  await expect(page.locator('[data-play-machine-stage="sf.score-controls"]')).toHaveAttribute(
    "data-stage-state",
    "current",
  );
  await page.keyboard.press("Escape");
  await importBuild(page, projectId, "controls");
  await testActualBuild(page, true);
  const reviewAfterRepair = page.getByRole("button", { name: "Keep exploring", exact: true });
  if (await reviewAfterRepair.isVisible()) await reviewAfterRepair.click();
  await page.locator("[data-play-machine-progress]").click();
  await expect(page.locator('[data-play-machine-stage="sf.counter4"]')).toHaveAttribute(
    "data-stage-state",
    "tested",
  );
  await expect(page.locator('[data-play-machine-stage="sf.counter-display"]')).toHaveAttribute(
    "data-stage-state",
    "tested",
  );
  const cleared = page.locator(".cs-mission-pin__cleared");
  await expect(cleared).toBeVisible();
  expect(
    await cleared.evaluate((element) => {
      const pin = element.closest(".cs-mission-pin")!.getBoundingClientRect();
      const region = element
        .closest("[data-board-overlay-region='mission']")!
        .getBoundingClientRect();
      const message = element.getBoundingClientRect();
      return (
        element.scrollWidth <= element.clientWidth + 1 &&
        pin.left >= region.left - 1 &&
        pin.right <= region.right + 1 &&
        message.left >= region.left - 1 &&
        message.right <= region.right + 1 &&
        message.right <= pin.right + 1 &&
        message.bottom <= region.bottom + 1
      );
    }),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("score-machine-complete.png"),
    fullPage: true,
  });
  await page.locator('[data-play-machine-open="sf.counter4"]').click();
  await expect(page.locator("[data-circuit-switch]")).toHaveValue(counterId);
  await page.reload();
  await expect(page.locator("[data-circuit-switch]")).toHaveValue(counterId);
  expect((await savedProject(page, projectId)).circuitDocuments[counterId]).toEqual(
    counter.circuitDocuments[counterId],
  );
  await assertNoErrors();
});

test("Score Machine explains the journey without inventing progress or hiding the board", async ({
  page,
}, testInfo) => {
  const projectId = await startScoreMachine(page);
  await expect(page.locator("[data-postboss-coach] .cs-toast-kicker")).toHaveCount(0);
  await expect(page.locator("[data-postboss-cta]")).toHaveText("Build helper");
  await expect(page.locator("[data-score-make-chip]")).toHaveText("Make Chip");
  await expect(page.locator("[data-play-machine-test]")).toHaveText("Test goal");
  const clockCoach = page.locator("[data-seq-coach]");
  await expect(clockCoach).toContainText("advance 0–15 and wrap to 0");
  await expect(clockCoach).not.toContainText("Living Device");
  await expect(clockCoach).not.toContainText("D/Q unavailable");
  const clock = page.locator("[data-seq-edge-step]");
  const help = page.locator("[data-seq-setup]");
  await expect(clock).toBeVisible();
  await expect(help).not.toHaveAttribute("open");
  await expect(page.locator("[data-timing-blurb]")).toBeHidden();
  await expect(page.locator("[data-edge-wave-data-tick]")).toBeHidden();
  expect((await clock.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect((await clockCoach.boundingBox())!.height).toBeLessThanOrEqual(200);
  await page.screenshot({ path: testInfo.outputPath("score-machine-compact-dock.png") });
  const helpTrigger = help.locator("summary");
  await helpTrigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-timing-blurb]")).toBeVisible();
  await expect(clock).toBeVisible();
  await page.locator("[data-edge-wave-data-tick]").focus();
  await page.keyboard.press("Escape");
  await expect(help).not.toHaveAttribute("open");
  await expect(helpTrigger).toBeFocused();
  const circuitTools = page.locator("[data-circuit-tools-toggle]");
  await circuitTools.click();
  await expect(circuitTools).toHaveAttribute("aria-expanded", "true");
  await expect(clock).toBeVisible();
  await clock.click();
  await expect(clockCoach.locator(".cs-simulation-dock__edge")).toHaveText("↑");
  await circuitTools.click();
  await expect(circuitTools).toHaveAttribute("aria-expanded", "false");
  await expect(clock).toBeVisible();
  const progress = page.locator("[data-play-machine-progress]");
  await progress.focus();
  await page.keyboard.press("Enter");
  const journey = page.locator("[data-play-machine-journey]");
  await expect(journey).toHaveAttribute("open");
  await expect(page.locator('[data-play-machine-stage="sf.counter4"]')).toHaveAttribute(
    "data-stage-state",
    "current",
  );
  await expect(page.locator('[data-play-machine-stage="sf.counter-display"]')).toHaveAttribute(
    "data-stage-state",
    "ahead",
  );
  await expect(page.locator("[data-play-machine-open]")).toHaveCount(0);
  const panel = await journey.locator(".cs-machine-journey__panel").boundingBox();
  const viewport = page.viewportSize()!;
  expect(panel).not.toBeNull();
  expect(panel!.x).toBeGreaterThanOrEqual(0);
  expect(panel!.x + panel!.width).toBeLessThanOrEqual(viewport.width);
  expect(panel!.y + panel!.height).toBeLessThanOrEqual(viewport.height);
  const accessibility = await new AxeBuilder({ page })
    .include("[data-play-machine-journey]")
    .analyze();
  expect(
    accessibility.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("score-machine-journey.png"), fullPage: true });
  await page.keyboard.press("Escape");
  await expect(journey).not.toHaveAttribute("open");
  await expect(progress).toBeFocused();
  expect((await page.locator(".cs-studio-canvas").boundingBox())!.width).toBeGreaterThan(400);
  expect((await savedProject(page, projectId)).metadata.playScoreCompleted).toBeUndefined();
});
