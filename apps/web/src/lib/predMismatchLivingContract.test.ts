import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { predictionMismatchLines } from "./predGate";
import { t } from "./i18n";

describe("prediction mismatch vs Living Device (commit-then-verify)", () => {
  it("lists outputs where forecast disagrees with actual lamps", () => {
    const lines = predictionMismatchLines(
      { Y: "1", C: "0" },
      ["Y", "C"],
      { Y: "0", C: "0" },
      { Y: "0", C: "0" },
    );
    expect(lines).toHaveLength(1);
    expect(lines[0]!.out).toBe("Y");
    expect(lines[0]!.predicted).toBe("1");
    expect(lines[0]!.actual).toBe("0");
  });

  it("app formats pred mismatch into fail status", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/formatPredMismatchStatus/);
    expect(app).toMatch(/predictionMismatchLines/);
    expect(app).toMatch(/status\.predMismatch/);
    expect(t("status.predMismatch", "en")).toMatch(/Living Device/i);
    expect(t("status.predMismatchHint", "en")).toMatch(/Living Device|Why|forecast|Commit/i);
    expect(t("status.predMismatch", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
