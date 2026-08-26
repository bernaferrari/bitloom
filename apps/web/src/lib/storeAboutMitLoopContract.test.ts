import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Steam About bullets MIT loop + optional demand", () => {
  it("EN about section leads with Predict and optional Demand Dial", () => {
    const about = t("welcome.body", "en");
    expect(about).toMatch(/Predict/i);
    expect(about).toMatch(/Demand Dial|optional/i);
    expect(about).toMatch(/Living Device/i);
    expect(about).toMatch(/Make Chip/i);
    expect(supportFaqItems("en").find((x) => x.id === "mit")!.a).toMatch(
      /Not MIT-affiliated|not MIT/i,
    );
  });

  it("pt-BR about marks demanda opcional", () => {
    const store = t("welcome.body", "pt-BR");
    expect(store).toMatch(/demanda|opcional/i);
    expect(store).toMatch(/Preveja|prever|Previsão/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "mit")!.a).toMatch(/Não|MIT/i);
  });
});
