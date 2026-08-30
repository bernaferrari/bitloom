import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  createDesignRailCodeActions,
  createDesignRailInspectActions,
  createDesignRailPropertyActions,
} from "./designRailStudioProps";

describe("design rail inspect actions", () => {
  it("inspects the matching probe node for an X/Z value", () => {
    const inspected: string[] = [];
    const statuses: string[] = [];
    const actions = createDesignRailInspectActions({
      locale: "en",
      probes: () => [{ node: "n1", name: "Y", val: "X" }],
      inspectNode: (node) => inspected.push(node),
      openDebug: () => inspected.push("debug"),
      setStatus: (message) => statuses.push(message),
      selectComponent: () => undefined,
    });
    actions.onInspectValue("X");
    expect(inspected).toEqual(["n1"]);
    expect(statuses).toEqual([t("why.statXTip", "en")]);
  });

  it("opens debug when no probe matches the inspected value", () => {
    const inspected: string[] = [];
    const actions = createDesignRailInspectActions({
      locale: "en",
      probes: () => [],
      inspectNode: (node) => inspected.push(node),
      openDebug: () => inspected.push("debug"),
      setStatus: () => undefined,
      selectComponent: () => undefined,
    });
    actions.onInspectValue("Z");
    expect(inspected).toEqual(["debug"]);
  });
});

describe("design rail code actions", () => {
  it("routes export by language", () => {
    const exported: string[] = [];
    const actions = createDesignRailCodeActions({
      locale: "en",
      selectedCode: () => "module top; endmodule",
      setStatus: () => undefined,
      selectComponent: () => undefined,
      openShare: () => undefined,
      exportVerilog: () => exported.push("verilog"),
      exportStarlark: () => exported.push("starlark"),
      exportVhdl: () => exported.push("vhdl"),
      runStarlark: () => undefined,
      copyText: () => undefined,
    });
    actions.onExport("verilog");
    actions.onExport("vhdl");
    expect(exported).toEqual(["verilog", "vhdl"]);
  });
});

describe("design rail property actions", () => {
  it("opens CMOS depth and grants the achievement", () => {
    const events: string[] = [];
    const actions = createDesignRailPropertyActions({
      locale: "en",
      setStatus: () => undefined,
      selectComponent: () => undefined,
      openQuest: () => undefined,
      openCode: () => undefined,
      openSubcircuit: () => undefined,
      markCmosOpened: () => events.push("opened"),
      grantCmosAchievement: () => events.push("granted"),
    });
    const levels: string[] = [];
    actions.onImplementationLevelChange("cmos", (level) => levels.push(level));
    expect(levels).toEqual(["cmos"]);
    expect(events).toEqual(["opened", "granted"]);
  });
});
