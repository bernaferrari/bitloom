import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { blueprintCopy } from "./blueprintCopy";
import { seedForMissionId } from "./missionSeed";
import { livingLabsForWeakDomains } from "./domainLivingLabs";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

const SPECIALTY = [
  "sf.tri-state",
  "sf.open-drain",
  "sf.static-hazard",
  "sf.static-0-hazard",
  "sf.dynamic-hazard",
  "sf.mealy-moore",
  "sf.noise-fanout",
  "sf.branch-predict",
] as const;

describe("specialty elective MIT depth", () => {
  it("EN+PT stuck tips, deep blueprint prompts, seed aliases, multi-lab handoff", () => {
    for (const id of SPECIALTY) {
      const cap = SIGNAL_FOUNDRY.find((c) => c.id === id);
      expect(cap, id).toBeTruthy();
      const en = notTipForMission(id, "en");
      const pt = notTipForMission(id, "pt-BR");
      expect(en, id).toBeTruthy();
      expect(pt, id).toBeTruthy();
      expect(en!.blurb + en!.goal, id).toMatch(/Living Device/);
      expect(pt!.blurb + pt!.goal + pt!.truth, id).toMatch(/Dispositivo Vivo/);
      expect(pt!.title, id).not.toMatch(/^sf\./);

      const enPrompt = cap?.blueprint?.prompt ?? cap?.goal ?? "";
      expect(enPrompt.length, `${id} enPrompt ${enPrompt}`).toBeGreaterThanOrEqual(20);
      expect(enPrompt, id).toMatch(
        /Living Device|four-state|hazard|Mealy|Moore|predict|pull-up|noise margin|tri-state|open-drain|fanout|CPI|wired|NMH|NML|Law:/i,
      );

      const ptBp = blueprintCopy(id, "pt-BR", { prompt: enPrompt, hint: "x" });
      expect(ptBp.prompt, id).toMatch(/Dispositivo Vivo/);

      const seed = seedForMissionId(id);
      expect(seed, id).toBeTruthy();
    }

    const bool = livingLabsForWeakDomains(["boolean_algebra"], 5).map((l) => l.missionId);
    expect(bool[0], bool.join(",")).toBe("sf.or-cover");
    expect(
      bool.some((id) => id.includes("hazard")),
      bool.join(","),
    ).toBe(true);

    const abs = livingLabsForWeakDomains(["digital_abstraction"], 4).map((l) => l.missionId);
    expect(
      abs.some((id) => /tri-state|open-drain|noise-fanout|voltage/.test(id)),
      abs.join(","),
    ).toBe(true);

    const fsm = livingLabsForWeakDomains(["fsm"], 3).map((l) => l.missionId);
    expect(
      fsm.some((id) => id.includes("mealy") || id.includes("fsm")),
      fsm.join(","),
    ).toBe(true);

    const micro = livingLabsForWeakDomains(["microarchitecture"], 5).map((l) => l.missionId);
    expect(
      micro.some((id) => id.includes("branch-predict") || id.includes("branch-pc")),
      micro.join(","),
    ).toBe(true);

    const seq = livingLabsForWeakDomains(["sequential_timing"], 5).map((l) => l.missionId);
    expect(
      seq.some((id) => /meta-sync|setup|two-ff|edge-rise|reg-hold/.test(id)),
      seq.join(","),
    ).toBe(true);
  });
});
