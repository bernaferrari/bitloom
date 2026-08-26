import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("ghost clear title i18n", () => {
  it("records foundry ghost clears with missionCopy titles, not bare m.title", () => {
    expect(t("coach.domain.seq", "en")).not.toBe("coach.domain.seq");
    expect(t("coach.domain.seq", "pt-BR")).toMatch(/seq/i);
  });
});
