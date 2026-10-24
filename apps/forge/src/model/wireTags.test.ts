import { describe, expect, it } from "vitest";
import type { Circuit, Part, Project, Wire } from "./types";
import { markerSpots, nextWireTag, normalizeWireLabel, signalWires, sleeveRanges, subPolyline, verilogBaseName, withWireTags } from "./wireTags";
import { decodeShare, encodeShare, readProject } from "../state/share";
import { decodeClipboard, encodeClipboard, CLIPBOARD_MARKER, CLIPBOARD_VERSION } from "../state/clipboard";
import { exportVerilog } from "../export/verilog";
import { activeCircuit, editor, loadProject, setWireTags, undo, redo } from "../state/editor";

const part = (id: string, kind: string, x = 0, y = 0, label?: string): Part => ({ id, kind, x, y, rot: 0, props: {}, ...(label ? { label } : {}) });
const wire = (id: string, from: string, to: string, toPin = "i0", extra: Partial<Wire> = {}): Wire => ({ id, from: { part: from, pin: "o" }, to: { part: to, pin: toPin }, ...extra });
const circuit = (wires: Wire[]): Circuit => ({
  id: "m",
  name: "Main",
  notes: [],
  parts: [part("a", "switch", 0, 0, "A"), part("b", "switch", 0, 6, "B"), part("g", "and", 10, 0), part("n", "not", 10, 8), part("y", "led", 20, 0, "Y")],
  wires,
});
const project = (c: Circuit): Project => ({ id: "p", name: "p", main: c.id, circuits: { [c.id]: c }, updatedAt: 0 });
const tagged = () =>
  circuit([
    wire("w1", "a", "g", "i0", { tag: "violet", label: "carry" }),
    wire("w2", "a", "n", "i0"),
    wire("w3", "b", "g", "i1"),
    wire("w4", "g", "y", "i", { tag: "teal", label: "addr[3:0]" }),
  ]);

describe("wire tags in the model", () => {
  it("normalises names and cycles colours through none", () => {
    expect(normalizeWireLabel("  carry \n out ")).toBe("carry out");
    expect(normalizeWireLabel("x".repeat(80))).toHaveLength(40);
    expect(nextWireTag(undefined)).toBe("violet");
    expect(nextWireTag("olive")).toBeUndefined();
    expect(nextWireTag(undefined, -1)).toBe("olive");
  });

  it("finds every wire of a signal and sets or clears tags without touching the rest", () => {
    const c = tagged();
    expect(signalWires(c, "w1").map((w) => w.id)).toEqual(["w1", "w2"]);
    const named = withWireTags(c, new Set(["w2"]), { label: "carry", tag: "pink" });
    expect(named.wires[1]).toMatchObject({ label: "carry", tag: "pink" });
    expect(named.wires[0]).toBe(c.wires[0]);
    const cleared = withWireTags(named, new Set(["w2"]), { label: null, tag: null });
    expect(cleared.wires[1]).toEqual(c.wires[1]);
    expect(withWireTags(c, new Set(["w1"]), { tag: "violet" })).toBe(c);
  });

  it("is one undo step, and can name a whole signal", () => {
    loadProject(project(circuit([wire("w1", "a", "g"), wire("w2", "a", "n"), wire("w3", "b", "g", "i1")])), { fit: false });
    setWireTags(["w1"], { label: "sel", tag: "brown" }, { wholeSignal: true });
    expect(activeCircuit().wires.map((w) => w.label ?? null)).toEqual(["sel", "sel", null]);
    expect(editor.get().past).toHaveLength(1);
    undo();
    expect(activeCircuit().wires.every((w) => !w.label && !w.tag)).toBe(true);
    redo();
    expect(activeCircuit().wires[1]).toMatchObject({ label: "sel", tag: "brown" });
  });
});

