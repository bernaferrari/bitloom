import { describe, expect, it } from "vitest";
import {
  clockNextPhase,
  ercDiagnosticsPath,
  planInputDriveToggle,
  seedDemoNotId,
} from "./studioSimRun";

describe("studio sim leftover", () => {
  it("selects the first-light NOT gate after a seed", () => {
    expect(
      seedDemoNotId([
        { id: "in", typeId: "C-INPUT" },
        { id: "not-1", typeId: "C-NOT" },
        { id: "out", typeId: "C-OUTPUT" },
      ]),
    ).toBe("not-1");
    expect(seedDemoNotId([{ id: "in", typeId: "C-INPUT" }])).toBeUndefined();
  });

  it("toggles clock phase between 0 and 1", () => {
    expect(clockNextPhase("0")).toBe("1");
    expect(clockNextPhase("1")).toBe("0");
  });

  it("routes ERC to inline, worker, or fallback", () => {
    expect(ercDiagnosticsPath(10, 10, true)).toBe("inline");
    expect(ercDiagnosticsPath(400, 100, true)).toBe("worker");
    expect(ercDiagnosticsPath(400, 100, false)).toBe("fallback");
  });

  it("plans a packed bus toggle before a scalar flip", () => {
    expect(
      planInputDriveToggle({
        packed: { id: "bus", typeId: "C-BUS8-INPUT", name: "IN" },
        currentDrive: "0",
      }),
    ).toEqual({ kind: "packed", id: "bus", name: "IN" });
    expect(
      planInputDriveToggle({
        packed: undefined,
        currentDrive: "0",
      }),
    ).toEqual({ kind: "scalar", next: "1" });
  });
});
