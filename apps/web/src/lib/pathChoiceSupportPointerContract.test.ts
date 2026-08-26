import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("path choice tips point at Support FAQ", () => {
  it("picker/toast/delayed tips and FAQ pathChoice stay aligned", () => {
    for (const key of ["path.pickerTip", "toast.pathChoiceBlurb", "home.pathDelayedTip"] as const) {
      expect(t(key, "en")).toMatch(/Support FAQ/i);
      expect(t(key, "pt-BR")).toMatch(/Suporte/i);
    }
    expect(t("path.pickerTip", "en").toLowerCase()).toMatch(/lock|depth|path/);
    const path = supportFaqItems("en").find((x) => x.id === "pathChoice");
    expect(path?.a.toLowerCase()).toMatch(/path|lock|architecture/);
    expect(t("path.choiceSupport", "en")).toMatch(/Law:|path|Support|FAQ/i);
  });
});
