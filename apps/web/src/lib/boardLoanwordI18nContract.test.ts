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

describe("board loanword pt-BR framing", () => {
  it("uses placa instead of bare board on stranger status/coach keys", () => {
    for (const key of KEYS) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).not.toMatch(/\bboard\b/);
      expect(t(key, "en").toLowerCase(), key).toMatch(/board|lab|structure|and|cmos|mission|path/);
    }
    expect(t("status.lockedFixBoard", "pt-BR")).toMatch(/placa/i);
    expect(t("coach.andBuild", "pt-BR")).toMatch(/placa/i);
  });
});
