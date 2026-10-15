import { describe, expect, it } from "vitest";
import {
  ORDERS,
  completeHubOrder,
  creditHubDeliveries,
  inputsFor,
  readHub,
  throughputChallengeEligible,
  writeHub,
} from "../game/hub";
import { HubSim, tickMs } from "../game/hubsim";
import {
  produce,
  readFactory,
  recordLine,
  resetFactory,
  stock,
  writeFactory,
} from "../game/factory";
import { Engine } from "../sim/engine";
import { commit, editor, engine, loadProject } from "../state/editor";
import {
  buildBlueprint,
  dieRect,
  laneFits,
  packageSelection,
  replicateAcrossLanes,
  syncHubParts,
} from "./Hub";
import { blueprintFor } from "../game/blueprints";
import { LIBRARY } from "../model/library";
import type { Circuit, Project } from "../model/types";

// A NOT chip built from one NAND, exactly like the campaign produces.
const notChip: Circuit = {
  id: "lvl_not",
  name: "NOT",
  isChip: true,
  parts: [
    { id: "io_A", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
    { id: "g", kind: "nand", x: 8, y: 0, rot: 0, props: {} },
    { id: "io_Y", kind: "led", x: 16, y: 0, rot: 0, props: {}, label: "Y" },
  ],
  wires: [
    { id: "w1", from: { part: "io_A", pin: "o" }, to: { part: "g", pin: "i0" } },
    { id: "w2", from: { part: "io_A", pin: "o" }, to: { part: "g", pin: "i1" } },
    { id: "w3", from: { part: "g", pin: "o" }, to: { part: "io_Y", pin: "i" } },
  ],
  notes: [],
};

describe("hub factory", () => {
  it("every order's spec is consistent", () => {
    for (const o of ORDERS) {
      for (let k = 0; k < 50; k++) {
        const ins = inputsFor(o, k);
        ins.forEach((v, i) => expect(v).toBeLessThan(1 << o.inputs[i]!.bits));
        const out = o.fn(ins, k);
        expect(out.length).toBe(o.outputs.length);
        out.forEach((v, i) => expect(v >= 0 && v < 1 << o.outputs[i]!.bits, `${o.id}`).toBe(true));
      }
    }
  });

  it("replicating one chip fills every lane, tidily, and every lane delivers correctly", () => {
    const order = ORDERS.find((o) => o.id === "invert")!;
    const lanes = 4;
    const project: Project = {
      id: "p_workshop",
      name: "Workshop",
      workshop: true,
      main: "c_ws",
      circuits: {
        c_ws: {
          id: "c_ws",
          name: "Workshop",
          parts: [{ id: "mine", kind: "chip", x: 0, y: 0, rot: 0, props: { circuit: "lvl_not" } }],
          wires: [],
          notes: [],
        },
        lvl_not: notChip,
      },
      updatedAt: 0,
    };
    loadProject(project, { fit: false });
    syncHubParts(order, lanes);
    expect(replicateAcrossLanes("mine", order, lanes)).toBe(lanes);
    const c = editor.get().project.circuits.c_ws!;
    const copies = c.parts.filter((p) => p.kind === "chip");
    expect(copies).toHaveLength(lanes);
    expect(new Set(copies.map((p) => p.x)).size).toBe(1); // a neat column
    expect(new Set(copies.map((p) => p.y)).size).toBe(lanes); // one per lane
    for (let l = 0; l < lanes; l++) {
      for (const a of [0, 1]) {
        engine.setInput(`hub_i${l}_A`, a);
        const { v, u } = engine.value(engine.netAt(`hub_o${l}_Y`, "i", "in"), 1);
        expect(u).toBe(0);
        expect(v).toBe(a ^ 1);
      }
    }
  });
});

describe("re-tooling", () => {
  it("rebuilding wrong lanes replaces the old parts with the new chip", () => {
    const andChip: Circuit = {
      id: "lvl_and",
      name: "AND",
      isChip: true,
      parts: [
        { id: "io_A", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
        { id: "io_B", kind: "switch", x: 0, y: 4, rot: 0, props: {}, label: "B" },
        { id: "g", kind: "and", x: 8, y: 0, rot: 0, props: {} },
        { id: "io_Y", kind: "led", x: 16, y: 0, rot: 0, props: {}, label: "Y" },
      ],
      wires: [
        { id: "a1", from: { part: "io_A", pin: "o" }, to: { part: "g", pin: "i0" } },
        { id: "a2", from: { part: "io_B", pin: "o" }, to: { part: "g", pin: "i1" } },
        { id: "a3", from: { part: "g", pin: "o" }, to: { part: "io_Y", pin: "i" } },
      ],
      notes: [],
    };
    const invert = ORDERS.find((o) => o.id === "invert")!;
    const both = ORDERS.find((o) => o.id === "and")!;
    const lanes = 2;
    loadProject(
      {
        id: "p_workshop",
        name: "W",
        workshop: true,
        main: "c_ws",
        circuits: {
          c_ws: {
            id: "c_ws",
            name: "W",
            parts: [{ id: "n1", kind: "chip", x: 0, y: 0, rot: 0, props: { circuit: "lvl_not" } }],
            wires: [],
            notes: [],
          },
          lvl_not: notChip,
          lvl_and: andChip,
        },
        updatedAt: 0,
      },
      { fit: false },
    );
    syncHubParts(invert, lanes);
    replicateAcrossLanes("n1", invert, lanes);
    // a new order arrives with the same A and Y terminals plus B
    syncHubParts(both, lanes);
    commit((c) => ({
      ...c,
      parts: [
        ...c.parts,
        { id: "and1", kind: "chip", x: 0, y: 30, rot: 0, props: { circuit: "lvl_and" } },
      ],
    }));
    replicateAcrossLanes("and1", both, lanes, [0, 1]);
    const c = editor.get().project.circuits.c_ws!;
    expect(c.parts.filter((p) => p.props.circuit === "lvl_not")).toHaveLength(0);
    expect(c.parts.filter((p) => p.props.circuit === "lvl_and")).toHaveLength(lanes);
    for (let l = 0; l < lanes; l++)
      for (const [a, b] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
        engine.setInput(`hub_i${l}_A`, a!);
        engine.setInput(`hub_i${l}_B`, b!);
        expect(engine.value(engine.netAt(`hub_o${l}_Y`, "i", "in"), 1).v).toBe(a! & b!);
      }
  });
});

describe("bigger buildings", () => {
  it("packages a hand-built lane into a blueprint chip with hub-style pins, then replicates it", () => {
    const invert = ORDERS.find((o) => o.id === "invert")!;
    const lanes = 2;
    loadProject(
      {
        id: "p_workshop",
        name: "W",
        workshop: true,
        main: "c_ws",
        circuits: { c_ws: { id: "c_ws", name: "W", parts: [], wires: [], notes: [] } },
        updatedAt: 0,
      },
      { fit: false },
    );
    syncHubParts(invert, lanes);
    commit((c) => ({
      ...c,
      parts: [...c.parts, { id: "g", kind: "nand", x: 0, y: -6, rot: 0, props: {} }],
      wires: [
        ...c.wires,
        { id: "x1", from: { part: "hub_i0_A", pin: "o" }, to: { part: "g", pin: "i0" } },
        { id: "x2", from: { part: "hub_i0_A", pin: "o" }, to: { part: "g", pin: "i1" } },
        { id: "x3", from: { part: "g", pin: "o" }, to: { part: "hub_o0_Y", pin: "i" } },
      ],
    }));
    editor.set({ selection: ["g"] });
    const chipId = packageSelection(invert)!;
    expect(chipId).toBeTruthy();
    const chip = editor.get().project.circuits[chipId]!;
    const labels = chip.parts
      .filter((p) => p.kind === "switch" || p.kind === "led")
      .map((p) => p.label)
      .sort();
    expect(labels).toEqual(["A", "Y"]);
    const inst = editor.get().selection[0]!;
    replicateAcrossLanes(inst, invert, lanes);
    for (let l = 0; l < lanes; l++)
      for (const a of [0, 1]) {
        engine.setInput(`hub_i${l}_A`, a);
        expect(engine.value(engine.netAt(`hub_o${l}_Y`, "i", "in"), 1).v).toBe(a ^ 1);
      }
  });
});

describe("dies (space platforms)", () => {
  it("a sprawling build overflows the die; packaging it into a chip makes it fit", () => {
    const full = ORDERS.find((o) => o.id === "full")!;
    expect(full.die).toBeDefined();
    loadProject(
      {
        id: "p_workshop",
        name: "W",
        workshop: true,
        main: "c_ws",
        circuits: { c_ws: { id: "c_ws", name: "W", parts: [], wires: [], notes: [] } },
        updatedAt: 0,
      },
      { fit: false },
    );
    syncHubParts(full, 1);
    const bp = blueprintFor(full, editor.get().project, new Set(Object.keys(LIBRARY)))!;
    expect(bp.source).toBe("parts");
    buildBlueprint(full, 1, bp, [0]);
    // the 5-gate recipe is 21 cells wide: wider than the 16-wide die
    expect(laneFits(full, 0, 1)).toBe(false);
    const ids = editor
      .get()
      .project.circuits.c_ws!.parts.filter((p) => !p.id.startsWith("hub_"))
      .map((p) => p.id);
    editor.set({ selection: ids });
    const chipId = packageSelection(full)!;
    const inst = editor.get().selection[0]!;
    // move the packaged chip into the die, the way Replicate places it
    replicateAcrossLanes(inst, full, 1);
    const r = dieRect(full, 0, 1)!;
    const chip = editor.get().project.circuits.c_ws!.parts.find((p) => p.props.circuit === chipId)!;
    expect(chip.x).toBeGreaterThanOrEqual(r.x);
    expect(laneFits(full, 0, 1)).toBe(true);
  });
});

describe("Workshop learning progress", () => {
  it("credits every correct delivery below a throughput target and can complete ordinary progress", () => {
    const spec = { ...ORDERS.find((order) => order.id === "invert")!, amount: 4, minRate: 100 };
    loadProject(
      {
        id: "below-target",
        name: "W",
        workshop: true,
        main: "main",
        circuits: {
          main: {
            id: "main",
            name: "W",
            parts: [
              { id: "chip", kind: "chip", x: 0, y: 0, rot: 0, props: { circuit: notChip.id } },
            ],
            wires: [],
            notes: [],
          },
          [notChip.id]: notChip,
        },
        updatedAt: 0,
      },
      { fit: false },
    );
    syncHubParts(spec, 1);
    replicateAcrossLanes("chip", spec, 1);
    const isolated = new Engine();
    isolated.compile(structuredClone(editor.get().project), "main");
    const sim = new HubSim(spec, 1);
    let progress = { completed: [] as string[], delivered: {} as Record<string, number>, total: 0 };
    let accepted = 0;
    for (let tick = 0; tick < 12; tick++) {
      const deliveries = sim.tick(isolated, [true], false).delivered;
      accepted += deliveries.length;
      progress = creditHubDeliveries(progress, spec.id, deliveries.length);
    }
    expect(1000 / tickMs(isolated.stats().critical)).toBeLessThan(spec.minRate);
    expect(progress.delivered.invert).toBe(accepted);
    expect(progress.total).toBe(accepted);
    expect(accepted).toBeGreaterThanOrEqual(spec.amount);
    expect(completeHubOrder(progress, spec.id).completed).toEqual(["invert"]);
  });

  it("makes throughput practice eligible for a working line without requiring a target score or previous completion", () => {
    const targeted = ORDERS.find((order) => order.id === "add4")!;
    expect(throughputChallengeEligible(targeted, [])).toBe(false);
    expect(throughputChallengeEligible(targeted, [3])).toBe(true);
    expect(throughputChallengeEligible(ORDERS[0]!, [0])).toBe(false);
  });

  it("preserves completion and real stock across concept checks, save round trips and continued production", () => {
    const savedHub = readHub();
    const savedFactory = structuredClone(readFactory());
    try {
      resetFactory();
      const before = { completed: ["copy"], delivered: { copy: 17, invert: 5 }, total: 22 };
      const checked = completeHubOrder(before, "invert");
      expect(checked.delivered).toEqual(before.delivered);
      expect(checked.total).toBe(22);
      expect(before.completed).toEqual(["copy"]);
      writeHub(checked);
      expect(readHub()).toEqual(checked);
      expect(completeHubOrder(readHub(), "invert")).toEqual(checked);
      expect(stock("invert")).toBe(5);
      recordLine("invert", 2);
      expect(produce(2)).toEqual({ invert: 1 });
      expect(stock("invert")).toBe(6);
      expect(readHub().total).toBe(23);
      expect(readHub().completed).toEqual(["copy", "invert"]);
    } finally {
      writeHub(savedHub);
      writeFactory(savedFactory);
    }
  });
});
