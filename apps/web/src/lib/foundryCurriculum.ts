/**
 * Signal Foundry — MIT 6.1910–aligned readiness blueprint (Gate 1 / Signal Foundry).
 * This is an internal competency model, not MIT credit or endorsement.
 */
import signalFoundryCapsuleRecords from "./content-data/signal-foundry-capsules.json" with { type: "json" };
import { PLAYER_BRAND } from "./brand";

export type MasteryDim = "recognize" | "predict" | "construct" | "debug" | "explain" | "transfer";

export const MASTERY_DIMS: { id: MasteryDim; title: string; blurb: string }[] = [
  { id: "recognize", title: "Recognize", blurb: "Identify the structure or principle." },
  { id: "predict", title: "Predict", blurb: "Commit to behavior before the machine runs." },
  { id: "construct", title: "Construct", blurb: "Build a correct implementation." },
  { id: "debug", title: "Debug", blurb: "Repair an unfamiliar defective version." },
  { id: "explain", title: "Explain", blurb: "Give the causal or quantitative reason." },
  { id: "transfer", title: "Transfer", blurb: "Apply it static, delayed, or in a new context." },
];

export type ScaffoldLevel =
  | "living" // full animation + values
  | "predict" // must predict before run
  | "limited" // probes only
  | "blueprint" // frozen, no sim
  | "timed" // timed design review
  | "delayed"; // delayed retrieval

export type SkillId = string;

export type AtomicSkill = {
  id: SkillId;
  title: string;
  domainId: string;
  blurb: string;
  requires: SkillId[];
  /** Minimum dimensions that must be evidenced for “ready” on this skill. */
  requiredDims: MasteryDim[];
};

export type DomainId =
  | "digital_abstraction"
  | "boolean_algebra"
  | "cmos"
  | "combinational_hdl"
  | "sequential_timing"
  | "fsm"
  | "microarchitecture"
  | "memory_systems"
  | "interconnect"
  | "computer_org";

export type Domain = {
  id: DomainId;
  gate: 1 | 2 | 3;
  title: string;
  chapter: string;
  blurb: string;
  quiz: 1 | 2 | 3;
};

export const DOMAINS: Domain[] = [
  {
    id: "digital_abstraction",
    gate: 1,
    quiz: 1,
    title: "Digital abstraction",
    chapter: "Voltage Gatehouse",
    blurb:
      "Law: valid levels and noise margins before composition is legal. Valid levels, noise margins, and when composition is legal — then Living Device enforces live.",
  },
  {
    id: "boolean_algebra",
    gate: 1,
    quiz: 1,
    title: "Boolean algebra",
    chapter: "Logic Routing Yard",
    blurb:
      "Law: truth tables and NAND/NOR universality before minimal forms. Truth tables, identities, minimal forms, NAND/NOR universality on Living Device.",
  },
  {
    id: "cmos",
    gate: 1,
    quiz: 1,
    title: "CMOS logic",
    chapter: "CMOS Forge",
    blurb:
      "Law: complementary networks and transistor budgets under lamp honesty. Complementary networks, inverting functions, transistor budgets under Living Device.",
  },
  {
    id: "combinational_hdl",
    gate: 1,
    quiz: 1,
    title: "Combinational structure",
    chapter: "Blueprint Compiler",
    blurb:
      "Law: parameterized structure and code↔gates before Make Chip. Parameterized structure, area/delay intuition, code ↔ gates — Make Chip on Living Device.",
  },
  {
    id: "sequential_timing",
    gate: 1,
    quiz: 1,
    title: "Sequential timing",
    chapter: "Clockworks",
    blurb:
      "Law: setup/hold, contamination, skew set the minimum period on edges. Setup/hold, contamination, skew, minimum period — edges on Living Device.",
  },
  {
    id: "fsm",
    gate: 1,
    quiz: 1,
    title: "Finite-state machines",
    chapter: "Control District",
    blurb:
      "Law: state is memory; Moore/Mealy and full transition coverage on lamps. State as memory, Moore/Mealy, complete transition coverage on Living Device.",
  },
  {
    id: "microarchitecture",
    gate: 2,
    quiz: 2,
    title: "Microarchitecture",
    chapter: "Pipeworks",
    blurb:
      "Law: pipelines price hazards in CPI — predictors are control-hazard depth. Pipelines, hazards, CPI, predictors, OOO commit, SIMD lanes on Living Device fabric.",
  },
  {
    id: "memory_systems",
    gate: 2,
    quiz: 2,
    title: "Memory systems",
    chapter: "Hierarchy Hall",
    blurb:
      "Law: caches and AMAT before coherence depth. Caches, TLB/VM, coherence, DRAM, ECC, atomics, prefetch · Living Device memory path.",
  },
  {
    id: "interconnect",
    gate: 2,
    quiz: 2,
    title: "Interconnect & handshakes",
    chapter: "Link Yard",
    blurb:
      "Law: ready/valid handshake before bus/NoC depth. Ready/valid, buses, AXI, NoC routing and credits on Living Device fabric.",
  },
  {
    id: "computer_org",
    gate: 2,
    quiz: 2,
    title: "Computer organization",
    chapter: "Machine Hall",
    blurb:
      "Law: datapath structure and single-cycle honesty before multicycle. Datapath structure, multicycle vs single-cycle, exceptions, DFT · Living Device datapath honesty.",
  },
];

