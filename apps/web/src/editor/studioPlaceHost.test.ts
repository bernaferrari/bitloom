import { describe, expect, it } from "vitest";
import {
  architecturePackFromFsm,
  compileFsmToCircuit,
  exampleCounterFsm,
  exampleTrafficFsm,
  netlistToBluespec,
} from "@signal-foundry/hdl";
import type { Netlist } from "@signal-foundry/simulator-js";
import { uiText as t } from "../lib/i18n";
import { elaborateExpr } from "../lib/implementationDepth";
import { placementFromNetwork } from "../lib/elaboratePlace";
import { scoreCpi } from "../lib/cpiModel";
import { factoryById } from "../lib/cpuFactoriesMulti";
import { cpuFactoryCopy } from "../lib/cpuFactoryCopy";
import { researchNodeCopy } from "../lib/researchCopy";
import { RESEARCH_NODES, type ResearchProgress } from "../lib/researchTreeMulti";
import { pocketStampPosition } from "./studioMissionUi";
import { fsmBuiltToOps, placementFromOps } from "./studioPlaceOps";
import {
  applyDoResearch,
  applyExportFsmBluespec,
  applyExportNetlistBluespec,
  applyPlaceAluBitNest,
  applyPlaceCircuitOps,
  applyPlaceCodeToCircuit,
  applyPlaceCpuFactory,
  applyPlaceElaboratedNet,
  applyPlaceFsmExample,
  applyPlacePocketModule,
} from "./studioPlaceHost";
import { factoryPlacementCommand } from "./workspace/factoryPlacement";
import { generatedPlacementCommand } from "./workspace/generatedPlacement";

function readyPorts(overrides: Partial<Parameters<typeof applyPlaceElaboratedNet>[0]> = {}) {
  const events: string[] = [];
  const placements: unknown[] = [];
  const ports: Parameters<typeof applyPlaceElaboratedNet>[0] = {
    ready: true,
    locale: "en",
    kind: "and",
    elaborateExpr,
    placementFromNetwork,
    dispatch: (placement) => {
      placements.push(placement);
      events.push("dispatch");
    },
    refresh: () => events.push("refresh"),
    runSim: () => events.push("sim"),
    setStatus: (status) => events.push(status),
    openProps: () => events.push("props"),
    ...overrides,
  };
  return { events, placements, ports };
}

