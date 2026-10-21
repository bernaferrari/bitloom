import { describe, expect, it } from "vitest";
import type { Part, Project, Wire } from "../model/types";
import { buildScene } from "./scene";
import { focusedSignals } from "./signalLayout";

const part = (id: string, kind: string, x: number, y: number): Part => ({ id, kind, x, y, rot: 0, props: {} });
const wire = (id: string, from: string, to: string, pin: string): Wire => ({ id, from: { part: from, pin: "o" }, to: { part: to, pin } });
const project: Project = { id: "operated-scope", name: "One consequence", main: "main", updatedAt: 1, circuits: {
  main: { id: "main", name: "Main", notes: [], parts: [part("a", "switch", 0, 0), part("b", "switch", 0, 8), part("gate", "xor", 12, 2), part("lamp", "led", 26, 2), part("next", "not", 26, 8), part("end", "led", 40, 8), part("split", "split", 12, 16)], wires: [
    wire("input", "a", "gate", "i0"), wire("other-input", "b", "gate", "i1"), wire("output", "gate", "lamp", "i"), wire("next-input", "gate", "next", "i0"), wire("next-result", "next", "end", "i"), wire("split-input", "a", "split", "i"),
    { id: "split-output", from: { part: "split", pin: "b0" }, to: { part: "end", pin: "i" } },
  ] },
} };
const scene = buildScene(project.circuits.main!, project);
const focus = (selection: string[], detail: "contextual" | "all" = "contextual") => focusedSignals(scene, selection, { x: -100, y: -100, zoom: 1 }, 1200, 1000, detail);

describe("actual 2D traffic scope", () => {
  it("keeps an unselected small workbench quiet, with explicit All remaining available", () => {
    expect(focus([]).parts).toEqual([]); expect(focus([]).wires).toEqual([]);
    expect(focus([], "all").wires).toHaveLength(scene.wires.length);
  });

  it("carries an operated input through one primitive gate result without following unrelated branches", () => {
    expect(focus(["a"]).wires.map((info) => info.wire.id)).toEqual(["input", "output", "next-input", "split-input"]);
    expect(focus(["input"]).wires.map((info) => info.wire.id)).toEqual(["input"]);
    expect(focus(["gate"]).wires.map((info) => info.wire.id)).toEqual(["input", "other-input", "output", "next-input"]);
  });
});
