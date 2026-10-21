import { describe, expect, it } from "vitest";
import { assessConnection, connectionCompatibility, resolveConnectionPort } from "./connection";
import type { Circuit, Part, Project } from "./types";

const part = (id: string, kind: string, bits = 1): Part => ({
  id,
  kind,
  x: 0,
  y: 0,
  rot: 0,
  props: { bits },
});
function fixture() {
  const circuit: Circuit = {
    id: "main",
    name: "Main",
    notes: [],
    parts: [
      part("a", "number", 8),
      part("b", "number", 8),
      part("y", "probe", 8),
      part("narrow", "probe", 4),
      part("gate", "not", 8),
    ],
    wires: [],
  };
  const project: Project = {
    id: "test",
    name: "Test",
    main: circuit.id,
    updatedAt: 0,
    circuits: { [circuit.id]: circuit },
  };
  return { project, circuit };
}

describe("connection assessment", () => {
  it("shares the same constant-time compatibility rules with resolved scene pins", () => {
    const { project, circuit } = fixture();
    const pins = circuit.parts.flatMap((part) =>
      ["o", "i", "i0"].flatMap((pin) => {
        const port = resolveConnectionPort(project, circuit, { part: part.id, pin });
        return port ? [{ ...port.ref, dir: port.pin.dir, width: port.pin.width }] : [];
      }),
    );
    for (const a of pins)
      for (const b of pins) {
        const compatibility = connectionCompatibility(a, b);
        const assessment = assessConnection(project, circuit, a, b);
        expect(assessment.ok).toBe(compatibility === "connect");
        expect(assessment.status).toBe(compatibility);
      }
  });

  it("normalizes real pin direction despite reversed endpoints and stale caller metadata", () => {
    const { project, circuit } = fixture();
    const assessment = assessConnection(
      project,
      circuit,
      { part: "y", pin: "i", dir: "out" },
      { part: "a", pin: "o", dir: "in" },
    );
    expect(assessment).toMatchObject({
      ok: true,
      status: "connect",
      from: { ref: { part: "a", pin: "o" }, pin: { dir: "out", width: 8 } },
      to: { ref: { part: "y", pin: "i" }, pin: { dir: "in", width: 8 } },
    });
    expect(circuit.wires).toEqual([]);
  });

  it("retains named target and width information for honest invalid previews", () => {
    const { project, circuit } = fixture();
    circuit.parts[0]!.label = "Address bus";
    circuit.parts[3]!.label = "Nibble display";
    const assessment = assessConnection(
      project,
      circuit,
      { part: "a", pin: "o" },
      { part: "narrow", pin: "i" },
    );
    expect(assessment).toMatchObject({
      ok: false,
      status: "width-mismatch",
      from: { partName: "Address bus", pin: { width: 8 } },
      to: { partName: "Nibble display", pin: { width: 4 } },
    });
    expect(resolveConnectionPort(project, circuit, { part: "a", pin: "missing" })).toBeNull();
  });

  it("rejects absent, same, and same-direction pins but accepts distinct feedback pins", () => {
    const { project, circuit } = fixture();
    const out = { part: "a", pin: "o" };
    expect(assessConnection(project, circuit, out, { part: "gone", pin: "i" }).status).toBe(
      "missing-port",
    );
    expect(assessConnection(project, circuit, out, { part: "y", pin: "old-input" }).status).toBe(
      "missing-port",
    );
    expect(assessConnection(project, circuit, out, out).status).toBe("same-pin");
    expect(assessConnection(project, circuit, out, { part: "b", pin: "o" }).status).toBe(
      "same-direction",
    );
    expect(
      assessConnection(project, circuit, { part: "gate", pin: "o" }, { part: "gate", pin: "i0" })
        .ok,
    ).toBe(true);
  });

  it("distinguishes existing links, replacement drivers, and the wire being reattached", () => {
    const { project, circuit } = fixture();
    const original = { id: "original", from: { part: "b", pin: "o" }, to: { part: "y", pin: "i" } };
    circuit.wires.push(original);
    expect(assessConnection(project, circuit, original.from, original.to)).toMatchObject({
      ok: true,
      status: "already-connected",
      existing: original,
      replaces: [],
    });
    expect(assessConnection(project, circuit, { part: "a", pin: "o" }, original.to)).toMatchObject({
      ok: true,
      status: "replace",
      existing: null,
      replaces: [original],
    });
    expect(
      assessConnection(project, circuit, { part: "a", pin: "o" }, original.to, {
        ignoreWireId: "original",
      }),
    ).toMatchObject({ status: "connect", existing: null, replaces: [] });
  });

  it("uses live reusable chip boundaries and preserves instance names", () => {
    const { project, circuit } = fixture();
    project.circuits.chip = {
      id: "chip",
      name: "Wide register",
      isChip: true,
      parts: [
        { ...part("data", "number", 32), label: "Data" },
        { ...part("q", "probe", 32), label: "Q" },
      ],
      wires: [],
      notes: [],
    };
    circuit.parts.push(
      { ...part("u", "chip"), label: "Pixel accumulator", props: { circuit: "chip" } },
      part("word", "number", 32),
    );
    const assessment = assessConnection(
      project,
      circuit,
      { part: "word", pin: "o" },
      { part: "u", pin: "data" },
    );
    expect(assessment).toMatchObject({
      ok: true,
      to: { partName: "Pixel accumulator", pinName: "Data", pin: { width: 32 } },
    });
    expect(
      assessConnection(project, circuit, { part: "a", pin: "o" }, { part: "u", pin: "data" })
        .status,
    ).toBe("width-mismatch");
  });
});
