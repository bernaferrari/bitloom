import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { localizeCoachFace } from "./coachFaceCopy";

describe("coach HIT/MISS + domain labels i18n", () => {
  it("localizes cache HIT/MISS faces and bool/abs domain tabs under pt-BR", () => {
    expect(localizeCoachFace("HIT", "pt-BR")).toMatch(/acerto|hit/i);
    expect(localizeCoachFace("HIT", "pt-BR")).not.toBe("HIT");
    expect(localizeCoachFace("MISS", "pt-BR")).toMatch(/falha|miss/i);
    expect(localizeCoachFace("MISS", "pt-BR")).not.toBe("MISS");
    expect(localizeCoachFace("PASS", "pt-BR")).toMatch(/passou/i);
    expect(t("coach.domain.bool", "pt-BR")).toMatch(/lógica|logica|bool/i);
    expect(t("coach.domain.abs", "pt-BR")).toMatch(/abstra/i);
    expect(t("coach.domain.path", "pt-BR")).toMatch(/caminho|path/i);
  });
});
