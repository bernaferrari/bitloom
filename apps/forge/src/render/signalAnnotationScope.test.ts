import { describe, expect, it } from "vitest";
import type { Part, Project, Wire } from "../model/types";
import { signalAnnotationScope, signalPortInScope, signalRuleInScope, SIGNAL_ANNOTATION_PART_CAP } from "./signalAnnotationScope";

const part = (id: string, kind: string): Part => ({ id, kind, x: 0, y: 0, rot: 0, props: {} });
const wire = (id: string, from: string, to: string, pin = "i0"): Wire => ({ id, from: { part: from, pin: "o" }, to: { part: to, pin } });
function projectFor(parts: Part[], wires: Wire[]): Project {
  return { id: "scope", name: "Scope", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", parts, wires, notes: [] } } };
}

describe("selection-specific annotation scope", () => {
  it("explains only a selected gate, independently of its connected neighbours", () => {
    const project = projectFor([part("a", "switch"), part("gate", "xor"), part("split", "split")], [wire("input", "a", "gate"), wire("result", "gate", "split", "i")]);
    const scope = signalAnnotationScope(project, "main", ["gate"])!;
    expect([...scope.parts]).toEqual([["gate", null]]);
    expect(signalPortInScope(scope, "gate", "i0")).toBe(true);
    expect(signalPortInScope(scope, "a", "o")).toBe(false);
    expect(signalRuleInScope(scope, "gate")).toBe(true);
    expect(signalRuleInScope(scope, "split")).toBe(false);
  });

  it("explains the exact endpoints of a selected wire without endpoint rules or sibling ports", () => {
    const project = projectFor([part("gate", "xor"), part("split", "split")], [wire("result", "gate", "split", "i")]);
    const scope = signalAnnotationScope(project, "main", ["result"])!;
    expect([...scope.parts.keys()]).toEqual(["gate", "split"]);
    expect(signalPortInScope(scope, "gate", "o")).toBe(true);
    expect(signalPortInScope(scope, "gate", "i0")).toBe(false);
    expect(signalPortInScope(scope, "split", "i")).toBe(true);
    expect(signalPortInScope(scope, "split", "o0")).toBe(false);
    expect(scope.rules.size).toBe(0);
  });

  it.each(["switch", "button", "number", "clock"])("shows the immediate %s gate result and rule without expanding other inputs or downstream gates", (kind) => {
    const project = projectFor([part("a", kind), part("gate", "xor"), part("split", "split"), part("next", "not")], [wire("input", "a", "gate"), wire("fork", "a", "split", "i"), wire("result", "gate", "next")]);
    const scope = signalAnnotationScope(project, "main", ["a"])!;
    expect([...scope.parts.keys()]).toEqual(["a", "gate", "split"]);
    expect(signalPortInScope(scope, "gate", "i0")).toBe(true);
    expect(signalPortInScope(scope, "gate", "o")).toBe(true);
    expect(signalPortInScope(scope, "gate", "i1")).toBe(false);
    expect(signalPortInScope(scope, "split", "i")).toBe(true);
    expect(signalPortInScope(scope, "split", "o0")).toBe(false);
    expect(signalRuleInScope(scope, "gate")).toBe(true);
    expect(signalRuleInScope(scope, "next")).toBe(false);
    expect(signalPortInScope(scope, "next", "i0")).toBe(false);
    expect(signalPortInScope(scope, "next", "o")).toBe(false);
    expect(scope.rules).toEqual(new Set(["a", "gate"]));
  });

  it("leaves unselected, All, note-only and stale selections to the explicit detail policy", () => {
    const project = projectFor([part("gate", "xor")], []);
    expect(signalAnnotationScope(project, "main", [])).toBeNull();
    expect(signalAnnotationScope(project, "main", ["note-only", "stale"])).toBeNull();
    expect(signalAnnotationScope(project, "main", ["gate"], "all")).toBeNull();
  });

  it("prioritizes explicit multi-selection over bounded consequences and refreshes after edits", () => {
    const gates = Array.from({ length: 80 }, (_, index) => part(`gate${index}`, "xor"));
    const project = projectFor([part("a", "switch"), ...gates], gates.map((gate) => wire(gate.id, "a", gate.id)));
    const selected = ["a", "gate79"];
    const scope = signalAnnotationScope(project, "main", selected)!;
    expect(scope.parts.size).toBe(SIGNAL_ANNOTATION_PART_CAP);
    expect([...scope.parts.keys()].slice(0, 2)).toEqual(selected);
    expect(scope.parts.get("gate79")).toBeNull();
    expect(scope.rules.size).toBe(SIGNAL_ANNOTATION_PART_CAP);
    expect(signalRuleInScope(scope, "gate40")).toBe(false);
    expect(signalAnnotationScope(project, "main", selected)).toBe(scope);
    project.circuits.main = { ...project.circuits.main!, wires: [] };
    expect([...signalAnnotationScope(project, "main", selected)!.parts.keys()]).toEqual(selected);
  });
});
