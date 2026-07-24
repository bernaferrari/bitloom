import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");

describe("stuck toast opens Support FAQ for self-rescue", () => {
  it("stuck help has Support FAQ button + Living Device copy", () => {
    expect(app).toMatch(/data-stuck-support-faq/);
    expect(app).toMatch(/stuck\.supportFaq/);
    expect(app).toMatch(/setSettingsSupportOpen\(true\)/);
    expect(app).toMatch(/data-settings-support/);
    expect(app).toMatch(/hierarchyBlock\(\)\s*\?\s*"hierarchy"\s*:\s*"softlock"/);
    expect(app).toMatch(/data-support-faq="\$\{topic\}"|support-faq="\$\{topic\}/);
    expect(t("stuck.supportFaq", "en")).toMatch(/Support FAQ|Living Device/i);
    expect(t("stuck.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
    expect(t("status.progressResetQuest", "en")).toMatch(/Mission|Living Device/i);
    expect(t("status.progressResetQuest", "en")).not.toMatch(/quest state/i);
  });
});
