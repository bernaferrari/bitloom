import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t, type MessageKey } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"

const KEYS = [
  "coach.gate2Transfer",
  "rail.gate2Tip",
  "rail.freePlayGate2",
  "home.gate2AfterCert",
  "mission.gate2PathTip",
  "living.gate2Elective",
] as const satisfies readonly MessageKey[];

describe("Gate-2 coach/rail tips + crash FAQ + free-play wiring", () => {
  it("EN/pt-BR tips name MIT transfer; free-play UI shows gate2 after spine; crash FAQ grafts", () => {
    for (const k of KEYS) {
      const en = t(k, "en");
      const pt = t(k, "pt-BR");
      expect(en, k).toMatch(/^Law:/);
      expect(pt, k).toMatch(/^Lei:/);
      expect(en, k).toMatch(/Living Device/);
      expect(pt, k).toMatch(/Dispositivo Vivo/);
      expect(en, k).toMatch(/Gate-2|MESI|scoreboard|AMAT|ROB|3C|fence|ratioed/i);
      expect(pt, k).toMatch(/Gate-2|MESI|scoreboard|AMAT|ROB|3C|fence|ratioed/i);
    }

    const crash = supportFaqItems("en").find((x) => x.id === "crash")!.a;
    expect(crash).toMatch(/Gate-2|MESI|3C|ROB/i);
    expect(supportFaqItems("pt-BR").find((x) => x.id === "crash")!.a).toMatch(/Gate-2|MESI|3C|ROB/i);

    const mh = readFileSync(join(__dirname, "../editor/MissionRailHost.tsx"), "utf8");
    expect(mh).toMatch(/data-free-play-gate2-tip/);
    expect(mh).toMatch(/rail\.gate2Tip/);
    expect(mh).toMatch(/rail\.freePlayGate2/);
    expect(mh).toMatch(/teachingSpineComplete/);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/data-free-play-gate2-tip/);
    expect(app).toMatch(/rail\.gate2Tip/);
    expect(app).toMatch(/completedMissions\(\)/);
  });
});
