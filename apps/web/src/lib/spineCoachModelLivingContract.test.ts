import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("shared spine + coach model chrome name Living Device", () => {
  it("home spine and model-answer dock point at Living Device organism", () => {
    expect(t("home.sharedSpine", "en")).toMatch(/Living Device/i);
    expect(t("home.sharedSpine", "en").toLowerCase()).toMatch(/boolean spine|cmos|organism|certif/);
    expect(t("home.sharedSpine", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("coach.modelAnswer", "en")).toMatch(/Living Device/i);
    expect(t("coach.revealModel", "en")).toMatch(/Living Device/i);
    expect(t("coach.hideModel", "en")).toMatch(/Living Device/i);
    expect(t("settings.supportOpen", "en")).toMatch(/Living Device/i);
    expect(t("coach.capturedQ", "en")).toMatch(/Living Device/i);
    expect(t("coach.rfHold", "en")).toMatch(/Living Device/i);
    expect(t("coach.modelAnswer", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("settings.supportOpen", "pt-BR")).toMatch(/Dispositivo Vivo/i);

    const root = join(dirname(fileURLToPath(import.meta.url)), "../");
    const home = readFileSync(join(root, "pages/HomePage.tsx"), "utf8");
    const dock = readFileSync(join(root, "editor/LabCoachDock.tsx"), "utf8");
    const app = readFileSync(join(root, "editor/CircuitStudioApp.tsx"), "utf8");
    expect(home).toMatch(/home\.sharedSpine/);
    expect(dock).toMatch(/coach\.modelAnswer|coach\.revealModel/);
    expect(app).toMatch(/settings\.supportOpen/);
  });
});
