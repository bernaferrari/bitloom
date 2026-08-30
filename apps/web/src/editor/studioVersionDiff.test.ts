import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  applyStudioVersionCompare,
  studioCircuitDiffFromParts,
  studioVersionLookupPart,
  studioVersionPartFields,
} from "./studioVersionDiff";

describe("studio version diff", () => {
  it("summarizes added, removed, and moved parts", () => {
    const diff = studioCircuitDiffFromParts({
      locale: "en",
      added: ["n1"],
      removed: ["o1"],
      moved: ["m1"],
      changed: ["c1"],
      wireAdded: ["w+"],
      wireRemoved: ["w-"],
      lookup: (id) => {
        if (id === "n1") return { id, typeId: "C-AND", label: "G1", x: 4, y: 8 };
        if (id === "o1") return { id, typeId: "C-OR", label: "old", x: 0, y: 0 };
        if (id === "m1")
          return { id, typeId: "C-XOR", label: "X", x: 10, y: 12, from: { x: 1, y: 2 } };
        return undefined;
      },
    });
    expect(diff.summary).toBe(
      t("versions.diffSummary", "en")
        .replace("{added}", "1")
        .replace("{removed}", "1")
        .replace("{moved}", "1"),
    );
    expect(diff.added[0]).toMatchObject({ id: "n1", typeId: "C-AND", label: "G1" });
    expect(diff.removed[0]).toMatchObject({ id: "o1", typeId: "C-OR" });
    expect(diff.moved[0]).toMatchObject({ id: "m1", from: { x: 1, y: 2 }, to: { x: 10, y: 12 } });
  });

  it("maps leftover version snapshots onto a circuit diff", () => {
    expect(
      studioVersionPartFields({
        id: 7,
        typeId: "C-AND",
        x: 4,
        y: 8,
        label: undefined,
        variant: "2",
      }),
    ).toEqual({ id: "7", typeId: "C-AND", x: 4, y: 8, label: "", variant: "2" });
    const left = new Map([["m1", { id: "m1", typeId: "C-XOR", x: 1, y: 2, label: "X" }]]);
    const right = new Map([["m1", { id: "m1", typeId: "C-XOR", x: 10, y: 12, label: "X" }]]);
    expect(studioVersionLookupPart("m1", left, right)?.from).toEqual({ x: 1, y: 2 });
    const compared = applyStudioVersionCompare({
      locale: "en",
      left: {
        components: [{ id: "o1", typeId: "C-OR", x: 0, y: 0, label: "old" }],
        wires: [{ id: "w-", points: [0, 0] }],
      },
      right: {
        components: [{ id: "n1", typeId: "C-AND", x: 4, y: 8, label: "G1" }],
        wires: [{ id: "w+", points: [1, 1] }],
      },
      toYComponents: (parts) => parts,
      toYWires: (wires) => wires,
      diffCircuits: () => ({
        added: ["n1"],
        removed: ["o1"],
        moved: [],
        changed: [],
        wireAdded: ["w+"],
        wireRemoved: ["w-"],
      }),
    });
    expect(compared.rich.added[0]).toMatchObject({ id: "n1", typeId: "C-AND", label: "G1" });
    expect(compared.summary).toContain("1");
  });
});
