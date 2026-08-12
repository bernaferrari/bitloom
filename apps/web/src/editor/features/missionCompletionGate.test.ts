import { describe, expect, it } from "vitest";
import { resolveMissionCompletionGate } from "./missionCompletionGate";

const base = {
  hierarchyOk: true,
  hierarchyMessage: "Hierarchy failed",
  cmosRequired: false,
  cmosSatisfied: true,
  cmosMessage: "Open CMOS",
};

describe("resolveMissionCompletionGate", () => {
  it("prioritizes hierarchy failures", () => {
    expect(
      resolveMissionCompletionGate({
        ...base,
        hierarchyOk: false,
        cmosRequired: true,
        cmosSatisfied: false,
      }),
    ).toEqual({
      kind: "hierarchy",
      message: "Hierarchy failed",
      focus: "mission",
    });
  });

  it("requires CMOS inspection only for the certification capsule", () => {
    expect(
      resolveMissionCompletionGate({ ...base, cmosRequired: true, cmosSatisfied: false }),
    ).toEqual({
      kind: "cmos",
      message: "Open CMOS",
      focus: "props",
    });
  });

  it("allows completion after both gates pass", () => {
    expect(resolveMissionCompletionGate(base)).toEqual({ kind: "ok" });
  });
});
