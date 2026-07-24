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

    const rail = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "../editor/MissionRailHost.tsx"),
      "utf8",
    );
    expect(rail).toMatch(/Living Device/);
    expect(rail).toMatch(/Sandbox is open on Living Device|free build/);
    const sandbox = [...rail.matchAll(/coachToastCopy\("([^"]*Sandbox[^"]*)"/g)].map((m) => m[1])[0];
    if (sandbox) {
      expect(coachToastCopy(sandbox, "pt-BR")).toMatch(/Dispositivo Vivo/i);
    }
  });
});