describe("marker placement", () => {
  const px = [{ x: 0, y: 0 }, { x: 400, y: 0 }, { x: 400, y: 300 }, { x: 900, y: 300 }];
  const cum = [0, 400, 700, 1200];

  it("puts markers on straight runs, repeats them on long wires and keeps clear of boxes", () => {
    const spots = markerSpots(px, cum, { w: 40, h: 12 }, []);
    expect(spots.length).toBe(3);
    for (const s of spots) expect(s.y === 0 || s.y === 300 || s.x === 400).toBe(true);
    const avoid = [{ x0: -10, y0: -20, x1: 420, y1: 20 }];
    expect(markerSpots(px, cum, { w: 40, h: 12 }, avoid).every((s) => s.y !== 0)).toBe(true);
  });

  it("cuts sleeves out of a polyline across corners", () => {
    expect(subPolyline(px, cum, 390, 410)).toEqual([{ x: 390, y: 0 }, { x: 400, y: 0 }, { x: 400, y: 10 }]);
    expect(sleeveRanges(200)).toEqual([[5, 15], [185, 195]]);
  });
});

describe("share links and the clipboard keep tags, and stay compatible", () => {
  it("round-trips tags through a share link", async () => {
    const body = await encodeShare({ kind: "circuit", project: project(tagged()) });
    const decoded = await decodeShare(body);
    expect(decoded.ok).toBe(true);
    if (!decoded.ok) return;
    const wires = decoded.share.project.circuits.m!.wires;
    expect(wires[0]).toMatchObject({ tag: "violet", label: "carry" });
    expect(wires[1]!.tag).toBeUndefined();
    expect(wires[3]).toMatchObject({ tag: "teal", label: "addr[3:0]" });
  });

  it("opens old projects without tags, and drops unknown colours instead of refusing the link", () => {
    const old = readProject({ name: "old", main: "m", circuits: { m: circuit([wire("w1", "a", "g")]) } });
    expect(old.ok && old.project.circuits.m!.wires[0]).toEqual(wire("w1", "a", "g"));
    const odd = readProject({ name: "odd", main: "m", circuits: { m: circuit([wire("w1", "a", "g", "i0", { tag: "neon" as never, label: 7 as never })]) } });
    expect(odd.ok).toBe(true);
    if (odd.ok) expect(odd.project.circuits.m!.wires[0]).toEqual(wire("w1", "a", "g"));
  });

  it("round-trips tags through the system clipboard and still reads an old copy", () => {
    const c = tagged();
    const clip = { project: "p", parts: c.parts, wires: c.wires, notes: [], circuits: {} };
    const back = decodeClipboard(encodeClipboard(clip), readProject);
    expect(back?.wires[0]).toMatchObject({ tag: "violet", label: "carry" });
    const oldCopy = JSON.stringify({ forge: CLIPBOARD_MARKER, v: CLIPBOARD_VERSION, project: "p", parts: c.parts, wires: [wire("w1", "a", "g")], notes: [], circuits: {} });
    expect(decodeClipboard(oldCopy, readProject)?.wires).toEqual([wire("w1", "a", "g")]);
  });
});

describe("Verilog uses wire names", () => {
  it("names a labelled signal after its wire, and leaves ports alone", () => {
    expect(verilogBaseName("addr[3:0]")).toBe("addr");
    expect(verilogBaseName("carry out")).toBe("carry_out");
    const c = circuit([
      wire("w1", "a", "g", "i0", { label: "A_in" }),
      wire("w3", "b", "g", "i1"),
      wire("w4", "g", "y", "i", { label: "carry out" }),
      wire("w5", "a", "n", "i0"),
    ]);
    const source = exportVerilog(project(c), "m").source!;
    expect(source).toContain("wire carry_out;");
    expect(source).toContain("assign carry_out = A & B;");
    expect(source).toContain("assign Y = carry_out;");
    expect(source).not.toContain("A_in");
  });

  it("keeps names unique and never uses a keyword", () => {
    const c = circuit([wire("w4", "g", "y", "i", { label: "Y" }), wire("w5", "a", "n", "i0"), wire("w6", "n", "g", "i1", { label: "wire" })]);
    const source = exportVerilog(project(c), "m").source!;
    expect(source).toContain("wire Y_1;");
    expect(source).toContain("wire n_wire;");
  });
});
