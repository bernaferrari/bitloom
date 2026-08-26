import { describe, expect, it } from "vitest";
import { evaluateMissionFoundryGate } from "./missionCompletionApply";

describe("evaluateMissionFoundryGate", () => {
  it("blocks hierarchy failures on the mission tab and plays the fail pulse", () => {
    const result = evaluateMissionFoundryGate({
      hierarchyOk: false,
      hierarchyMessage: "too many gates",
      cmosRequired: false,
      cmosSatisfied: true,
      cmosStatusMessage: "open CMOS first",
      cmosToast: "open CMOS depth",
      rowCount: 4,
    });

    expect(result.kind).toBe("blocked");
    if (result.kind !== "blocked") return;
    expect(result.focus).toBe("mission");
    expect(result.playFailPulse).toBe(true);
    expect(result.focusCmosForge).toBe(false);
    expect(result.status).toBe("too many gates");
    expect(result.failure.message).toBe("too many gates");
    expect(result.failure.ok).toBe(false);
    expect(result.failure.total).toBe(4);
  });

  it("blocks CMOS failures on the properties tab with the toast copy", () => {
    const result = evaluateMissionFoundryGate({
      hierarchyOk: true,
      hierarchyMessage: "",
      cmosRequired: true,
      cmosSatisfied: false,
      cmosStatusMessage: "open CMOS first",
      cmosToast: "open CMOS depth",
      rowCount: 2,
    });

    expect(result.kind).toBe("blocked");
    if (result.kind !== "blocked") return;
    expect(result.focus).toBe("props");
    expect(result.playFailPulse).toBe(false);
    expect(result.focusCmosForge).toBe(true);
    expect(result.status).toBe("open CMOS first");
    expect(result.failure.message).toBe("open CMOS depth");
  });

  it("lets a passing gate through without a failure view", () => {
    expect(
      evaluateMissionFoundryGate({
        hierarchyOk: true,
        hierarchyMessage: "",
        cmosRequired: true,
        cmosSatisfied: true,
        cmosStatusMessage: "open CMOS first",
        cmosToast: "open CMOS depth",
        rowCount: 2,
      }),
    ).toEqual({ kind: "ok" });
  });
});
