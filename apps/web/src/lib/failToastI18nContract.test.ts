
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("fail toast + home CTAs i18n", () => {
  it("collapse toast and home cert CTAs use t()", () => {
    expect(app).toMatch(/t\("fail\.predictFirst", localeId\(\)\)/);
    expect(app).toMatch(/t\("fail\.bridgeCollapses", localeId\(\)\)/);
    expect(app).toMatch(/t\("fail\.openQuestLock", localeId\(\)\)/);
    expect(app).toMatch(/data-bridge-collapse/);
    expect(home).toMatch(/t\("home\.startCert"/);
    expect(t("fail.predictFirst", "pt-BR")).toMatch(/Preveja/);
  });
});
