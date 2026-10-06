import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { connectPins, placePartAtWorld, primaryShortcut } from "./helpers";

type CampaignSnapshot = Readonly<{
  current: string;
  completed: readonly string[];
  ownershipChoice?: string | null;
}>;

async function campaignSnapshot(page: Page): Promise<CampaignSnapshot | null> {
  return page.evaluate(() => {
    const key = Object.keys(localStorage).find((entry) =>
      entry.startsWith("circuit-studio.first-hour.v"),
    );
    const raw = key ? localStorage.getItem(key) : null;
    if (!raw) return null;
    return JSON.parse(raw) as CampaignSnapshot;
  });
}

async function expectCampaign(
  page: Page,
  current: string,
  completed: readonly string[],
): Promise<void> {
  await expect
    .poll(() => campaignSnapshot(page), { message: `first-hour campaign should reach ${current}` })
    .toMatchObject({ current, completed });
}

async function runCommand(page: Page, query: string, name: string): Promise<void> {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("combobox", { name: "Search commands" });
  await search.fill(query);
  await expect(dialog.getByRole("option", { name, exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await search.press("Enter");
  await expect(dialog).toBeHidden();
}

async function openMissionInspector(page: Page): Promise<void> {
  const inspector = page.locator("[data-studio-right-panel]");
  if (!(await inspector.isVisible())) {
    await page.locator("[data-dock-more]").click();
    await page.getByRole("menuitem", { name: "Inspector", exact: true }).click();
  }
  await expect(inspector).toBeVisible();
  await inspector.getByRole("combobox", { name: "Workspace tools" }).selectOption("mission");
  await expect(page.locator("[data-demand-raise]")).toBeVisible();
}

test("Play first light teaches the inverter in two beats", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("circuit-foundry.focusMode.v1", "off");
  });
  await page.reload();

  await expect(page.locator("[data-first-run]")).toBeVisible();
  await page.locator("[data-welcome-start-play]").click();
  await expect(page).toHaveURL(/\/project\//);
  const board = page.locator("[data-component-count]");
  await expect(board).toHaveAttribute("data-hydration-state", "ready");
  await expect(board).toHaveAttribute("data-component-count", "2");
  const firstAction = page.getByRole("button", { name: /wire A to Y/i });
  await expect(firstAction).toBeVisible();
  await expect(firstAction).toContainText("Connect A directly to Y, then run the machine.");
  await expect(page.locator("body")).not.toContainText(/make the light turn off|place NOT/i);

  await connectPins(page, { componentIndex: 0, pinId: "y" }, { componentIndex: 1, pinId: "a" });
  const testStructure = page.getByRole("button", { name: "Test structure" });
  await expect(testStructure).toBeVisible();
  await testStructure.click();

  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-component-count", "3");
  await expect(board).toHaveAttribute("data-document-persisted", "true");
  await expect(page.locator("[data-living-device]")).toBeVisible();
  await expect(page.locator("[data-display-readout] [data-living-matrix]")).toBeVisible();
  await expect(page.locator("[data-play-mission-goal]")).toContainText(
    "Now make the light turn off",
  );
  await expect(page.locator("[data-postboss-coach]")).toContainText("Connect A → NOT → Y");
  await expect(page.locator("[data-postboss-coach]")).not.toContainText("Place NOT");
  await expect(page.locator("[data-lab-search]")).toHaveCount(0);
  await expect(page.locator("[data-capsule-list]")).toHaveCount(0);
  const canvasBounds = await page.locator(".cs-studio-canvas").boundingBox();
  const missionBounds = await page.locator(".cs-studio-right").boundingBox();
  expect(canvasBounds).not.toBeNull();
  expect(missionBounds).not.toBeNull();
  expect(canvasBounds!.x + canvasBounds!.width).toBeLessThanOrEqual(missionBounds!.x + 1);
  const runButton = page.locator("[data-dock-run]");
  await expect(runButton).toBeVisible();
  expect(
    await runButton.evaluate((button) => {
      const rect = button.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return hit !== null && button.contains(hit);
    }),
  ).toBe(true);
  const helperBounds = await page.locator("[data-postboss-coach]").boundingBox();
  const dockBounds = await page.locator(".cs-dock").boundingBox();
  const zoomBounds = await page.locator("[data-canvas-controls]").boundingBox();
  expect(helperBounds).not.toBeNull();
  expect(dockBounds).not.toBeNull();
  expect(zoomBounds).not.toBeNull();
  expect(helperBounds!.x).toBeGreaterThanOrEqual(canvasBounds!.x);
  expect(helperBounds!.x + helperBounds!.width).toBeLessThanOrEqual(
    canvasBounds!.x + canvasBounds!.width,
  );
  expect(
    helperBounds!.y + helperBounds!.height,
    "the first-hour helper leaves the toolbar and zoom controls unobstructed",
  ).toBeLessThanOrEqual(Math.min(dockBounds!.y, zoomBounds!.y) - 8);
  expect(
    await page.locator("[data-dock-open-parts]").evaluate((button) => {
      const rect = button.getBoundingClientRect();
      return [0.1, 0.5, 0.9].every((fraction) => {
        const hit = document.elementFromPoint(
          rect.x + rect.width * fraction,
          rect.y + rect.height / 2,
        );
        return hit !== null && button.contains(hit);
      });
    }),
    "Parts keeps its full visible hit area",
  ).toBe(true);
  await page.screenshot({ path: test.info().outputPath("play-display.png") });
  await expect(page.locator("body")).toContainText(
    "Now make the light turn off when the switch is on.",
  );
  await expect(page.locator("body")).toContainText(/NOT|inversion/i);

  // Optional wiring assistance must not invent or submit a prediction.
  await page.locator("[data-postboss-cta]").click();
  await expect(board).toHaveAttribute("data-wire-count", "2");
  await expect(page.locator("[data-pred-lock]")).toBeDisabled();
  await expect(page.locator("html")).toHaveAttribute("data-pred-locked", "0");
  await expect(page.locator("[data-mission-panel] [data-pred-locked]")).toHaveCount(0);
  await expectCampaign(page, "inversion", ["first-light"]);

  await page.reload();
  await expect(board).toHaveAttribute("data-hydration-state", "ready");
  await expect(board).toHaveAttribute("data-component-count", "3");
  await expect(page.locator("body")).toContainText(
    "Now make the light turn off when the switch is on.",
  );
  await expect(page.locator("body")).not.toContainText(
    "Connect A directly to Y to turn the light on.",
  );
});

test("Play first hour records each campaign beat in order", async ({ page }) => {
  test.skip(
    test.info().project.name !== "chromium-1440x900",
    "Campaign proof uses the desktop target",
  );
  test.setTimeout(45_000);

  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("circuit-foundry.focusMode.v1", "off");
  });
  await page.reload();
  await expect(page.locator("[data-first-run]")).toBeVisible();
  await page.locator("[data-welcome-start-play]").click();
  await expect(page).toHaveURL(/\/project\//);
  const studio = page.locator("[data-component-count]");
  const canvas = page.locator("canvas.circuit-canvas");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await expect(studio).toHaveAttribute("data-wire-count", "0");

  // Beat 1 is a real board action. The campaign only advances after the
  // production mission-check hook recognizes the direct A→Y connection.
  await connectPins(page, { componentIndex: 0, pinId: "y" }, { componentIndex: 1, pinId: "a" });
  await page.getByRole("button", { name: "Test structure" }).click();
  await expectCampaign(page, "inversion", ["first-light"]);
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "0");

  // Beat 2 uses the seeded inverter board and the real prediction/check path.
  await connectPins(page, { componentIndex: 0, pinId: "y" }, { componentIndex: 1, pinId: "a" });
  await connectPins(page, { componentIndex: 1, pinId: "y" }, { componentIndex: 2, pinId: "a" });
  await expect(page.locator("[data-mission-panel]")).toHaveAttribute("data-mission-id", "sf.blink");
  await expect(page.locator("[data-pred-coach-lite]")).toBeVisible();
  // A wrong prediction must prompt reflection, not block a correct circuit.
  await expect(page.locator("[data-pred-suggest]")).toHaveCount(0);
  await expect(page.locator("[data-pred-stimulus]")).toContainText("A=0");
  await page
    .locator("[data-pred-outputs]")
    .getByRole("button", { name: "Y=0", exact: true })
    .click();
  await expect(page.locator("[data-pred-lock]")).toBeEnabled();
  await page.locator("[data-pred-lock]").click();

  // A successful inversion completion records both the causal inversion and
  // its prediction evidence; no campaign event can skip either beat.
  await expectCampaign(page, "repetition", ["first-light", "inversion", "prediction"]);
  await expect(page.locator('[data-pred-review-state="revised"]')).toBeVisible();
  await expect(page.locator("[data-pred-observed]")).toHaveText("1");
  const feedback = page.locator("[data-pred-review-feedback]");
  await expect(feedback).toBeInViewport({ ratio: 1 });
  const reviewBounds = await feedback.boundingBox();
  const displayBounds = await page.locator("[data-living-device]").boundingBox();
  expect(reviewBounds!.y + reviewBounds!.height).toBeLessThan(displayBounds!.y);
  await page.screenshot({ path: test.info().outputPath("prediction-review.png") });
  await expect(page.locator("[data-mission-cleared-toast]")).toBeVisible();
  await expect(studio).toHaveAttribute("data-component-count", "3");

  const continueBoard = page.locator("[data-play-continue-board]");
  await expect(continueBoard).toHaveText("Repeat the pattern four times");
  await expect(page.locator("[data-mission-cleared-toast] [data-next-mission]")).toHaveCount(0);
  await continueBoard.click();
  await expect(page.locator("[data-play-board-next]")).toContainText(
    "Repeat the pattern four times",
  );
  await expect(page.locator("[data-next-mission]")).toHaveCount(0);
  await expect(studio).toHaveAttribute("data-component-count", "3");

  // Repetition is visible, intentional duplication—not a workload side
  // effect. Each duplicate is made through the same keyboard action users can
  // use on a real board; the event is emitted only once a type reaches four.
  await canvas.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  for (const expectedCount of [6, 9, 12]) {
    await primaryShortcut(page, "d");
    await expect(studio).toHaveAttribute("data-component-count", String(expectedCount));
  }
  await expectCampaign(page, "make-chip", ["first-light", "inversion", "prediction", "repetition"]);
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  await expect(page.locator("[data-play-board-next]")).toContainText("Make it reusable");

  // Make Chip is the same artifact transformation used by Studio. The latest
  // duplicated pattern remains selected, so sealing it leaves the other
  // repeated copies on the parent board for the next workload beat.
  await runCommand(page, "make chip", "Make Chip from selection");
  await expect(studio).toHaveAttribute("data-stamp-mode", "1");
  await expectCampaign(page, "display-workload", [
    "first-light",
    "inversion",
    "prediction",
    "repetition",
    "make-chip",
  ]);
  await expect(page.locator("[data-circuit-switch] option")).toHaveCount(2);
  // Make Chip arms stamping for the next placement. Choose the explicit
  // select tool before editing an input for the workload run. Dismiss the
  // completion card so the board receives the next pointer gesture.
  const keepReviewing = page.locator("[data-keep-reviewing]");
  if (await keepReviewing.isVisible()) await keepReviewing.click();
  await page.locator('[data-dock-tool="select"]').click();
  await expect(studio).toHaveAttribute("data-stamp-mode", "0");

  // The queued simulation is the real transaction-backed workload adapter:
  // it only advances once a canonical sink transition is accepted with a
  // causal id. Follow the workload goal to its real Run control and observe the
  // persisted campaign transition rather than toggling storage in the test.
  const observed = JSON.parse(
    (await studio.getAttribute("data-observed-values")) ?? "[]",
  ) as Array<{ id?: string; typeId?: string; value?: string }>;
  const inputId = observed.find((entry) => entry.typeId === "C-INPUT")?.id;
  if (!inputId) throw new Error("Play workload board did not expose an input");
  await page.locator("[data-dock-open-parts]").click();
  await page.locator('[data-left-panel="layers"]').click();
  await page.locator(`[data-object-component="${inputId}"]`).click();
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent("circuit-studio:toggle-selected-input")),
  );
  await expectCampaign(page, "display-workload", [
    "first-light",
    "inversion",
    "prediction",
    "repetition",
    "make-chip",
  ]);
  await page.locator('[data-play-campaign-action="display-workload"]').click();
  const workloadRun = page.locator("[data-living-run]");
  await expect(workloadRun).toBeVisible();
  await expect(workloadRun).toBeFocused();
  await expectCampaign(page, "display-workload", [
    "first-light",
    "inversion",
    "prediction",
    "repetition",
    "make-chip",
  ]);
  await workloadRun.click();
  await expectCampaign(page, "display-pressure", [
    "first-light",
    "inversion",
    "prediction",
    "repetition",
    "make-chip",
    "display-workload",
  ]);
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent("circuit-studio:toggle-selected-input")),
  );
  await page.locator("[data-dock-run]").click();
  const hud = page.locator("[data-throughput-hud]");
  await expect(hud).toBeAttached();
  await expectCampaign(page, "display-pressure", [
    "first-light",
    "inversion",
    "prediction",
    "repetition",
    "make-chip",
    "display-workload",
  ]);

  // Raising Demand exposes a sixteen-pixel frame order. The click itself cannot
  // advance the campaign: the existing three output lanes must visibly fail,
  // then a real board redesign must fill the finite order.
  await page.getByRole("button", { name: "First hour · 6/8 · Raise display demand" }).click();
  const demand = page.locator("[data-demand-raise]");
  await expect(demand).toBeVisible();
  await expect(demand).toBeFocused();
  const demandPanel = page.locator("[data-living-device][data-demand-level]");
  const beforeDemand = await demandPanel.getAttribute("data-demand-level");
  await demand.click();
  await expect(demandPanel).not.toHaveAttribute("data-demand-level", beforeDemand!);
  await expectCampaign(page, "display-pressure", [
    "first-light",
    "inversion",
    "prediction",
    "repetition",
    "make-chip",
    "display-workload",
  ]);
  await page.locator("[data-dock-run]").click();
  await expect(page.locator("[data-demand-order]")).toHaveAttribute(
    "data-demand-order-state",
    "backpressured",
  );
  const metricsDisclosure = page.locator(".cs-board-metrics-disclosure");
  await expect(metricsDisclosure).not.toHaveAttribute("open");
  await metricsDisclosure.locator("summary").click();
  const causal = page.locator("[data-throughput-causal]");
  await expect(causal).toBeVisible();
  await causal.getByRole("button").first().click();
  await expect(page.locator("[data-causal-chain]")).toBeVisible();
  await expect(page.locator("[data-causal-chain]")).toContainText(/target|accepted|backpressure/i);
  await metricsDisclosure.locator("summary").click();
  await expect(causal).toBeHidden();

  // Add thirteen independently driven timed inverter lanes to the three
  // existing settled outputs. This grows the board to sixteen settled lanes,
  // so the frame succeeds because the machine grew—not because the dial moved.
  // Every source is explicitly driven through the visible selection/toggle
  // action; a defined binary source is part of a valid lane, not an X/Z default.
  for (let lane = 0; lane < 13; lane += 1) {
    const inputId = await placePartAtWorld(page, "C-INPUT", 800, 80 + lane * 48);
    const leftRail = page.locator("[data-studio-left-panel]");
    if (!(await leftRail.isVisible())) await page.locator("[data-dock-open-parts]").click();
    await expect(leftRail).toBeVisible();
    await page.locator('[data-left-panel="layers"]').click();
    const inputRow = page.locator(`[data-object-component="${inputId}"]`);
    await inputRow.click();
    await expect(inputRow).toHaveAttribute("aria-selected", "true");
    await page.evaluate(() =>
      window.dispatchEvent(new CustomEvent("circuit-studio:toggle-selected-input")),
    );
    await expect
      .poll(async () => {
        const observed = JSON.parse(
          (await studio.getAttribute("data-observed-values")) ?? "[]",
        ) as Array<{ id?: string; value?: string }>;
        return observed.find((component) => component.id === inputId)?.value;
      })
      .toMatch(/^[01]$/);

    const notId = await placePartAtWorld(page, "C-NOT", 880, 80 + lane * 48);
    const outputId = await placePartAtWorld(page, "C-OUTPUT", 960, 80 + lane * 48);
    const parts = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as Array<{
      id?: string;
      typeId?: string;
    }>;
    const inputIndex = parts.findIndex(({ id }) => id === inputId);
    const notIndex = parts.findIndex(({ id }) => id === notId);
    const outputIndex = parts.findIndex(({ id }) => id === outputId);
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
  }
  await page.locator("[data-dock-run]").click();
  await expect
    .poll(
      async () => {
        const observed = JSON.parse(
          (await studio.getAttribute("data-observed-values")) ?? "[]",
        ) as Array<{ typeId?: string; value?: string }>;
        return observed.filter(
          ({ typeId, value }) => typeId === "C-OUTPUT" && (value === "0" || value === "1"),
        ).length;
      },
      { message: "sixteen direct display outputs should be binary after lane construction" },
    )
    .toBeGreaterThanOrEqual(16);
  // Stimulate a fresh modeled frame after the redesign. Re-select the
  // original defined source, toggle it, and immediately run so this assertion
  // cannot pass by reusing the prior 3/16 evidence snapshot.
  const finalLeftRail = page.locator("[data-studio-left-panel]");
  if (!(await finalLeftRail.isVisible())) await page.locator("[data-dock-open-parts]").click();
  await expect(finalLeftRail).toBeVisible();
  await page.locator('[data-left-panel="layers"]').click();
  const finalParts = JSON.parse(
    (await studio.getAttribute("data-observed-values")) ?? "[]",
  ) as Array<{ id?: string; typeId?: string }>;
  const finalInputId = finalParts.some(({ id }) => id === inputId)
    ? inputId
    : finalParts.findLast(({ typeId }) => typeId === "C-INPUT")?.id;
  if (!finalInputId) throw new Error("No defined display lane input remained after redesign");
  const originalInput = page.locator(`[data-object-component="${finalInputId}"]`);
  let selectedFinalInputId = finalInputId;
  if (await originalInput.count()) {
    await originalInput.click();
    await expect(originalInput).toHaveAttribute("aria-selected", "true");
  } else {
    // The Layers list virtualizes older rows after the 16-lane build. Select a
    // visible input row as the equivalent fresh defined source when the
    // original row is outside the rendered window.
    const visibleInput = page
      .locator("[data-object-component]")
      .filter({ hasText: /INPUT/ })
      .last();
    await visibleInput.click();
    await expect(visibleInput).toHaveAttribute("aria-selected", "true");
    selectedFinalInputId =
      (await visibleInput.getAttribute("data-object-component")) ?? finalInputId;
  }
  await page.evaluate(() =>
    window.dispatchEvent(new CustomEvent("circuit-studio:toggle-selected-input")),
  );
  await expect
    .poll(async () => {
      const observed = JSON.parse(
        (await studio.getAttribute("data-observed-values")) ?? "[]",
      ) as Array<{ id?: string; value?: string }>;
      return observed.find((component) => component.id === selectedFinalInputId)?.value;
    })
    .toMatch(/^[01]$/);
  await page.locator("[data-dock-run]").click();
  await openMissionInspector(page);
  await expect(page.locator("[data-demand-order]")).toHaveAttribute(
    "data-demand-order-state",
    "flowing",
  );
  await expectCampaign(page, "ownership", [
    "first-light",
    "inversion",
    "prediction",
    "repetition",
    "make-chip",
    "display-workload",
    "display-pressure",
  ]);

  // Ownership is a real player decision, not a terminal label. Choosing a
  // visual machine completes the first-hour record and launches its concrete
  // counter/timing path over the same project and simulator.
  const projectId = new URL(page.url()).pathname.split("/").at(-1)!;
  const firstCircuitId = await page.locator("[data-circuit-switch]").inputValue();
  const firstMachine = await page.evaluate(
    ({ projectId, firstCircuitId }) =>
      JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId].circuitDocuments[
        firstCircuitId
      ],
    { projectId, firstCircuitId },
  );
  await page.locator("[data-play-direction-trigger]").click();
  await page.locator('[data-play-direction="visual"]').click();
  await expectCampaign(page, "ownership", [
    "first-light",
    "inversion",
    "prediction",
    "repetition",
    "make-chip",
    "display-workload",
    "display-pressure",
    "ownership",
  ]);
  await expect.poll(() => campaignSnapshot(page)).toMatchObject({ ownershipChoice: "visual" });
  await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter4");

  const preservedProject = await page.evaluate(
    (projectId) => JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId],
    projectId,
  );
  expect(preservedProject.circuitDocuments[firstCircuitId].components).toEqual(
    firstMachine.components,
  );
  expect(preservedProject.circuitDocuments[firstCircuitId].wires).toEqual(firstMachine.wires);
  expect(preservedProject.circuits.length).toBeGreaterThanOrEqual(3); // first machine, chip, next machine
  expect(await page.locator("[data-circuit-switch]").inputValue()).not.toBe(firstCircuitId);

  // Ownership is durable: a refresh must reopen the selected machine rather
  // than restarting the Play first-light onboarding mission.
  await page.reload();
  await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter4");
  // Continue from the organically earned campaign state, without inventing
  // certification completions to make the visual path available.
  await page.locator("[data-postboss-cta]").click();
  await expect(page.locator("[data-component-count]")).toHaveAttribute(
    "data-component-count",
    "16",
  );
  await page.locator("[data-more-menu]").click();
  await page.getByRole("menuitem", { name: "Mission", exact: true }).click();
  await expect(page.locator("[data-pred-lock]")).toHaveCount(0);
  await page.locator("canvas.circuit-canvas").focus();
  await primaryShortcut(page, "a");
  await runCommand(page, "make chip", "Make Chip from selection");
  await page.locator('[data-dock-tool="select"]').click();
  await page.locator("[data-seq-edge-step]").click();
  await expect(page.locator("[data-next-mission]")).toContainText("Give it a display");
  await page.locator("[data-next-mission]").click();
  await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter-display");
  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-component-count", "7");
  await expect
    .poll(async () =>
      page.evaluate(
        ({ projectId, firstCircuitId }) =>
          JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId]
            .circuitDocuments[firstCircuitId],
        { projectId, firstCircuitId },
      ),
    )
    .toEqual(preservedProject.circuitDocuments[firstCircuitId]);
});

