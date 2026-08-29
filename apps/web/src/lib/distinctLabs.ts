/**
 * Distinct mastery track — structurally unique labs, not domain-vocabulary reskins.
 * Used for post-spine drills and honest "how deep is the game" accounting.
 */
import { CERTIFICATION_CAPSULE_IDS } from "./campaignPaths";
import { CURRICULUM_STAGES } from "./curriculumStages";

export type DistinctLabFamily =
  | "gate"
  | "arith"
  | "mux"
  | "seq"
  | "fsm"
  | "memory"
  | "pipe"
  | "bus"
  | "cpu"
  | "cmos"
  | "timing"
  | "code";

export type DistinctLab = {
  id: string;
  family: DistinctLabFamily;
  /** Short mechanic label (EN). */
  mechanic: string;
  /** Why this is not a rename of another lab. */
  distinctBecause: string;
};

/**
 * Curated set of labs that teach a different circuit mechanic.
 * Prefer these for mastery drills; electives may still reuse AND-shaped truth tables.
 */
export const DISTINCT_LABS: readonly DistinctLab[] = [
  { id: "sf.blink", family: "gate", mechanic: "NOT", distinctBecause: "single-input invert" },
  { id: "sf.and", family: "gate", mechanic: "AND", distinctBecause: "2-input conjunction" },
  {
    id: "sf.or-cover",
    family: "gate",
    mechanic: "OR cover",
    distinctBecause: "OR as cover of minterms",
  },
  { id: "sf.xor2", family: "gate", mechanic: "XOR", distinctBecause: "parity / difference" },
  { id: "sf.xnor2", family: "gate", mechanic: "XNOR", distinctBecause: "equality" },
  {
    id: "sf.or-static",
    family: "gate",
    mechanic: "OR static",
    distinctBecause: "static OR truth before width",
  },
  { id: "sf.nand2", family: "gate", mechanic: "NAND", distinctBecause: "universal invert-and" },
  { id: "sf.nor2", family: "gate", mechanic: "NOR", distinctBecause: "universal invert-or" },
  { id: "sf.mux21", family: "mux", mechanic: "2:1 mux", distinctBecause: "select steering" },
  { id: "sf.demux12", family: "mux", mechanic: "1:2 demux", distinctBecause: "route one-to-many" },
  { id: "sf.dec24", family: "mux", mechanic: "2:4 decoder", distinctBecause: "one-hot decode" },
  {
    id: "sf.pri-enc",
    family: "mux",
    mechanic: "priority encode",
    distinctBecause: "highest-active index",
  },
  { id: "sf.half-add", family: "arith", mechanic: "half adder", distinctBecause: "sum+carry pair" },
  { id: "sf.full-add", family: "arith", mechanic: "full adder", distinctBecause: "3-input carry" },
  {
    id: "sf.add2",
    family: "arith",
    mechanic: "2-bit ripple",
    distinctBecause: "carry chain width",
  },
  { id: "sf.add-w4", family: "arith", mechanic: "4-bit ripple", distinctBecause: "wider carry" },
  {
    id: "sf.cla-idea",
    family: "arith",
    mechanic: "CLA G/P",
    distinctBecause: "generate/propagate",
  },
  {
    id: "sf.cmp-eq",
    family: "arith",
    mechanic: "equality",
    distinctBecause: "XNOR-reduce compare",
  },
  { id: "sf.cmp-gt", family: "arith", mechanic: "magnitude", distinctBecause: "A>B structure" },
  {
    id: "sf.alu-bit",
    family: "arith",
    mechanic: "ALU bit-slice",
    distinctBecause: "op mux on bit",
  },
  {
    id: "sf.alu-or",
    family: "arith",
    mechanic: "ALU OR/XOR path",
    distinctBecause: "bit-slice op select",
  },
  { id: "sf.alu-w4", family: "arith", mechanic: "4-bit ALU", distinctBecause: "width stamp" },
  { id: "sf.alu-w8", family: "arith", mechanic: "8-bit ALU", distinctBecause: "boss width" },
  { id: "sf.sr-nor", family: "seq", mechanic: "SR latch", distinctBecause: "cross-coupled hold" },
  {
    id: "sf.reg-hold",
    family: "seq",
    mechanic: "D register hold",
    distinctBecause: "edge sample holds",
  },
  {
    id: "sf.fsm-toggle",
    family: "seq",
    mechanic: "T flip-flop",
    distinctBecause: "toggle next-state",
  },
  {
    id: "sf.jk-ff",
    family: "seq",
    mechanic: "JK flip-flop",
    distinctBecause: "J/K next-state table",
  },
  { id: "sf.shift-reg", family: "seq", mechanic: "shift chain", distinctBecause: "serial shift" },
  {
    id: "sf.counter2",
    family: "seq",
    mechanic: "2-bit counter",
    distinctBecause: "binary count feedback",
  },
  { id: "sf.counter4", family: "seq", mechanic: "4-bit counter", distinctBecause: "wider count" },
  { id: "sf.ring3", family: "seq", mechanic: "ring counter", distinctBecause: "one-hot rotate" },
  {
    id: "sf.gray2",
    family: "seq",
    mechanic: "Gray counter",
    distinctBecause: "single-bit change count",
  },
  {
    id: "sf.edge-rise",
    family: "seq",
    mechanic: "rise detect",
    distinctBecause: "A ∧ ¬prev pulse",
  },
  {
    id: "sf.setup-live",
    family: "timing",
    mechanic: "setup window",
    distinctBecause: "live capture window",
  },
  {
    id: "sf.timing-delay",
    family: "timing",
    mechanic: "transport delay",
    distinctBecause: "timed inverter probe",
  },
  { id: "sf.fsm-door", family: "fsm", mechanic: "door FSM", distinctBecause: "state unlock story" },
  { id: "sf.seq-10", family: "fsm", mechanic: "sequence 10", distinctBecause: "Mealy detector" },
  { id: "sf.traffic", family: "fsm", mechanic: "traffic lights", distinctBecause: "phase decode" },
  {
    id: "sf.mem-bit",
    family: "memory",
    mechanic: "WE cell",
    distinctBecause: "write-enable storage",
  },
  {
    id: "sf.rom-lut",
    family: "memory",
    mechanic: "ROM/LUT",
    distinctBecause: "address→data table",
  },
  {
    id: "sf.reg-w4",
    family: "memory",
    mechanic: "regfile slice",
    distinctBecause: "multi-slot write",
  },
  {
    id: "sf.tag-hit",
    family: "memory",
    mechanic: "tag compare",
    distinctBecause: "cache hit structure",
  },
  {
    id: "sf.cache-hit",
    family: "memory",
    mechanic: "cache hit path",
    distinctBecause: "hit/miss lamps",
  },
  {
    id: "sf.ready-valid",
    family: "bus",
    mechanic: "ready/valid",
    distinctBecause: "handshake beat",
  },
  {
    id: "sf.handshake",
    family: "bus",
    mechanic: "skid/handshake",
    distinctBecause: "backpressure story",
  },
  { id: "sf.uart-shift", family: "bus", mechanic: "UART shift", distinctBecause: "serial frame" },
  {
    id: "sf.forward-mux",
    family: "pipe",
    mechanic: "forward mux",
    distinctBecause: "bypass select",
  },
  {
    id: "sf.load-use-stall",
    family: "pipe",
    mechanic: "load-use stall",
    distinctBecause: "bubble insert",
  },
  {
    id: "sf.pipe-hazard",
    family: "pipe",
    mechanic: "hazard desk",
    distinctBecause: "RAW/control CPI",
  },
  {
    id: "sf.branch-pc",
    family: "pipe",
    mechanic: "next-PC mux",
    distinctBecause: "taken vs sequential",
  },
  { id: "sf.stall-tax", family: "pipe", mechanic: "stall tax", distinctBecause: "CPI arithmetic" },
  {
    id: "sf.rv32i-sum",
    family: "cpu",
    mechanic: "Core lab sum",
    distinctBecause: "executable RV program",
  },
  {
    id: "sf.rv32i-build",
    family: "cpu",
    mechanic: "RV datapath build",
    distinctBecause: "structural CPU spine",
  },
  {
    id: "sf.cmos-inv",
    family: "cmos",
    mechanic: "CMOS inverter",
    distinctBecause: "complementary FETs",
  },
  {
    id: "sf.voltage",
    family: "cmos",
    mechanic: "valid levels",
    distinctBecause: "noise margin law",
  },
  {
    id: "sf.code-and",
    family: "code",
    mechanic: "CODE block AND",
    distinctBecause: "code↔gates bridge",
  },
  { id: "sf.pla-sop", family: "code", mechanic: "PLA/SOP", distinctBecause: "cover synthesis" },
  { id: "sf.kmap2", family: "code", mechanic: "K-map", distinctBecause: "grouping transfer" },
  {
    id: "sf.gate1-boss",
    family: "gate",
    mechanic: "NAND boss",
    distinctBecause: "cert static+living boss",
  },
  {
    id: "sf.path-synth",
    family: "code",
    mechanic: "path synth",
    distinctBecause: "end-of-path transfer",
  },
  { id: "sf.shift2", family: "seq", mechanic: "shift boss", distinctBecause: "stage-1 boss" },
  {
    id: "sf.two-ff",
    family: "seq",
    mechanic: "2-FF sync",
    distinctBecause: "async→sync lag one edge",
  },
  {
    id: "sf.setup-hold",
    family: "timing",
    mechanic: "setup/hold desk",
    distinctBecause: "static timing transfer",
  },
  {
    id: "sf.meta-sync",
    family: "timing",
    mechanic: "metastability sync",
    distinctBecause: "2-FF CDC intuition",
  },
  {
    id: "sf.mutex-light",
    family: "fsm",
    mechanic: "mutex",
    distinctBecause: "mutual exclusion lamps",
  },
  {
    id: "sf.regfile2",
    family: "memory",
    mechanic: "2-slot regfile",
    distinctBecause: "write-port decode",
  },
  {
    id: "sf.fp-order",
    family: "arith",
    mechanic: "float order desk",
    distinctBecause: "IEEE compare transfer",
  },
  {
    id: "sf.datapath1",
    family: "cpu",
    mechanic: "single-cycle map",
    distinctBecause: "datapath structure",
  },
  { id: "sf.wb-mux", family: "cpu", mechanic: "writeback mux", distinctBecause: "WB path select" },
  {
    id: "sf.rv-decode",
    family: "cpu",
    mechanic: "RV decode",
    distinctBecause: "opcode decode slice",
  },
  {
    id: "sf.rv-explain",
    family: "cpu",
    mechanic: "RV explain",
    distinctBecause: "oral datapath transfer",
  },
  {
    id: "sf.cpi-reflect",
    family: "pipe",
    mechanic: "CPI reflect",
    distinctBecause: "CPI equation transfer",
  },
  {
    id: "sf.x86-micro",
    family: "cpu",
    mechanic: "x86 micro",
    distinctBecause: "path skin micro-op",
  },
  {
    id: "sf.t-ff",
    family: "seq",
    mechanic: "T FF atom",
    distinctBecause: "toggle cell for counters",
  },
  { id: "sf.d-latch", family: "seq", mechanic: "D latch", distinctBecause: "level-sensitive hold" },
  {
    id: "sf.sipo2",
    family: "seq",
    mechanic: "SIPO shift",
    distinctBecause: "serial-in parallel-out",
  },
  { id: "sf.por-sync", family: "seq", mechanic: "POR sync", distinctBecause: "reset release 2-FF" },
] as const;

