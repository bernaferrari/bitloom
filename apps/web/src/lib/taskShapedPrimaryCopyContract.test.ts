import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const PRIMARY_KEYS = [
  "welcome.title",
  "welcome.body",
  "welcome.startCert",
  "welcome.browse",
  "home.welcomeTipGoal",
  "home.welcomeTipBlurb",
  "home.welcomeTipSupport",
  "home.hero1",
  "home.hero2",
  "home.hero3",
  "home.lede",
  "home.how1",
  "home.how2",
  "home.how3",
  "home.loopFactory",
  "home.loopTipGoal",
  "home.loopTipBlurb",
  "home.loopTipSupport",
  "home.crashTitle",
  "home.crashBody",
  "home.crashTip",
  "home.crashTipSupport",
  "home.crashDismiss",
  "home.crashReset",
  "empty.boardEmpty",
  "empty.selectFirst",
  "empty.newBoardBody",
  "empty.boardSupport",
  "empty.newBoardWire",
  "coach.placeStarter",
  "coach.boardEmpty",
  "coach.genericFail",
  "quiz.submit",
  "quiz.retry",
  "quiz.retakeMastery",
  "quiz.newForm",
  "quiz.practiceWeak",
  "exam.rebuildLabCta",
  "exam.specialtyElectiveCta",
  "exam.panelSupport",
  "exam.delayedSupport",
  "volt.panelSupport",
  "home.backupExport",
  "home.backupImport",
  "home.refresh",
  "home.tryAgain",
  "home.supportOpen",
] as const;

const ACTION_KEYS = [
  "welcome.startCert",
  "welcome.browse",
  "home.welcomeTipSupport",
  "home.loopTipSupport",
  "home.crashTipSupport",
  "home.crashDismiss",
  "home.crashReset",
  "empty.selectFirst",
  "empty.boardSupport",
  "cta.placeStarter",
  "quiz.submit",
  "quiz.retry",
  "quiz.retakeMastery",
  "quiz.newForm",
  "quiz.practiceWeak",
  "exam.rebuildLabCta",
  "exam.specialtyElectiveCta",
  "exam.panelSupport",
  "exam.delayedSupport",
  "volt.panelSupport",
  "home.backupExport",
  "home.backupImport",
  "home.refresh",
  "home.tryAgain",
  "home.supportOpen",
] as const;

describe("task-shaped copy on primary first-run surfaces", () => {
  it("removes contract prefixes and repeated product/help names", () => {
    for (const locale of ["en", "pt-BR"] as const) {
      for (const key of PRIMARY_KEYS) {
        const copy = t(key, locale);
        expect(copy, `${locale}:${key}`).not.toMatch(/^(Law|Lei):/);
        expect(copy.match(/board|placa/gi)?.length ?? 0, `${locale}:${key}`).toBeLessThanOrEqual(1);
        expect(
          copy.match(/Support FAQ|FAQ de Suporte/gi)?.length ?? 0,
          `${locale}:${key}`,
        ).toBeLessThanOrEqual(1);
      }
    }
  });

  it("keeps action labels short and verb-led in both locales", () => {
    const verbs = {
      en: /^(Start|Explore|Open|Dismiss|Reset|Select|Place|Submit|Retry|Retake|Practice|Download|Restore|Refresh|Try|Show)/,
      "pt-BR":
        /^(Começar|Explorar|Abrir|Dispensar|Reiniciar|Selecionar|Colocar|Inserir|Enviar|Refazer|Praticar|Baixar|Restaurar|Atualizar|Tentar|Mostrar)/,
    } as const;

    for (const locale of ["en", "pt-BR"] as const) {
      for (const key of ACTION_KEYS) {
        const copy = t(key, locale);
        expect(copy, `${locale}:${key}`).toMatch(verbs[locale]);
        expect(copy.length, `${locale}:${key}`).toBeLessThanOrEqual(32);
      }
    }
  });

  it("preserves a clear next step for welcome, recovery, empty board, and first failure", () => {
    expect(t("welcome.body", "en")).toMatch(/Place.+wire.+Predict.+Test/i);
    expect(t("welcome.body", "pt-BR")).toMatch(/Coloque.+ligue.+Preveja.+Teste/i);
    expect(t("home.crashBody", "en")).toMatch(/local circuits.+saved.+\{msg\}/i);
    expect(t("home.crashBody", "pt-BR")).toMatch(/circuitos locais.+salvos.+\{msg\}/i);
    expect(t("empty.newBoardBody", "en")).toMatch(/Choose.+click the board.+wire.+Predict.+Test/i);
    expect(t("empty.newBoardBody", "pt-BR")).toMatch(
      /Escolha.+clique na placa.+ligue.+Preveja.+Teste/i,
    );
    expect(t("coach.boardEmpty", "en")).toMatch(/Restore.+wire.+test/i);
    expect(t("coach.boardEmpty", "pt-BR")).toMatch(/Restaure.+ligar.+testar/i);
    expect(t("coach.genericFail", "en")).toMatch(/Fix the first failing row.+trace.+test again/i);
    expect(t("coach.genericFail", "pt-BR")).toMatch(
      /Corrija a primeira linha.+siga.+teste de novo/i,
    );
    expect(t("quiz.submit", "en")).toBe("Submit answers");
    expect(t("quiz.submit", "pt-BR")).toBe("Enviar respostas");
    expect(t("exam.rebuildLabCta", "en")).toMatch(/^Open \{lab\}/);
    expect(t("exam.rebuildLabCta", "pt-BR")).toMatch(/^Abrir \{lab\}/);
  });
});
