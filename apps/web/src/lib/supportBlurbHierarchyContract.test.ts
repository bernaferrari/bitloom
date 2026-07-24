import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("Support FAQ blurbs advertise hierarchy topic", () => {
  it("home/settings blurbs name hierarchy + Living Device; FAQ covers hierarchy id", () => {
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(t("home.supportBlurb", "en")).toMatch(/Living Device|hierarchy|Make Chip|softlock/i);
    expect(t("home.supportBlurb", "en")).toMatch(/hierarchy/i);
    expect(t("settings.supportBlurb", "en")).toMatch(/hierarchy|Living Device|Make Chip/i);
    expect(t("home.supportBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|hierarquia|Make Chip|softlock|trava/i);
    expect(t("settings.supportBlurb", "pt-BR")).toMatch(/hierarquia|Dispositivo Vivo|Make Chip/i);
    const panel = readFileSync(join(root, "apps/desktop/steam/STRANGER_PANEL.md"), "utf8");
    expect(panel).toMatch(/hierarchy\/Make Chip|hierarchy/i);
  });
});
