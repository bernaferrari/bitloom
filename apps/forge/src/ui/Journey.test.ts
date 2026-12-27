// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import "../course/install";
import { deferredSteps, lessonStepTotals } from "../course/lessonSteps";
import { TOPICS } from "../course/syllabus";
import { markDone } from "../course/progress";
import { markTopicComplete } from "../game/research";
import { saveProgress } from "../state/storage";
import { lessonToResume, topicMastery } from "./Journey";

beforeEach(() => localStorage.clear());

const topic = (id: string) => topicMastery().find((x) => x.id === id)!;

describe("Journey skill credit", () => {
  it("counts the same steps on Home without loading the course widgets", () => {
    for (const topic of TOPICS.filter((t) => t.part > 0)) {
      expect(deferredSteps[topic.id]).toEqual(topic.sections.map((s) => s.id));
      expect(topic.sections.some((step) => step.lab?.level)).toBe(false);
    }
    markDone("memory/assoc");
    saveProgress("wire", { best: 0, solvedAt: 1, main: "main", circuits: {} });
    const topics = topicMastery();
    expect(lessonStepTotals()).toEqual({
      done: topics.reduce((n, t) => n + t.stepsDone, 0),
      total: topics.reduce((n, t) => n + t.steps, 0),
    });
  });

  it("counts every lesson step, so progress inside a lesson is visible", () => {
    const before = topic("info");
    expect(before.did).toBe(0);
    expect(before.steps).toBeGreaterThan(1);
    markDone("info/what");
    markDone("info/entropy");
    const after = topic("info");
    expect(after.stepsDone).toBe(2);
    expect(after.did).toBe(2);
    expect(after.of).toBe(before.of);
  });

  it("counts a puzzle a lesson step opens once, as that step", () => {
    const before = topic("digital");
    saveProgress("wire", { best: 0, solvedAt: 1, main: "main", circuits: {} });
    const after = topic("digital");
    expect(after.did).toBe(1);
    expect(after.stepsDone).toBe(1);
    expect(after.of).toBe(before.of);
  });

  it("finishing a topic on the map alone does not fake its lesson steps", () => {
    markTopicComplete("digital");
    expect(topic("digital").did).toBe(0);
  });

  it("resumes the first lesson you started and left unfinished", () => {
    expect(lessonToResume(topicMastery())?.id).toBe("info");
    markDone("cmos/switch");
    expect(lessonToResume(topicMastery())?.id).toBe("cmos");
  });
});
