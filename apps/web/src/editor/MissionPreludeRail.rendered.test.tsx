import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { MissionPreludeRail } from "./MissionPreludeRail";

let rendered: RenderedSolid | undefined;
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("MissionPreludeRail", () => {
  it("keeps the living device and free-play fallback in one typed rail", () => {
    const onOpenSupport = vi.fn();
    rendered = renderSolid(() => (
      <MissionPreludeRail
        locale="en"
        activeMission={null}
        foregroundLiving={false}
        living={{
          demandLevel: 1,
          demand: { level: 1, tier: "lamp", resolution: 8, refreshHz: 30, colorBits: 1 },
          device: {
            grid: 2,
            cells: [{ lit: true, emitterId: "lamp" }],
            emitterCount: 1,
            socketsNeeded: 1,
            capacityOk: true,
            bottleneck: "none",
            capacity: 1,
            capacityNeed: 1,
            flowing: true,
            measuredPixelHz: 240,
          },
          simulationRunning: false,
          demandSatisfied: true,
          guide: null,
          onRunSimulation: vi.fn(),
          onEaseDemand: vi.fn(),
          onRaiseDemand: vi.fn(),
          onOpenSupport,
        }}
        freePlay={{
          spineComplete: false,
          firstLightComplete: false,
          onOpenSupport,
          onStartFirstLight: vi.fn(),
          onContinueBasics: vi.fn(),
          onOpenElective: vi.fn(),
          onOpenArchitecture: vi.fn(),
          onOpenResearch: vi.fn(),
          onReplayFirstLight: vi.fn(),
        }}
        firstSession={{
          visible: false,
          tourStep: 0,
          onboard: { dismissed: false, done: [] },
          onTourStepChange: vi.fn(),
          onDismissOnboarding: vi.fn(),
          onOpenSupport: vi.fn(),
        }}
        curriculum={{
          completedMissionIds: [],
          activeMissionId: null,
          full: false,
          delayedPathReady: false,
          labHint: null,
          onRailModeChange: vi.fn(),
          onSettingsSupportOpenChange: vi.fn(),
          onSettingsOpenChange: vi.fn(),
          onStatusChange: vi.fn(),
          onOpenMission: vi.fn(),
        }}
        readiness={{
          visible: false,
          model: {
            certDone: 0,
            certTotal: 1,
            hoursDone: 0,
            hoursLeft: 1,
            currentHours: 1,
            pathLabel: "Logic",
            pathHours: 1,
            pathId: null,
            readiness: 0,
            track: null,
            difficulty: null,
            failTrace: null,
            prerequisites: [],
            related: [],
            sequentialTip: false,
            gateReadiness: null,
            pathMode: null,
            mastery: [],
          },
          onOpenSupport: vi.fn(),
          onOpenRelated: vi.fn(),
          onRelatedLocked: vi.fn(),
          onCycleDifficulty: vi.fn(),
        }}
        pathHandoff={{
          visible: false,
          examPassed: false,
          onOpenSupport: vi.fn(),
          onTakeExam: vi.fn(),
          onChoosePath: vi.fn(),
        }}
        glossary={{
          terms: [],
          focused: null,
          onOpenSupport: vi.fn(),
          onToggleTerm: vi.fn(),
        }}
      />
    ));

    expect(rendered.container.querySelector("[data-living-device]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-free-play-rail]")).not.toBeNull();
    (
      rendered.container.querySelector("[data-free-play-tip-support-faq]") as HTMLButtonElement
    ).click();
    expect(onOpenSupport).toHaveBeenCalledOnce();
  });

  it("keeps active Play workload compact and immediately actionable", () => {
    rendered = renderSolid(() => (
      <MissionPreludeRail
        locale="en"
        activeMission={{ id: "sf.blink", title: "First light" } as never}
        foregroundLiving
        living={{
          demandLevel: 1,
          demand: { level: 1, tier: "lamp", resolution: 8, refreshHz: 30, colorBits: 1 },
          device: {
            grid: 2,
            cells: [{ lit: true, emitterId: "lamp" }],
            emitterCount: 1,
            socketsNeeded: 1,
            capacityOk: true,
            bottleneck: "none",
            capacity: 1,
            capacityNeed: 1,
            flowing: true,
            measuredPixelHz: 240,
            economy: {
              targetTransactions: 2,
              offeredTransactions: 1,
              acceptedTransactions: 0,
              backpressuredTransactions: 1,
              shortfallTransactions: 2,
              fulfillment: 0,
              pressure: 1,
              state: "backpressured",
              causalIds: [],
            },
          },
          simulationRunning: true,
          demandSatisfied: true,
          guide: null,
          onRunSimulation: vi.fn(),
          onEaseDemand: vi.fn(),
          onRaiseDemand: vi.fn(),
          onOpenSupport: vi.fn(),
        }}
        freePlay={{
          spineComplete: false,
          firstLightComplete: false,
          onOpenSupport: vi.fn(),
          onStartFirstLight: vi.fn(),
          onContinueBasics: vi.fn(),
          onOpenElective: vi.fn(),
          onOpenArchitecture: vi.fn(),
          onOpenResearch: vi.fn(),
          onReplayFirstLight: vi.fn(),
        }}
        firstSession={{
          visible: false,
          tourStep: 0,
          onboard: { dismissed: false, done: [] },
          onTourStepChange: vi.fn(),
          onDismissOnboarding: vi.fn(),
          onOpenSupport: vi.fn(),
        }}
        curriculum={{
          completedMissionIds: [],
          activeMissionId: null,
          full: false,
          delayedPathReady: false,
          labHint: null,
          onRailModeChange: vi.fn(),
          onSettingsSupportOpenChange: vi.fn(),
          onSettingsOpenChange: vi.fn(),
          onStatusChange: vi.fn(),
          onOpenMission: vi.fn(),
        }}
        readiness={{
          visible: false,
          model: {
            certDone: 0,
            certTotal: 1,
            hoursDone: 0,
            hoursLeft: 1,
            currentHours: 1,
            pathLabel: "Logic",
            pathHours: 1,
            pathId: null,
            readiness: 0,
            track: null,
            difficulty: null,
            failTrace: null,
            prerequisites: [],
            related: [],
            sequentialTip: false,
            gateReadiness: null,
            pathMode: null,
            mastery: [],
          },
          onOpenSupport: vi.fn(),
          onOpenRelated: vi.fn(),
          onRelatedLocked: vi.fn(),
          onCycleDifficulty: vi.fn(),
        }}
        pathHandoff={{
          visible: false,
          examPassed: false,
          onOpenSupport: vi.fn(),
          onTakeExam: vi.fn(),
          onChoosePath: vi.fn(),
        }}
        glossary={{ terms: [], focused: null, onOpenSupport: vi.fn(), onToggleTerm: vi.fn() }}
      >
        <div data-mission-panel>Mission</div>
      </MissionPreludeRail>
    ));

    const living = rendered.container.querySelector("[data-living-device]");
    expect(living?.getAttribute("data-living-device-variant")).toBe("mission");
    expect(living?.querySelector("[data-living-summary]")).not.toBeNull();
    expect(living?.querySelector("[data-demand-raise]")).not.toBeNull();
    expect(
      living?.querySelector("[data-demand-order]")?.getAttribute("data-demand-order-state"),
    ).toBe("backpressured");
    expect(living?.querySelector("[data-living-matrix]")).not.toBeNull();
    expect(living?.querySelector("[data-living-device-support-faq]")).toBeNull();
    expect(rendered.container.querySelector("[data-mission-panel]")).not.toBeNull();
  });
});
