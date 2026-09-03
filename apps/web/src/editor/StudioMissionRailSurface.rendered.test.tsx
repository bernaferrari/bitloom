import { afterEach, describe, expect, it, vi } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { StudioMissionRailSurface } from "./StudioMissionRailSurface";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
});

describe("StudioMissionRailSurface", () => {
  it("renders the free-play rail and routes presentation actions", () => {
    const onSupport = vi.fn();
    const onRun = vi.fn();
    rendered = renderSolid(() => (
      <StudioMissionRailSurface
        locale="en"
        activeMission={null}
        foregroundLiving={false}
        living={{
          demandLevel: 1,
          demand: {
            level: 1,
            tier: "matrix",
            resolution: 8,
            refreshHz: 15,
            colorBits: 1,
            pixelHz: 960,
            capacityNeed: 3,
          },
          device: {
            grid: 2,
            demandResolution: 8,
            cells: [{ lit: true, emitterId: "lamp", value: "1" }],
            emitterCount: 1,
            litCount: 1,
            socketsNeeded: 1,
            coverage: 1,
            coverageMet: true,
            measuredPixelHz: 960,
            flowing: true,
            capacity: 3,
            capacityNeed: 3,
            capacityOk: true,
            bottleneck: "none",
          },
          simulationRunning: false,
          demandSatisfied: true,
          guide: null,
        }}
        freePlay={{ spineComplete: false, firstLightComplete: false }}
        firstSession={{ visible: false, tourStep: 0, onboard: { dismissed: false, done: [] } }}
        curriculum={{
          completedMissionIds: [],
          activeMissionId: null,
          full: false,
          delayedPathReady: false,
          labHint: null,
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
        }}
        pathHandoff={{ visible: false, examPassed: false }}
        glossary={{ terms: [], focused: null }}
        host={{
          celebrateActive: false,
          epoch: 0,
          check: null,
          completedIds: [],
          mastery: { skills: {}, capsules: {} },
          ownership: { capsules: {}, frontier: null },
          prediction: {},
          predictionLocked: false,
          blueprintMode: false,
        }}
        actions={{
          onRunSimulation: onRun,
          onEaseDemand: vi.fn(),
          onRaiseDemand: vi.fn(),
          onOpenSupport: onSupport,
          onStartFirstLight: vi.fn(),
          onContinueBasics: vi.fn(),
          onOpenElective: vi.fn(),
          onOpenArchitecture: vi.fn(),
          onOpenResearch: vi.fn(),
          onReplayFirstLight: vi.fn(),
          onTourStepChange: vi.fn(),
          onDismissOnboarding: vi.fn(),
          onRailModeChange: vi.fn(),
          onSettingsSupportOpenChange: vi.fn(),
          onSettingsOpenChange: vi.fn(),
          onStatusChange: vi.fn(),
          onOpenMission: vi.fn(),
          onOpenRelated: vi.fn(),
          onRelatedLocked: vi.fn(),
          onCycleDifficulty: vi.fn(),
          onTakeExam: vi.fn(),
          onChoosePath: vi.fn(),
          onToggleGlossaryTerm: vi.fn(),
          onPredictionChange: vi.fn(),
          missionHost: {
            onCommitPrediction: vi.fn(),
            onToggleBlueprint: vi.fn(),
            onBlueprintSubmit: vi.fn(),
            onCheck: vi.fn(),
            onNext: vi.fn(),
            onSelect: vi.fn(),
            onReview: vi.fn(),
            onPathChosen: vi.fn(),
            onOpenArch: vi.fn(),
          },
        }}
      />
    ));

    rendered.container
      .querySelector<HTMLButtonElement>("[data-free-play-tip-support-faq]")
      ?.click();
    rendered.container.querySelector<HTMLButtonElement>("[data-living-sim-off]")?.click();

    expect(rendered.container.querySelector("[data-living-device]")).not.toBeNull();
    expect(rendered.container.querySelector("[data-free-play-rail]")).not.toBeNull();
    expect(onSupport).toHaveBeenCalledWith("emptyEndgame");
    expect(onRun).toHaveBeenCalledOnce();
  });
});
