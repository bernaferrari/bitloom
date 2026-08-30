import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "home.sharedSpine",
  "toast.spineComplete",
  "status.spineComplete",
  "rail.curriculumSpine",
  "rail.spineComplete",
] as const;

describe("spine loanword pt-BR framing", () => {
  it("uses eixo instead of bare spine/espinha fish-bone calque", () => {
    for (const key of KEYS) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).not.toMatch(/\bspine\b/);
      expect(pt.toLowerCase(), key).not.toMatch(/espinha/);
      expect(pt.toLowerCase(), key).toMatch(/eixo/);
    }
    expect(t("home.spineLabel", "pt-BR")).toBe("Seu progresso · ");
    expect(t("home.teachingSpine", "pt-BR")).toBe("Caminho de ensino");
    expect(t("home.sharedSpine", "pt-BR")).toMatch(/eixo booleano/i);
    expect(t("toast.spineComplete", "pt-BR")).toMatch(/Eixo de ensino completo/i);
    expect(t("toast.spineComplete", "pt-BR")).not.toMatch(/eixo concluída/i);
  });
});
