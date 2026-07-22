import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { coachToastCopy } from "./coachToastCopy";

describe("static finale + core program PT calm chrome", () => {
  it("static finale uses revisão de projeto and simulação", () => {
    expect(t("status.staticFinaleQuest", "pt-BR")).toMatch(/revisão de projeto/i);
    expect(t("status.staticFinaleQuest", "pt-BR")).not.toMatch(/revisão de design/i);
    expect(t("status.staticFinaleSubmit", "pt-BR")).toMatch(/sem simulação/i);
    expect(t("status.staticFinaleSubmit", "pt-BR")).not.toMatch(/\(sem sim\)/);
    expect(t("quiz.closedTool", "pt-BR")).toMatch(/sem simulação/i);
    expect(t("status.staticFinaleQuest", "en")).toMatch(/design review|Quest/i);
  });

  it("core program pass + register place + static toast", () => {
    const core = missionCheckMessageCopy("Core program passed · structure holds", "pt-BR");
    expect(core.toLowerCase()).toMatch(/lab central/);
    expect(core.toLowerCase()).not.toMatch(/core program/);
    const reg = missionCheckMessageCopy("Place a REGISTER and wire D/CLK → Q", "pt-BR");
    expect(reg.toLowerCase()).toMatch(/registrador/);
    expect(reg).not.toMatch(/\bREGISTER\b/);
    expect(coachToastCopy("Static design review", "pt-BR")).toMatch(/projeto/i);
    expect(coachToastCopy("Static design review", "pt-BR")).not.toMatch(/\bdesign estático\b/i);
  });
});
