import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home cert chrome i18n", () => {
  it("cert progress and exam link use t()", () => {
    expect(home).toMatch(/home\.certProgress/);
    expect(home).toMatch(/home\.gate1Exam/);
    expect(home).not.toMatch(/Progress \$\{c\.done\}/);
    expect(home).not.toMatch(/Gate 1 timed exam/);
    expect(t("home.certProgress", "pt-BR")).toMatch(/Progresso/);
    expect(t("home.gate1ExamPassed", "pt-BR")).toMatch(/aprovado|Gate 1/i);
  });

  it("climb labs and shared spine copy use t()", () => {
    expect(home).toMatch(/home\.climbLabs/);
    expect(home).toMatch(/home\.sharedSpine/);
    expect(home).not.toMatch(/Certify the first hour, then climb six labs/);
    expect(home).not.toMatch(/One shared Boolean spine/);
    expect(t("home.climbLabs", "pt-BR")).toMatch(/Certifique|labs|boolean/i);
    expect(t("home.sharedSpine", "pt-BR")).toMatch(/eixo|espinha|Boolean|certifica/i);
  });

  it("home surfaces Gate 1 readiness percent", () => {
    expect(home).toMatch(/data-home-gate1-readiness/);
    expect(home).toMatch(/gate1HomeReadiness|readinessPercent\(loadMastery\(\)\)/);
    expect(home).toMatch(/status\.gate1Readiness/);
  });

  it("architecture path cards use pathCopy + lab name keys", () => {
    expect(home).toMatch(/pathCopy\(path\.id, localeId\(\)/);
    expect(home).toMatch(/home\.pathLabName/);
    expect(home).toMatch(/home\.pathGatesSuffix/);
    expect(home).not.toMatch(/\{path\.title\}/);
    expect(home).not.toMatch(/\{path\.blurb\}/);
    expect(t("home.pathGatesSuffix", "pt-BR")).toMatch(/portas/);
    expect(t("home.pathLabName", "pt-BR")).toMatch(/Lab/);
  });

  it("cert project openLab name is localized", () => {
    expect(home).toMatch(/home\.certificationProject/);
    expect(home).not.toMatch(/openLab\("Certification"/);
    expect(t("home.certificationProject", "pt-BR")).toMatch(/Certifica/i);
  });

  it("blank project openLab name is localized", () => {
    expect(home).toMatch(/home\.untitledProject/);
    expect(home).not.toMatch(/openLab\("Untitled"/);
    expect(t("home.untitledProject", "pt-BR")).toMatch(/título|titulo/i);
  });

  it("lab-continue project name uses t not raw key", () => {
    expect(home).toMatch(/createAndSaveProject\(t\("home\.labContinue"/);
    expect(home).not.toMatch(/createAndSaveProject\("home\.labContinue"/);
    expect(t("home.labContinue", "pt-BR")).toMatch(/Continuar/i);
  });

  it("path difficulty picker is localized and wired", () => {
    expect(home).toMatch(/data-path-difficulty/);
    expect(home).toMatch(/difficultyCopy\(diff\.id, localeId\(\)/);
    expect(home).toMatch(/chooseArchitecturePath\(path\.id, pathDifficulty\(\)\)/);
    expect(home).not.toMatch(/chooseArchitecturePath\(path\.id, "standard"\)/);
    expect(home).toMatch(/home\.pathDifficultyLabel/);
    expect(t("home.pathDifficultyLabel", "pt-BR")).toMatch(/Dificuldade/i);
  });

  it("home shows chosen path · difficulty status line", () => {
    expect(home).toMatch(/data-home-path-status/);
    expect(home).toMatch(/data-home-difficulty-cycle/);
    expect(home).toMatch(/setCampaignDifficulty/);
  });

  it("home shows path challenge score", () => {
    expect(home).toMatch(/data\-home\-path\-score/);
    expect(home).toMatch(/pathChallengeScore/);
  });

  it("home surfaces still-required chips after cert", () => {
    expect(home).toMatch(/data-home-still-required/);
    expect(home).toMatch(/data-home-still-required-chip/);
    expect(home).toMatch(/remainingRequiredInCurrentStage/);
    expect(home).toMatch(/rail\.stillRequired/);
  });

  it("openLab does not freePlay-wipe explicit missionId", () => {
    expect(home).toMatch(/\(seed === "blank" \|\| seed === "or"\) && !missionId/);
    expect(home).toMatch(/if \(missionId\) \{[\s\S]*cs:mission:/);
  });

  it("backup export/import createElement is not passed localeId", () => {
    expect(home).not.toMatch(/createElement\("[^"]+",\s*localeId\(\)\)/);
    expect(home).toMatch(/createElement\("a"\)/);
    expect(home).toMatch(/createElement\("input"\)/);
  });

  it("home spine stages use stageCopy", () => {
    expect(home).toMatch(/stageCopy\(st\.id, localeId\(\)/);
  });

  it("home backup section shows cloud disclaimer", () => {
    expect(home).toMatch(/data-home-cloud-disclaimer|data-cloud-disclaimer/);
    expect(home).toMatch(/settings\.cloud/);
  });
});
