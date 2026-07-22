import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { explainSummaryCopy } from "./explainSummaryCopy";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("explain summary display i18n", () => {
  it("maps engine pedagogy phrases for pt-BR and is wired in inspectNode", () => {
    expect(app).toMatch(/explainSummaryCopy\(/);
    expect(app).toMatch(/humanizeExplainText\(ex\.summary/);
    const en =
      "Y is 1 from XNOR(a=1, b=1). Equality: Y=1 iff inputs match.";
    const pt = explainSummaryCopy(en, "pt-BR");
    expect(pt).toMatch(/Igualdade|sse/i);
    expect(pt).toMatch(/é 1 a partir de XNOR/);
    expect(pt).not.toMatch(/\bis 1 from\b/);
    expect(pt).not.toBe(en);
    expect(explainSummaryCopy(en, "en")).toBe(en);
    expect(
      explainSummaryCopy("n is Z (undriven/high-Z). Check wires into this net.", "pt-BR"),
    ).toMatch(/high-Z|fios/i);
    // bare word swap must not mangle "this"
    expect(explainSummaryCopy("this net is floating", "pt-BR")).not.toMatch(/thé|th é/);
  });
});
