import { expect, it } from "vitest";
import { instructionPaths } from "./instructionPath";
import { hardwareTrace } from "./pipelineSignals";
import { rvOrigins } from "./rvOrigins";
import { buildRV, configureRV } from "./rvHardware";
import { changeDepth } from "./depth";
import { rvLessons } from "./rvProgram";

it("separates a stale operand from the latest dynamic writer and its later write back", () => {
  for (const forward of [false, true]) {
    const frames = hardwareTrace(configureRV(buildRV(rvLessons[1]!.source), { forward }));
    const records = rvOrigins(frames, instructionPaths(frames).paths);
    const consumer = [...records.values()].find((v) => v.cycle === 35)!;
    expect(consumer).toMatchObject({
      pc: 8,
      pass: 2,
      expression: forward ? "28 + 5 = 33" : "14 + 5 = 19",
      result: { cycle: 37, label: "x2", value: forward ? 33 : 19 },
    });
    const input = consumer.inputs[0]!;
    if (forward) expect(input.committed).toBeUndefined();
    else
      expect(records.get(input.committed!)).toMatchObject({
        pc: 4,
        pass: 1,
        result: { value: 14 },
      });
    expect(input).toMatchObject({ label: "x1", value: forward ? 28 : 14, latest: 28 });
    expect(records.get(input.writer!)).toMatchObject({
      pc: 4,
      cycle: 34,
      pass: 2,
      result: { cycle: 36, value: 28 },
    });
  }
});
it("follows overlapping byte stores through an eight-stage load after a cache eviction", () => {
  const frames = hardwareTrace(
    changeDepth(
      buildRV(`addi x3,x0,-1
sw x3,0(x0)
addi x4,x0,42
sb x4,1(x0)
sw x4,64(x0)
lw x5,0(x0)
halt`),
      8,
    ),
  );
  const records = rvOrigins(frames, instructionPaths(frames).paths);
  const load = [...records.values()].find((v) => v.pc === 20)!;
  expect(load.result?.value).toBe(0xffff2aff);
  expect(
    load.inputs.slice(1).map((x) => [x.label, x.value, x.latest, records.get(x.writer!)?.pc]),
  ).toEqual([
    ["RAM[0]", 255, 255, 4],
    ["RAM[1]", 42, 42, 12],
    ["RAM[2–3]", 65535, 65535, 4],
  ]);
});
