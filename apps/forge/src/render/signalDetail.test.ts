import { describe, expect, it } from "vitest";
import { EXAMPLES } from "../game/examples";
import { buildFirstPixelProject } from "../game/firstPixel";
import { buildScene } from "../canvas/scene";
import { focusedSignals } from "../canvas/signalLayout";
import { Engine } from "../sim/engine";
import { focusedSignalParts, observedSignalAnnotations, SIGNAL_LABEL_CAP } from "../view3d/signalExplanation3d";
import type { Part, Project } from "../model/types";

const view = { x: -400, y: -400, zoom: 1 };
const focus2D = (project: Project, selected: string[] = [], detail: "contextual" | "all" = "contextual") => focusedSignals(buildScene(project.circuits[project.main]!, project), selected, view, 4000, 4000, detail);

describe("contextual signal detail across dimensions", () => {
  it("keeps small lessons quiet until selection, while deliberate All retains their complete explanation", () => {
    for (const project of [buildFirstPixelProject(), EXAMPLES.find((example) => example.id === "half-adder")!.build()]) {
      expect(focus2D(project).focus).toEqual(new Set());
      expect(focus2D(project).parts).toEqual([]);
      expect(focus2D(project).wires).toEqual([]);
      expect(focusedSignalParts(project, project.main, [])).toEqual(new Set());
      for (const id of ["stale", project.circuits[project.main]!.notes[0]?.id ?? "note-only"]) {
        expect(focusedSignalParts(project, project.main, [id])).toEqual(new Set());
        expect(focus2D(project, [id]).focus).toEqual(new Set());
      }
      const engine = new Engine(); engine.compile(project, project.main);
      expect(observedSignalAnnotations(project, project.main, engine, [], () => .2)).toEqual([]);
      const selected = project.circuits[project.main]!.parts[0]!.id;
      expect(focus2D(project, [selected]).parts[0]!.part.id).toBe(selected);
      expect(observedSignalAnnotations(project, project.main, engine, [selected], () => .2).length).toBeGreaterThan(0);
      expect(focus2D(project, [], "all").focus).toBeNull();
      expect(focus2D(project, [], "all").wires.map((wire) => wire.wire.id)).toEqual(project.circuits[project.main]!.wires.map((wire) => wire.id));
      expect(observedSignalAnnotations(project, project.main, engine, [], () => .2, { detail: "all" }).length).toBeGreaterThan(0);
    }
  });

  it("keeps the three-stage GPU quiet until a stage or exact route is inspected", () => {
    const project = EXAMPLES.find((example) => example.id === "gpu")!.build(), circuit = project.circuits[project.main]!;
    const engine = new Engine(); engine.compile(project, project.main);
    const quiet = focus2D(project);
    expect(quiet.parts).toEqual([]);
    expect(quiet.wires).toEqual([]);
    expect(circuit.wires.length).toBeGreaterThan(0);
    expect(focusedSignalParts(project, project.main, [])).toEqual(new Set());
    expect(observedSignalAnnotations(project, project.main, engine, [], () => .2)).toEqual([]);
    const shader = circuit.parts.find((part) => part.kind === "chip" && project.circuits[String(part.props.circuit)]?.name === "Compute colour")!;
    expect(focus2D(project, [shader.id]).parts[0]!.part.id).toBe(shader.id);
    const selected = focusedSignalParts(project, project.main, [shader.id])!;
    expect(selected.size).toBe(3);
    expect(focus2D(project, [shader.id]).parts.map((part) => part.part.id)).toEqual([shader.id]);
    const shaderLabels = observedSignalAnnotations(project, project.main, engine, [shader.id], () => .2);
    expect(shaderLabels.every((label) => label.part === shader.id)).toBe(true);
    expect(shaderLabels).toHaveLength(7);
    const attached = circuit.wires.filter((wire) => wire.from.part === shader.id || wire.to.part === shader.id);
    expect(focus2D(project, [shader.id]).wires.map((wire) => wire.wire.id)).toEqual(attached.map((wire) => wire.id));
    const route = circuit.wires[0]!;
    expect(focus2D(project, [route.id]).wires.map((wire) => wire.wire.id)).toEqual([route.id]);
    const all = observedSignalAnnotations(project, project.main, engine, [], () => .2, { detail: "all" });
    expect(all.length).toBeGreaterThan(0); expect(all.length).toBeLessThanOrEqual(SIGNAL_LABEL_CAP);
    expect(focus2D(project, [], "all").parts).toHaveLength(circuit.parts.length);
  });

  it("keeps port-dense components quiet and preserves exact unknowns when selected", () => {
    const project: Project = { id: "dense-ports", name: "Ports", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", wires: [], notes: [], parts: [
      { id: "split", kind: "split", x: 0, y: 0, rot: 0, props: { bits: 32 } },
    ] } } };
    const engine = new Engine(); engine.compile(project, "main");
    expect(focus2D(project).parts).toEqual([]);
    expect(focusedSignalParts(project, "main", [])).toEqual(new Set());
    expect(focusedSignalParts(project, "main", ["note-only"])).toEqual(new Set());
    const label = observedSignalAnnotations(project, "main", engine, ["split"], () => .2).find((label) => label.key === "split:in:i")!;
    expect(label.detail).toContain("X".repeat(32));
    expect(label.tone).toBe("unknown");
  });

  it("spends the All budget on visible parts and prioritizes a far-end selection", () => {
    const parts: Part[] = Array.from({ length: 220 }, (_, index) => ({ id: `gate${index}`, kind: "not", x: index * 20, y: 0, rot: 0, props: {} }));
    const project: Project = { id: "far-end", name: "Far end", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", notes: [], wires: [], parts } } };
    const engine = new Engine(); engine.compile(project, "main");
    const selected = observedSignalAnnotations(project, "main", engine, ["gate219"], () => .2, { detail: "all" });
    expect(selected[0]!.part).toBe("gate219"); expect(selected.length).toBeLessThanOrEqual(SIGNAL_LABEL_CAP);
    const visible = observedSignalAnnotations(project, "main", engine, [], () => .2, { detail: "all", visiblePart: (part) => part.x >= 210 * 20 });
    expect(visible[0]!.part).toBe("gate210"); expect(new Set(visible.map((label) => label.part)).size).toBe(10);
    const scene = buildScene(project.circuits.main!, project);
    const result = focusedSignals(scene, ["gate219"], { x: 210 * 200, y: -100, zoom: 1 }, 2400, 1000, "all");
    expect(result.parts[0]!.part.id).toBe("gate219");
  });

  it("reserves annotation detail for explicit components before a mixed selection's wire context", () => {
    const parts: Part[] = Array.from({ length: 40 }, (_, index) => ({ id: `gate${index}`, kind: "not", x: index, y: index, rot: 0, props: {} }));
    const project: Project = { id: "mixed-detail", name: "Mixed selection", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", notes: [], parts, wires: [{ id: "context", from: { part: "gate38", pin: "o" }, to: { part: "gate39", pin: "i0" } }] } } };
    const selected = ["context", ...parts.slice(0, 32).map((part) => part.id)];
    const engine = new Engine(); engine.compile(project, "main");
    const ids = new Set(parts.slice(0, 32).map((part) => part.id));
    expect(new Set(focus2D(project, selected).parts.map((part) => part.part.id))).toEqual(ids);
    expect(new Set(observedSignalAnnotations(project, "main", engine, selected, () => .2).map((label) => label.part))).toEqual(ids);
  });
});
