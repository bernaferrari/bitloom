import { describe, expect, it } from "vitest";
import { createStudioWireFinishAction } from "./studioWireFinishHost";

function baseBag(over: Record<string, unknown> = {}): object {
  return {
    localeId: () => "en",
    getBinding: () => undefined,
    getWireOrigin: () => null,
    components: () => [],
    activeLayerId: () => "L0",
    connectionVerdictCopy: () => "verdict-copy",
    orthogonalize: (a: { x: number }, b: { x: number }) => [a, b],
    setWireConnectionPreview: () => {},
    dispatchDocumentCommand: () => null,
    setWireFlash: () => {},
    wireFlashTimerRef: { get: () => 0, set: () => {} },
    clearWireOriginAndGesture: () => {},
    setWireActive: () => {},
    setWireDraft: () => {},
    setWirePreviewPts: () => {},
    setMagnet: () => {},
    track: () => {},
    simRunning: () => false,
    setSimRunning: () => {},
    runSim: () => {},
    activeMission: () => null,
    completedMissions: () => [],
    scopedMissionCheck: () => ({ ok: true }),
    setMissionCheck: () => {},
    recordFailTrace: () => {},
    setMissionCheckGate: () => {},
    setCheckEpoch: (update: (n: number) => number) => update(0),
    patchSession: () => {},
    canAwardMissionClear: () => true,
    effectiveRequirePrediction: () => false,
    getPredictionLocked: () => true,
    bossPhase: () => "living",
    enterBossStaticFinale: () => {},
    setInspectorTab: () => {},
    setRightPanelOpen: () => {},
    completeMissionFoundry: () => {},
    setStatus: () => {},
    refresh: () => {},
    ...over,
  };
}

const snap = { compId: "c1", pinId: "a", x: 10, y: 20, dir: "in" as const, width: 1 };

describe("studioWireFinishHost", () => {
  it("returns false without a binding", () => {
    const finish = createStudioWireFinishAction(baseBag());
    expect(finish(snap)).toBe(false);
  });

  it("returns false without an origin even when bound", () => {
    const finish = createStudioWireFinishAction(
      baseBag({ getBinding: () => ({}) }),
    );
    expect(finish(snap)).toBe(false);
  });
});