/** Default rail set: full unlocks minus archive electives. */
export function defaultUnlockedCapsuleIds(unlocked: ReadonlySet<string>): Set<string> {
  const out = new Set<string>();
  for (const id of unlocked) {
    if (!isArchiveLab(id)) out.add(id);
  }
  return out;
}

const DISTINCT_IDS = new Set(DISTINCT_LABS.map((l) => l.id));

export function isDistinctLab(id: string | null | undefined): boolean {
  return !!id && DISTINCT_IDS.has(id);
}

/**
 * Bulk elective / domain-vocabulary reskin — keep openable, hide from default rail.
 * Cert spine + distinct mastery are never archive. Stage labPath ids must stay in DISTINCT_LABS.
 */
export function isArchiveLab(id: string | null | undefined): boolean {
  if (!id) return false;
  if (isDistinctLab(id)) return false;
  if ((CERTIFICATION_CAPSULE_IDS as readonly string[]).includes(id)) return false;
  return id.startsWith("sf.");
}

export function distinctLabById(id: string): DistinctLab | undefined {
  return DISTINCT_LABS.find((l) => l.id === id);
}

/** Ordered mastery path: cert spine → stage labPaths (deduped) → remaining distinct labs. */
export function distinctMasteryPath(): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const push = (id: string) => {
    if (seen.has(id) || !DISTINCT_IDS.has(id)) return;
    seen.add(id);
    out.push(id);
  };
  for (const id of CERTIFICATION_CAPSULE_IDS) push(id);
  for (const st of CURRICULUM_STAGES) {
    for (const id of st.labPath) push(id);
  }
  for (const lab of DISTINCT_LABS) push(lab.id);
  return out;
}

