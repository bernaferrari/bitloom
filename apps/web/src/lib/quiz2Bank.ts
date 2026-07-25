/**
 * Path / Gate-2 style practice (post-cert). Not MIT questions.
 */
import { scoreQuizAnswer, pathHeldOutQuiz, type QuizItem } from "./quiz1Bank";
import { READINESS } from "./foundryCurriculum";

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PATH_POOL: (Omit<QuizItem, "id"> & { bankId: string })[] = [
  {
    domainId: "microarchitecture",
    bankId: "path.alu_bit",
    prompt: "One-bit ALU on Living Device: write Y when OP selects A⊕B vs pass-B. Name the mux select story.",
    keyPhrases: ["xor", "pass-b", "mux select", "op bit", "sum bit"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.tmin",
    prompt: "Minimum clock period on Living Device: state the inequality with t_clk-q, t_pdmax, and t_setup.",
    keyPhrases: ["clock period", "clk-to-q", "setup time", "combinational delay", "critical path"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.hold_fast",
    prompt: "Hold time failure on Living Device: is the path too fast or too slow? Which delay helps hold?",
    keyPhrases: ["too fast", "hold time", "contamination delay", "min delay", "clk-to-q"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.load_use",
    prompt: "Load-use hazard on Living Device: which stages conflict and what is one fix?",
    keyPhrases: ["load-use", "data hazard", "stall bubble", "forwarding", "mem stage"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.rv_fetch",
    prompt: "Why does RV32I fetch stay simple compared to x86 on Living Device?",
    keyPhrases: ["fixed length", "32-bit", "variable length", "decode complexity", "prefix"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.mealy_moore",
    prompt: "Mealy vs Moore on Living Device: which can change output in the same cycle as an input change?",
    keyPhrases: ["mealy", "same cycle", "moore", "state only", "input path"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.mux21",
    prompt: "2:1 mux equation Y(S,A,B) on Living Device — name select and data product terms.",
    keyPhrases: ["select", "and-or", "not s", "data a", "data b"],
    minPhrases: 3,
    difficulty: 1,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.cpi_data",
    prompt: "CPI rose on pipe5 load-use on Living Device — data or control hazard primary, and why?",
    keyPhrases: ["data hazard", "load-use", "stall", "cpi", "forwarding limit"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.nand_series",
    prompt: "Static CMOS NAND2 on Living Device: series or parallel nMOS? When is the output driven low?",
    keyPhrases: ["series nmos", "both inputs", "driven low", "parallel pmos", "pull-down"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.majority",
    prompt: "Majority(A,B,C) as SOP on Living Device — name the three pairwise product terms.",
    keyPhrases: ["a and b", "a and c", "b and c", "majority", "sum-of-products"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.two_flop",
    prompt: "Why does a two-flop synchronizer reduce metastability risk at a clock-domain crossing on Living Device?",
    keyPhrases: ["metastability", "second sample", "async input", "mtbf", "destination clock"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "fsm",
    bankId: "path.one_hot",
    prompt: "Why is multi-hot illegal for one-hot traffic lamp outputs on Living Device?",
    keyPhrases: ["one-hot", "exactly one", "multi-hot", "mutex", "illegal encoding"],
    minPhrases: 3,
    difficulty: 2,
  },

  {
    domainId: "boolean_algebra",
    bankId: "path.static1_hazard",
    prompt: "Static-1 hazard on Living Device: name the momentary glitch while F should stay 1, and the consensus/cover fix in SOP.",
    keyPhrases: ["static-1", "momentary", "glitch", "consensus", "cover", "sop"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.static0_hazard",
    prompt: "Static-0 hazard on Living Device: how is it dual to static-1, and what POS/dual-cover intuition removes a momentary 1?",
    keyPhrases: ["static-0", "dual", "pos", "momentary", "cover", "glitch"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.dynamic_hazard",
    prompt: "Dynamic hazard on Living Device: how does a multi-path race make a 0→1→0 blip while steady F is constant?",
    keyPhrases: ["dynamic hazard", "multi-path", "race", "blip", "steady", "timing"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.tri_state_bus",
    prompt: "Tri-state bus on Living Device: what four-state value is a disabled driver, and what do two opposite enables read as?",
    keyPhrases: ["tri-state", "high-z", "float", "enable", "contention", "x fight"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.open_drain_pullup",
    prompt: "Open-drain + pull-up on Living Device: name idle level, sink-to-0, and why the shared line is wired-AND.",
    keyPhrases: ["open-drain", "pull-up", "idle high", "wired-and", "sink", "0 dominates"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.noise_fanout",
    prompt: "Noise margins and fanout on Living Device: define NMH/NML with VOH/VIH/VIL/VOL and why load can break legal levels.",
    keyPhrases: ["noise margin", "nmh", "nml", "fanout", "vih", "voh"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.branch_predict",
    prompt: "Branch prediction on Living Device: how does it cut control-hazard CPI, and what do you still pay on a mispredict?",
    keyPhrases: ["branch predict", "control hazard", "cpi", "mispredict", "bubble", "flush"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.dont_care_cover",
    prompt: "Don't-care entries on Living Device K-maps: how can X entries enlarge a consensus cover without forcing output 1?",
    keyPhrases: ["don't care", "k-map", "cover", "enlarge", "optional 1", "minimize"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.majority_sop",
    prompt: "3-input majority on Living Device: name the SOP cover (three pairwise products) and why it votes two-of-three.",
    keyPhrases: ["majority", "two of three", "sop", "pairwise", "vote", "product"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.gray_async",
    prompt: "Gray codes on Living Device async interfaces: why single-bit changes beat binary counters across clock domains?",
    keyPhrases: ["gray", "one bit", "async", "clock domain", "metastab", "counter"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "memory_systems",
    bankId: "path.amat_miss",
    prompt: "AMAT on Living Device: write AMAT in terms of hit time, miss rate, and miss penalty — and name one knob that lowers it.",
    keyPhrases: ["amat", "hit time", "miss rate", "miss penalty", "cache", "lower"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.writeback_mux",
    prompt: "Single-cycle writeback on Living Device: what does the WD mux select between, and which control bit steers it?",
    keyPhrases: ["writeback", "mux", "memtoreg", "alu", "memory", "wd"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.forward_ex",
    prompt: "EX-EX forwarding on Living Device: when can you bypass register file writeback, and what hazard does that cut?",
    keyPhrases: ["forwarding", "bypass", "data hazard", "ex", "writeback", "stall"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.cdc_twoflop",
    prompt: "Clock-domain crossing on Living Device: why does a two-flop synchronizer reduce metastability risk on a single-bit async input?",
    keyPhrases: ["two-flop", "synchronizer", "metastability", "clock domain", "async", "cdc"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.contamination_hold",
    prompt: "Contamination delay on Living Device: how does t_cd (or t_clk-q min) protect hold time on a short path?",
    keyPhrases: ["contamination", "hold time", "min delay", "clk-to-q", "short path", "t_cd"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "interconnect",
    bankId: "path.ready_valid",
    prompt: "Ready/valid handshake on Living Device: when does a transfer fire, and what does backpressure mean if ready stays 0?",
    keyPhrases: ["ready", "valid", "handshake", "transfer", "backpressure", "fire"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.handshake_stall",
    prompt: "Valid without ready on Living Device: who waits, and why is that not the same as a pipeline data hazard?",
    keyPhrases: ["valid", "ready", "stall", "producer", "consumer", "backpressure"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.cache_tag_hit",
    prompt: "Cache tag hit on Living Device: what must match besides the tag, and what is a compulsory miss?",
    keyPhrases: ["tag", "hit", "valid", "compulsory", "miss", "cache"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.uart_shift",
    prompt: "UART-style shift link on Living Device: name start/stop framing and why sampling sits away from the edge.",
    keyPhrases: ["uart", "start", "stop", "shift", "sample", "framing"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "cmos",
    bankId: "path.cmos_complement",
    prompt: "Complementary CMOS on Living Device: why does a static CMOS gate need a pull-up network dual to the pull-down, and what level fights if both conduct?",
    keyPhrases: ["complementary", "pull-up", "pull-down", "dual", "static cmos", "fight", "x"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.cmos_ratioed",
    prompt: "Ratioed pseudo-nMOS on Living Device: what sets VOL, and why is that weaker than complementary CMOS for noise margins?",
    keyPhrases: ["ratioed", "pseudo-nmos", "vol", "pull-up", "noise margin", "weak"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "cmos",
    bankId: "path.cmos_pass",
    prompt: "Pass-transistor / transmission gate on Living Device: name one level-restoring problem of a single nMOS pass and how a transmission gate helps.",
    keyPhrases: ["pass transistor", "transmission gate", "threshold drop", "restore", "nmos", "full swing"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.bus_enable_onehot",
    prompt: "Shared bus enables on Living Device: why must tri-state enables be one-hot at the protocol level, and what four-state value is a fight?",
    keyPhrases: ["tri-state", "enable", "one-hot", "contention", "x", "bus"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "computer_org",
    bankId: "path.single_cycle_map",
    prompt: "Single-cycle datapath on Living Device: name what PC addresses, what IMEM returns, and when WB writes rd — one thing this map is NOT vs a gate-level core.",
    keyPhrases: ["pc", "imem", "regfile", "writeback", "single-cycle", "not gate-level"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.cpi_ideal",
    prompt: "Ideal single-cycle CPI on Living Device: why is CPI≈1 before hazards, and which tax first breaks that story?",
    keyPhrases: ["cpi", "single-cycle", "hazard", "stall", "ideal", "one"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.next_pc_steer",
    prompt: "Next-PC steer on Living Device: when does the branch path win over PC+4, and what control signal names that choice?",
    keyPhrases: ["next-pc", "branch", "pc+4", "mux", "taken", "control"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.code_is_structure",
    prompt: "Code-is-structure on Living Device: why do pin moves follow the expression, and what honesty check still runs on lamps after elaborate?",
    keyPhrases: ["code", "structure", "pins", "elaborate", "lamps", "predict"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "memory_systems",
    bankId: "path.regfile_we",
    prompt: "Regfile write enable on Living Device: when does rd update, and what must stay stable through the write window?",
    keyPhrases: ["write enable", "rd", "regfile", "stable", "write", "clock"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.compulsory_miss",
    prompt: "Compulsory cache miss on Living Device: why does the first reference miss even with a perfect predictor of reuse, and what fills after?",
    keyPhrases: ["compulsory", "miss", "cold", "first", "fill", "cache"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.mem_bit_we",
    prompt: "Bit-cell WE on Living Device: what happens when WE=0 vs WE=1, and why is that the atom under regfiles and SRAMs?",
    keyPhrases: ["we", "hold", "write", "bit cell", "memory", "store"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.onehot_illegal",
    prompt: "One-hot FSM outputs on Living Device: why is multi-hot illegal for mutex/SAFE lamps, and what does that buy in decoding?",
    keyPhrases: ["one-hot", "multi-hot", "illegal", "mutex", "decode", "safe"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "combinational_hdl",
    bankId: "path.kmap_cover",
    prompt: "K-map cover on Living Device: why do largest power-of-two groups win, and how can a don't-care enlarge a consensus cover?",
    keyPhrases: ["k-map", "power-of-two", "cover", "don't care", "consensus", "minimize"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.pla_and_or",
    prompt: "PLA planes on Living Device: name the AND plane vs OR plane roles, and why SOP maps cleanly onto that fabric.",
    keyPhrases: ["pla", "and plane", "or plane", "sop", "product", "sum"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.mux_select",
    prompt: "2:1 mux on Living Device: write Y in terms of S,A,B product terms, and say why select is control not data.",
    keyPhrases: ["mux", "select", "product", "control", "data", "y"],
    minPhrases: 3,
    difficulty: 1,
  },


  {
    domainId: "fsm",
    bankId: "path.mealy_glitch",
    prompt: "Mealy output glitch on Living Device: why can Y change in the same cycle as an input, and when would you prefer Moore?",
    keyPhrases: ["mealy", "moore", "same cycle", "glitch", "input", "state"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.mutex_onehot",
    prompt: "Mutex SAFE lamp on Living Device: what one-hot invariant keeps both grants off, and what multi-hot means as a bug?",
    keyPhrases: ["mutex", "one-hot", "safe", "grant", "multi-hot", "illegal"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.setup_window",
    prompt: "Setup window on Living Device: state the inequality with t_clk-q, t_pdmax, and t_setup, and name what violates it.",
    keyPhrases: ["setup", "clk-to-q", "combinational", "period", "violate", "critical path"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "combinational_hdl",
    bankId: "path.cla_vs_ripple",
    prompt: "CLA vs ripple on Living Device: what does generate/propagate buy versus a pure ripple chain, and what still limits clock period?",
    keyPhrases: ["cla", "ripple", "generate", "propagate", "carry", "critical path"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.demorgan_push",
    prompt: "De Morgan on Living Device: rewrite NOT(A OR B) with only AND/NOT, and name why bubble-pushing preserves the law on lamps.",
    keyPhrases: ["de morgan", "not", "and", "or", "bubble", "push"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.karnaugh_group",
    prompt: "Karnaugh grouping on Living Device: why must groups be power-of-two and adjacent, and how does that become a simpler SOP?",
    keyPhrases: ["karnaugh", "power-of-two", "adjacent", "sop", "group", "simplify"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.branch_resolve",
    prompt: "Branch resolve timing on Living Device: when is the taken path known relative to decode, and what CPI tax remains on a mispredict?",
    keyPhrases: ["branch", "resolve", "decode", "mispredict", "cpi", "redirect"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "microarchitecture",
    bankId: "path.branch_delay_cost",
    prompt: "Branch delay cost on Living Device: what work is wasted between predict and resolve, and how does a delay slot or flush change the CPI story?",
    keyPhrases: ["branch", "delay", "flush", "resolve", "cpi", "bubble", "predict"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.hold_short_path",
    prompt: "Hold-time short path on Living Device: why can a too-fast path corrupt the next flop, and which delay (t_cd / min clk-to-q) helps?",
    keyPhrases: ["hold", "short path", "contamination", "min delay", "clk-to-q", "corrupt"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "microarchitecture",
    bankId: "path.scoreboard_intro",
    prompt: "Scoreboard intro on Living Device: what structural/WAR/WAW hazards does a scoreboard track that simple forwarding does not fully remove?",
    keyPhrases: ["scoreboard", "war", "waw", "structural", "hazard", "forwarding"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.tomasulo_tag",
    prompt: "Tomasulo tag rename on Living Device: how do reservation-station tags remove WAW/WAR name dependence without waiting for the register file?",
    keyPhrases: ["tomasulo", "tag", "rename", "waw", "war", "reservation"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.mesi_intro",
    prompt: "MESI intro on Living Device: name what Modified/Exclusive/Shared/Invalid mean for a cache line, and why writeback is needed on Modified.",
    keyPhrases: ["mesi", "modified", "exclusive", "shared", "invalid", "writeback"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.tlb_page",
    prompt: "TLB vs page table on Living Device: what does a TLB hit avoid, and what must happen on a TLB miss before the data cache access?",
    keyPhrases: ["tlb", "page table", "hit", "miss", "translate", "vpn"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.exception_epc",
    prompt: "Exception/EPC on Living Device: what is saved so the handler can resume, and why is that different from an ordinary branch?",
    keyPhrases: ["exception", "epc", "handler", "resume", "branch", "precise"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "memory_systems",
    bankId: "path.set_assoc_am",
    prompt: "Set-associative AMAT on Living Device: how do set size, miss rate, and miss penalty trade off against fully associative and direct-mapped?",
    keyPhrases: ["set", "associative", "amat", "miss", "direct", "mapped"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.write_policy",
    prompt: "Write-through vs write-back on Living Device: which needs a dirty bit, and when does write-allocate change the miss path?",
    keyPhrases: ["write-through", "write-back", "dirty", "write-allocate", "miss"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.page_fault",
    prompt: "Page fault on Living Device: what does the OS restore after a TLB miss walks to an invalid PTE, and why is that slower than a cache miss?",
    keyPhrases: ["page fault", "tlb", "pte", "os", "virtual", "miss"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.harvard_vs_vn",
    prompt: "Harvard vs von Neumann on Living Device: what concurrent access does a split I/D path enable that a unified memory bus does not?",
    keyPhrases: ["harvard", "von neumann", "instruction", "data", "bus", "concurrent"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.btb_ras",
    prompt: "BTB and RAS on Living Device: what does a branch-target buffer cache, and why does a return-address stack help call/return pairs beyond a plain BTB?",
    keyPhrases: ["btb", "ras", "return", "target", "call", "predict"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.ooo_rob",
    prompt: "Out-of-order ROB on Living Device: what does a reorder buffer commit in program order, and how does that enable precise exceptions after speculative execute?",
    keyPhrases: ["reorder", "rob", "commit", "precise", "exception", "speculative"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "memory_systems",
    bankId: "path.three_c_miss",
    prompt: "3C misses on Living Device: name compulsory, capacity, and conflict misses, and which one set-associativity most directly reduces.",
    keyPhrases: ["compulsory", "capacity", "conflict", "miss", "associativ"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.lru_replace",
    prompt: "LRU replacement on Living Device: what does least-recently-used track in a set, and how does a poor policy inflate conflict misses?",
    keyPhrases: ["lru", "replace", "recent", "conflict", "set", "miss"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "interconnect",
    bankId: "path.ready_valid_bp",
    prompt: "Ready/valid backpressure on Living Device: who stalls when ready is low, and how does that differ from dropping beats on a plain wire?",
    keyPhrases: ["ready", "valid", "backpressure", "stall", "beat", "handshake"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.credit_flow",
    prompt: "Credit-based flow control on Living Device: what does a credit count represent, and why can it avoid deadlock better than unbounded buffering?",
    keyPhrases: ["credit", "flow", "buffer", "deadlock", "count", "backpressure"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "interconnect",
    bankId: "path.bus_fight_x",
    prompt: "Bus fight X on Living Device: when two drivers force opposite values, what four-state result should you see, and how does open-drain change the story?",
    keyPhrases: ["fight", "x", "driver", "open-drain", "tri-state", "four-state"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.ratioed_logic",
    prompt: "Ratioed logic on Living Device: why does a weak pull-up / strong pull-down ratio matter for a correct '0', and what static power cost appears?",
    keyPhrases: ["ratioed", "pull-up", "pull-down", "weak", "strong", "static"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "cmos",
    bankId: "path.tgate_pass",
    prompt: "Transmission-gate pass on Living Device: what levels does a full TG pass that an nMOS-only pass transistor distorts, and why?",
    keyPhrases: ["transmission", "pass", "nmos", "level", "full", "distort"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.static_discipline",
    prompt: "Static discipline on Living Device: how do VIL/VIH and VOL/VOH noise margins keep a chain of gates restoring valid logic levels?",
    keyPhrases: ["static discipline", "vil", "vih", "vol", "voh", "noise"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.four_state_xz",
    prompt: "Four-state X/Z on Living Device: what does X mean vs Z on a net, and which one is a fight versus undriven silence?",
    keyPhrases: ["four-state", "x", "z", "fight", "undriven", "silence"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.onehot_illegal",
    prompt: "One-hot illegal codes on Living Device: why must an FSM define behavior for multi-hot or all-zero encodings, and what fails if it does not?",
    keyPhrases: ["one-hot", "illegal", "multi-hot", "encoding", "fsm", "safe"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.async_gray",
    prompt: "Async Gray counters on Living Device: why does Gray coding reduce multi-bit glitches on asynchronous domain crossings versus binary?",
    keyPhrases: ["gray", "async", "glitch", "binary", "crossing", "bit"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.fence_order",
    prompt: "Fence / memory ordering on Living Device: what does a fence force about prior loads/stores before later ops become visible, and why do relaxed cores need it?",
    keyPhrases: ["fence", "order", "load", "store", "visible", "relax"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.latch_infer",
    prompt: "Latch inference on Living Device: what incomplete if/case assignment in combo HDL creates a latch, and why is that usually a bug in a pure combo block?",
    keyPhrases: ["latch", "infer", "if", "case", "combo", "assign"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "computer_org",
    bankId: "path.multicycle_cpi",
    prompt: "Multicycle CPI on Living Device: why can average CPI exceed 1 even without hazards, and what does a long memory step cost?",
    keyPhrases: ["multicycle", "cpi", "memory", "step", "average", "cycle"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.isa_vs_micro",
    prompt: "ISA vs microarchitecture on Living Device: what does the ISA promise to software, and what may two cores change underneath without breaking binaries?",
    keyPhrases: ["isa", "microarchitecture", "software", "binary", "promise", "implement"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.clk_skew_budget",
    prompt: "Clock skew budget on Living Device: how does useful skew tighten or relax setup on a path, and what hold risk appears?",
    keyPhrases: ["skew", "setup", "hold", "clock", "budget", "path"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "computer_org",
    bankId: "path.bus_vs_network",
    prompt: "Bus vs point-to-point on Living Device: what concurrency and arbitration problems appear on a shared bus that dedicated links avoid?",
    keyPhrases: ["bus", "shared", "arbitrat", "point-to-point", "concurrent", "link"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.mmio_vs_dma",
    prompt: "MMIO vs DMA on Living Device: who moves the bytes, and why can DMA free the CPU while still needing coherent visibility?",
    keyPhrases: ["mmio", "dma", "cpu", "bytes", "coherent", "device"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "cmos",
    bankId: "path.domino_logic",
    prompt: "Domino CMOS on Living Device: what precharge/evaluate phases do, and why a keeper or dual-rail often appears.",
    keyPhrases: ["domino", "precharge", "evaluate", "keeper", "dynamic", "cmos"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "cmos",
    bankId: "path.stack_body_effect",
    prompt: "Series stack body effect on Living Device: why stacked nMOS raise Vth/resistance and slow the pull-down.",
    keyPhrases: ["stack", "body", "vth", "series", "nmos", "slow"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.restoration_gain",
    prompt: "Restoration and gain on Living Device: how a gate with gain cleans a degraded level back into a valid digital rail.",
    keyPhrases: ["restor", "gain", "degraded", "valid", "rail", "digital"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.delay_uncertainty",
    prompt: "Delay uncertainty on Living Device: name two sources (process/voltage/temperature or data-dependent) that stretch timing margins.",
    keyPhrases: ["delay", "uncertainty", "process", "voltage", "temperature", "margin"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.skid_buffer",
    prompt: "Skid buffer on Living Device: how an extra registered slot preserves ready/valid throughput when downstream stalls.",
    keyPhrases: ["skid", "buffer", "ready", "valid", "stall", "throughput"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "interconnect",
    bankId: "path.cdc_fifo",
    prompt: "Async FIFO CDC on Living Device: why Gray pointers cross domains and what still fails if reset is not synchronized.",
    keyPhrases: ["fifo", "cdc", "gray", "pointer", "async", "reset"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.priority_case",
    prompt: "Priority case on Living Device: how casex/casez or if-else priority encodes don't-cares, and what X-pessimism risk remains in sim.",
    keyPhrases: ["priority", "case", "dont-care", "x", "sim", "encode"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.fsm_encoding_area",
    prompt: "FSM encoding area/speed on Living Device: trade one-hot vs binary for next-state logic size versus flops.",
    keyPhrases: ["one-hot", "binary", "encoding", "flop", "next-state", "area"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "combinational_hdl",
    bankId: "path.generate_for_loop",
    prompt: "Generate for-loop on Living Device: what must stay constant across iterations when you stamp N identical bit-slices, and what breaks parameterization?",
    keyPhrases: ["generate", "for", "parameter", "slice", "identical", "width"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "fsm",
    bankId: "path.fsm_reset_safe",
    prompt: "FSM reset-safe on Living Device: why must async reset release be synchronized, and what illegal state risk remains if next-state ignores reset recovery?",
    keyPhrases: ["reset", "async", "synchron", "illegal", "next-state", "fsm"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "cmos",
    bankId: "path.miller_cap",
    prompt: "Miller capacitance on Living Device: why gate-drain C multiplies under voltage gain and slows a CMOS inverter edge.",
    keyPhrases: ["miller", "capacitance", "gain", "gate-drain", "slow", "inverter"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.synchronous_discipline",
    prompt: "Synchronous discipline on Living Device: what single clock edge assumption lets us ignore most analog hazards between flops?",
    keyPhrases: ["synchronous", "clock", "edge", "flop", "hazard", "analog"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.elastic_buffer",
    prompt: "Elastic buffer on Living Device: how ready/valid decoupling absorbs burstiness without dropping beats when average rates match.",
    keyPhrases: ["elastic", "buffer", "ready", "valid", "burst", "rate"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.blocking_vs_nba",
    prompt: "Blocking vs nonblocking on Living Device: when does = vs <= in RTL sim create race X that synthesis will not show?",
    keyPhrases: ["blocking", "nonblocking", "race", "sim", "synthesis", "rtl"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "microarchitecture",
    bankId: "path.superscalar_issue",
    prompt: "Superscalar issue on Living Device: what limits issuing N ops/cycle beyond fetch bandwidth (dependencies, ports, decode width)?",
    keyPhrases: ["superscalar", "issue", "depend", "port", "decode", "fetch"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.reservation_station",
    prompt: "Reservation station on Living Device: what waits in a station until operands arrive, and how does that enable out-of-order issue?",
    keyPhrases: ["reservation", "station", "operand", "out-of-order", "issue", "wait"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.store_buffer",
    prompt: "Store buffer on Living Device: why can a store complete to the buffer before cache, and what load-store forwarding risk appears?",
    keyPhrases: ["store buffer", "cache", "forward", "load", "complete", "order"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.ecall_privilege",
    prompt: "ecall/privilege on Living Device: what changes when user code traps to a higher privilege, and what must the handler restore?",
    keyPhrases: ["ecall", "privilege", "trap", "handler", "user", "restore"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "microarchitecture",
    bankId: "path.mem_disambig",
    prompt: "Memory disambiguation on Living Device: when can a load safely bypass an earlier store, and what happens on an address conflict?",
    keyPhrases: ["disambigu", "load", "store", "bypass", "address", "conflict"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.rob_retire",
    prompt: "ROB retire on Living Device: what does in-order retire buy for precise exceptions after out-of-order execute?",
    keyPhrases: ["rob", "retire", "in-order", "precise", "exception", "out-of-order"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.snoop_vs_directory",
    prompt: "Snoop vs directory coherence on Living Device: how does a directory avoid broadcasting every miss on a large multi-core?",
    keyPhrases: ["snoop", "directory", "coherence", "broadcast", "miss", "multi-core"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.csr_interrupt",
    prompt: "CSR/interrupt on Living Device: what control-status state a handler reads/writes, and why masking matters before nested interrupts.",
    keyPhrases: ["csr", "interrupt", "handler", "mask", "status", "nested"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "microarchitecture",
    bankId: "path.ilp_vs_tlp",
    prompt: "ILP vs TLP on Living Device: what kind of parallelism superscalar/OoO extracts inside one thread versus multi-thread/core scaling?",
    keyPhrases: ["ilp", "tlp", "superscalar", "thread", "parallel", "core"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.simd_lane",
    prompt: "SIMD lane on Living Device: how one instruction steers many data lanes, and what happens on a divergent mask/predicate?",
    keyPhrases: ["simd", "lane", "vector", "mask", "instruction", "data"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.amo_lrsc",
    prompt: "AMO vs LR/SC on Living Device: what atomic read-modify-write guarantees, and how load-reserved/store-conditional detects interference?",
    keyPhrases: ["amo", "lr", "sc", "atomic", "reserved", "interfere"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.false_sharing",
    prompt: "False sharing on Living Device: why two cores writing different fields of one cache line thrash coherence without true data sharing.",
    keyPhrases: ["false sharing", "cache line", "coherence", "core", "thrash", "write"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.mshr_miss",
    prompt: "MSHR on Living Device: what outstanding miss status holding tracks, and how it enables hit-under-miss / miss-under-miss.",
    keyPhrases: ["mshr", "miss", "outstanding", "hit-under-miss", "status", "track"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.syscall_trap",
    prompt: "Syscall trap on Living Device: what the OS must save/restore across a syscall, and how that differs from a plain function call.",
    keyPhrases: ["syscall", "trap", "os", "save", "restore", "call"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "microarchitecture",
    bankId: "path.tournament_predict",
    prompt: "Tournament predictor on Living Device: what local vs global histories compete, and how a chooser picks the winner each branch?",
    keyPhrases: ["tournament", "local", "global", "chooser", "branch", "predict"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.uop_cache",
    prompt: "Micro-op cache on Living Device: what decoded uops it stores to skip front-end decode, and when a miss still costs decode width?",
    keyPhrases: ["micro-op", "uop", "cache", "decode", "front-end", "miss"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.prefetch_stream",
    prompt: "Stream prefetch on Living Device: what pattern triggers a prefetcher, and how can over-prefetch hurt bandwidth/cache pollution?",
    keyPhrases: ["prefetch", "stream", "pattern", "bandwidth", "pollution", "cache"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.victim_cache",
    prompt: "Victim cache on Living Device: what recently evicted lines it holds, and which miss class (conflict) it most helps?",
    keyPhrases: ["victim", "cache", "evict", "conflict", "miss", "line"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.vliw_bundle",
    prompt: "VLIW bundle on Living Device: who finds independent ops at compile time, and what NOPs pad when ILP is insufficient?",
    keyPhrases: ["vliw", "bundle", "compile", "independent", "nop", "ilp"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "microarchitecture",
    bankId: "path.indirect_branch",
    prompt: "Indirect branch on Living Device: why BTB/target predictors struggle more than conditional predictors, and what a return-address stack (RAS) specializes in.",
    keyPhrases: ["indirect", "branch", "btb", "target", "ras", "return"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.write_combining",
    prompt: "Write combining on Living Device: how combining stores to the same line reduces bus traffic, and what ordering risk appears before a fence.",
    keyPhrases: ["write combining", "store", "line", "bus", "order", "fence"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.capacity_miss",
    prompt: "Capacity miss on Living Device: how it differs from compulsory and conflict misses, and what working-set growth does to miss rate.",
    keyPhrases: ["capacity", "compulsory", "conflict", "working set", "miss", "rate"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.critical_word",
    prompt: "Critical-word-first on Living Device: why the requested word returns before the full line fill completes a miss.",
    keyPhrases: ["critical word", "first", "miss", "line", "fill", "return"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.way_prediction",
    prompt: "Way prediction on Living Device: what energy/latency it saves in a set-associative cache, and what a mispredict costs.",
    keyPhrases: ["way", "predict", "set-associative", "energy", "latency", "mispredict"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "memory_systems",
    bankId: "path.moesi_owned",
    prompt: "MOESI Owned on Living Device: what problem Owned solves versus plain MESI when sharing a dirty line without immediate writeback?",
    keyPhrases: ["moesi", "owned", "mesi", "dirty", "share", "writeback"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.write_allocate",
    prompt: "Write-allocate on Living Device: on a write miss, when does the line allocate into cache first, and how does that differ from write-no-allocate?",
    keyPhrases: ["write-allocate", "write miss", "allocate", "cache", "no-allocate", "line"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.inclusive_exclusive",
    prompt: "Inclusive vs exclusive hierarchy on Living Device: what must L2 contain if inclusive of L1, and what bandwidth tradeoff exclusive buys?",
    keyPhrases: ["inclusive", "exclusive", "l1", "l2", "hierarchy", "bandwidth"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.load_buffer",
    prompt: "Load buffer on Living Device: what in-flight loads it tracks for ordering/forwarding, and how it interacts with the store buffer on a conflict?",
    keyPhrases: ["load buffer", "in-flight", "order", "forward", "store buffer", "conflict"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.issue_width",
    prompt: "Issue width on Living Device: what structural limits (ports, rename, execution units) cap how many ops issue per cycle even with ILP present?",
    keyPhrases: ["issue width", "port", "rename", "execution", "ilp", "cycle"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.numa_locality",
    prompt: "NUMA locality on Living Device: why remote memory latency hurts more than local, and what first-touch placement tries to optimize?",
    keyPhrases: ["numa", "remote", "local", "latency", "first-touch", "placement"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "microarchitecture",
    bankId: "path.load_to_use",
    prompt: "Load-to-use hazard on Living Device: why a dependent ALU op right after a load often stalls one cycle even with forwarding, and what the pipeline inserts?",
    keyPhrases: ["load-to-use", "hazard", "stall", "forward", "load", "dependent"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.bypass_forward",
    prompt: "Bypass/forwarding path on Living Device: which pipeline stages feed earlier stages so producers avoid waiting for writeback, and what hazards still need a stall?",
    keyPhrases: ["bypass", "forward", "pipeline", "writeback", "hazard", "stall"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.structural_hazard",
    prompt: "Structural hazard on Living Device: name a shared resource conflict (single memory port, one ALU) that forces a stall even with no data dependence.",
    keyPhrases: ["structural", "hazard", "resource", "port", "memory", "stall"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.pipeline_bubble",
    prompt: "Pipeline bubble on Living Device: what empty slot a stall or flush inserts, and how it costs throughput without changing architectural state?",
    keyPhrases: ["bubble", "stall", "flush", "throughput", "empty", "pipeline"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.precise_interrupt",
    prompt: "Precise interrupt on Living Device: what in-order architectural state must appear at the faulting instruction, and why imprecise exceptions complicate restart?",
    keyPhrases: ["precise", "interrupt", "exception", "in-order", "restart", "architectural"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.memory_barrier",
    prompt: "Memory barrier/fence on Living Device: what reordering a fence forbids across cores or devices, and when release/acquire semantics need one?",
    keyPhrases: ["barrier", "fence", "reorder", "release", "acquire", "memory"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.register_rename",
    prompt: "Register renaming on Living Device: how physical registers kill WAR/WAW false dependencies so out-of-order issue can proceed with true RAW hazards only?",
    keyPhrases: ["rename", "physical", "war", "waw", "raw", "out-of-order"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.store_queue",
    prompt: "Store queue on Living Device: what committed-but-not-retired stores it holds for load forwarding and memory ordering before they drain to cache?",
    keyPhrases: ["store queue", "forward", "ordering", "retire", "cache", "load"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "boolean_algebra",
    bankId: "path.maxterm_pos",
    prompt: "Maxterm/POS on Living Device: how is a maxterm product-of-sums dual to a minterm SOP, and when does a 0-cell cover prefer POS?",
    keyPhrases: ["maxterm", "pos", "minterm", "sop", "dual", "cover"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.two_level_multilevel",
    prompt: "Two-level vs multi-level logic on Living Device: what delay/area tradeoff makes multi-level factored forms win over flat SOP/POS?",
    keyPhrases: ["two-level", "multi-level", "factor", "delay", "area", "sop"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.shannon_expand",
    prompt: "Shannon expansion on Living Device: how does f = x·f_x + x'·f_x' justify mux-based decomposition and BDD-style factoring?",
    keyPhrases: ["shannon", "expansion", "mux", "cofactor", "factor", "decompose"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.valid_drive_levels",
    prompt: "Valid drive levels on Living Device: how do VIL/VIH thresholds and VOL/VOH drive strengths define a legal digital 0/1 versus an illegal band?",
    keyPhrases: ["vil", "vih", "vol", "voh", "threshold", "illegal"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.timing_diagram_edges",
    prompt: "Timing diagram edges on Living Device: how do you mark setup/hold windows relative to the capturing clock edge on a waveform?",
    keyPhrases: ["timing diagram", "setup", "hold", "clock edge", "waveform", "window"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.mealy_moore_latency",
    prompt: "Mealy vs Moore latency on Living Device: which style can react same-cycle to inputs, and what output glitch risk comes with that?",
    keyPhrases: ["mealy", "moore", "latency", "same-cycle", "glitch", "output"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.static_cmos_rail",
    prompt: "Static CMOS rail-to-rail on Living Device: why complementary networks restore full VDD/GND levels and how that beats ratioed VOL uncertainty?",
    keyPhrases: ["static cmos", "rail", "complementary", "restore", "vdd", "ratioed"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.wire_rc_delay",
    prompt: "Wire RC delay on Living Device: how does distributed resistance/capacitance stretch edge rates and force repeaters on long on-chip links?",
    keyPhrases: ["rc", "wire", "delay", "capacitance", "repeater", "edge"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.spatial_temporal",
    prompt: "Spatial vs temporal locality on Living Device: what access patterns each exploits, and how line size vs capacity caching trades them?",
    keyPhrases: ["spatial", "temporal", "locality", "line size", "capacity", "access"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.write_through_back",
    prompt: "Write-through vs write-back on Living Device: when does each update lower levels, and what dirty-bit / bandwidth tradeoff write-back buys?",
    keyPhrases: ["write-through", "write-back", "dirty", "bandwidth", "update", "cache"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.amat_equation",
    prompt: "AMAT equation on Living Device: state AMAT = hit time + miss rate × miss penalty, and name one knob that moves each term.",
    keyPhrases: ["amat", "hit time", "miss rate", "miss penalty", "equation", "cache"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.cpi_equation",
    prompt: "CPI equation on Living Device: how do ideal CPI, stall cycles, and memory stalls compose wall-clock performance with clock period?",
    keyPhrases: ["cpi", "stall", "memory", "clock", "performance", "ideal"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.compulsory_conflict",
    prompt: "Compulsory vs conflict misses on Living Device: what cold-start compulsory misses are, and how associativity/conflict thrashing differs from capacity?",
    keyPhrases: ["compulsory", "conflict", "capacity", "miss", "associativity", "cold"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.hazard_detection_unit",
    prompt: "Hazard detection unit on Living Device: what compare of rs/rt vs EX/MEM destinations inserts a bubble for load-use before forwarding can help?",
    keyPhrases: ["hazard detection", "load-use", "bubble", "forward", "rs", "destination"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "boolean_algebra",
    bankId: "path.prime_implicant",
    prompt: "Prime implicants on Living Device: what makes an implicant prime, and why essential primes must appear in every minimal cover?",
    keyPhrases: ["prime", "implicant", "essential", "cover", "minimal", "minterm"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.stuck_at_fault",
    prompt: "Stuck-at fault on Living Device: what does stuck-at-0/1 mean on a net, and why a single stuck-at model still guides ATPG even when real defects differ?",
    keyPhrases: ["stuck-at", "fault", "net", "atpg", "defect", "test"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.sta_false_path",
    prompt: "STA false path on Living Device: why can a structurally connected path be timing-false, and what happens if you over-constrain it as a real setup path?",
    keyPhrases: ["sta", "false path", "timing", "constrain", "setup", "structural"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.multicycle_path",
    prompt: "Multicycle path on Living Device: when may a path legally take N cycles, and what enable/ready discipline must still protect architectural state?",
    keyPhrases: ["multicycle", "path", "cycles", "enable", "architectural", "timing"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.clock_gating",
    prompt: "Clock gating on Living Device: how does an integrated clock gate stop useless toggles, and what glitch/enable-timing hazard must the latch/ICG structure prevent?",
    keyPhrases: ["clock gating", "toggle", "enable", "glitch", "icg", "power"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.direct_mapped_set",
    prompt: "Direct-mapped vs set-associative on Living Device: how do index/tag/valid bits place a line, and what conflict-miss pattern associativity reduces?",
    keyPhrases: ["direct-mapped", "set-associative", "index", "tag", "valid", "conflict"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.tag_valid_compare",
    prompt: "Tag/valid compare on Living Device: what must match on a hit besides the index, and why a clear valid bit forces a miss even if tags collide?",
    keyPhrases: ["tag", "valid", "compare", "hit", "miss", "index"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.lru_replacement",
    prompt: "LRU replacement on Living Device: what recency stack LRU approximates, and why pseudo-LRU/random often replace true LRU at high associativity?",
    keyPhrases: ["lru", "replacement", "recency", "pseudo-lru", "associativity", "victim"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.btb_ras",
    prompt: "BTB vs RAS on Living Device: what each predicts (target address vs return address), and why returns need a stack while indirect calls stress the BTB?",
    keyPhrases: ["btb", "ras", "return", "target", "indirect", "predict"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.sequential_consistency",
    prompt: "Sequential consistency on Living Device: what total order SC demands across cores, and how TSO relaxes store→load while still forbidding many surprises?",
    keyPhrases: ["sequential consistency", "sc", "tso", "store", "load", "order"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.scan_chain_dft",
    prompt: "Scan chain DFT on Living Device: how shifting a chain makes sequential state controllable/observable, and what test-mode vs mission-mode tradeoff remains?",
    keyPhrases: ["scan", "chain", "dft", "shift", "controllable", "observable"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.signal_integrity_xtalk",
    prompt: "Signal integrity / crosstalk on Living Device: how aggressor coupling can glitch a victim net, and why timing/noise margins shrink on dense buses?",
    keyPhrases: ["signal integrity", "crosstalk", "aggressor", "victim", "noise", "margin"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "cmos",
    bankId: "path.power_gating",
    prompt: "Power gating on Living Device: how does a header/footer sleep transistor cut leakage, and what retention flops or state save must survive wake?",
    keyPhrases: ["power gating", "leakage", "header", "retention", "sleep", "wake"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.ir_drop_em",
    prompt: "IR drop / electromigration on Living Device: why dense switching collapses local VDD and how current density limits long-term wire reliability?",
    keyPhrases: ["ir drop", "electromigration", "vdd", "current", "wire", "reliability"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.quine_mccluskey",
    prompt: "Quine–McCluskey on Living Device: how tabular prime-implicant generation finds essentials without relying on human K-map geometry?",
    keyPhrases: ["quine", "mccluskey", "prime", "implicant", "tabular", "essential"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.jtag_boundary",
    prompt: "JTAG / boundary scan on Living Device: what TAP states and boundary-scan cells do for board interconnect test without physical probes on every pin?",
    keyPhrases: ["jtag", "boundary scan", "tap", "interconnect", "test", "pin"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.lfsr_bist",
    prompt: "LFSR BIST on Living Device: how a linear-feedback shift register compresses responses into a signature, and what aliasing risk remains?",
    keyPhrases: ["lfsr", "bist", "signature", "compress", "aliasing", "test"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.write_buffer",
    prompt: "Write buffer on Living Device: what stores it absorbs so the CPU need not wait for memory, and when a read must snoop/merge the buffer?",
    keyPhrases: ["write buffer", "store", "absorb", "snoop", "merge", "memory"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.critical_word_first",
    prompt: "Critical-word-first / early restart on Living Device: why the demanded word returns before the full line fill completes, and what miss penalty it cuts?",
    keyPhrases: ["critical-word", "early restart", "fill", "miss penalty", "word", "line"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.vipt_alias",
    prompt: "VIPT aliasing on Living Device: how virtually-indexed physically-tagged caches risk synonyms, and what page-coloring or anti-alias limits prevent?",
    keyPhrases: ["vipt", "virtual", "physical", "alias", "synonym", "index"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.true_sharing",
    prompt: "True vs false sharing on Living Device: when two cores write the same variable (true) versus different variables on one line (false), and which fix differs?",
    keyPhrases: ["true sharing", "false sharing", "line", "cores", "variable", "coherence"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.loop_unroll_buffer",
    prompt: "Loop buffer / unrolling on Living Device: how a decoded-loop buffer or unroll reduces fetch/branch pressure, and what code-size/I$ tradeoff remains?",
    keyPhrases: ["loop buffer", "unroll", "fetch", "branch", "decode", "icache"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.ground_bounce",
    prompt: "Ground bounce on Living Device: how simultaneous switching outputs kick shared ground inductance and corrupt nearby receivers' noise margins?",
    keyPhrases: ["ground bounce", "sso", "inductance", "noise", "switching", "margin"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.safe_fsm_encoding",
    prompt: "Safe FSM encoding on Living Device: why illegal/unreachable codes need a defined recovery arc, and how that differs from assuming only happy-path states?",
    keyPhrases: ["safe", "fsm", "illegal", "encoding", "recovery", "unreachable"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "combinational_hdl",
    bankId: "path.cla_generate_propagate",
    prompt: "Carry-lookahead on Living Device: define generate and propagate, and why CLA shortens the carry chain versus pure ripple?",
    keyPhrases: ["carry-lookahead", "generate", "propagate", "ripple", "carry", "cla"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.twos_complement",
    prompt: "Two's complement on Living Device: how do you negate a value, and why addition hardware also does subtraction?",
    keyPhrases: ["two's complement", "negate", "addition", "subtraction", "sign", "overflow"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.virtual_memory_pt",
    prompt: "Virtual memory on Living Device: what page-table walk does on a TLB miss, and how does that differ from a pure cache miss?",
    keyPhrases: ["virtual memory", "page table", "tlb", "walk", "miss", "translate"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.ecc_secded",
    prompt: "ECC SECDED on Living Device: what single-error correct / double-error detect buys, and why parity alone is weaker?",
    keyPhrases: ["ecc", "secded", "parity", "correct", "detect", "error"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.sign_extend_imm",
    prompt: "Sign-extend immediate on Living Device: when must a RISC-V immediate sign-extend, and what breaks if you zero-extend a negative offset?",
    keyPhrases: ["sign-extend", "immediate", "zero-extend", "riscv", "offset", "negative"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.mmio_byte_enable",
    prompt: "MMIO / byte enables on Living Device: how do memory-mapped registers use byte enables for narrow stores, and why misaligned MMIO hurts?",
    keyPhrases: ["mmio", "byte enable", "memory-mapped", "store", "register", "narrow"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.priority_encoder",
    prompt: "Priority encoder on Living Device: what does it return when multiple request bits are high, and why is that not a plain binary encoder?",
    keyPhrases: ["priority", "encoder", "request", "multiple", "binary", "encode"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.barrel_shifter",
    prompt: "Barrel shifter on Living Device: how do mux layers do any shift in one combo pass, and what area/delay tradeoff vs iterative shift?",
    keyPhrases: ["barrel", "shifter", "mux", "shift", "combo", "iterative"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.ieee754_round",
    prompt: "IEEE 754 rounding on Living Device: name one rounding mode and what happens to a tie, and why NaN/denormal need special cases?",
    keyPhrases: ["ieee 754", "round", "nan", "denormal", "tie", "float"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.debounce_switch",
    prompt: "Switch debounce on Living Device: why mechanical bounce makes multiple edges, and how a timer or synchronizer cleans a clean digital press?",
    keyPhrases: ["debounce", "bounce", "switch", "edge", "timer", "synchronizer"],
    minPhrases: 3,
    difficulty: 1,
  },
  {
    domainId: "fsm",
    bankId: "path.ring_johnson",
    prompt: "Ring vs Johnson counter on Living Device: how many states each gives for N flops, and what illegal-state recovery still needs?",
    keyPhrases: ["ring", "johnson", "counter", "states", "flops", "illegal"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.parity_hamming",
    prompt: "Parity vs Hamming ECC on Living Device: what single parity detects, and how Hamming distance enables single-error correction?",
    keyPhrases: ["parity", "hamming", "ecc", "detect", "correct", "distance"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "sequential_timing",
    bankId: "path.mtbf_synchronizer",
    prompt: "MTBF of a synchronizer on Living Device: how do extra flop stages raise mean time between metastability failures, and what still fails at infinite stages?",
    keyPhrases: ["mtbf", "synchronizer", "metastability", "stages", "flop", "failure"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.setup_hold_slack",
    prompt: "Setup/hold slack on Living Device: define slack as required time minus arrival, and which positive slack means for setup versus hold?",
    keyPhrases: ["slack", "setup", "hold", "required", "arrival", "positive"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.clock_jitter_duty",
    prompt: "Clock jitter / duty cycle on Living Device: how does period jitter eat setup margin, and why a bad duty cycle hurts both edges on DDR-style paths?",
    keyPhrases: ["jitter", "duty cycle", "clock", "setup", "margin", "period"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.i2c_open_drain",
    prompt: "I2C open-drain on Living Device: why SDA/SCL need pull-ups, how ACK works by pulling low, and what multi-master arbitration relies on?",
    keyPhrases: ["i2c", "open-drain", "pull-up", "ack", "sda", "arbitration"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.spi_modes",
    prompt: "SPI modes on Living Device: what CPOL/CPHA select for idle clock and sample edge, and why a mismatch desynchronizes MOSI/MISO?",
    keyPhrases: ["spi", "cpol", "cpha", "clock", "sample", "edge"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.pwm_duty",
    prompt: "PWM duty cycle on Living Device: how on-time versus period sets average power/level, and what resolution a counter width buys?",
    keyPhrases: ["pwm", "duty", "period", "on-time", "average", "counter"],
    minPhrases: 3,
    difficulty: 1,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.booth_wallace",
    prompt: "Booth / Wallace multiply on Living Device: what Booth recoding reduces, and how a Wallace tree compresses partial products before the final add?",
    keyPhrases: ["booth", "wallace", "multiply", "partial", "compress", "recoding"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.overflow_detect",
    prompt: "Overflow detect on Living Device: for two's complement add, which sign-bit condition flags overflow, and why carry-out alone is not enough?",
    keyPhrases: ["overflow", "two's complement", "sign", "carry", "add", "detect"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.bcd_excess3",
    prompt: "BCD / excess-3 on Living Device: how BCD digits differ from pure binary, and what excess-3 buys for self-complementing decimal codes?",
    keyPhrases: ["bcd", "excess-3", "decimal", "binary", "digit", "complement"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.crc_lfsr",
    prompt: "CRC via LFSR on Living Device: how a feedback polynomial divides a bit stream, and what leftover residue detects line errors?",
    keyPhrases: ["crc", "lfsr", "polynomial", "residue", "error", "feedback"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.unaligned_byte_lane",
    prompt: "Unaligned access / byte lanes on Living Device: why a misaligned word may need two beats, and how byte enables select lanes inside a bus word?",
    keyPhrases: ["unaligned", "byte lane", "byte enable", "misaligned", "beat", "word"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.schmitt_hysteresis",
    prompt: "Schmitt trigger hysteresis on Living Device: how dual thresholds clean a slow/noisy edge, and why that beats a single-threshold buffer on switches?",
    keyPhrases: ["schmitt", "hysteresis", "threshold", "noise", "edge", "buffer"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "sequential_timing",
    bankId: "path.jk_t_flipflop",
    prompt: "JK / T flip-flop on Living Device: how does JK toggle when J=K=1, and how is T a wired toggle specialization of JK?",
    keyPhrases: ["jk", "t flip-flop", "toggle", "j=k", "flop", "sequential"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.async_sync_reset",
    prompt: "Async vs sync reset on Living Device: when does each take effect relative to the clock, and why async reset release often needs synchronizers?",
    keyPhrases: ["async", "sync", "reset", "clock", "release", "synchronizer"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.edge_vs_level",
    prompt: "Edge vs level sensitive on Living Device: how does a latch pass while enable is high differ from a flip-flop that samples only on a clock edge?",
    keyPhrases: ["edge", "level", "latch", "flip-flop", "enable", "clock"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.reset_synchronizer",
    prompt: "Reset synchronizer on Living Device: why releasing an async reset through flops prevents recovery-time violations into the domain?",
    keyPhrases: ["reset synchronizer", "async", "release", "recovery", "flop", "domain"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.restoring_divider",
    prompt: "Restoring divider on Living Device: what trial subtract and restore steps do each bit, and why non-restoring flips the restore into add/sub choices?",
    keyPhrases: ["restoring", "divider", "subtract", "restore", "non-restoring", "bit"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.seven_segment",
    prompt: "Seven-segment decode on Living Device: how do active patterns map BCD digits to segments, and why blanking/illegal codes matter?",
    keyPhrases: ["seven-segment", "bcd", "segment", "decode", "digit", "blank"],
    minPhrases: 3,
    difficulty: 1,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.sign_magnitude",
    prompt: "Sign-magnitude vs two's complement on Living Device: what dual-zero problem sign-magnitude has, and why adders prefer two's complement?",
    keyPhrases: ["sign-magnitude", "two's complement", "zero", "adder", "sign", "negative"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.saturation_arith",
    prompt: "Saturation arithmetic on Living Device: what happens on overflow instead of wrap, and when DSP/pixel paths prefer saturate over modular wrap?",
    keyPhrases: ["saturation", "overflow", "wrap", "arith", "dsp", "clamp"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.open_collector_wired_or",
    prompt: "Open-collector / wired-OR on Living Device: how multiple sinks share a pull-up line, and what idle level and fight rules apply versus push-pull?",
    keyPhrases: ["open-collector", "wired-or", "pull-up", "sink", "idle", "bus"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.watchdog_nmi",
    prompt: "Watchdog / NMI on Living Device: what a watchdog timer does on software hang, and how a non-maskable interrupt differs from ordinary IRQs?",
    keyPhrases: ["watchdog", "nmi", "timer", "hang", "interrupt", "maskable"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.trap_vector_mret",
    prompt: "Trap vector / mret on Living Device: where does a RISC-V core jump on exception, and what mret restores that a plain branch does not?",
    keyPhrases: ["trap", "vector", "mret", "exception", "riscv", "restore"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.thermometer_code",
    prompt: "Thermometer code on Living Device: how a unary/thermometer pattern differs from binary/one-hot, and where flash ADCs or bubble-suppression use it?",
    keyPhrases: ["thermometer", "unary", "one-hot", "binary", "adc", "code"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "cmos",
    bankId: "path.master_slave_ff",
    prompt: "Master-slave flip-flop on Living Device: how two level-sensitive latches in series make an edge-triggered flop, and what race a single latch still allows?",
    keyPhrases: ["master-slave", "latch", "edge", "flip-flop", "level", "race"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.sr_latch_race",
    prompt: "SR latch race on Living Device: what happens when S=R=1 then both release, and why cross-coupled NOR/NAND needs forbidden-input discipline?",
    keyPhrases: ["sr latch", "race", "set", "reset", "forbidden", "cross-coupled"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.d_latch_enable",
    prompt: "D latch enable on Living Device: when is Q transparent to D, when is it held, and how does that differ from an edge-triggered DFF?",
    keyPhrases: ["d latch", "enable", "transparent", "hold", "edge", "dff"],
    minPhrases: 3,
    difficulty: 1,
  },
  {
    domainId: "cmos",
    bankId: "path.icg_glitch_clock",
    prompt: "ICG / gated clock on Living Device: how an integrated clock gate stops useless toggles, and what glitch hazard a naive AND-on-clock creates?",
    keyPhrases: ["icg", "clock gate", "glitch", "toggle", "enable", "clock"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.clock_tree_skew",
    prompt: "Clock tree skew on Living Device: how unbalanced H-tree/mesh delay creates useful or harmful skew, and what hold paths fear most?",
    keyPhrases: ["clock tree", "skew", "h-tree", "mesh", "hold", "delay"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.pll_lock",
    prompt: "PLL lock on Living Device: what phase/frequency lock means for a generated clock, and why you must gate logic until lock is stable?",
    keyPhrases: ["pll", "lock", "phase", "frequency", "clock", "gate"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.store_to_load_forward",
    prompt: "Store-to-load forwarding on Living Device: when a younger load takes data from an older store buffer entry, and what address mismatch forces a replay?",
    keyPhrases: ["store-to-load", "forward", "store buffer", "load", "address", "replay"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.issue_queue_wakeup",
    prompt: "Issue queue wakeup on Living Device: how a completing result broadcasts tags to waiting uops, and what a full scoreboard/issue queue stalls?",
    keyPhrases: ["issue queue", "wakeup", "tag", "scoreboard", "uop", "stall"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.axi_ready_valid",
    prompt: "AXI-style ready/valid on Living Device: when a transfer beats, who may lower ready for backpressure, and how that maps to skid/elastic buffers?",
    keyPhrases: ["axi", "ready", "valid", "backpressure", "transfer", "skid"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.serdes_8b10b",
    prompt: "SerDes 8b/10b on Living Device: what DC balance and comma alignment buy on a serial link, and why a gearbox/elastic buffer still sits at the PCS?",
    keyPhrases: ["serdes", "8b/10b", "comma", "balance", "gearbox", "elastic"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.directory_mesi",
    prompt: "Directory MESI on Living Device: what a directory entry tracks that a pure snoop bus does not scale, and how a shared→modified upgrade works?",
    keyPhrases: ["directory", "mesi", "snoop", "shared", "modified", "scale"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "fsm",
    bankId: "path.onehot_vs_binary_area",
    prompt: "One-hot vs binary FSM area on Living Device: when one-hot next-state logic is simpler/faster, and when binary encoding wins on flop count?",
    keyPhrases: ["one-hot", "binary", "fsm", "area", "encoding", "flops"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "cmos",
    bankId: "path.logical_effort",
    prompt: "Logical effort on Living Device: define logical effort g, electrical effort h, and path effort F=GH, and how stage effort helps size a path?",
    keyPhrases: ["logical effort", "electrical effort", "path effort", "stage", "size", "g"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "cmos",
    bankId: "path.charge_sharing",
    prompt: "Charge sharing on Living Device: how dynamic nodes lose voltage when connected to undriven diffusion, and what keepers/precharge discipline prevent?",
    keyPhrases: ["charge sharing", "dynamic", "diffusion", "keeper", "precharge", "voltage"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.latchup_guard",
    prompt: "Latchup / guard rings on Living Device: what parasitic SCR structure fires latchup, and how guard rings or triple-well reduce substrate current loops?",
    keyPhrases: ["latchup", "guard", "scr", "substrate", "well", "parasitic"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.time_borrowing",
    prompt: "Time borrowing on Living Device: how a soft edge or transparent latch lets a slow stage borrow time from the next, and what hold still forbids?",
    keyPhrases: ["time borrowing", "latch", "soft edge", "hold", "stage", "transparent"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.decap_grid_noise",
    prompt: "Decap / grid noise on Living Device: how on-die decoupling capacitance fights simultaneous switching noise, and what package inductance still couples?",
    keyPhrases: ["decap", "grid", "noise", "switching", "inductance", "package"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.gshare_tage",
    prompt: "gshare vs TAGE on Living Device: how global-history XOR indexing differs from TAGE tagged geometric histories, and what each wins on?",
    keyPhrases: ["gshare", "tage", "global history", "tagged", "branch", "predict"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.mispredict_recovery",
    prompt: "Mispredict recovery on Living Device: what frontend clear / ROB squash does after a bad branch, and why rename checkpoints speed recovery?",
    keyPhrases: ["mispredict", "recovery", "squash", "rob", "checkpoint", "frontend"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.phys_reg_freelist",
    prompt: "Physical register free list on Living Device: how rename maps architectural regs to physical ones, and what a full free list / ROB stalls?",
    keyPhrases: ["physical register", "free list", "rename", "architectural", "rob", "stall"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "fsm",
    bankId: "path.mealy_moore_factor",
    prompt: "Mealy/Moore factoring on Living Device: when pushing output logic into states (Moore) vs input combo (Mealy) changes critical path and glitch risk?",
    keyPhrases: ["mealy", "moore", "output", "critical path", "glitch", "state"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.handshake_fsm",
    prompt: "Handshake FSM on Living Device: how req/ack four-phase or two-phase protocols avoid data races at async boundaries without a shared clock?",
    keyPhrases: ["handshake", "req", "ack", "four-phase", "async", "protocol"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.termination_series",
    prompt: "Termination / series resistor on Living Device: how source-series or end termination damps reflections on a transmission-line net?",
    keyPhrases: ["termination", "series", "resistor", "reflection", "transmission", "damp"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.macro_micro_fusion",
    prompt: "Macro/micro-fusion on Living Device: what x86 macro-fusion does to compare+branch, and how micro-fusion keeps store address+data as one issue slot?",
    keyPhrases: ["macro-fusion", "micro-fusion", "x86", "compare", "branch", "store"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "cmos",
    bankId: "path.fo4_delay",
    prompt: "FO4 delay on Living Device: what fanout-of-4 inverter delay measures, and why it is a process-normalized yardstick for path budgets?",
    keyPhrases: ["fo4", "fanout-of-4", "inverter", "delay", "process", "budget"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.elmore_wire",
    prompt: "Elmore delay on Living Device: how an RC tree sum estimates wire delay, and when repeaters beat a passive run?",
    keyPhrases: ["elmore", "rc", "wire", "delay", "repeater", "tree"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.dibl_stack",
    prompt: "DIBL / stack effect on Living Device: how drain voltage lowers Vth in short channels, and why series stacks leak less than a single wide device?",
    keyPhrases: ["dibl", "stack", "vth", "short channel", "leak", "series"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.ocv_crpr",
    prompt: "OCV / CRPR on Living Device: what on-chip variation margins do to setup/hold, and how clock reconvergence pessimism removal avoids double-counting shared path?",
    keyPhrases: ["ocv", "crpr", "variation", "setup", "hold", "reconvergence"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.min_max_delay",
    prompt: "Min-delay vs max-delay on Living Device: which check is hold versus setup, and what false/multicycle exceptions change in STA?",
    keyPhrases: ["min-delay", "max-delay", "hold", "setup", "false path", "multicycle"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.contamination_tcd",
    prompt: "Contamination delay tcd on Living Device: why t_cd (min clk-to-q + min logic) protects hold, and how it differs from t_pd max used for setup?",
    keyPhrases: ["contamination", "tcd", "hold", "clk-to-q", "tpd", "min"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.lvds_diff_pair",
    prompt: "LVDS differential pair on Living Device: how constant current and low swing reject common-mode noise, and what termination resistance completes the loop?",
    keyPhrases: ["lvds", "differential", "common-mode", "swing", "termination", "current"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.repeater_insertion",
    prompt: "Repeater insertion on Living Device: when inserting buffers on a long RC wire beats upsizing once, and what delay/area tradeoff remains?",
    keyPhrases: ["repeater", "buffer", "rc", "wire", "delay", "area"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.ttl_lvcmos_levels",
    prompt: "TTL vs LVCMOS levels on Living Device: why VOH/VIH thresholds differ across families, and what happens if you mix them without translation?",
    keyPhrases: ["ttl", "lvcmos", "threshold", "vih", "voh", "translation"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.fanout_of_4_budget",
    prompt: "Fanout-of-4 path budget on Living Device: roughly how many FO4 delays fit in a modern FO4-normalized clock cycle, and why that guides pipeline stage cuts?",
    keyPhrases: ["fanout-of-4", "fo4", "budget", "clock", "pipeline", "stage"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.move_elim_zeroing",
    prompt: "Move elimination / zeroing idioms on Living Device: how rename can drop MOV or XOR-zero without an execution unit, and what dependency it breaks?",
    keyPhrases: ["move elimination", "zeroing", "xor", "rename", "dependency", "execution"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.rob_lsq_full",
    prompt: "ROB/LSQ full on Living Device: what structural hazard a full reorder buffer or load-store queue creates, and how the frontend stalls?",
    keyPhrases: ["rob", "lsq", "full", "structural", "stall", "frontend"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "memory_systems",
    bankId: "path.soft_error_seu",
    prompt: "Soft error / SEU on Living Device: what a single-event upset does to a stored bit, and how ECC scrub or TMR mitigates silent corruption?",
    keyPhrases: ["soft error", "seu", "ecc", "scrub", "tmr", "bit"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.nbti_em_ttdb",
    prompt: "NBTI / EM / TDDB on Living Device: name one aging or wearout mechanism and how guardbanding or derating keeps lifetime timing honest?",
    keyPhrases: ["nbti", "electromigration", "tddb", "aging", "guardband", "lifetime"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.lockstep_tmr",
    prompt: "Lockstep / TMR on Living Device: how redundant cores or triple modular redundancy vote out a fault, and what cost that buys in area/power?",
    keyPhrases: ["lockstep", "tmr", "redundant", "vote", "fault", "area"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.march_mbist",
    prompt: "March C / MBIST on Living Device: what a March memory test walks for stuck cells, and why built-in self-test beats only external ATE for large arrays?",
    keyPhrases: ["march", "mbist", "memory", "stuck", "bist", "test"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.transition_path_fault",
    prompt: "Transition / path-delay fault on Living Device: how a slow-to-rise/fall fault differs from stuck-at, and what at-speed patterns target?",
    keyPhrases: ["transition", "path-delay", "fault", "stuck-at", "at-speed", "rise"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.metastability_window",
    prompt: "Metastability window / aperture on Living Device: what timing window around the clock edge risks a long resolve, and how MTBF models that risk?",
    keyPhrases: ["metastability", "window", "aperture", "clock", "mtbf", "resolve"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.por_brownout",
    prompt: "POR / brownout on Living Device: why power-on reset and brownout detectors gate logic until rails are valid, and what happens if you skip them?",
    keyPhrases: ["por", "brownout", "reset", "rail", "power", "gate"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.iddq_test",
    prompt: "IDDQ test on Living Device: how quiescent current screening catches bridging/shorts that logic vectors may miss, and what leakage floors limit it?",
    keyPhrases: ["iddq", "quiescent", "current", "bridge", "leakage", "test"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.antenna_diode",
    prompt: "Antenna diode / rule on Living Device: why long metal on a gate during etch needs a discharge path, and what an antenna diode protects?",
    keyPhrases: ["antenna", "diode", "gate", "etch", "discharge", "rule"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.design_rule_via",
    prompt: "Design rules / via enclosure on Living Device: what minimum width/spacing and via enclosure prevent yield killers, and why dummy fill exists?",
    keyPhrases: ["design rule", "via", "enclosure", "spacing", "width", "dummy fill"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.watchdog_window",
    prompt: "Watchdog window on Living Device: why a windowed watchdog rejects too-fast kicks as well as too-slow ones, and what fault that catches?",
    keyPhrases: ["watchdog", "window", "kick", "too-fast", "too-slow", "fault"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.cml_lvds_swing",
    prompt: "CML vs LVDS swing on Living Device: how current-mode logic swings differ from LVDS, and when high-speed serial prefers one over the other?",
    keyPhrases: ["cml", "lvds", "swing", "current-mode", "serial", "differential"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "combinational_hdl",
    bankId: "path.sar_adc",
    prompt: "SAR ADC on Living Device: how successive approximation binary-searches a DAC code, and what sample-and-hold must freeze during conversion?",
    keyPhrases: ["sar", "adc", "successive", "dac", "sample-and-hold", "binary"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.r2r_dac",
    prompt: "R-2R ladder DAC on Living Device: how only two resistor values build binary weights, and what matching error does to INL/DNL?",
    keyPhrases: ["r-2r", "dac", "ladder", "resistor", "inl", "dnl"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.flash_thermometer_adc",
    prompt: "Flash thermometer ADC on Living Device: why 2^n-1 comparators make a thermometer code, and what bubble-suppression/ROM encode do next?",
    keyPhrases: ["flash", "thermometer", "adc", "comparator", "bubble", "encode"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.current_mirror",
    prompt: "Current mirror on Living Device: how matched devices copy a reference current, and what Early effect / channel-length modulation spoils ideal copy?",
    keyPhrases: ["current mirror", "matched", "reference", "early", "channel-length", "copy"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.miller_phase_margin",
    prompt: "Miller compensation / phase margin on Living Device: why a compensation cap splits poles for amplifier stability, and what phase margin targets avoid ringing?",
    keyPhrases: ["miller", "compensation", "phase margin", "pole", "stability", "amplifier"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "fsm",
    bankId: "path.sar_fsm_sequence",
    prompt: "SAR FSM sequence on Living Device: which bit trials from MSB to LSB, and what done/valid handshake ends a conversion cycle?",
    keyPhrases: ["sar", "fsm", "msb", "lsb", "done", "conversion"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.pipeline_adc_stages",
    prompt: "Pipeline ADC stages on Living Device: how residue amplification between stages buys speed, and what latency in cycles remains?",
    keyPhrases: ["pipeline adc", "residue", "stage", "amplification", "latency", "speed"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.row_hammer",
    prompt: "Row hammer on Living Device: how repeated row activation disturbs neighbor cells, and what refresh/TRR mitigations reduce bit flips?",
    keyPhrases: ["row hammer", "row", "disturb", "refresh", "bit flip", "neighbor"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "memory_systems",
    bankId: "path.chipkill_ecc",
    prompt: "Chipkill ECC on Living Device: how symbol layout survives a whole-device failure better than simple SECDED, and what overhead it costs?",
    keyPhrases: ["chipkill", "ecc", "device", "failure", "secded", "overhead"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.fpga_bitstream_scrub",
    prompt: "FPGA bitstream scrub on Living Device: why configuration memory needs scrubbing against SEU, and what partial reconfig still risks?",
    keyPhrases: ["bitstream", "scrub", "fpga", "configuration", "seu", "partial"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.sample_hold_aperture",
    prompt: "Sample-and-hold aperture on Living Device: what aperture jitter does to SNR on a sampled edge, and why hold droop still matters after the sample?",
    keyPhrases: ["sample-and-hold", "aperture", "jitter", "snr", "droop", "hold"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.sstl_hstl_class",
    prompt: "SSTL / HSTL class on Living Device: how stub-series terminated logic sets swing/termination for memory-class I/O versus plain LVCMOS?",
    keyPhrases: ["sstl", "hstl", "termination", "swing", "memory", "i/o"],
    minPhrases: 3,
    difficulty: 2,
  },


  {
    domainId: "combinational_hdl",
    bankId: "path.delta_sigma",
    prompt: "Delta-sigma ADC on Living Device: how oversampling + noise shaping push quantization noise out of band, and what decimation filter remains?",
    keyPhrases: ["delta-sigma", "oversampling", "noise shaping", "quantization", "decimation", "adc"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "combinational_hdl",
    bankId: "path.current_steering_dac",
    prompt: "Current-steering DAC on Living Device: how switched current sources build a fast code, and what glitch/segment mismatch does to SFDR?",
    keyPhrases: ["current-steering", "dac", "current source", "glitch", "segment", "sfdr"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.bandgap_reference",
    prompt: "Bandgap reference on Living Device: how CTAT+PTAT currents make a temperature-stable voltage, and why ADCs/LDOs need one?",
    keyPhrases: ["bandgap", "ctat", "ptat", "temperature", "reference", "voltage"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.ldo_psrr",
    prompt: "LDO / PSRR on Living Device: what dropout and power-supply rejection mean for a clean digital rail, and when a switcher still needs an LDO post-reg?",
    keyPhrases: ["ldo", "psrr", "dropout", "rejection", "rail", "switcher"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.microcode_sequencer",
    prompt: "Microcode sequencer on Living Device: when a complex op expands into uops from a ROM/sequencer, and what variable latency that adds versus fixed pipelines?",
    keyPhrases: ["microcode", "sequencer", "uop", "rom", "latency", "complex"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.bimodal_local_hist",
    prompt: "Bimodal vs local-history predictors on Living Device: what a per-PC counter learns versus a per-branch local history table, and when each thrash?",
    keyPhrases: ["bimodal", "local history", "counter", "branch", "predict", "thrash"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.value_prediction",
    prompt: "Value prediction on Living Device: what a load-value predictor guesses to cut true data dependence stalls, and what mispredict recovery costs?",
    keyPhrases: ["value prediction", "load", "dependence", "stall", "mispredict", "recovery"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.useful_skew_opt",
    prompt: "Useful skew optimization on Living Device: how intentional clock skew borrows time for a slow stage, and what hold paths must still close?",
    keyPhrases: ["useful skew", "clock skew", "borrow", "hold", "stage", "setup"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.aocv_pocv",
    prompt: "AOCV / POCV on Living Device: how advanced/parametric on-chip variation models derate path delay beyond flat OCV, and why CRPR still matters?",
    keyPhrases: ["aocv", "pocv", "variation", "derate", "ocv", "crpr"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "cmos",
    bankId: "path.cascode_gain",
    prompt: "Cascode gain on Living Device: how stacking a common-gate device raises output impedance/gain, and what swing headroom it costs?",
    keyPhrases: ["cascode", "gain", "impedance", "common-gate", "swing", "headroom"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.parasitic_delay_cv",
    prompt: "Parasitic delay / CV/I on Living Device: how diffusion capacitance and self-loading add delay beyond logical effort's effort delay, and what FO4 still hides?",
    keyPhrases: ["parasitic", "cv/i", "diffusion", "self-loading", "logical effort", "fo4"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "computer_org",
    bankId: "path.logic_bist_xmask",
    prompt: "Logic BIST / X-tolerant compactors on Living Device: how on-chip pattern generation + compaction tests logic without huge ATE vector memory, and what X-states still spoil signatures?",
    keyPhrases: ["logic bist", "x-tolerant", "compaction", "pattern", "signature", "ate"],
    minPhrases: 3,
    difficulty: 3,
  },


  {
    domainId: "fsm",
    bankId: "path.fsm_state_minimize",
    prompt: "FSM state minimization on Living Device: when are two states equivalent, and what does merging them do to next-state/output logic size?",
    keyPhrases: ["state minimization", "equivalent", "merge", "next-state", "output", "fsm"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.fsm_unreachable",
    prompt: "Unreachable FSM states on Living Device: how do you prove a state cannot be entered from reset, and why still defining it helps safe recovery?",
    keyPhrases: ["unreachable", "state", "reset", "recovery", "fsm", "prove"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.fsm_output_registered",
    prompt: "Registered FSM outputs on Living Device: why registering Mealy outputs can remove combo glitches at the cost of a cycle of latency?",
    keyPhrases: ["registered", "output", "mealy", "glitch", "latency", "cycle"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "fsm",
    bankId: "path.fsm_two_always",
    prompt: "Two-always FSM style on Living Device: what goes in the sequential always versus the combo next-state/output always, and what bug mixes them?",
    keyPhrases: ["two-always", "sequential", "combo", "next-state", "output", "fsm"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "digital_abstraction",
    bankId: "path.eye_diagram_jitter",
    prompt: "Eye diagram / jitter budget on Living Device: what an open eye shows about noise/jitter margin, and how a tight jitter budget closes the eye?",
    keyPhrases: ["eye diagram", "jitter", "budget", "noise", "margin", "eye"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "interconnect",
    bankId: "path.spread_spectrum_clock",
    prompt: "Spread-spectrum clock on Living Device: how modulating clock frequency lowers peak EMI, and what timing margin it still consumes?",
    keyPhrases: ["spread-spectrum", "ssc", "emi", "clock", "frequency", "margin"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "sequential_timing",
    bankId: "path.hold_fix_buffer",
    prompt: "Hold fixing with buffers on Living Device: why intentional delay on a short path fixes hold without helping setup, and what min-delay check confirms?",
    keyPhrases: ["hold", "buffer", "short path", "delay", "min-delay", "setup"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "computer_org",
    bankId: "path.otp_efuse",
    prompt: "OTP / eFuse on Living Device: what one-time programmable fuses store (keys, config), and why readout protection still matters after program?",
    keyPhrases: ["otp", "efuse", "fuse", "program", "key", "config"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "cmos",
    bankId: "path.slew_rate_unity_gain",
    prompt: "Slew rate / unity-gain bandwidth on Living Device: how large-signal slew differs from small-signal GBW, and which one limits a fast edge into a load?",
    keyPhrases: ["slew rate", "unity-gain", "bandwidth", "gbw", "edge", "load"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "boolean_algebra",
    bankId: "path.comparator_offset_hyst",
    prompt: "Comparator offset / hysteresis on Living Device: how input-referred offset shifts the trip point, and why hysteresis stops chatter on slow edges?",
    keyPhrases: ["comparator", "offset", "hysteresis", "trip", "chatter", "edge"],
    minPhrases: 3,
    difficulty: 2,
  },
  {
    domainId: "microarchitecture",
    bankId: "path.trace_cache_perceptron",
    prompt: "Trace cache / perceptron predictor on Living Device: what a trace cache stores beyond basic blocks, and how a perceptron uses longer histories than a simple counter?",
    keyPhrases: ["trace cache", "perceptron", "history", "predict", "basic block", "branch"],
    minPhrases: 3,
    difficulty: 3,
  },
  {
    domainId: "memory_systems",
    bankId: "path.retention_galloping",
    prompt: "Retention / galloping memory tests on Living Device: what a retention pause checks for leakage, and what a galloping pattern stresses in address decoders?",
    keyPhrases: ["retention", "galloping", "memory", "leakage", "address", "test"],
    minPhrases: 3,
    difficulty: 2,
  },

];



/** Full Gate-2 / path transfer bank as held-out-style items for timed path exam merge. */
export function gate2PathHeldOutItems(): QuizItem[] {
  return PATH_POOL.map((p, i) => ({
    id: `hold.path.gate2.${p.bankId.replace(/^path\./, "")}`,
    bankId: p.bankId,
    domainId: p.domainId,
    prompt: p.prompt.startsWith("HELD-OUT") ? p.prompt : `HELD-OUT (Gate-2): ${p.prompt}`,
    keyPhrases: p.keyPhrases,
    minPhrases: p.minPhrases,
    heldOut: true as const,
    difficulty: p.difficulty,
  }));
}


/** Merge primary held-out path bank with Gate-2 transfer items (dedupe by prompt stem). */
export function mergePathExamPool(primary: QuizItem[]): QuizItem[] {
  const seen = new Set(primary.map((p) => p.id));
  const extra = gate2PathHeldOutItems().filter((p) => !seen.has(p.id));
  return primary.concat(extra);
}


/**
 * Timed path transfer form for AssessmentPanel — merges the large held-out path
 * bank with Gate-2 PATH_POOL so post-cert MESI/ROB/3C items are live, not test-only.
 */
export function timedGate2PathExam(n = 20, seed = 1): QuizItem[] {
  const pool = mergePathExamPool(pathHeldOutQuiz());
  const target = Math.min(Math.max(1, n), pool.length);
  const rnd = mulberry32(seed >>> 0);
  const gate2 = pool.filter((h) => h.id.startsWith("hold.path.gate2."));
  const rest = pool.filter((h) => !h.id.startsWith("hold.path.gate2."));
  // Shuffle both
  const shuffle = (arr: QuizItem[]) => {
    const a = arr.map((x) => ({ ...x }));
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j]!, a[i]!];
    }
    return a;
  };
  const g2 = shuffle(gate2);
  const rs = shuffle(rest);
  // Reserve ~40% of the form for Gate-2 transfer items when available
  const g2Target = Math.min(g2.length, Math.max(4, Math.floor(target * 0.4)));
  const picked: QuizItem[] = [];
  const used = new Set<string>();
  for (const item of g2) {
    if (picked.length >= g2Target) break;
    if (used.has(item.id)) continue;
    used.add(item.id);
    picked.push(item);
  }
  // Domain-balance the remainder from full pool (prefer rest, allow more gate2)
  const byDom = new Map<string, QuizItem[]>();
  for (const h of shuffle(pool)) {
    if (used.has(h.id)) continue;
    const arr = byDom.get(h.domainId) ?? [];
    arr.push(h);
    byDom.set(h.domainId, arr);
  }
  const domains = [...byDom.keys()].sort();
  for (let i = domains.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [domains[i], domains[j]] = [domains[j]!, domains[i]!];
  }
  let guard = 0;
  while (picked.length < target && guard < target * domains.length + 12) {
    let progress = false;
    for (const d of domains) {
      if (picked.length >= target) break;
      const arr = byDom.get(d) ?? [];
      const next = arr.find((x) => !used.has(x.id));
      if (!next) continue;
      used.add(next.id);
      picked.push(next);
      progress = true;
    }
    if (!progress) break;
    guard++;
  }
  // Final fill from leftover gate2/rest if short
  for (const item of [...g2, ...rs]) {
    if (picked.length >= target) break;
    if (used.has(item.id)) continue;
    used.add(item.id);
    picked.push(item);
  }
  return picked.map((h) => ({ ...h }));
}

export function generatePathQuiz(seed: number, n = 6): QuizItem[] {
  const rnd = mulberry32(seed);
  const pool = [...PATH_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, n).map((p, i) => ({ ...p, id: `path.${seed}.${i}` }));
}

export function pathQuizBankIds(): string[] {
  return PATH_POOL.map((p) => p.bankId);
}

/** Drop glue tokens so "or and mux" cannot freepass path transfer. */
function pathEligiblePhrases(phrases: string[]): string[] {
  return phrases.filter((p) => {
    const t = p.trim().toLowerCase();
    if (t.length < 3) return false;
    if (/^(or|and|not|xor|mux|alu|cpi|sop|op|ex|mem|wb|pc|a|b|s)$/i.test(t)) return false;
    return true;
  });
}

export function scorePathQuizAnswer(item: QuizItem, answer: string): { ok: boolean; score: number; hits: string[] } {
  const text = answer.toLowerCase();
  const eligible = pathEligiblePhrases(item.keyPhrases);
  const pool = eligible.length ? eligible : item.keyPhrases;
  const hits = pool.filter((p) => text.includes(p.toLowerCase()));
  const need = Math.min(item.minPhrases, pool.length);
  const score = pool.length ? hits.length / pool.length : 0;
  return { ok: hits.length >= need, score, hits };
}

export function scorePathQuiz(
  items: QuizItem[],
  answers: Record<string, string>,
): { overall: number; pass: boolean; itemResults: { id: string; ok: boolean; score: number }[] } {
  const itemResults = items.map((it) => {
    const r = scorePathQuizAnswer(it, answers[it.id] ?? "");
    return { id: it.id, ok: r.ok, score: r.score };
  });
  const overall =
    itemResults.reduce((a, b) => a + b.score, 0) / Math.max(1, itemResults.length);
  return {
    overall,
    pass: overall >= READINESS.internalTimed * 0.9, // slightly softer than held-out
    itemResults,
  };
}
