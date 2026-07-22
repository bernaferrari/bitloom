
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { blueprintCopy, blueprintCopyCoverageIds } from "./blueprintCopy";
import { achievementCopy, achievementCopyCoverageIds } from "./achievementCopy";
import { ACHIEVEMENTS } from "./achievements";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("blueprint desk prompt + achievements i18n", () => {
  it("surfaces localized blueprint prompt on the desk", () => {
    expect(mp).toMatch(/data-blueprint-prompt/);
    expect(mp).toMatch(/blueprintCopy\(/);
    expect(mp).toMatch(/mission\.blueprintDesk/);
    expect(mp).not.toMatch(/>\s*Blueprint desk\s*</);
    const withBp = SIGNAL_FOUNDRY.filter((c) => c.blueprint?.prompt);
    const covered = new Set(blueprintCopyCoverageIds());
    const missing = withBp.map((c) => c.id).filter((id) => !covered.has(id));
    expect(missing, `missing blueprint PT: ${missing.join(",")}`).toEqual([]);
    const v = blueprintCopy("sf.voltage", "pt-BR", { prompt: "EN" });
    expect(v.prompt).toMatch(/VOL|VOH|válido/i);
    expect(t("mission.blueprintDesk", "pt-BR")).toMatch(/Blueprint|Mesa/);
  });

  it("achievements localize titles for toast/list", () => {
    expect(achievementCopyCoverageIds().length).toBe(ACHIEVEMENTS.length);
    expect(achievementCopy("first_light", "pt-BR", { title: "First light", blurb: "x" }).title).toMatch(/Primeira luz/);
    expect(app).toMatch(/achievementCopy\(/);
  });
});
