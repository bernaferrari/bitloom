import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stamp width places modules", () => {
  it("stamp/chain status and seq D/Q blurbs are localized", () => {
    expect(t("status.stampNeedFold", "pt-BR")).toMatch(/Make Chip|carimb|chip|selado/i);
    expect(t("coach.seq.dDiffersQ", "pt-BR")).toMatch(/D difere|amostra/i);
  });
});
