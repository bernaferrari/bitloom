import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { supportFaqCoverageIds, supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("in-app support FAQ", () => {
  it("covers top Steam review-killer topics in studio settings + home", () => {
    const ids = supportFaqCoverageIds();
    expect(ids).toEqual(
      expect.arrayContaining([
        "softlock",
        "testStructure",
        "progress",
        "crash",
        "exam",
        "deck",
        "mit",
        "emptyEndgame",
        "pathChoice",
        "language",
        "achievements",
      ]),
    );
    const en = supportFaqItems("en");
    const pt = supportFaqItems("pt-BR");
    expect(pt.map((x) => x.id)).toEqual(en.map((x) => x.id));
    for (let i = 0; i < en.length; i++) {
      expect(pt[i]!.q).not.toBe(en[i]!.q);
      expect(pt[i]!.a.length).toBeGreaterThan(20);
    }
    expect(en.find((x) => x.id === "mit")!.a).toMatch(/Not MIT/i);
    expect(pt.find((x) => x.id === "mit")!.a).toMatch(/Não/i);

    expect(app).toMatch(/data-settings-support/);
    expect(app).toMatch(/supportFaqItems\(localeId\(\)\)/);
    expect(app).toMatch(/t\("settings\.support"/);

    expect(home).toMatch(/data-home-support/);
    expect(home).toMatch(/supportFaqItems\(localeId\(\)\)/);
    expect(home).toMatch(/t\("home\.support"/);
    expect(t("home.support", "pt-BR")).toMatch(/Suporte/i);
    expect(t("settings.support", "pt-BR")).toMatch(/Suporte/i);
  });
});
