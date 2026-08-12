import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("home exam + delayed tips name Living Device retrieval honesty", () => {
  it("closed-book exam and spaced check point at Living Device offline/mastery", () => {
    expect(t("home.examTip", "en")).toMatch(/Living Device/i);
    expect(t("home.examTip", "en").toLowerCase()).toMatch(/offline|retrieval|closed-book|fail is a map/);
    expect(t("home.delayedTip", "en")).toMatch(/Living Device/i);
    expect(t("home.delayedTip", "en").toLowerCase()).toMatch(/spaced|timer|night|mastery/);
    expect(t("home.examTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("home.delayedTip", "pt-BR")).toMatch(/Dispositivo Vivo/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../");
    // Home surfaces may live in pages or editor chrome

  });
});
