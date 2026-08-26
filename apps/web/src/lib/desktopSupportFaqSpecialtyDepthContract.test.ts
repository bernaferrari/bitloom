import { describe, expect, it } from "vitest";
import { supportFaqItems } from "./supportFaq";

describe("desktop Steam Support FAQ specialty MIT depth", () => {
  it("EN+pt-BR ship specialty elective answers with Living Device honesty", () => {
    const en = supportFaqItems("en")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    const pt = supportFaqItems("pt-BR")
      .map((x) => `${x.q} ${x.a}`)
      .join("\n");
    expect(en).toMatch(/static-1|hazard|specialty|elective/i);
    expect(en).toMatch(/tri-state|open-drain|Mealy|branch-predict|Living Device/i);
    expect(en).toMatch(/Law:/);
    expect(pt).toMatch(/especialidade|hazard|tri-state|Mealy|Dispositivo Vivo/i);
    expect(pt).toMatch(/Lei:/);
    expect(en).toMatch(/local-first|backup/i);
  });
});
