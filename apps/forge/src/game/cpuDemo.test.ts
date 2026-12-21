import { describe, expect, it } from "vitest";
import { cpuDemo } from "./cpuDemo";
import { levelById } from "./levels";
import { referenceProject } from "./typicalScores";

function design(id: string) {
  const { circuits, main } = referenceProject(levelById(id)!);
  return { circuits, main, best: 1, solvedAt: 1 };
}

describe("CPU demo", () => {
  it("starts with loan chips and reads R0 after every write", () => {
    const demo = cpuDemo({});
    expect(demo.fault).toBeUndefined();
    expect(demo.installed).toEqual([]);
    expect(demo.frames.map((f) => f.pc)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(demo.frames.map((f) => f.registers[0])).toEqual([
      1, 1, 2, 2, 4, 4, 8, 8,
    ]);
    expect(demo.frames.flatMap((f) => f.output ?? [])).toEqual([1, 2, 4, 8]);
  });

  it("wraps doubled values to eight bits on both the rig and the complete CPU", () => {
    for (const progress of [{}, { minibeta: design("minibeta") }] as Parameters<
      typeof cpuDemo
    >[0][]) {
      expect(
        cpuDemo(progress, 65).frames.flatMap((f) => f.output ?? []),
      ).toEqual([65, 130, 4, 8]);
    }
  });

  it.each(["breath", "loops", "memio"])(
    "runs the intermediate %s CPU with its own supported instructions",
    (id) => {
      const result = cpuDemo({ [id]: design(id) }, 65);
      expect(result.fault).toBeUndefined();
      expect(result.installed).toEqual([id]);
      expect(result.frames.flatMap((f) => f.output ?? [])).toEqual([
        65, 130, 195, 4,
      ]);
    },
  );

  it.each(["decode", "alu8", "regfile8", "pc8", "minibeta"])(
    "actually runs the saved %s",
    (id) => {
      const player = design(id);
      const progress = { [id]: player };
      const demo = cpuDemo(progress);
      expect(demo.installed).toEqual([id]);
      expect(demo.fault).toBeUndefined();
      expect(demo.frames).toEqual(cpuDemo({}).frames);
      player.circuits[player.main] = {
        ...player.circuits[player.main]!,
        wires: [],
      };
      const broken = cpuDemo(progress);
      expect(broken.fault).toBeTruthy();
      expect(broken.frames).toEqual([]);
    },
  );

  it("combines saved designs without counting a missing legacy solution", () => {
    const demo = cpuDemo({
      decode: design("decode"),
      alu8: design("alu8"),
      regfile8: { main: "", circuits: {}, best: 0, solvedAt: 0 },
      pc8: design("pc8"),
    });
    expect(demo.installed).toEqual(["decode", "alu8", "pc8"]);
    expect(demo.frames).toEqual(cpuDemo({}).frames);
  });

  it("uses the complete CPU ahead of individual parts, even after a part changes", () => {
    const bad = design("pc8");
    bad.circuits[bad.main]!.wires = [];
    const demo = cpuDemo({ pc8: bad, minibeta: design("minibeta") });
    expect(demo.fault).toBeUndefined();
    expect(demo.installed).toEqual(["minibeta"]);
    expect(demo.frames.at(-1)?.output).toBe(8);
  });
});
