// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { LOCALES } from "../i18n";
import { saveProgress } from "../state/storage";
import { LEVELS, levelById } from "./levels";
import { chapters, completedLevels, machineChapters, missionCode } from "./machineCampaign";
import { puzzleChapterOf, puzzleCodeOf, puzzleSequence } from "./puzzleOrder";

describe("handheld campaign", () => {
  afterEach(() => localStorage.clear());
  it("uses every playable circuit once, in the same order as the puzzle map", () => {
    const ids = chapters.flatMap((c) => c.levels);
    expect(ids).toEqual(puzzleSequence().map((s) => s.level.id));
    expect(ids[0]).toBe("wire");
    expect(ids.at(-1)).toBe("render");
    expect(new Set(ids)).toEqual(new Set(LEVELS.map((l) => l.id)));
    expect(new Set(chapters.map((c) => c.id)).size).toBe(chapters.length);
    const available = new Set<string>();
    for (const id of ids) {
      const level = levelById(id)!;
      for (const chip of level.chips)
        expect(available.has(chip), id + " requires " + chip).toBe(true);
      if (level.carry) expect(available.has(level.carry)).toBe(true);
      available.add(id);
    }
  });
  it("shares each chapter and code across the console, course map, editor and share cards", () => {
    chapters.forEach((chapter, i) => {
      chapter.levels.forEach((id, index) => {
        const expected = [i + 1, index + 1].map((n) => String(n).padStart(2, "0")).join(".");
        expect(puzzleChapterOf(id)).toBe(i);
        expect(puzzleCodeOf(id)).toBe(expected);
        expect(missionCode(id)).toBe(expected);
      });
    });
    expect(puzzleCodeOf("decode")).toBe("09.01");
    expect(puzzleCodeOf("repair")).toBe("");
    expect(puzzleCodeOf(undefined)).toBe("");
  });
  it("keeps all mission IDs and order when switching languages", () => {
    for (const { id: locale } of LOCALES) {
      const local = machineChapters(locale);
      expect(local.map((c) => [c.id, c.levels])).toEqual(chapters.map((c) => [c.id, c.levels]));
      for (const c of local) {
        expect(c.levels.length).toBeGreaterThan(0);
        expect(c.title.trim()).toBeTruthy();
        expect(c.goal.trim()).toBeTruthy();
      }
    }
  });
  it("counts saved solves, preserving old saves and skipping unrelated entries", () => {
    localStorage.setItem("forge:progress", JSON.stringify({ wire: 1, not: false, unknown: true }));
    expect(completedLevels()).toEqual(new Set(["wire"]));
    saveProgress("not", { best: 1, solvedAt: Date.now(), main: "main", circuits: {} });
    expect(completedLevels()).toEqual(new Set(["wire", "not"]));
    localStorage.setItem("forge:progress", "{");
    expect(completedLevels().size).toBe(0);
  });
});
