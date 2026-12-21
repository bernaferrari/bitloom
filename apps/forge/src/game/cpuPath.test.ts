// @vitest-environment jsdom
import { expect, it } from "vitest";
import { buildLevelProject } from "./runner";
import { levelById } from "./levels";
import { cpuPath, pristineCpuBoard, withCpuReturns } from "./cpuPath";

it("walks the CPU revisions up to the latest available board", () => {
  const finish = levelById("minibeta")!;
  expect(cpuPath(finish).map((x) => x.id)).toEqual(["breath", "loops", "memio"]);
  expect(cpuPath(finish, (id) => id === "loops").map((x) => x.id)).toEqual(["memio"]);
  expect(cpuPath(finish, (id) => id === "memio")).toEqual([]);
  expect(withCpuReturns(levelById("breath")!, ["minibeta"])).toEqual([
    "minibeta",
    "memio",
    "loops",
  ]);
  expect(withCpuReturns(levelById("loops")!, ["minibeta", "memio"])).toEqual(["minibeta", "memio"]);
  expect(withCpuReturns(levelById("pc8")!, ["minibeta"])).toEqual(["minibeta"]);
});
it("recognizes a preview-only board without replacing player work", () => {
  const fresh = buildLevelProject(levelById("minibeta")!);
  const stored = structuredClone(fresh);
  expect(pristineCpuBoard(stored, fresh)).toBe(true);
  stored.circuits[stored.main]!.parts[0]!.x += 1;
  expect(pristineCpuBoard(stored, fresh)).toBe(false);
});
