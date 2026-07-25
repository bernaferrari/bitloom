import { isEligibleBlueprintPhrase } from "./missions";
/**
 * Local ↔ Steamworks achievement API name map (mirrors apps/desktop/steam/achievements.map.json).
 * Desktop IPC can forward unlocks; web stores queue for offline sync.
 */
import type { AchievementId } from "./achievements";
import { getDesktopBridge } from "./desktop";

export const STEAM_ACHIEVEMENT_API: Partial<Record<AchievementId, string>> = {
  first_light: "ACH_FIRST_LIGHT",
  predict_prove: "ACH_PREDICT_PROVE",
  both_agree: "ACH_BOTH_AGREE",
  half_adder: "ACH_HALF_ADDER",
  code_is_structure: "ACH_CODE_STRUCTURE",
  cmos_opened: "ACH_CMOS_OPEN",
  gate1_clear: "ACH_GATE1",
  factory_floor: "ACH_FACTORY",
  debug_kit: "ACH_DEBUG_KIT",
  layer_walker: "ACH_LAYER_WALKER",
  core_runner: "ACH_CORE_RUNNER",
  mux_master: "ACH_MUX_MASTER",
  fsm_pulse: "ACH_FSM_PULSE",
  ring_master: "ACH_RING_MASTER",
  path_walker: "ACH_PATH_WALKER",
  gate2_transfer: "ACH_GATE2_TRANSFER",
  width_nibble: "ACH_WIDTH4",
  width_byte: "ACH_WIDTH8",
  rv_explain: "ACH_RV_EXPLAIN",
  rv_builder: "ACH_RV_BUILD",
  shift_muxer: "ACH_SHIFT2",
  handshake_pro: "ACH_HANDSHAKE",
  gray_walker: "ACH_GRAY",
  pla_cover: "ACH_PLA",
  kmap_folder: "ACH_KMAP",
  meta_mind: "ACH_META",
  uart_shifter: "ACH_UART_SHIFT",
  float_sense: "ACH_FLOAT_SENSE",
  regfile_wright: "ACH_REGFILE",
  mutex_guard: "ACH_MUTEX",
  datapath_cartographer: "ACH_DATAPATH_MAP",
  branch_steerer: "ACH_BRANCH_STEER",
  alu_muxer: "ACH_ALU_MUXER",
  cache_sense: "ACH_CACHE_SENSE",
  counter_nibble: "ACH_COUNTER_NIBBLE",
  adder_chain: "ACH_ADDER_CHAIN",
  exam_cleared: "ACH_EXAM_CLEARED",
  cpi_sense: "ACH_CPI",
  hazard_sense: "ACH_HAZARD_SENSE",
  bus_discipline: "ACH_BUS_DISCIPLINE",
  predict_ctrl: "ACH_PREDICT_CTRL",
  mealy_timing: "ACH_MEALY_TIMING",
};

const QUEUE_KEY = "circuit-studio.steamAchQueue.v1";

export function steamApiName(id: AchievementId): string | undefined {
  return STEAM_ACHIEVEMENT_API[id];
}

export function queueSteamUnlock(id: AchievementId): void {
  const api = steamApiName(id);
  if (!api || typeof localStorage === "undefined") return;
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    const q: { id: string; api: string; at: number }[] = raw ? JSON.parse(raw) : [];
    if (q.some((x) => x.id === id)) return;
    q.push({ id, api, at: Date.now() });
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-64)));
  } catch {
    /* ignore */
  }
  try {
    void getDesktopBridge()?.unlockAchievement?.({ id, api });
  } catch {
    /* ignore */
  }
}

export function pendingSteamUnlocks(): { id: string; api: string; at: number }[] {
  if (typeof localStorage === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  } catch {
    return [];
  }
}

/** Softlock heuristic: repeated failed checks without board change. */
export type StuckState = {
  missionId: string | null;
  fails: number;
  lastSig: string;
};

export function emptyStuck(): StuckState {
  return { missionId: null, fails: 0, lastSig: "" };
}

export function noteMissionCheckFail(
  prev: StuckState,
  missionId: string,
  boardSig: string,
): StuckState {
  if (prev.missionId !== missionId) {
    return { missionId, fails: 1, lastSig: boardSig };
  }
  if (boardSig !== prev.lastSig) {
    return { missionId, fails: 1, lastSig: boardSig };
  }
  return { missionId, fails: prev.fails + 1, lastSig: boardSig };
}

export function stuckThreshold(s: StuckState, n = 3): boolean {
  return s.fails >= n;
}

export function blueprintMisses(answer: string, keyPhrases: string[]): string[] {
  const text = answer.toLowerCase();
  // Only report misses for needles longer than 2 chars (same freepass as scoreBlueprintAnswer)
  return keyPhrases.filter((p) => {
    const needle = p.toLowerCase().trim();
    if (!needle || !isEligibleBlueprintPhrase(p)) return false;
    return !text.includes(needle);
  });
}