describe("studio place host reserved closer", () => {
  it("does not elaborate when the document is not ready", () => {
    const { events, ports } = readyPorts({ ready: false });
    applyPlaceElaboratedNet(ports);
    expect(events).toEqual([]);
  });

  it("places an elaborated net and opens props", async () => {
    const { events, placements, ports } = readyPorts({ kind: "not" });
    applyPlaceElaboratedNet(ports);
    expect(placements).toHaveLength(1);
    expect(events).toContain("dispatch");
    expect(events).toContain("refresh");
    expect(events).toContain("props");
    expect(
      events.some(
        (event) =>
          event.includes("Elaborated") ||
          event.includes("elaborated") ||
          event.startsWith("Law: elaborated"),
      ),
    ).toBe(true);
    await Promise.resolve();
    expect(events).toContain("sim");
  });

  it("places structured code and grants the structure achievement", async () => {
    const events: string[] = [];
    applyPlaceCodeToCircuit({
      ready: true,
      locale: "en",
      src: "y = a and b",
      dispatch: () => events.push("dispatch"),
      estimate: () => ({ area: 2, delay: 1 }),
      grantAchievement: (id) => events.push(id),
      refresh: () => events.push("refresh"),
      runSim: () => events.push("sim"),
      setStatus: (status) => events.push(status),
    });
    expect(events).toContain("dispatch");
    expect(events).toContain("code_is_structure");
    expect(events.some((event) => event.includes("area≈2") && event.includes("τ≈1"))).toBe(true);
    await Promise.resolve();
    expect(events).toContain("sim");
  });

  it("places a black-box code block when structure cannot elaborate", () => {
    const events: string[] = [];
    applyPlaceCodeToCircuit({
      ready: true,
      locale: "en",
      src: "??? not a circuit",
      dispatch: () => events.push("dispatch"),
      estimate: () => ({ area: 0, delay: 0 }),
      grantAchievement: () => events.push("grant"),
      refresh: () => events.push("refresh"),
      runSim: () => events.push("sim"),
      setStatus: (status) => events.push(status),
    });
    expect(events).toContain("dispatch");
    expect(events).toContain(t("status.codeBlackbox", "en"));
    expect(events).not.toContain("grant");
  });

  it("nests the 1-bit ALU and advances ownership", () => {
    const events: string[] = [];
    applyPlaceAluBitNest({
      ready: true,
      locale: "en",
      dispatch: () => events.push("dispatch"),
      advanceOwnership: (id, state) => events.push(`${id}:${state}`),
      refresh: () => events.push("refresh"),
      runSim: () => events.push("sim"),
      setStatus: (status) => events.push(status),
    });
    expect(events).toEqual(
      expect.arrayContaining([
        "dispatch",
        "alu_bit:authored",
        t("status.blockNestAlu", "en"),
        "refresh",
      ]),
    );
  });

  it("reports missing pocket seed and stamps a known module", () => {
    const missing: string[] = [];
    applyPlacePocketModule({
      ready: true,
      locale: "en",
      moduleId: "no-such-module",
      componentCount: 0,
      dispatchPlace: () => missing.push("place"),
      layerId: () => "layer",
      advanceOwnership: () => missing.push("own"),
      refresh: () => missing.push("refresh"),
      setStatus: (status) => missing.push(status),
    });
    expect(missing).toEqual([t("status.noSeedModule", "en")]);

    const events: string[] = [];
    const commands: unknown[] = [];
    applyPlacePocketModule({
      ready: true,
      locale: "en",
      moduleId: "alu_bit",
      componentCount: 2,
      dispatchPlace: (command) => {
        commands.push(command);
        events.push("place");
      },
      layerId: () => "L1",
      advanceOwnership: (id, state) => events.push(`${id}:${state}`),
      refresh: () => events.push("refresh"),
      setStatus: (status) => events.push(status),
    });
    expect(commands[0]).toEqual(
      expect.objectContaining({
        type: "component.place",
        position: pocketStampPosition(2),
      }),
    );
    expect(events).toContain("alu_bit:observed");
    expect(events).toContain("refresh");
  });
});

function circuitPorts(overrides: Partial<Parameters<typeof applyPlaceCircuitOps>[0]> = {}) {
  const events: string[] = [];
  const commands: unknown[] = [];
  let simRunning = false;
  const ports: Parameters<typeof applyPlaceCircuitOps>[0] = {
    binding: {},
    canMutate: () => true,
    dispatch: (command) => {
      commands.push(command);
      events.push("dispatch");
    },
    layerId: () => "L1",
    refresh: () => events.push("refresh"),
    simRunning: () => simRunning,
    setSimRunning: (running) => {
      simRunning = running;
      events.push(`sim:${running}`);
    },
    runSim: () => events.push("sim"),
    ops: [],
    ...overrides,
  };
  return { events, commands, ports };
}

