import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("home chrome names Living Device", () => {
  it("support/recent/spine/lab continue are not bare stubs", () => {
    expect(home).toMatch(/home\.support|home\.recent|home\.teachingSpine/);
    expect(t("home.support", "en")).toMatch(/Living Device/i);
    expect(t("home.support", "en")).not.toBe("Support");
    expect(t("home.recent", "en")).toMatch(/Living Device/i);
    expect(t("home.welcomeAria", "en")).toMatch(/Living Device/i);
    expect(t("home.untitledProject", "en")).toMatch(/Living Device/i);
    expect(t("home.campaign", "en")).toMatch(/Living Device/i);
    expect(t("home.recovery", "en")).toMatch(/Living Device/i);
    expect(t("home.labContinue", "en")).toMatch(/Living Device/i);
    expect(t("home.tryAgain", "en")).toMatch(/Living Device/i);
    expect(t("home.refresh", "en")).toMatch(/Living Device/i);
    expect(t("home.supportOpen", "en")).toMatch(/Living Device/i);
    expect(t("home.teachingSpine", "en")).toMatch(/Living Device/i);
    expect(t("home.spineLabel", "en")).toMatch(/Living Device/i);
    expect(t("home.pathLabName", "en")).toMatch(/Living Device/i);
    expect(t("home.studioTime", "en")).toMatch(/Living Device/i);
    expect(t("home.support", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("home.recent", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("home.teachingSpine", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("home.labContinue", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
