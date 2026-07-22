import { describe, expect, it } from "vitest";
import { explainSummaryCopy } from "./explainSummaryCopy";

describe("explain summary phrase-level PT safety", () => {
  it("keeps component names and avoids bare is/from mangling", () => {
    const pt = explainSummaryCopy(
      "Y is 1 from AND(a=1, b=1). AND needs all inputs 1 to rise.",
      "pt-BR",
    );
    expect(pt).toMatch(/é 1 a partir de AND/);
    expect(pt).toMatch(/todas as entradas em 1/);
    expect(pt).not.toMatch(/\bis 1 from\b/);
    expect(pt).not.toMatch(/\bde AND needs\b/);

    expect(explainSummaryCopy("this net holds", "pt-BR")).toMatch(/^this net/);
    expect(
      explainSummaryCopy("XOR is 1 when inputs differ.", "pt-BR"),
    ).toMatch(/XOR é 1 quando/);
  });
});
