import { describe, expect, it } from "vitest";
import { chipGeom, circuitTransistors, platformTier } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { circuitArea, formatArea, partArea, UM2_PER_TRANSISTOR } from "./area";

const part = (id: string, kind: string, props: Part["props"] = {}): Part => ({ id, kind, x: 0, y: 0, rot: 0, props });
const circuit = (id: string, parts: Part[]): Circuit => ({ id, name: id, parts, wires: [], notes: [] });

describe("silicon area and platforms", () => {
  const io = [part("a", "switch"), part("y", "led")];
  const small = circuit("small", [...io, part("n", "nand")]);
  const adder = circuit("adder", [...io, ...Array.from({ length: 12 }, (_, i) => part(`add${i}`, "add", { bits: 8 }))]);
  const project: Project = { id: "p", name: "p", main: "main", updatedAt: 0, circuits: { small, adder,
    main: circuit("main", [part("c1", "chip", { circuit: "small" }), part("c2", "chip", { circuit: "adder" })]) } };

  it("counts transistors through chips and turns them into area", () => {
    expect(circuitTransistors(small, project.circuits)).toBe(4);
    expect(circuitTransistors(project.circuits.main!, project.circuits)).toBe(4 + 12 * 28 * 8);
    expect(partArea(project.circuits.main!.parts[1]!, project)).toBeCloseTo(12 * 28 * 8 * UM2_PER_TRANSISTOR);
    expect(circuitArea(project.circuits.main!, project)).toBeGreaterThan(partArea(project.circuits.main!.parts[1]!, project));
  });

  it("gives bigger designs bigger platforms, with pins centred on their sides", () => {
    expect(platformTier(4).size).toBe("S");
    expect(platformTier(2_688).size).toBe("L");
    const tiny = chipGeom(small, project);
    const big = chipGeom(adder, project);
    expect(big.w * big.h).toBeGreaterThan(tiny.w * tiny.h);
    expect(big.platform).toBe("L");
    const pin = big.pins.find((p) => p.dir === "in")!;
    expect(pin.at).toBe(big.h / 2);
  });

  it("speaks in µm² for small designs and mm² for big ones", () => {
    expect(formatArea(0.6)).toBe("0.6 µm²");
    expect(formatArea(48)).toBe("48 µm²");
    expect(formatArea(2_500_000)).toBe("2.50 mm²");
  });
});