describe("studio remaining placement", () => {
  it("does not place circuit ops without a mutable binding", () => {
    const { events, ports } = circuitPorts({
      binding: null,
      ops: [{ kind: "component", typeId: "C-AND", x: 1, y: 2 }],
    });
    applyPlaceCircuitOps(ports);
    expect(events).toEqual([]);

    const blocked = circuitPorts({
      canMutate: () => false,
      ops: [{ kind: "component", typeId: "C-AND", x: 1, y: 2 }],
    });
    applyPlaceCircuitOps(blocked.ports);
    expect(blocked.events).toEqual([]);
  });

  it("places circuit ops, starts sim, and runs it", async () => {
    const ops = [
      { kind: "component" as const, typeId: "C-AND", x: 8, y: 16, label: "A" },
      {
        kind: "wire" as const,
        points: [
          { x: 0, y: 0 },
          { x: 8, y: 0 },
        ],
      },
    ];
    const { events, commands, ports } = circuitPorts({ ops });
    applyPlaceCircuitOps(ports);
    expect(commands).toEqual([generatedPlacementCommand(placementFromOps(ops), { layerId: "L1" })]);
    expect(events).toEqual(["dispatch", "refresh", "sim:true"]);
    await Promise.resolve();
    expect(events).toContain("sim");
  });

  it("places the traffic FSM example through circuit ops", async () => {
    const { events, commands, ports } = circuitPorts();
    const tracks: Array<{ type: string; kind: string }> = [];
    applyPlaceFsmExample({
      ...ports,
      locale: "en",
      setStatus: (status) => events.push(status),
      track: (event) => tracks.push(event),
    });
    expect(commands).toEqual([
      generatedPlacementCommand(
        placementFromOps([...fsmBuiltToOps(compileFsmToCircuit(exampleTrafficFsm))]),
        { layerId: "L1" },
      ),
    ]);
    expect(events).toContain(
      t("status.fsmEdit", "en").replace("{name}", exampleTrafficFsm.name ?? exampleTrafficFsm.id),
    );
    expect(tracks).toEqual([{ type: "export", kind: "verilog" }]);
    await Promise.resolve();
    expect(events).toContain("sim");
  });

  it("reports a failed FSM compile without placing", () => {
    const events: string[] = [];
    applyPlaceFsmExample({
      binding: {},
      canMutate: () => {
        throw new Error("compile exploded");
      },
      dispatch: () => events.push("dispatch"),
      layerId: () => "L1",
      refresh: () => events.push("refresh"),
      simRunning: () => false,
      setSimRunning: () => events.push("start"),
      runSim: () => events.push("sim"),
      locale: "en",
      setStatus: (status) => events.push(status),
      track: () => events.push("track"),
    });
    expect(
      events.some(
        (event) => event.includes("FSM compile failed") || event.includes("compile failed"),
      ),
    ).toBe(true);
    expect(events).not.toContain("dispatch");
    expect(events).not.toContain("track");
  });

  it("copies FSM Bluespec and tracks the export", () => {
    const clips: string[] = [];
    const statuses: string[] = [];
    const tracks: Array<{ type: string; kind: string }> = [];
    applyExportFsmBluespec({
      kind: "counter",
      locale: "en",
      writeClipboard: (text) => {
        clips.push(text);
      },
      setStatus: (status) => statuses.push(status),
      track: (event) => tracks.push(event),
    });
    const pack = architecturePackFromFsm(exampleCounterFsm);
    expect(clips).toEqual([pack.files[`${pack.name}.bsv`] ?? Object.values(pack.files)[0] ?? ""]);
    expect(statuses).toEqual([t("status.bluespecFsm", "en")]);
    expect(tracks).toEqual([{ type: "export", kind: "verilog" }]);
  });

  it("copies a Bluespec netlist and reports a missing one", () => {
    const missing: string[] = [];
    applyExportNetlistBluespec({
      locale: "en",
      circuitName: "demo",
      buildNetlist: () => null,
      writeClipboard: () => missing.push("clip"),
      setStatus: (status) => missing.push(status),
    });
    expect(missing).toEqual([t("status.noNetlist", "en")]);

    const clips: string[] = [];
    const statuses: string[] = [];
    const nl: Netlist = {
      gates: [{ id: "A", kind: "INPUT", inputs: [], output: "A" }],
      nodes: ["A"],
    };
    applyExportNetlistBluespec({
      locale: "en",
      circuitName: "demo",
      buildNetlist: () => nl,
      writeClipboard: (text) => {
        clips.push(text);
      },
      setStatus: (status) => statuses.push(status),
    });
    expect(clips).toEqual([netlistToBluespec("demo", nl)]);
    expect(statuses).toEqual([t("status.bluespecNetlist", "en")]);
  });

  it("places a researched factory with CPI status", () => {
    const factory = factoryById("rv32i-single");
    if (!factory) throw new Error("missing rv32i-single factory");
    const events: string[] = [];
    const commands: unknown[] = [];
    applyPlaceCpuFactory({
      id: "rv32i-single",
      binding: {},
      canMutate: () => true,
      locale: "en",
      researchProg: () => ({ unlocked: ["riscv-base"], researched: ["riscv-base"] }),
      dispatch: (command) => {
        commands.push(command);
        events.push("dispatch");
      },
      layerId: () => "L1",
      setStatus: (status) => events.push(status),
      grantAchievement: (id) => events.push(id),
      track: (event) => events.push(`${event.type}:${event.kind}`),
      refresh: () => events.push("refresh"),
      fitCircuitToView: () => events.push("fit"),
    });
    const cpi = scoreCpi(factory.id);
    expect(commands).toEqual([factoryPlacementCommand(factory, "L1")]);
    expect(events).toEqual([
      "dispatch",
      t("status.factoryCpi", "en")
        .replace("{isa}", cpuFactoryCopy(factory.id, "en", factory).title)
        .replace("{cpi}", cpi?.label ?? "")
        .replace("{ipc}", String(cpi?.ipc ?? "")),
      "factory_floor",
      "export:verilog",
      "refresh",
      "fit",
    ]);
  });

  it("nudges research then still places a locked factory", () => {
    const factory = factoryById("rv32i-single");
    if (!factory) throw new Error("missing rv32i-single factory");
    const statuses: string[] = [];
    applyPlaceCpuFactory({
      id: "rv32i-single",
      binding: {},
      canMutate: () => true,
      locale: "en",
      researchProg: () => ({ unlocked: [], researched: [] }),
      dispatch: () => undefined,
      layerId: () => "L1",
      setStatus: (status) => statuses.push(status),
      grantAchievement: () => undefined,
      track: () => undefined,
      refresh: () => undefined,
      fitCircuitToView: () => undefined,
    });
    const node = RESEARCH_NODES.find((entry) => entry.id === factory.requiresResearch);
    expect(statuses[0]).toBe(
      node
        ? t("research.factoryPreview", "en").replace(
            "{title}",
            researchNodeCopy(node.id, "en", node).title,
          )
        : t("research.factoryPreviewRec", "en"),
    );
    expect(statuses).toHaveLength(2);
  });

  it("does not place an unknown factory", () => {
    const events: string[] = [];
    applyPlaceCpuFactory({
      id: "no-such-factory",
      binding: {},
      canMutate: () => true,
      locale: "en",
      researchProg: () => ({ unlocked: [], researched: [] }),
      dispatch: () => events.push("dispatch"),
      layerId: () => "L1",
      setStatus: () => events.push("status"),
      grantAchievement: () => events.push("grant"),
      track: () => events.push("track"),
      refresh: () => events.push("refresh"),
      fitCircuitToView: () => events.push("fit"),
    });
    expect(events).toEqual([]);
  });

  it("researches a known node and falls back for unknown ids", () => {
    const known: ResearchProgress[] = [];
    const knownStatus: string[] = [];
    applyDoResearch({
      id: "gates",
      locale: "en",
      researchProg: () => ({ unlocked: ["bits"], researched: ["bits"] }),
      setResearchProg: (next) => {
        known.push(next);
      },
      setStatus: (status) => knownStatus.push(status),
    });
    const gates = RESEARCH_NODES.find((entry) => entry.id === "gates");
    expect(known).toHaveLength(1);
    expect(known[0]?.researched).toContain("gates");
    expect(knownStatus).toEqual([
      gates
        ? t("research.researched", "en").replace(
            "{title}",
            researchNodeCopy(gates.id, "en", gates).title,
          )
        : t("research.researchedPlain", "en"),
    ]);

    const unknown: ResearchProgress[] = [];
    const unknownStatus: string[] = [];
    applyDoResearch({
      id: "no-such-node",
      locale: "en",
      researchProg: () => ({ unlocked: ["bits"], researched: [] }),
      setResearchProg: (next) => {
        unknown.push(next);
      },
      setStatus: (status) => unknownStatus.push(status),
    });
    expect(unknown[0]).toEqual({ unlocked: ["bits"], researched: [] });
    expect(unknownStatus).toEqual([t("research.researchedPlain", "en")]);
  });
});
