// @vitest-environment jsdom
import { afterEach, it, expect } from "vitest";
import { readCpuRecord, readCpuWins, saveCpuRecord } from "./cpuWins";
import { readScore } from "./pixelScores";
afterEach(() => localStorage.clear());
it("keeps the first shortest solution for each board separately from custom and manual scores", () => {
  const a = { source: "first", instructions: 12 };
  expect(saveCpuRecord("custom", 0, a)).toBe(true);
  expect(readCpuWins()).toBe(0);
  expect(saveCpuRecord("main", 0, a)).toBe(true);
  expect(saveCpuRecord("main", 0, { ...a, source: "second" })).toBe(false);
  expect(readCpuRecord("main", 0)).toEqual(a);
  expect(saveCpuRecord("main", 0, { source: "shorter", instructions: 5 })).toBe(true);
  expect(readCpuRecord("main", 0)?.source).toBe("shorter");
  expect(readCpuRecord("custom", 0)).toEqual(a);
  expect(readCpuWins()).toBe(1);
  expect(readScore()[0]).toBe(0);
});
it("ignores broken scores", () => {
  localStorage.setItem("logigood:cpu-win:v1:main:0", "not json");
  localStorage.setItem(
    "logigood:cpu-win:v1:main:1",
    JSON.stringify({ instructions: -1, source: "broken" }),
  );
  expect(readCpuWins()).toBe(0);
});
