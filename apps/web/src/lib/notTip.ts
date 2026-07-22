/**
 * First-light NOT tip — stranger pedagogy without opening the lab dock.
 * Keeps sf.blink dock-quiet (Steam first-hour calm).
 */

import type { LocaleId } from "./i18n";
import { localizeNotTip } from "./notTipCopy";

export type NotTip = {
  missionId: string;
  title: string;
  goal: string;
  place: string;
  truth: string;
  blurb: string;
};

export function notTipForMission(
  missionId: string | null | undefined,
  locale: LocaleId = "en",
): NotTip | null {
  const tip = notTipForMissionEn(missionId);
  return tip ? localizeNotTip(tip, locale) : null;
}

function notTipForMissionEn(
  missionId: string | null | undefined,
): NotTip | null {
  if (!missionId) return null;
  if (
    missionId === "sf.blink" ||
    missionId === "sf.first-light" ||
    missionId === "sf.inverter" ||
    missionId === "sf.not"
  ) {
    return {
      missionId,
      title: "First light",
      goal: "Y = NOT A",
      place: "Place C-NOT between input A and output Y",
      truth: "A=0 -> Y=1 · A=1 -> Y=0",
      blurb: "One wire in, inverted out — feel the button flip the lamp.",
    };
  }
  if (missionId === "sf.and") {
    return {
      missionId,
      title: "Both must agree",
      goal: "Y = A AND B",
      place: "Place C-AND; wire A,B in and Y out",
      truth: "Y=1 only when A=1 and B=1",
      blurb: "Predict first, then build — conjunction is a rule the board can feel.",
    };
  }
  if (missionId === "sf.mux21") {
    return {
      missionId,
      title: "Pick a lane",
      goal: "Y = S ? B : A",
      place: "Build or seed a 2:1 mux; S selects the data lane",
      truth: "S=0 passes A · S=1 passes B",
      blurb: "Select is control, not data — two lanes, one output.",
    };
  }
  if (missionId === "sf.half-add") {
    return {
      missionId,
      title: "Add two bits",
      goal: "S = A XOR B · C = A AND B",
      place: "XOR for sum, AND for carry — or seed the half-adder",
      truth: "1+1 -> S=0 C=1 · only one 1 -> S=1 C=0",
      blurb: "Sum is parity; carry is both-true. Place-value starts here.",
    };
  }
  if (missionId === "sf.full-add") {
    return {
      missionId,
      title: "Full adder",
      goal: "S = A XOR B XOR Cin · Cout = majority(A,B,Cin)",
      place: "Two half-adders + OR for Cout, or seed the FA",
      truth: "Cout=1 when at least two of A,B,Cin are 1",
      blurb: "Cin is just another vote — chain FAs for width.",
    };
  }
  if (missionId === "sf.cmp-eq") {
    return {
      missionId,
      title: "Equal bits",
      goal: "EQ = NOT (A XOR B)  (or A XNOR B)",
      place: "XOR then NOT — equal when difference is 0",
      truth: "EQ=1 iff A and B match",
      blurb: "Equality is zero difference — XOR detects mismatch.",
    };
  }

  if (missionId === "sf.code-and") {
    return {
      title: "Ports follow the def",
      missionId,
      goal: "Ports follow the def",
      place: "C-CODE / structure — signature is the pinout",
      truth: "args = inputs · return tuple = outputs",
      blurb: "Edit code → pins move. Structure is not a separate drawing.",
    };
  }
  if (missionId === "sf.or-static") {
    return {
      title: "Either path can assert Y",
      missionId,
      goal: "Either path can assert Y",
      place: "OR (or two parallel routes)",
      truth: "Y=1 if A or B is 1",
      blurb: "Blueprint: either path — disjunction, not both-required.",
    };
  }

  if (missionId === "sf.gate1-boss") {
    return {
      title: "Build with NAND universality",
      missionId,
      goal: "Build with NAND universality",
      place: "NAND (De Morgan) — bubble-push to OR of NOTs",
      truth: "Y=NOT(A AND B); only 11 makes 0",
      blurb: "Gate-1 boss: one gate family can rebuild the lab.",
    };
  }

  if (missionId === "sf.edge-rise") {
    return {
      title: "Pulse only on 0→1",
      missionId,
      goal: "Pulse only on 0→1",
      place: "Y = A AND NOT Q (Q samples A)",
      truth: "High A alone is not an edge",
      blurb: "Mealy rise detect — level-high must not keep Y=1.",
    };
  }
  if (missionId === "sf.alu-bit") {
    return {
      title: "OP selects the lane",
      missionId,
      goal: "OP selects the lane",
      place: "XOR/OR/AND/ADD muxed bit slice",
      truth: "Same A,B — different algebra via OP",
      blurb: "ALU is shared buses + function select, not four separate units.",
    };
  }

  if (missionId === "sf.branch-pc") {
    return {
      title: "NEXT is a mux",
      missionId,
      goal: "NEXT is a mux",
      place: "TAKEN ? TGT : PC+4",
      truth: "Control steers fetch — not the ALU result alone",
      blurb: "Branch is why Next-PC is a mux — control hazard root before pipelining.",
    };
  }

  if (missionId === "sf.shift2") {
    return {
      title: "Shift is wiring",
      missionId,
      goal: "Shift is wiring",
      place: "S chooses pass vs {A0,0}",
      truth: "<<1 zero-fills LSB — no adder required",
      blurb: "Left shift is a mux of wire remaps, not arithmetic magic.",
    };
  }
  if (missionId === "sf.regfile2") {
    return {
      title: "Array + WE + read mux",
      missionId,
      goal: "Array + WE + read mux",
      place: "SEL picks slot for Q and for writes",
      truth: "WE=0 holds; posedge writes only when WE=1",
      blurb: "Regfile is storage cells with a write port and a read mux.",
    };
  }

  if (missionId === "sf.mem-bit" || missionId === "sf.reg-hold") {
    return {
      title: "WE chooses load vs hold",
      missionId,
      goal: "WE chooses load vs hold",
      place: "D = (WE AND Din) OR (NOT WE AND Q)",
      truth: "WE=0 recirculates Q on the edge",
      blurb: "A register bit is a mux into a FF — not free memory.",
    };
  }
  if (missionId === "sf.counter2" || missionId === "sf.counter4") {
    return {
      title: "Count is modular time",
      missionId,
      goal: "Count is modular time",
      place: "Q ← (Q+1) mod 2^n on posedge",
      truth: "Binary flips many bits; Gray flips one",
      blurb: "Up-counters wrap — time is modular in the box.",
    };
  }

  if (missionId === "sf.x86-micro") {
    return {
      title: "Surface ≠ execute",
      missionId,
      goal: "Surface ≠ execute",
      place: "x86 can expand to multiple µops",
      truth: "RV often names the split in the asm",
      blurb: "CISC decode cost is real — mem-src and jcc are the teaching cases.",
    };
  }
  if (missionId === "sf.handshake") {
    return {
      title: "Transfer iff VALID and READY",
      missionId,
      goal: "Transfer iff VALID and READY",
      place: "Same-cycle handshake — else backpressure",
      truth: "VALID without READY means hold data stable",
      blurb: "Interconnect hygiene: fire only when both sides agree.",
    };
  }
  if (missionId === "sf.rv-explain") {
    return {
      title: "Explain the RV spine you built",
      missionId,
      goal: "Explain the RV spine you built",
      place: "Fetch · decode · RF · ALU · mem · writeback",
      truth: "Single-cycle still has five jobs on one clock",
      blurb: "Oral cert: name the path for add vs load vs branch.",
    };
  }

  if (missionId === "sf.voltage") {
    return {
      missionId,
      title: "Valid levels",
      goal: "Levels are a contract",
      place: "Classify Vin vs VIL/VIH for the family",
      truth: "Mid-rail is INVALID — not a soft 1",
      blurb: "NML/NMH are noise room; compose drivers with receivers carefully.",
    };
  }
  if (missionId === "sf.cpi-reflect") {
    return {
      missionId,
      title: "CPI after bubbles",
      goal: "CPI = 1 + stalls/insts",
      place: "Count bubbles from load-use / mispredict",
      truth: "Hazards raise CPI above the ideal 1.0",
      blurb: "Performance is a first-class digital outcome — attack the biggest stall source.",
    };
  }
  if (missionId === "sf.kmap2") {
    return {
      missionId,
      title: "K-map groups",
      goal: "Larger groups = fewer literals",
      place: "Group power-of-two neighbors (Gray order)",
      truth: "Three 1s often become Y = A + B",
      blurb: "Click minterms ON, read SOP from essential groups.",
    };
  }
  if (missionId === "sf.meta-sync") {
    return {
      missionId,
      title: "Two-flop sync",
      goal: "Two flops buy resolve time",
      place: "Async into FF1, FF2 samples FF1",
      truth: "One FF on async is the bug",
      blurb: "Metastability: never feed async straight into the rest of the machine.",
    };
  }
  if (missionId === "sf.fp-order") {
    return {
      missionId,
      title: "Float compare",
      goal: "Never sort floats as ints",
      place: "Sign/exp/frac fields — IEEE order",
      truth: "NaN compares are unordered",
      blurb: "Sign bit lies for magnitude; +0 and -0 can match in value.",
    };
  }
  if (missionId === "sf.datapath1") {
    return {
      missionId,
      title: "Single-cycle map",
      goal: "Five jobs, one clock",
      place: "PC · IMEM · RF · ALU · DMEM · NPC",
      truth: "lw lights DMEM; add may not",
      blurb: "Single-cycle still walks the whole path each beat.",
    };
  }
  if (missionId === "sf.cache-hit") {
    return {
      missionId,
      title: "Hit or miss",
      goal: "Index + tag compare",
      place: "Valid bit and tag must match",
      truth: "Miss fills the line; hit is mux from the set",
      blurb: "Cache is compare + mux — memory hierarchy opener.",
    };
  }
  if (missionId === "sf.path-synth") {
    return {
      missionId,
      title: "Path synthesis",
      goal: "Connect ALU · timing · hazard",
      place: "Oral prompts with model answers",
      truth: "Setup is pre-edge; hold is post-edge",
      blurb: "Exit ticket: period helps setup, not hold; load-use can still bubble.",
    };
  }
  if (missionId === "sf.cla-idea") {
    return {
      missionId,
      title: "Lookahead",
      goal: "g generates, p propagates",
      place: "GP then parallel carries",
      truth: "Ripple depth ≈ width; CLA target depth is flatter",
      blurb: "CLA precomputes carries from generate/propagate bits.",
    };
  }
  if (missionId === "sf.setup-hold") {
    return {
      missionId,
      title: "Setup & hold",
      goal: "Edge neighborhood contract",
      place: "t_su before rise · t_h after rise",
      truth: "Not the whole high phase",
      blurb: "Setup asks if D is final before the edge; hold is a short post-edge window.",
    };
  }
  if (missionId === "sf.pipe-hazard") {
    return {
      missionId,
      title: "Why the bubble?",
      goal: "Some gaps forwarding cannot hide",
      place: "Load-use: data arrives in MEM, use needs EX",
      truth: "Interlock inserts a stall bubble",
      blurb: "Forwarding isn't magic — structural producer→consumer gaps remain.",
    };
  }

  if (missionId === "sf.cmos-inv") {
    return {
      missionId,
      title: "CMOS inverter",
      goal: "Complementary pull-up / pull-down",
      place: "P on top, N on bottom — Vin steers which path",
      truth: "Mid Vin is the illegal fight/soft zone",
      blurb: "Rails are strong; the middle is not a legal logic level.",
    };
  }
  if (missionId === "sf.cmos-nand") {
    return {
      missionId,
      title: "CMOS NAND",
      goal: "Series N, parallel P",
      place: "Both inputs high pull Y low",
      truth: "Y=0 only when A=B=1",
      blurb: "NAND is the dense CMOS gate — De Morgan dual of NOR structure.",
    };
  }
  if (missionId === "sf.fsm-door" || missionId === "sf.fsm-toggle") {
    return {
      missionId,
      title: "FSM step",
      goal: "State + input → next + output",
      place: "Trace one edge at a time",
      truth: "Mealy output can depend on input this cycle",
      blurb: "Door/toggle: remember the bit that combinational logic forgets.",
    };
  }
  if (missionId === "sf.shift-reg" || missionId === "sf.uart-shift") {
    return {
      missionId,
      title: "Serial shift",
      goal: "Each edge walks bits one step",
      place: "SI into Q0, older bits shift deeper",
      truth: "Ring is one-hot rotate; UART is serial sample",
      blurb: "Shift registers turn time into a wire chain.",
    };
  }
  if (missionId === "sf.rv32i-sum" || missionId === "sf.rv32i-build") {
    return {
      missionId,
      title: "RV core path",
      goal: "Wire the spine then prove with Core Lab",
      place: "Fetch · decode · RF · ALU · writeback",
      truth: "RUN track needs a passing program, not a pretty schematic",
      blurb: "Assemble is BUILD; sum is RUN — explain is the oral cert.",
    };
  }
  if (missionId === "sf.alu-w4" || missionId === "sf.alu-w8" || missionId === "sf.alu-or") {
    return {
      missionId,
      title: "ALU width",
      goal: "OP selects the lane across the bus",
      place: "Slice the bit, then stack width",
      truth: "Same A/B wires — different algebra via OP",
      blurb: "Width grows buses, not a new story per bit.",
    };
  }
  if (missionId === "sf.add-w4" || missionId === "sf.add2") {
    return {
      missionId,
      title: "Ripple width",
      goal: "Carry walks bit0 → MSB",
      place: "Chain full adders; watch Cout escape",
      truth: "Ripple depth ≈ width",
      blurb: "Feel serial carry before CLA flattens it.",
    };
  }
  if (missionId === "sf.reg-w4") {
    return {
      missionId,
      title: "Wide register",
      goal: "N bits share one clock and WE",
      place: "Stack enabled bits; SEL not required for a single word",
      truth: "WE=0 holds the whole word",
      blurb: "A register is parallel mem-bits with shared control.",
    };
  }
  if (missionId === "sf.gray2") {
    return {
      missionId,
      title: "Gray count",
      goal: "Neighbors flip one bit",
      place: "Step Gray — watch multi-hot corruption",
      truth: "Binary flips many; Gray flips one",
      blurb: "Async interfaces love single-bit transitions.",
    };
  }
  if (missionId === "sf.pla-sop") {
    return {
      missionId,
      title: "PLA / majority",
      goal: "AND plane then OR plane",
      place: "Products AB+AC+BC for majority",
      truth: "Two votes to win",
      blurb: "PLA is structured SOP — same story as the K-map cover.",
    };
  }
  if (missionId === "sf.mutex-light" || missionId === "sf.traffic") {
    return {
      missionId,
      title: "One-hot safety",
      goal: "SAFE iff exactly one lamp",
      place: "Mutex check on G/Y/R",
      truth: "Multi-hot is the classic bug",
      blurb: "Encoding safety is a digital property — catch it with logic.",
    };
  }
  if (missionId === "sf.jk-ff" || missionId === "sf.sr-nor") {
    return {
      missionId,
      title: "Latch / JK",
      goal: "Never drive SR=11 on NOR SR",
      place: "JK: J=K=1 toggles on the edge",
      truth: "Hold is 00; toggle is edge memory",
      blurb: "Async set/reset vs clocked next-state — know which machine you are in.",
    };
  }
  if (missionId === "sf.dec24" || missionId === "sf.pri-enc") {
    return {
      missionId,
      title: "Encode / decode",
      goal: "Priority: A beats B",
      place: "Decoder is one-hot out; encoder collapses requests",
      truth: "Both request still encodes A",
      blurb: "Arbiter slice — V says any request; Y is the winner.",
    };
  }
  if (missionId === "sf.cmp-gt") {
    return {
      missionId,
      title: "Greater-than",
      goal: "GT = A AND NOT B on 1-bit",
      place: "Compare is difference detection",
      truth: "Equality is zero XOR",
      blurb: "Magnitude compare builds from bit slices + priority of MSB.",
    };
  }
  if (missionId === "sf.setup-live") {
    return {
      missionId,
      title: "Live setup/hold",
      goal: "Violate on purpose, then fix",
      place: "Hold fail / setup fail beats in the coach",
      truth: "Edge neighborhood — not the whole high",
      blurb: "Interactive timing: see Q corrupt when the contract breaks.",
    };
  }
  if (missionId === "sf.ring3") {
    return {
      missionId,
      title: "Ring token",
      goal: "Keep one-hot under rotate",
      place: "Seed 100 then posedge walk",
      truth: "Multi-hot means the ring died",
      blurb: "Token circulation is mutex in time.",
    };
  }

  if (missionId === "sf.timing-delay") {
    return {
      missionId,
      title: "Not quite instant",
      goal: "Gates take time",
      place: "Watch tcd then tpd after A flips",
      truth: "Contamination before propagation — Y may be X in between",
      blurb: "tcd: earliest Y may move. tpd: latest Y must be valid. Don't sample the soft middle.",
    };
  }
  if (missionId === "sf.seq-10") {
    return {
      missionId,
      title: "Sequence detector",
      goal: "Remember how much of 10 you have seen",
      place: "FSM states for prefix of the pattern",
      truth: "Mealy can pulse Y on the recognizing edge",
      blurb: "Overlapping sequences need careful next-state — draw the trace.",
    };
  }
  if (missionId === "sf.rom-lut") {
    return {
      missionId,
      title: "ROM / LUT",
      goal: "Address selects a truth row",
      place: "2→1 LUT — toggle cells or Load XOR",
      truth: "FPGA fabric is LUTs; programming is the table",
      blurb: "Pure function of address — no sequential state in the ROM itself.",
    };
  }
  if (missionId === "sf.rv-decode") {
    return {
      missionId,
      title: "RV opcode lanes",
      goal: "Control steers which ALU lane wins",
      place: "S selects XOR vs OR (or wider funct)",
      truth: "Operands stay shared — decode is mux select",
      blurb: "Opcode bits are the select bus for the datapath.",
    };
  }
  if (missionId === "sf.gate1-boss") {
    return {
      missionId,
      title: "Gate 1 boss",
      goal: "Rebuild with NAND universality",
      place: "De Morgan bubble-push — OR of NOTs",
      truth: "Only 11 makes NAND 0",
      blurb: "One gate family can rebuild the lab — prove it on the boss board.",
    };
  }
  return null;
}

