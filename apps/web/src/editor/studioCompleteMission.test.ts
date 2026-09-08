import { getStudioSession } from "../lib/studioSession";
import { describe, expect, it } from "vitest";
import {
  applyFoundryBlocked,
  hierarchyGateForClear,
  persistStudioLabHint,
} from "./studioCompleteMission";

describe("studio complete mission", () => {
  it("treats a hierarchy lookup failure as an open gate", () => {
    expect(hierarchyGateForClear("sf.and", { gates: 1, modules: 0 }, null, "en")).toEqual({
      ok: true,
      message: "",
    });
  });

  it("writes and clears the lab-hint session key", () => {
    const store = new Map<string, string>();
    const storage = {
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };
    persistStudioLabHint(storage, "p1", { stageId: "s1", stepId: "sf.and" });
    expect(store.get("cs:labHint:p1")).toContain("sf.and");
    persistStudioLabHint(storage, "p1", null);
    expect(store.has("cs:labHint:p1")).toBe(false);
  });

  it("applies a blocked hierarchy gate to inspector and fail pulse", () => {
    const events: string[] = [];
    applyFoundryBlocked(
      {
        kind: "blocked",
        focus: "mission",
        status: "fold first",
        playFailPulse: true,
        focusCmosForge: false,
        failure: {
          ok: false,
          completionBlocked: "hierarchy",
          message: "fold first",
          missingInputs: [],
          missingOutputs: [],
          rows: [],
          passed: 0,
          total: 1,
        },
      },
      {
        checkedCircuit: {
          ok: true,
          missingInputs: [],
          missingOutputs: [],
          rows: [{ ok: true, in: { A: "0" }, expected: { Y: "1" }, actual: { Y: "1" } }],
          passed: 1,
          total: 1,
        },
        setStatus: (status) => events.push(`status:${status}`),
        setMissionCheck: (check) => events.push(`check:${check.message}`),
        setMissionCheckGate: (check) => events.push(`gate:${check.message}`),
        setFailKind: (kind) => events.push(`fail:${kind}`),
        playFailPulse: () => events.push("pulse"),
        focusCmosForge: () => events.push("cmos"),
        setInspectorTab: (tab) => events.push(`tab:${tab}`),
        setRightPanelOpen: (open) => events.push(`right:${open}`),
      },
    );
    expect(getStudioSession().check).toMatchObject({
      ok: false,
      completionBlocked: "hierarchy",
      passed: 1,
      total: 1,
    });
    expect(getStudioSession().check?.rows[0]?.actual).toEqual({ Y: "1" });
    expect(events).toEqual([
      "status:fold first",
      "check:fold first",
      "gate:fold first",
      "fail:budget",
      "pulse",
      "tab:mission",
      "right:true",
    ]);
  });
});
