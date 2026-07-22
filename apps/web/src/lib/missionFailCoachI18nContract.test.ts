import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { missionCheckMessageCopy } from "./missionCheckCopy";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");

describe("mission fail coach i18n", () => {
  it("localizes structure fail coach + static badge", () => {
    expect(panel).toMatch(/missionCheckMessageCopy\(/);
    expect(panel).toMatch(/coachFirstFail\([\s\S]{0,80}?localeId\(\)/);
    expect(panel).toMatch(/missionCheckMessageCopy\(\s*\(c as MissionCheck\)\.message,\s*localeId\(\)/);
    expect(panel).toMatch(/t\("mission\.staticBadge"/);
    expect(panel).not.toMatch(/>static</);
    expect(t("mission.staticBadge", "pt-BR")).toMatch(/estático|estatico/i);
    expect(
      missionCheckMessageCopy(
        "Place a NOT between A and LED Y (first light is yours to build)",
        "pt-BR",
      ),
    ).toMatch(/NOT|inversor|Coloque/i);
  });
});
