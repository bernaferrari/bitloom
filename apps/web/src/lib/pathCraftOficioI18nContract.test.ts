import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path craft PT uses ofício not bare craft", () => {
  it("i18n + in-app FAQ path language", () => {
    expect(t("path.unlockStage1", "pt-BR")).toMatch(/ofício booleano/i);
    expect(t("path.unlockStage1", "pt-BR")).not.toMatch(/\bcraft booleano\b/i);
    expect(t("exam.certDonePath", "pt-BR")).toMatch(/ofício lógico/i);
    expect(t("exam.certDonePath", "pt-BR")).not.toMatch(/\bcraft lógica\b|\bcraft lógico\b/i);
    expect(t("path.pickerTip", "pt-BR")).toMatch(/Ofício lógico|ofício lógico/i);
    // EN keeps craft
    expect(t("path.unlockStage1", "en")).toMatch(/Boolean craft|craft/i);
  });
});
