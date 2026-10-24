import { describe, expect, it } from "vitest";
import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { buildScene, computeNets } from "./scene";
import { hoverTip } from "./hoverTip";

describe("Inspector-aware body hover", () => {
  it("suppresses only the explained body card and preserves exact operational pin/wire feedback", () => {
    const project: Project = { id: "hover", name: "Hover", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
      { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
      { id: "gate", kind: "xor", x: 15, y: 0, rot: 0, props: {} },
    ], wires: [{ id: "signal", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } }] } } };
    const engine = new Engine(); engine.compile(project, "main"); engine.setInput("a", 1);
    const scene = buildScene(project.circuits.main!, project), nets = computeNets(scene, engine);
    const tip = (kind: "part" | "pin" | "wire", id: string, explained?: string[]) => hoverTip({ sx: 0, sy: 0, kind, id }, scene, nets, project, "en", (net, width) => engine.value(net, width), explained);
    expect(tip("part", "gate")).not.toBeNull();
    expect(tip("part", "gate", ["gate"])).toBeNull();
    expect(tip("part", "a", ["gate"])).not.toBeNull();
    expect(tip("pin", "gate:i0", ["gate"])?.value).toContain("= 1");
    expect(tip("wire", "signal", ["gate"])?.value).toBe("1");
    expect(tip("part", "gate", [])).not.toBeNull();
  });
});

describe("pin hover card", () => {
  it("reads like a datasheet line: name · direction · width, with the part as the quiet second line", () => {
    const project: Project = { id: "pins", name: "Pins", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
      { id: "add", kind: "add", x: 0, y: 0, rot: 0, props: { bits: 4 } },
    ], wires: [] } } };
    const engine = new Engine(); engine.compile(project, "main");
    const scene = buildScene(project.circuits.main!, project), nets = computeNets(scene, engine);
    const tip = (id: string) => hoverTip({ sx: 0, sy: 0, kind: "pin", id }, scene, nets, project, "en", (net, width) => engine.value(net, width));
    expect(tip("add:s")?.text).toBe("S · out · 4 bit");
    expect(tip("add:a")?.text).toBe("A · in · 4 bit");
    expect(tip("add:co")?.text).toMatch(/ · out · 1 bit$/);
    expect(tip("add:s")?.sub).toBeTruthy();
  });
});
