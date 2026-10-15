// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { markDone } from "../course/progress";
import { markTopicComplete } from "../game/research";
import { saveProgress } from "../state/storage";
import { topicMastery } from "./Journey";

beforeEach(() => localStorage.clear());

describe("Journey course credit", () => {
  it("credits course completion using the same persisted record as the research map", () => {
    const before = topicMastery().find((topic) => topic.id === "digital")!;
    expect(before.did).toBe(0);

    markTopicComplete("digital");

    const after = topicMastery().find((topic) => topic.id === "digital")!;
    expect(after.did).toBe(2);
    expect(after.of).toBe(before.of);
    expect(after.mastery).toBe(2 / after.of);
    expect(topicMastery().find((topic) => topic.id === "comb")!.did).toBe(0);
  });

  it("adds course credit to earned circuit progress without treating a single section as completion", () => {
    markDone("digital/why");
    saveProgress("wire", { best: 0, solvedAt: 1, main: "main", circuits: {} });
    expect(topicMastery().find((topic) => topic.id === "digital")!.did).toBe(1);

    markTopicComplete("digital");
    expect(topicMastery().find((topic) => topic.id === "digital")!.did).toBe(3);
  });
});
