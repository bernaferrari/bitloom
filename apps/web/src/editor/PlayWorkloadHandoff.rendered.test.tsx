import { createEmptyProject } from "@signal-foundry/project-model";
import { createSignal, Show } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { demandProfile } from "../lib/demandDial";
import { FIRST_HOUR_CAMPAIGN_ID, loadFirstHourCampaign } from "../lib/firstHourCampaign";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { recordFirstHourEvent, recordFirstHourWorkload } from "./firstHourCampaignOwner";
import { LivingDevicePanel } from "./LivingDevicePanel";
import { DeferredStudioDesignRailSection, openPlayWorkloadContext } from "./playDemandNavigation";
import { StudioExperienceChrome } from "./StudioExperienceChrome";

let rendered: RenderedSolid | undefined;
const originalScroll = HTMLElement.prototype.scrollIntoView;
beforeEach(() => {
  localStorage.clear();
  vi.spyOn(DeferredStudioDesignRailSection, "preload").mockResolvedValue({ default: () => null });
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
});
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
  if (originalScroll)
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: originalScroll,
    });
  else delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView;
});

describe("first-hour workload handoff", () => {
  it("opens the real display and focuses its delayed Run without advancing until the explicit workload", async () => {
    const project = createEmptyProject({ name: "First machine" });
    project.metadata = { experience: "play", playCampaign: FIRST_HOUR_CAMPAIGN_ID };
    const recorder = {
      projectId: project.id,
      experience: "play",
      campaignId: FIRST_HOUR_CAMPAIGN_ID,
      storage: localStorage,
    };
    for (const event of [
      "direct-wire",
      "inversion-wired",
      "prediction-made",
      "pattern-repeated",
      "chip-made",
    ] as const)
      recordFirstHourEvent(recorder, event);
    const [open, setOpen] = createSignal(false),
      [mounted, setMounted] = createSignal(false);
    const setInspectorTab = vi.fn();
    const onRun = vi.fn(() =>
      recordFirstHourWorkload(recorder, {
        accepted: 1,
        acceptedTransactions: [{ causalId: "explicit-run:pixel0" }],
      }),
    );
    const onRaise = vi.fn();
    rendered = renderSolid(() => (
      <div class="cs-studio">
        <StudioExperienceChrome
          project={project}
          shell={{
            props: {
              project,
              circuitId: project.circuits[0]!.id,
              circuitName: "Main",
              onSelectCircuit: vi.fn(),
            },
            localeId: () => "en",
            choosePlayDirection: vi.fn(async () => {}),
            setInspectorTab,
            setRightPanelOpen: setOpen,
            activeMission: () => null,
            missionCheck: () => null,
            goNextMission: vi.fn(),
            runMissionCheck: vi.fn(),
          }}
        />
        <Show when={open() && mounted()}>
          <aside data-studio-right-panel>
            <LivingDevicePanel
              locale="en"
              variant="mission"
              demandLevel={1}
              demand={demandProfile(1)}
              device={{
                grid: 1,
                cells: [{ lit: true, emitterId: "Y" }],
                emitterCount: 1,
                socketsNeeded: 1,
                capacityOk: true,
                capacity: 1,
                capacityNeed: 1,
                flowing: true,
                bottleneck: "none",
                measuredPixelHz: 60,
              }}
              simulationRunning
              demandSatisfied
              guide={null}
              onRunSimulation={onRun}
              onEaseDemand={vi.fn()}
              onRaiseDemand={onRaise}
              onOpenSupport={vi.fn()}
            />
          </aside>
        </Show>
      </div>
    ));
    const before = loadFirstHourCampaign(project.id, localStorage);
    const progress = rendered.container.querySelector<HTMLButtonElement>(
      '[data-play-campaign-action="display-workload"]',
    )!;
    progress.focus();
    progress.click();
    await vi.waitFor(() => expect(open()).toBe(true));
    expect(setInspectorTab).toHaveBeenCalledExactlyOnceWith("mission");
    expect(rendered.container.querySelector("[data-living-run]")).toBeNull();
    expect(document.activeElement).toBe(progress);
    expect(loadFirstHourCampaign(project.id, localStorage)).toEqual(before);
    expect(onRun).not.toHaveBeenCalled();

    setMounted(true);
    await Promise.resolve();
    await Promise.resolve();
    const run = rendered.container.querySelector<HTMLButtonElement>("[data-living-run]")!;
    expect(document.activeElement).toBe(run);
    expect(run.hasAttribute("data-living-sim-off")).toBe(false);
    expect(onRun).not.toHaveBeenCalled();
    expect(loadFirstHourCampaign(project.id, localStorage)).toEqual(before);
    run.click();
    expect(onRun).toHaveBeenCalledOnce();
    expect(loadFirstHourCampaign(project.id, localStorage).current).toBe("display-pressure");

    rendered.container
      .querySelector<HTMLButtonElement>('[data-play-campaign-action="display-pressure"]')!
      .click();
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(rendered!.container.querySelector("[data-demand-raise]")),
    );
    expect(onRaise).not.toHaveBeenCalled();
    expect(onRun).toHaveBeenCalledOnce();
    expect(loadFirstHourCampaign(project.id, localStorage).current).toBe("display-pressure");
  });

  it("does not take focus or reopen the panel when the user moves on during a cold load", async () => {
    let finishLoad!: () => void;
    vi.mocked(DeferredStudioDesignRailSection.preload).mockImplementation(
      () =>
        new Promise((resolve) => {
          finishLoad = () => resolve({ default: () => null });
        }),
    );
    rendered = renderSolid(() => (
      <div class="cs-studio">
        <button type="button">Goal</button>
        <button type="button">Next control</button>
      </div>
    ));
    const buttons = rendered.container.querySelectorAll<HTMLButtonElement>("button");
    buttons[0]!.focus();
    const ports = { setInspectorTab: vi.fn(), setRightPanelOpen: vi.fn() };
    const opening = openPlayWorkloadContext(ports);
    buttons[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
    buttons[1]!.focus();
    finishLoad();
    await opening;
    expect(document.activeElement).toBe(buttons[1]);
    expect(ports.setInspectorTab).not.toHaveBeenCalled();
    expect(ports.setRightPanelOpen).not.toHaveBeenCalled();
  });
});
