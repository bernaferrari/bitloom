import { describe, expect, it } from "vitest";
import type { Circuit, Part } from "../../model/types";
import { chipCounts, connectedSelection, placedThird } from "./nudgeRules";

const part = (id: string, kind: string, extra: Partial<Part> = {}): Part => ({ id, kind, x: 0, y: 0, rot: 0, props: {}, ...extra });
const board: Circuit = {
  id: "m", name: "m", notes: [],
  parts: [part("a", "switch", { locked: true }), part("x", "xor"), part("n", "and"), part("o", "or"), part("c1", "chip", { props: { circuit: "fa" } })],
  wires: [
    { id: "w1", from: { part: "a", pin: "o" }, to: { part: "x", pin: "i0" } },
    { id: "w2", from: { part: "x", pin: "o" }, to: { part: "n", pin: "i0" } },
  ],
};

describe("nudge rules", () => {
  it("counts only selected gates wired to another selected gate", () => {
    expect(connectedSelection(board, ["x", "n"])).toBe(2);
    expect(connectedSelection(board, ["x", "o"])).toBe(0);
    expect(connectedSelection(board, ["a", "x"])).toBe(0);
    expect(connectedSelection(board, ["x"])).toBe(0);
  });

  it("notices the third copy of a chip placed by hand, not a Repeat or a paste", () => {
    const two = new Map([["fa", 2]]);
    expect(placedThird(two, new Map([["fa", 3]]))).toBe("fa");
    expect(placedThird(new Map([["fa", 1]]), new Map([["fa", 4]]))).toBeNull();
    expect(placedThird(new Map([["fa", 1]]), new Map([["fa", 2]]))).toBeNull();
    expect(placedThird(new Map([["fa", 3]]), new Map([["fa", 2]]))).toBeNull();
    expect(chipCounts(board).get("fa")).toBe(1);
  });
});
