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
    expect(en).toMatch(/Living Device|backup|local/i);
    expect(pt).toMatch(/Dispositivo Vivo|Backup|local/i);
    expect(en).toMatch(/local-first|backup/i);
  });
});
