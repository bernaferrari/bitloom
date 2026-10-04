import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { missionById, type MissionCheck } from "../lib/missions";
import { patchSession, resetStudioSession } from "../lib/studioSession";
import { resetPredGate, setActiveMissionId, setMissionCheckGate } from "../lib/predGate";
import { createMissionPanelState } from "./missionPanelState";

let rendered: RenderedSolid | undefined;
const firstCheck: MissionCheck = {
  ok: true,
  passed: 2,
  total: 2,
  rows: [],
  missingInputs: [],
  missingOutputs: [],
};

beforeEach(() => {
  resetStudioSession();
  resetPredGate(true);
  setActiveMissionId(null);
});
afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  resetStudioSession();
  resetPredGate(true);
  setActiveMissionId(null);
});

describe("mission panel result lifecycle", () => {
  it("clears a lesson's result when its check gate is reset", () => {
    setActiveMissionId("sf.blink");
    setMissionCheckGate(firstCheck);
    patchSession({ missionId: "sf.blink", check: firstCheck });
    rendered = renderSolid(() => {
      const state = createMissionPanelState({
        mission: missionById("sf.blink")!,
        check: firstCheck,
      });
      return <output>{state.effectiveCheck()?.passed ?? "untested"}</output>;
    });
    expect(rendered.container.textContent).toBe("2");
    setMissionCheckGate(null);
    expect(rendered.container.textContent).toBe("untested");
  });

  it("does not carry an old success into a newly opened lesson", () => {
    setActiveMissionId("sf.blink");
    setMissionCheckGate(firstCheck);
    rendered = renderSolid(() => {
      const state = createMissionPanelState({
        mission: missionById("sf.blink")!,
        check: firstCheck,
        predictionLocked: true,
      });
      return (
        <output>
          {state.liveMission().id}:{state.effectiveCheck()?.passed ?? "untested"}
        </output>
      );
    });
    resetPredGate(true);
    setActiveMissionId("sf.and");
    patchSession({ missionId: "sf.and", check: null, predictionLocked: false });
    expect(rendered.container.textContent).toBe("sf.and:untested");
    const nextCheck = { ...firstCheck, ok: false, passed: 1, total: 4 };
    setMissionCheckGate(nextCheck);
    expect(rendered.container.textContent).toBe("sf.and:1");
  });
});
