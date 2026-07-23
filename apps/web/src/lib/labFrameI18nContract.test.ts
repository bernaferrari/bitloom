import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("lab frame chrome i18n", () => {
  it("uses calm lab-frame label instead of bare Scaffold jargon", () => {
    expect(app).toMatch(/status\.scaffoldLabel/);
    expect(app).toMatch(/status\.scaffoldPaused/);
    expect(t("status.scaffoldLabel", "en")).toMatch(/Lab frame/i);
    expect(t("status.scaffoldLabel", "pt-BR")).toMatch(/^Esqueleto$/i);
    expect(t("status.scaffoldPaused", "en")).toMatch(/Lab frame/i);
    expect(t("status.scaffoldPaused", "pt-BR")).toMatch(/Esqueleto/i);
  });
});
