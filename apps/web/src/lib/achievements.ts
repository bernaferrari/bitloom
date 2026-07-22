/**
 * Lightweight Steam-like achievements (local). Wire to Steamworks later.
 */
export type AchievementId =
  | "first_light"
  | "predict_prove"
  | "both_agree"
  | "half_adder"
  | "code_is_structure"
  | "cmos_opened"
  | "gate1_clear"
  | "factory_floor"
  | "debug_kit"
  | "layer_walker"
  | "core_runner"
  | "mux_master"
  | "fsm_pulse"
  | "exam_cleared"
  | "ring_master"
  | "path_walker"
  | "adder_chain"
  | "counter_nibble"
  | "alu_muxer"
  | "cache_sense"
  | "datapath_cartographer"
  | "branch_steerer"
  | "regfile_wright"
  | "mutex_guard"
  | "uart_shifter"
  | "float_sense"
  | "kmap_folder"
  | "meta_mind"
  | "gray_walker"
  | "pla_cover"
  | "shift_muxer"
  | "handshake_pro"
  | "width_nibble"
  | "width_byte"
  | "rv_builder"
  | "rv_explain"
  | "cpi_sense";

export type Achievement = {
  id: AchievementId;
  title: string;
  blurb: string;
  icon: string;
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_light", title: "First light", blurb: "Clear the inverter commission.", icon: "💡" },
  { id: "predict_prove", title: "Commit then verify", blurb: "Lock a prediction before a clear.", icon: "🎯" },
  { id: "both_agree", title: "Both must agree", blurb: "Clear the AND commission.", icon: "&" },
  { id: "half_adder", title: "Sum and carry", blurb: "Clear the half adder.", icon: "+" },
  { id: "code_is_structure", title: "Code is structure", blurb: "Elaborate code onto the board.", icon: "{}" },
  { id: "cmos_opened", title: "Open the atom", blurb: "View CMOS guts of a gate.", icon: "⚛" },
  { id: "gate1_clear", title: "Gate 1 foundry", blurb: "Clear the Gate 1 boss.", icon: "🏛" },
  { id: "factory_floor", title: "Factory floor", blurb: "Place an RV32I teaching factory.", icon: "🏭" },
  { id: "debug_kit", title: "Instrument board", blurb: "Place a debug instrument.", icon: "📟" },
  { id: "layer_walker", title: "Layer walker", blurb: "Switch spatial floors.", icon: "📚" },
  { id: "core_runner", title: "It runs", blurb: "Pass an RV32I mini program.", icon: "🚀" },
  { id: "mux_master", title: "Pick a lane", blurb: "Clear the 2:1 mux lab.", icon: "🔀" },
  { id: "fsm_pulse", title: "State flips", blurb: "Clear the toggle FSM.", icon: "🔁" },
  { id: "exam_cleared", title: "Exam cleared", blurb: "Pass the held-out Gate 1 exam.", icon: "📜" },
  { id: "ring_master", title: "Hot potato", blurb: "Clear the ring counter.", icon: "💍" },
  { id: "path_walker", title: "Choose your fighter", blurb: "Pick an architecture path.", icon: "🗺" },
  { id: "adder_chain", title: "Carry the one", blurb: "Clear two-bit ripple add.", icon: "➕" },
  { id: "counter_nibble", title: "Nibble clock", blurb: "Clear the 4-bit counter.", icon: "⏱" },
  { id: "alu_muxer", title: "Function select", blurb: "Clear ALU XOR/OR mux.", icon: "🎛" },
  { id: "cache_sense", title: "Tag match", blurb: "Explain cache hit vs miss.", icon: "📦" },
  { id: "datapath_cartographer", title: "Map the cycle", blurb: "Explain single-cycle stages.", icon: "🗺" },
  { id: "branch_steerer", title: "Steer the PC", blurb: "Clear next-PC mux.", icon: "⤵" },
  { id: "regfile_wright", title: "File clerk", blurb: "Clear two-slot regfile.", icon: "🗄" },
  { id: "mutex_guard", title: "One hot only", blurb: "Clear one-hot SAFE monitor.", icon: "🚦" },
  { id: "uart_shifter", title: "Bit walker", blurb: "Clear UART sample shift.", icon: "📡" },
  { id: "float_sense", title: "Not just bits", blurb: "Explain float compare pitfalls.", icon: "∑" },
  { id: "kmap_folder", title: "Group the ones", blurb: "Clear K-map simplification.", icon: "▦" },
  { id: "meta_mind", title: "Two-flop habit", blurb: "Explain metastability sync.", icon: "⏱" },
  { id: "gray_walker", title: "One bit at a time", blurb: "Clear Gray counter.", icon: "〰" },
  { id: "pla_cover", title: "Cover the ones", blurb: "Clear majority PLA.", icon: "▦" },
  { id: "shift_muxer", title: "Slide left", blurb: "Clear 2-bit mux shift.", icon: "⇉" },
  { id: "handshake_pro", title: "Ready∧valid", blurb: "Explain ready/valid.", icon: "🤝" },
  { id: "width_nibble", title: "Nibble time", blurb: "Clear 4-bit ALU + add + reg.", icon: "4️⃣" },
  { id: "width_byte", title: "Byte the dust", blurb: "Clear 8-bit ALU.", icon: "8️⃣" },
  { id: "rv_builder", title: "Core wright", blurb: "Assemble RV datapath scaffold.", icon: "⚒" },
  { id: "rv_explain", title: "Defend the spine", blurb: "Explain RV scaffold dataflow.", icon: "🗣" },
  { id: "cpi_sense", title: "Count the bubbles", blurb: "Relate stalls to CPI.", icon: "📉" },
];

