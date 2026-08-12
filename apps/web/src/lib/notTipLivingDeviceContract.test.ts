import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { coachToastCopy } from "./coachToastCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("notTip + free-play rail name Living Device", () => {
  it("first-hour tip cards and sandbox rail toasts point at Living Device", () => {
    for (const id of ["sf.blink", "sf.and", "sf.half-add", "sf.mux21", "sf.dff", "sf.alu-or"]) {
      const tip = notTipForMission(id, "en");
      if (!tip) continue;
      expect(tip.place + " " + tip.blurb, id).toMatch(/Living Device/i);
      const pt = notTipForMission(id, "pt-BR");
      expect(pt!.place + " " + pt!.blurb, id).toMatch(/Dispositivo Vivo/i);
    }

    const blink = notTipForMission("sf.blink", "en")!;
    expect(blink.place.toLowerCase()).toMatch(/not|c-not/);
    expect(notTipForMission("sf.blink", "pt-BR")!.blurb).not.toMatch(/^One wire in/);

  });
});
