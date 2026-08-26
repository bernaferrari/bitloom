import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { explainSummaryCopy } from "./explainSummaryCopy";

describe("contention explain + clear EXPLAIN desk tip", () => {
  it("names multi-driver fights and tips EXPLAIN next on clear toast", () => {
    const en =
      "y is X — contention: strong-1 (BUF:d1) fights strong-0 (BUF:d2). Remove or isolate one driver; two gates may not legally fight on one net.";
    expect(explainSummaryCopy(en, "pt-BR")).toMatch(/contenda|forte-1|forte-0|lutar/i);
    expect(t("clear.explainDeskBlurb", "en")).toMatch(/blueprint|Living Device|lab/i);
    expect(t("spine.nextExplainTip", "en")).toMatch(
      /EXPLAIN|Living Device|blueprint|Mission|Quest/i,
    );
    expect(t("clear.explainDeskBlurb", "pt-BR")).toMatch(/esqueleto|Dispositivo Vivo|lab/i);
  });
});
