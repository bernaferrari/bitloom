import { describe, expect, it } from "vitest";
import type { Circuit } from "../model/types";
import { checkBundle, collectChip, rekeyBundle } from "./blueprint";

const circ = (id: string, parts: Circuit["parts"], isChip = true): Circuit => ({
  id,
  name: id,
  parts,
  wires: [],
  notes: [],
  isChip,
});
const nand = (id: string) => ({ id, kind: "nand", x: 0, y: 0, rot: 0 as const, props: {} });
const use = (id: string, circuit: string) => ({
  id,
  kind: "chip",
  x: 0,
  y: 0,
  rot: 0 as const,
  props: { circuit },
  locked: true,
});

const project = {
  circuits: {
    main: circ("main", [use("u", "xor")], false),
    xor: circ("xor", [use("n1", "not"), use("n2", "not"), nand("g")]),
    not: circ("not", [nand("g")]),
    other: circ("other", [nand("g")]),
  },
};

describe("blueprint helpers", () => {
  it("collects a chip with its nested chips only", () => {
    const b = collectChip(project, "xor")!;
    expect(b.root).toBe("xor");
    expect(Object.keys(b.circuits).sort()).toEqual(["not", "xor"]);
    expect(collectChip(project, "nope")).toBeNull();
    expect(checkBundle(b)).toMatchObject({
      parts: 4,
      circuits: 2,
      missing: [],
      tooManyParts: false,
      tooLarge: false,
    });
  });

  it("flags missing nested chips and size limits", () => {
    const b = {
      root: "a",
      circuits: {
        a: circ("a", [use("x", "ghost"), ...Array.from({ length: 400 }, (_, i) => nand(`g${i}`))]),
      },
    };
    expect(checkBundle(b)).toMatchObject({ missing: ["ghost"], tooManyParts: true });
  });

  it("re-keys circuits and chip references", () => {
    let n = 0;
    const b = rekeyBundle(collectChip(project, "xor")!, () => `new${++n}`);
    const ids = Object.keys(b.circuits);
    expect(ids.sort()).toEqual(["new1", "new2"]);
    const root = b.circuits[b.root]!;
    expect(root.name).toBe("xor");
    const refs = root.parts.filter((p) => p.kind === "chip").map((p) => p.props.circuit);
    expect(refs.every((r) => ids.includes(String(r)))).toBe(true);
    expect(root.parts.some((p) => p.locked)).toBe(false);
    expect(Object.values(b.circuits).every((c) => c.isChip && c.id && b.circuits[c.id] === c)).toBe(
      true,
    );
  });
});