/** Atomic skills for Gate 1 vertical slice — expandable to full 6.1910 graph. */
export const GATE1_SKILLS: AtomicSkill[] = [
  {
    id: "g1.abs.valid_levels",
    title: "Valid high / low / invalid",
    domainId: "digital_abstraction",
    blurb:
      "Law: noise margins, fanout, and invalid voltages before composition. Classify voltages against thresholds; open-drain and tri-state float as Z on Living Device.",
    requires: [],
    requiredDims: ["recognize", "predict", "explain", "transfer"],
  },
  {
    id: "g1.abs.compose",
    title: "Module composition",
    domainId: "digital_abstraction",
    blurb:
      "Law: two interfaces connect only when levels and drive agree. Decide whether two interfaces can safely connect — pull-up/open-drain/tri-state rules on Living Device.",
    requires: ["g1.abs.valid_levels"],
    requiredDims: ["recognize", "explain", "transfer"],
  },
  {
    id: "g1.bool.truth",
    title: "Truth tables",
    domainId: "boolean_algebra",
    blurb:
      "Law: complete truth tables before identities. Build and read complete truth tables on Living Device.",
    requires: [],
    requiredDims: ["recognize", "construct", "predict", "transfer"],
  },
  {
    id: "g1.bool.not",
    title: "Inverter",
    domainId: "boolean_algebra",
    blurb:
      "Law: Y=NOT A in schematic and on lamps. Y = NOT A in schematic and reasoning on Living Device.",
    requires: ["g1.bool.truth"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.bool.and_or",
    title: "AND / OR",
    domainId: "boolean_algebra",
    blurb:
      "Law: two-input decisions and dual forms (De Morgan ready). Two-input decisions and dual forms on Living Device.",
    requires: ["g1.bool.not"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.bool.xor_arith",
    title: "XOR and half-add",
    domainId: "boolean_algebra",
    blurb:
      "Law: sum/carry atom of arithmetic on lamps. Sum/carry atom of arithmetic on Living Device.",
    requires: ["g1.bool.and_or"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.bool.minimize",
    title: "Algebraic rewrite",
    domainId: "boolean_algebra",
    blurb:
      "Law: algebraic rewrite includes De Morgan duals on lamps. Simplify expressions; De Morgan on Living Device.",
    requires: ["g1.bool.and_or"],
    requiredDims: ["recognize", "explain", "transfer"],
  },
  {
    id: "g1.cmos.inv",
    title: "CMOS inverter",
    domainId: "cmos",
    blurb:
      "Law: complementary pull-up / pull-down under lamp honesty. Complementary pull-up / pull-down on Living Device.",
    requires: ["g1.bool.not"],
    requiredDims: ["recognize", "construct", "explain", "transfer"],
  },
  {
    id: "g1.cmos.nand",
    title: "CMOS NAND2",
    domainId: "cmos",
    blurb:
      "Law: series nMOS, parallel pMOS, transistor budget on lamps. Series nMOS, parallel pMOS, transistor budget on Living Device.",
    requires: ["g1.cmos.inv"],
    requiredDims: ["recognize", "explain", "transfer"],
  },
  {
    id: "g1.hdl.code_block",
    title: "Function blocks",
    domainId: "combinational_hdl",
    blurb:
      "Law: ports follow code; structure is the contract on lamps. Ports follow code; structure is the contract on Living Device.",
    requires: ["g1.bool.and_or"],
    requiredDims: ["construct", "predict", "debug", "transfer"],
  },
  {
    id: "g1.bool.mux",
    title: "Select and decode",
    domainId: "boolean_algebra",
    blurb:
      "Law: mux routes; decode enables one-hot paths on lamps. Mux routes; decode enables one-hot paths on Living Device.",
    requires: ["g1.bool.and_or"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.seq.reg",
    title: "Register as state",
    domainId: "sequential_timing",
    blurb: "Law: hold a bit across cycles on lamps. Hold a bit across cycles on Living Device.",
    requires: ["g1.bool.not"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.seq.timing",
    title: "Delay and contamination",
    domainId: "sequential_timing",
    blurb:
      "Law: outputs move after transport delay — static-1/dynamic hazards are real. Outputs move after transport delay — not instantly; watch static-1 and dynamic hazards on Living Device.",
    requires: ["g1.bool.not"],
    requiredDims: ["predict", "explain", "transfer"],
  },
  {
    id: "g1.fsm.need_state",
    title: "Why state is required",
    domainId: "fsm",
    blurb:
      "Law: history-dependent behavior needs memory on lamps. History-dependent behavior needs memory on Living Device.",
    requires: ["g1.seq.reg"],
    requiredDims: ["recognize", "explain", "transfer"],
  },
  {
    id: "g1.bool.arith_full",
    title: "Full adder",
    domainId: "boolean_algebra",
    blurb:
      "Law: sum and carry with three inputs on lamps. Sum and carry with three inputs on Living Device.",
    requires: ["g1.bool.xor_arith"],
    requiredDims: ["construct", "predict", "debug", "transfer"],
  },
  {
    id: "g1.bool.pri_enc",
    title: "Priority encode",
    domainId: "boolean_algebra",
    blurb: "Law: highest request wins on lamps. Highest request wins on Living Device.",
    requires: ["g1.bool.and_or", "g1.bool.not"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.seq.ring",
    title: "Ring counter",
    domainId: "sequential_timing",
    blurb:
      "Law: one-hot token walks around a loop on lamps. One-hot token walks around a loop on Living Device.",
    requires: ["g1.seq.shift", "g1.seq.reg"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.arith.adder2",
    title: "Two-bit add",
    domainId: "combinational_hdl",
    blurb: "Law: ripple two full adders on lamps. Ripple two full adders on Living Device.",
    requires: ["g1.bool.arith_full"],
    requiredDims: ["construct", "predict", "debug", "transfer"],
  },
  {
    id: "g1.mem.bit",
    title: "Gated bit cell",
    domainId: "sequential_timing",
    blurb:
      "Law: write-enable memory of one bit on lamps. Write-enable memory of one bit on Living Device.",
    requires: ["g1.seq.reg"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.path.width",
    title: "N-bit bitslice",
    domainId: "microarchitecture",
    blurb:
      "Law: same datapath idea at width 4 and 8 on lamps. Same datapath idea at width 4 and 8 on Living Device.",
    requires: ["g1.path.alu_or", "g1.bool.shift"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.path.rv_build",
    title: "Single-cycle RV build",
    domainId: "microarchitecture",
    blurb:
      "Law: datapath blocks on the board — not only a program runner. Datapath blocks on the board — not only a program runner on Living Device.",
    requires: ["g1.path.single_cycle", "g1.mem.regfile", "g1.path.width"],
    requiredDims: ["construct", "explain", "debug", "transfer"],
  },
  {
    id: "g1.bool.shift",
    title: "Barrel / mux shift",
    domainId: "combinational_hdl",
    blurb:
      "Law: shifts are mux trees, not magic blocks on lamps. Shifts are mux trees, not magic blocks on Living Device.",
    requires: ["g1.bool.mux"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.path.handshake",
    title: "Ready/valid handshake",
    domainId: "interconnect",
    blurb:
      "Law: flow control without a shared clock edge assumption. Flow control without a shared clock edge assumption on Living Device.",
    requires: ["g1.path.single_cycle"],
    requiredDims: ["explain", "transfer"],
  },
  {
    id: "g1.seq.gray",
    title: "Gray-code count",
    domainId: "sequential_timing",
    blurb:
      "Law: only one bit flips each step — safer for async interfaces. Only one bit flips each step — safer for async interfaces on Living Device.",
    requires: ["g1.seq.counter", "g1.bool.xor_arith"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.bool.pla",
    title: "PLA / ROM cover",
    domainId: "boolean_algebra",
    blurb:
      "Law: programmed logic is a truth table in silicon on lamps. Programmed logic is just a truth table in silicon on Living Device.",
    requires: ["g1.bool.and_or", "g1.bool.kmap"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.bool.kmap",
    title: "Karnaugh grouping",
    domainId: "boolean_algebra",
    blurb:
      "Law: adjacent 1s collapse to simpler product terms on lamps. Adjacent 1s collapse to simpler product terms on Living Device.",
    requires: ["g1.bool.and_or"],
    requiredDims: ["explain", "construct", "transfer"],
  },
  {
    id: "g1.seq.meta",
    title: "Metastability intuition",
    domainId: "sequential_timing",
    blurb:
      "Law: async inputs into flops are not free — two-flop sync. Async inputs into flops are not free on Living Device.",
    requires: ["g1.seq.setup_hold", "g1.seq.reg"],
    requiredDims: ["explain", "transfer"],
  },
  {
    id: "g1.arith.fp",
    title: "Float bitfields",
    domainId: "computer_org",
    blurb:
      "Law: float compare is not integer < — sign/exp/frac fields. Sign, exponent, fraction — compare is not integer < on Living Device.",
    requires: ["g1.bool.cmp", "g1.path.alu_or"],
    requiredDims: ["explain", "transfer"],
  },
  {
    id: "g1.seq.uart",
    title: "Serial sample chain",
    domainId: "sequential_timing",
    blurb:
      "Law: UART is a shift register with a start bit on the wire. UART is a shift register with a start bit on Living Device.",
    requires: ["g1.seq.shift"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.mem.regfile",
    title: "Tiny register file",
    domainId: "sequential_timing",
    blurb:
      "Law: addressed storage needs write port + read mux. Addressed storage — write port + read mux on Living Device.",
    requires: ["g1.mem.bit", "g1.bool.mux"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.fsm.mutex",
    title: "One-hot safety",
    domainId: "fsm",
    blurb:
      "Law: one-hot safety — illegal codes are real failures. One-hot safety on Living Device.",
    requires: ["g1.fsm.traffic"],
    requiredDims: ["construct", "debug", "explain", "transfer"],
  },
  {
    id: "g1.path.single_cycle",
    title: "Single-cycle datapath",
    domainId: "microarchitecture",
    blurb:
      "Law: single-cycle datapath honesty before multicycle. Single-cycle datapath map on Living Device.",
    requires: ["g1.path.alu_or", "g1.bool.mux"],
    requiredDims: ["explain", "transfer"],
  },
  {
    id: "g1.path.branch_ctrl",
    title: "Branch next-PC",
    domainId: "microarchitecture",
    blurb: "Law: next-PC mux is the control-hazard start. Branch next-PC control on Living Device.",
    requires: ["g1.bool.mux"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.mem.cache",
    title: "Cache hit intuition",
    domainId: "memory_systems",
    blurb: "Law: cache hit/miss intuition before AMAT math. Cache hit intuition on Living Device.",
    requires: ["g1.bool.mux", "g1.bool.cmp"],
    requiredDims: ["explain", "transfer"],
  },
  {
    id: "g1.path.alu_or",
    title: "ALU op select",
    domainId: "microarchitecture",
    blurb:
      "Law: mux picks between arithmetic and logic on the ALU. Mux picks between arithmetic and logic on Living Device.",
    requires: ["g1.bool.mux", "g1.bool.xor_arith"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.path.synth",
    title: "Path synthesis",
    domainId: "microarchitecture",
    blurb:
      "Law: tie ALU, timing, and hazards together before transfer. Tie ALU, timing, and hazards together on Living Device.",
    requires: ["g1.path.alu", "g1.seq.setup_hold"],
    requiredDims: ["explain", "transfer"],
  },
  {
    id: "g1.arith.cla",
    title: "Carry lookahead idea",
    domainId: "combinational_hdl",
    blurb:
      "Law: generate/propagate beats ripple for speed. Generate/propagate beats ripple for speed on Living Device.",
    requires: ["g1.bool.xor_arith"],
    requiredDims: ["explain", "transfer"],
  },
  {
    id: "g1.seq.jk",
    title: "JK flip-flop",
    domainId: "sequential_timing",
    blurb:
      "Law: set, reset, hold, toggle on one edge. Set, reset, hold, toggle on one edge on Living Device.",
    requires: ["g1.seq.reg", "g1.bool.and_or"],
    requiredDims: ["construct", "predict", "debug", "transfer"],
  },
  {
    id: "g1.bool.decoder",
    title: "Binary decode",
    domainId: "boolean_algebra",
    blurb:
      "Law: one-hot lines from address bits on lamps. One-hot lines from address bits on Living Device.",
    requires: ["g1.bool.and_or", "g1.bool.not"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.seq.sr",
    title: "SR latch",
    domainId: "sequential_timing",
    blurb:
      "Law: cross-coupled hold without a clock is a latch. Cross-coupled hold without a clock on Living Device.",
    requires: ["g1.bool.and_or", "g1.seq.reg"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.bool.cmp_gt",
    title: "Magnitude compare",
    domainId: "boolean_algebra",
    blurb:
      "Law: A greater than B for one bit on lamps. A greater than B for one bit on Living Device.",
    requires: ["g1.bool.and_or", "g1.bool.not"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.bool.cmp",
    title: "Equality compare",
    domainId: "boolean_algebra",
    blurb: "Law: XNOR-tree style equality on lamps. XNOR-tree style equality on Living Device.",
    requires: ["g1.bool.xor_arith"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.seq.shift",
    title: "Shift register",
    domainId: "sequential_timing",
    blurb:
      "Law: bits walk on each edge through the register. Bits walk on each edge on Living Device.",
    requires: ["g1.seq.reg"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.mem.rom",
    title: "ROM as pure function",
    domainId: "combinational_hdl",
    blurb:
      "Law: address in, data out — memory without sequential state. Address in, data out — memory without state on Living Device.",
    requires: ["g1.hdl.code_block"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.fsm.traffic",
    title: "Traffic light encode",
    domainId: "fsm",
    blurb:
      "Law: decode a 2-bit phase into lamp colors. Decode a 2-bit phase into lamp colors on Living Device.",
    requires: ["g1.seq.counter", "g1.bool.and_or"],
    requiredDims: ["construct", "predict", "transfer"],
  },
  {
    id: "g1.seq.edge",
    title: "Rising-edge pulse",
    domainId: "sequential_timing",
    blurb:
      "Law: detect 0→1 without a long high level. Detect 0→1 without a long high level on Living Device.",
    requires: ["g1.seq.reg"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.fsm.seq10",
    title: "Sequence 10 detector",
    domainId: "fsm",
    blurb:
      "Law: sequence detectors are Mealy/Moore depth on lamps. Sequence 10 detector on Living Device.",
    requires: ["g1.fsm.need_state", "g1.seq.reg"],
    requiredDims: ["construct", "predict", "explain", "transfer"],
  },
  {
    id: "g1.seq.counter",
    title: "Binary counter",
    domainId: "sequential_timing",
    blurb: "Law: count edges with feedback on lamps. Count edges with feedback on Living Device.",
    requires: ["g1.seq.reg", "g1.seq.shift"],
    requiredDims: ["construct", "predict", "debug", "transfer"],
  },
  {
    id: "g1.path.alu",
    title: "ALU bit slice",
    domainId: "microarchitecture",
    blurb:
      "Law: one bit of arithmetic + mux select on the slice. One bit of arithmetic + mux select on Living Device.",
    requires: ["g1.bool.xor_arith", "g1.bool.mux"],
    requiredDims: ["construct", "predict", "debug", "transfer"],
  },
  {
    id: "g1.seq.setup_hold",
    title: "Setup and hold",
    domainId: "sequential_timing",
    blurb:
      "Law: setup and hold are the capture contract on edges. Setup and hold contract on Living Device.",
    requires: ["g1.seq.reg", "g1.seq.timing"],
    requiredDims: ["explain", "predict", "transfer"],
  },
  {
    id: "g1.path.hazard",
    title: "Pipeline hazard intuition",
    domainId: "microarchitecture",
    blurb:
      "Law: pipeline hazards priced in CPI — branch predictors are control-hazard depth. Pipeline hazards, bubbles, and branch-predict intuition on Living Device fabric.",
    requires: ["g1.path.alu"],
    requiredDims: ["recognize", "explain", "transfer"],
  },
];

export type CapsuleKind =
  | "commission"
  | "incident"
  | "black_box"
  | "retrofit"
  | "constraint"
  | "translation"
  | "design_review"
  | "static_cert";

/** Poly Bridge–style optional construction limits. */
export type ConstructionBudget = {
  /** Max logic gates (excludes I/O, LED, clock). */
  maxGates?: number;
  /** Soft area weight cap (NOT=1, NAND=2, …). */
  maxArea?: number;
  /** Soft critical-path delay proxy. */
  maxDelay?: number;
};

export type ChallengeCapsule = {
  id: string;
  title: string;
  kind: CapsuleKind;
  domainId: DomainId;
  skillIds: SkillId[];
  scaffold: ScaffoldLevel;
  /** World desire shown to the player. */
  desire: string;
  goal: string;
  blurb: string;
  seed?: string;
  /** Circuit check rows (living / construct). */
  inputs: string[];
  outputs: string[];
  rows: { in: Record<string, "0" | "1">; out: Record<string, "0" | "1"> }[];
  /** Prediction lock: learner commits before first sim after edit. */
  requirePrediction?: boolean;
  /** Static transfer prompt (Blueprint Desk). */
  blueprint?: {
    prompt: string;
    /** Free-response key phrases (lightweight auto-score). */
    keyPhrases: string[];
    minPhrases: number;
  };
  /** Optional part/area budget — structure must hold under the limit. */
  budget?: ConstructionBudget;
  hint?: string;
  reward: string;
  /** 1 easy … 5 hard — Quest chip */
  difficulty?: 1 | 2 | 3 | 4 | 5;
  /** Related capsules for concept graph */
  relatedIds?: string[];
};

/** Signal Foundry campaign capsules (Gate 1 vertical slice). */
export const SIGNAL_FOUNDRY: ChallengeCapsule[] = signalFoundryCapsuleRecords as ChallengeCapsule[];

export function domainById(id: string): Domain | undefined {
  return DOMAINS.find((d) => d.id === id);
}

export function skillById(id: string): AtomicSkill | undefined {
  return GATE1_SKILLS.find((s) => s.id === id);
}

export function capsuleById(id: string): ChallengeCapsule | undefined {
  return SIGNAL_FOUNDRY.find((c) => c.id === id);
}

export function capsulesForDomain(domainId: string): ChallengeCapsule[] {
  return SIGNAL_FOUNDRY.filter((c) => c.domainId === domainId);
}

/** Readiness thresholds (internal standard — not MIT’s grade cut). */
export const READINESS = {
  examOverall: 0.75,
  examDomainFloor: 0.65,
  internalTimed: 0.8,
  internalDomainFloor: 0.7,
  delayed: 0.75,
  productName: PLAYER_BRAND.name,
  disclaimer:
    "Internal MIT 6.1910–aligned readiness standard. Not MIT credit, approval, or endorsement.",
} as const;
