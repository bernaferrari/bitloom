import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const analytics = readFileSync(join(here, "../pages/AnalyticsPage.tsx"), "utf8");
const project = readFileSync(join(here, "../pages/ProjectPage.tsx"), "utf8");

describe("crash surfaces point at Support FAQ", () => {
  it("analytics + project crash tips mention Support/Home rescue", () => {
    expect(analytics).toMatch(/analytics\.crashLogTip|analytics\.tip/);
    expect(project).toMatch(/project\.crashTip/);
    for (const key of ["analytics.tip", "analytics.crashLogTip", "project.crashTip"] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en).toMatch(/Support FAQ|Home|Settings/i);
      expect(pt).toMatch(/Suporte|Início|Ajustes/i);
      expect(pt).not.toBe(en);
    }
  });
});
