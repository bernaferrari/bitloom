import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");
const code = readFileSync(join(root, "apps/web/src/editor/CodeView.tsx"), "utf8");

describe("Quest instructional calques cleared + CodeView Support FAQ", () => {
  it("Mission wording in backTo/blueprint empty and CodeView deep-links hierarchy", () => {
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(t("rail.backToQuest", "en")).toMatch(/Mission|Living Device/i);
    expect(t("rail.backToQuest", "en")).not.toMatch(/Back to Quest/i);
    expect(t("rail.backToQuest", "pt-BR")).toMatch(/Missão|Dispositivo Vivo/i);
    expect(t("blueprint.emptyTip", "en")).toMatch(/Mission notes|MIT oral|Living Device/i);
    expect(t("blueprint.emptyTip", "en")).not.toMatch(/Quest notes/i);
    expect(code).toMatch(/data-code-tip/);
    expect(code).toMatch(/data-code-support-faq/);
    expect(code).toMatch(/code\.supportFaq/);
    expect(code).toMatch(/cs:open-support/);
    expect(code).toMatch(/topic:\s*"hierarchy"/);
    expect(t("code.tip", "en")).toMatch(/Living Device|Mission|netlist|Support FAQ/i);
    expect(t("code.tip", "pt-BR")).toMatch(/Dispositivo Vivo|Missão|netlist|FAQ de Suporte/i);
    expect(t("code.tip", "pt-BR")).toMatch(/da Missão|em Missão/i);
    expect(t("code.tip", "pt-BR")).not.toMatch(/do Missão/);
    expect(t("code.supportFaq", "en")).toMatch(/Support FAQ|code|Living Device/i);
    expect(t("code.supportFaq", "pt-BR")).toMatch(/FAQ de Suporte|código|Dispositivo Vivo/i);
  });
});
