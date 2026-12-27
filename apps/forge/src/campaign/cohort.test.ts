import { forwardExample, forwardStarter } from "../../scripts/forwardExample";
import { gradebook, gradebookCSV } from "./gradebook";
import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  type CohortRequest,
  type CohortRow,
  MAX_COHORT_FILES,
  reviewCohort,
  replayForwarding,
} from "./cohort";
import { checkCohortFile } from "./cohortCheck";
import { evidence, MAX_EVIDENCE_BYTES } from "./evidence";
import { completedPath } from "./exampleComputer";
import { kits, newPath } from "./hardware";
import { stages } from "./path";
import { correctChain } from "./wide";

// Exercise the real file reader and rubric in Node. Only the browser transport is mocked.
const transport = vi.hoisted(() => ({ send: vi.fn(), terminate: vi.fn() }));
vi.mock("./cohort.worker?worker&inline", () => ({
  default: class {
    onmessage!: (event: { data: CohortRow }) => void;
    terminate = transport.terminate;
    async postMessage(request: CohortRequest) {
      transport.send(request.index);
      this.onmessage({ data: await checkCohortFile(request) });
    }
  },
}));

const named = (contents: BlobPart) => new File([contents], "my-computer.bitloom.json");
const run = async (files: File[]) => {
  const rows: CohortRow[] = [];
  await reviewCohort(files, (row) => rows.push(row), new AbortController().signal);
  return rows;
};

