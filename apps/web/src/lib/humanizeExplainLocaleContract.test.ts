import { describe, expect, it } from "vitest";
import { humanizeExplainText } from "../editor/labels";

describe("humanizeExplainText locale", () => {
  it("uses peça not bare part in pt-BR", () => {
    const en = humanizeExplainText("cs_ab12 drives n_zz99 high", {}, "en");
    expect(en).toMatch(/part/);
    expect(en).toMatch(/net/);
    const pt = humanizeExplainText("cs_ab12 drives n_zz99 high", {}, "pt-BR");
    expect(pt).toMatch(/peça/);
    expect(pt).not.toMatch(/\bpart\b/);
    expect(pt).toMatch(/net/);
  });
});
