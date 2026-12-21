import { expect, it } from "vitest";
import { buildMips } from "./mips";
import { pipelineTrace, schedulePipeline } from "./mipsPipeline";

it("distinguishes loop iterations and flushes only on redirects", () => {
  const { operations, error } = pipelineTrace(buildMips());
  expect(error).toBe("");
  const fast = schedulePipeline(operations, true);
  expect(fast).toMatchObject({ cycles: 32, stalls: 0, flushed: 8 });
  expect(fast.rows[5]).toMatchObject({ pc: 8, fetch: 8, effect: "$t1 ← 5 + 4 = 9" });
  expect(fast.rows[5]!.sources.map((s) => s.writer)).toEqual([2, 3]);
  expect(fast.rows[17]!.fetch).toBe(fast.rows[16]!.fetch + 1);
  const slow = schedulePipeline(operations, false);
  expect(slow).toMatchObject({ cycles: 44, stalls: 12, flushed: 8 });
  expect(slow.rows[2]!.execute).toBe(slow.rows[1]!.write + 1);
  expect(slow.rows[3]!.decode).toBe(slow.rows[2]!.execute);
});

it("holds fetch for a load-use stall even with forwarding", () => {
  const { operations } = pipelineTrace(buildMips([0x8c080000, 0x01084821, 0x1000ffff]));
  const { rows, stalls } = schedulePipeline(operations, true);
  expect(stalls).toBe(1);
  expect(rows[1]!.waitingFor).toBe(0);
  expect(rows[1]!.execute).toBe(rows[0]!.memory + 1);
  expect(rows[2]).toMatchObject({ fetch: 3, decode: 5 });
});

it("ignores writes to zero and stops before an unsupported instruction", () => {
  const { operations, error } = pipelineTrace(buildMips([0x24000004, 0x24080005, 0xffffffff]));
  expect(error).toContain("Unsupported");
  expect(operations).toHaveLength(2);
  expect(schedulePipeline(operations, false).stalls).toBe(0);
});
