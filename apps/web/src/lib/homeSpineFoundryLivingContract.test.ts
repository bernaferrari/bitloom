import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

describe("home cert spine + board foundry + clear-next name Living Device", () => {
  it("home teasers and clear-next status are not bare stubs", () => {
    expect(t("home.boardFoundryTeaserTitle", "en")).toMatch(/Living Device/i);
    expect(t("home.boardFoundryTeaserLock", "en")).toMatch(/Living Device/i);
    expect(t("home.certSpineBlurb", "en")).toMatch(/Living Device/i);
    expect(t("home.boardFoundryTeaserTitle", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("home.certSpineBlurb", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("status.clearNextLab", "en")).toMatch(/Living Device/i);
    expect(t("status.clearNextLab", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("rail.stillRequired", "en")).toMatch(/Living Device/i);
    expect(t("stage.requiredTip", "en")).toMatch(/Living Device/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../");
    const app = readFileSync(join(root, "editor/CircuitStudioApp.tsx"), "utf8");
    const home = readFileSync(join(root, "pages/HomePage.tsx"), "utf8");
    expect(app).toMatch(/status\.clearNextLab/);
    expect(app).toMatch(/setClearNextLabId\(nxt\)/);
    expect(home).toMatch(/home\.boardFoundryTeaserTitle/);
    expect(home).toMatch(/home\.certSpineBlurb/);
    expect(home).toMatch(/data-home-still-required/);
  });
});
