import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../App.tsx"), "utf8");
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("command palette + mission scaffold name Living Device", () => {
  it("cmd labels and living/blueprint scaffolds are not bare stubs", () => {
    expect(app).toMatch(/cmd\.toolMove|cmd\.runSim/);
    expect(panel).toMatch(/mission\.scaffoldLiving/);
    expect(t("cmd.toolMove", "en")).toMatch(/Living Device/i);
    expect(t("cmd.toolPlace", "en")).toMatch(/Living Device/i);
    expect(t("cmd.toolWire", "en")).toMatch(/Living Device/i);
    expect(t("cmd.runSim", "en")).toMatch(/Living Device/i);
    expect(t("cmd.debug", "en")).toMatch(/Living Device/i);
    expect(t("cmd.share", "en")).toMatch(/Living Device/i);
    expect(t("cmd.home", "en")).toMatch(/Living Device/i);
    expect(t("cmd.new", "en")).toMatch(/Living Device/i);
    expect(t("cmd.paletteAria", "en")).toMatch(/Living Device/i);
    expect(t("cmd.placeholder", "en")).toMatch(/Living Device/i);
    expect(t("cmd.noResults", "en")).toMatch(/Living Device/i);
    expect(t("mission.scaffoldLiving", "en")).toMatch(/Living Device/i);
    expect(t("mission.scaffoldLiving", "en")).not.toBe("living");
    expect(t("mission.scaffoldBlueprint", "en")).toMatch(/Blueprint|Living Device/i);
    expect(t("mission.capsules", "en")).toMatch(/Living Device/i);
    expect(t("cmd.toolWire", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("mission.scaffoldLiving", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("cmd.runSim", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
