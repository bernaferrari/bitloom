import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("quit-to-home confirm i18n", () => {
  it("studio quit confirm uses t() for prompt and cancel in EN+pt-BR", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");
    const app = readFileSync(join(root, "src/editor/CircuitStudioApp.tsx"), "utf8");
    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");
    expect(app).toContain('data-quit-home');
    expect(app).toContain('t("cta.quitHomeConfirm"');
    expect(app).toContain('t("cta.cancel"');
    expect(app).not.toContain("Leave studio for home?");
    expect(app).not.toMatch(/data-quit-home[\s\S]{0,300}>\s*Cancel\s*</);
    expect(i18n.split('"cta.quitHomeConfirm"').length).toBeGreaterThanOrEqual(3);
    expect(i18n.split('"cta.cancel"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toMatch(/Sair do studio para o Início\?/);
    expect(i18n).toContain("Cancelar");
  });
});
