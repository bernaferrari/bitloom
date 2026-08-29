import { describe, expect, it } from "vitest";
import {
  alignSelectionReady,
  autoCheckpointShouldSkip,
  circuitSignatureFrom,
  clearSelectionNeeded,
  cycleSelectionCandidates,
  deletedSelectionStatus,
  distributeSelectionReady,
  growSelectionNeeded,
  parseNamedVersions,
  replaceTypeGate,
  styleClipboardReady,
  versionsStorageKey,
} from "./studioLeftoverSelectionModel";

describe("studio leftover selection and version leftovers", () => {
  it("gates style paste, replace, clear, align, and distribute", () => {
    expect(styleClipboardReady(null)).toBe(false);
    expect(styleClipboardReady({ label: "AND" })).toBe(true);
    expect(replaceTypeGate(null, 2)).toBe("placeFirst");
    expect(replaceTypeGate("C-AND", 0)).toBe("selectReplace");
    expect(replaceTypeGate("C-AND", 1)).toBe("ok");
    expect(clearSelectionNeeded([], [], null)).toBe(false);
    expect(clearSelectionNeeded(["a"], [], null)).toBe(true);
    expect(alignSelectionReady(1)).toBe(false);
    expect(alignSelectionReady(2)).toBe(true);
    expect(distributeSelectionReady(2)).toBe(false);
    expect(distributeSelectionReady(3)).toBe(true);
  });

  it("grows, cycles, and formats deleted-selection status", () => {
    expect(growSelectionNeeded([], [])).toBe(false);
    expect(growSelectionNeeded([], ["w"])).toBe(true);
    expect(cycleSelectionCandidates(["b"], ["a", "b"])).toEqual(["b"]);
    expect(cycleSelectionCandidates([], ["a", "b"])).toEqual(["a", "b"]);
    expect(
      deletedSelectionStatus(
        { parts: "1 part", wires: "", skipped: "" },
        1,
        "Deleted {detail}",
        "locked",
        "nothing",
      ),
    ).toBe("Deleted 1 part");
    expect(
      deletedSelectionStatus(
        { parts: "", wires: "", skipped: "" },
        1,
        "Deleted {detail}",
        "locked",
        "nothing",
      ),
    ).toBe("locked");
  });

  it("keeps named-version storage, parse, signature, and checkpoint skip", () => {
    expect(versionsStorageKey("p1", "c1")).toBe("cs:versions:p1:c1");
    expect(parseNamedVersions('[{"id":"v1"}]')).toEqual([{ id: "v1" }]);
    expect(parseNamedVersions("nope")).toEqual([]);
    expect(
      circuitSignatureFrom(
        [{ id: "a", typeId: "C-AND", x: 1, y: 2, label: "A" }],
        [{ id: "w", points: [0, 0, 1, 1] }],
      ),
    ).toBe("a:C-AND:1,2:A:#w:0,0,1,1");
    expect(autoCheckpointShouldSkip("", "", true)).toBe(true);
    expect(autoCheckpointShouldSkip("sig", "sig", false)).toBe(true);
    expect(autoCheckpointShouldSkip("sig", "old", false)).toBe(false);
  });
});
