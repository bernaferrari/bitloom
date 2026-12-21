// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import "../course/install";
import { markDone } from "../course/progress";
import {
  addByte,
  earnedCredits,
  installTool,
  labBalance,
  labState,
} from "./labGrants";
import { calculatorDemo } from "./buildProjects";
afterEach(() => localStorage.clear());
it("credits each solved exercise once, ignoring previews, unknown sections and empty accounts", () => {
  expect(
    earnedCredits(
      {},
      { "info/what": true, "info/binary": false, "info/nonexistent": true },
    ),
  ).toBe(1);
  expect(installTool("sum")).toBe(false);
  markDone("info/what");
  markDone("info/what");
  expect(labBalance()).toBe(1);
  expect(installTool("sum")).toBe(true);
  expect(installTool("sum")).toBe(false);
  expect(labBalance()).toBe(0);
  expect(labState().tools.has("sum")).toBe(true);
});
it("rejects duplicate debits, bogus tools and unaffordable items in imported saves", () => {
  localStorage.setItem(
    "logigood:lab:v1",
    JSON.stringify(["bogus", "sum", "sum", "cpu"]),
  );
  expect(labState(2)).toEqual({ tools: new Set(["sum"]), balance: 1 });
});
it("chains four-bit circuits for every unsigned byte pair", () => {
  const { add } = calculatorDemo({});
  let failures = 0;
  for (let a = 0; a < 256; a++)
    for (let b = 0; b < 256; b++) {
      const sum = addByte(add, a, b);
      if (sum.value !== a + b || sum.carry !== Number((a & 15) + (b & 15) > 15))
        failures++;
    }
  expect(failures).toBe(0);
});