describe("offline class review", () => {
  beforeEach(() => vi.clearAllMocks());

  it("isolates file errors, distinguishes same-name files and hashes original bytes", async () => {
    const text = JSON.stringify(evidence(newPath()), null, 2) + "\n";
    const unreadable = named(text);
    vi.spyOn(unreadable, "arrayBuffer").mockRejectedValue(new Error("file moved"));
    const large = named(new Uint8Array(MAX_EVIDENCE_BYTES + 1));
    const read = vi.spyOn(large, "arrayBuffer");
    const rows = await run([named(text), named("{"), large, unreadable, named(text)]);
    expect(rows.map((row) => row.index)).toEqual([0, 1, 2, 3, 4]);
    expect(rows.map((row) => row.error)).toEqual([null, "invalid", "size", "unreadable", null]);
    expect(rows[0]?.outcomes).toEqual(["failed", ...Array(8).fill("missing")]);
    expect(rows[0]?.digest).toEqual(createHash("sha256").update(text).digest("hex"));
    expect(rows[4]?.digest).toEqual(rows[0]?.digest);
    expect(rows[1]?.digest).not.toEqual(rows[0]?.digest);
    expect(rows[1]?.outcomes).toEqual([]);
    expect(read).not.toHaveBeenCalled();
    expect(transport.terminate).toHaveBeenCalledTimes(1);
  });

  it("replays each chip hierarchy regardless of claimed scores and checks ROM against the draft", async () => {
    const submission = evidence(completedPath());
    submission.checks[0]!.passed = 0;
    const original = named(JSON.stringify(submission));
    submission.engine = "old-simulator";
    submission.project.computerPath.program = "ADD 0";
    submission.project.computerPath.feedback = {
      target: "computer",
      comment: "Check the loaded program against your source.",
      response: "I changed my source after loading the ROM.",
    };
    submission.project.computerPath.processor = {
      chain: [...correctChain],
      source: "",
      explanation: "",
    };
    const draft = named(JSON.stringify(submission));
    submission.project.computerPath.processor.chain[1] = "cin";
    const brokenChain = named(JSON.stringify(submission));
    submission.project.circuits.not = kits.not.circuit;
    const brokenGate = named(JSON.stringify(submission));
    const rows = await run([brokenGate, original, draft, brokenChain]);
    expect(rows[0]?.outcomes).toEqual(stages.map(() => "failed"));
    expect(rows[1]).toMatchObject({
      sameEngine: true,
      draft: false,
      outcomes: stages.map(() => "passed"),
      adder: "absent",
      hasResponse: false,
    });
    expect(rows[2]).toMatchObject({
      sameEngine: false,
      submittedEngine: "old-simulator",
      draft: true,
      outcomes: [...Array(8).fill("passed"), "failed"],
      adder: "pass",
      hasResponse: true,
    });
    expect(rows[3]?.adder).toBe("fail");
    expect(rows[2]).not.toHaveProperty("project");
    expect(rows[2]).not.toHaveProperty("checks");
  });

  it("still checks the circuits on an origin without Web Crypto", async () => {
    const file = named(JSON.stringify(evidence(newPath())));
    vi.stubGlobal("crypto", undefined);
    try {
      const [row] = await run([file]);
      expect(row).toMatchObject({ digest: null, error: null });
      expect(row?.outcomes[0]).toBe("failed");
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("terminates immediately on abort while a file is still being read", async () => {
    const file = named("partial");
    const read = vi.spyOn(file, "arrayBuffer").mockReturnValue(new Promise(() => {}));
    const controller = new AbortController();
    const onResult = vi.fn();
    const task = reviewCohort([file], onResult, controller.signal);
    expect(read).toHaveBeenCalledOnce();
    controller.abort();
    await expect(task).rejects.toMatchObject({ name: "AbortError" });
    expect(onResult).not.toHaveBeenCalled();
    expect(transport.send).not.toHaveBeenCalled();
    expect(transport.terminate).toHaveBeenCalledOnce();
  });

  it("stops after cancellation and never queues the rest of the batch", async () => {
    const controller = new AbortController();
    const onResult = vi.fn(() => controller.abort());
    await expect(
      reviewCohort([named(""), named("")], onResult, controller.signal),
    ).rejects.toMatchObject({
      name: "AbortError",
    });
    expect(transport.send).toHaveBeenCalledTimes(1);
    expect(transport.terminate).toHaveBeenCalledTimes(1);
    expect(onResult).toHaveBeenCalledTimes(1);
  });

  it("rejects oversized batches without reading a file or opening a worker", async () => {
    await expect(run(Array(MAX_COHORT_FILES + 1).fill(named("")))).rejects.toThrow(RangeError);
    expect(transport.send).not.toHaveBeenCalled();
  });
});

describe("forwarding assignment", () => {
  it("replays just the selected lab, preserves row identity and ignores submitted marks", async () => {
    const example = forwardExample();
    const good = evidence(example);
    const starter = evidence(forwardStarter());
    const forged = { ...starter, checks: good.checks, forwarding: Array(8).fill(true), score: 8 };
    const files = [
      named("{}"),
      named(JSON.stringify(good)),
      named(JSON.stringify(evidence(completedPath()))),
      named(JSON.stringify(forged)),
    ];
    const rows = await run(files);
    expect(rows.map((r) => r.forwarding)).toEqual([undefined, "available", undefined, "available"]);
    expect(gradebook(rows, "computer").entries.map((r) => r.score)).toEqual([undefined, 9, 9, 9]);
    expect(() => gradebook(rows, "forwarding")).toThrow(/Replay/);
    const progress: number[] = [];
    const checked = await replayForwarding(
      files,
      rows,
      (n) => progress.push(n),
      new AbortController().signal,
    );
    expect(progress).toEqual([1, 2]);
    expect(checked[0]).toBe(rows[0]);
    expect(checked[2]).toBe(rows[2]);
    expect(checked[1]?.forwarding).toEqual(Array(8).fill(true));
    expect(checked[3]?.forwarding).toEqual(Array(8).fill(false));
    const book = gradebook(checked, "forwarding");
    expect(book.entries.map((r) => r.score)).toEqual([undefined, 8, 0, 0]);
    expect(book.entries.map((r) => r.group)).toEqual(["invalid", "passed", "missing", "failed"]);
    const csv = gradebookCSV(book);
    expect(csv).toContain('"bitloom-forwarding-v1"');
    expect(csv).toContain('2,"my-computer.bitloom.json",8,8,"forwarding"');
    expect(csv).toContain('3,"my-computer.bitloom.json",0,8,"forwarding","missing"');
    expect(csv).toContain('4,"my-computer.bitloom.json",0,8,"forwarding","failed"');
    for (const value of [
      example.computerPath.processor!.forwarding!.explanation,
      example.computerPath.processor!.forwarding!.source.split("\n")[0]!,
      example.computerPath.processor!.forwarding!.prediction,
    ]) {
      expect(csv).not.toContain(value);
      expect(JSON.stringify(checked)).not.toContain(value);
    }
  });
  it("keeps hardware grades when a file moves or changes before lab grading", async () => {
    const text = JSON.stringify(evidence(forwardStarter()));
    const moved = named(text);
    const files = [moved, named(text), named(text)];
    const rows = await run(files);
    vi.spyOn(moved, "arrayBuffer").mockRejectedValue(new Error("file moved"));
    files[1] = named(JSON.stringify(evidence(forwardExample())));
    const checked = await replayForwarding(files, rows, vi.fn(), new AbortController().signal);
    const advanced = gradebook(checked, "forwarding");
    expect(advanced.entries.map((row) => row.error)).toEqual(["unreadable", "unreadable", null]);
    expect(advanced.entries.map((row) => row.score)).toEqual([undefined, undefined, 0]);
    expect(gradebookCSV(gradebook(checked, "computer"))).toBe(
      gradebookCSV(gradebook(rows, "computer")),
    );
  });

  it("cancels a second pass without mutating the first-pass results", async () => {
    const files = Array(2).fill(named(JSON.stringify(evidence(forwardStarter()))));
    const rows = await run(files);
    const controller = new AbortController();
    const progress = vi.fn(() => controller.abort());
    await expect(replayForwarding(files, rows, progress, controller.signal)).rejects.toMatchObject({
      name: "AbortError",
    });
    expect(progress).toHaveBeenCalledOnce();
    expect(rows.map((r) => r.forwarding)).toEqual(["available", "available"]);
    expect(gradebook(rows, "half").entries.map((r) => r.score)).toEqual([3, 3]);
  });
});
