import { describe, expect, it } from "vitest";
import { makeExaminer } from "./checks";
import { evidence, reviewEvidence } from "./evidence";
import { completedPath } from "./exampleComputer";
import { addFeedback, FEEDBACK_LIMIT, focusFeedback, readFeedback } from "./feedback";
import { changeCircuit, kits, newPath } from "./hardware";
import type { Feedback, PathProject } from "./path";
import { correctChain } from "./wide";

const note: Feedback = { target: "not", comment: "Explain both NAND inputs.", response: "" };
const processorNote: Feedback = {
  target: "processor",
  comment: "Compare both caches.",
  response: "",
};

function example() {
  const p = completedPath();
  p.computerPath.processor = {
    chain: [...correctChain],
    source: "addi x1, x0, 1",
    explanation: "",
  };
  return p;
}

function returned(p: PathProject) {
  const { project, checks } = reviewEvidence(JSON.stringify(evidence(p)));
  return focusFeedback(project, checks);
}

describe("one revision exchange inside the computer journal", () => {
  it("reopens the targeted board and carries a response through the next export", () => {
    const p = completedPath();
    const received = returned(addFeedback(p, note));
    expect(received.computerPath.current).toBe(note.target);
    expect(received.computerPath.feedback).toEqual(note);
    const response = "A drives both inputs so 0 maps to 1 and 1 maps to 0.";
    received.computerPath.feedback!.response = response;
    const replay = reviewEvidence(JSON.stringify(evidence(received)));
    expect(replay.project.computerPath.feedback).toEqual({ ...note, response });
    expect(replay.checks.get("computer")?.pass).toBe(true);
  });

  it("merges a note without rolling back later work and protects the reply on a repeat import", () => {
    const p = example();
    p.computerPath.program = "ADD 9";
    const merged = addFeedback(p, note);
    expect(merged.circuits).toBe(p.circuits);
    expect(merged.computerPath.processor).toBe(p.computerPath.processor);
    expect(merged.computerPath.program).toBe("ADD 9");
    expect(p.computerPath.feedback).toBeUndefined();
    merged.computerPath.feedback!.response = "I tested the two inputs.";
    expect(addFeedback(merged, note)).toBe(merged);
    expect(addFeedback(merged, processorNote).computerPath.feedback).toEqual(processorNote);
    expect(() => addFeedback(newPath(), processorNote)).toThrow("feedback");
  });

  it("opens reviewed processor work only when the underlying computer actually passes", () => {
    const p = addFeedback(example(), processorNote);
    expect(returned(p).computerPath).toMatchObject({
      current: "computer",
      finished: true,
      inProcessor: true,
    });
    const broken = changeCircuit(p, kits.not.circuit);
    broken.computerPath.finished = true;
    expect(returned(broken).computerPath).toMatchObject({
      current: "not",
      finished: false,
      inProcessor: false,
      feedback: processorNote,
    });
    p.computerPath.program = "ADD 9";
    const draft = returned(p);
    expect(draft.computerPath).toMatchObject({
      current: "computer",
      finished: false,
      inProcessor: false,
    });
    p.computerPath.explanation = "";
    expect(focusFeedback(p, makeExaminer()(p)).computerPath.current).toBe("alu");
  });

  it("keeps the ordinary restart rules on legacy exports with no feedback", () => {
    const p = returned(completedPath());
    expect(p.computerPath.feedback).toBeUndefined();
    expect(p.computerPath.finished).toBeFalsy();
    expect(p.computerPath.inProcessor).toBeFalsy();
  });

  it("rejects invalid UTF-8 rather than silently changing the returned note", async () => {
    const { readEvidence } = await import("./record");
    const file = evidence(addFeedback(newPath(), { ...note, comment: "Try × again" }));
    const data = new TextEncoder().encode(JSON.stringify(file));
    const input = () => new File([data], "review.bitloom.json");
    expect((await readEvidence(input())).project.computerPath.feedback?.comment).toBe(
      "Try × again",
    );
    data[data.indexOf(0xc3)] = 0xff;
    await expect(readEvidence(input())).rejects.toThrow();
  });

  it("bounds note text, validates stage availability and drops extra fields", () => {
    const p = newPath();
    const max = "X".repeat(FEEDBACK_LIMIT);
    expect(readFeedback(p, { ...note, comment: max, response: max, extra: 42 })).toEqual({
      ...note,
      comment: max,
      response: max,
    });
    for (const invalid of [
      null,
      0,
      "",
      [],
      { ...note, comment: "   " },
      { ...note, target: "and" },
      processorNote,
      { ...note, target: "__proto__" },
      { ...note, comment: max + "!" },
      { ...note, response: max + "!" },
      { ...note, response: null },
      { ...note, comment: {} },
    ]) {
      const file = evidence(p);
      const text = JSON.stringify({
        ...file,
        project: { ...p, computerPath: { ...p.computerPath, feedback: invalid } },
      });
      expect(() => reviewEvidence(text)).toThrow("feedback");
    }
  });
});
