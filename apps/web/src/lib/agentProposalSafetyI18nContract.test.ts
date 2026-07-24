import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("AI proposal accept/reject safety chrome", () => {
  it("EN+pt-BR agent actions name Living Device and proposal review", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      expect(t("agent.reject", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("agent.reject", loc).toLowerCase()).toMatch(/reject|rejeit|proposal|proposta|unchanged|intacto/);
      expect(t("agent.acceptAll", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("agent.acceptSelected", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("agent.draftReady", loc)).toMatch(/diff|sandbox|review|revise/i);
      expect(t("share.semanticDiff", loc)).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(t("share.aiTypedTools", loc)).toMatch(/never raw|nunca JSON|proposal|proposta/i);
    }
    expect(t("agent.reject", "en")).not.toBe(t("agent.reject", "pt-BR"));
  });

  it("studio wires accept/reject through i18n keys", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/t\("agent\.reject"/);
    expect(app).toMatch(/acceptProposal/);
    expect(app).toMatch(/share\.semanticDiff|proposalDiff/);
    expect(app).toMatch(/share\.aiTypedTools|aiTypedTools/);
  });
});
