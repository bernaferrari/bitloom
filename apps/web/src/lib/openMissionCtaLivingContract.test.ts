import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { localizePrimaryNextLabel } from "./primaryNextCopy";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const onboard = readFileSync(join(root, "apps/web/src/lib/onboardingChecklist.ts"), "utf8");
const policy = readFileSync(join(root, "apps/web/src/lib/labCoachPolicy.ts"), "utf8");

describe("product CTAs say Open Mission not Open Quest calque", () => {
  it("EN/pt-BR coach locks + onboard + policy name Mission + Living Device", () => {
    for (const k of ["cta.openQuestHint", "cta.openQuestLock", "fail.openQuestLock", "stuck.openQuest"] as const) {
      expect(t(k, "en"), k).toMatch(/Open Mission|Living Device/i);
      expect(t(k, "en"), k).not.toMatch(/Open Quest/i);
      expect(t(k, "pt-BR"), k).toMatch(/Missão|Dispositivo Vivo/i);
      expect(t(k, "pt-BR"), k).not.toMatch(/\bQuest\b/i);
    }
    expect(onboard).toMatch(/title: "Open Mission"/);
    expect(onboard).toMatch(/Mission rail holds the MIT beat/);
    expect(onboard).not.toMatch(/title: "Open Quest"/);
    expect(policy).toMatch(/label: "Open Mission"/);
    expect(policy).not.toMatch(/label: "Open Quest"/);
    expect(localizePrimaryNextLabel("Open Mission", "pt-BR")).toMatch(/Abrir Missão/i);
    expect(localizePrimaryNextLabel("Open Quest", "pt-BR")).toMatch(/Abrir Missão/i);
  });
});
