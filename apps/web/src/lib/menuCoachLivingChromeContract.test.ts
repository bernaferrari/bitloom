import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const MENU = [
  "menu.mission",
  "menu.debugger",
  "menu.copyBlif",
  "menu.aiAssist",
  "menu.achievements",
  "menu.settings",
  "menu.checkpoint",
  "menu.more",
] as const;

const COACH = [
  "coach.reset0",
  "coach.sweepVin",
  "coach.paintAB",
  "coach.loadXor",
  "coach.bothReq",
  "coach.armWrap",
  "coach.illegal11",
  "coach.cycleFunct",
  "coach.moreCount",
  "coach.tgtPlus",
  "coach.stageN",
  "coach.runModeSingle",
  "coach.cache",
] as const;

describe("menu + remaining coach CTAs anchor Living Device", () => {
  it("More-menu items and leftover coach verbs name the Living Device", () => {
    for (const key of MENU) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    for (const key of COACH) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    // product locks
    expect(t("menu.foldModule", "en")).toBe("Make Chip");
    expect(t("menu.foldModule", "pt-BR")).toBe("Make Chip");
    expect(t("menu.debugger", "pt-BR")).toMatch(/depurador/i);
    expect(t("menu.debugger", "pt-BR")).not.toBe("Debugger");
    expect(t("menu.checkpoint", "pt-BR")).toMatch(/verifica|checkpoint/i);
    expect(t("menu.checkpoint", "pt-BR")).not.toBe("Checkpoint");
    expect(t("menu.more", "en").length).toBeLessThan(28);
    expect(t("coach.moreCount", "en")).toContain("{n}");
  });
});
