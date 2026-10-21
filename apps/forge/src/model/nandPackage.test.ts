import { describe, expect, it } from "vitest";
import { exportKiCadBoard, inspectBoard, validateBoard } from "@signal-foundry/project-model";
import type { Project } from "./types";
import { NAND_PACKAGE, canRealizeNand, realizationIsCurrent, realizeNand, validNandRealization } from "./nandPackage";

const fixture = (): Project => ({ id: "physical", name: "NAND", main: "main", updatedAt: 0, circuits: {
  main: { id: "main", name: "Main", notes: [], wires: [], parts: [{ id: "gate", kind: "nand", props: {}, x: 0, y: 0, rot: 0 }] },
} });

describe("explicit NAND package bridge", () => {
  it("maps a scalar NAND occurrence to the datasheet pins and joins physical nets on real copper", () => {
    const project = fixture();
    const realization = realizeNand(project, "main", "gate");
    expect(realization).not.toBeNull();
    const board = realization!.board;
    expect(validateBoard(board).ok).toBe(true);
    expect(board.devices.find((device) => device.id === "u1")!.pinBindings.map((binding) => [binding.portId, binding.packagePin])).toEqual([["i0", "1"], ["i1", "2"], ["o", "3"]]);
    expect(NAND_PACKAGE.pinout[6]).toBe("GND");
    expect(NAND_PACKAGE.pinout[13]).toBe("VCC");
    expect(inspectBoard(board).issues).toEqual([]);
    expect(inspectBoard(board).connectivity.every((net) => net.connected)).toBe(true);
    const exported = exportKiCadBoard(board);
    expect(exported.ok).toBe(true);
    if (exported.ok) {
      expect(exported.report.logicalBindingCount).toBe(3);
      expect(exported.report.connectivity.every((net) => net.connected)).toBe(true);
      expect(exported.content).toContain("GND");
    }
  });

  it("keeps mapping current through layout edits and rejects changed electrical revisions", () => {
    const project = fixture(); const realization = realizeNand(project, "main", "gate")!;
    expect(realizationIsCurrent(project, realization)).toBe(true);
    project.circuits.main!.parts[0]!.x = 50;
    expect(realizationIsCurrent(project, realization)).toBe(true);
    project.circuits.main!.parts[0]!.kind = "and";
    expect(realizationIsCurrent(project, realization)).toBe(false);
  });

  it("does not invent a package for buses, extra inputs or ambiguous child occurrences", () => {
    const project = fixture();
    expect(canRealizeNand(project, "main", "gate", ["instance"])).toBe(false);
    project.circuits.main!.parts[0]!.props.bits = 4;
    expect(realizeNand(project, "main", "gate")).toBeNull();
    project.circuits.main!.parts[0]!.props = { inputs: 3 };
    expect(realizeNand(project, "main", "gate")).toBeNull();
  });

  it("rejects imported mappings that mislabel package pins or power", () => {
    const project = fixture();
    const source = realizeNand(project, "main", "gate")!;
    expect(validNandRealization(source)).toBe(true);
    const wrongPins = structuredClone(source);
    const device = wrongPins.board.devices.find((entry) => entry.id === "u1")!;
    Object.assign(device.pinBindings[0]!, { packagePin: "2" });
    expect(realizationIsCurrent(project, wrongPins)).toBe(false);
    const wrongSupply = structuredClone(source);
    Object.assign(wrongSupply.board.nets.find((net) => net.id === "gnd")!, { name: "+3V3" });
    expect(realizationIsCurrent(project, wrongSupply)).toBe(false);
    expect(validNandRealization({ version: 1 })).toBe(false);
    expect(validNandRealization(null)).toBe(false);
  });
});
