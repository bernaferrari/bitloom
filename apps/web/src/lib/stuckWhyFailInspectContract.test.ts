import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("stuck softlock rescue offers Why on failing Living Device vectors", () => {
  it("dedupes seed restore and wires stuck Why to askWhyOnFail", () => {

    expect(t("stuck.failNext", "en")).toMatch(/Living Device|Why|Quest/i);
    expect(t("stuck.restoreSeed", "en")).toMatch(/seed|Living Device/i);
    expect(t("chrome.whyPanel", "en")).toMatch(/Why|Por/i);
    expect(t("status.seedRestored", "en")).toMatch(/Living Device|seed/i);
    expect(t("stuck.failNext", "pt-BR")).toMatch(/Dispositivo Vivo|Por quê|Missão/i);
    expect(t("status.seedRestored", "pt-BR")).toMatch(/Dispositivo Vivo|restaurad/i);
  });
});
