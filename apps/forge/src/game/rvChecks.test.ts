import { expect, it } from "vitest";
import { buildRV, configureRV } from "./rvHardware";
import { rvChecks, runRVCheck } from "./rvChecks";
import { changeDepth } from "./depth";
import { timings } from "./rvMemory";
import { rvExperiment } from "./rvExperiment";

it("catches a forwarding fault hidden by cache misses and leaves the current ROM alone", () => {
  const p = configureRV(buildRV(undefined, 4), { forward: false });
  const before = JSON.stringify(p);
  expect(rvExperiment(p).live.error).toBeUndefined();
  expect(runRVCheck(p, rvChecks[0]!)).toMatchObject({
    passed: false,
    issue: expect.stringContaining("instead of"),
  });
  expect(JSON.stringify(p)).toEqual(before);
});
it("validates every ROM with a deep pipeline and slow memory", () => {
  const p = changeDepth(buildRV(undefined, 16, timings[2]), 8);
  for (const test of rvChecks)
    expect(runRVCheck(p, test), test.name).toMatchObject({ passed: true });
});