for (const direction of [
  ["visual", "sf.counter4"],
  ["sound", "sf.pwm2"],
  ["programmable", "sf.rv32i-sum"],
] as const) {
  test(`Play ownership ${direction[0]} launches and survives reload`, async ({ page }) => {
    test.setTimeout(60_000);
    test.skip(
      test.info().project.name !== "chromium-1440x900",
      "Ownership direction coverage uses the desktop target",
    );

    await page.goto("/");
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("circuit-foundry.focusMode.v1", "off");
    });
    await page.reload();
    await page.locator("[data-welcome-start-play]").click();
    await expect(page).toHaveURL(/\/project\//);

    const projectId = new URL(page.url()).pathname.split("/").at(-1);
    if (!projectId) throw new Error("Play did not create a project id");
    const completed = [
      "first-light",
      "inversion",
      "prediction",
      "repetition",
      "make-chip",
      "display-workload",
      "display-pressure",
    ];
    await page.evaluate(
      ({ projectId, completed }) => {
        localStorage.setItem(
          `circuit-studio.first-hour.v3:${projectId}`,
          JSON.stringify({
            version: 3,
            current: "ownership",
            completed,
            ownershipChoice: null,
            displayPressureObserved: true,
          }),
        );
      },
      { projectId, completed },
    );
    await page.reload();
    await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
    const switcher = page.locator("[data-circuit-switch]");
    const firstCircuitId = await switcher.inputValue();
    await expect(page.locator("[data-component-count]")).toHaveAttribute(
      "data-document-persisted",
      "true",
    );
    const firstMachine = await page.evaluate(
      ({ projectId, firstCircuitId }) =>
        JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId].circuitDocuments[
          firstCircuitId
        ],
      { projectId, firstCircuitId },
    );

    await page.locator("[data-play-direction-trigger]").click();
    await page.locator(`[data-play-direction="${direction[0]}"]`).click();
    await expectCampaign(page, "ownership", [...completed, "ownership"]);
    await expect
      .poll(() => campaignSnapshot(page))
      .toMatchObject({
        ownershipChoice: direction[0],
      });
    await expect(page.locator("html")).toHaveAttribute("data-session-mid", direction[1]);
    const nextCircuitId = await switcher.inputValue();
    expect(nextCircuitId).not.toBe(firstCircuitId);
    const savedFirstMachine = await page.evaluate(
      ({ projectId, firstCircuitId }) =>
        JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId].circuitDocuments[
          firstCircuitId
        ],
      { projectId, firstCircuitId },
    );
    expect(savedFirstMachine.components).toEqual(firstMachine.components);
    expect(savedFirstMachine.wires).toEqual(firstMachine.wires);
    if (direction[0] === "visual") {
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-component-count",
        "5",
      );
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-document-persisted",
        "true",
      );
    }

    await page.reload();
    await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-session-mid", direction[1]);
    await expect
      .poll(() => campaignSnapshot(page))
      .toMatchObject({
        current: "ownership",
        completed: [...completed, "ownership"],
        ownershipChoice: direction[0],
      });
    await switcher.selectOption(firstCircuitId);
    await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
    await expect(page.locator("[data-component-count]")).toHaveAttribute(
      "data-component-count",
      String(firstMachine.components.length),
    );
    await expect(page.locator("html")).toHaveAttribute("data-session-mid", "");
    await page.reload();
    await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
    await expect(switcher).toHaveValue(firstCircuitId);
    await expect(page.locator("[data-component-count]")).toHaveAttribute(
      "data-component-count",
      String(firstMachine.components.length),
    );
    await expect(page.locator("html")).toHaveAttribute("data-session-mid", "");
    await switcher.selectOption(nextCircuitId);
    await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-session-mid", direction[1]);
    if (direction[0] === "visual") {
      await expect(page.locator("html")).toHaveAttribute("data-pred-locked", "1");
      await page.locator("[data-postboss-cta]").click();
      await expect(page.locator("[data-component-count]")).not.toHaveAttribute(
        "data-wire-count",
        "0",
      );
      await expect(page.locator("html")).toHaveAttribute("data-pred-locked", "1");
      await page.locator("[data-more-menu]").click();
      await page.getByRole("menuitem", { name: "Mission", exact: true }).click();
      await expect(page.locator("[data-pred-lock]")).toHaveCount(0);
      await expect(page.locator("html")).toHaveAttribute("data-pred-locked", "1");
      const clock = page.locator("[data-seq-edge-step]");
      await expect(clock).toBeVisible();
      await expect(clock).toHaveText("Step clock");
      const bounds = await clock.boundingBox();
      expect(bounds?.height).toBeGreaterThanOrEqual(44);
      await expect(page.locator("[data-seq-add-clock]")).toBeHidden();
      const setup = page.locator("[data-seq-setup] summary");
      await setup.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("[data-seq-add-clock]")).toBeVisible();
      await page.keyboard.press("Enter");
      await expect(page.locator("[data-seq-add-clock]")).toBeHidden();
      const metricsPanel = page.locator(".cs-board-metrics-disclosure");
      const metricsToggle = metricsPanel.locator("summary");
      await expect(metricsPanel).not.toHaveAttribute("open");
      await expect(metricsToggle).toContainText("Metrics");
      await expect(metricsToggle).toContainText("Build requirement");
      await expect(page.locator("[data-truth-progress]")).toContainText("33/33");
      await expect(page.locator("[data-fail-coach]")).toBeVisible();
      await metricsToggle.focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("[data-budget-strip]")).toBeVisible();
      await expect(page.locator("[data-budget-strip]")).toContainText("Delay score");
      await expect(page.locator("[data-budget-strip]")).toContainText("Test33/33");
      await page.screenshot({ path: test.info().outputPath("counter-metrics-open.png") });
      await page.keyboard.press("Enter");
      await expect(page.locator("[data-budget-strip]")).toBeHidden();
      await page.locator("[data-zoom-fit]").click();
      const output = page.locator("[data-sequential-output-decimal]");
      await expect(output).toHaveText("0");
      for (let count = 1; count <= 16; count++) {
        await clock.click();
        await expect(output).toHaveText(String(count % 16));
        await clock.click();
        await expect(output).toHaveText(String(count % 16));
      }

      await page.screenshot({ path: test.info().outputPath("counter-clock-controls.png") });
      const unlockNotice = page.locator("[data-next-unlock]");
      if (await unlockNotice.isVisible()) {
        await expect(unlockNotice.locator("[data-unlock-details]")).not.toHaveAttribute("open");
        await unlockNotice.locator(".cs-unlock-dismiss").click();
        await clock.click();
        await clock.click();
        await expect(unlockNotice).toBeHidden();
        // Return the counter to zero before the reusable-chip assertions.
        for (let count = 1; count < 16; count++) {
          await clock.click();
          await clock.click();
        }
        await expect(output).toHaveText("0");
      }
      await page.locator("[data-more-menu]").click();
      await page.getByRole("menuitem", { name: "Use light theme", exact: true }).click();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      const lightGuidance = await new AxeBuilder({ page })
        .include("[data-truth-progress]")
        .withRules(["color-contrast"])
        .analyze();
      expect(lightGuidance.violations).toEqual([]);
      await page.screenshot({ path: test.info().outputPath("counter-light.png") });
      await page.locator("[data-more-menu]").click();
      await page.getByRole("menuitem", { name: "Use dark theme", exact: true }).click();
      const tools = page.locator("[data-circuit-tools-toggle]");
      await tools.click();
      // Browsing tools preserves access to the running experiment.
      await expect(clock).toBeInViewport();
      await clock.click({ trial: true });
      await expect(tools).toHaveAttribute("aria-expanded", "true");
      await tools.click();
      await expect(clock).toBeVisible();
      for (const viewport of [
        { width: 1024, height: 768 },
        { width: 800, height: 1280 },
      ]) {
        await page.setViewportSize(viewport);
        await page.locator("[data-zoom-fit]").click();
        await expect(clock).toBeInViewport();
        const clockPanel = await page.locator("[data-seq-coach]").boundingBox();
        const nextAction = await page.locator(".cs-next-action-wrap").boundingBox();
        if (clockPanel && nextAction)
          expect(clockPanel.y + clockPanel.height).toBeLessThanOrEqual(nextAction.y);
        // Trial clicks check that another floating panel does not intercept the clock.
        await clock.click({ trial: true });
        await page.screenshot({
          path: test.info().outputPath(`counter-clock-${viewport.width}.png`),
        });
      }

      await page.setViewportSize({ width: 1440, height: 900 });
      await page.locator("canvas.circuit-canvas").focus();
      await primaryShortcut(page, "a");
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-selection-count",
        "16",
      );
      await runCommand(page, "make chip", "Make Chip from selection");
      await expect(page.locator("[data-component-count]")).toHaveAttribute("data-stamp-mode", "1");
      await page.locator('[data-dock-tool="select"]').click();
      await expect(output).toHaveText("0");
      for (let count = 1; count <= 16; count++) {
        await clock.click();
        await expect(output).toHaveText(String(count % 16));
        await clock.click();
        await expect(output).toHaveText(String(count % 16));
      }
      await test.info().attach("folded-counter-check", {
        body: JSON.stringify(await page.evaluate(() => Reflect.get(globalThis, "__csSessionData"))),
        contentType: "application/json",
      });
      await expect(page.locator("html")).toHaveAttribute("data-session-ok", "1");
      await expect(page.locator("[data-next-mission]")).toContainText("Give it a display");
      await page.screenshot({ path: test.info().outputPath("counter-reusable-chip.png") });
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-component-count",
        "6",
      );
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-document-persisted",
        "true",
      );
      await page.reload();
      await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-component-count",
        "6",
      );
      await clock.click();
      await expect(output).toHaveText("1");
      await clock.click();
      await expect(output).toHaveText("1");
      await page.getByRole("button", { name: "Next", exact: true }).click();
      await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter-display");
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-component-count",
        "7",
      );
      await expect(
        page.getByRole("button", { name: /^Give it a display Connect Q3/ }),
      ).toBeVisible();
      await page.reload();
      await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter-display");
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-component-count",
        "7",
      );
      await page.locator("[data-zoom-reset]").click();
      await expect(page.locator("[data-zoom-reset]")).toHaveText("100%");
      for (let bit = 0; bit < 4; bit++) {
        const board = page.locator("[data-pin-screen-positions]");
        const pins: Array<{ pinId: string; dir: string; x: number; y: number }> = JSON.parse(
          (await board.getAttribute("data-pin-screen-positions")) ?? "[]",
        );
        const from = pins.find((pin) => pin.pinId === `q${bit}` && pin.dir === "out")!;
        const to = pins.find((pin) => pin.pinId === `d${bit}` && pin.dir === "in")!;
        expect(from).toBeDefined();
        expect(to).toBeDefined();
        const canvas = (await page.locator("canvas.circuit-canvas").boundingBox())!;
        const before = Number(await board.getAttribute("data-wire-count"));
        await page.mouse.move(canvas.x + from.x, canvas.y + from.y);
        await page.mouse.down();
        await expect(board).toHaveAttribute("data-wire-gesture", "direct");
        await page.mouse.move(canvas.x + to.x, canvas.y + to.y, { steps: 8 });
        await page.mouse.up();
        await expect(board).toHaveAttribute("data-wire-count", String(before + 1));
      }
      await clock.click();
      await expect(page.locator("html")).toHaveAttribute("data-session-ok", "1");
      await expect(page.locator("[data-next-mission]")).toContainText("Take control");
      await page.getByRole("button", { name: "Keep exploring", exact: true }).click();
      await page.locator("canvas.circuit-canvas").focus();
      await page.keyboard.press("Shift+f");
      const liveHex = () =>
        page.evaluate(() => {
          const snapshot = Reflect.get(globalThis, "__csDebugBoard")();
          return snapshot.sceneComps.find((component: { t: string }) => component.t === "C-HEXDIG")
            ?.hexDigit;
        });
      await expect.poll(liveHex).toBe("1");
      await clock.click();
      for (let count = 2; count <= 16; count++) {
        await clock.click();
        await expect.poll(liveHex).toBe((count % 16).toString(16).toUpperCase());
        await clock.click();
        await expect.poll(liveHex).toBe((count % 16).toString(16).toUpperCase());
        if (count === 15)
          await page.screenshot({ path: test.info().outputPath("counter-live-display.png") });
      }
      await page.locator("[data-play-machine-progress]").click();
      await expect(page.locator("[data-play-machine-continue]")).toContainText("Take control");
      await page.keyboard.press("Escape");
      const displayCircuitId = await switcher.inputValue();
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-document-persisted",
        "true",
      );
      await switcher.selectOption(nextCircuitId);
      await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter4");
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-component-count",
        "6",
      );
      await switcher.selectOption(displayCircuitId);
      await page.reload();
      await expect(page.locator("[data-hydration-state=ready]")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.counter-display");
      await expect(page.locator("[data-component-count]")).toHaveAttribute("data-wire-count", "9");
      await clock.click();
      await expect.poll(liveHex).toBe("1");
      await page.locator("[data-play-machine-progress]").click();
      await page.locator("[data-play-machine-continue]").click();
      await expect(page.locator("html")).toHaveAttribute("data-session-mid", "sf.score-controls");
      await expect(page.locator("[data-component-count]")).toHaveAttribute(
        "data-component-count",
        "9",
      );
    }
  });
}