export type AchievementState = {
  unlocked: AchievementId[];
  /** ISO times */
  at: Partial<Record<AchievementId, string>>;
};

const KEY = "circuit-studio.achievements.v1";

export function defaultAchievements(): AchievementState {
  return { unlocked: [], at: {} };
}

export function loadAchievements(): AchievementState {
  if (typeof localStorage === "undefined") return defaultAchievements();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultAchievements();
    const p = JSON.parse(raw) as AchievementState;
    return { unlocked: p.unlocked ?? [], at: p.at ?? {} };
  } catch {
    return defaultAchievements();
  }
}

export function saveAchievements(s: AchievementState): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function unlockAchievement(
  state: AchievementState,
  id: AchievementId,
): { state: AchievementState; fresh: boolean } {
  if (state.unlocked.includes(id)) return { state, fresh: false };
  const next: AchievementState = {
    unlocked: [...state.unlocked, id],
    at: { ...state.at, [id]: new Date().toISOString() },
  };
  saveAchievements(next);
  return { state: next, fresh: true };
}

export function achievementById(id: AchievementId): Achievement | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

/** Map mission clears → achievements */
export function achievementsForMission(missionId: string): AchievementId[] {
  switch (missionId) {
    case "sf.blink":
      return ["first_light", "predict_prove"];
    case "sf.and":
      return ["both_agree"];
    case "sf.half-add":
      return ["half_adder"];
    case "sf.code-and":
      return ["code_is_structure"];
    case "sf.cmos-inv":
    case "sf.cmos-nand":
      // Granted on forge open, not on clear alone
      return [];
    case "sf.gate1-boss":
      return ["gate1_clear"];
    case "sf.rv32i-sum":
      return ["core_runner"];
    case "sf.mux21":
      return ["mux_master"];
    case "sf.fsm-toggle":
      return ["fsm_pulse"];
    case "sf.ring3":
      return ["ring_master"];
    case "sf.add2":
      return ["adder_chain"];
    case "sf.counter4":
      return ["counter_nibble"];
    case "sf.alu-or":
      return ["alu_muxer"];
    case "sf.cache-hit":
      return ["cache_sense"];
    case "sf.datapath1":
      return ["datapath_cartographer"];
    case "sf.branch-pc":
      return ["branch_steerer"];
    case "sf.regfile2":
      return ["regfile_wright"];
    case "sf.mutex-light":
      return ["mutex_guard"];
    case "sf.uart-shift":
      return ["uart_shifter"];
    case "sf.fp-order":
      return ["float_sense"];
    case "sf.kmap2":
      return ["kmap_folder"];
    case "sf.meta-sync":
      return ["meta_mind"];
    case "sf.gray2":
      return ["gray_walker"];
    case "sf.pla-sop":
      return ["pla_cover"];
    case "sf.shift2":
      return ["shift_muxer"];
    case "sf.handshake":
      return ["handshake_pro"];
    case "sf.alu-w4":
    case "sf.add-w4":
    case "sf.reg-w4":
      return ["width_nibble"];
    case "sf.alu-w8":
      return ["width_byte"];
    case "sf.rv32i-build":
      return ["rv_builder"];
    case "sf.rv-explain":
      return ["rv_explain"];
    case "sf.cpi-reflect":
      return ["cpi_sense"];
    default:
      return [];
  }
}
