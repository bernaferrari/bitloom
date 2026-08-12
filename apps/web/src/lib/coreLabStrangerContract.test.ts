
import { describe, expect, it, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkExpect, DEMO_PROGRAMS, runProgram } from "./rv32iMini";
import { coreLabPassed, markCoreLabPass, resetCoreLabPass } from "./coreLabGate";

const here = dirname(fileURLToPath(import.meta.url));

describe("Core lab stranger surface", () => {
  beforeEach(() => {
    resetCoreLabPass();
    sessionStorage.clear();
  });

  it("Sum 1..3 is default demo and passes on single-cycle", () => {
    expect(DEMO_PROGRAMS[0]!.id).toBe("sum3");
    const r = runProgram(DEMO_PROGRAMS[0]!.source, "single");
    const ck = checkExpect(r, DEMO_PROGRAMS[0]!.expect!);
    expect(ck.ok).toBe(true);
    expect(r.regs[5]).toBe(6);
    markCoreLabPass("sum3");
    expect(coreLabPassed("sum3")).toBe(true);
  });

});
