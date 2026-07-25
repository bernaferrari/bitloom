import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ACHIEVEMENTS, achievementsForMission } from "./achievements";
import { achievementCopy } from "./achievementCopy";

const root = join(__dirname, "../../../..");

describe("Mealy/Moore elective unlocks output-timing achievement", () => {
  it("maps sf.mealy-moore to mealy_timing with Steam pack parity", () => {
    expect(achievementsForMission("sf.mealy-moore")).toEqual(
      expect.arrayContaining(["mealy_timing", "fsm_pulse"]),
    );
    const row = ACHIEVEMENTS.find((a) => a.id === "mealy_timing")!;
    expect(row.blurb).toMatch(/Living Device|Mealy|Moore/i);
    const pt = achievementCopy("mealy_timing", "pt-BR", row);
    expect(pt.title).toMatch(/Timing|saída/i);
    expect(pt.blurb).toMatch(/Dispositivo Vivo|Mealy|Moore/i);
    const map = JSON.parse(
      readFileSync(join(root, "apps/desktop/steam/achievements.map.json"), "utf8"),
    );
    expect(map.achievements.map((a: { local_id: string }) => a.local_id)).toContain("mealy_timing");
    const bridge = readFileSync(join(__dirname, "steamBridge.ts"), "utf8");
    expect(bridge).toMatch(/ACH_MEALY_TIMING/);
    const csv = readFileSync(
      join(root, "apps/desktop/steam/achievements.steamworks_import.csv"),
      "utf8",
    );
    expect(csv).toMatch(/ACH_MEALY_TIMING/);
    expect(csv).not.toMatch(/ACH_MEALY_TIMING,mealy_timing,[^\n]*Clear the /);
  });
});
