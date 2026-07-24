import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.gate1Readiness",
  "status.gate1BossStatic",
  "status.gate1BossCleared",
  "status.datapathOpen",
  "status.cacheOpen",
  "status.handshakeOpen",
  "status.scaffoldPaused",
  "status.runningStarlark",
  "status.seedApplyFailed",
  "status.clearNextLab",
  "status.pocketCoreNote",
  "status.minispecFail",
  "status.elaborated",
  "toast.gateArmed",
  "toast.buildNext",
  "home.pathDelayedTip",
  "home.gate1Exam",
  "home.timedExam",
  "home.practiceQuiz",
  "home.startGate1",
  "home.syllabusTitle",
  "mission.centerCoach",
  "mission.blueprintTipBlurb",
  "status.pathLab",
] as const;

describe("Gate-1/datapath/cache/handshake tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for boss static desk, IF→WB path, and valid∧ready", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.datapathOpen", "en")).toMatch(/IF→ID→EX→MEM→WB|long path/i);
    expect(t("status.cacheOpen", "en")).toMatch(/HIT\/MISS|AMAT/i);
    expect(t("status.handshakeOpen", "en")).toMatch(/valid\/ready|both 1/i);
    expect(t("status.gate1BossStatic", "en")).toMatch(/Blueprint Desk|offline on purpose/i);
    expect(t("status.seedApplyFailed", "en")).toMatch(/Support FAQ|Restore seed/i);
    expect(t("home.pathDelayedTip", "en")).toMatch(/Support FAQ|cram/i);
    expect(t("status.gate1BossStatic", "pt-BR")).toMatch(/Mesa de esqueleto|offline/i);
    expect(t("status.datapathOpen", "pt-BR")).toMatch(/IF→ID→EX→MEM→WB|caminho longo/i);
    expect(t("mission.centerCoach", "pt-BR")).toMatch(/trave-e-verifique|lâmpadas/i);
    expect(t("mission.centerCoach", "pt-BR")).not.toMatch(/commit-then-verify/i);
    expect(t("status.scaffoldPaused", "pt-BR")).toMatch(/Esqueleto|simulação pausada/i);
    expect(t("status.pathLab", "pt-BR")).toMatch(/Aula \{n\}/);
  });
});
