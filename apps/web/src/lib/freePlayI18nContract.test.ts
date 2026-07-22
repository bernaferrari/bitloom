import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("free play locale copy", () => {
  it("pt-BR does not leave English Free play / free build intact", () => {
    const fp = t("status.freePlay", "pt-BR");
    expect(fp.toLowerCase()).not.toMatch(/free play/);
    expect(fp.toLowerCase()).toMatch(/livre|jogo|monte/);
    const spine = t("rail.spineFree", "pt-BR");
    expect(spine.toLowerCase()).not.toMatch(/free build/);
    expect(spine.toLowerCase()).toMatch(/livre|construção|spine|ensino/);
    expect(t("status.freePlay", "en")).toMatch(/Free play/i);
  });
});
