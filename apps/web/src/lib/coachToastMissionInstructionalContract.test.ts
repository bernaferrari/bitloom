import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";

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
      expect(pt, s).toMatch(
        /Missão|Dispositivo Vivo|trilho|eletivas|preveja|transferência|EXPLICAR|opcional|esqueleto|estática/i,
      );
      expect(pt, s).not.toMatch(/\bQuest\b/);
    }
    expect(coachToastCopy("Open Mission · static answer", "pt-BR")).toMatch(/Missão/i);
  });
});