/** Next incomplete distinct lab after current (or first incomplete). */
export function nextDistinctLab(
  completed: readonly string[],
  fromId?: string | null,
): string | null {
  const done = new Set(completed);
  const path = distinctMasteryPath();
  if (fromId) {
    const i = path.indexOf(fromId);
    if (i >= 0) {
      for (let j = i + 1; j < path.length; j++) {
        const id = path[j]!;
        if (!done.has(id)) return id;
      }
    }
  }
  return path.find((id) => !done.has(id)) ?? null;
}

export function distinctMasteryProgress(completed: readonly string[]): {
  done: number;
  total: number;
  nextId: string | null;
  complete: boolean;
} {
  const path = distinctMasteryPath();
  const doneSet = new Set(completed);
  const done = path.filter((id) => doneSet.has(id)).length;
  const nextId = path.find((id) => !doneSet.has(id)) ?? null;
  return { done, total: path.length, nextId, complete: done >= path.length };
}

/** Family coverage counts for weak-domain drills. */
export function distinctFamilyCoverage(
  completed: readonly string[],
): Record<DistinctLabFamily, number> {
  const done = new Set(completed);
  const out: Record<DistinctLabFamily, number> = {
    gate: 0,
    arith: 0,
    mux: 0,
    seq: 0,
    fsm: 0,
    memory: 0,
    pipe: 0,
    bus: 0,
    cpu: 0,
    cmos: 0,
    timing: 0,
    code: 0,
  };
  for (const lab of DISTINCT_LABS) {
    if (done.has(lab.id)) out[lab.family] += 1;
  }
  return out;
}

/** Home / exam specialty picks: distinct mastery only (no archive reskin wall). */
export function homeSpecialtyLabs(limit = 12): DistinctLab[] {
  const out: DistinctLab[] = [];
  const seen = new Set<string>();
  for (const id of distinctMasteryPath()) {
    if (seen.has(id)) continue;
    const lab = distinctLabById(id);
    if (!lab) continue;
    seen.add(id);
    out.push(lab);
    if (out.length >= Math.max(1, Math.min(48, limit | 0))) break;
  }
  return out;
}

/** Filter mission ids to non-archive (distinct + cert). */
export function filterDistinctMissionIds(ids: readonly string[]): string[] {
  return ids.filter((id) => !isArchiveLab(id));
}
