import { createCircuitDoc, listComponents, listWires } from "@signal-foundry/collab";
import { createCircuitId } from "@signal-foundry/core";
import { describe, expect, it, vi } from "vitest";
import { MISSIONS } from "../lib/missions";
import { seedForMissionId } from "../lib/missionSeed";
import { STARTERS } from "../lib/starters";
import { applyStarterSeed, resetStarterSeedGuard, type StarterSeedHost } from "./starterSeeds";

function executeSeed(kind: string) {
  const binding = createCircuitDoc(createCircuitId());
  let status = "";
  let seededEmpty = false;
  let inputDrives: Record<string, string> = {};
  const host: StarterSeedHost = {
    binding,
    setStatus: (next) => {
      status = next;
    },
    setSeededEmpty: (next) => {
      seededEmpty = next;
    },
    fitCircuitToView: vi.fn(),
    refresh: vi.fn(),
    runSim: vi.fn(),
    armPlaceType: vi.fn(),
    setInputDrives: (next) => {
      inputDrives = typeof next === "function" ? next(inputDrives) : next;
    },
    inputDrives: () => inputDrives,
    track: vi.fn(),
    setInspectorTab: vi.fn(),
    setSelectedIds: vi.fn(),
    setRightPanelOpen: vi.fn(),
  };

  resetStarterSeedGuard();
  applyStarterSeed(host, kind);
  return { host, status, seededEmpty, components: listComponents(binding) };
}

const missionSeeds = MISSIONS.flatMap((mission) => (mission.seed ? [mission.seed] : []));
const publicSeeds = [
  ...new Set([...STARTERS.map((starter) => starter.seed), ...missionSeeds]),
].filter((seed): seed is string => seed !== "blank");

describe("starterSeeds runtime contract", () => {
  it("gives every seeded circuit lesson the ports used by its grading interface", () => {
    for (const mission of MISSIONS) {
      // These lessons grade a written design or a separate lab, not board I/O.
      if (mission.scaffold === "blueprint" || mission.kind === "static_cert") continue;
      const seed = seedForMissionId(mission.id, mission.seed);
      if (!seed) continue;
      const { components } = executeSeed(seed);
      const inputs = components
        .filter((part) => part.typeId === "C-INPUT")
        .map((part) => part.label)
        .sort();
      const outputs = components
        .filter((part) => part.typeId === "C-LED" || part.typeId === "C-OUTPUT")
        .map((part) => part.label)
        .sort();
      expect(inputs, `${mission.id} (${seed}) inputs`).toEqual([...mission.inputs].sort());
      expect(outputs, `${mission.id} (${seed}) outputs`).toEqual([...mission.outputs].sort());
    }
  });

  it("executes every public starter and mission seed without source inspection", () => {
    expect(publicSeeds.length).toBeGreaterThan(1_000);
    for (const seed of publicSeeds) {
      const result = executeSeed(seed);
      expect(result.status, seed).not.toMatch(/Unknown starter seed/);
      expect(result.seededEmpty, seed).toBe(true);
      expect(result.components.length, seed).toBeGreaterThan(0);
      expect(result.host.refresh, seed).toHaveBeenCalled();
    }
  });

  it.each(["sf.counter4", "sf.pwm2"])("launches %s with the ports its lesson requires", (id) => {
    const mission = MISSIONS.find((m) => m.id === id)!;
    const result = executeSeed(seedForMissionId(id, mission.seed)!);
    const inputLabels = result.components
      .filter((part) => part.typeId === "C-INPUT")
      .map((part) => part.label)
      .sort();
    const outputLabels = result.components
      .filter((part) => part.typeId === "C-LED" || part.typeId === "C-OUTPUT")
      .map((part) => part.label)
      .sort();
    expect(inputLabels).toEqual([...mission.inputs].sort());
    expect(outputLabels).toEqual([...mission.outputs].sort());
    expect(listWires(result.host.binding)).toHaveLength(0);
  });

  it("keeps the first-light seed learner-built and arms NOT", () => {
    const result = executeSeed("inverter");
    expect(result.components.map(({ typeId }) => typeId)).toEqual(["C-INPUT", "C-LED"]);
    expect(result.host.armPlaceType).toHaveBeenCalledWith("C-NOT");
    expect(result.host.refresh).toHaveBeenCalledTimes(1);
  });

  it("seeds Play beat one as exactly A and Y with no solved topology", () => {
    const result = executeSeed("play-first-light");
    expect(result.components.map(({ typeId }) => typeId)).toEqual(["C-INPUT", "C-OUTPUT"]);
    expect(listWires(result.host.binding)).toHaveLength(0);
    expect(result.host.armPlaceType).not.toHaveBeenCalled();
  });

  it("seeds Play beat two with an available, unwired NOT", () => {
    const result = executeSeed("play-first-light-beat2");
    expect(result.components.map(({ typeId }) => typeId)).toEqual(["C-INPUT", "C-NOT", "C-OUTPUT"]);
    expect(listWires(result.host.binding)).toHaveLength(0);
    expect(result.host.armPlaceType).toHaveBeenCalledWith("C-NOT");
  });

  it("applies the same first-light seed only once when hydration recreates the binding", () => {
    const result = executeSeed("inverter");
    const recreatedBinding = { ...result.host.binding };

    applyStarterSeed({ ...result.host, binding: recreatedBinding }, "not");

    expect(listComponents(result.host.binding).map(({ typeId }) => typeId)).toEqual([
      "C-INPUT",
      "C-LED",
    ]);
    expect(result.host.refresh).toHaveBeenCalledTimes(1);
  });

  it("keeps Gate 1 seeded as I/O-only and arms NAND", () => {
    const result = executeSeed("gate1-boss");
    expect(result.components.map(({ typeId }) => typeId)).toEqual(["C-INPUT", "C-INPUT", "C-LED"]);
    expect(result.host.armPlaceType).toHaveBeenCalledWith("C-NAND");
    expect(result.host.refresh).toHaveBeenCalledTimes(1);
  });

  it("handles blank as a real no-topology starter", () => {
    const result = executeSeed("blank");
    expect(result.components).toHaveLength(0);
    expect(result.status).toMatch(/Blank board/);
    expect(result.host.refresh).not.toHaveBeenCalled();
  });
});
