import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("spine EXPLAIN tip uses Mission panel language", () => {
  it("EN opens Mission notes not bare Quest", () => {
    expect(t("spine.nextExplainTip", "en")).toMatch(/EXPLAIN|Mission|Living Device|blueprint/i);
    expect(t("spine.nextExplainTip", "en")).not.toMatch(/open Quest/i);
    expect(t("spine.nextExplainTip", "pt-BR")).toMatch(
      /EXPLICAR|Missão|Dispositivo Vivo|esqueleto/i,
    );
  });
});
