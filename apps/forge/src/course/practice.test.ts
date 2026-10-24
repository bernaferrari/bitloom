// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import "./install";
import { parseRounds } from "./kit";
import { practiceFor } from "./practice";
import { topicById } from "./syllabus";

beforeEach(() => localStorage.clear());

describe("practice links", () => {
  it("lists map puzzles for a lesson but not the ones its own steps already open", () => {
    const comb = topicById("comb")!;
    const refs = practiceFor(comb).map((x) => x.node.ref);
    expect(refs).toContain("half");
    for (const s of comb.sections) if (s.lab?.level) expect(refs).not.toContain(s.lab.level);
  });

  it("starts puzzles behind the first light as locked", () => {
    expect(practiceFor(topicById("comb")!).every((x) => x.state === "locked")).toBe(true);
  });
});

describe("goal rounds", () => {
  it("reads n/m subs as rounds and ignores anything else", () => {
    expect(parseRounds("1/3")).toEqual({ done: 1, of: 3 });
    expect(parseRounds("5/3")).toEqual({ done: 3, of: 3 });
    expect(parseRounds("0/1")).toBeNull();
    expect(parseRounds("cycles 4")).toBeNull();
  });
});
