// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import {
  calculatorDemo,
  nextPart,
  readRoute,
  rememberRoute,
  routes,
} from "./buildProjects";
import { levelById } from "./levels";
import { referenceProject } from "./typicalScores";
import type { getProgress } from "../state/storage";
function design(id: string) {
  const { circuits, main } = referenceProject(levelById(id)!);
  return { circuits, main, best: 1, solvedAt: 1 };
}
afterEach(() => localStorage.clear());
describe("guided builds", () => {
  it("resumes the selected route and skips only completed boards", () => {
    rememberRoute("cpu");
    expect(readRoute()).toBe("cpu");
    expect(nextPart("cpu", { decode: design("decode") })).toBe("alu8");
    rememberRoute();
    expect(readRoute()).toBeUndefined();
  });
  it.each(["sum", "speed"] as const)(
    "runs every input combination after each %s upgrade",
    (route) => {
      const progress: ReturnType<typeof getProgress> = {};
      for (const id of ["", ...routes[route]]) {
        if (id) progress[id] = design(id);
        const demo = calculatorDemo(progress, route === "speed");
        if (route === "speed" && (!id || id === "repeat4"))
          expect(demo.delay).toBe(12);
        if (id === "upgrade") expect(demo.delay).toBeLessThanOrEqual(9);
        expect(demo.fault, id).toBeUndefined();
        if (id) expect(demo.installed).toContain(id);
        for (let a = 0; a < 16; a++)
          for (let b = 0; b < 16; b++) expect(demo.add(a, b), id).toBe(a + b);
      }
      expect(nextPart(route, progress)).toBeUndefined();
    },
  );
  it("reports an incomplete circuit instead of presenting it as installed", () => {
    const board = design("and");
    board.circuits[board.main]!.wires = [];
    expect(calculatorDemo({ and: board })).toMatchObject({
      fault: "and",
      installed: [],
    });
  });
});
