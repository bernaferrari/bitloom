
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generatePracticeQuiz } from "./quiz1Bank";

const here = dirname(fileURLToPath(import.meta.url));

describe("practice weak-domain handoff + pause map", () => {
  it("filters practice pool toward requested domains", () => {
    const items = generatePracticeQuiz(42, 5, ["cmos", "boolean_algebra"]);
    expect(items.length).toBe(5);
    const hit = items.filter((q) =>
      q.domainId === "cmos" || q.domainId === "boolean_algebra",
    ).length;
    expect(hit).toBeGreaterThanOrEqual(2);

  });

});
