import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("spine-complete toast leads with Law/Lei and names specialty electives", () => {
  it("EN Law: and PT Lei: for electives/free build without credits-wall FOMO", () => {
    const en = t("toast.spineComplete", "en");
    const pt = t("toast.spineComplete", "pt-BR");
    expect(en).toMatch(/^Law:/);
    expect(pt).toMatch(/^Lei:/);
    expect(en + pt).toMatch(/Living Device|Dispositivo Vivo/);
    expect(en).toMatch(/electives|free build|honest/i);
    expect(en).toMatch(/hazards|buses|Mealy|predict|emptyEndgame|Support FAQ/i);
    expect(pt).toMatch(/eletivas|construção livre|honesto/i);
    expect(en.toLowerCase()).not.toMatch(/must raise|keep raising|fail wall/);
  });
});
