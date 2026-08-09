import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  boundsOfPoints,
  checkHierarchyWall,
  computeFloorJobBayDelta,
  costScore,
  emptyFoundryFloor,
  ensureFoundryFloorCircuit,
  floorBayStatusLine,
  FOUNDRY_FLOOR_META_KEY,
  FOUNDRY_FLOOR_NAME,
  foreshadowHierarchyWall,
  ghostDelta,
  isBetterCost,
  isSpaghetti,
  jobTitleForMission,
  missionUsesFoundryFloor,
  recordGhostClear,
  registerFoldedModule,
  scoreFactory,
  touchModuleUse,
  hierarchyReliefHint,
  wallBudgetMeter,
  stampRowOrigins,
  stampStatusLine,
  needsStampChain,
  stampChainSegments,
  chainStatusLine,
  sequentialCoach,
  isSequentialMission,
  SEQUENTIAL_MISSION_IDS,
  clockTreeSegments,
  needsClockTree,
  clockTreeStatusLine,
  edgeStepStatusLine,
  pushEdgeWaveSample,
  formatEdgeWaveStrip,
  edgeKind,
  selectWaveSignalKeys,
  waveStripAriaLabel,
  analyzeEdgeTiming,
  hierarchyReliefLabel,
  translateFlatPoints,
  HIERARCHY_WALLS,
} from "./foundryFloor";
import { shouldFocusChrome } from "./focusMode";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("foundry floor — persistent factory loop", () => {
  it("records ghosts and detects improvement", () => {
    let s = emptyFoundryFloor();
    s = recordGhostClear(s, "sf.and", { gates: 4, wires: 5, area: 8, delay: 2, modules: 0 });
    expect(s.ghosts["sf.and"]?.gates).toBe(4);
    expect(s.stats.clears).toBe(1);
    const worse = { gates: 6, wires: 6, area: 10, delay: 3, modules: 0 };
    expect(isBetterCost(worse, s.ghosts["sf.and"]!)).toBe(false);
    s = recordGhostClear(s, "sf.and", { gates: 2, wires: 3, area: 4, delay: 1, modules: 0 });
    expect(s.ghosts["sf.and"]?.gates).toBe(2);
    expect(ghostDelta(s.ghosts["sf.and"], { gates: 2, wires: 3, area: 4, delay: 1, modules: 0 })?.text).toMatch(/Match|ghost/i);
  });

  it("scores factory toward hierarchy/reuse", () => {
    let s = emptyFoundryFloor();
    for (let i = 0; i < 5; i++) {
      s = registerFoldedModule(s, {
        name: `M${i}`,
        kind: "subcircuit",
        ref: `c${i}`,
        gates: 4,
        fromMissionId: "sf.and",
      });
    }
    s = touchModuleUse(s, "c0");
    s = touchModuleUse(s, "c0");
    const score = scoreFactory(s);
    expect(score.total).toBeGreaterThan(0);
    expect(score.label.length).toBeGreaterThan(0);
    expect(costScore({ gates: 1, wires: 1, area: 1, delay: 1, modules: 0 })).toBeGreaterThan(0);
    expect(isSpaghetti({ gates: 40, wires: 80, area: 100, delay: 10, modules: 0 })).toBe(true);
  });

  it("hierarchy walls block flat clears", () => {
    expect(HIERARCHY_WALLS.length).toBeGreaterThan(8);
    const wall = checkHierarchyWall("sf.alu-w4", { gates: 20, modules: 0 }, emptyFoundryFloor());
    expect(wall.ok).toBe(false);
    if (!wall.ok) {
      expect(wall.message.length).toBeGreaterThan(0);
      expect(wall.relief).toBe("fold");
      expect(hierarchyReliefLabel(wall)).toMatch(/Make Chip|Stamp/i);
      expect(hierarchyReliefHint(wall).length).toBeGreaterThan(0);
    }
    const ok = checkHierarchyWall("sf.alu-w4", { gates: 4, modules: 1, delay: 1, area: 4 }, emptyFoundryFloor());
    expect(ok.ok).toBe(true);
  });

  it("timing and area caps force fold pressure", () => {
    const delayHit = checkHierarchyWall(
      "sf.alu-w4",
      { gates: 4, modules: 1, delay: 99, area: 10 },
      emptyFoundryFloor(),
    );
    expect(delayHit.ok).toBe(false);
    if (!delayHit.ok) expect(delayHit.code).toBe("delay_cap");
    const areaHit = checkHierarchyWall(
      "sf.add-w4",
      { gates: 4, modules: 1, delay: 1, area: 999 },
      emptyFoundryFloor(),
    );
    expect(areaHit.ok).toBe(false);
    if (!areaHit.ok) expect(areaHit.code).toBe("area_cap");
  });

  it("foreshadow warns before hard wall", () => {
    const tip = foreshadowHierarchyWall("sf.alu-w4", { gates: 8, modules: 0 }, emptyFoundryFloor());
    expect(tip && tip.length).toBeTruthy();
  });

  it("job titles are human", () => {
    expect(jobTitleForMission("sf.alu-w4", "ALU")).toMatch(/ALU|Nibble|contract|bay|job/i);
  });

  it("focus mode auto-hides chrome on living missions", () => {
    expect(shouldFocusChrome({ pref: "auto", missionId: "sf.and" })).toBe(true);
    expect(shouldFocusChrome({ pref: "auto", missionId: null })).toBe(false);
    expect(shouldFocusChrome({ pref: "on", missionId: null })).toBe(true);
    expect(shouldFocusChrome({ pref: "off", missionId: "sf.and" })).toBe(false);
    expect(shouldFocusChrome({ pref: "auto", missionId: "bp", scaffold: "blueprint" })).toBe(false);
  });

  it("studio wires foundry floor + focus + ghost + hierarchy", () => {
    expect(app).toMatch(/loadFoundryFloor/);
    expect(app).toMatch(/registerFoldedModule/);
    expect(app).toMatch(/checkHierarchyWall/);
    expect(app).toMatch(/recordGhostClear/);
    expect(app).toMatch(/scoreFactory/);
    expect(app).toMatch(/shouldFocusChrome|focusPref|data-focus-toggle/);
    expect(app).toMatch(/foreshadowHierarchyWall/);
    expect(app).toMatch(/touchModuleUse/);
    expect(app).toMatch(/data-foundry-palette|armFoundryModule/);
  });

  it("floor circuit helpers + studio routes living jobs to floor", () => {
    const floor = readFileSync(join(here, "foundryFloor.ts"), "utf8");
    expect(floor).toMatch(/export function ensureFoundryFloorCircuit/);
    expect(floor).toMatch(/export function missionUsesFoundryFloor/);
    expect(floor).toMatch(/FOUNDRY_FLOOR_NAME/);
    expect(floor).toMatch(/isFoundryFloorCircuit/);
    expect(app).toMatch(/ensureFoundryFloorCircuit/);
    expect(app).toMatch(/missionUsesFoundryFloor/);
    expect(app).toMatch(/preserveModules/);
    expect(app).toMatch(/data-foundry-floor-nav/);
    expect(app).toMatch(/props\.onSelectCircuit\(ens\.circuitId\)/);
    expect(app).toMatch(/isFoundryFloorCircuit\(props\.circuitId/);
  });

  it("ensureFoundryFloor creates meta-stamped sheet once", () => {
    const store: Record<string, any> = {
      p1: {
        id: "p1",
        circuits: [{ id: "main", name: "Main" }],
        activeCircuitId: "main",
        metadata: {},
        circuitDocuments: { main: { id: "main", name: "Main", components: [], wires: [] } },
      },
    };
    const loadProject = (id: string) => store[id] ?? null;
    const saveProject = (p: any) => {
      store[p.id] = p;
    };
    const addCircuitToProject = (projectId: string, name: string) => {
      const p = store[projectId];
      const id = "floor1";
      const next = {
        ...p,
        circuits: [...p.circuits, { id, name }],
        activeCircuitId: id,
        metadata: { ...(p.metadata || {}) },
        circuitDocuments: {
          ...p.circuitDocuments,
          [id]: { id, name, components: [], wires: [] },
        },
      };
      store[projectId] = next;
      return { project: next, circuitId: id };
    };
    const a = ensureFoundryFloorCircuit("p1", { loadProject, saveProject, addCircuitToProject });
    expect(a?.created).toBe(true);
    expect(a?.circuitId).toBe("floor1");
    expect(store.p1.metadata[FOUNDRY_FLOOR_META_KEY]).toBe("floor1");
    expect(store.p1.circuits.some((c: any) => c.name === FOUNDRY_FLOOR_NAME)).toBe(true);
    const b = ensureFoundryFloorCircuit("p1", { loadProject, saveProject, addCircuitToProject });
    expect(b?.created).toBe(false);
    expect(b?.circuitId).toBe("floor1");
    expect(store.p1.circuits.filter((c: any) => c.name === FOUNDRY_FLOOR_NAME).length).toBe(1);
    expect(store.p1.activeCircuitId).toBe("main");
  });

  it("missionUsesFoundryFloor rejects blueprint/static; early labs off floor", () => {
    expect(missionUsesFoundryFloor({ scaffold: "blueprint", seed: "and" })).toBe(false);
    expect(missionUsesFoundryFloor({ kind: "static_cert" })).toBe(false);
    expect(missionUsesFoundryFloor({ id: "sf.and", seed: "and" })).toBe(false);
    expect(missionUsesFoundryFloor({ id: "sf.and", seed: "and" }, { foldedCount: 1 })).toBe(true);
    expect(missionUsesFoundryFloor({ id: "sf.and", seed: "and" }, { completedCount: 8 })).toBe(true);
    expect(missionUsesFoundryFloor({ id: "sf.alu-w4" })).toBe(true);
  });
});

  it("floor job bay slides right of modules", () => {
    const mod = boundsOfPoints([
      { x: 100, y: 100 },
      { x: 220, y: 180 },
    ]);
    const job = boundsOfPoints([
      { x: 200, y: 260 },
      { x: 520, y: 260 },
    ]);
    const bay = computeFloorJobBayDelta({ moduleBounds: mod, jobBounds: job });
    expect(bay.placed).toBe("right");
    expect(bay.dx).toBeGreaterThan(0);
    // job left edge should land past module right + margin
    expect((job!.minX + bay.dx) > mod!.maxX).toBe(true);
    const flat = translateFlatPoints([10, 20, 30, 40], 5, -2);
    expect(flat).toEqual([15, 18, 35, 38]);
    expect(floorBayStatusLine("Nibble ALU", "right", 2)).toMatch(/bay|module/i);
  });

  it("studio seeds floor bay translation", () => {
    expect(app).toMatch(/computeFloorJobBayDelta/);
    expect(app).toMatch(/translateFlatPoints/);
    expect(app).toMatch(/floorBayStatusLine/);
    expect(app).toMatch(/data-foundry-bay/);
    expect(app).toMatch(/preserveModules/);
  });

  it("studio surfaces hierarchy wall fold relief", () => {
    expect(app).toMatch(/data-hierarchy-wall/);
    expect(app).toMatch(/data-hierarchy-fold/);
    expect(app).toMatch(/setHierarchyBlock/);
    expect(app).toMatch(/hierarchyReliefLabel/);
    expect(app).toMatch(/data-stuck-fold/);
    expect(app).toMatch(/delay: snap\.delay/);
  });

  it("wallBudgetMeter exposes chips and stamp coach", () => {
    const m = wallBudgetMeter(
      "sf.alu-w4",
      { gates: 12, modules: 0, delay: 5, area: 20 },
      emptyFoundryFloor(),
    );
    expect(m).toBeTruthy();
    expect(m!.chips.length).toBeGreaterThan(0);
    expect(m!.stamp?.need).toBe(1);
    expect(m!.stamp?.canStamp).toBe(false);
    let floor = emptyFoundryFloor();
    floor = registerFoldedModule(floor, {
      name: "Bit",
      kind: "subcircuit",
      ref: "c1",
      gates: 4,
      fromMissionId: "sf.alu-bit",
    });
    const m2 = wallBudgetMeter("sf.alu-w4", { gates: 4, modules: 0, delay: 5, area: 10 }, floor);
    expect(m2!.stamp?.canStamp).toBe(true);
    expect(m2!.level === "blocked" || m2!.level === "warn").toBe(true);
  });

  it("studio wires wall meter + width stamp", () => {
    expect(app).toMatch(/wallBudgetMeter/);
    expect(app).toMatch(/data-wall-meter/);
    expect(app).toMatch(/data-width-stamp/);
  });

  it("stampRowOrigins lays out a width row", () => {
    const pts = stampRowOrigins({
      count: 4,
      moduleBounds: { minX: 0, minY: 0, maxX: 100, maxY: 80 },
      pitch: 140,
      grid: 10,
    });
    expect(pts).toHaveLength(4);
    expect(pts[0]).toBeDefined();
    expect(pts[1]).toBeDefined();
    expect(pts[1]!.x - pts[0]!.x).toBe(140);
    expect(pts.every((p) => p.x % 10 === 0)).toBe(true);
    expect(stampStatusLine("Bit", 4, 4)).toMatch(/Stamped 4/);
  });

  it("studio multi-stamps modules on width jobs", () => {
    expect(app).toMatch(/stampWidthModules/);
    expect(app).toMatch(/stampRowOrigins/);
    expect(app).toMatch(/stampStatusLine/);
  });

  it("stamp chain links neighbors left to right", () => {
    expect(
      needsStampChain({ moduleCount: 4, wireCount: 0, widthJob: true }),
    ).toBe(true);
    expect(
      needsStampChain({ moduleCount: 4, wireCount: 3, widthJob: true }),
    ).toBe(false);
    const segs = stampChainSegments([
      { x: 0, y: 0 },
      { x: 140, y: 0 },
      { x: 280, y: 10 },
    ]);
    expect(segs.length).toBe(2);
    expect(segs[0]![0]!.x).toBe(120);
    expect(chainStatusLine(2)).toMatch(/Chained 2/);
  });

  it("studio wires chain coach on width jobs", () => {
    expect(app).toMatch(/chainWidthModules/);
    expect(app).toMatch(/data-width-chain/);
    expect(app).toMatch(/stampChainSegments/);
  });

  it("sequential coach demands clock and seq cell", () => {
    expect(isSequentialMission("sf.shift-reg")).toBe(true);
    expect(SEQUENTIAL_MISSION_IDS.has("sf.setup-hold")).toBe(true);
    const blocked = sequentialCoach("sf.reg-hold", []);
    expect(blocked?.level).toBe("blocked");
    expect(blocked?.cta).toBe("add_clock");
    const armed = sequentialCoach("sf.reg-hold", [
      { typeId: "C-CLOCK" },
      { typeId: "C-REGISTER" },
    ]);
    expect(armed?.hasClock).toBe(true);
    expect(armed?.hasSeqCell).toBe(true);
    expect(armed?.level).toBe("ok");
  });

  it("studio surfaces sequential coach on HUD", () => {
    expect(app).toMatch(/sequentialCoach/);
    expect(app).toMatch(/data-seq-coach/);
    expect(app).toMatch(/data-seq-add-clock/);
  });

  it("sequential missions have hierarchy walls", () => {
    for (const id of ["sf.shift-reg", "sf.fsm-toggle", "sf.setup-hold", "sf.counter2"]) {
      expect(HIERARCHY_WALLS.some((w) => w.missionId === id)).toBe(true);
    }
  });

  it("clock tree fans to sequential cells", () => {
    const segs = clockTreeSegments([
      { typeId: "C-CLOCK", x: 40, y: 40 },
      { typeId: "C-REGISTER", x: 200, y: 40 },
      { typeId: "C-REGISTER", x: 200, y: 120 },
      { typeId: "C-SUBCIRCUIT", x: 360, y: 80 },
    ]);
    expect(segs.length).toBe(3);
    expect(needsClockTree({ hasClock: true, seqTargets: 3, wireCount: 0 })).toBe(true);
    expect(clockTreeStatusLine(3)).toMatch(/3 branch/);
    expect(
      edgeStepStatusLine({ phaseBefore: "0", phaseAfter: "1", qSummary: "q=1" }),
    ).toMatch(/rising edge/);
  });

  it("studio wires clock tree and edge step", () => {
    expect(app).toMatch(/distributeClockTree/);
    expect(app).toMatch(/stepClockEdge/);
    expect(app).toMatch(/data-seq-clock-tree/);
    expect(app).toMatch(/data-seq-edge-step/);
  });

  it("edge wave strip records rise/fall bits", () => {
    expect(edgeKind("0", "1")).toBe("rise");
    expect(edgeKind("1", "0")).toBe("fall");
    let w: import("./foundryFloor").EdgeWaveSample[] = [];
    w = pushEdgeWaveSample(w, { t: 1, edge: "rise", values: { CLK: "1", Q: "0" } });
    w = pushEdgeWaveSample(w, { t: 2, edge: "fall", values: { CLK: "0", Q: "1" } });
    const strip = formatEdgeWaveStrip(w);
    expect(strip.edges.join("")).toBe("↑↓");
    expect(strip.rows.some((r) => r.key === "Q" || r.key === "CLK")).toBe(true);
    expect(selectWaveSignalKeys({ Z: "1", Q: "0", CLK: "1", D: "1" })[0]).toMatch(/CLK/i);
    expect(waveStripAriaLabel(strip)).toMatch(/Edge wave/);
  });

  it("studio mounts edge wave strip on seq labs", () => {
    expect(app).toMatch(/data-edge-wave/);
    expect(app).toMatch(/pushEdgeWaveSample/);
    expect(app).toMatch(/edgeWaveStrip/);
    expect(app).toMatch(/setEdgeWave\(\[\]\)/);
  });

  it("analyzeEdgeTiming flags setup and hold patterns", () => {
    const setup = analyzeEdgeTiming([
      { t: 1, edge: "tick", values: { CLK: "0", D: "0" } },
      { t: 2, edge: "tick", values: { CLK: "0", D: "1" } },
      { t: 3, edge: "rise", values: { CLK: "1", D: "1", Q: "1" } },
    ]);
    // D changed on sample before rise → setup risk
    expect(setup.code === "setup" || setup.chips.some((c) => c.id === "setup")).toBe(true);

    const hold = analyzeEdgeTiming([
      { t: 1, edge: "rise", values: { CLK: "1", D: "1", Q: "1" } },
      { t: 2, edge: "tick", values: { CLK: "1", D: "0", Q: "1" } },
      { t: 3, edge: "fall", values: { CLK: "0", D: "0", Q: "1" } },
    ]);
    expect(hold.code).toBe("hold");
    expect(hold.level).toBe("blocked");

    const clean = analyzeEdgeTiming([
      { t: 1, edge: "tick", values: { CLK: "0", D: "1" } },
      { t: 2, edge: "rise", values: { CLK: "1", D: "1", Q: "1" } },
      { t: 3, edge: "fall", values: { CLK: "0", D: "1", Q: "1" } },
    ]);
    expect(clean.code === "capture_ok" || clean.code === "ok").toBe(true);
  });

  it("studio surfaces timing coach on seq HUD", () => {
    expect(app).toMatch(/analyzeEdgeTiming/);
    expect(app).toMatch(/data-timing-coach/);
    expect(app).toMatch(/edge-wave-data-tick/);
  });
