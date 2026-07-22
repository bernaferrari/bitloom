
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appAll = app + "\n" + appCoach;


describe("sequential primary CTAs name locked state bits", () => {
  it("T-FF and shift-reg lock labels include Q bits", () => {
    expect(appAll).toMatch(/Build T-FF · lock Q=0/);
    expect(appAll).toMatch(/Build shift-reg · lock Q0=0 Q1=0/);
  });
});
