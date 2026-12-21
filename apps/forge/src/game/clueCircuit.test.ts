import { describe, expect, it } from "vitest";
import { levelById } from "./levels";
import { buildLevelProject, chipIdFor } from "./runner";
import { clueCircuit } from "./clueCircuit";

describe("machine wiring examples", () => {
  it.each(["and", "or", "anotb", "xor"] as const)(
    "builds %s from the available shelf for every row",
    (id) => {
      const level = levelById(id)!;
      const project = buildLevelProject(level);
      const main = project.circuits[project.main]!;
      const chips = ["not", "and", "or"];
      for (let mask = 0; mask < 8; mask++) {
        const available = chips.filter((kind, i) => mask & (1 << i) && level.chips.includes(kind));
        project.circuits = { [main.id]: main };
        for (const kind of available) {
          const key = chipIdFor(kind);
          project.circuits[key] = { ...main, id: key, isChip: true };
        }
        for (const a of [0, 1])
          for (const b of [0, 1]) {
            const example = clueCircuit(id, project, a, b);
            expect(example.output.value).toEqual(level.fn!([a, b])[0]);
            for (const stage of example.stages) {
              expect(["nand", ...available]).toContain(stage.gate);
              expect(stage.inputs.length).toEqual(stage.gate === "not" ? 1 : 2);
              expect(stage.inputs.every((source) => source.x < stage.x - 46)).toBe(true);
            }
            if (mask === 0) expect(example.stages.length).toEqual(level.par);
            if (mask === 7)
              expect(example.stages.some((stage) => stage.gate !== "nand")).toBe(true);
          }
      }
      expect(main.wires).toHaveLength(0);
      expect(main.parts).toHaveLength(3);
    },
  );
});
