import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("palette families name Living Device", () => {
  it("search, recents, and family headers are not bare stubs", () => {
    expect(t("palette.search", "en")).toMatch(/Living Device/i);
    expect(t("palette.recents", "en")).toMatch(/Living Device/i);
    expect(t("palette.basics", "en")).toMatch(/Living Device/i);
    expect(t("palette.gates", "en")).toMatch(/Living Device/i);
    expect(t("palette.io", "en")).toMatch(/Living Device/i);
    expect(t("palette.wiring", "en")).toMatch(/Living Device/i);
    expect(t("palette.sequential", "en")).toMatch(/Living Device/i);
    expect(t("palette.memory", "en")).toMatch(/Living Device/i);
    expect(t("palette.plexers", "en")).toMatch(/Living Device/i);
    expect(t("palette.debug", "en")).toMatch(/Living Device/i);
    expect(t("palette.hdl", "en")).toMatch(/Living Device/i);
    expect(t("palette.other", "en")).toMatch(/Living Device/i);
    expect(t("palette.fullCatalog", "en")).toMatch(/Living Device/i);
    expect(t("palette.gates", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("palette.io", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("palette.sequential", "pt-BR")).toMatch(/Dispositivo Vivo/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../editor/CircuitStudioApp.tsx");
    const app = readFileSync(root, "utf8");
    expect(app).toMatch(/palette\.search|palette\.gates|palette\.io/);
  });
});
