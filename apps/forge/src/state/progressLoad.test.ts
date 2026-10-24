// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { levelById } from "../game/levels";
import { researchState } from "../game/research";
import { buildLevelProject, chipIdFor, solvedChips } from "../game/runner";
import { getProgress, normalizeLevelProgress } from "./storage";

const circuit = (id: string) => ({ id, name: id, parts: [], wires: [], notes: [] });

beforeEach(() => localStorage.clear());

describe("loading saved puzzle progress", () => {
  it("treats short or damaged entries as solved without details and drops empty ones", () => {
    localStorage.setItem(
      "forge:progress",
      JSON.stringify({
        wire: 1,
        not: { best: "lots", main: "gone", circuits: { x: 7 } },
        and: { best: 2, solvedAt: 5, main: "m", circuits: { m: circuit("m") } },
        or: null,
        nor: 0,
      }),
    );
    const progress = getProgress();
    expect(Object.keys(progress).sort()).toEqual(["and", "not", "wire"]);
    expect(progress.wire).toEqual({ best: 0, solvedAt: 0, main: "", circuits: {} });
    expect(progress.not).toEqual({ best: 0, solvedAt: 0, main: "gone", circuits: {} });
    expect(progress.not?.circuits[progress.not.main]).toBeUndefined();
    expect(progress.and?.circuits.m?.parts).toEqual([]);
    expect(normalizeLevelProgress({ main: "m", circuits: { m: { parts: [], wires: [] } } })?.circuits.m?.notes).toEqual([]);
  });

  it("never crashes when a puzzle borrows chips from a solved entry without its solution", () => {
    localStorage.setItem("forge:progress", JSON.stringify({ wire: 1, not: 1, and: { best: 2, solvedAt: 1, main: "m", circuits: { m: circuit("m") } } }));
    expect(() => solvedChips()).not.toThrow();
    const chips = solvedChips();
    expect(chips[chipIdFor("not")]).toBeUndefined();
    expect(chips[chipIdFor("and")]).toBeDefined();
    expect(() => buildLevelProject(levelById("and3")!)).not.toThrow();
    // The short entries still count as solved on the map.
    expect(researchState().get("lv-not")).toBe("done");
  });

  it("survives a progress store that is not an object at all", () => {
    for (const raw of ["[1,2]", "42", "\"text\"", "{not json"]) {
      localStorage.setItem("forge:progress", raw);
      expect(() => getProgress()).not.toThrow();
      expect(Object.keys(getProgress())).toEqual([]);
    }
  });
});
