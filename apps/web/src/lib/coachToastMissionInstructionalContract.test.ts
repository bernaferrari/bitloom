import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachToastCopy } from "./coachToastCopy";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("coach toast instructional copy uses Mission not bare Quest", () => {
  it("EN freeplay/transfer/predict tips prefer Mission rail", () => {
    const samples = [
      "Build machines freely, open electives, or re-run any lab. Mission rail is optional now.",
      "No live board — write the transfer answer in Mission (teaching notes available).",
      "Mission rail holds your brief — predict Y before you test.",
      "Sim frozen — multi-domain static review in Mission.",
    ];
    for (const s of samples) {
      expect(s).not.toMatch(/\bopen Quest\b|in Quest|Quest is optional|Quest holds/i);
      const pt = coachToastCopy(s, "pt-BR");
      expect(pt, s).toMatch(/Missão|Dispositivo Vivo|trilho|eletivas|preveja|transferência|EXPLICAR|opcional|esqueleto|estática/i);
      expect(pt, s).not.toMatch(/\bQuest\b/);
    }
    // product CTA chrome may still say Open Quest
    expect(coachToastCopy("Open Mission · static answer", "pt-BR")).toMatch(/Missão/i);
  });

  it("app emitters use Mission instructional strings", () => {
    const app = readFileSync(join(root, "apps/web/src/editor/CircuitStudioApp.tsx"), "utf8");
    const rail = readFileSync(join(root, "apps/web/src/editor/MissionRailHost.tsx"), "utf8");
    const hay = app + "\n" + rail;
    expect(hay).toMatch(/Mission rail is optional now/);
    expect(hay).toMatch(/transfer answer in Mission/);
    expect(hay).toMatch(/Mission rail holds your brief/);
    expect(hay).toMatch(/static review in Mission/);
    expect(hay).not.toMatch(/Quest is optional now/);
    expect(hay).not.toMatch(/transfer answer in Quest/);
    expect(hay).not.toMatch(/Quest holds your mission/);
  });

  it("stranger panel Demand Dial is optional not FOMO", () => {
    const panel = readFileSync(join(root, "apps/desktop/steam/STRANGER_PANEL.md"), "utf8");
    expect(panel).toMatch(/optional Demand Dial/i);
    expect(panel).toMatch(/not FOMO/i);
  });
});
