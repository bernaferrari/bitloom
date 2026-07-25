import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "why.title",
  "status.wiresN",
  "status.unlocked",
  "status.scaffoldLabel",
  "status.openFailed",
  "status.locked",
  "status.labelsOn",
  "status.labelsOff",
  "settings.keymap.placeLast",
  "rail.related",
  "rail.certPath",
  "path.section",
  "path.path",
  "mission.capsules",
  "menu.exportVhdl",
  "menu.copyVerilog",
  "living.tier.matrix",
  "home.pathGatesSuffix",
  "home.campaign",
  "dock.nextMission",
  "dock.choosePath",
  "coach.sec.pathSynth",
  "coach.runCore",
  "clear.nextMissionBtn",
  "analytics.sim",
  "status.pathChallenge",
] as const;

describe("why/dock/path chrome tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for causal why, locked gates, path spine eixo", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.scaffoldLabel", "en")).toMatch(/Lab frame/i);
    expect(t("status.scaffoldLabel", "pt-BR")).toMatch(/Esqueleto/i);
    expect(t("path.section", "pt-BR")).toMatch(/eixo/i);
    expect(t("path.path", "pt-BR")).toMatch(/eixo/i);
    expect(t("path.section", "pt-BR")).not.toMatch(/espinha/i);
    expect(t("status.pathChallenge", "en")).toMatch(/honesty|not FOMO/i);
    expect(t("why.title", "en")).toMatch(/Causal Why|provenance/i);
    expect(t("menu.copyVerilog", "en")).toMatch(/netlist/i);
  });
});
