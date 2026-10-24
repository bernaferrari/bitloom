import { describe, expect, it } from "vitest";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { buildScene } from "./scene";
import { buildChange, cascadeDelay, snapEnd } from "./buildMotion";
import { repeatGain } from "../ui/sound";

const part = (id: string, kind: string, x: number, y: number): Part => ({ id, kind, x, y, rot: 0, props: {} });
function scene(parts: Part[], wires: Wire[] = []) {
  const c: Circuit = { id: "m", name: "M", parts, wires, notes: [] };
  const p: Project = { id: "p", name: "P", main: "m", circuits: { m: c }, updatedAt: 0 };
  return buildScene(c, p);
}
const base = [part("s", "switch", 0, 0), part("g", "and", 8, 0), part("l", "led", 16, 0)];

describe("build feedback", () => {
  it("names what one edit did", () => {
    const a = scene(base);
    expect(buildChange(a, scene([...base, part("x", "or", 0, 8)]), null)?.kind).toBe("place");
    expect(buildChange(a, scene([...base, ...[1, 2, 3, 4].map((i) => part(`c${i}`, "and", 8, 6 * i))]), null)?.kind).toBe("stamp");
    expect(buildChange(a, scene(base.slice(0, 2)), null)?.kind).toBe("remove");
    const chip = { ...part("k", "chip", 0, 0), props: { circuit: "m" } };
    expect(buildChange(a, scene([chip, base[2]!]), null)?.kind).toBe("chip");
    const wired = scene(base, [{ id: "w", from: { part: "g", pin: "o" }, to: { part: "l", pin: "i" } }]);
    expect(buildChange(a, wired, null)?.kind).toBe("connect");
    const moved = scene([base[0]!, { ...base[1]!, x: 9 }, base[2]!]);
    expect(buildChange(a, moved, null)).toBeNull();
    const undo = buildChange(a, moved, "undo");
    expect(undo?.kind === "history" && undo.moved.map((p) => p.part.id)).toEqual(["g"]);
  });

  it("keeps a cascade quick however many copies land", () => {
    expect(cascadeDelay(0, 1)).toBe(0);
    expect(cascadeDelay(3, 6)).toBe(78);
    expect(cascadeDelay(39, 40)).toBeLessThanOrEqual(260);
  });

  it("rings the wire end the pointer let go of", () => {
    const w = scene(base, [{ id: "w", from: { part: "g", pin: "o" }, to: { part: "l", pin: "i" } }]).wires[0]!;
    const a = w.px[0]!, b = w.px[w.px.length - 1]!;
    expect(snapEnd(w, null)).toEqual(b);
    expect(snapEnd(w, { x: a.x + 1, y: a.y })).toEqual(a);
  });

  it("drops a sound repeated within 30 ms and softens quick repeats", () => {
    const memory = new Map();
    expect(repeatGain("click", 0, memory)).toBe(1);
    expect(repeatGain("click", 10, memory)).toBeNull();
    expect(repeatGain("click", 100, memory)).toBeLessThan(1);
    expect(repeatGain("click", 2000, memory)).toBe(1);
  });
});
