import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { statusErrorDetail, statusToolFailed } from "./statusErrorCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("statusToolFailed", () => {
  it("localizes tool failures and trims raw dumps", () => {
    expect(app).toMatch(/statusToolFailed\("starlark"/);
    expect(app).toMatch(/statusToolFailed\("fsm"/);
    expect(app).toMatch(/statusToolFailed\("bsv"/);
    expect(app).toMatch(/statusToolFailed\("svg"/);
    expect(app).not.toMatch(
      /status\.starlarkError", localeId\(\)\)\.replace\("\{err\}", e instanceof Error \? e\.message/,
    );
    const long = new Error("boom\n    at Object.<anonymous> (/Users/x/proj/file.ts:1:1)");
    expect(statusErrorDetail(long)).toMatch(/boom/);
    expect(statusErrorDetail(long)).not.toMatch(/anonymous/);
    const pt = statusToolFailed("fsm", long, "pt-BR");
    expect(pt.toLowerCase()).toMatch(/fsm|falha|compil/);
    expect(pt).toMatch(/boom/);
    expect(statusToolFailed("svg", null, "pt-BR").toLowerCase()).toMatch(/svg|falha/);
  });
});
