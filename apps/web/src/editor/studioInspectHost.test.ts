import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import { failingWhyStatus } from "./studioInspectExplain";
import {
  applyAskWhyOnFail,
  applySelectFailOutputs,
  formatPredMismatchStatusLine,
} from "./studioInspectHost";

describe("studio inspect leftovers", () => {
  it("does not blame a first-stimulus prediction for a later failing vector", () => {
    expect(
      formatPredMismatchStatusLine(
        true,
        { Y: "1" },
        {
          failRow: 1,
          failOutputs: ["Y"],
          rows: [
            { ok: true, actual: { Y: "1" }, expected: { Y: "1" } },
            { ok: false, actual: { Y: "0" }, expected: { Y: "1" } },
          ],
        },
        "en",
      ),
    ).toBeNull();
  });
  it("skips pred-mismatch copy when unlocked or empty", () => {
    expect(formatPredMismatchStatusLine(false, {}, {}, "en")).toBeNull();
    expect(formatPredMismatchStatusLine(true, {}, {}, "en")).toBeNull();
  });

  it("selects failing output ids and clears wires", () => {
    const selected: string[][] = [];
    const wires: string[][] = [];
    const ok = applySelectFailOutputs(
      ["Y"],
      [{ id: "out1", typeId: "C-OUTPUT", label: "Y" }],
      (ids) => selected.push(ids),
      (ids) => wires.push(ids),
    );
    expect(ok).toBe(true);
    expect(selected[0]).toEqual(["out1"]);
    expect(wires[0]).toEqual([]);
  });

  it("asks why when no failing node resolves", () => {
    const events: string[] = [];
    applyAskWhyOnFail({
      locale: "en",
      failIn: { A: "1" },
      applyFailVector: (failIn) => {
        events.push(`vec:${JSON.stringify(failIn)}`);
        return true;
      },
      simRunning: false,
      setSimRunning: (running) => events.push(`sim:${running}`),
      runSim: () => events.push("run"),
      failOutputs: ["Y"],
      resolveEmitter: () => null,
      idForLabel: () => null,
      setSelectedIds: () => events.push("select"),
      askWhy: () => events.push("askWhy"),
      inspectNode: () => events.push("inspect"),
      setInspectorTab: () => events.push("tab"),
      setRightPanelOpen: () => events.push("panel"),
      setStatus: (status) => events.push(status),
    });
    expect(events).toContain("askWhy");
    expect(events).toContain(t("status.checkFailingRow", "en"));
    expect(events).not.toContain("inspect");
  });

  it("inspects the resolved failing node on the debug tab", () => {
    const events: string[] = [];
    const selected: string[][] = [];
    applyAskWhyOnFail({
      locale: "en",
      failIn: { A: "0" },
      applyFailVector: () => true,
      simRunning: true,
      setSimRunning: () => events.push("sim"),
      runSim: () => events.push("run"),
      failOutputs: ["Y"],
      failRow: 0,
      resolveEmitter: (label) => (label === "Y" ? "nY" : null),
      idForLabel: (label) => (label === "Y" ? "out1" : null),
      setSelectedIds: (ids) => selected.push(ids),
      askWhy: () => events.push("askWhy"),
      inspectNode: (node) => events.push(`inspect:${node}`),
      setInspectorTab: (tab) => events.push(`tab:${tab}`),
      setRightPanelOpen: (open) => events.push(`panel:${open}`),
      setStatus: (status) => events.push(status),
    });
    expect(selected[0]).toEqual(["out1"]);
    expect(events).toContain("inspect:nY");
    expect(events).toContain("tab:debug");
    expect(events).toContain("panel:true");
    expect(events).toContain(
      failingWhyStatus({
        row: 0,
        hitLabel: "Y",
        failingVectorRow: t("status.failingVectorRow", "en"),
        whyCausal: t("status.whyCausal", "en"),
      }),
    );
    expect(events).not.toContain("askWhy");
  });
});
