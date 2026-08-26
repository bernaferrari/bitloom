import { describe, expect, it } from "vitest";
import { statusErrorDetail, statusToolFailed } from "./statusErrorCopy";

describe("statusToolFailed", () => {
  it("localizes tool failures and trims raw dumps", () => {
    const long = new Error("boom\n    at Object.<anonymous> (/Users/x/proj/file.ts:1:1)");
    expect(statusErrorDetail(long)).toMatch(/boom/);
    expect(statusErrorDetail(long)).not.toMatch(/anonymous/);
    const pt = statusToolFailed("fsm", long, "pt-BR");
    expect(pt.toLowerCase()).toMatch(/fsm|falha|compil/);
    expect(pt).toMatch(/boom/);
    expect(statusToolFailed("svg", null, "pt-BR").toLowerCase()).toMatch(/svg|falha/);
  });
});
