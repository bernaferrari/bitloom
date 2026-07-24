import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const page = readFileSync(join(here, "../pages/ProjectPage.tsx"), "utf8");

const KEYS = [
  "project.notFound",
  "project.noActiveCircuit",
  "project.retry",
  "project.backHome",
  "project.studioFailed",
  "project.emptyCircuitBody",
  "project.missingLocalBody",
  "project.crashTip",
] as const;

describe("project error chrome anchors Living Device (Steam stranger rescue)", () => {
  it("not-found / empty / retry CTAs name the board EN+pt-BR", () => {
    expect(page).toMatch(/project\.notFound|project\.noActiveCircuit/);
    expect(page).toContain('t("project.retry"');
    expect(page).not.toMatch(/>\s*Retry\s*</);
    for (const key of KEYS) {
      expect(t(key, "en"), key).toMatch(/Living Device/i);
      expect(t(key, "pt-BR"), key).toMatch(/Dispositivo Vivo/i);
    }
    expect(t("project.retry", "pt-BR")).toMatch(/Tentar de novo/i);
    expect(t("project.notFound", "pt-BR")).toMatch(/Projeto|não encontrado/i);
    expect(t("project.emptyCircuitBody", "en")).toMatch(/circuit/i);
    expect(t("project.missingLocalBody", "pt-BR")).toMatch(/local|backup/i);
  });
});
