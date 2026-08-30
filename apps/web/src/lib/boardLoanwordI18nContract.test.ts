import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.lockedFixBoard",
  "status.nextMissionKept",
  "status.pathLockedLab",
  "coach.andBuild",
  "cmos.placeElaborated",
  "status.labBoardColon",
] as const;

describe("Living Device loanword pt-BR framing", () => {
  it("uses Dispositivo Vivo instead of bare Living Device on stranger status/coach keys", () => {
    for (const key of KEYS) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).not.toMatch(/\bboard\b/);
      expect(t(key, "en").toLowerCase(), key).toMatch(
        /Living Device|lab|structure|and|cmos|mission|path/,
      );
    }
    expect(t("status.lockedFixBoard", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("coach.andBuild", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
