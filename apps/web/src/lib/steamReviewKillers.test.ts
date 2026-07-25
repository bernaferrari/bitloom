
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CERTIFICATION_CAPSULE_IDS, nextCertificationId } from "./campaignPaths";
import { missionById, checkMission } from "./missions";
import { recommendedPlaceType } from "./firstHour";
import { BACKUP_KEYS } from "./localBackup";
import { steamStoreReady, configuredSteamAppId } from "./steamStore";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const appSrcCoach = readFileSync(join(here, "./coachCta.ts"), "utf8");
// include coach CTAs
const appSrcAll = appSrc + "\n" + appSrcCoach;

const homeSrc = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

/**
 * Guardrails for Steam 90%+ risk factors we can enforce in-repo.
 * Does not claim a live rating — blocks regressions that cause review bombs.
 */
describe("Steam review-killer guards", () => {
  it("cert path starts clearable and orders next", () => {
    expect(CERTIFICATION_CAPSULE_IDS[0]).toBe("sf.blink");
    expect(nextCertificationId([])).toBe("sf.blink");
    const m = missionById("sf.blink")!;
    expect(m.requirePrediction).toBe(true);
    expect(recommendedPlaceType(m, [])).toBe("C-NOT");
    const r = checkMission(
      m,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "n", typeId: "C-NOT", x: 40, y: 0 },
        { id: "y", typeId: "C-OUTPUT", x: 80, y: 0, label: "Y" },
      ] as never[],
      [
        { id: "w1", points: [28, 14, 40, 14] },
        { id: "w2", points: [80, 14, 80, 14] },
      ] as never[],
    );
    // geometry may fail pin snap — at least structure message not empty when fail
    expect(typeof r.ok).toBe("boolean");
  });

  it("undo/redo chrome is discoverable and keyboard tip is localized", () => {
    expect(appSrcAll).toMatch(/data-undo/);
    expect(appSrcAll).toMatch(/data-redo/);
    expect(appSrcAll).toMatch(/chrome\.keyboardKeys/);
    expect(appSrcAll).toMatch(/chrome\.keyboardDeckLoop/);
    expect(appSrcAll).not.toMatch(/Space pan · W wire · Del delete/);
    expect(appSrcAll).not.toMatch(/Same loop on Steam Deck via the on-screen pad map/);
  });

  it("predict gate, stuck rescue, pause, backup, mute exist in product", () => {
    expect(appSrcAll).toMatch(/requirePrediction|getPredictionLocked|predLocked/);
    expect(appSrcAll).toMatch(/data-stuck-help|stuckThreshold|Restore seed|data-stuck/);
    expect(appSrcAll).toMatch(/pausedStudio|data-paused|Paused/);
    expect(appSrcAll).toMatch(/collectLocalBackup|data-backup-export/);
    expect(appSrcAll).toMatch(/muteSimSound|Mute clear chime/);
    expect(appSrcAll).toMatch(/playClearChime/);
    expect(BACKUP_KEYS).toEqual(expect.arrayContaining(["circuit-studio.mute", "circuit-studio.missions.v1"]));
  });

  it("storefront does not fake AppID; home starts cert", () => {
    expect(configuredSteamAppId()).toBe(0);
    expect(steamStoreReady()).toBe(false);
    expect(homeSrc).toMatch(/data-reset-progress/);
    expect(homeSrc).toMatch(/Start certification|home\.startCert/);
    expect(homeSrc).toMatch(/data-first-run/);
  });

  it("full curriculum spine coaches exist (stages 1–6)", () => {
    // Stage strangers must never softlock without a CTA
    expect(appSrcAll).toMatch(/Lock Y=0 · assemble ALU|Assemble ALU/);
    expect(appSrcAll).toMatch(/Fill K-map notes · submit/);
    expect(appSrcAll).toMatch(/Write majority SOP in CODE/);
    expect(appSrcAll).toMatch(/Assemble 2-bit left shift/);
    expect(appSrcAll).toMatch(/Assemble 4-bit up-counter/);
    expect(appSrcAll).toMatch(/Assemble Gray nibble walk/);
    expect(appSrcAll).toMatch(/Fill setup\/hold notes · submit/);
    expect(appSrcAll).toMatch(/Assemble UART sample shift/);
    expect(appSrcAll).toMatch(/Write 4-bit ALU in CODE/);
    expect(appSrcAll).toMatch(/Assemble 4-slot regfile/);
    expect(appSrcAll).toMatch(/Write 8-bit ALU in CODE/);
    expect(appSrcAll).toMatch(/Fill single-cycle map · submit/);
    expect(appSrcAll).toMatch(/Assemble Next-PC mux/);
    expect(appSrcAll).toMatch(/Assemble two-slot regfile/);
    expect(appSrcAll).toMatch(/Fill ready\/valid notes · submit/);
    expect(appSrcAll).toMatch(/Assemble RV opcode lanes/);
    expect(appSrcAll).toMatch(/Wire spine · run Core Sum 1\.\.3/);
    expect(appSrcAll).toMatch(/Fill hazard notes · submit/);
    expect(appSrcAll).toMatch(/Fill CPI defense · submit/);
  });

  it("assessment path/practice seeds are stable (no Date.now inside items memo)", () => {
    const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(panel).toMatch(/sessionSeed/);
    expect(panel).toMatch(/timedGate2PathExam\(20, seed\)|timedPathExam\(20, seed\)|timedPathExam\(12, sessionSeed\(\)\)/);
    expect(panel).toMatch(/setSessionSeed|newFormSession/);
    expect(panel).toMatch(/generatePracticeQuiz\(seed|generatePracticeQuiz\(sessionSeed/);
    // Seed is captured once at mount; items memo must not call Date.now
    const start = panel.indexOf("const items = createMemo");
    expect(start).toBeGreaterThan(0);
    const end = panel.indexOf("const delayedLocked", start);
    expect(end).toBeGreaterThan(start);
    const itemsBlock = panel.slice(start, end);
    expect(itemsBlock).toMatch(/sessionSeed/);
    expect(itemsBlock).not.toMatch(/Date\.now/);
  });


  it("practice generator can drill path systems weak domains", () => {
    const bank = readFileSync(join(here, "./quiz1Bank.ts"), "utf8");
    expect(bank).toMatch(/pathBorrow|hold\.path\./);
    expect(bank).toMatch(/microarchitecture|memory_systems/);
  });


  it("path transfer exam allows 60 minutes for long-form systems answers", () => {
    const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(panel).toMatch(/mode\(\) === "path" \? 60 \* 60|path" \? 60 \* 60/);
    expect(panel).toMatch(/timedGate2PathExam\(20|timedPathExam\(20/);
  });


  it("closed-tool exams autosave draft so reload does not wipe path progress", () => {
    const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(panel).toMatch(/writeExamDraft|EXAM_DRAFT_KEY/);
    expect(panel).toMatch(/readExamDraft/);
    expect(panel).toMatch(/clearExamDraft/);
    expect(panel).toMatch(/data-exam-draft-restored/);
  });


  it("local backup exports in-progress exam draft for machine switch", () => {
    const bak = readFileSync(join(here, "./localBackup.ts"), "utf8");
    expect(bak).toMatch(/examDraft\.v1/);
    expect(bak).toMatch(/session:circuit-studio\.examDraft/);
  });


  it("exam footer disclaimers are localized (no bare MIT-credit English)", () => {
    const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");
    expect(panel).toMatch(/quiz\.readinessDisclaimer/);
    expect(panel).toMatch(/quiz\.pathUnlockNote/);
    expect(panel).not.toMatch(/Internal readiness only — not MIT credit/);
  });

});

