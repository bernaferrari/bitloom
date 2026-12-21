// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { testCrew } from "../game/signalCrew";
import { crewRecord, readCrew, saveCrew } from "./signalCrew";

afterEach(() => localStorage.clear());
it("keeps an unrolled fast solution and a small loop independently", () => {
  const compact = "LDI(4,R1)\nloop: IN(R0)\nOUT(R0)\nADDC(R1,-1,R1)\nBNE(R1,loop)";
  const fast = "IN(R0)\nOUT(R0)\n".repeat(4);
  const save = readCrew();
  save.index = 4;
  save.drafts[4] = "| still editing";
  const small = crewRecord(save, compact, testCrew(4, compact));
  const both = crewRecord(small, fast, testCrew(4, fast));
  expect(both.best[4]).toMatchObject({ source: compact, size: 5, cycles: 17 });
  expect(both.fastest[4]).toMatchObject({ source: fast, size: 8, cycles: 8 });
  expect(crewRecord(both, compact, testCrew(4, compact))).toBe(both);
  saveCrew(both);
  expect(readCrew()).toEqual(both);
});
it("revalidates imported records and recovers from damaged storage", () => {
  localStorage.setItem(
    "logigood:signal-crew:v1",
    JSON.stringify({ index: 99, drafts: [3], best: [{ size: 0, source: "HALT()" }] }),
  );
  expect(readCrew().best[0]).toBeUndefined();
  expect(readCrew().index).toBe(0);
  localStorage.setItem("logigood:signal-crew:v1", "{");
  expect(readCrew().drafts[0]).toContain("LDI");
});
