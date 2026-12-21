import { expect, it } from "vitest";
import { buildScene } from "../canvas/scene";
import { focusedJunctions } from "../canvas/flowLayer";
import { Engine } from "../sim/engine";
import { buildMips, sampleMips } from "./mips";
import { mipsPaths } from "./mipsPaths";

function machine() {
  const project = buildMips();
  const engine = new Engine();
  engine.compile(project, project.main);
  function sheet(...trail: string[]) {
    engine.setViewPath(trail);
    let c = project.circuits[project.main]!;
    for (const instance of trail) {
      const part = c.parts.find((p) => p.id === instance)!;
      c = project.circuits[String(part.props.circuit)]!;
    }
    const { paths, preferred } = mipsPaths(c, engine);
    function path(id = preferred) {
      const trace = paths.find((p) => p.id === id)!;
      const wires = c.wires.filter((w) => trace.wires.has(w.id));
      return {
        ...trace,
        from: wires.map((w) => w.from.pin),
        to: wires.map((w) => w.to.part + "." + w.to.pin),
      };
    }
    return { c, path };
  }
  function step(n: number) {
    for (let i = 0; i < 2 * n; i++) engine.tick();
  }
  return { project, engine, sheet, step };
}

it("tracks the instruction through arithmetic, branch, store and load", () => {
  const { engine, sheet, step } = machine();
  expect(sheet().path().from).toEqual(["IR", "A", "WORD", "Y", "WD"]);
  expect(sheet("bank").path().to).toContain("file1.WD");
  expect(sheet("bank", "file1").path().to).toContain("r0.d");
  step(4);
  expect(sheet().path().caption).toBe("Jump to PC 8 if $t0 is nonzero.");
  expect(sheet().path().from).toEqual(["IR", "A", "B", "WORD", "TAKE"]);
  expect(sheet("execute").path().parts.has("arithmetic")).toBe(false);
  expect(sheet("execute", "branch").path().parts.has("A")).toBe(true);
  step(13);
  expect(sheet().path().from).toContain("STORE");
  expect(sheet().path().from).not.toContain("WD");
  expect(sheet("data").path().to).toContain("ram.d");
  step(1);
  expect(sheet().path().from).toContain("LOAD");
  expect(sheet("data").path().to).toContain("ram.a");
  step(1);
  sheet();
  expect(sampleMips(engine).registers.slice(8, 11)).toEqual([0, 15, 15]);
});

it("follows a single port in the correct register group and changes row on the next step", () => {
  const { sheet, step } = machine();
  step(5);
  const file = sheet("bank", "file1");
  expect(file.path("B").caption).toContain("$t0");
  expect(file.path("A").caption).toContain("$t1");
  expect(file.path("B").parts.has("r1")).toBe(false);
  const read = sheet("bank", "file1", "read");
  expect(read.path("B").caption).toBe("Port B reads 4 from $t0 (R0).");
  expect(read.path("A").caption).toBe("Port A reads 5 from $t1 (R1).");
  expect(read.path("B").to).toContain("readB.d0");
  expect(read.path("A").to).toContain("readA.d1");
  expect(read.path("B").wires.size).toBe(4);
  expect(sheet("bank", "file2", "read").path("B").caption).toContain("disabled");
  step(1);
  expect(sheet("bank", "file1", "read").path("A").to).toContain("readA.d0");
});

it("shows only the selected arithmetic operation and removes obsolete branch dots", () => {
  const { sheet, step, project } = machine();
  const immediate = sheet("execute", "arithmetic");
  expect(immediate.path().parts.has("IMM")).toBe(true);
  expect(immediate.path().parts.has("B")).toBe(false);
  step(5);
  const { path, c } = sheet("execute", "arithmetic");
  expect(path().caption).toBe("5 + 4 = 9");
  expect(path().parts.has("IMM")).toBe(false);
  const scene = buildScene(c, project);
  expect(scene.junctions.length).toBeGreaterThan(0);
  expect(focusedJunctions(scene, path().wires)).toHaveLength(0);
});
