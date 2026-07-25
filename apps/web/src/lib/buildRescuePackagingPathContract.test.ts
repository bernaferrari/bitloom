import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { generatePathQuiz, scorePathQuizAnswer } from "./quiz2Bank";
import { quizPromptCopy } from "./quizCopy";
import { FIRST_HOUR_SOFTLOCK_TIP } from "./firstHour";

const IDS = [
  "path.wirebond_c4_bga",
  "path.thermal_foldback",
  "path.boost_converter",
  "path.depletion_nmos_logic",
  "path.swing_restore",
  "path.transimpedance_tia",
  "path.anti_alias_filter",
  "path.burnin_htol",
  "path.fuse_map_otp",
  "path.fsm_coverage_cross",
  "path.pciex_serdes_eq",
  "path.smt_thread_select",
] as const;

describe("build-rescue softlock tip + packaging/power path depth", () => {
  it("build-rescue toast wires FIRST_HOUR tip; packaging/power/DFT items grade", () => {
    const src = readFileSync(join(__dirname, "quiz2Bank.ts"), "utf8");
    for (const id of IDS) {
      expect(src, id).toMatch(new RegExp(`bankId:\\s*"${id}"`));
      expect(src.slice(Math.max(0, src.indexOf(id) - 40), src.indexOf(id) + 420), id).toMatch(
        /Living Device/,
      );
      expect(quizPromptCopy({ bankId: id, prompt: "Living Device fallback" }, "pt-BR")).toMatch(
        /Dispositivo Vivo/,
      );
    }
    const counts: Record<string, number> = {};
    for (const m of src.matchAll(/domainId:\s*"([^"]+)"/g)) counts[m[1]] = (counts[m[1]] || 0) + 1;
    expect(counts.computer_org).toBeGreaterThanOrEqual(41);
    expect(counts.digital_abstraction).toBeGreaterThanOrEqual(25);
    expect(counts.cmos).toBeGreaterThanOrEqual(30);
    expect(counts.boolean_algebra).toBeGreaterThanOrEqual(24);
    expect(counts.combinational_hdl).toBeGreaterThanOrEqual(27);
    expect(counts.memory_systems).toBeGreaterThanOrEqual(42);
    expect(counts.fsm).toBeGreaterThanOrEqual(25);
    expect(counts.interconnect).toBeGreaterThanOrEqual(25);
    expect(counts.microarchitecture).toBeGreaterThanOrEqual(48);

    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/data-build-rescue/);
    expect(app).toMatch(/data-build-rescue-softlock-tip|data-first-hour-softlock-tip/);
    expect(app).toMatch(/FIRST_HOUR_SOFTLOCK_TIP/);
    // both rescue surfaces
    expect((app.match(/FIRST_HOUR_SOFTLOCK_TIP/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(FIRST_HOUR_SOFTLOCK_TIP).toMatch(/Living Device/);

    const store = readFileSync(join(__dirname, "../../../desktop/steam/STORE_PAGE.md"), "utf8");
    expect(store).toMatch(/wirebond|C4\/BGA|foldback|boost|depletion|swing restoration|TIA|anti-alias|burn-in|HTOL|fuse-map|PCIe|SMT/i);
    expect(store).toMatch(/build-rescue/i);

    let sample: ReturnType<typeof generatePathQuiz>[number] | undefined;
    for (const seed of [0, 5, 15, 25, 35, 45, 65, 85, 105, 125, 145, 175, 205, 235, 265]) {
      sample = generatePathQuiz(seed, 220).find((i) => i.bankId === "path.wirebond_c4_bga");
      if (sample) break;
    }
    expect(sample).toBeTruthy();
    expect(scorePathQuizAnswer(sample!, "or and mux alu").ok).toBe(false);
    expect(
      scorePathQuizAnswer(
        sample!,
        "wirebond vs C4/BGA sets package inductance and loop area that drive SSN",
      ).ok,
    ).toBe(true);
  });
});
