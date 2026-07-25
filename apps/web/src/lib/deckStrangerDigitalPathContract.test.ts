import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { supportFaqItems, gate2TransferCatalog } from "./supportFaq"
import { CURRICULUM_STAGES } from "./curriculumStages";
import { missionTrackOf } from "./missionTrack";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";
import { timedGate2PathExam } from "./quiz2Bank";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";

/**
 * Deck stranger digital spine: code-level evidence for checklist rows that are
 * not Steam AppID / human soak. Human playtest still required for 90%+ claims.
 */
describe("Deck stranger digital path aggregate (code-level)", () => {
  it("stage toast, RV honesty, tracks, blueprint, fail coach, support, Gate-2 path live", () => {
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    const home = readFileSync(join(__dirname, "../pages/HomePage.tsx"), "utf8");
    const mp = readFileSync(join(__dirname, "../editor/MissionPanel.tsx"), "utf8");
    const seeds = readFileSync(join(__dirname, "../editor/starterSeeds.ts"), "utf8");

    // stage unlock titles
    expect(app).toMatch(/toast\.stageOpens/);
    expect(app).toMatch(/unlockedTitles/);
    expect(t("toast.stageOpens", "en")).toMatch(/opens \{list\} on Living Device/);

    // RV assemble honesty
    const rv = SIGNAL_FOUNDRY.find((c) => c.id === "sf.rv32i-build")!;
    expect(`${rv.goal ?? ""} ${rv.desire ?? ""}`).toMatch(/spine|scaffold|Core lab|Sum 1\.\.3/i);
    expect(`${rv.goal ?? ""}`.toLowerCase()).not.toMatch(/you designed a core/);
    const st = CURRICULUM_STAGES.find((s) => s.id === "rv32i_build")!;
    expect(st.labPath.indexOf("sf.rv-explain")).toBeGreaterThan(st.labPath.indexOf("sf.rv32i-build"));
    expect(st.labPath.indexOf("sf.rv32i-sum")).toBeGreaterThan(st.labPath.indexOf("sf.rv-explain"));
    expect(missionTrackOf(rv)).toBe("build");
    expect(missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint" })).toBe("explain");
    expect(missionTrackOf({ id: "sf.rv32i-sum", kind: "commission", title: "Core lab Sum" })).toBe(
      "run",
    );

    // track badge + explain blueprint
    expect(mp).toMatch(/data-mission-track/);
    expect(mp).toMatch(/data-blueprint-desk/);
    expect(app).toMatch(/missionTrackOf\(m\) === "explain"|setBlueprintMode\([\s\S]*explain/);
    for (const k of ["track.build", "track.run", "track.explain"] as const) {
      expect(t(k, "en")).toMatch(/^Law:/);
      expect(t(k, "pt-BR")).toMatch(/MONTAR|RODAR|EXPLICAR/);
    }

    // fail toast coach + vectors
    expect(app).toMatch(/data-fail-coach/);
    expect(app).toMatch(/data-fail-vectors/);
    expect(t("coach.failVectorTip", "en")).toMatch(/^Law:/);

    // seeds present without throw new Error
    for (const k of ["alu-or", "counter4", "alu-w4", "rv32i-build"] as const) {
      expect(seeds).toMatch(new RegExp(`kind === "${k}"`));
      const idx = seeds.indexOf(`kind === "${k}"`);
      expect(seeds.slice(idx, idx + 900)).not.toMatch(/throw new Error\(/);
    }

    // factory optional / softlock self-rescue FAQ
    expect(t("living.demandRaise", "en")).toMatch(/optional|not a fail/i);
    const soft = supportFaqItems("en").find((x) => x.id === "softlock")!.a;
    expect(soft).toMatch(/Living Device|Predict → Test|Transfer complete/i);
    const factory = supportFaqItems("en").find((x) => x.id === "factory")!.a;
    expect(factory).toMatch(/optional|lamps still decide/i);

    // Home support above reset + Suporte
    expect(home.indexOf("data-home-support")).toBeGreaterThan(0);
    expect(home.indexOf("data-home-support")).toBeLessThan(home.indexOf("data-reset-progress-btn"));
    expect(t("home.support", "pt-BR")).toMatch(/^Suporte\b/);
    expect(app).toMatch(/<details[\s\S]{0,160}data-settings-support/);

    // Live Gate-2 path exam bias
    let g2 = 0;
    for (let s = 1; s <= 12; s++) {
      g2 += timedGate2PathExam(20, s).filter((x) => x.id.startsWith("hold.path.gate2.")).length;
    }
    expect(g2).toBeGreaterThan(40);

    // new thin-domain depth item
    // Pool grew — pin bank presence and sample many seeds/sizes for blocking_vs_nba.
    expect(readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8")).toMatch(/bankId:\s*"path\.blocking_vs_nba"/);
    const sample = (() => {
      const seeds = [
        5, 11, 17, 23, 29, 37, 41, 53, 67, 83, 97, 113, 131, 149, 173, 199, 233, 271, 307, 353,
        401, 503, 701, 1009, 1500, 2003, 3001, 4001, 5003, 7001, 9001, 12007, 15013, 20011,
      ];
      for (const seed of seeds) {
        const hit = generatePathQuiz(seed, 240).find((i) => i.bankId === "path.blocking_vs_nba");
        if (hit) return hit;
      }
      for (let i = 0; i < 800; i++) {
        const hit = generatePathQuiz(i * 7 + 3, 48).find((i) => i.bankId === "path.blocking_vs_nba");
        if (hit) return hit;
      }
      return undefined;
    })();
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "blocking vs nonblocking races in sim can X while synthesis stays clean",
      ).ok,
    ).toBe(true);

    // human soak still not claimed here
    const bar = readFileSync(join(__dirname, "../../docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
    expect(bar).toMatch(/Stranger \+ Deck 2h playtests[\s\S]*Not met|human-only/i);
    expect(bar).toMatch(/appid:\s*0|AppID live[\s\S]*Not met/i);
  });
});
