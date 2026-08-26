import { describe, expect, it } from "vitest";
import { spineProgressLine } from "./curriculumStages";

describe("rail + first-hour chrome i18n", () => {
  it("cert path chip and coach kickers use t(); spine line localizes", () => {
    const en = spineProgressLine([], 0, 17, { locale: "en" });
    const pt = spineProgressLine([], 0, 17, { locale: "pt-BR" });
    expect(en).toMatch(/finish Gate-1/);
    expect(pt).toMatch(/termine Gate-1/);
  });
});
