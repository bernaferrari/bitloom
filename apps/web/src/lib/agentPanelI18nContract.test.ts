import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("agent/proposal panel i18n", () => {
  it("close and proposed-wire chrome use i18n keys", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).not.toMatch(/>\s*Close\s*</);
    expect(app).not.toContain("proposed wire");
    expect(app).toContain('t("common.close"');
    expect(app).toContain('t("agent.proposedWires"');
    expect(i18n.split('"common.close"').length).toBeGreaterThanOrEqual(3);
    expect(i18n.split('"agent.proposedWires"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("Fechar");
    expect(i18n).toContain("proposto");
    expect(app).toContain('t("agent.reject"');
    expect(app).toContain('t("agent.logAccepted"');
    expect(app).not.toMatch(/`Accepted \$\{/);
    expect(app).not.toMatch(/`Rejected \$\{/);
    expect(i18n.split('"agent.logAccepted"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("Aceitou");
  });
});
