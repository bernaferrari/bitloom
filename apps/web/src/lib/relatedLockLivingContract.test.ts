import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

describe("locked related chips teach Living Device path gates", () => {
  it("lock.generic and related lock tip name Living Device; app wires tip on click", () => {
    expect(t("lock.generic", "en")).toMatch(/Living Device/i);
    expect(t("lock.generic", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("lock.finishGate1", "en")).toMatch(/Living Device/i);
    expect(t("lock.clearStageFirst", "en")).toMatch(/Living Device/i);
    expect(t("status.relatedLockedTip", "en")).toMatch(/Living Device/i);
    expect(t("status.relatedLockedTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("glossary.exampleLabel", "en")).toMatch(/Living Device/i);
    expect(t("mission.prereqSoftGap", "en")).toMatch(/Living Device/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/data-related-locked/);
    expect(app).toMatch(/status\.relatedLockedTip/);
    expect(app).toMatch(/capsuleLockedReason/);
    expect(app).toMatch(/data-prereq-warn/);
    expect(app).toMatch(/mission\.prereqSoftGap/);
  });
});
