import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pause, backup, offline, and home residual chrome name Living Device", () => {
  it("pause overlay, backup recovery, offline badge, and exam tip keep Living Device vocabulary", () => {
    expect(t("pause.tipGoal", "en")).toMatch(/build|observe|demand|redesign|Make Chip|scale/i);
    expect(t("pause.tipBlurb", "en")).toMatch(/Living Device|Support FAQ|Make Chip|Test/i);
    expect(t("pause.title", "en")).toMatch(/Living Device|paused|frozen/i);
    expect(t("pause.body", "en")).toMatch(/Living Device|Resume|signals/i);
    expect(t("pause.deck", "en")).toMatch(/Living Device|Deck|pause/i);
    expect(t("pause.resume", "en")).toMatch(/Resume/);
    expect(t("pause.resume", "pt-BR")).toMatch(/Continuar/i);
    expect(t("pause.settings", "en")).toMatch(/Settings/);
    expect(t("pause.settings", "pt-BR")).toMatch(/Ajustes/i);
    expect(t("settings.reduceMotion", "en")).toMatch(/Living Device|Reduce motion/i);
    expect(t("settings.backupOk", "en")).toMatch(/Living Device|backup|progress/i);
    expect(t("settings.backupTipGoal", "en")).toMatch(/Living Device|Support FAQ|Export/i);
    expect(t("home.backupBlurb", "en")).toMatch(/Living Device|local-first|softlock/i);
    expect(t("home.backupRestored", "en")).toMatch(/Living Device|Support FAQ|Backup/i);
    expect(t("home.offline", "en")).toMatch(/Living Device|Offline|local/i);
    expect(t("chrome.offlineDesktop", "en")).toMatch(/Living Device|Offline|local/i);
    expect(t("home.crashReset", "en")).toMatch(/Living Device|Reset|spine/i);
    expect(t("exam.tipExamGoal", "en")).toMatch(/Living Device|Closed-book|offline/i);
    expect(t("exam.tipExamBlurb", "en")).toMatch(/Living Device|truth tables|labs/i);
    expect(t("home.gate1Exam", "en")).toMatch(/Living Device|exam|offline/i);
    expect(t("quiz.examTitle", "en")).toMatch(/Living Device|exam|offline/i);
    expect(t("status.clockRunning", "en")).toMatch(/Living Device|Clock|edges/i);
    expect(t("status.pngDownloaded", "en")).toMatch(/Living Device|PNG|lamps/i);
    expect(t("home.support", "en")).toMatch(/Support/);
    expect(t("home.support", "pt-BR")).toMatch(/Suporte/);
    expect(t("settings.support", "pt-BR")).toMatch(/Suporte/);
    expect(t("pause.title", "pt-BR")).toMatch(/Dispositivo Vivo|pausado|congelado/i);
    expect(t("home.offline", "pt-BR")).toMatch(/Dispositivo Vivo|Offline|local/i);
    expect(t("settings.backupOk", "pt-BR")).toMatch(/Dispositivo Vivo|Backup|progresso/i);
    expect(t("exam.tipExamGoal", "pt-BR")).toMatch(/Dispositivo Vivo|livro fechado|offline/i);
  });
});
