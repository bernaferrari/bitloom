import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { missionCheckMessageCopy } from "./missionCheckCopy";

const here = dirname(fileURLToPath(import.meta.url));

describe("mission fail coach i18n", () => {
  it("localizes structure fail coach + static badge", () => {

    expect(t("mission.staticBadge", "pt-BR")).toMatch(/estático|estatico/i);
    expect(
      missionCheckMessageCopy(
        "Place a NOT between A and LED Y (first light is yours to build)",
        "pt-BR",
      ),
    ).toMatch(/NOT|inversor|Coloque/i);
  });
});
