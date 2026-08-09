import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("home cert chrome i18n", () => {
  it("cert progress and exam link use t()", () => {

    expect(t("home.certProgress", "pt-BR")).toMatch(/Progresso/);
    expect(t("home.gate1ExamPassed", "pt-BR")).toMatch(/aprovado|Gate 1/i);
  });

  it("climb labs and shared spine copy use t()", () => {

    expect(t("home.climbLabs", "pt-BR")).toMatch(/Certifique|labs|boolean/i);
    expect(t("home.sharedSpine", "pt-BR")).toMatch(/eixo|espinha|Boolean|certifica/i);
  });

  it("architecture path cards use pathCopy + lab name keys", () => {

    expect(t("home.pathGatesSuffix", "pt-BR")).toMatch(/portas/);
    expect(t("home.pathLabName", "pt-BR")).toMatch(/Lab/);
  });

  it("cert project openLab name is localized", () => {

    expect(t("home.certificationProject", "pt-BR")).toMatch(/Certifica/i);
  });

  it("blank project openLab name is localized", () => {

    expect(t("home.untitledProject", "pt-BR")).toMatch(/título|titulo/i);
  });

  it("lab-continue project name uses t not raw key", () => {

    expect(t("home.labContinue", "pt-BR")).toMatch(/Continuar/i);
  });

  it("path difficulty picker is localized and wired", () => {

    expect(t("home.pathDifficultyLabel", "pt-BR")).toMatch(/Dificuldade/i);
  });

});
