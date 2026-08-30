import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "stuck.kicker",
  "stuck.predictTitle",
  "stuck.oscNext",
  "stuck.labPathBeat",
  "stuck.failNext",
  "stuck.predictNext",
  "status.clockTreeEmpty",
  "status.seqEdgeOpen",
  "status.propsEmptyHdl",
  "toast.stageGateBlurb",
] as const;

describe("stuck/seq status tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for softlock rescue and edge timing", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("stuck.kicker", "pt-BR")).toMatch(/Dispositivo Vivo inicial|Missão/i);
    expect(t("stuck.kicker", "pt-BR")).not.toMatch(/\bseed\b/i);
    expect(t("stuck.labPathBeat", "en")).toMatch(/MIT lab beat|coach|Restore seed/i);
    expect(t("status.seqEdgeOpen", "en")).toMatch(/setup|hold|Edge/i);
    expect(t("toast.stageGateBlurb", "en")).toMatch(/BUILD|RUN|EXPLAIN|MIT/i);
  });
});
