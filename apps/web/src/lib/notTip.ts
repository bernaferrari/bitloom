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

function notTipForMissionEn(missionId: string | null | undefined): NotTip | null {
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
      place: "Place C-NOT between input A and LED Y · Living Device",
      truth: "A=0 -> Y=1 · A=1 -> Y=0 · Living Device",
      blurb: "One wire in, inverted out — feel the button flip the lamp on Living Device.",
    };
  }
  if (missionId === "sf.and") {
    return {
      missionId,
      title: "Both must agree",
      goal: "Y = A AND B",
      place: "Place C-AND; wire A,B in and Y out · Living Device",
      truth: "Y=1 only when A=1 and B=1 · Living Device",
      blurb:
        "Predict first, then build — conjunction is a rule the board can feel on Living Device.",
    };
  }
  if (missionId === "sf.mux21") {
    return {
      missionId,
      title: "Pick a lane",
      goal: "Y = S ? B : A",
      place: "Build or seed a 2:1 mux; S selects the data lane · Living Device",
      truth: "S=0 passes A · S=1 passes B · Living Device",
      blurb: "Select is control, not data — two lanes, one output on Living Device.",
    };
  }
  if (missionId === "sf.half-add") {
    return {
      missionId,
      title: "Add two bits",
      goal: "S = A XOR B · C = A AND B",
      place: "XOR for sum, AND for carry — or seed the half-adder · Living Device",
      truth: "1+1 -> S=0 C=1 · only one 1 -> S=1 C=0 · Living Device",
      blurb: "Sum is parity; carry is both-true. Place-value starts here on Living Device.",
    };
  }
  if (missionId === "sf.full-add") {
    return {
      missionId,
      title: "Full adder",
      goal: "S = A XOR B XOR Cin · Cout = majority(A,B,Cin)",
      place: "Two half-adders + OR for Cout, or seed the FA · Living Device",
      truth: "Cout=1 when at least two of A,B,Cin are 1 · Living Device",
      blurb: "Cin is just another vote — chain FAs for width on Living Device.",
    };
  }
  if (missionId === "sf.cmp-eq") {
    return {
      missionId,
      title: "Equal bits",
      goal: "EQ = NOT (A XOR B)  (or A XNOR B)",
      place: "XOR then NOT — equal when difference is 0 · Living Device",
      truth: "EQ=1 iff A and B match · Living Device",
      blurb: "Equality is zero difference — XOR detects mismatch on Living Device.",
    };
  }

  if (missionId === "sf.code-and") {
    return {
      title: "Ports follow the def",
      missionId,
      goal: "Ports follow the def",
      place: "C-CODE / structure — signature is the pinout · Living Device",
      truth: "args = inputs · return tuple = outputs · Living Device",
      blurb: "Edit code → pins move. Structure is not a separate drawing on Living Device.",
    };
  }
  if (missionId === "sf.or-static") {
    return {
      title: "Either path can assert Y",
      missionId,
      goal: "Either path can assert Y",
      place: "OR (or two parallel routes) · Living Device",
      truth: "Y=1 if A or B is 1 · Living Device",
      blurb: "Blueprint: either path — disjunction, not both-required on Living Device.",
    };
  }

  if (missionId === "sf.gate1-boss") {
    return {
      title: "Build with NAND universality",
      missionId,
      goal: "Build with NAND universality",
      place: "NAND (De Morgan) — bubble-push to OR of NOTs · Living Device",
      truth: "Y=NOT(A AND B); only 11 makes 0 · Living Device",
      blurb: "Gate-1 boss: one gate family can rebuild the lab on Living Device.",
    };
  }

  if (missionId === "sf.edge-rise") {
    return {
      title: "Pulse only on 0→1",
      missionId,
      goal: "Pulse only on 0→1",
      place: "Y = A AND NOT Q (Q samples A) · Living Device",
      truth: "High A alone is not an edge · Living Device",
      blurb: "Mealy rise detect — level-high must not keep Y=1 on Living Device.",
    };
  }
  if (missionId === "sf.alu-bit") {
    return {
      title: "OP selects the lane",
      missionId,
      goal: "OP selects the lane",
      place: "XOR/OR/AND/ADD muxed bit slice · Living Device",
      truth: "Same A,B — different algebra via OP · Living Device",
      blurb: "ALU is shared buses + function select, not four separate units on Living Device.",
    };
  }

  if (missionId === "sf.branch-pc") {
    return {
      title: "NEXT is a mux",
      missionId,
      goal: "NEXT is a mux",
      place: "TAKEN ? TGT : PC+4 · Living Device",
      truth: "Control steers fetch — not the ALU result alone · Living Device",
      blurb:
        "Branch is why Next-PC is a mux — control hazard root before pipelining on Living Device.",
    };
  }

  if (missionId === "sf.shift2") {
    return {
      title: "Shift is wiring",
      missionId,
      goal: "Shift is wiring",
      place: "S chooses pass vs {A0,0} · Living Device",
      truth: "<<1 zero-fills LSB — no adder required · Living Device",
      blurb: "Left shift is a mux of wire remaps, not arithmetic magic on Living Device.",
    };
  }
  if (missionId === "sf.regfile2") {
    return {
      title: "Array + WE + read mux",
      missionId,
      goal: "Array + WE + read mux",
      place: "SEL picks slot for Q and for writes · Living Device",
      truth: "WE=0 holds; posedge writes only when WE=1 · Living Device",
      blurb: "Regfile is storage cells with a write port and a read mux on Living Device.",
    };
  }

  if (missionId === "sf.mem-bit" || missionId === "sf.reg-hold") {
    return {
      title: "WE chooses load vs hold",
      missionId,
      goal: "WE chooses load vs hold",
      place: "D = (WE AND Din) OR (NOT WE AND Q) · Living Device",
      truth: "WE=0 recirculates Q on the edge · Living Device",
      blurb: "A register bit is a mux into a FF — not free memory on Living Device.",
    };
  }
  if (missionId === "sf.counter2" || missionId === "sf.counter4") {
    return {
      title: "Count is modular time",
      missionId,
      goal: "Count is modular time",
      place: "Q ← (Q+1) mod 2^n on posedge · Living Device",
      truth: missionId === "sf.counter4"
        ? "15 → 0 on the next rising edge; falling edges hold the count."
        : "3 → 0 on the next rising edge; falling edges hold the count.",
      blurb: "Up-counters wrap — time is modular in the box on Living Device.",
    };
  }

  if (missionId === "sf.x86-micro") {
    return {
      title: "Surface ≠ execute",
      missionId,
      goal: "Surface ≠ execute",
      place: "x86 can expand to multiple µops · Living Device",
      truth: "RV often names the split in the asm · Living Device",
      blurb: "CISC decode cost is real — mem-src and jcc are the teaching cases on Living Device.",
    };
  }
  if (missionId === "sf.handshake") {
    return {
      title: "Transfer iff VALID and READY",
      missionId,
      goal: "Transfer iff VALID and READY",
      place: "Same-cycle handshake — else backpressure · Living Device",
      truth: "VALID without READY means hold data stable · Living Device",
      blurb: "Interconnect hygiene: fire only when both sides agree on Living Device.",
    };
  }
  if (missionId === "sf.rv-explain") {
    return {
      title: "Explain the RV spine you built",
      missionId,
      goal: "Explain the RV spine you built",
      place: "Fetch · decode · RF · ALU · mem · writeback · Living Device",
      truth: "Single-cycle still has five jobs on one clock · Living Device",
      blurb: "Oral cert: name the path for add vs load vs branch on Living Device.",
    };
  }

  if (missionId === "sf.voltage") {
    return {
      missionId,
      title: "Valid levels",
      goal: "Levels are a contract",
      place: "Classify Vin vs VIL/VIH for the family · Living Device",
      truth: "Mid-rail is INVALID — not a soft 1 · Living Device",
      blurb: "NML/NMH are noise room; compose drivers with receivers carefully on Living Device.",
    };
  }
  if (missionId === "sf.cpi-reflect") {
    return {
      missionId,
      title: "CPI after bubbles",
      goal: "CPI = 1 + stalls/insts",
      place: "Count bubbles from load-use / mispredict · Living Device",
      truth: "Hazards raise CPI above the ideal 1.0 · Living Device",
      blurb:
        "Performance is a first-class digital outcome — attack the biggest stall source on Living Device.",
    };
  }
  if (missionId === "sf.kmap2") {
    return {
      missionId,
      title: "K-map groups",
      goal: "Larger groups = fewer literals",
      place: "Group power-of-two neighbors (Gray order) · Living Device",
      truth: "Three 1s often become Y = A + B · Living Device",
      blurb: "Click minterms ON, read SOP from essential groups on Living Device.",
    };
  }
  if (missionId === "sf.meta-sync") {
    return {
      missionId,
      title: "Two-flop sync",
      goal: "Two flops buy resolve time",
      place: "Async into FF1, FF2 samples FF1 · Living Device",
      truth: "One FF on async is the bug · Living Device",
      blurb:
        "Metastability: never feed async straight into the rest of the machine on Living Device.",
    };
  }
  if (missionId === "sf.fp-order") {
    return {
      missionId,
      title: "Float compare",
      goal: "Never sort floats as ints",
      place: "Sign/exp/frac fields — IEEE order · Living Device",
      truth: "NaN compares are unordered · Living Device",
      blurb: "Sign bit lies for magnitude; +0 and -0 can match in value on Living Device.",
    };
  }
  if (missionId === "sf.datapath1") {
    return {
      missionId,
      title: "Single-cycle map",
      goal: "Five jobs, one clock",
      place: "PC · IMEM · RF · ALU · DMEM · NPC · Living Device",
      truth: "lw lights DMEM; add may not · Living Device",
      blurb: "Single-cycle still walks the whole path each beat on Living Device.",
    };
  }
  if (missionId === "sf.cache-hit") {
    return {
      missionId,
      title: "Hit or miss",
      goal: "Index + tag compare",
      place: "Valid bit and tag must match · Living Device",
      truth: "Miss fills the line; hit is mux from the set · Living Device",
      blurb: "Cache is compare + mux — memory hierarchy opener on Living Device.",
    };
  }
  if (missionId === "sf.path-synth") {
    return {
      missionId,
      title: "Path synthesis",
      goal: "Connect ALU · timing · hazard",
      place: "Oral prompts with model answers · Living Device",
      truth: "Setup is pre-edge; hold is post-edge · Living Device",
      blurb:
        "Exit ticket: period helps setup, not hold; load-use can still bubble on Living Device.",
    };
  }
  if (missionId === "sf.cla-idea") {
    return {
      missionId,
      title: "Lookahead",
      goal: "g generates, p propagates",
      place: "GP then parallel carries · Living Device",
      truth: "Ripple depth ≈ width; CLA target depth is flatter · Living Device",
      blurb: "CLA precomputes carries from generate/propagate bits on Living Device.",
    };
  }
  if (missionId === "sf.setup-hold") {
    return {
      missionId,
      title: "Setup & hold",
      goal: "Edge neighborhood contract",
      place: "t_su before rise · t_h after rise · Living Device",
      truth: "Not the whole high phase · Living Device",
      blurb:
        "Setup asks if D is final before the edge; hold is a short post-edge window on Living Device.",
    };
  }
  if (missionId === "sf.pipe-hazard") {
    return {
      missionId,
      title: "Why the bubble?",
      goal: "Some gaps forwarding cannot hide",
      place: "Load-use: data arrives in MEM, use needs EX · Living Device",
      truth: "Interlock inserts a stall bubble · Living Device",
      blurb: "Forwarding isn't magic — structural producer→consumer gaps remain on Living Device.",
    };
  }

  if (missionId === "sf.cmos-inv") {
    return {
      missionId,
      title: "CMOS inverter",
      goal: "Complementary pull-up / pull-down",
      place: "P on top, N on bottom — Vin steers which path · Living Device",
      truth: "Mid Vin is the illegal fight/soft zone · Living Device",
      blurb: "Rails are strong; the middle is not a legal logic level on Living Device.",
    };
  }
  if (missionId === "sf.cmos-nand") {
    return {
      missionId,
      title: "CMOS NAND",
      goal: "Series N, parallel P",
      place: "Both inputs high pull Y low · Living Device",
      truth: "Y=0 only when A=B=1 · Living Device",
      blurb: "NAND is the dense CMOS gate — De Morgan dual of NOR structure on Living Device.",
    };
  }
  if (missionId === "sf.fsm-door" || missionId === "sf.fsm-toggle") {
    return {
      missionId,
      title: "FSM step",
      goal: "State + input → next + output",
      place: "Trace one edge at a time · Living Device",
      truth: "Mealy output can depend on input this cycle · Living Device",
      blurb: "Door/toggle: remember the bit that combinational logic forgets on Living Device.",
    };
  }
  if (missionId === "sf.shift-reg" || missionId === "sf.uart-shift") {
    return {
      missionId,
      title: "Serial shift",
      goal: "Each edge walks bits one step",
      place: "SI into Q0, older bits shift deeper · Living Device",
      truth: "Ring is one-hot rotate; UART is serial sample · Living Device",
      blurb: "Shift registers turn time into a wire chain on Living Device.",
    };
  }
  if (missionId === "sf.rv32i-sum" || missionId === "sf.rv32i-build") {
    return {
      missionId,
      title: "RV core path",
      goal: "Wire the spine then prove with Core Lab",
      place: "Fetch · decode · RF · ALU · writeback · Living Device",
      truth: "RUN track needs a passing program, not a pretty schematic · Living Device",
      blurb: "Assemble is BUILD; sum is RUN — explain is the oral cert on Living Device.",
    };
  }
  if (missionId === "sf.alu-w4" || missionId === "sf.alu-w8" || missionId === "sf.alu-or") {
    return {
      missionId,
      title: "ALU width",
      goal: "OP selects the lane across the bus",
      place: "Slice the bit, then stack width · Living Device",
      truth: "Same A/B wires — different algebra via OP · Living Device",
      blurb: "Width grows buses, not a new story per bit on Living Device.",
    };
  }
  if (missionId === "sf.add-w4" || missionId === "sf.add2") {
    return {
      missionId,
      title: "Ripple width",
      goal: "Carry walks bit0 → MSB",
      place: "Chain full adders; watch Cout escape · Living Device",
      truth: "Ripple depth ≈ width · Living Device",
      blurb: "Feel serial carry before CLA flattens it on Living Device.",
    };
  }
  if (missionId === "sf.reg-w4") {
    return {
      missionId,
      title: "Wide register",
      goal: "N bits share one clock and WE",
      place: "Stack enabled bits; SEL not required for a single word · Living Device",
      truth: "WE=0 holds the whole word · Living Device",
      blurb: "A register is parallel mem-bits with shared control on Living Device.",
    };
  }
  if (missionId === "sf.gray2") {
    return {
      missionId,
      title: "Gray count",
      goal: "Neighbors flip one bit",
      place: "Step Gray — watch multi-hot corruption · Living Device",
      truth: "Binary flips many; Gray flips one · Living Device",
      blurb: "Async interfaces love single-bit transitions on Living Device.",
    };
  }
  if (missionId === "sf.pla-sop") {
    return {
      missionId,
      title: "PLA / majority",
      goal: "AND plane then OR plane",
      place: "Products AB+AC+BC for majority · Living Device",
      truth: "Two votes to win · Living Device",
      blurb: "PLA is structured SOP — same story as the K-map cover on Living Device.",
    };
  }
  if (missionId === "sf.mutex-light" || missionId === "sf.traffic") {
    return {
      missionId,
      title: "One-hot safety",
      goal: "SAFE iff exactly one lamp",
      place: "Mutex check on G/Y/R · Living Device",
      truth: "Multi-hot is the classic bug · Living Device",
      blurb: "Encoding safety is a digital property — catch it with logic on Living Device.",
    };
  }
  if (missionId === "sf.jk-ff" || missionId === "sf.sr-nor") {
    return {
      missionId,
      title: "Latch / JK",
      goal: "Never drive SR=11 on NOR SR",
      place: "JK: J=K=1 toggles on the edge · Living Device",
      truth: "Hold is 00; toggle is edge memory · Living Device",
      blurb:
        "Async set/reset vs clocked next-state — know which machine you are in on Living Device.",
    };
  }
  if (missionId === "sf.dec24" || missionId === "sf.pri-enc") {
    return {
      missionId,
      title: "Encode / decode",
      goal: "Priority: A beats B",
      place: "Decoder is one-hot out; encoder collapses requests · Living Device",
      truth: "Both request still encodes A · Living Device",
      blurb: "Arbiter slice — V says any request; Y is the winner on Living Device.",
    };
  }
  if (missionId === "sf.cmp-gt") {
    return {
      missionId,
      title: "Greater-than",
      goal: "GT = A AND NOT B on 1-bit",
      place: "Compare is difference detection · Living Device",
      truth: "Equality is zero XOR · Living Device",
      blurb: "Magnitude compare builds from bit slices + priority of MSB on Living Device.",
    };
  }
  if (missionId === "sf.setup-live") {
    return {
      missionId,
      title: "Live setup/hold",
      goal: "Violate on purpose, then fix",
      place: "Hold fail / setup fail beats in the coach · Living Device",
      truth: "Edge neighborhood — not the whole high · Living Device",
      blurb: "Interactive timing: see Q corrupt when the contract breaks on Living Device.",
    };
  }
  if (missionId === "sf.ring3") {
    return {
      missionId,
      title: "Ring token",
      goal: "Keep one-hot under rotate",
      place: "Seed 100 then posedge walk · Living Device",
      truth: "Multi-hot means the ring died · Living Device",
      blurb: "Token circulation is mutex in time on Living Device.",
    };
  }

  if (missionId === "sf.timing-delay") {
    return {
      missionId,
      title: "Not quite instant",
      goal: "Gates take time",
      place: "Watch tcd then tpd after A flips · Living Device",
      truth: "Contamination before propagation — Y may be X in between · Living Device",
      blurb:
        "tcd: earliest Y may move. tpd: latest Y must be valid. Don't sample the soft middle on Living Device.",
    };
  }
  if (missionId === "sf.seq-10") {
    return {
      missionId,
      title: "Sequence detector",
      goal: "Remember how much of 10 you have seen",
      place: "FSM states for prefix of the pattern · Living Device",
      truth: "Mealy can pulse Y on the recognizing edge · Living Device",
      blurb: "Overlapping sequences need careful next-state — draw the trace on Living Device.",
    };
  }
  if (missionId === "sf.rom-lut") {
    return {
      missionId,
      title: "ROM / LUT",
      goal: "Address selects a truth row",
      place: "2→1 LUT — toggle cells or Load XOR · Living Device",
      truth: "FPGA fabric is LUTs; programming is the table · Living Device",
      blurb: "Pure function of address — no sequential state in the ROM itself on Living Device.",
    };
  }
  if (missionId === "sf.rv-decode") {
    return {
      missionId,
      title: "RV opcode lanes",
      goal: "Control steers which ALU lane wins",
      place: "S selects XOR vs OR (or wider funct) · Living Device",
      truth: "Operands stay shared — decode is mux select · Living Device",
      blurb: "Opcode bits are the select bus for the datapath on Living Device.",
    };
  }
  if (missionId === "sf.gate1-boss") {
    return {
      missionId,
      title: "Gate 1 boss",
      goal: "Rebuild with NAND universality",
      place: "De Morgan bubble-push — OR of NOTs · Living Device",
      truth: "Only 11 makes NAND 0 · Living Device",
      blurb: "One gate family can rebuild the lab — prove it on the boss board on Living Device.",
    };
  }

  if (missionId === "sf.forward-mux") {
    return {
      missionId,
      title: "Forward the result",
      goal: "Y = FWD ? EX : RF",
      place: "Place C-MUX2; RF/EX data, FWD select · Living Device",
      truth: "FWD=0 passes RF · FWD=1 passes EX · Living Device",
      blurb: "Data hazard fix: bypass before writeback — Living Device shows the fresh path.",
    };
  }

  if (missionId === "sf.load-use-stall") {
    return {
      missionId,
      title: "Stall the load-use",
      goal: "BUBBLE = LOAD ∧ USE",
      place: "Place C-AND; LOAD and USE in, BUBBLE out · Living Device",
      truth: "BUBBLE=1 only when LOAD=1 and USE=1 · Living Device",
      blurb: "Forward cannot rescue MEM-stage data — pay one bubble on Living Device.",
    };
  }

  if (missionId === "sf.ready-valid") {
    return {
      missionId,
      title: "Ready/valid fire",
      goal: "FIRE = VALID ∧ READY",
      place: "Place C-AND; VALID and READY in, FIRE out · Living Device",
      truth: "FIRE=1 only when both VALID and READY are 1 · Living Device",
      blurb: "Handshake transfer is agreement — Living Device lights only on both high.",
    };
  }

  if (missionId === "sf.tag-hit") {
    return {
      missionId,
      title: "Tag hit lamp",
      goal: "HIT = TAG_EQ ∧ VALID",
      place: "Place C-AND; TAG_EQ and VALID in, HIT out · Living Device",
      truth: "HIT=1 only when tag matches and line is valid · Living Device",
      blurb: "Cache hit is match AND present — Living Device lamp is the hit bit.",
    };
  }

  if (missionId === "sf.two-ff") {
    return {
      missionId,
      title: "Two-flop sync",
      goal: "S1←ASYNC, SYNC←S1 on shared CLK",
      place: "Place 2× C-REGISTER in series; shared CLK · Living Device",
      truth: "First flop may go metastable; second samples after resolve time · Living Device",
      blurb: "CDC starter: two flops reduce (not eliminate) async risk — Living Device chain.",
    };
  }

  if (missionId === "sf.or-cover") {
    return {
      missionId,
      title: "OR covers three 1s",
      goal: "Y = A ∨ B",
      place: "Place C-OR; A and B in, Y out · Living Device",
      truth: "Y=0 only at AB=00 — three ON minterms, one gate · Living Device",
      blurb: "K-map payoff: simplified cover is literally an OR on Living Device.",
    };
  }

  if (missionId === "sf.wb-mux") {
    return {
      missionId,
      title: "Writeback mux",
      goal: "WD = MEMTOREG ? MEM : ALU",
      place: "Place C-MUX2; ALU/MEM data, MEMTOREG select, WD out · Living Device",
      truth: "MEMTOREG=1 on loads picks MEM; else ALU result · Living Device",
      blurb: "Single-cycle WB stage is one mux — Living Device before the stage-map desk.",
    };
  }

  if (missionId === "sf.stall-tax") {
    return {
      missionId,
      title: "Stall tax lamp",
      goal: "EXTRA = LU ∨ BR",
      place: "Place C-OR; LU and BR in, EXTRA out · Living Device",
      truth: "Either hazard class inserts a bubble cycle — CPI ≈ 1 + rate(EXTRA) · Living Device",
      blurb:
        "Feel the tax bit before the CPI desk — Living Device OR of load-use and branch penalties.",
    };
  }

  if (missionId === "sf.tri-state") {
    return {
      title: "Driven or floating",
      missionId,
      goal: "EN drives 0/1; EN off floats Z — two drivers fight as X",
      place: "Tri-state buffer / bus enable · Living Device",
      truth: "Z = silence, X = fight · Living Device four-state",
      blurb: "Law: tri-state enable is a composition contract on Living Device.",
    };
  }
  if (missionId === "sf.open-drain") {
    return {
      title: "Wired-AND pull-up",
      missionId,
      goal: "Open-drain sinks 0; pull-up idles 1 — any sink wins low",
      place: "Open-drain + pull-up · Living Device",
      truth: "Idle high, wired-AND lows · Living Device",
      blurb: "Law: open-drain + pull-up is shared-line honesty on Living Device.",
    };
  }
  if (missionId === "sf.static-hazard") {
    return {
      title: "Static-1 glitch",
      missionId,
      goal: "Momentary 0 while F should stay 1 — add consensus cover",
      place: "SOP covers + consensus term · Living Device",
      truth: "Steady 1 can still glitch without overlap · Living Device",
      blurb: "Law: static-1 hazard is real even when the truth table is right on Living Device.",
    };
  }
  if (missionId === "sf.noise-fanout") {
    return {
      title: "Margins and fanout",
      missionId,
      goal: "NMH/NML and fanout limit legal module composition",
      place: "Voltage thresholds + load count · Living Device",
      truth: "NMH=VOH−VIH, NML=VIL−VOL · Living Device",
      blurb: "Law: noise margins and fanout decide whether modules may connect on Living Device.",
    };
  }

  if (missionId === "sf.dynamic-hazard") {
    return {
      title: "Dynamic hazard",
      missionId,
      goal: "Momentary opposite pulse while F should stay steady",
      place: "Multi-path SOP/POS timing · Living Device",
      truth: "Steady F can still blip from path races · Living Device",
      blurb: "Law: dynamic hazards ride multi-path timing on Living Device.",
    };
  }
  if (missionId === "sf.mealy-moore") {
    return {
      title: "Mealy vs Moore",
      missionId,
      goal: "Mealy Y=f(state,input); Moore Y=f(state)",
      place: "FSM output equation · Living Device",
      truth: "Mealy can change same cycle as input · Living Device",
      blurb: "Law: Mealy vs Moore is an output-timing contract on Living Device.",
    };
  }
  if (missionId === "sf.static-0-hazard") {
    return {
      title: "Static-0 glitch",
      missionId,
      goal: "Momentary 1 while F should stay 0 — dual of static-1",
      place: "POS covers + dual consensus · Living Device",
      truth: "Steady 0 can still glitch high · Living Device",
      blurb: "Law: static-0 hazard is the dual cover problem on Living Device.",
    };
  }

  if (missionId === "sf.branch-predict") {
    return {
      title: "Branch predict",
      missionId,
      goal: "Predictors cut control-hazard CPI; mispredict still costs a bubble",
      place: "Next-PC steer + predictor table · Living Device",
      truth: "Correct predict skips bubble; wrong predict flushes · Living Device",
      blurb: "Law: branch prediction is control-hazard depth on Living Device.",
    };
  }

  if (missionId === "sf.priority-encoder") {
    return {
      title: "Priority encoder",
      missionId,
      goal: "Highest active request wins; valid=0 iff none",
      place: "Request vector → index + valid · Living Device",
      truth: "Priority is arbitration, not a plain binary encoder · Living Device",
      blurb:
        "Law: priority encoder reports the highest active input; valid tracks any request on Living Device.",
    };
  }
  if (missionId === "sf.mag-compare") {
    return {
      title: "Magnitude compare",
      missionId,
      goal: "MSB-first cascade for GT/EQ/LT",
      place: "Bit equals + first difference · Living Device",
      truth: "Comparator cascade ≠ full subtractor flags · Living Device",
      blurb: "Law: magnitude compare freezes on the first MSB difference on Living Device.",
    };
  }
  if (missionId === "sf.johnson-ring") {
    return {
      title: "Johnson and ring",
      missionId,
      goal: "Ring walks n one-hot states; Johnson ~2n",
      place: "Shift + feedback taps · Living Device",
      truth: "Illegal codes need recovery after power-up · Living Device",
      blurb: "Law: ring/Johnson counters still owe illegal-state recovery on Living Device.",
    };
  }
  if (missionId === "sf.schmitt-pull") {
    return {
      title: "Schmitt and pulls",
      missionId,
      goal: "Hysteresis cleans edges; pulls define Z idle",
      place: "Pin thresholds + resistors · Living Device",
      truth: "Two thresholds beat slow/noisy inputs · Living Device",
      blurb: "Law: Schmitt hysteresis and pull resistors keep Living Device pins legal.",
    };
  }
  if (missionId === "sf.async-fifo") {
    return {
      title: "Async FIFO pointers",
      missionId,
      goal: "Gray pointers + sync before full/empty",
      place: "Write/read clocks · Living Device",
      truth: "Raw binary pointer compare across domains corrupts · Living Device",
      blurb: "Law: async FIFO CDC is Gray encode, synchronize, then compare on Living Device.",
    };
  }
  if (missionId === "sf.timing-diagram") {
    return {
      title: "Timing diagram",
      missionId,
      goal: "Setup before the edge; hold after it",
      place: "Data valid window vs clock · Living Device",
      truth: "Hold can fail even when period looks fine · Living Device",
      blurb: "Law: timing diagrams make setup/hold windows legible on Living Device.",
    };
  }
  if (missionId === "sf.endian-align") {
    return {
      title: "Endian and align",
      missionId,
      goal: "LE puts LSB at low address; align traps unaligned",
      place: "Memory map / load-store · Living Device",
      truth: "Endianness is byte order at addresses · Living Device",
      blurb: "Law: endianness and alignment are memory-map contracts on Living Device.",
    };
  }
  if (missionId === "sf.booth-float") {
    return {
      title: "Booth and float",
      missionId,
      goal: "Booth recodes multiply; IEEE-754 packs sign/exp/mant",
      place: "ALU / FP formats · Living Device",
      truth: "Biased exponents; NaN/infinity are payloads · Living Device",
      blurb: "Law: Booth and IEEE-754 are arithmetic transfer depth on Living Device.",
    };
  }
  if (missionId === "sf.debounce-sync") {
    return {
      title: "Debounce and sync",
      missionId,
      goal: "Filter bounce; then two-flop sync async pins",
      place: "Button/async input path · Living Device",
      truth: "Bounce ≠ metastability · Living Device",
      blurb: "Law: debounce and synchronizers fix different pin failures on Living Device.",
    };
  }
  if (missionId === "sf.uart-pwm") {
    return {
      title: "UART and PWM",
      missionId,
      goal: "Start/data/stop framing; duty sets average power",
      place: "Serial line / LED energy · Living Device",
      truth: "Baud and duty are timed contracts · Living Device",
      blurb: "Law: UART frames bytes; PWM duties energy on Living Device.",
    };
  }
  if (missionId === "sf.spi-i2c") {
    return {
      title: "SPI and I2C",
      missionId,
      goal: "CPOL/CPHA + CS; I2C start and ACK",
      place: "Board multi-drop buses · Living Device",
      truth: "SPI is edged+CS; I2C is open-drain ACK · Living Device",
      blurb: "Law: SPI/I2C are multi-drop composition on Living Device.",
    };
  }
  if (missionId === "sf.lfsr-crc") {
    return {
      title: "LFSR and CRC",
      missionId,
      goal: "Tapped shift PRBS; same core folds CRC",
      place: "Shift+XOR feedback · Living Device",
      truth: "All-zero lockout still matters · Living Device",
      blurb: "Law: linear feedback serves PRBS and CRC on Living Device.",
    };
  }
  if (missionId === "sf.onehot-encode") {
    return {
      title: "One-hot encoding",
      missionId,
      goal: "One flop/state vs log2 binary pack",
      place: "FSM state registers · Living Device",
      truth: "Illegal codes need recovery · Living Device",
      blurb: "Law: encoding trades flops for next-state simplicity on Living Device.",
    };
  }
  if (missionId === "sf.barrel-shifter") {
    return {
      title: "Barrel shifter",
      missionId,
      goal: "Log-depth mux tree for any shift/rotate",
      place: "Datapath shifter · Living Device",
      truth: "Rotate reinserts; arithmetic keeps sign · Living Device",
      blurb: "Law: barrel shifters are combinational datapath depth on Living Device.",
    };
  }
  if (missionId === "sf.mmio-trap") {
    return {
      title: "MMIO and traps",
      missionId,
      goal: "Device regs in map; IVT and syscall trap",
      place: "Load/store edge / privilege · Living Device",
      truth: "MMIO is just decoded addresses · Living Device",
      blurb: "Law: MMIO and traps are the OS edge of the datapath on Living Device.",
    };
  }
  if (missionId === "sf.cache-write-tlb") {
    return {
      title: "Cache write and TLB",
      missionId,
      goal: "Write-through/back; TLB miss walks",
      place: "Memory hierarchy · Living Device",
      truth: "Dirty bit marks WB lines · Living Device",
      blurb: "Law: write policy and translation dominate memory cost on Living Device.",
    };
  }
  if (missionId === "sf.microcode-stack") {
    return {
      title: "Microcode and stack",
      missionId,
      goal: "Microstore sequences; ABI owns spill/return",
      place: "Control store / call frame · Living Device",
      truth: "Caller vs callee save is ABI law · Living Device",
      blurb: "Law: microcode and stack ABI are control-plane depth on Living Device.",
    };
  }

  if (missionId === "sf.vga-ps2") {
    return {
      title: "VGA and PS/2",
      missionId,
      goal: "Hsync/vsync porches; PS/2 scan frames",
      place: "Display/keyboard pins · Living Device",
      truth: "Host can inhibit PS/2 clock · Living Device",
      blurb: "Law: timed I/O frames are sequential contracts on Living Device.",
    };
  }
  if (missionId === "sf.reset-cdc") {
    return {
      title: "Reset and CDC",
      missionId,
      goal: "Async assert, sync deassert; legal CDC only",
      place: "Bring-up / clock edges · Living Device",
      truth: "No raw multi-bit crossing · Living Device",
      blurb: "Law: reset and CDC are reliability contracts on Living Device.",
    };
  }
  if (missionId === "sf.sync-fifo-arb") {
    return {
      title: "Sync FIFO and arbiter",
      missionId,
      goal: "Same-clock elastic buffer; one grant",
      place: "Interconnect control · Living Device",
      truth: "Full/empty + ready/valid · Living Device",
      blurb: "Law: buffering and arbitration are interconnect control on Living Device.",
    };
  }
  if (missionId === "sf.ecc-hamming") {
    return {
      title: "ECC Hamming",
      missionId,
      goal: "SECDED locates singles, detects doubles",
      place: "Memory reliability · Living Device",
      truth: "Syndrome points at the bit · Living Device",
      blurb: "Law: ECC is memory reliability depth on Living Device.",
    };
  }
  if (missionId === "sf.hazard-forward") {
    return {
      title: "Hazard and forward",
      missionId,
      goal: "Detect, forward, stall load-use",
      place: "Pipeline control · Living Device",
      truth: "Forward when ready; bubble when not · Living Device",
      blurb: "Law: detect + forward + stall keeps pipelines correct on Living Device.",
    };
  }
  if (missionId === "sf.dma-bus") {
    return {
      title: "DMA and bus",
      missionId,
      goal: "Block moves with bus request/grant",
      place: "System throughput · Living Device",
      truth: "DMA masters; CPU continues · Living Device",
      blurb: "Law: DMA is bus-mastered bulk move on Living Device.",
    };
  }
  if (missionId === "sf.pll-adc") {
    return {
      title: "PLL and ADC",
      missionId,
      goal: "Lock clocks; quantize samples",
      place: "Analog edge under digital law · Living Device",
      truth: "Lock before use; anti-alias before sample · Living Device",
      blurb: "Law: clock gen and conversion sit under the digital abstraction on Living Device.",
    };
  }
  if (missionId === "sf.scoreboard-csr") {
    return {
      title: "Scoreboard and CSR",
      missionId,
      goal: "Track in-flight ops; privileged machine state",
      place: "Issue / trap state · Living Device",
      truth: "CSR writes are privilege-gated · Living Device",
      blurb: "Law: scoreboards and CSRs are control-state depth on Living Device.",
    };
  }

  if (missionId === "sf.jtag-scan") {
    return {
      title: "JTAG and scan",
      missionId,
      goal: "TAP ports + scan shift for ATPG",
      place: "Board test access · Living Device",
      truth: "Test mode must not break mission lamps · Living Device",
      blurb: "Law: DFT is observability depth on Living Device.",
    };
  }
  if (missionId === "sf.clock-power-gate") {
    return {
      title: "Clock and power gate",
      missionId,
      goal: "Stop toggles vs cut VDD with retention",
      place: "Energy under digital law · Living Device",
      truth: "Glitch-free enables still required · Living Device",
      blurb: "Law: gating is energy depth on Living Device.",
    };
  }
  if (missionId === "sf.atomics-lrsc") {
    return {
      title: "Atomics and LR/SC",
      missionId,
      goal: "Indivisible RMW; SC can fail",
      place: "Shared-memory races · Living Device",
      truth: "Forward progress still required · Living Device",
      blurb: "Law: atomics are concurrent memory correctness on Living Device.",
    };
  }
  if (missionId === "sf.mesi-coherence") {
    return {
      title: "MESI coherence",
      missionId,
      goal: "M/E/S/I with bus upgrades",
      place: "Multi-cache truth · Living Device",
      truth: "No silent stale hits · Living Device",
      blurb: "Law: coherence keeps multi-cache memory true on Living Device.",
    };
  }
  if (missionId === "sf.noc-router") {
    return {
      title: "NoC router",
      missionId,
      goal: "Route, VC, credits; avoid deadlock",
      place: "On-chip network · Living Device",
      truth: "Backpressure must not drop flits · Living Device",
      blurb: "Law: NoCs scale interconnect with flow control on Living Device.",
    };
  }
  if (missionId === "sf.timer-irq") {
    return {
      title: "Timer and IRQ",
      missionId,
      goal: "Compare raises IRQ; claim/complete",
      place: "System attention · Living Device",
      truth: "Handlers still clear causes · Living Device",
      blurb: "Law: timers and IRQs are attention depth on Living Device.",
    };
  }
  if (missionId === "sf.page-table-walk") {
    return {
      title: "Page table walk",
      missionId,
      goal: "TLB miss walks levels; leaf PTE gates",
      place: "Virtual memory · Living Device",
      truth: "Faults escalate to software · Living Device",
      blurb: "Law: page walks are virtual memory depth on Living Device.",
    };
  }
  if (missionId === "sf.muldiv-unit") {
    return {
      title: "Mul/div unit",
      missionId,
      goal: "Mul short/array; div iterative busy",
      place: "Long-latency ALU · Living Device",
      truth: "Scoreboard/busy protects younger ops · Living Device",
      blurb: "Law: mul/div units are long-latency ALU depth on Living Device.",
    };
  }

  if (missionId === "sf.i2s-audio") {
    return {
      title: "I2S audio",
      missionId,
      goal: "SCK/WS/SD frame L/R samples",
      place: "Digital audio stream · Living Device",
      truth: "Underrun starves the DAC · Living Device",
      blurb: "Law: I2S is timed serial audio on Living Device.",
    };
  }
  if (missionId === "sf.axi-lite") {
    return {
      title: "AXI-lite fabric",
      missionId,
      goal: "AW/W/B and AR/R with VALID/READY",
      place: "SoC memory map fabric · Living Device",
      truth: "Illegal READY/VALID deps deadlock · Living Device",
      blurb: "Law: bus fabrics are multi-channel handshakes on Living Device.",
    };
  }
  if (missionId === "sf.qspi-flash") {
    return {
      title: "QSPI flash",
      missionId,
      goal: "Wide SPI phases; XIP maps flash",
      place: "Boot/storage interconnect · Living Device",
      truth: "CS disciplines multi-drop · Living Device",
      blurb: "Law: QSPI is storage+boot interconnect on Living Device.",
    };
  }
  if (missionId === "sf.can-ctrl") {
    return {
      title: "CAN controller",
      missionId,
      goal: "Dominant/recessive ID arbitration",
      place: "Field multi-drop bus · Living Device",
      truth: "ACK/error frames protect integrity · Living Device",
      blurb: "Law: CAN is robust real-time interconnect on Living Device.",
    };
  }
  if (missionId === "sf.delay-slot") {
    return {
      title: "Branch delay slot",
      missionId,
      goal: "Slot executes; modern squash+predict",
      place: "Classic control hazard · Living Device",
      truth: "Control-hazard cost remains · Living Device",
      blurb: "Law: delay slots are historical control-hazard depth on Living Device.",
    };
  }
  if (missionId === "sf.split-cache") {
    return {
      title: "Split I/D cache",
      missionId,
      goal: "Parallel Harvard L1; fence/inval stores",
      place: "Fetch/load bandwidth · Living Device",
      truth: "Store-to-I needs coherence duty · Living Device",
      blurb: "Law: split caches buy bandwidth with coherence duty on Living Device.",
    };
  }
  if (missionId === "sf.watchdog-por") {
    return {
      title: "Watchdog and POR",
      missionId,
      goal: "Rails then run; kick or reset",
      place: "Bring-up / runaway firmware · Living Device",
      truth: "Filter glitches on both · Living Device",
      blurb: "Law: POR/watchdog are reliability edges on Living Device.",
    };
  }
  if (missionId === "sf.mipi-csi") {
    return {
      title: "MIPI CSI",
      missionId,
      goal: "HS/LP lanes; short packets bound frames",
      place: "Camera packet stream · Living Device",
      truth: "Lane timing keeps pixels aligned · Living Device",
      blurb: "Law: CSI is high-speed sensor interconnect on Living Device.",
    };
  }

  if (missionId === "sf.usb-device") {
    return {
      title: "USB device",
      missionId,
      goal: "Endpoints after enumeration; ACK/NAK/STALL",
      place: "Host-scheduled serial · Living Device",
      truth: "Backpressure without buffer overrun · Living Device",
      blurb: "Law: USB is host-scheduled interconnect on Living Device.",
    };
  }
  if (missionId === "sf.pcie-link") {
    return {
      title: "PCIe link",
      missionId,
      goal: "Layers + LTSSM; credits pace TLPs",
      place: "High-speed host fabric · Living Device",
      truth: "Train before L0 traffic · Living Device",
      blurb: "Law: PCIe is layered high-speed interconnect on Living Device.",
    };
  }
  if (missionId === "sf.secure-boot") {
    return {
      title: "Secure boot",
      missionId,
      goal: "ROM root verifies signed image",
      place: "Trusted bring-up · Living Device",
      truth: "Fail closed to recovery/reset · Living Device",
      blurb: "Law: secure boot is trust-chain depth at reset on Living Device.",
    };
  }
  if (missionId === "sf.crypto-aes") {
    return {
      title: "AES crypto",
      missionId,
      goal: "Round transforms; mode chains blocks",
      place: "Bulk confidentiality engine · Living Device",
      truth: "ECB is usually the wrong mode · Living Device",
      blurb: "Law: AES is datapath crypto depth on Living Device.",
    };
  }
  if (missionId === "sf.iommu-map") {
    return {
      title: "IOMMU map",
      missionId,
      goal: "Device DMA translated; faults isolate",
      place: "DMA virtual memory · Living Device",
      truth: "Buggy masters cannot scribble DRAM · Living Device",
      blurb: "Law: IOMMU is DMA isolation depth on Living Device.",
    };
  }
  if (missionId === "sf.fpu-pipe") {
    return {
      title: "FPU pipe",
      missionId,
      goal: "Multi-cycle FP with scoreboard/round",
      place: "Long-latency numeric path · Living Device",
      truth: "Busy protects younger ops · Living Device",
      blurb: "Law: FPU pipes are long-latency numeric depth on Living Device.",
    };
  }
  if (missionId === "sf.sd-emmc") {
    return {
      title: "SD/eMMC",
      missionId,
      goal: "CMD commands; DAT blocks + CRC",
      place: "Card/embedded storage · Living Device",
      truth: "Init before block traffic · Living Device",
      blurb: "Law: SD/eMMC is block-storage interconnect on Living Device.",
    };
  }
  if (missionId === "sf.hdmi-link") {
    return {
      title: "HDMI link",
      missionId,
      goal: "PCLK + TMDS; blanking carries control",
      place: "Display egress · Living Device",
      truth: "Blanking is not wasted time · Living Device",
      blurb: "Law: display links are high-speed timed interconnect on Living Device.",
    };
  }

  if (missionId === "sf.virtio-queue") {
    return {
      title: "Virtio queue",
      missionId,
      goal: "Descriptor/avail/used rings + kick",
      place: "Paravirtual I/O · Living Device",
      truth: "Barriers before notify · Living Device",
      blurb: "Law: virtio is ring-based device I/O on Living Device.",
    };
  }
  if (missionId === "sf.sha-trng") {
    return {
      title: "SHA and TRNG",
      missionId,
      goal: "Hash compresses blocks; TRNG needs health",
      place: "Integrity and entropy · Living Device",
      truth: "LFSR is not true entropy · Living Device",
      blurb: "Law: hash/TRNG engines are trust datapath depth on Living Device.",
    };
  }
  if (missionId === "sf.gpio-pinmux") {
    return {
      title: "GPIO and pinmux",
      missionId,
      goal: "Alternate functions; match dir/pull/drive",
      place: "Pad composition · Living Device",
      truth: "Wrong pull fights the net · Living Device",
      blurb: "Law: pinmux is pad composition on Living Device.",
    };
  }
  if (missionId === "sf.sg-dma") {
    return {
      title: "Scatter-gather DMA",
      missionId,
      goal: "Descriptor chains for non-contiguous buffers",
      place: "Bulk I/O without CPU copies · Living Device",
      truth: "Completion retires the chain · Living Device",
      blurb: "Law: SG-DMA is descriptor DMA depth on Living Device.",
    };
  }
  if (missionId === "sf.cxl-link") {
    return {
      title: "CXL link",
      missionId,
      goal: ".io/.cache/.mem on coherent attach",
      place: "Cache-coherent device memory · Living Device",
      truth: "Coherency still required · Living Device",
      blurb: "Law: CXL is coherent memory-attach depth on Living Device.",
    };
  }
  if (missionId === "sf.hbm-stack") {
    return {
      title: "HBM stack",
      missionId,
      goal: "Stacked channels; refresh still rules",
      place: "3D bandwidth memory · Living Device",
      truth: "Timing bounds correctness · Living Device",
      blurb: "Law: HBM is stacked high-bandwidth memory depth on Living Device.",
    };
  }
  if (missionId === "sf.ucie-die") {
    return {
      title: "UCIe die-to-die",
      missionId,
      goal: "D2D flits + sideband; package limits reach",
      place: "Chiplet interconnect · Living Device",
      truth: "Retimers when reach demands · Living Device",
      blurb: "Law: die-to-die I/O is package-scale interconnect on Living Device.",
    };
  }
  if (missionId === "sf.i3c-bus") {
    return {
      title: "I3C bus",
      missionId,
      goal: "Dynamic addr + in-band IRQ on two wires",
      place: "Next-gen sensor bus · Living Device",
      truth: "Still multi-drop composition · Living Device",
      blurb: "Law: I3C is evolved multi-drop sensor interconnect on Living Device.",
    };
  }

  if (missionId === "sf.ethernet-mac") {
    return {
      title: "Ethernet MAC",
      missionId,
      goal: "Preamble/SFD/FCS; PHY handoff",
      place: "Packet wire · Living Device",
      truth: "CRC drops corrupt frames · Living Device",
      blurb: "Law: Ethernet MAC is packet interconnect depth on Living Device.",
    };
  }
  if (missionId === "sf.dram-ctrl") {
    return {
      title: "DRAM controller",
      missionId,
      goal: "ACT/PRE/REF with bank timing",
      place: "Off-chip DRAM protocol · Living Device",
      truth: "tRCD/tRP still bind correctness · Living Device",
      blurb: "Law: DRAM control is timed off-chip memory depth on Living Device.",
    };
  }
  if (missionId === "sf.serdes-cdr") {
    return {
      title: "SerDes CDR",
      missionId,
      goal: "Parallel↔serial; lock from edges",
      place: "Multi-gigabit lanes · Living Device",
      truth: "Lock before payload trust · Living Device",
      blurb: "Law: SerDes/CDR is physical-layer interconnect depth on Living Device.",
    };
  }
  if (missionId === "sf.tpm-puf") {
    return {
      title: "TPM and PUF",
      missionId,
      goal: "PCR extends; PUF needs enroll",
      place: "Hardware root secrets · Living Device",
      truth: "Attest only after bind · Living Device",
      blurb: "Law: TPM/PUF are hardware trust anchors on Living Device.",
    };
  }
  if (missionId === "sf.nvme-queue") {
    return {
      title: "NVMe queues",
      missionId,
      goal: "SQ/CQ doorbells; IRQ completes",
      place: "Flash SSD host protocol · Living Device",
      truth: "No per-word CPU polling · Living Device",
      blurb: "Law: NVMe is queue-pair storage protocol depth on Living Device.",
    };
  }
  if (missionId === "sf.linker-elf") {
    return {
      title: "Linker and ELF",
      missionId,
      goal: "Sections, relocs, entry",
      place: "Objects to image · Living Device",
      truth: "e_entry starts the program · Living Device",
      blurb: "Law: link/ELF is program image composition depth on Living Device.",
    };
  }
  if (missionId === "sf.hypervisor-vm") {
    return {
      title: "Hypervisor VM",
      missionId,
      goal: "VM-exit sensitive ops; stage-2 translate",
      place: "Machines on machines · Living Device",
      truth: "Host regains control on exit · Living Device",
      blurb: "Law: virtualization is nested control/memory depth on Living Device.",
    };
  }
  if (missionId === "sf.frac-pll") {
    return {
      title: "Fractional PLL",
      missionId,
      goal: "Modulate N for fine steps; watch jitter",
      place: "Non-integer clocks · Living Device",
      truth: "Spurs trade with resolution · Living Device",
      blurb: "Law: frac-N PLL is precision clock depth on Living Device.",
    };
  }

  if (missionId === "sf.formal-bmc") {
    return {
      title: "Formal BMC",
      missionId,
      goal: "Unroll k; SAT finds CEX waveforms",
      place: "Proof not just tests · Living Device",
      truth: "CEX becomes a debug wave · Living Device",
      blurb: "Law: formal BMC is exhaustive-bounded verification depth on Living Device.",
    };
  }
  if (missionId === "sf.openroad-flow") {
    return {
      title: "OpenROAD flow",
      missionId,
      goal: "Synth→place→CTS→route; function before DRC",
      place: "RTL toward silicon · Living Device",
      truth: "Timing violations force redesign · Living Device",
      blurb: "Law: open ASIC flow is physical realization after Living Device proof.",
    };
  }
  if (missionId === "sf.dvfs-island") {
    return {
      title: "DVFS island",
      missionId,
      goal: "Scale V/f; shifters at boundaries",
      place: "Energy vs speed · Living Device",
      truth: "Isolation protects crossings · Living Device",
      blurb: "Law: DVFS is energy management depth on Living Device.",
    };
  }
  if (missionId === "sf.sar-dac") {
    return {
      title: "SAR ADC and DAC",
      missionId,
      goal: "Bit trials vs DAC; hold must stay flat",
      place: "Analog numbers · Living Device",
      truth: "Droop corrupts codes · Living Device",
      blurb: "Law: SAR/DAC is conversion depth on Living Device.",
    };
  }
  if (missionId === "sf.rtos-task") {
    return {
      title: "RTOS tasks",
      missionId,
      goal: "Priority schedule; short ISR + defer",
      place: "Firmware concurrency · Living Device",
      truth: "Critical sections protect shares · Living Device",
      blurb: "Law: RTOS is concurrent firmware depth on Living Device.",
    };
  }
  if (missionId === "sf.yosys-fpga") {
    return {
      title: "Yosys FPGA flow",
      missionId,
      goal: "Synth→map→P&R; fix timing after function",
      place: "Open FPGA compile · Living Device",
      truth: "Fmax reports gate the bitstream · Living Device",
      blurb: "Law: open FPGA flow is implementation after Living Device proof.",
    };
  }
  if (missionId === "sf.canfd-lin") {
    return {
      title: "CAN-FD and LIN",
      missionId,
      goal: "FD speeds data phase; LIN is master-scheduled",
      place: "Automotive buses · Living Device",
      truth: "Error handling still required · Living Device",
      blurb: "Law: CAN-FD/LIN are vehicle interconnect depth on Living Device.",
    };
  }
  if (missionId === "sf.gpio-irq") {
    return {
      title: "GPIO IRQ",
      missionId,
      goal: "Sense+mask+clear; sync async pins",
      place: "Pin events to CPU · Living Device",
      truth: "Debounce before NVIC · Living Device",
      blurb: "Law: GPIO IRQ is pad-event attention depth on Living Device.",
    };
  }

  if (missionId === "sf.equiv-lec") {
    return {
      title: "Equivalence LEC",
      missionId,
      goal: "Compare golden vs revised; CEX cone debug",
      place: "RTL vs netlist truth · Living Device",
      truth: "Non-eq points become cones · Living Device",
      blurb: "Law: LEC is implementation-fidelity depth after Living Device proof.",
    };
  }
  if (missionId === "sf.sta-signoff") {
    return {
      title: "STA signoff",
      missionId,
      goal: "Setup/hold + OCV corners; function first",
      place: "Timing closure · Living Device",
      truth: "Failing paths force redesign · Living Device",
      blurb: "Law: STA signoff is multi-corner timing depth after Living Device function.",
    };
  }
  if (missionId === "sf.k-induction") {
    return {
      title: "k-induction",
      missionId,
      goal: "Base 0..k + step; CEX on fail",
      place: "Stronger-than-BMC proofs · Living Device",
      truth: "Failed step still yields prefix CEX · Living Device",
      blurb: "Law: k-induction is stronger-than-BMC proof depth on Living Device.",
    };
  }
  if (missionId === "sf.em-ir-drop") {
    return {
      title: "EM and IR drop",
      missionId,
      goal: "IR is voltage loss; EM is wearout",
      place: "Power integrity · Living Device",
      truth: "Logic-correct still dies on bad rails · Living Device",
      blurb: "Law: EM/IR is power-grid reliability depth on Living Device.",
    };
  }
  if (missionId === "sf.devicetree-zephyr") {
    return {
      title: "Devicetree Zephyr",
      missionId,
      goal: "compatible binds; reg/IRQ must match map",
      place: "Board description for RTOS · Living Device",
      truth: "Wrong addresses bind wrong drivers · Living Device",
      blurb: "Law: devicetree is board/firmware contract depth on Living Device.",
    };
  }
  if (missionId === "sf.rust-embedded-rt") {
    return {
      title: "Rust embedded RT",
      missionId,
      goal: "no_std + ownership; unsafe at MMIO",
      place: "Safe firmware runtime · Living Device",
      truth: "Races blocked except explicit unsafe · Living Device",
      blurb: "Law: Rust RT is memory-safe firmware depth on Living Device.",
    };
  }
  if (missionId === "sf.atpg-patterns") {
    return {
      title: "ATPG patterns",
      missionId,
      goal: "Fault models + scan; coverage is completeness",
      place: "Manufacturing test · Living Device",
      truth: "Coverage reports what silicon catches · Living Device",
      blurb: "Law: ATPG is manufacturing-test depth on Living Device designs.",
    };
  }
  if (missionId === "sf.advanced-packaging") {
    return {
      title: "Advanced packaging",
      missionId,
      goal: "Interposer/bridge + bumps; thermal/reach limits",
      place: "Chiplets in one package · Living Device",
      truth: "Thermals bound multi-die links · Living Device",
      blurb: "Law: advanced packaging is multi-die integration depth on Living Device.",
    };
  }

  if (missionId === "sf.riscv-pmp") {
    return {
      title: "RISC-V PMP",
      missionId,
      goal: "PMP matches phys ranges; deny traps",
      place: "Physical memory protection · Living Device",
      truth: "Privilege still filters RAM · Living Device",
      blurb: "Law: PMP is physical-side privilege depth on Living Device RISC-V.",
    };
  }
  if (missionId === "sf.sv39-walk") {
    return {
      title: "Sv39 page walk",
      missionId,
      goal: "3-level walk; V+perms or fault",
      place: "Virtual memory · Living Device",
      truth: "Faults protect isolation · Living Device",
      blurb: "Law: Sv39 is virtual-memory depth under Living Device cores.",
    };
  }
  if (missionId === "sf.rvv-vector") {
    return {
      title: "RVV vectors",
      missionId,
      goal: "VL×SEW/LMUL lanes; mask/tail safe",
      place: "Vector lanes · Living Device",
      truth: "Inactive lanes stay clean · Living Device",
      blurb: "Law: RVV is data-parallel depth on Living Device cores.",
    };
  }
  if (missionId === "sf.debug-module") {
    return {
      title: "Debug module",
      missionId,
      goal: "Halt hart; DMI abstract access",
      place: "Halt and examine · Living Device",
      truth: "Not an app breakpoint library · Living Device",
      blurb: "Law: debug module is silicon observability depth on Living Device SoCs.",
    };
  }
  if (missionId === "sf.chisel-hdl") {
    return {
      title: "Chisel HDL gen",
      missionId,
      goal: "Elaborate generators → FIRRTL → Verilog",
      place: "Generator HDL · Living Device",
      truth: "Parameters expand before gates · Living Device",
      blurb: "Law: Chisel is generative-HDL depth above Living Device RTL.",
    };
  }
  if (missionId === "sf.raid-levels") {
    return {
      title: "RAID levels",
      missionId,
      goal: "Stripe/mirror/parity trade capacity",
      place: "Storage redundancy · Living Device",
      truth: "Rebuild tax is real · Living Device",
      blurb: "Law: RAID is multi-disk reliability depth under Living Device data paths.",
    };
  }
  if (missionId === "sf.sbom-supply") {
    return {
      title: "SBOM supply chain",
      missionId,
      goal: "Inventory versions; CVE maps to shipped bits",
      place: "Know what you ship · Living Device",
      truth: "Bitstreams count too · Living Device",
      blurb: "Law: SBOM is software/firmware supply-chain depth on Living Device releases.",
    };
  }
  if (missionId === "sf.wifi-ble-mac") {
    return {
      title: "Wi-Fi/BLE MAC",
      missionId,
      goal: "CSMA/CA + BLE adv; retries/budget",
      place: "Wireless MAC basics · Living Device",
      truth: "Spectrum is shared · Living Device",
      blurb: "Law: Wi-Fi/BLE MAC is wireless medium-access depth on Living Device devices.",
    };
  }

  if (missionId === "sf.spectre-fence") {
    return {
      title: "Spectre fences",
      missionId,
      goal: "Transient load + cache residue; fences curb window",
      place: "Speculative side channels · Living Device",
      truth: "ISA-correct still leaks microarch · Living Device",
      blurb:
        "Law: side-channel depth is microarchitectural honesty beyond Living Device ISA specs.",
    };
  }
  if (missionId === "sf.rowhammer-trr") {
    return {
      title: "Rowhammer TRR",
      missionId,
      goal: "Adjacent ACT disturbs; TRR refreshes victims",
      place: "DRAM disturbance · Living Device",
      truth: "ECC may miss multi-bit flips · Living Device",
      blurb: "Law: Rowhammer is physical-memory integrity depth under Living Device DRAM.",
    };
  }
  if (missionId === "sf.btb-ras") {
    return {
      title: "BTB and RAS",
      missionId,
      goal: "BTB targets; RAS call/return links",
      place: "Next-fetch prediction · Living Device",
      truth: "Under/overflow still mispredicts · Living Device",
      blurb: "Law: BTB/RAS is control-flow prediction depth on Living Device pipelines.",
    };
  }
  if (missionId === "sf.cdc-reconverge") {
    return {
      title: "CDC reconvergence",
      missionId,
      goal: "Per-bit sync ≠ vector-safe; Gray/handshake",
      place: "Multi-bit CDC hazards · Living Device",
      truth: "Illegal pairs are real · Living Device",
      blurb: "Law: reconvergence is multi-bit CDC depth beyond single-flop Living Device sync.",
    };
  }
  if (missionId === "sf.mbist-patterns") {
    return {
      title: "MBIST patterns",
      missionId,
      goal: "MARCH R/W sequences; repair maps bad lines",
      place: "On-chip memory test · Living Device",
      truth: "Not the same as logic ATPG · Living Device",
      blurb: "Law: MBIST is embedded-memory manufacturing depth on Living Device SoCs.",
    };
  }
  if (missionId === "sf.boundary-scan") {
    return {
      title: "Boundary scan",
      missionId,
      goal: "EXTEST drives/captures pins via TAP",
      place: "Board interconnect test · Living Device",
      truth: "No bed-of-nails required · Living Device",
      blurb: "Law: boundary scan is board-level DFT depth around Living Device packages.",
    };
  }
  if (missionId === "sf.ic3-pdr") {
    return {
      title: "IC3/PDR",
      missionId,
      goal: "Frames + clause generalization; CEX or invariant",
      place: "Incremental safety proofs · Living Device",
      truth: "Stronger than bounded BMC alone · Living Device",
      blurb: "Law: IC3/PDR is modern model-checking depth beyond BMC on Living Device properties.",
    };
  }
  if (missionId === "sf.cxl-mem") {
    return {
      title: "CXL.mem",
      missionId,
      goal: "HDM load/store; mode picks coherence owner",
      place: "Memory expander links · Living Device",
      truth: "Latency tax vs local DRAM · Living Device",
      blurb: "Law: CXL.mem is cacheable-device-memory depth on Living Device servers.",
    };
  }

  if (missionId === "sf.tlb-shootdown") {
    return {
      title: "TLB shootdown",
      missionId,
      goal: "PTE change → invalidate TLBs; ASID tags spaces",
      place: "Stale translations · Living Device",
      truth: "Multi-hart cache of VA→PA · Living Device",
      blurb: "Law: TLB shootdown is multi-core virtual-memory coherence depth on Living Device.",
    };
  }
  if (missionId === "sf.lsq-store-fwd") {
    return {
      title: "LSQ store forward",
      missionId,
      goal: "Younger load forwards from older matching store",
      place: "Memory ordering in the pipe · Living Device",
      truth: "Address/size must match · Living Device",
      blurb: "Law: LSQ/forwarding is memory pipeline depth on Living Device cores.",
    };
  }
  if (missionId === "sf.iommu-translate") {
    return {
      title: "IOMMU translate",
      missionId,
      goal: "Device IOVA→PA; blocks wild DMA",
      place: "Device DMA safety · Living Device",
      truth: "Untrusted devices stay fenced · Living Device",
      blurb: "Law: IOMMU is DMA isolation depth on Living Device SoCs.",
    };
  }
  if (missionId === "sf.tee-enclave") {
    return {
      title: "TEE enclave",
      missionId,
      goal: "Measured + sealed; OS cannot read secrets",
      place: "Trusted execution · Living Device",
      truth: "Hostile OS still blocked · Living Device",
      blurb: "Law: TEE is hardware-backed trust depth on Living Device platforms.",
    };
  }
  if (missionId === "sf.amba-chi") {
    return {
      title: "AMBA CHI",
      missionId,
      goal: "Split channels + home node coherence",
      place: "Scalable coherence mesh · Living Device",
      truth: "Beyond small snoopy buses · Living Device",
      blurb: "Law: CHI is server-class coherence-protocol depth on Living Device interconnects.",
    };
  }
  if (missionId === "sf.microcode-seq") {
    return {
      title: "Microcode sequencer",
      missionId,
      goal: "Complex op → ordered uops; precise restart",
      place: "Complex op decomposition · Living Device",
      truth: "Exceptions stay precise · Living Device",
      blurb: "Law: microcode is CISC/helper-depth under Living Device simple pipelines.",
    };
  }
  if (missionId === "sf.chipkill-ecc") {
    return {
      title: "Chipkill ECC",
      missionId,
      goal: "Whole-device/symbol correct; tax on capacity",
      place: "Device-level DRAM survival · Living Device",
      truth: "Beyond SECDED bits · Living Device",
      blurb:
        "Law: chipkill is multi-bit device-failure depth beyond SECDED on Living Device memory.",
    };
  }
  if (missionId === "sf.retention-ff") {
    return {
      title: "Retention flops",
      missionId,
      goal: "Keep state on live rail; clamp islands",
      place: "Power-gate without amnesia · Living Device",
      truth: "Sneak paths still clamped · Living Device",
      blurb: "Law: retention is power-domain state depth under Living Device CMOS islands.",
    };
  }

  if (missionId === "sf.mesi-protocol") {
    return {
      title: "MESI protocol",
      missionId,
      goal: "M exclusive write; S share; I miss",
      place: "Cache line ownership · Living Device",
      truth: "Snoop keeps writers honest · Living Device",
      blurb: "Law: MESI is classic snooping-coherence depth on Living Device multiprocessors.",
    };
  }
  if (missionId === "sf.directory-coher") {
    return {
      title: "Directory coherence",
      missionId,
      goal: "Home tracks sharers; targeted messages",
      place: "Scale beyond broadcast · Living Device",
      truth: "No full-chip snoop storm · Living Device",
      blurb:
        "Law: directory coherence is scalable-sharing depth beyond snoopy Living Device buses.",
    };
  }
  if (missionId === "sf.noc-qos") {
    return {
      title: "NoC QoS",
      missionId,
      goal: "VCs + classes; prevent starvation",
      place: "Fair on-chip traffic · Living Device",
      truth: "Latency-critical flows stay alive · Living Device",
      blurb: "Law: NoC QoS is shared-fabric scheduling depth on Living Device SoCs.",
    };
  }
  if (missionId === "sf.tilelink-uh") {
    return {
      title: "TileLink UH",
      missionId,
      goal: "A request / D response; UH adds bursts/cached",
      place: "RISC-V SoC fabric · Living Device",
      truth: "Managers and clients complete txns · Living Device",
      blurb: "Law: TileLink is open RISC-V interconnect depth on Living Device SoCs.",
    };
  }
  if (missionId === "sf.serdes-eq") {
    return {
      title: "SerDes equalization",
      missionId,
      goal: "CTLE/DFE open the eye; adapt drift",
      place: "Open a closed eye · Living Device",
      truth: "Channel loss is physical · Living Device",
      blurb: "Law: SerDes equalization is physical-link depth under Living Device protocols.",
    };
  }
  if (missionId === "sf.link-retry") {
    return {
      title: "Link retry buffer",
      missionId,
      goal: "Buffer until ACK; NAK replays flits",
      place: "Recover corrupt flits · Living Device",
      truth: "Below software sockets · Living Device",
      blurb: "Law: link retry is reliable-transport depth under Living Device fabrics.",
    };
  }
  if (missionId === "sf.axi-stream") {
    return {
      title: "AXI-Stream",
      missionId,
      goal: "VALID/READY beats; TLAST ends packet",
      place: "Dataflow without addresses · Living Device",
      truth: "Backpressure without address phases · Living Device",
      blurb: "Law: AXI-Stream is addressless dataflow depth on Living Device accelerators.",
    };
  }
  if (missionId === "sf.dll-deskew") {
    return {
      title: "DLL deskew",
      missionId,
      goal: "Delay-lock phase; lanes align independently",
      place: "Align multi-bit arrival · Living Device",
      truth: "Not the same as PLL multiply · Living Device",
      blurb: "Law: DLL deskew is timing-alignment depth under Living Device high-speed I/O.",
    };
  }

  if (missionId === "sf.apb-bridge") {
    return {
      title: "APB bridge",
      missionId,
      goal: "Setup then access; PREADY completes",
      place: "Slow peripherals · Living Device",
      truth: "Simple regs without full AXI · Living Device",
      blurb: "Law: APB is peripheral-bus depth under Living Device SoC fabrics.",
    };
  }
  if (missionId === "sf.wishbone-classic") {
    return {
      title: "Wishbone classic",
      missionId,
      goal: "CYC+STB until ACK",
      place: "Open SoC bus · Living Device",
      truth: "FPGA IP shares one sync bus · Living Device",
      blurb: "Law: Wishbone is open-core bus depth on Living Device FPGA SoCs.",
    };
  }
  if (missionId === "sf.flash-ftl") {
    return {
      title: "Flash FTL",
      missionId,
      goal: "LBA→page remap; GC after overwrite",
      place: "Hide erase blocks · Living Device",
      truth: "Host sees a flat disk · Living Device",
      blurb: "Law: FTL is NAND abstraction depth under Living Device storage.",
    };
  }
  if (missionId === "sf.rpmb-auth") {
    return {
      title: "RPMB auth",
      missionId,
      goal: "Counter+MAC; blocks rollback",
      place: "Replay-protected storage · Living Device",
      truth: "Hostile host cannot silently rewind · Living Device",
      blurb: "Law: RPMB is tamper-evident storage depth on Living Device secure products.",
    };
  }
  if (missionId === "sf.store-buffer") {
    return {
      title: "Store buffer",
      missionId,
      goal: "Retire into buffer; drain to cache; loads may forward",
      place: "Decouple retire from DRAM · Living Device",
      truth: "Pipe keeps moving · Living Device",
      blurb: "Law: store buffer is memory-consistency plumbing depth on Living Device cores.",
    };
  }
  if (missionId === "sf.fault-inject") {
    return {
      title: "Fault injection",
      missionId,
      goal: "Glitch skips checks; detect+redundancy raise cost",
      place: "Glitch the trust boundary · Living Device",
      truth: "Physical attacks are real · Living Device",
      blurb: "Law: fault injection is physical-attack depth against Living Device secure boots.",
    };
  }
  if (missionId === "sf.ddr5-train") {
    return {
      title: "DDR5 train",
      missionId,
      goal: "Train delays/Vref before traffic",
      place: "Bring up DRAM eyes · Living Device",
      truth: "Cold boot needs eyes first · Living Device",
      blurb: "Law: DDR5 train is high-speed DRAM bring-up depth on Living Device platforms.",
    };
  }
  if (missionId === "sf.ucie-retimer") {
    return {
      title: "UCIe retimer",
      missionId,
      goal: "Recover+retransmit extends reach",
      place: "Longer die-to-die reach · Living Device",
      truth: "Beyond bare PHY pass-through · Living Device",
      blurb: "Law: UCIe retimer is die-to-die reach depth on Living Device multi-die systems.",
    };
  }

  if (missionId === "sf.t-ff") {
    return {
      title: "T flip-flop",
      missionId,
      goal: "D = T XOR Q into a REGISTER on CLK",
      place: "Toggle cell · Living Device",
      truth: "Counters are made of these · Living Device",
      blurb: "Law: Toggle cell — the counter atom on Living Device.",
    };
  }
  if (missionId === "sf.d-latch") {
    return {
      title: "Gated D latch",
      missionId,
      goal: "While EN=1, Q tracks D; EN=0 freezes Q",
      place: "Level-sensitive memory · Living Device",
      truth: "Transparent when enabled · Living Device",
      blurb: "Law: Transparent when enabled — latch before flip-flop on Living Device.",
    };
  }
  if (missionId === "sf.parity3") {
    return {
      title: "Odd parity tree",
      missionId,
      goal: "XOR tree: P = A XOR B XOR C",
      place: "Detect flipped bits · Living Device",
      truth: "First reliability code · Living Device",
      blurb: "Law: Parity is the first reliability code on Living Device wires.",
    };
  }
  if (missionId === "sf.majority3") {
    return {
      title: "3-input majority",
      missionId,
      goal: "Y = (A∧B)∨(A∧C)∨(B∧C)",
      place: "Vote of three · Living Device",
      truth: "Same cover as adder Cout · Living Device",
      blurb: "Law: Vote logic — reliability and carry share one cover on Living Device.",
    };
  }

  if (missionId === "sf.xor2") {
    return {
      title: "Difference bit",
      missionId,
      goal: "Place XOR; Y is 1 only when A≠B",
      place: "Disagree lamp · Living Device",
      truth: "Half-adder Sum atom · Living Device",
      blurb: "Law: Exclusive-or — the disagree lamp on Living Device.",
    };
  }
  if (missionId === "sf.nand2") {
    return {
      title: "Universal NAND",
      missionId,
      goal: "Place NAND; Y drops only when A=B=1",
      place: "Universal brick · Living Device",
      truth: "Build NOT/AND from NAND · Living Device",
      blurb: "Law: NAND completeness — one gate family on Living Device.",
    };
  }
  if (missionId === "sf.nor2") {
    return {
      title: "Universal NOR",
      missionId,
      goal: "Place NOR; Y is 1 only when A=B=0",
      place: "Other universal brick · Living Device",
      truth: "SR latches use NOR · Living Device",
      blurb: "Law: NOR completeness — latches and duals on Living Device.",
    };
  }
  if (missionId === "sf.valid-stall") {
    return {
      title: "Valid stall",
      missionId,
      goal: "AND VALID with NOT READY",
      place: "Backpressure lamp · Living Device",
      truth: "Hold data while stalled · Living Device",
      blurb: "Law: Stall is the other half of ready/valid on Living Device.",
    };
  }
  if (missionId === "sf.sel-oe-drive") {
    return {
      title: "Select and OE drive",
      missionId,
      goal: "AND SEL with OE for DRIVE",
      place: "Enable before the pin fights · Living Device",
      truth: "No silent bus fights · Living Device",
      blurb: "Law: Enable discipline — no silent bus fights on Living Device.",
    };
  }

  if (missionId === "sf.sipo2") {
    return {
      title: "SIPO shift out",
      missionId,
      goal: "Two registers in series: DIN→Q1→Q0 on CLK",
      place: "Serial-in parallel-out · Living Device",
      truth: "UART/SPI receivers · Living Device",
      blurb: "Law: Serial-in parallel-out — widen the wire on Living Device.",
    };
  }
  if (missionId === "sf.piso2") {
    return {
      title: "PISO shift in",
      missionId,
      goal: "LOAD captures A/B; then shift SOUT on CLK",
      place: "Parallel-in serial-out · Living Device",
      truth: "SPI masters · Living Device",
      blurb: "Law: Parallel-in serial-out — narrow the word on Living Device.",
    };
  }
  if (missionId === "sf.demux12") {
    return {
      title: "1:2 demux",
      missionId,
      goal: "Y0=D AND NOT S; Y1=D AND S",
      place: "Steer one wire to many · Living Device",
      truth: "Decoder cousin · Living Device",
      blurb: "Law: Demux steers one wire to many on Living Device.",
    };
  }
  if (missionId === "sf.arbiter2") {
    return {
      title: "2-way priority arbiter",
      missionId,
      goal: "G0=R0; G1=R1 AND NOT R0",
      place: "Shared resource without fights · Living Device",
      truth: "Grants stay one-hot · Living Device",
      blurb: "Law: Priority arbiter — shared resource without fights on Living Device.",
    };
  }
  if (missionId === "sf.glitch-filter") {
    return {
      title: "Two-sample glitch filter",
      missionId,
      goal: "Two flops sample A; AND them for Y",
      place: "Kill spikes before logic · Living Device",
      truth: "Agree twice · Living Device",
      blurb: "Law: Agree twice — kill spikes before logic on Living Device.",
    };
  }

  if (missionId === "sf.pc-inc") {
    return {
      title: "PC plus one",
      missionId,
      goal: "N0 = NOT PC0; N1 = PC0 XOR PC1",
      place: "Next-PC fetch atom · Living Device",
      truth: "Sequential instruction stream · Living Device",
      blurb: "Law: Next-PC — sequential fetch atom on Living Device.",
    };
  }
  if (missionId === "sf.zero-detect") {
    return {
      title: "ALU zero flag",
      missionId,
      goal: "Z = NOT (B0 OR B1)",
      place: "Branch condition atom · Living Device",
      truth: "beq/bne read Z · Living Device",
      blurb: "Law: Zero detect — branch condition atom on Living Device.",
    };
  }
  if (missionId === "sf.imm-mux") {
    return {
      title: "Immediate srcB mux",
      missionId,
      goal: "2:1 mux: USEI picks IMM else REG",
      place: "I-type ALU srcB · Living Device",
      truth: "Reg or immediate · Living Device",
      blurb: "Law: Imm vs reg — datapath srcB on Living Device.",
    };
  }
  if (missionId === "sf.bin2gray") {
    return {
      title: "Binary to Gray",
      missionId,
      goal: "G1=B1; G0=B1 XOR B0",
      place: "Safe multi-bit CDC pointers · Living Device",
      truth: "Async FIFO pointers · Living Device",
      blurb: "Law: Gray code — safe multi-bit CDC pointers on Living Device.",
    };
  }
  if (missionId === "sf.byte-we") {
    return {
      title: "Byte write qualify",
      missionId,
      goal: "AND WE with SEL for the lane",
      place: "Partial stores · Living Device",
      truth: "Don't stomp neighbor bytes · Living Device",
      blurb: "Law: Lane WE — partial stores without stomping neighbors on Living Device.",
    };
  }

  if (missionId === "sf.aoi21") {
    return {
      title: "AOI21 complex gate",
      missionId,
      goal: "Y low if A=1 or both B and C are 1",
      place: "Complex CMOS density · Living Device",
      truth: "AND-OR-Invert in one stage · Living Device",
      blurb: "Law: Complex CMOS — fewer stages on Living Device paths.",
    };
  }
  if (missionId === "sf.cmos-nor") {
    return {
      title: "CMOS NOR dual",
      missionId,
      goal: "Place NOR; Y is 1 only when A=B=0",
      place: "Parallel nMOS pull-down · Living Device",
      truth: "Dual of NAND · Living Device",
      blurb: "Law: NOR dual — complete the CMOS pair on Living Device.",
    };
  }
  if (missionId === "sf.push-pull") {
    return {
      title: "Push-pull buffer",
      missionId,
      goal: "Two NOTs in series: Y follows A",
      place: "Restore levels · Living Device",
      truth: "Non-inverting drive · Living Device",
      blurb: "Law: Non-inverting restore — drive strength on Living Device.",
    };
  }
  if (missionId === "sf.lfsr3") {
    return {
      title: "3-bit LFSR",
      missionId,
      goal: "DIN = Q1 XOR Q0 into a 3-bit shift on CLK",
      place: "Pseudo-random bits · Living Device",
      truth: "Avoid all-zero lock · Living Device",
      blurb: "Law: Linear feedback — cheap randomness on Living Device.",
    };
  }
  if (missionId === "sf.slt-bit") {
    return {
      title: "Set-less-than bit",
      missionId,
      goal: "LT = (NOT A) AND B",
      place: "Unsigned 1-bit compare · Living Device",
      truth: "slt into a GPR · Living Device",
      blurb: "Law: SLT — compare into a GPR bit on Living Device.",
    };
  }
  if (missionId === "sf.cdc-pulse") {
    return {
      title: "Pulse into other clock",
      missionId,
      goal: "Toggle on A pulse; sync into B; XOR for edge",
      place: "Pulse across clocks · Living Device",
      truth: "Don't chase thin pulses · Living Device",
      blurb: "Law: Pulse handshake across clocks on Living Device.",
    };
  }
  if (missionId === "sf.pwm2") {
    return {
      title: "2-bit PWM slice",
      missionId,
      goal: "Count on CLK; PWM = count < {D1,D0}",
      place: "Duty from a counter · Living Device",
      truth: "Time-average analog · Living Device",
      blurb: "Law: PWM — time-average analog from bits on Living Device.",
    };
  }

  if (missionId === "sf.od-and") {
    return {
      title: "Open-drain wired-AND",
      missionId,
      goal: "AND models pulled-up open-drain agreement",
      place: "Shared open-drain bus · Living Device",
      truth: "Pull-up makes the 1 · Living Device",
      blurb: "Law: Wired-AND — shared open-drain truth on Living Device.",
    };
  }
  if (missionId === "sf.sign-ext") {
    return {
      title: "Sign extend 1→2",
      missionId,
      goal: "Wire S to both E1 and E0",
      place: "Widen signed values · Living Device",
      truth: "Don't zero-extend negatives · Living Device",
      blurb: "Law: Sign extend — keep signed value when widening on Living Device.",
    };
  }
  if (missionId === "sf.rca2") {
    return {
      title: "2-bit ripple adder",
      missionId,
      goal: "Two full-adders; wire Cout0 → Cin1",
      place: "Ripple carry chain · Living Device",
      truth: "Critical path is the carry · Living Device",
      blurb: "Law: Ripple carry — simple width on Living Device.",
    };
  }
  if (missionId === "sf.rr-arb") {
    return {
      title: "Round-robin arbiter",
      missionId,
      goal: "Register last grant; flip preference when both request",
      place: "Fair grants · Living Device",
      truth: "State remembers the winner · Living Device",
      blurb: "Law: Round-robin — fairness with memory on Living Device.",
    };
  }
  if (missionId === "sf.hazard-or") {
    return {
      title: "Pipeline hazard OR",
      missionId,
      goal: "OR the three hazard flags into HZ",
      place: "Any hazard stalls · Living Device",
      truth: "RAW/WAW/WAR unite · Living Device",
      blurb: "Law: Hazard unite — one stall line on Living Device.",
    };
  }
  if (missionId === "sf.edge-both") {
    return {
      title: "Both-edge pulse",
      missionId,
      goal: "Register A; Y = A XOR Qprev",
      place: "Rise or fall · Living Device",
      truth: "DDR-style edges · Living Device",
      blurb: "Law: Any transition — dual-edge awareness on Living Device.",
    };
  }
  if (missionId === "sf.moore-out") {
    return {
      title: "Moore output decode",
      missionId,
      goal: "OUT = S1 AND NOT S0",
      place: "Outputs from state only · Living Device",
      truth: "Glitch-safer than Mealy · Living Device",
      blurb: "Law: Moore outs — state paints the pins on Living Device.",
    };
  }

  if (missionId === "sf.xnor2") {
    return {
      title: "Equality bit",
      missionId,
      goal: "Place XNOR; Y is 1 when A=B",
      place: "Agree lamp · Living Device",
      truth: "¬XOR equality · Living Device",
      blurb: "Law: Equality — the agree lamp on Living Device.",
    };
  }
  if (missionId === "sf.parity-even") {
    return {
      title: "Even parity tree",
      missionId,
      goal: "Odd-parity XOR tree, then invert",
      place: "Even ones light · Living Device",
      truth: "Dual of odd parity · Living Device",
      blurb: "Law: Even parity — the other reliability polarity on Living Device.",
    };
  }
  if (missionId === "sf.mealy-out") {
    return {
      title: "Mealy output gate",
      missionId,
      goal: "Z = S AND X",
      place: "State and input paint Z · Living Device",
      truth: "Same-cycle reaction · Living Device",
      blurb: "Law: Mealy outs — input paints with state on Living Device.",
    };
  }
  if (missionId === "sf.onehot-ok") {
    return {
      title: "One-hot legality",
      missionId,
      goal: "Exactly one of A/B/C is high",
      place: "Illegal multi-hot · Living Device",
      truth: "Mutex police · Living Device",
      blurb: "Law: One-hot police — illegal states glow on Living Device.",
    };
  }
  if (missionId === "sf.gray-inc") {
    return {
      title: "Gray code +1",
      missionId,
      goal: "Gray cycle 00→01→11→10→00",
      place: "One-bit pointer step · Living Device",
      truth: "Async FIFO walk · Living Device",
      blurb: "Law: Gray step — safe pointer walk on Living Device.",
    };
  }
  if (missionId === "sf.byp-mux") {
    return {
      title: "Forwarding bypass mux",
      missionId,
      goal: "2:1 mux: FWD picks EX else RF",
      place: "Steal just-made value · Living Device",
      truth: "Fix RAW without full stall · Living Device",
      blurb: "Law: Bypass — steal the just-made value on Living Device.",
    };
  }
  if (missionId === "sf.gp-bit") {
    return {
      title: "CLA generate/propagate",
      missionId,
      goal: "G = A AND B; P = A XOR B",
      place: "CLA vocabulary · Living Device",
      truth: "Parallel carry prep · Living Device",
      blurb: "Law: G and P — CLA's vocabulary on Living Device.",
    };
  }

  if (missionId === "sf.tag-valid") {
    return {
      title: "Valid qualifies tag hit",
      missionId,
      goal: "HIT = EQ AND V",
      place: "Cold lines don't hit · Living Device",
      truth: "Valid bit gates the match · Living Device",
      blurb: "Law: Valid bit — cold lines don't hit on Living Device.",
    };
  }
  if (missionId === "sf.dirty-bit") {
    return {
      title: "Cache dirty bit",
      missionId,
      goal: "Register sets when WE AND HIT",
      place: "Only modified lines write back · Living Device",
      truth: "Clean misses skip DRAM write · Living Device",
      blurb: "Law: Dirty — only modified lines write back on Living Device.",
    };
  }
  if (missionId === "sf.wbuf-fire") {
    return {
      title: "Write-buffer full stall",
      missionId,
      goal: "STALL = FULL AND ST",
      place: "Backpressure stores · Living Device",
      truth: "Decouple pipe from DRAM · Living Device",
      blurb: "Law: WBuf full — backpressure stores on Living Device.",
    };
  }
  if (missionId === "sf.stack-ptr") {
    return {
      title: "Stack pointer step",
      missionId,
      goal: "Mux between +1 and -1 of SP by PUSH",
      place: "Frames climb or descend · Living Device",
      truth: "ABI defines growth · Living Device",
      blurb: "Law: SP step — frames climb or descend on Living Device.",
    };
  }
  if (missionId === "sf.branch-eq") {
    return {
      title: "BEQ take gate",
      missionId,
      goal: "TAKE = EQ AND BEQ",
      place: "Compare meets control · Living Device",
      truth: "Redirect PC when taken · Living Device",
      blurb: "Law: BEQ gate — compare meets control on Living Device.",
    };
  }
  if (missionId === "sf.mux41") {
    return {
      title: "4:1 mux tree",
      missionId,
      goal: "Two levels of 2:1 muxes on S0 then S1",
      place: "Select grows log · Living Device",
      truth: "ALU result mux cousin · Living Device",
      blurb: "Law: Mux tree — select grows logarithmically on Living Device.",
    };
  }
  if (missionId === "sf.nand3") {
    return {
      title: "3-input NAND",
      missionId,
      goal: "Y low only when A=B=C=1",
      place: "Wide gate · Living Device",
      truth: "Taller CMOS stacks · Living Device",
      blurb: "Law: Wide NAND — more inputs, taller stacks on Living Device.",
    };
  }

  if (missionId === "sf.comp2") {
    return {
      title: "1-bit comparator",
      missionId,
      goal: "EQ is XNOR; GT is A AND NOT B",
      place: "Order and equality lamps · Living Device",
      truth: "ALU flags cousin · Living Device",
      blurb: "Law: Compare flags — order and equality on Living Device.",
    };
  }
  if (missionId === "sf.nor3") {
    return {
      title: "3-input NOR",
      missionId,
      goal: "Y high only when A=B=C=0",
      place: "Wide gate · Living Device",
      truth: "De Morgan dual of NAND3 · Living Device",
      blurb: "Law: Wide NOR — all-zero detect cousin on Living Device.",
    };
  }
  if (missionId === "sf.pop2") {
    return {
      title: "2-bit popcount",
      missionId,
      goal: "Half-adder: XOR + AND",
      place: "Ones become binary weight · Living Device",
      truth: "Popcount trees widen · Living Device",
      blurb: "Law: Popcount — ones become a binary weight on Living Device.",
    };
  }
  if (missionId === "sf.skid") {
    return {
      title: "Skid buffer ready",
      missionId,
      goal: "R_I = NOT FULL; V_O = FULL OR V_I",
      place: "One-slot elasticity · Living Device",
      truth: "Absorb downstream stall · Living Device",
      blurb: "Law: Skid — one-slot elasticity on Living Device.",
    };
  }
  if (missionId === "sf.credit") {
    return {
      title: "Credit-based go",
      missionId,
      goal: "GO = NZ AND REQ",
      place: "Permission tokens · Living Device",
      truth: "Return credits to avoid overflow · Living Device",
      blurb: "Law: Credits — permission tokens on Living Device.",
    };
  }
  if (missionId === "sf.gray-sync") {
    return {
      title: "Gray pointer sync",
      missionId,
      goal: "Two registers sample G0/G1",
      place: "One-bit changes cross domains · Living Device",
      truth: "Binary pointers glitch CDC · Living Device",
      blurb: "Law: Gray CDC — one-bit changes cross domains on Living Device.",
    };
  }
  if (missionId === "sf.prio3") {
    return {
      title: "3-way priority arbiter",
      missionId,
      goal: "Mask lower priority with NOT of higher requests",
      place: "One-hot grants · Living Device",
      truth: "Higher index yields · Living Device",
      blurb: "Law: Fixed prio cascade — higher index yields on Living Device.",
    };
  }

  if (missionId === "sf.store-fwd") {
    return {
      title: "Store-buffer forward",
      missionId,
      goal: "FWD = ST_V AND TAG_EQ",
      place: "Younger loads snoop the buffer · Living Device",
      truth: "Age orders multiple matches · Living Device",
      blurb: "Law: Store-forward — younger loads snoop the buffer on Living Device.",
    };
  }
  if (missionId === "sf.fifo-flag") {
    return {
      title: "FIFO empty/full",
      missionId,
      goal: "EMPTY = NOT CNT0; FULL = CNT0",
      place: "Don't push full or pop empty · Living Device",
      truth: "Pointers compare in deeper FIFOs · Living Device",
      blurb: "Law: FIFO flags — don't push full or pop empty on Living Device.",
    };
  }
  if (missionId === "sf.jal-link") {
    return {
      title: "JAL link address",
      missionId,
      goal: "Mux PC+1 vs 0 with JAL",
      place: "Calls remember where to resume · Living Device",
      truth: "RET uses the link · Living Device",
      blurb: "Law: Link register — calls remember where to resume on Living Device.",
    };
  }
  if (missionId === "sf.rotate2") {
    return {
      title: "2-bit rotate left",
      missionId,
      goal: "Mux between pass-through and swapped bits",
      place: "Bits recirculate · Living Device",
      truth: "Not a shift — nothing is lost · Living Device",
      blurb: "Law: Rotate — bits recirculate on Living Device.",
    };
  }
  if (missionId === "sf.mesi-m") {
    return {
      title: "MESI enter Modified",
      missionId,
      goal: "M = E AND W",
      place: "Dirty ownership · Living Device",
      truth: "Shared needs upgrade first · Living Device",
      blurb: "Law: MESI M — dirty ownership on Living Device.",
    };
  }
  if (missionId === "sf.cla-cout") {
    return {
      title: "CLA carry out",
      missionId,
      goal: "Cout = G OR (P AND Cin)",
      place: "Carry without the ripple chain · Living Device",
      truth: "Generate kills Cin · Living Device",
      blurb: "Law: CLA Cout — carry without the ripple chain on Living Device.",
    };
  }
  if (missionId === "sf.rob-ready") {
    return {
      title: "Scoreboard issue gate",
      missionId,
      goal: "ISSUE = SRC_RDY AND NOT BUSY",
      place: "Don't clobber a busy dest · Living Device",
      truth: "ROB still retires in order · Living Device",
      blurb: "Law: Issue gate — don't clobber a busy dest on Living Device.",
    };
  }

  if (missionId === "sf.tri-read") {
    return {
      title: "Tri-state bus read",
      missionId,
      goal: "DRV = OE; Y = D AND OE",
      place: "Enable before you claim the wire · Living Device",
      truth: "Two OE high still fights · Living Device",
      blurb: "Law: Tri-state — enable before you claim the wire on Living Device.",
    };
  }
  if (missionId === "sf.maj3") {
    return {
      title: "3-input majority",
      missionId,
      goal: "OR of pairwise ANDs",
      place: "Redundant sensors vote · Living Device",
      truth: "Single flip can still lose · Living Device",
      blurb: "Law: Majority — redundant sensors vote on Living Device.",
    };
  }
  if (missionId === "sf.wired-or") {
    return {
      title: "Wired-OR net",
      missionId,
      goal: "Y = A OR B",
      place: "Either side can assert the net · Living Device",
      truth: "Polarity differs from wired-AND · Living Device",
      blurb: "Law: Wired-OR — either side can assert the net on Living Device.",
    };
  }
  if (missionId === "sf.debounce2") {
    return {
      title: "Two-sample debounce",
      missionId,
      goal: "AND two successive samples of A",
      place: "Stable twice before you trust the press · Living Device",
      truth: "GPIO still needs this · Living Device",
      blurb: "Law: Debounce — stable twice before you trust the press on Living Device.",
    };
  }
  if (missionId === "sf.jk-tog") {
    return {
      title: "JK toggle mode",
      missionId,
      goal: "J=K=1 toggles; build with XOR into D",
      place: "Deliberate toggle · Living Device",
      truth: "Counters chain T mode · Living Device",
      blurb: "Law: JK 11 — deliberate toggle on Living Device.",
    };
  }
  if (missionId === "sf.sr-hold") {
    return {
      title: "SR latch hold",
      missionId,
      goal: "Cross-coupled NOR; never drive S=R=1",
      place: "First bit of memory · Living Device",
      truth: "00 holds last state · Living Device",
      blurb: "Law: SR hold — the first bit of memory on Living Device.",
    };
  }
  if (missionId === "sf.uart-bit") {
    return {
      title: "UART serial bit",
      missionId,
      goal: "Register gated by SHIFT",
      place: "Serial time is a shift register · Living Device",
      truth: "Baud clocks the shifter · Living Device",
      blurb: "Law: UART bit — serial time is a shift register on Living Device.",
    };
  }

  if (missionId === "sf.beat-two") {
    return {
      title: "Handshake beat pair",
      missionId,
      goal: "FIRE = V AND R; IDLE = NOT (V OR R)",
      place: "Transfer vs quiet bus · Living Device",
      truth: "STALL sits between them · Living Device",
      blurb: "Law: Beat pair — transfer vs quiet bus on Living Device.",
    };
  }
  if (missionId === "sf.async-rst") {
    return {
      title: "Async reset flop",
      missionId,
      goal: "AND/mux reset over the D path",
      place: "Clear now, sync the release · Living Device",
      truth: "Active-low RSTn · Living Device",
      blurb: "Law: Async reset — clear now, sync the release on Living Device.",
    };
  }
  if (missionId === "sf.por-sync") {
    return {
      title: "POR release sync",
      missionId,
      goal: "Two registers sample PORn",
      place: "Boot only after a clean release · Living Device",
      truth: "Raw PORn is not RUN · Living Device",
      blurb: "Law: POR sync — boot only after a clean release on Living Device.",
    };
  }
  if (missionId === "sf.oai21") {
    return {
      title: "OAI21 complex gate",
      missionId,
      goal: "NAND of C with (A OR B)",
      place: "OR-AND-invert density · Living Device",
      truth: "Dual of AOI21 · Living Device",
      blurb: "Law: OAI21 — OR-AND-invert density on Living Device.",
    };
  }
  if (missionId === "sf.tg-en") {
    return {
      title: "Transmission-gate enable",
      missionId,
      goal: "Y = D AND EN",
      place: "Pass only when enabled · Living Device",
      truth: "Full TG wants EN and not-EN · Living Device",
      blurb: "Law: TG enable — pass only when enabled on Living Device.",
    };
  }
  if (missionId === "sf.demux14") {
    return {
      title: "1:4 demux",
      missionId,
      goal: "AND D with each decode of S1S0",
      place: "One source, many gated lanes · Living Device",
      truth: "Dual of MUX4 · Living Device",
      blurb: "Law: Demux tree — one source, many gated lanes on Living Device.",
    };
  }
  if (missionId === "sf.irq-mask") {
    return {
      title: "IRQ enable mask",
      missionId,
      goal: "TAKE = IRQ AND IE",
      place: "Software gates hardware requests · Living Device",
      truth: "Nested enables still stack · Living Device",
      blurb: "Law: IRQ mask — software gates hardware requests on Living Device.",
    };
  }

  if (missionId === "sf.sub-bin") {
    return {
      title: "1-bit subtract",
      missionId,
      goal: "D is XOR; BO is NOT A AND B",
      place: "Difference meets borrow · Living Device",
      truth: "ALU still does A+~B+1 · Living Device",
      blurb: "Law: Subtract — difference meets borrow on Living Device.",
    };
  }
  if (missionId === "sf.eq-w2") {
    return {
      title: "2-bit equality",
      missionId,
      goal: "AND the two XNORs",
      place: "All bits agree · Living Device",
      truth: "BEQ uses this flag · Living Device",
      blurb: "Law: Wide EQ — all bits agree on Living Device.",
    };
  }
  if (missionId === "sf.jalr-base") {
    return {
      title: "JALR base target",
      missionId,
      goal: "AND each base bit with JALR",
      place: "PC becomes a register · Living Device",
      truth: "Returns still jalr ra · Living Device",
      blurb: "Law: JALR — PC becomes a register on Living Device.",
    };
  }
  if (missionId === "sf.lui-hi") {
    return {
      title: "LUI high place",
      missionId,
      goal: "HI = IMM AND LUI; LO stays 0 on LUI",
      place: "Place the upper immediate · Living Device",
      truth: "AUIPC still adds PC · Living Device",
      blurb: "Law: LUI — place the upper immediate on Living Device.",
    };
  }
  if (missionId === "sf.load-al") {
    return {
      title: "Load alignment check",
      missionId,
      goal: "OK = NOT (WORD AND A0)",
      place: "Width meets address LSBs · Living Device",
      truth: "Odd word address faults · Living Device",
      blurb: "Law: Align — width meets address LSBs on Living Device.",
    };
  }
  if (missionId === "sf.cache-repl") {
    return {
      title: "Cache victim need",
      missionId,
      goal: "VICT = MISS AND NOT FREE",
      place: "Full sets evict on miss · Living Device",
      truth: "LRU/dirty refine the choice · Living Device",
      blurb: "Law: Victim — full sets evict on miss on Living Device.",
    };
  }
  if (missionId === "sf.fwd-ab") {
    return {
      title: "Dual-port forward enables",
      missionId,
      goal: "Pass hazards to FA/FB; ANY is OR",
      place: "Each source port decides · Living Device",
      truth: "Load-use can still block both · Living Device",
      blurb: "Law: Dual forward — each source port decides on Living Device.",
    };
  }

  if (missionId === "sf.barrel2") {
    return {
      title: "2-bit barrel stage",
      missionId,
      goal: "Mux pass vs shifted wires by S",
      place: "Log mux stages shift by amount · Living Device",
      truth: "ALUs cascade mux layers · Living Device",
      blurb: "Law: Barrel — log mux stages shift by amount on Living Device.",
    };
  }
  if (missionId === "sf.auipc") {
    return {
      title: "AUIPC sum bit",
      missionId,
      goal: "When AU, XOR PC with IMM; else 0",
      place: "PC plus upper immediate · Living Device",
      truth: "Differs from LUI · Living Device",
      blurb: "Law: AUIPC — PC plus upper immediate on Living Device.",
    };
  }
  if (missionId === "sf.kill-f") {
    return {
      title: "Kill fetch on take",
      missionId,
      goal: "KILL = TAKE AND F_V",
      place: "Wrong-path fetch dies · Living Device",
      truth: "Flush is not stall · Living Device",
      blurb: "Law: Kill F — wrong-path fetch dies on Living Device.",
    };
  }
  if (missionId === "sf.haz-raw") {
    return {
      title: "RAW true dependence",
      missionId,
      goal: "RAW = MATCH AND OLDER_WR",
      place: "Read needs an older write · Living Device",
      truth: "Forwarding fixes many RAWs · Living Device",
      blurb: "Law: RAW — read needs an older write on Living Device.",
    };
  }
  if (missionId === "sf.haz-waw") {
    return {
      title: "WAW output dependence",
      missionId,
      goal: "WAW = SAME_RD AND BOTH_WR",
      place: "Two writers, one architectural name · Living Device",
      truth: "Rename kills WAW · Living Device",
      blurb: "Law: WAW — two writers, one architectural name on Living Device.",
    };
  }
  if (missionId === "sf.br-flush") {
    return {
      title: "Branch mispredict flush",
      missionId,
      goal: "FLUSH = MISP AND IN_PIPE",
      place: "Erase the wrong path · Living Device",
      truth: "Recovery refetches correct PC · Living Device",
      blurb: "Law: Flush — erase the wrong path on Living Device.",
    };
  }
  if (missionId === "sf.clk-en") {
    return {
      title: "Register clock enable",
      missionId,
      goal: "Mux D vs old Q with EN into the register",
      place: "Hold without chopping CLK · Living Device",
      truth: "Pipe stalls use EN · Living Device",
      blurb: "Law: Clock enable — hold without chopping CLK on Living Device.",
    };
  }
  if (missionId === "sf.store-sz") {
    return {
      title: "Store size byte enables",
      missionId,
      goal: "AND WE with size decodes into lane enables",
      place: "Width becomes byte enables · Living Device",
      truth: "sb/sh/sw light different lanes · Living Device",
      blurb: "Law: Store size — width becomes byte enables on Living Device.",
    };
  }

  if (missionId === "sf.axi-fire") {
    return {
      title: "AXI addr beat fire",
      missionId,
      goal: "FIRE = AV AND AR",
      place: "Same handshake, named channels · Living Device",
      truth: "Addr beat commits when both high · Living Device",
      blurb: "Law: AXI beat — same handshake, named channels on Living Device.",
    };
  }
  if (missionId === "sf.credit-ret") {
    return {
      title: "Credit return pulse",
      missionId,
      goal: "INC follows RET",
      place: "Refill the send budget · Living Device",
      truth: "NZ still gates GO · Living Device",
      blurb: "Law: Credit return — refill the send budget on Living Device.",
    };
  }
  if (missionId === "sf.skid-full") {
    return {
      title: "Skid occupancy full",
      missionId,
      goal: "FULL = HOLD AND NOT DRAIN",
      place: "Occupied elastic slot · Living Device",
      truth: "R_I drops when FULL · Living Device",
      blurb: "Law: Skid FULL — occupied elastic slot on Living Device.",
    };
  }
  if (missionId === "sf.mesi-s") {
    return {
      title: "MESI enter Shared",
      missionId,
      goal: "S = E AND RREM",
      place: "Clean sharing after remote read · Living Device",
      truth: "Exclusive demotes on snoop read · Living Device",
      blurb: "Law: MESI S — clean sharing after remote read on Living Device.",
    };
  }
  if (missionId === "sf.tlb-hit") {
    return {
      title: "TLB translation hit",
      missionId,
      goal: "HIT = VPN_EQ AND V",
      place: "Valid VPN match · Living Device",
      truth: "Miss walks the page table · Living Device",
      blurb: "Law: TLB hit — valid VPN match on Living Device.",
    };
  }
  if (missionId === "sf.mmio-sel") {
    return {
      title: "MMIO device select",
      missionId,
      goal: "DEV = A_HI AND ST",
      place: "Address window meets store · Living Device",
      truth: "Not DRAM when device window · Living Device",
      blurb: "Law: MMIO select — address window meets store on Living Device.",
    };
  }
  if (missionId === "sf.fanout2") {
    return {
      title: "Fanout budget OK",
      missionId,
      goal: "OK = DRV AND NOT OVER",
      place: "Drive only what the budget allows · Living Device",
      truth: "Buffers restore margins · Living Device",
      blurb: "Law: Fanout — drive only what the budget allows on Living Device.",
    };
  }

  if (missionId === "sf.gray-bin") {
    return {
      title: "Gray to binary",
      missionId,
      goal: "B1=G1; B0=G1 XOR G0",
      place: "Recover the count · Living Device",
      truth: "FIFO converts before full/empty · Living Device",
      blurb: "Law: Gray decode — recover the count on Living Device.",
    };
  }
  if (missionId === "sf.sll2") {
    return {
      title: "Logical shift left",
      missionId,
      goal: "Mux pass vs {A0,0}",
      place: "Slide left, zero enters · Living Device",
      truth: "Address scaling uses << · Living Device",
      blurb: "Law: SLL — slide left, zero enters on Living Device.",
    };
  }
  if (missionId === "sf.srl2") {
    return {
      title: "Logical shift right",
      missionId,
      goal: "Mux pass vs {0,A1}",
      place: "Slide right, zero enters · Living Device",
      truth: "SRA would copy the sign · Living Device",
      blurb: "Law: SRL — slide right, zero enters on Living Device.",
    };
  }
  if (missionId === "sf.wb-sel3") {
    return {
      title: "3-way writeback select",
      missionId,
      goal: "Tree of muxes on S0/S1",
      place: "Three sources, one rd · Living Device",
      truth: "JAL needs the link path · Living Device",
      blurb: "Law: WB select — three sources, one rd on Living Device.",
    };
  }
  if (missionId === "sf.pred-t") {
    return {
      title: "Taken predict gate",
      missionId,
      goal: "PRED = BR AND HIST",
      place: "History votes taken · Living Device",
      truth: "Mispredict still flushes · Living Device",
      blurb: "Law: Pred T — history votes taken on Living Device.",
    };
  }
  if (missionId === "sf.btb-hit") {
    return {
      title: "BTB target hit",
      missionId,
      goal: "HIT = TAG_EQ AND V",
      place: "Cached target when valid · Living Device",
      truth: "Miss falls through to PC+4 · Living Device",
      blurb: "Law: BTB hit — cached target when valid on Living Device.",
    };
  }
  if (missionId === "sf.ecc-par") {
    return {
      title: "Parity ECC check",
      missionId,
      goal: "ERR = D XOR P",
      place: "Mismatch means corruption · Living Device",
      truth: "SECDED needs more bits · Living Device",
      blurb: "Law: Parity check — mismatch means corruption on Living Device.",
    };
  }
  if (missionId === "sf.pte-v") {
    return {
      title: "PTE valid readable",
      missionId,
      goal: "OK = V AND R",
      place: "Valid and readable before use · Living Device",
      truth: "Fault when OK is low · Living Device",
      blurb: "Law: PTE gate — valid and readable before use on Living Device.",
    };
  }

  if (missionId === "sf.noc-route") {
    return {
      title: "NoC destination match",
      missionId,
      goal: "GO = MATCH AND V",
      place: "Match before you turn · Living Device",
      truth: "Credits free the VC · Living Device",
      blurb: "Law: NoC route — match before you turn on Living Device.",
    };
  }
  if (missionId === "sf.spi-fire") {
    return {
      title: "SPI selected shift",
      missionId,
      goal: "SHIFT = NOT CSn AND SCK",
      place: "Selected clocks only · Living Device",
      truth: "Multi-slave shares SCK · Living Device",
      blurb: "Law: SPI shift — selected clocks only on Living Device.",
    };
  }
  if (missionId === "sf.johnson3") {
    return {
      title: "Johnson ring step",
      missionId,
      goal: "N0 = NOT Q1; N1 = Q0",
      place: "Invert last into first · Living Device",
      truth: "Dense counter code · Living Device",
      blurb: "Law: Johnson — invert the last stage into the first on Living Device.",
    };
  }
  if (missionId === "sf.series-n") {
    return {
      title: "Series nMOS pull-down",
      missionId,
      goal: "PD = A AND B",
      place: "Both on to sink · Living Device",
      truth: "NAND stack height slows · Living Device",
      blurb: "Law: Series n — both on to sink on Living Device.",
    };
  }
  if (missionId === "sf.clk-gate") {
    return {
      title: "AND clock gate",
      missionId,
      goal: "GCLK = CLK AND EN",
      place: "Stop the tree when idle · Living Device",
      truth: "Prefer latch enable cells · Living Device",
      blurb: "Law: Clock gate — stop the tree when idle on Living Device.",
    };
  }
  if (missionId === "sf.retain-en") {
    return {
      title: "Retention hold enable",
      missionId,
      goal: "HOLD = SAVE AND VRET",
      place: "Keep bits while logic sleeps · Living Device",
      truth: "VRET must stay up · Living Device",
      blurb: "Law: Retention — keep bits while logic sleeps on Living Device.",
    };
  }
  if (missionId === "sf.schmitt-t") {
    return {
      title: "Schmitt threshold clean",
      missionId,
      goal: "OUT = IN AND HI",
      place: "Hysteresis cleans the edge · Living Device",
      truth: "Buttons prefer Schmitt · Living Device",
      blurb: "Law: Schmitt — hysteresis cleans the edge on Living Device.",
    };
  }
  if (missionId === "sf.csr-we") {
    return {
      title: "CSR write enable",
      missionId,
      goal: "WOK = CSR AND WE",
      place: "Decode meets enable · Living Device",
      truth: "Side-effect CSRs trap illegal ops · Living Device",
      blurb: "Law: CSR write — decode meets enable on Living Device.",
    };
  }

  if (missionId === "sf.mret-pc") {
    return {
      title: "MRET restore PC",
      missionId,
      goal: "AND each MEPC bit with MRET",
      place: "Jump back through MEPC · Living Device",
      truth: "Privilege drops on return · Living Device",
      blurb: "Law: MRET — jump back through MEPC on Living Device.",
    };
  }
  if (missionId === "sf.mie-bit") {
    return {
      title: "Global MIE gate",
      missionId,
      goal: "TAKE = MIE AND IRQ",
      place: "Master interrupt key · Living Device",
      truth: "Handlers clear MIE on entry · Living Device",
      blurb: "Law: MIE — master interrupt key on Living Device.",
    };
  }
  if (missionId === "sf.mepc-sv") {
    return {
      title: "MEPC capture",
      missionId,
      goal: "EPC = TRAP AND PC",
      place: "Remember where to resume · Living Device",
      truth: "MRET later reads it · Living Device",
      blurb: "Law: MEPC — remember where to resume on Living Device.",
    };
  }
  if (missionId === "sf.i2c-ack") {
    return {
      title: "I2C slave ACK",
      missionId,
      goal: "ACK = ADDR AND SLV",
      place: "Matched slave pulls SDA · Living Device",
      truth: "NACK ends the transfer · Living Device",
      blurb: "Law: I2C ACK — matched slave pulls SDA on Living Device.",
    };
  }
  if (missionId === "sf.apb-psel") {
    return {
      title: "APB access phase",
      missionId,
      goal: "XFER = PSEL AND PEN",
      place: "Select then enable · Living Device",
      truth: "Wait states stretch ACCESS · Living Device",
      blurb: "Law: APB xfer — select then enable on Living Device.",
    };
  }
  if (missionId === "sf.uart-st") {
    return {
      title: "UART start detect",
      missionId,
      goal: "START = IDLE AND NOT RX",
      place: "Idle line falls into the frame · Living Device",
      truth: "Baud samples mid-bit · Living Device",
      blurb: "Law: UART start — idle line falls into the frame on Living Device.",
    };
  }
  if (missionId === "sf.sra2") {
    return {
      title: "Arithmetic shift right",
      missionId,
      goal: "Mux pass vs {A1,A1}",
      place: "Slide right, sign enters · Living Device",
      truth: "Signed divide needs it · Living Device",
      blurb: "Law: SRA — slide right, sign enters on Living Device.",
    };
  }
  if (missionId === "sf.mesi-e") {
    return {
      title: "MESI enter Exclusive",
      missionId,
      goal: "E = FILL AND UNIQ",
      place: "Unique clean ownership · Living Device",
      truth: "Local write upgrades to M · Living Device",
      blurb: "Law: MESI E — unique clean ownership on Living Device.",
    };
  }

  if (missionId === "sf.ahb-rdy") {
    return {
      title: "AHB transfer done",
      missionId,
      goal: "DONE = HSEL AND HREADY",
      place: "Select meets ready · Living Device",
      truth: "Wait states hold HREADY low · Living Device",
      blurb: "Law: AHB done — select meets ready on Living Device.",
    };
  }
  if (missionId === "sf.can-arb") {
    return {
      title: "CAN bit arbitration",
      missionId,
      goal: "WIN is XNOR of TX and BUS",
      place: "Match the wire or lose · Living Device",
      truth: "Lower IDs win · Living Device",
      blurb: "Law: CAN arb — match the wire or lose on Living Device.",
    };
  }
  if (missionId === "sf.dma-req") {
    return {
      title: "DMA grant run",
      missionId,
      goal: "RUN = REQ AND GRANT",
      place: "Request meets grant · Living Device",
      truth: "CPU may stall while DMA owns bus · Living Device",
      blurb: "Law: DMA run — request meets grant on Living Device.",
    };
  }
  if (missionId === "sf.tim-irq") {
    return {
      title: "Timer compare IRQ",
      missionId,
      goal: "IRQ = MATCH AND IE",
      place: "Match meets enable · Living Device",
      truth: "mtimecmp clears pending · Living Device",
      blurb: "Law: Timer IRQ — match meets enable on Living Device.",
    };
  }
  if (missionId === "sf.ecall") {
    return {
      title: "ECALL trap raise",
      missionId,
      goal: "TRAP = OP AND U",
      place: "Deliberate trap into the kernel · Living Device",
      truth: "mtvec vectors the handler · Living Device",
      blurb: "Law: ECALL — deliberate trap into the kernel on Living Device.",
    };
  }
  if (missionId === "sf.mtvec-b") {
    return {
      title: "MTVEC base select",
      missionId,
      goal: "TVEC = BASE AND TRAP",
      place: "Where traps land · Living Device",
      truth: "Cause may offset vectored mode · Living Device",
      blurb: "Law: MTVEC — where traps land on Living Device.",
    };
  }
  if (missionId === "sf.or-red") {
    return {
      title: "OR-reduction any",
      missionId,
      goal: "ANY = A0 OR A1",
      place: "Any lane lights ANY · Living Device",
      truth: "Zero-detect is NOR-reduce · Living Device",
      blurb: "Law: OR-reduce — any lane lights ANY on Living Device.",
    };
  }
  if (missionId === "sf.full-sub") {
    return {
      title: "Full subtractor",
      missionId,
      goal: "XOR triple for D; borrow from NOT-A paths",
      place: "Borrow chains like carry · Living Device",
      truth: "ALU still does A+~B+1 · Living Device",
      blurb: "Law: Full sub — borrow chains like carry on Living Device.",
    };
  }

  if (missionId === "sf.qspi-cs") {
    return {
      title: "QSPI chip-select active",
      missionId,
      goal: "ACTIVE = NOT CSn AND CMD",
      place: "Selected command window · Living Device",
      truth: "Multi-IO still shares CS · Living Device",
      blurb: "Law: QSPI CS — selected command window on Living Device.",
    };
  }
  if (missionId === "sf.i2s-lr") {
    return {
      title: "I2S left/right strobe",
      missionId,
      goal: "AND VALID with LRCK and NOT LRCK",
      place: "Channel strobes from LRCK · Living Device",
      truth: "BCLK still clocks bits · Living Device",
      blurb: "Law: I2S LR — channel strobes from LRCK on Living Device.",
    };
  }
  if (missionId === "sf.uart-sp") {
    return {
      title: "UART stop check",
      missionId,
      goal: "STOP = LAST AND RX",
      place: "End high or frame error · Living Device",
      truth: "Framing errors flag bad stop · Living Device",
      blurb: "Law: UART stop — end high or frame error on Living Device.",
    };
  }
  if (missionId === "sf.wfi-wt") {
    return {
      title: "WFI wake on IRQ",
      missionId,
      goal: "WAKE = WFI AND IRQ",
      place: "Sleep until IRQ · Living Device",
      truth: "MIE still gates the IRQ · Living Device",
      blurb: "Law: WFI — sleep until IRQ on Living Device.",
    };
  }
  if (missionId === "sf.cause-c") {
    return {
      title: "Cause interrupt bit",
      missionId,
      goal: "INT = IRQ AND TRAP",
      place: "Interrupt vs exception class · Living Device",
      truth: "Vectored mtvec uses it · Living Device",
      blurb: "Law: Cause INT — interrupt vs exception class on Living Device.",
    };
  }
  if (missionId === "sf.mip-bit") {
    return {
      title: "MIP pending enable",
      missionId,
      goal: "FIRE = PEND AND EN",
      place: "Pending meets enable · Living Device",
      truth: "Global MIE still ANDs · Living Device",
      blurb: "Law: MIP fire — pending meets enable on Living Device.",
    };
  }
  if (missionId === "sf.and-red") {
    return {
      title: "AND-reduction all",
      missionId,
      goal: "ALL = A0 AND A1",
      place: "Every lane must agree high · Living Device",
      truth: "Mask checks still use it · Living Device",
      blurb: "Law: AND-reduce — every lane must agree high on Living Device.",
    };
  }
  if (missionId === "sf.pwm-dy") {
    return {
      title: "PWM duty compare",
      missionId,
      goal: "HI = DUTY AND NOT CNT",
      place: "High until count catches duty · Living Device",
      truth: "Wider counters still compare · Living Device",
      blurb: "Law: PWM duty — high until count catches duty on Living Device.",
    };
  }

  if (missionId === "sf.tag-way") {
    return {
      title: "Set-assoc way OR",
      missionId,
      goal: "HIT = W0 OR W1",
      place: "Any matching way wins · Living Device",
      truth: "More ways still fold with OR · Living Device",
      blurb: "Law: Way hit — any matching way wins on Living Device.",
    };
  }
  if (missionId === "sf.tlb-ms") {
    return {
      title: "TLB miss walk",
      missionId,
      goal: "MISS = NOT HIT AND WALK",
      place: "Walk when translation needed and no hit · Living Device",
      truth: "Walker fills the TLB · Living Device",
      blurb: "Law: TLB miss — walk when translation needed and no hit on Living Device.",
    };
  }
  if (missionId === "sf.pfault") {
    return {
      title: "Page-fault on invalid",
      missionId,
      goal: "PF = ACC AND NOT V",
      place: "Touch invalid memory · Living Device",
      truth: "Trap still vectors through mtvec · Living Device",
      blurb: "Law: Page fault — touch invalid memory on Living Device.",
    };
  }
  if (missionId === "sf.ras-pu") {
    return {
      title: "RAS push on call",
      missionId,
      goal: "PUSH = CALL AND LINK",
      place: "Remember return targets · Living Device",
      truth: "Depth can still overflow · Living Device",
      blurb: "Law: RAS push — remember return targets on Living Device.",
    };
  }
  if (missionId === "sf.ras-po") {
    return {
      title: "RAS pop on return",
      missionId,
      goal: "POP = RET AND NZ",
      place: "Reuse stacked returns · Living Device",
      truth: "Mispredict still recovers · Living Device",
      blurb: "Law: RAS pop — reuse stacked returns on Living Device.",
    };
  }
  if (missionId === "sf.fence-i") {
    return {
      title: "FENCE.I fetch flush",
      missionId,
      goal: "FLUSH = FENCE AND I",
      place: "Make stores visible to fetch · Living Device",
      truth: "Self-modifying code needs it · Living Device",
      blurb: "Law: FENCE.I — make stores visible to fetch on Living Device.",
    };
  }
  if (missionId === "sf.z-det") {
    return {
      title: "Bus Z detect",
      missionId,
      goal: "Z = NOT OE OR NOT DRV",
      place: "Nobody claims the wire · Living Device",
      truth: "Pull-ups can hide Z · Living Device",
      blurb: "Law: Z detect — nobody claims the wire on Living Device.",
    };
  }
  if (missionId === "sf.keeper") {
    return {
      title: "Weak keeper hold",
      missionId,
      goal: "Mux: if driving take DRV else HOLD",
      place: "Remember when drivers let go · Living Device",
      truth: "Half-latch fights leakage · Living Device",
      blurb: "Law: Keeper — remember when drivers let go on Living Device.",
    };
  }

  if (missionId === "sf.mshr-a") {
    return {
      title: "MSHR allocate miss",
      missionId,
      goal: "ALLOC = MISS AND FREE",
      place: "Track in-flight misses · Living Device",
      truth: "Full MSHRs stall the core · Living Device",
      blurb: "Law: MSHR alloc — track in-flight misses on Living Device.",
    };
  }
  if (missionId === "sf.victim") {
    return {
      title: "Dirty victim writeback",
      missionId,
      goal: "WB = EVICT AND DIRTY",
      place: "Dirty lines must go home · Living Device",
      truth: "Clean victims skip memory write · Living Device",
      blurb: "Law: Victim WB — dirty lines must go home on Living Device.",
    };
  }
  if (missionId === "sf.snoop-h") {
    return {
      title: "Snoop hit answer",
      missionId,
      goal: "HITM = SNP AND HIT",
      place: "Answer the bus probe · Living Device",
      truth: "HITM can still supply data · Living Device",
      blurb: "Law: Snoop hit — answer the bus probe on Living Device.",
    };
  }
  if (missionId === "sf.inv-ack") {
    return {
      title: "Invalidate ack gather",
      missionId,
      goal: "ACK = INV AND DONE",
      place: "Gather sharer drops before exclusive · Living Device",
      truth: "Silent drops deadlock upgrades · Living Device",
      blurb: "Law: Inv ack — gather sharer drops before exclusive on Living Device.",
    };
  }
  if (missionId === "sf.lr-sc") {
    return {
      title: "LR/SC reservation ok",
      missionId,
      goal: "OK = SC AND RES",
      place: "Atomic only while reserved · Living Device",
      truth: "Intervening stores clear reservation · Living Device",
      blurb: "Law: LR/SC — atomic only while reserved on Living Device.",
    };
  }
  if (missionId === "sf.st-buf") {
    return {
      title: "Store buffer drain",
      missionId,
      goal: "FIRE = ST AND DRAIN",
      place: "Hold stores until safe to fire · Living Device",
      truth: "Forwarding can still bypass memory · Living Device",
      blurb: "Law: Store buffer — hold stores until safe to fire on Living Device.",
    };
  }
  if (missionId === "sf.sfence") {
    return {
      title: "SFENCE.VMA TLB inv",
      missionId,
      goal: "INV = SF AND ASID",
      place: "Drop stale translations · Living Device",
      truth: "Remote harts still need IPIs · Living Device",
      blurb: "Law: SFENCE.VMA — drop stale translations on Living Device.",
    };
  }
  if (missionId === "sf.gfree") {
    return {
      title: "Glitch-free clock mux",
      missionId,
      goal: "Mux: if SEL take A else B",
      place: "Never spike the clock tree · Living Device",
      truth: "Real cells wait both clocks safe · Living Device",
      blurb: "Law: Glitch-free mux — never spike the clock tree on Living Device.",
    };
  }

  if (missionId === "sf.bank-cf") {
    return {
      title: "DRAM bank conflict",
      missionId,
      goal: "CONF = A AND B",
      place: "Same bank, take turns · Living Device",
      truth: "More banks raise parallelism · Living Device",
      blurb: "Law: Bank conflict — same bank, take turns on Living Device.",
    };
  }
  if (missionId === "sf.row-hit") {
    return {
      title: "Row-buffer hit",
      missionId,
      goal: "HIT = OPEN AND MATCH",
      place: "Reuse the open page · Living Device",
      truth: "Miss pays precharge+activate · Living Device",
      blurb: "Law: Row hit — reuse the open page on Living Device.",
    };
  }
  if (missionId === "sf.refresh") {
    return {
      title: "DRAM refresh window",
      missionId,
      goal: "REF = TMO AND IDLE",
      place: "Top up leaking capacitors · Living Device",
      truth: "Forced refresh steals bandwidth · Living Device",
      blurb: "Law: Refresh — top up leaking capacitors on Living Device.",
    };
  }
  if (missionId === "sf.ecc-cor") {
    return {
      title: "ECC single-bit fix",
      missionId,
      goal: "FIX = ERR AND SGL",
      place: "Heal one flipped bit · Living Device",
      truth: "Double errors still fault · Living Device",
      blurb: "Law: ECC fix — heal one flipped bit on Living Device.",
    };
  }
  if (missionId === "sf.amo-add") {
    return {
      title: "AMO add lock",
      missionId,
      goal: "GO = AMO AND LOCK",
      place: "RMW only with the line locked · Living Device",
      truth: "LR/SC still differs from AMO · Living Device",
      blurb: "Law: AMO — RMW only with the line locked on Living Device.",
    };
  }
  if (missionId === "sf.ipi") {
    return {
      title: "Inter-processor IRQ",
      missionId,
      goal: "IRQ = SEND AND TGT",
      place: "Poke another hart · Living Device",
      truth: "Software uses IPI for shootdowns · Living Device",
      blurb: "Law: IPI — poke another hart on Living Device.",
    };
  }
  if (missionId === "sf.tlb-sh") {
    return {
      title: "TLB shootdown IPI",
      missionId,
      goal: "IPI = SF AND REMOTE",
      place: "Remote harts drop stale maps · Living Device",
      truth: "Ack still waits before reuse · Living Device",
      blurb: "Law: TLB shootdown — remote harts drop stale maps on Living Device.",
    };
  }
  if (missionId === "sf.wdt") {
    return {
      title: "Watchdog bite reset",
      missionId,
      goal: "RST = TMO AND EN",
      place: "Bite stuck software · Living Device",
      truth: "Petting clears the counter · Living Device",
      blurb: "Law: Watchdog — bite stuck software on Living Device.",
    };
  }

  if (missionId === "sf.por") {
    return {
      title: "Power-on reset release",
      missionId,
      goal: "RST_N = VOK AND DLY",
      place: "Wait for clean power before run · Living Device",
      truth: "Brownout can re-assert reset · Living Device",
      blurb: "Law: POR — wait for clean power before run on Living Device.",
    };
  }
  if (missionId === "sf.bod") {
    return {
      title: "Brownout detector trip",
      missionId,
      goal: "TRIP = VLOW AND EN",
      place: "Catch collapsing rails · Living Device",
      truth: "TRIP still gates clocks/resets · Living Device",
      blurb: "Law: Brownout — catch collapsing rails on Living Device.",
    };
  }
  if (missionId === "sf.sync-r") {
    return {
      title: "Synchronized reset release",
      missionId,
      goal: "SYNC = ASYNC AND CLK",
      place: "Assert async, release clean · Living Device",
      truth: "Two-flop paths clean the edge · Living Device",
      blurb: "Law: Sync reset — assert async, release clean on Living Device.",
    };
  }
  if (missionId === "sf.pll-lk") {
    return {
      title: "PLL lock before use",
      missionId,
      goal: "USE = LOCK AND EN",
      place: "Do not ride an unlocked clock · Living Device",
      truth: "Unlock forces fallback clocks · Living Device",
      blurb: "Law: PLL lock — do not ride an unlocked clock on Living Device.",
    };
  }
  if (missionId === "sf.scan-e") {
    return {
      title: "Scan-chain enable",
      missionId,
      goal: "CHAIN = SE AND SHIFT",
      place: "Flops become a shift register · Living Device",
      truth: "Mission mode needs SE=0 · Living Device",
      blurb: "Law: Scan enable — flops become a shift register on Living Device.",
    };
  }
  if (missionId === "sf.jtag-t") {
    return {
      title: "JTAG TMS advance",
      missionId,
      goal: "ADV = TMS AND CLK",
      place: "Steer the TAP on each TCK · Living Device",
      truth: "TRST still force-resets the TAP · Living Device",
      blurb: "Law: JTAG TMS — steer the TAP on each TCK on Living Device.",
    };
  }
  if (missionId === "sf.noise-m") {
    return {
      title: "Noise margin high OK",
      missionId,
      goal: "OK = VIN AND VIH",
      place: "Stay out of the forbidden band · Living Device",
      truth: "VOL/VIL still set the low side · Living Device",
      blurb: "Law: Noise margin — stay out of the forbidden band on Living Device.",
    };
  }
  if (missionId === "sf.term") {
    return {
      title: "Line termination match",
      missionId,
      goal: "MATCH = EN AND LINE",
      place: "Match the line, kill echoes · Living Device",
      truth: "Stubs still reflect without it · Living Device",
      blurb: "Law: Termination — match the line, kill echoes on Living Device.",
    };
  }

  if (missionId === "sf.nmi") {
    return {
      title: "NMI arm trap",
      missionId,
      goal: "TRAP = NMI AND EN",
      place: "Highest interrupt, still needs the wire live · Living Device",
      truth: "Firmware cannot soft-mask NMI · Living Device",
      blurb: "Law: NMI — highest interrupt, still needs the wire live on Living Device.",
    };
  }
  if (missionId === "sf.div2") {
    return {
      title: "Clock divide enable",
      missionId,
      goal: "PULSE = CLK AND EN",
      place: "Toggle on enabled edges · Living Device",
      truth: "Odd divisors need more flops · Living Device",
      blurb: "Law: ÷2 — toggle on enabled edges on Living Device.",
    };
  }
  if (missionId === "sf.bist-g") {
    return {
      title: "BIST start when idle",
      missionId,
      goal: "GO = START AND IDLE",
      place: "Test only when the array is free · Living Device",
      truth: "Failures sticky-latch · Living Device",
      blurb: "Law: BIST go — test only when the array is free on Living Device.",
    };
  }
  if (missionId === "sf.bscan-c") {
    return {
      title: "Boundary-scan capture",
      missionId,
      goal: "SNAP = CAP AND SE",
      place: "Snapshot pins into the chain · Living Device",
      truth: "UPDATE still drives pins later · Living Device",
      blurb: "Law: Boundary capture — snapshot pins into the chain on Living Device.",
    };
  }
  if (missionId === "sf.pop-2") {
    return {
      title: "Popcount both ones",
      missionId,
      goal: "TWO = A AND B",
      place: "Both ones set the high tally · Living Device",
      truth: "Wider popcount trees ANDs/XORs · Living Device",
      blurb: "Law: Popcount 2 — both ones set the high tally on Living Device.",
    };
  }
  if (missionId === "sf.prio-t") {
    return {
      title: "Priority low takes free",
      missionId,
      goal: "TAKE = LO AND FREE",
      place: "Low wins only if high left free · Living Device",
      truth: "FREE cascades downward · Living Device",
      blurb: "Law: Priority take — low wins only if high left free on Living Device.",
    };
  }
  if (missionId === "sf.s1-cov") {
    return {
      title: "Static-1 hazard cover",
      missionId,
      goal: "F = T1 OR T2",
      place: "Overlap so F never dips · Living Device",
      truth: "Karnaugh spots the missing cover · Living Device",
      blurb: "Law: Static-1 cover — overlap so F never dips on Living Device.",
    };
  }
  if (missionId === "sf.skew") {
    return {
      title: "Clock skew risk window",
      missionId,
      goal: "RISK = EARLY AND LATE",
      place: "Same edge, unequal arrival · Living Device",
      truth: "Hold fails first under skew · Living Device",
      blurb: "Law: Skew risk — same edge, unequal arrival on Living Device.",
    };
  }

  if (missionId === "sf.aoi22") {
    return {
      title: "AOI22 complex gate",
      missionId,
      goal: "Y = NOT ((A AND B) OR (C AND D))",
      place: "AND-OR-INVERT in one cell · Living Device",
      truth: "OAI is the dual · Living Device",
      blurb: "Law: AOI22 — AND-OR-INVERT in one cell on Living Device.",
    };
  }
  if (missionId === "sf.oai22") {
    return {
      title: "OAI22 complex gate",
      missionId,
      goal: "Y = NOT ((A OR B) AND (C OR D))",
      place: "OR-AND-INVERT dual cell · Living Device",
      truth: "Bubble-pushing rewrites nets · Living Device",
      blurb: "Law: OAI22 — OR-AND-INVERT dual cell on Living Device.",
    };
  }
  if (missionId === "sf.tg-ps") {
    return {
      title: "TG complementary pass",
      missionId,
      goal: "PASS = EN AND ENB",
      place: "Both device enables on · Living Device",
      truth: "Single FET weakens a level · Living Device",
      blurb: "Law: TG pass — both device enables on Living Device.",
    };
  }
  if (missionId === "sf.weak-1") {
    return {
      title: "Weak-1 pull-up float",
      missionId,
      goal: "H = PU AND Z",
      place: "Pull-up only while floating · Living Device",
      truth: "Strong drivers still win · Living Device",
      blurb: "Law: Weak-1 — pull-up only while floating on Living Device.",
    };
  }
  if (missionId === "sf.gray-n") {
    return {
      title: "Gray bit from binary",
      missionId,
      goal: "G0 = B0 XOR B1",
      place: "XOR neighbors for one-bit steps · Living Device",
      truth: "Async pointers prefer Gray · Living Device",
      blurb: "Law: Gray bit — XOR neighbors for one-bit steps on Living Device.",
    };
  }
  if (missionId === "sf.bin-oh") {
    return {
      title: "Binary to one-hot Y3",
      missionId,
      goal: "Y3 = A AND B",
      place: "Each code lights one wire · Living Device",
      truth: "Illegal codes need a default · Living Device",
      blurb: "Law: Bin→OH — each code lights one wire on Living Device.",
    };
  }
  if (missionId === "sf.bcd-cy") {
    return {
      title: "BCD digit carry out",
      missionId,
      goal: "COUT = GE10 OR CIN",
      place: "Leave the 0–9 digit lane · Living Device",
      truth: "+6 correction after ≥10 · Living Device",
      blurb: "Law: BCD carry — leave the 0–9 digit lane on Living Device.",
    };
  }
  if (missionId === "sf.hyst") {
    return {
      title: "Hysteresis arm band",
      missionId,
      goal: "ARM = HI AND LO",
      place: "Two thresholds kill chatter · Living Device",
      truth: "Schmitt clean uses this band · Living Device",
      blurb: "Law: Hysteresis — two thresholds kill chatter on Living Device.",
    };
  }

  if (missionId === "sf.lvds") {
    return {
      title: "LVDS pair enable",
      missionId,
      goal: "DIFF = EN AND PAIR",
      place: "Drive the pair only when armed · Living Device",
      truth: "Termination still needs Z0/2 · Living Device",
      blurb: "Law: LVDS — drive the pair only when armed on Living Device.",
    };
  }
  if (missionId === "sf.diff-rx") {
    return {
      title: "Diff receiver compare",
      missionId,
      goal: "OUT = P XOR N",
      place: "Compare the legs, reject shared junk · Living Device",
      truth: "Hysteresis still cleans the compare · Living Device",
      blurb: "Law: Diff RX — compare the legs, reject the shared junk on Living Device.",
    };
  }
  if (missionId === "sf.xor-rd") {
    return {
      title: "XOR-reduction parity",
      missionId,
      goal: "P = A XOR B",
      place: "Fold bits into parity · Living Device",
      truth: "SECDED builds on parity trees · Living Device",
      blurb: "Law: XOR-reduce — fold bits into parity on Living Device.",
    };
  }
  if (missionId === "sf.therm") {
    return {
      title: "Thermometer no-hole",
      missionId,
      goal: "OK = NOT T1 OR T0",
      place: "Fill from the bottom, no holes · Living Device",
      truth: "Bubble correction repairs stacks · Living Device",
      blurb: "Law: Thermometer — fill from the bottom, no holes on Living Device.",
    };
  }
  if (missionId === "sf.s0-cov") {
    return {
      title: "Static-0 hazard cover",
      missionId,
      goal: "F = T1 AND T2",
      place: "Overlap so F never spikes · Living Device",
      truth: "Dual of static-1 on K-maps · Living Device",
      blurb: "Law: Static-0 cover — overlap so F never spikes on Living Device.",
    };
  }
  if (missionId === "sf.crc-n") {
    return {
      title: "CRC feedback nibble",
      missionId,
      goal: "FB = DIN XOR TAP",
      place: "XOR data into the poly taps · Living Device",
      truth: "GF(2) addition is XOR · Living Device",
      blurb: "Law: CRC feedback — XOR data into the poly taps on Living Device.",
    };
  }
  if (missionId === "sf.lfsr-t") {
    return {
      title: "LFSR Fibonacci tap",
      missionId,
      goal: "TAP = Q0 XOR Q2",
      place: "XOR the poly positions · Living Device",
      truth: "All-zero lock-up still matters · Living Device",
      blurb: "Law: LFSR tap — XOR the poly positions on Living Device.",
    };
  }
  if (missionId === "sf.hold-x") {
    return {
      title: "Hold-fix delay path",
      missionId,
      goal: "OK = MARGIN AND CAP",
      place: "Add delay until capture is safe · Living Device",
      truth: "Useful skew still trades setup · Living Device",
      blurb: "Law: Hold fix — add delay until capture is safe on Living Device.",
    };
  }

  if (missionId === "sf.pmp-en") {
    return {
      title: "PMP region hit",
      missionId,
      goal: "HIT = MATCH AND EN",
      place: "Only armed regions police the bus · Living Device",
      truth: "Priority walks entries top-down · Living Device",
      blurb: "Law: PMP — only armed regions police the bus on Living Device.",
    };
  }
  if (missionId === "sf.asid-t") {
    return {
      title: "TLB ASID tag hit",
      missionId,
      goal: "HIT = TAG AND ASID",
      place: "Same VPN, right address space · Living Device",
      truth: "Global entries can skip ASID · Living Device",
      blurb: "Law: ASID tag — same VPN, right address space on Living Device.",
    };
  }
  if (missionId === "sf.way-pr") {
    return {
      title: "Way predictor valid",
      missionId,
      goal: "WAY = PRED AND V",
      place: "Trust the guess only if valid · Living Device",
      truth: "Mispredict rewalks tags · Living Device",
      blurb: "Law: Way pred — trust the guess only if valid on Living Device.",
    };
  }
  if (missionId === "sf.dir-ow") {
    return {
      title: "Directory owner grant",
      missionId,
      goal: "OWN = REQ AND FREE",
      place: "Exclusive only when the line is free · Living Device",
      truth: "Inv-ack may drain first · Living Device",
      blurb: "Law: Dir own — exclusive only when the line is free on Living Device.",
    };
  }
  if (missionId === "sf.mtcmp") {
    return {
      title: "mtimecmp fire",
      missionId,
      goal: "IRQ = GE AND EN",
      place: "Fire when time catches the deadline · Living Device",
      truth: "Clear needs a new compare write · Living Device",
      blurb: "Law: mtimecmp — fire when time catches the deadline on Living Device.",
    };
  }
  if (missionId === "sf.msip") {
    return {
      title: "MSIP software IRQ",
      missionId,
      goal: "IRQ = MSIP AND MIE",
      place: "Software IPI bit, still needs MIE · Living Device",
      truth: "CLINT bit crosses harts · Living Device",
      blurb: "Law: MSIP — software IPI bit, still needs MIE on Living Device.",
    };
  }
  if (missionId === "sf.plic-c") {
    return {
      title: "PLIC claim enable",
      missionId,
      goal: "CLAIM = PEND AND EN",
      place: "Take the highest enabled pending · Living Device",
      truth: "Complete after the handler · Living Device",
      blurb: "Law: PLIC claim — take the highest enabled pending on Living Device.",
    };
  }
  if (missionId === "sf.sat-ad") {
    return {
      title: "Saturating add flag",
      missionId,
      goal: "SAT = COUT OR SIGN",
      place: "Clamp instead of wrap · Living Device",
      truth: "DSP/media prefer clamp · Living Device",
      blurb: "Law: Sat add — clamp instead of wrap on Living Device.",
    };
  }

  if (missionId === "sf.ham-sy") {
    return {
      title: "Hamming syndrome any",
      missionId,
      goal: "ERR = S0 OR S1",
      place: "Nonzero means something broke · Living Device",
      truth: "Syndrome value still points at the bad bit · Living Device",
      blurb: "Law: Syndrome any — nonzero means something broke on Living Device.",
    };
  }
  if (missionId === "sf.secded") {
    return {
      title: "SECDED double detect",
      missionId,
      goal: "DED = SYN AND PZ",
      place: "Catch two flips you must not silently fix · Living Device",
      truth: "Do not flip a bit on double · Living Device",
      blurb: "Law: SECDED — catch two flips you must not silently fix on Living Device.",
    };
  }
  if (missionId === "sf.raid-p") {
    return {
      title: "RAID parity rebuild",
      missionId,
      goal: "P = D0 XOR D1",
      place: "XOR the survivors to rebuild · Living Device",
      truth: "XOR is its own inverse · Living Device",
      blurb: "Law: RAID parity — XOR the survivors to rebuild on Living Device.",
    };
  }
  if (missionId === "sf.setup-x") {
    return {
      title: "Setup-fix launch path",
      missionId,
      goal: "OK = MARGIN AND LAUNCH",
      place: "Data must beat the clock edge · Living Device",
      truth: "Hold still fights extra delay · Living Device",
      blurb: "Law: Setup fix — data must beat the clock edge on Living Device.",
    };
  }
  if (missionId === "sf.eq-fd") {
    return {
      title: "Equality fold AND",
      missionId,
      goal: "EQ = E0 AND E1",
      place: "Every slice equal, then the word is equal · Living Device",
      truth: "AND fold, not XOR · Living Device",
      blurb: "Law: Eq fold — every slice equal, then the word is equal on Living Device.",
    };
  }
  if (missionId === "sf.ssip") {
    return {
      title: "SSIP supervisor IPI",
      missionId,
      goal: "IRQ = SSIP AND SIE",
      place: "Supervisor software IPI, still needs SIE · Living Device",
      truth: "Differs from MSIP privilege · Living Device",
      blurb: "Law: SSIP — supervisor software IPI, still needs SIE on Living Device.",
    };
  }
  if (missionId === "sf.stip") {
    return {
      title: "STIP supervisor timer",
      missionId,
      goal: "IRQ = STIP AND SIE",
      place: "Supervisor timer pending, still needs SIE · Living Device",
      truth: "SBI may inject STIP · Living Device",
      blurb: "Law: STIP — supervisor timer pending, still needs SIE on Living Device.",
    };
  }
  if (missionId === "sf.mirror") {
    return {
      title: "Mirror write both",
      missionId,
      goal: "OK = WR AND BOTH",
      place: "Both copies or it did not happen · Living Device",
      truth: "Degraded single copy can still serve reads · Living Device",
      blurb: "Law: Mirror write — both copies or it did not happen on Living Device.",
    };
  }

  if (missionId === "sf.meip") {
    return {
      title: "MEIP machine external",
      missionId,
      goal: "IRQ = MEIP AND MIE",
      place: "Machine external pending, still needs MIE · Living Device",
      truth: "PLIC sets the bit · Living Device",
      blurb: "Law: MEIP — machine external pending, still needs MIE on Living Device.",
    };
  }
  if (missionId === "sf.mtip") {
    return {
      title: "MTIP machine timer",
      missionId,
      goal: "IRQ = MTIP AND MIE",
      place: "Machine timer pending, still needs MIE · Living Device",
      truth: "Sticky until compare moves · Living Device",
      blurb: "Law: MTIP — machine timer pending, still needs MIE on Living Device.",
    };
  }
  if (missionId === "sf.seip") {
    return {
      title: "SEIP supervisor external",
      missionId,
      goal: "IRQ = SEIP AND SIE",
      place: "Supervisor external pending, still needs SIE · Living Device",
      truth: "Differs from MEIP privilege · Living Device",
      blurb: "Law: SEIP — supervisor external pending, still needs SIE on Living Device.",
    };
  }
  if (missionId === "sf.mret-e") {
    return {
      title: "MRET mode enable",
      missionId,
      goal: "RET = MRET AND M",
      place: "Return from trap only in M-mode · Living Device",
      truth: "Illegal from U/S still traps · Living Device",
      blurb: "Law: MRET — return from trap only in M-mode on Living Device.",
    };
  }
  if (missionId === "sf.clz-b") {
    return {
      title: "CLZ both halves zero",
      missionId,
      goal: "Z = HI0 AND LO0",
      place: "Both halves empty means the word is zero · Living Device",
      truth: "CTZ is the bit-reverse twin · Living Device",
      blurb: "Law: CLZ — both halves empty means the word is zero on Living Device.",
    };
  }
  if (missionId === "sf.csa") {
    return {
      title: "Carry-save 3:2 compress",
      missionId,
      goal: "S = A XOR B XOR C; CO = majority",
      place: "Compress 3 wires to 2 without waiting · Living Device",
      truth: "Final CPA still finishes the add · Living Device",
      blurb: "Law: CSA — compress 3 wires to 2 without waiting on Living Device.",
    };
  }
  if (missionId === "sf.fclass") {
    return {
      title: "FP class zero",
      missionId,
      goal: "ZERO = EXP0 AND FRAC0",
      place: "Empty exp and frac mean zero · Living Device",
      truth: "Sign still splits +0/−0 · Living Device",
      blurb: "Law: FClass zero — empty exp and frac mean zero on Living Device.",
    };
  }
  if (missionId === "sf.afifo-f") {
    return {
      title: "Async FIFO full drop",
      missionId,
      goal: "DROP = WR AND FULL",
      place: "Do not write the full side · Living Device",
      truth: "Gray pointers cross domains · Living Device",
      blurb: "Law: Async FIFO full — do not write the full side on Living Device.",
    };
  }

  if (missionId === "sf.gray-f") {
    return {
      title: "Gray FIFO full flag",
      missionId,
      goal: "FULL = WEQ AND MSB",
      place: "Equal after the wrap bits flip · Living Device",
      truth: "Almost-full still needs slack · Living Device",
      blurb: "Law: Gray full — equal after the wrap bits flip on Living Device.",
    };
  }
  if (missionId === "sf.gray-e") {
    return {
      title: "Gray FIFO empty flag",
      missionId,
      goal: "EMPTY = EQ AND SYNC",
      place: "Pointers agree after sync · Living Device",
      truth: "EMPTY can be pessimistic · Living Device",
      blurb: "Law: Gray empty — pointers agree after sync on Living Device.",
    };
  }
  if (missionId === "sf.uart-rx") {
    return {
      title: "UART RX mid sample",
      missionId,
      goal: "SAMP = MID AND RX",
      place: "Sample the wire at bit center · Living Device",
      truth: "Oversampling rejects edges · Living Device",
      blurb: "Law: UART RX — sample the wire at bit center on Living Device.",
    };
  }
  if (missionId === "sf.spi-mo") {
    return {
      title: "SPI MOSI bit out",
      missionId,
      goal: "MOSI = SCK AND BIT",
      place: "Drive the bit on the clocked enable · Living Device",
      truth: "CPOL/CPHA still matter · Living Device",
      blurb: "Law: SPI MOSI — drive the bit on the clocked enable on Living Device.",
    };
  }
  if (missionId === "sf.i2c-st") {
    return {
      title: "I2C start condition",
      missionId,
      goal: "START = SCL AND SDAF",
      place: "SDA falls under high SCL · Living Device",
      truth: "STOP is the dual rise · Living Device",
      blurb: "Law: I2C start — SDA falls under high SCL on Living Device.",
    };
  }
  if (missionId === "sf.ctz-b") {
    return {
      title: "CTZ both halves zero",
      missionId,
      goal: "Z = LO0 AND HI0",
      place: "Trailing emptiness of the whole word · Living Device",
      truth: "Mirrors CLZ with bit-reverse · Living Device",
      blurb: "Law: CTZ — trailing emptiness of the whole word on Living Device.",
    };
  }
  if (missionId === "sf.lt2") {
    return {
      title: "One-bit less-than",
      missionId,
      goal: "LT = NOT A AND B",
      place: "Smaller only when low meets high · Living Device",
      truth: "Wider SLT still chains · Living Device",
      blurb: "Law: LT — smaller only when low meets high on Living Device.",
    };
  }
  if (missionId === "sf.sret") {
    return {
      title: "SRET mode enable",
      missionId,
      goal: "RET = SRET AND S",
      place: "Supervisor trap return only when allowed · Living Device",
      truth: "TSR can still trap SRET · Living Device",
      blurb: "Law: SRET — supervisor trap return only when allowed on Living Device.",
    };
  }

  if (missionId === "sf.bus-h") {
    return {
      title: "Bus-hold on float",
      missionId,
      goal: "HOLD = KE AND Z",
      place: "Remember the last level only while floating · Living Device",
      truth: "Strong drivers still win · Living Device",
      blurb: "Law: Bus hold — remember the last level only while floating on Living Device.",
    };
  }
  if (missionId === "sf.noise-l") {
    return {
      title: "Noise margin low OK",
      missionId,
      goal: "OK = VIN AND VIL",
      place: "Stay solidly below the low ceiling · Living Device",
      truth: "Dual of VIH high margin · Living Device",
      blurb: "Law: Noise low — stay solidly below the low ceiling on Living Device.",
    };
  }
  if (missionId === "sf.uart-tx") {
    return {
      title: "UART TX bit drive",
      missionId,
      goal: "TX = EN AND BIT",
      place: "Drive the framed bit onto the wire · Living Device",
      truth: "Idle stays high · Living Device",
      blurb: "Law: UART TX — drive the framed bit onto the wire on Living Device.",
    };
  }
  if (missionId === "sf.i2c-sp") {
    return {
      title: "I2C stop condition",
      missionId,
      goal: "STOP = SCL AND SDAR",
      place: "SDA rises under high SCL · Living Device",
      truth: "Dual of START · Living Device",
      blurb: "Law: I2C stop — SDA rises under high SCL on Living Device.",
    };
  }
  if (missionId === "sf.spi-mi") {
    return {
      title: "SPI MISO bit in",
      missionId,
      goal: "MISO = SCK AND BIT",
      place: "Sample the slave bit on the clocked window · Living Device",
      truth: "Full-duplex pairs with MOSI · Living Device",
      blurb: "Law: SPI MISO — sample the slave bit on the clocked window on Living Device.",
    };
  }
  if (missionId === "sf.ge2") {
    return {
      title: "One-bit greater-or-equal",
      missionId,
      goal: "GE = A OR NOT B",
      place: "Not strictly less · Living Device",
      truth: "Dual of LT · Living Device",
      blurb: "Law: GE — not strictly less on Living Device.",
    };
  }
  if (missionId === "sf.pass-n") {
    return {
      title: "nMOS pass enable",
      missionId,
      goal: "Y = EN AND D",
      place: "Enable the path, mind the weak high · Living Device",
      truth: "TG still beats a single FET · Living Device",
      blurb: "Law: nMOS pass — enable the path, mind the weak high on Living Device.",
    };
  }
  if (missionId === "sf.weak-0") {
    return {
      title: "Weak-0 pull-down float",
      missionId,
      goal: "L = PD AND Z",
      place: "Pull-down only while floating · Living Device",
      truth: "Dual of weak-1 · Living Device",
      blurb: "Law: Weak-0 — pull-down only while floating on Living Device.",
    };
  }

  if (missionId === "sf.ld-use") {
    return {
      title: "Load-use stall fire",
      missionId,
      goal: "STALL = LOAD AND USE",
      place: "The next instr cannot eat the load yet · Living Device",
      truth: "Bubble inserts one cycle · Living Device",
      blurb: "Law: Load-use — the next instr cannot eat the load yet on Living Device.",
    };
  }
  if (missionId === "sf.fwd-m") {
    return {
      title: "Forward from MEM/WB",
      missionId,
      goal: "FWD = MATCH AND M_WB",
      place: "Steal the value before it retires · Living Device",
      truth: "EX/EX still wins priority · Living Device",
      blurb: "Law: Fwd MEM — steal the value before it retires on Living Device.",
    };
  }
  if (missionId === "sf.br-mis") {
    return {
      title: "Branch mispredict XOR",
      missionId,
      goal: "MIS = PRED XOR ACT",
      place: "Prediction and reality disagree · Living Device",
      truth: "Flush still kills the shadow path · Living Device",
      blurb: "Law: Branch mis — prediction and reality disagree on Living Device.",
    };
  }
  if (missionId === "sf.btb-ms") {
    return {
      title: "BTB miss on branch",
      missionId,
      goal: "MISS = BR AND NH",
      place: "No remembered target for this branch · Living Device",
      truth: "Allocate-on-taken still fills · Living Device",
      blurb: "Law: BTB miss — no remembered target for this branch on Living Device.",
    };
  }
  if (missionId === "sf.rob-rt") {
    return {
      title: "ROB head retire",
      missionId,
      goal: "RET = HEAD AND DONE",
      place: "Oldest finished leaves the window · Living Device",
      truth: "Exceptions still block DONE · Living Device",
      blurb: "Law: ROB retire — oldest finished leaves the window on Living Device.",
    };
  }
  if (missionId === "sf.iq-fl") {
    return {
      title: "Issue queue full",
      missionId,
      goal: "BLOCK = DISP AND FULL",
      place: "Nowhere to put the next uop · Living Device",
      truth: "Backpressure stalls rename · Living Device",
      blurb: "Law: IQ full — nowhere to put the next uop on Living Device.",
    };
  }
  if (missionId === "sf.lsq-o") {
    return {
      title: "LSQ age order wait",
      missionId,
      goal: "WAIT = YOUNG AND OLDER",
      place: "Younger traffic respects older stores · Living Device",
      truth: "Forwarding can still win · Living Device",
      blurb: "Law: LSQ order — younger traffic respects older stores on Living Device.",
    };
  }
  if (missionId === "sf.d-en") {
    return {
      title: "Enabled D next-state",
      missionId,
      goal: "Qnext = EN AND D",
      place: "Only load when the enable says so · Living Device",
      truth: "Mux-hold is the other style · Living Device",
      blurb: "Law: D enable — only load when the enable says so on Living Device.",
    };
  }

  if (missionId === "sf.pwm-f") {
    return {
      title: "PWM output fire",
      missionId,
      goal: "PWM = LT AND EN",
      place: "High under the duty, only when armed · Living Device",
      truth: "Period still wraps the counter · Living Device",
      blurb: "Law: PWM fire — high under the duty, only when armed on Living Device.",
    };
  }
  if (missionId === "sf.amo-an") {
    return {
      title: "AMO.AND lock go",
      missionId,
      goal: "GO = AMO AND LOCK",
      place: "RMW AND only with the line locked · Living Device",
      truth: "Differs from AMOADD op · Living Device",
      blurb: "Law: AMO.AND — RMW AND only with the line locked on Living Device.",
    };
  }
  if (missionId === "sf.div0") {
    return {
      title: "Divide-by-zero trap",
      missionId,
      goal: "TRAP = DIV AND B0",
      place: "Never divide by nothing · Living Device",
      truth: "Some DIV encodings return all-1s · Living Device",
      blurb: "Law: Div0 — never divide by nothing on Living Device.",
    };
  }
  if (missionId === "sf.mul-s") {
    return {
      title: "Product sign XOR",
      missionId,
      goal: "PS = SA XOR SB",
      place: "Opposite signs make a negative product · Living Device",
      truth: "Unsigned mul ignores SA/SB · Living Device",
      blurb: "Law: Mul sign — opposite signs make a negative product on Living Device.",
    };
  }
  if (missionId === "sf.cdc-h") {
    return {
      title: "CDC req/ack busy",
      missionId,
      goal: "BUSY = REQ AND NACK",
      place: "Wait until the other domain acks · Living Device",
      truth: "Both edges still synchronize · Living Device",
      blurb: "Law: CDC handshake — wait until the other domain acks on Living Device.",
    };
  }
  if (missionId === "sf.stk-pu") {
    return {
      title: "Stack push with room",
      missionId,
      goal: "OK = PUSH AND ROOM",
      place: "Only push when space remains · Living Device",
      truth: "Overflow still traps · Living Device",
      blurb: "Law: Stack push — only push when space remains on Living Device.",
    };
  }
  if (missionId === "sf.norm-l") {
    return {
      title: "FP normalize shift",
      missionId,
      goal: "SHL = LEAD0 AND NZ",
      place: "Shift until the hidden one appears · Living Device",
      truth: "Exponent decrements each SHL · Living Device",
      blurb: "Law: FP norm — shift until the hidden one appears on Living Device.",
    };
  }
  if (missionId === "sf.rnd-s") {
    return {
      title: "Round-up sticky guard",
      missionId,
      goal: "UP = G AND S",
      place: "Guard with junk below means round up · Living Device",
      truth: "Sticky ORs all lower bits · Living Device",
      blurb: "Law: Round sticky — guard with junk below means round up on Living Device.",
    };
  }

  if (missionId === "sf.w-last") {
    return {
      title: "AXI WLAST beat end",
      missionId,
      goal: "END = WVALID AND WLAST",
      place: "Mark the last write data beat · Living Device",
      truth: "B response still follows · Living Device",
      blurb: "Law: WLAST — mark the last write data beat on Living Device.",
    };
  }
  if (missionId === "sf.b-fire") {
    return {
      title: "AXI B response fire",
      missionId,
      goal: "B = BVALID AND BREADY",
      place: "Complete the write with a response handshake · Living Device",
      truth: "BRESP still encodes OKAY/SLVERR · Living Device",
      blurb: "Law: AXI B — complete the write with a response handshake on Living Device.",
    };
  }
  if (missionId === "sf.ar-fire") {
    return {
      title: "AXI AR address fire",
      missionId,
      goal: "AR = ARVALID AND ARREADY",
      place: "Hand the read address across · Living Device",
      truth: "R data still returns later · Living Device",
      blurb: "Law: AXI AR — hand the read address across on Living Device.",
    };
  }
  if (missionId === "sf.r-last") {
    return {
      title: "AXI RLAST beat end",
      missionId,
      goal: "END = RVALID AND RLAST",
      place: "Mark the last read data beat · Living Device",
      truth: "Beat count still matches ARLEN · Living Device",
      blurb: "Law: RLAST — mark the last read data beat on Living Device.",
    };
  }
  if (missionId === "sf.pull-u") {
    return {
      title: "Pull-up on open-drain",
      missionId,
      goal: "HI = PU AND OD",
      place: "Let go, then the resistor lifts the wire · Living Device",
      truth: "I2C still needs external Rpu · Living Device",
      blurb: "Law: Pull-up — let go, then the resistor lifts the wire on Living Device.",
    };
  }
  if (missionId === "sf.drv-ok") {
    return {
      title: "Drive strength meets load",
      missionId,
      goal: "OK = STR AND LOAD",
      place: "Strength must cover the load · Living Device",
      truth: "Cwire still counts in LOAD · Living Device",
      blurb: "Law: Drive OK — strength must cover the load on Living Device.",
    };
  }
  if (missionId === "sf.od-w") {
    return {
      title: "Open-drain wired-AND pair",
      missionId,
      goal: "Y = A AND B",
      place: "Anyone can pull low; all must release high · Living Device",
      truth: "Pull-up finishes the high · Living Device",
      blurb: "Law: OD wired-AND — anyone can pull low; all must release high on Living Device.",
    };
  }
  if (missionId === "sf.bnce") {
    return {
      title: "Two-sample debounce stable",
      missionId,
      goal: "STB = S0 AND S1",
      place: "Believe the button only when samples agree · Living Device",
      truth: "Schmitt still helps edges · Living Device",
      blurb: "Law: Debounce — believe the button only when samples agree on Living Device.",
    };
  }

  if (missionId === "sf.aw-fire") {
    return {
      title: "AXI AW address fire",
      missionId,
      goal: "AW = AWVALID AND AWREADY",
      place: "Hand the write address across · Living Device",
      truth: "B still closes the write · Living Device",
      blurb: "Law: AXI AW — hand the write address across on Living Device.",
    };
  }
  if (missionId === "sf.w-fire") {
    return {
      title: "AXI W data fire",
      missionId,
      goal: "W = WVALID AND WREADY",
      place: "Push write data when both sides agree · Living Device",
      truth: "WLAST still ends the burst · Living Device",
      blurb: "Law: AXI W — push write data when both sides agree on Living Device.",
    };
  }
  if (missionId === "sf.r-fire") {
    return {
      title: "AXI R data fire",
      missionId,
      goal: "R = RVALID AND RREADY",
      place: "Accept read data when both sides agree · Living Device",
      truth: "RLAST still ends the burst · Living Device",
      blurb: "Law: AXI R — accept read data when both sides agree on Living Device.",
    };
  }
  if (missionId === "sf.c-wb") {
    return {
      title: "Cache dirty writeback",
      missionId,
      goal: "WB = DIRTY AND EVICT",
      place: "Dirty lines must go home before reuse · Living Device",
      truth: "Clean victims skip memory · Living Device",
      blurb: "Law: Cache WB — dirty lines must go home before reuse on Living Device.",
    };
  }
  if (missionId === "sf.c-inv") {
    return {
      title: "Cache invalidate hit",
      missionId,
      goal: "DROP = HIT AND INV",
      place: "If you have it, drop it · Living Device",
      truth: "Ack still gathers · Living Device",
      blurb: "Law: Cache inv — if you have it, drop it on Living Device.",
    };
  }
  if (missionId === "sf.way-l") {
    return {
      title: "LRU victim on miss",
      missionId,
      goal: "VICT = OLD AND MISS",
      place: "Miss kicks the oldest way · Living Device",
      truth: "Tree-PLRU still approximates · Living Device",
      blurb: "Law: Way LRU — miss kicks the oldest way on Living Device.",
    };
  }
  if (missionId === "sf.pte-r") {
    return {
      title: "PTE valid readable",
      missionId,
      goal: "OK = V AND R",
      place: "Valid and readable before the load · Living Device",
      truth: "R=0 W=1 is reserved · Living Device",
      blurb: "Law: PTE R — valid and readable before the load on Living Device.",
    };
  }
  if (missionId === "sf.pref") {
    return {
      title: "Stride prefetch fire",
      missionId,
      goal: "PF = MISS AND STRIDE",
      place: "Miss with a stride fetches ahead · Living Device",
      truth: "Useless prefetch wastes bandwidth · Living Device",
      blurb: "Law: Prefetch — miss with a stride fetches ahead on Living Device.",
    };
  }

  if (missionId === "sf.wstrb") {
    return {
      title: "AXI WSTRB byte enable",
      missionId,
      goal: "BE = WSTRB AND WVALID",
      place: "Only live beats carry byte enables · Living Device",
      truth: "Narrow writes still need strobes · Living Device",
      blurb: "Law: WSTRB — only live beats carry byte enables on Living Device.",
    };
  }
  if (missionId === "sf.bid-m") {
    return {
      title: "AXI BID response match",
      missionId,
      goal: "HIT = EQ AND BVALID",
      place: "Only the matching write ID retires · Living Device",
      truth: "Out-of-order B still needs IDs · Living Device",
      blurb: "Law: BID match — only the matching write ID retires on Living Device.",
    };
  }
  if (missionId === "sf.rid-m") {
    return {
      title: "AXI RID read match",
      missionId,
      goal: "HIT = EQ AND RVALID",
      place: "Only the matching read ID delivers data · Living Device",
      truth: "Interleaved R beats still need IDs · Living Device",
      blurb: "Law: RID match — only the matching read ID delivers data on Living Device.",
    };
  }
  if (missionId === "sf.excl-ok") {
    return {
      title: "AXI exclusive monitor pass",
      missionId,
      goal: "PASS = EXCL AND OK",
      place: "Reservation plus OK means the atomic passed · Living Device",
      truth: "Failed exclusive writes nothing architectural · Living Device",
      blurb: "Law: Exclusive OK — reservation plus OK means the atomic passed on Living Device.",
    };
  }
  if (missionId === "sf.resp-s") {
    return {
      title: "AXI SLVERR response",
      missionId,
      goal: "ERR = SLV AND BVALID",
      place: "A valid B beat can carry slave failure · Living Device",
      truth: "Differs from DECERR · Living Device",
      blurb: "Law: SLVERR — a valid B beat can carry slave failure on Living Device.",
    };
  }
  if (missionId === "sf.resp-d") {
    return {
      title: "AXI DECERR response",
      missionId,
      goal: "ERR = DEC AND BVALID",
      place: "Nobody decoded that address on a valid B beat · Living Device",
      truth: "Differs from SLVERR · Living Device",
      blurb: "Law: DECERR — nobody decoded that address on a valid B beat on Living Device.",
    };
  }
  if (missionId === "sf.apb-e") {
    return {
      title: "APB enable access phase",
      missionId,
      goal: "ACC = PSEL AND PENABLE",
      place: "SETUP then ACCESS with PSEL∧PENABLE · Living Device",
      truth: "PREADY still stretches access · Living Device",
      blurb: "Law: APB enable — SETUP then ACCESS with PSEL∧PENABLE on Living Device.",
    };
  }
  if (missionId === "sf.ahb-t") {
    return {
      title: "AHB nonseq accept",
      missionId,
      goal: "GO = NSEQ AND HREADY",
      place: "NONSEQ accepts only with HREADY · Living Device",
      truth: "Pipelined address still overlaps data · Living Device",
      blurb: "Law: AHB HTRANS — NONSEQ accepts only with HREADY on Living Device.",
    };
  }

  if (missionId === "sf.bimod") {
    return {
      title: "Bimodal taken predict",
      missionId,
      goal: "TK = SAT AND BR",
      place: "Saturating counters vote taken · Living Device",
      truth: "Weakly taken still flips · Living Device",
      blurb: "Law: Bimodal — saturating counters vote taken on Living Device.",
    };
  }
  if (missionId === "sf.gshare") {
    return {
      title: "Gshare history index",
      missionId,
      goal: "TK = IDX AND BR",
      place: "History XOR PC indexes the PHT · Living Device",
      truth: "Aliasing still hurts · Living Device",
      blurb: "Law: Gshare — history XOR PC indexes the PHT on Living Device.",
    };
  }
  if (missionId === "sf.rename") {
    return {
      title: "Rename phys allocate",
      missionId,
      goal: "MAP = DST AND FREE",
      place: "Arch dst gets a free phys reg · Living Device",
      truth: "WAW/WAR still disappear · Living Device",
      blurb: "Law: Rename — arch dst gets a free phys reg on Living Device.",
    };
  }
  if (missionId === "sf.flist") {
    return {
      title: "Free-list empty stall",
      missionId,
      goal: "STALL = EMPTY AND NEED",
      place: "No free phys means rename stalls · Living Device",
      truth: "Retire still returns phys · Living Device",
      blurb: "Law: Free-list empty — no free phys means rename stalls on Living Device.",
    };
  }
  if (missionId === "sf.rat-m") {
    return {
      title: "RAT source lookup",
      missionId,
      goal: "PHYS = SRC AND VALID",
      place: "Arch sources read through the rename table · Living Device",
      truth: "x0 still never renames · Living Device",
      blurb: "Law: RAT map — arch sources read through the rename table on Living Device.",
    };
  }
  if (missionId === "sf.snap") {
    return {
      title: "Branch RAT snapshot",
      missionId,
      goal: "SAVE = BR AND ALLOC",
      place: "Branches checkpoint the RAT · Living Device",
      truth: "Nested branches still stack checkpoints · Living Device",
      blurb: "Law: Snapshot — branches checkpoint the RAT on Living Device.",
    };
  }
  if (missionId === "sf.nuke") {
    return {
      title: "Mispredict squash younger",
      missionId,
      goal: "KILL = MIS AND YOUNG",
      place: "Mispredict kills everything younger · Living Device",
      truth: "Younger stores still never retire · Living Device",
      blurb: "Law: Nuke — mispredict kills everything younger on Living Device.",
    };
  }
  if (missionId === "sf.replay") {
    return {
      title: "Issue replay on NACK",
      missionId,
      goal: "RE = NACK AND ISS",
      place: "Issued ops come back when the pipe NACKs · Living Device",
      truth: "Load-hit speculation still breaks · Living Device",
      blurb: "Law: Replay — issued ops come back when the pipe NACKs on Living Device.",
    };
  }

  if (missionId === "sf.vih") {
    return {
      title: "VIH high threshold met",
      missionId,
      goal: "HI = VIN AND VIH",
      place: "Input high is legal only above the threshold · Living Device",
      truth: "NMH is still VOH−VIH · Living Device",
      blurb: "Law: VIH — input high is legal only above the threshold on Living Device.",
    };
  }
  if (missionId === "sf.vil") {
    return {
      title: "VIL low threshold met",
      missionId,
      goal: "LO = VIN AND VIL",
      place: "Input low is legal only below the threshold · Living Device",
      truth: "NML is still VIL−VOL · Living Device",
      blurb: "Law: VIL — input low is legal only below the threshold on Living Device.",
    };
  }
  if (missionId === "sf.voh") {
    return {
      title: "VOH output high min",
      missionId,
      goal: "OK = OUT1 AND VOH",
      place: "Driven highs must clear the VOH floor · Living Device",
      truth: "Load current still droops VOH · Living Device",
      blurb: "Law: VOH — driven highs must clear the VOH floor on Living Device.",
    };
  }
  if (missionId === "sf.vol") {
    return {
      title: "VOL output low max",
      missionId,
      goal: "OK = OUT0 AND VOL",
      place: "Driven lows must stay under the VOL ceiling · Living Device",
      truth: "Sink current still raises VOL · Living Device",
      blurb: "Law: VOL — driven lows must stay under the VOL ceiling on Living Device.",
    };
  }
  if (missionId === "sf.fan-i") {
    return {
      title: "Fan-in budget OK",
      missionId,
      goal: "OK = LOADS AND BUDGET",
      place: "Too many inputs blow the gate budget · Living Device",
      truth: "Fan-out still differs · Living Device",
      blurb: "Law: Fan-in — too many inputs blow the gate budget on Living Device.",
    };
  }
  if (missionId === "sf.cont-x") {
    return {
      title: "Bus contention X",
      missionId,
      goal: "X = D0 AND D1",
      place: "Two drivers on one net make X · Living Device",
      truth: "Tri-state still prevents fights · Living Device",
      blurb: "Law: Contention X — two drivers on one net make X on Living Device.",
    };
  }
  if (missionId === "sf.wire-o") {
    return {
      title: "Wired-OR release high",
      missionId,
      goal: "BUS = A AND B",
      place: "Bus is high only when every driver lets go · Living Device",
      truth: "Pull-ups still set rise time · Living Device",
      blurb: "Law: Wire-OR — the bus is high only when every driver lets go on Living Device.",
    };
  }
  if (missionId === "sf.pd-en") {
    return {
      title: "Pull-down holds float low",
      missionId,
      goal: "LO = FLOAT AND PD",
      place: "Enable the weak path to park a float low · Living Device",
      truth: "Bus-hold still differs · Living Device",
      blurb: "Law: Pull-down — enable the weak path to park a float low on Living Device.",
    };
  }

  if (missionId === "sf.mesi-i") {
    return {
      title: "MESI enter Invalid",
      missionId,
      goal: "I = INV AND HIT",
      place: "Invalidate a hit and the line is gone · Living Device",
      truth: "Modified still writebacks first · Living Device",
      blurb: "Law: MESI-I — invalidate a hit and the line is gone on Living Device.",
    };
  }
  if (missionId === "sf.l2-h") {
    return {
      title: "L2 cache hit",
      missionId,
      goal: "HIT = TAG AND V",
      place: "The next level still has your line · Living Device",
      truth: "Inclusive still means L2 keeps L1 lines · Living Device",
      blurb: "Law: L2 hit — the next level still has your line on Living Device.",
    };
  }
  if (missionId === "sf.l2-m") {
    return {
      title: "L2 miss to memory",
      missionId,
      goal: "MEM = MISS1 AND MISS2",
      place: "Both levels miss before memory sees it · Living Device",
      truth: "Fill still installs both levels · Living Device",
      blurb: "Law: L2 miss — both levels miss before memory sees it on Living Device.",
    };
  }
  if (missionId === "sf.line-f") {
    return {
      title: "Cache line fill install",
      missionId,
      goal: "FILL = MISS AND DATA",
      place: "Miss plus data installs the line · Living Device",
      truth: "Dirty starts clear on clean fill · Living Device",
      blurb: "Law: Line fill — miss plus data installs the line on Living Device.",
    };
  }
  if (missionId === "sf.crit-w") {
    return {
      title: "Critical word first",
      missionId,
      goal: "CW = FIRST AND NEED",
      place: "The needed beat unblocks first · Living Device",
      truth: "Rest of the line still fills · Living Device",
      blurb: "Law: Critical word — the needed beat unblocks first on Living Device.",
    };
  }
  if (missionId === "sf.pte-w") {
    return {
      title: "PTE valid writable",
      missionId,
      goal: "OK = V AND W",
      place: "Valid and writable before the store · Living Device",
      truth: "R=0 W=1 is still reserved · Living Device",
      blurb: "Law: PTE W — valid and writable before the store on Living Device.",
    };
  }
  if (missionId === "sf.pte-x") {
    return {
      title: "PTE valid executable",
      missionId,
      goal: "OK = V AND X",
      place: "Valid and executable before the fetch · Living Device",
      truth: "W^X still hardens exploits · Living Device",
      blurb: "Law: PTE X — valid and executable before the fetch on Living Device.",
    };
  }
  if (missionId === "sf.i-hit") {
    return {
      title: "I-cache fetch hit",
      missionId,
      goal: "HIT = TAG AND V",
      place: "Fetch finds a valid matching line · Living Device",
      truth: "Coherence still pokes I-cache · Living Device",
      blurb: "Law: I-cache hit — fetch finds a valid matching line on Living Device.",
    };
  }

  if (missionId === "sf.awlen") {
    return {
      title: "AXI AWLEN latch",
      missionId,
      goal: "N = LEN AND AW",
      place: "Length latches only on a live AW fire · Living Device",
      truth: "Beats still equal LEN+1 · Living Device",
      blurb: "Law: AWLEN — length latches only on a live AW fire on Living Device.",
    };
  }
  if (missionId === "sf.awbrst") {
    return {
      title: "AXI INCR burst accept",
      missionId,
      goal: "OK = INCR AND AW",
      place: "Incremental addressing on AW fire · Living Device",
      truth: "FIXED still repeats the address · Living Device",
      blurb: "Law: AWBURST INCR — incremental addressing on AW fire on Living Device.",
    };
  }
  if (missionId === "sf.axsize") {
    return {
      title: "AXI SIZE legal width",
      missionId,
      goal: "OK = SIZE AND AW",
      place: "Legal beat width only on a live address fire · Living Device",
      truth: "Bytes still equal 2^SIZE · Living Device",
      blurb: "Law: AxSIZE — legal beat width only on a live address fire on Living Device.",
    };
  }
  if (missionId === "sf.qos") {
    return {
      title: "QoS priority win",
      missionId,
      goal: "WIN = HI AND REQ",
      place: "High priority only wins when it is actually requesting · Living Device",
      truth: "Starvation still needs aging · Living Device",
      blurb: "Law: QoS — high priority only wins when it is actually requesting on Living Device.",
    };
  }
  if (missionId === "sf.narrow") {
    return {
      title: "Narrow beat pack",
      missionId,
      goal: "PACK = NARR AND W",
      place: "Pack the thin beat into its lane · Living Device",
      truth: "WSTRB still selects bytes · Living Device",
      blurb: "Law: Narrow — pack the thin beat into its lane on Living Device.",
    };
  }
  if (missionId === "sf.wb-c") {
    return {
      title: "Wishbone CYC and STB",
      missionId,
      goal: "BUS = CYC AND STB",
      place: "CYC and STB together own the bus · Living Device",
      truth: "ACK still completes · Living Device",
      blurb: "Law: Wishbone — CYC and STB together own the bus on Living Device.",
    };
  }
  if (missionId === "sf.tl-a") {
    return {
      title: "TileLink A channel fire",
      missionId,
      goal: "A = AVALID AND AREADY",
      place: "Request channel fires on valid/ready · Living Device",
      truth: "D still completes · Living Device",
      blurb: "Law: TileLink A — request channel fires on valid/ready on Living Device.",
    };
  }
  if (missionId === "sf.lock-ax") {
    return {
      title: "AXI LOCK sequence start",
      missionId,
      goal: "EX = LOCK AND AW",
      place: "Locked sequences start on AW with LOCK · Living Device",
      truth: "Exclusive still differs · Living Device",
      blurb: "Law: AXI LOCK — locked sequences start on AW with LOCK on Living Device.",
    };
  }

  if (missionId === "sf.illegal") {
    return {
      title: "Illegal instruction trap",
      missionId,
      goal: "ILL = BAD AND DEC",
      place: "Bad decode means trap, not silent skip · Living Device",
      truth: "MTVAL still captures the instr · Living Device",
      blurb: "Law: Illegal — bad decode means trap, not silent skip on Living Device.",
    };
  }
  if (missionId === "sf.ebreak") {
    return {
      title: "EBREAK debug trap",
      missionId,
      goal: "TRAP = BRK AND M",
      place: "A deliberate breakpoint trap · Living Device",
      truth: "Still differs from ECALL · Living Device",
      blurb: "Law: EBREAK — a deliberate breakpoint trap on Living Device.",
    };
  }
  if (missionId === "sf.mtval") {
    return {
      title: "MTVAL fault capture",
      missionId,
      goal: "SAVE = TRAP AND BAD",
      place: "Trap plus bad value captures the evidence · Living Device",
      truth: "Some causes still zero it · Living Device",
      blurb: "Law: MTVAL — trap plus bad value captures the evidence on Living Device.",
    };
  }
  if (missionId === "sf.priv-m") {
    return {
      title: "M-mode privilege gate",
      missionId,
      goal: "OK = NEED AND M",
      place: "Machine ops need machine mode · Living Device",
      truth: "S/U still fault on M-only CSRs · Living Device",
      blurb: "Law: Priv-M — machine ops need machine mode on Living Device.",
    };
  }
  if (missionId === "sf.trap-e") {
    return {
      title: "Exception trap entry",
      missionId,
      goal: "TAKE = EXC AND EN",
      place: "Exception plus enable vectors the core · Living Device",
      truth: "MEPC/MCAUSE still save · Living Device",
      blurb: "Law: Trap entry — exception plus enable vectors the core on Living Device.",
    };
  }
  if (missionId === "sf.irq-t") {
    return {
      title: "Interrupt take when MIE",
      missionId,
      goal: "TAKE = PEND AND MIE",
      place: "Pending and MIE both required · Living Device",
      truth: "WFI still waits here · Living Device",
      blurb: "Law: IRQ take — pending and MIE both required on Living Device.",
    };
  }
  if (missionId === "sf.cause-x") {
    return {
      title: "Exception cause write",
      missionId,
      goal: "CODE = EXC AND SAVE",
      place: "Exceptions write their code on entry · Living Device",
      truth: "Interrupt bit still distinguishes IRQ vs exc · Living Device",
      blurb: "Law: Cause — exceptions write their code on entry on Living Device.",
    };
  }
  if (missionId === "sf.vect") {
    return {
      title: "Vectored MTVEC offset",
      missionId,
      goal: "VEC = MODE AND IRQ",
      place: "IRQs add cause·4 to MTVEC base · Living Device",
      truth: "Exceptions still ignore the offset · Living Device",
      blurb: "Law: Vectored — IRQs add cause·4 to MTVEC base on Living Device.",
    };
  }

  if (missionId === "sf.tl-d") {
    return {
      title: "TileLink D channel fire",
      missionId,
      goal: "D = DVALID AND DREADY",
      place: "Response channel fires on valid/ready · Living Device",
      truth: "Opcode still pairs with A · Living Device",
      blurb: "Law: TileLink D — response channel fires on valid/ready on Living Device.",
    };
  }
  if (missionId === "sf.chi-r") {
    return {
      title: "CHI request with credit",
      missionId,
      goal: "GO = REQ AND CRED",
      place: "No credit, no flit · Living Device",
      truth: "Credits still bound the link · Living Device",
      blurb: "Law: CHI req — no credit, no flit on Living Device.",
    };
  }
  if (missionId === "sf.axc") {
    return {
      title: "AxCACHE attrs latch",
      missionId,
      goal: "OK = CACHE AND AW",
      place: "Cache attrs latch only on a live address fire · Living Device",
      truth: "Device regions still clear them · Living Device",
      blurb: "Law: AxCACHE — cache attrs latch only on a live address fire on Living Device.",
    };
  }
  if (missionId === "sf.axp") {
    return {
      title: "AxPROT privilege attrs",
      missionId,
      goal: "OK = PROT AND AW",
      place: "Protection attrs only count on a live AW fire · Living Device",
      truth: "Slaves still check them · Living Device",
      blurb: "Law: AxPROT — protection attrs only count on a live AW fire on Living Device.",
    };
  }
  if (missionId === "sf.region") {
    return {
      title: "Address region decode",
      missionId,
      goal: "SEL = HIT AND AW",
      place: "Hit plus AW fire selects the slave · Living Device",
      truth: "Gaps still DECERR · Living Device",
      blurb: "Law: Region — hit plus AW fire selects the slave on Living Device.",
    };
  }
  if (missionId === "sf.upsz") {
    return {
      title: "Upsizer gather narrow",
      missionId,
      goal: "UP = NARR AND FULL",
      place: "Gather narrow beats until the wide word is full · Living Device",
      truth: "WSTRB still merges · Living Device",
      blurb: "Law: Upsizer — gather narrow beats until the wide word is full on Living Device.",
    };
  }
  if (missionId === "sf.dnsz") {
    return {
      title: "Downsizer split wide",
      missionId,
      goal: "DOWN = WIDE AND NEED",
      place: "Split the wide beat when the narrow side needs it · Living Device",
      truth: "RESP still waits for all slices · Living Device",
      blurb: "Law: Downsizer — split the wide beat when the narrow side needs it on Living Device.",
    };
  }
  if (missionId === "sf.awc") {
    return {
      title: "AWCACHE bufferable",
      missionId,
      goal: "OK = BUF AND AW",
      place: "BUF only counts on a live AW fire · Living Device",
      truth: "Early BRESP still allowed when bufferable · Living Device",
      blurb: "Law: AWCACHE bufferable — BUF only counts on a live AW fire on Living Device.",
    };
  }

  if (missionId === "sf.tage") {
    return {
      title: "TAGE tagged predict",
      missionId,
      goal: "TK = TAG AND BR",
      place: "Tagged long history votes taken · Living Device",
      truth: "Still beats plain gshare · Living Device",
      blurb: "Law: TAGE — tagged long history votes taken on Living Device.",
    };
  }
  if (missionId === "sf.btb-u") {
    return {
      title: "BTB target update",
      missionId,
      goal: "UP = MIS AND BR",
      place: "Miss plus resolve installs the target · Living Device",
      truth: "Returns still prefer RAS · Living Device",
      blurb: "Law: BTB update — miss plus resolve installs the target on Living Device.",
    };
  }
  if (missionId === "sf.iss-p") {
    return {
      title: "Issue port claim",
      missionId,
      goal: "ISS = RDY AND PORT",
      place: "Ready ops still need a free port · Living Device",
      truth: "Age still breaks ties · Living Device",
      blurb: "Law: Issue port — ready ops still need a free port on Living Device.",
    };
  }
  if (missionId === "sf.alu-i") {
    return {
      title: "ALU issue when ready",
      missionId,
      goal: "GO = ALU AND RDY",
      place: "Class plus ready fires the ALU port · Living Device",
      truth: "Bypass still feeds · Living Device",
      blurb: "Law: ALU issue — class plus ready fires the ALU port on Living Device.",
    };
  }
  if (missionId === "sf.mem-i") {
    return {
      title: "Mem issue when ready",
      missionId,
      goal: "GO = MEM AND RDY",
      place: "Mem class plus ready fires the mem port · Living Device",
      truth: "AGU still computes · Living Device",
      blurb: "Law: Mem issue — mem class plus ready fires the mem port on Living Device.",
    };
  }
  if (missionId === "sf.lsq-l") {
    return {
      title: "LSQ load allocate",
      missionId,
      goal: "Q = LD AND ADDR",
      place: "Loads need an address slot in the queue · Living Device",
      truth: "Store-forward still searches · Living Device",
      blurb: "Law: LSQ load — loads need an address slot in the queue on Living Device.",
    };
  }
  if (missionId === "sf.lsq-s") {
    return {
      title: "LSQ store allocate",
      missionId,
      goal: "Q = ST AND DATA",
      place: "Stores park data in the queue · Living Device",
      truth: "Commit still drains to memory · Living Device",
      blurb: "Law: LSQ store — stores park data in the queue on Living Device.",
    };
  }
  if (missionId === "sf.ras-m") {
    return {
      title: "RAS mispredict repair",
      missionId,
      goal: "FIX = RET AND MIS",
      place: "Wrong returns force a stack repair · Living Device",
      truth: "Call/ret imbalance still corrupts · Living Device",
      blurb: "Law: RAS mis — wrong returns force a stack repair on Living Device.",
    };
  }

  if (missionId === "sf.prio") {
    return {
      title: "Priority case first hit",
      missionId,
      goal: "SEL = HIT AND EN",
      place: "First enabled hit wins the case · Living Device",
      truth: "Order still matters · Living Device",
      blurb: "Law: Priority — first enabled hit wins the case on Living Device.",
    };
  }
  if (missionId === "sf.uniq") {
    return {
      title: "Unique case conflict",
      missionId,
      goal: "BAD = A AND B",
      place: "Two matches at once is illegal · Living Device",
      truth: "Sim still checks · Living Device",
      blurb: "Law: Unique — two matches at once is illegal on Living Device.",
    };
  }
  if (missionId === "sf.fullc") {
    return {
      title: "Full case coverage",
      missionId,
      goal: "OK = COV AND EN",
      place: "Every bin covered under the check · Living Device",
      truth: "Incomplete still makes latches · Living Device",
      blurb: "Law: Full case — every bin covered under the check on Living Device.",
    };
  }
  if (missionId === "sf.dcx") {
    return {
      title: "Dont-care assign free",
      missionId,
      goal: "OPT = DC AND USE",
      place: "Only marked DC on a used path is free · Living Device",
      truth: "Casex still is risky · Living Device",
      blurb: "Law: Dont-care — only marked DC on a used path is free on Living Device.",
    };
  }
  if (missionId === "sf.xprop") {
    return {
      title: "X propagates sensitive",
      missionId,
      goal: "XOUT = XIN AND SENS",
      place: "X rides only sensitive paths · Living Device",
      truth: "X-optimism still hides bugs · Living Device",
      blurb: "Law: X-prop — X rides only sensitive paths on Living Device.",
    };
  }
  if (missionId === "sf.cloop") {
    return {
      title: "Combinational loop flag",
      missionId,
      goal: "LOOP = FB AND EN",
      place: "Feedback with checks on means break the cycle · Living Device",
      truth: "always_comb still forbids it · Living Device",
      blurb: "Law: Comb loop — feedback with checks on means break the cycle on Living Device.",
    };
  }
  if (missionId === "sf.synth") {
    return {
      title: "Synthesizable RTL rule",
      missionId,
      goal: "OK = RTL AND RULE",
      place: "Real RTL plus rule check · Living Device",
      truth: "Delays still are sim-only · Living Device",
      blurb: "Law: Synth-OK — real RTL plus rule check on Living Device.",
    };
  }
  if (missionId === "sf.casez") {
    return {
      title: "Casez wildcard match",
      missionId,
      goal: "HIT = PAT AND Z",
      place: "Z-bits wildcard the pattern match · Living Device",
      truth: "Casex still is scarier with X · Living Device",
      blurb: "Law: Casez — Z-bits wildcard the pattern match on Living Device.",
    };
  }

  if (missionId === "sf.ratio") {
    return {
      title: "Ratioed logic fight",
      missionId,
      goal: "OK = PD AND PU",
      place: "The strong path must beat the weak load · Living Device",
      truth: "Static power still burns · Living Device",
      blurb: "Law: Ratioed — the strong path must beat the weak load on Living Device.",
    };
  }
  if (missionId === "sf.pseudo") {
    return {
      title: "Pseudo-nMOS pull fight",
      missionId,
      goal: "LO = N AND LOAD",
      place: "nMOS fights the load to make a low · Living Device",
      truth: "Ratio still matters · Living Device",
      blurb: "Law: Pseudo-nMOS — nMOS fights the load to make a low on Living Device.",
    };
  }
  if (missionId === "sf.domino") {
    return {
      title: "Domino evaluate discharge",
      missionId,
      goal: "DYN = EVAL AND PD",
      place: "Evaluate plus pull-down dumps the dynamic node · Living Device",
      truth: "Keeper still fights leakage · Living Device",
      blurb: "Law: Domino — evaluate plus pull-down dumps the dynamic node on Living Device.",
    };
  }
  if (missionId === "sf.chrg") {
    return {
      title: "Charge sharing droop",
      missionId,
      goal: "DROP = SHARE AND FLOAT",
      place: "Float plus share path droops the node · Living Device",
      truth: "Keepers still help · Living Device",
      blurb: "Law: Charge share — float plus share path droops the node on Living Device.",
    };
  }
  if (missionId === "sf.leak") {
    return {
      title: "Subthreshold stack leak",
      missionId,
      goal: "I = OFF AND STACK",
      place: "Off stacks still conduct a whisper of current · Living Device",
      truth: "Stacking still reduces Ioff · Living Device",
      blurb: "Law: Leak — off stacks still conduct a whisper of current on Living Device.",
    };
  }
  if (missionId === "sf.stackp") {
    return {
      title: "Series pMOS pull-up",
      missionId,
      goal: "PU = A AND B",
      place: "Series pMOS must both conduct to pull up · Living Device",
      truth: "Stack height still slows NOR · Living Device",
      blurb: "Law: Stack pMOS — series pMOS must both conduct to pull up on Living Device.",
    };
  }
  if (missionId === "sf.passp") {
    return {
      title: "pMOS pass strong 1",
      missionId,
      goal: "OUT = EN AND IN",
      place: "Strong ones when enabled · Living Device",
      truth: "Still fails at 0 · Living Device",
      blurb: "Law: pMOS pass — strong ones when enabled on Living Device.",
    };
  }
  if (missionId === "sf.foot") {
    return {
      title: "Domino footer enable",
      missionId,
      goal: "FOOT = CLK AND PD",
      place: "Clock and pull-down must both enable the stack · Living Device",
      truth: "Precharge still isolates · Living Device",
      blurb: "Law: Footer — clock and pull-down must both enable the stack on Living Device.",
    };
  }

  if (missionId === "sf.safe-f") {
    return {
      title: "Safe FSM recovery",
      missionId,
      goal: "SAFE = BAD AND EN",
      place: "Illegal plus enable recovers · Living Device",
      truth: "One-hot still helps · Living Device",
      blurb: "Law: Safe FSM — illegal plus enable recovers on Living Device.",
    };
  }
  if (missionId === "sf.illeg") {
    return {
      title: "Illegal multi-hot state",
      missionId,
      goal: "ILL = A AND B",
      place: "Two state bits high is multi-hot · Living Device",
      truth: "Hamming distance still buys detection · Living Device",
      blurb: "Law: Illegal — two state bits high is multi-hot on Living Device.",
    };
  }
  if (missionId === "sf.factory-crossroads") {
    return {
      title: "Two ways to be wide on time",
      missionId,
      goal: "Deliver >=4 items in the 400 ps window",
      place: "Check the bottleneck row on the throughput HUD · Living Device",
      truth: "Wide buys parts; deep reuse pays critical path · Living Device",
      blurb:
        "Law: compare delivered vs target inside the window — the slowest chip stage is the honest bottleneck on Living Device.",
    };
  }
  if (missionId === "sf.vend") {
    return {
      title: "Vending dispense fire",
      missionId,
      goal: "DISP = COIN AND SEL",
      place: "Paid plus select dispenses · Living Device",
      truth: "Lockout still blocks double vend · Living Device",
      blurb: "Law: Vending — paid plus select dispenses on Living Device.",
    };
  }
  if (missionId === "sf.ufsm") {
    return {
      title: "UART RX leave idle",
      missionId,
      goal: "RX = START AND IDLE",
      place: "Start in idle begins the frame · Living Device",
      truth: "Stop still checks framing · Living Device",
      blurb: "Law: UART FSM — start in idle begins the frame on Living Device.",
    };
  }
  if (missionId === "sf.hamp") {
    return {
      title: "Hamming distance bit pair",
      missionId,
      goal: "HD = D0 AND D1",
      place: "Two bit diffs raise the distance · Living Device",
      truth: "Gray still is HD=1 neighbors · Living Device",
      blurb: "Law: Hamming — two bit diffs raise the distance on Living Device.",
    };
  }
  if (missionId === "sf.rst-s") {
    return {
      title: "Reset to initial state",
      missionId,
      goal: "INIT = RST AND GO",
      place: "Reset plus arm forces INIT · Living Device",
      truth: "Async vs sync still changes timing · Living Device",
      blurb: "Law: Reset state — reset plus arm forces INIT on Living Device.",
    };
  }
  if (missionId === "sf.genc") {
    return {
      title: "Binary to Gray encode",
      missionId,
      goal: "G = B AND SH",
      place: "Paired binary bits build the Gray code · Living Device",
      truth: "Real formula is still XOR · Living Device",
      blurb: "Law: Gray enc — paired binary bits build the Gray code on Living Device.",
    };
  }
  if (missionId === "sf.ovlap") {
    return {
      title: "Overlapping Mealy fire",
      missionId,
      goal: "MEALY = IN AND ST",
      place: "Input in state fires this cycle · Living Device",
      truth: "Moore still lags a cycle · Living Device",
      blurb: "Law: Overlap Mealy — input in state fires this cycle on Living Device.",
    };
  }

  if (missionId === "sf.minp") {
    return {
      title: "Minimum clock period",
      missionId,
      goal: "TMIN = TCO AND LOGIC",
      place: "Tco plus logic set the floor · Living Device",
      truth: "Tsu still adds · Living Device",
      blurb: "Law: Min period — Tco plus logic set the floor on Living Device.",
    };
  }
  if (missionId === "sf.jit") {
    return {
      title: "Clock edge jitter",
      missionId,
      goal: "JIT = EDGE AND NOISE",
      place: "Noise on the edge moves time · Living Device",
      truth: "PLL still filters · Living Device",
      blurb: "Law: Jitter — noise on the edge moves time on Living Device.",
    };
  }
  if (missionId === "sf.mcyc") {
    return {
      title: "Multi-cycle path allow",
      missionId,
      goal: "OK = PATH AND N",
      place: "Slow path plus N cycles is legal · Living Device",
      truth: "Hold still tightens · Living Device",
      blurb: "Law: Multi-cycle — slow path plus N cycles is legal on Living Device.",
    };
  }
  if (missionId === "sf.fpath") {
    return {
      title: "False path exception",
      missionId,
      goal: "FP = EXC AND TIMED",
      place: "Excepted timed paths leave STA · Living Device",
      truth: "Over-excepting still hides bugs · Living Device",
      blurb: "Law: False path — excepted timed paths leave STA on Living Device.",
    };
  }
  if (missionId === "sf.slack") {
    return {
      title: "Positive timing slack",
      missionId,
      goal: "POS = REQ AND ARR",
      place: "Required still ahead of arrival is positive · Living Device",
      truth: "Negative still means fail · Living Device",
      blurb: "Law: Slack — required still ahead of arrival is positive on Living Device.",
    };
  }
  if (missionId === "sf.unc") {
    return {
      title: "Clock uncertainty budget",
      missionId,
      goal: "UNC = JIT AND SKEW",
      place: "Jitter plus skew eat the margin · Living Device",
      truth: "OCV still adds · Living Device",
      blurb: "Law: Uncertainty — jitter plus skew eat the margin on Living Device.",
    };
  }
  if (missionId === "sf.duty") {
    return {
      title: "Duty cycle both halves",
      missionId,
      goal: "OK = HI AND LO",
      place: "Both half-cycles must be wide enough · Living Device",
      truth: "DDR still needs 50% · Living Device",
      blurb: "Law: Duty — both half-cycles must be wide enough on Living Device.",
    };
  }
  if (missionId === "sf.reconv") {
    return {
      title: "Reconvergent clock CRPR",
      missionId,
      goal: "CRPR = A AND B",
      place: "Shared clock segments give margin back · Living Device",
      truth: "Pure skew still differs · Living Device",
      blurb: "Law: CRPR — shared clock segments give margin back on Living Device.",
    };
  }

  if (missionId === "sf.moesi-o") {
    return {
      title: "MOESI enter Owned",
      missionId,
      goal: "O = DIRTY AND SHARE",
      place: "Dirty and shared is Owned · Living Device",
      truth: "Silent drop still needs writeback · Living Device",
      blurb: "Law: MOESI-O — dirty and shared is Owned on Living Device.",
    };
  }
  if (missionId === "sf.dir-o") {
    return {
      title: "Directory owner track",
      missionId,
      goal: "OWN = HOME AND REQ",
      place: "Home plus request tracks the owner · Living Device",
      truth: "Scales better than broadcast · Living Device",
      blurb: "Law: Directory — home plus request tracks the owner on Living Device.",
    };
  }
  if (missionId === "sf.stlb-m") {
    return {
      title: "Second-level TLB hit",
      missionId,
      goal: "HIT = L1M AND ST",
      place: "L1 miss can still hit the second level · Living Device",
      truth: "Shootdowns still invalidate both · Living Device",
      blurb: "Law: STLB — L1 miss can still hit the second level on Living Device.",
    };
  }
  if (missionId === "sf.g-bit") {
    return {
      title: "Global PTE G-bit",
      missionId,
      goal: "GLOB = G AND V",
      place: "Global valid PTEs skip ASID match · Living Device",
      truth: "Kernel still uses G · Living Device",
      blurb: "Law: G-bit — global valid PTEs skip ASID match on Living Device.",
    };
  }
  if (missionId === "sf.pte-u") {
    return {
      title: "PTE user access",
      missionId,
      goal: "OK = V AND U",
      place: "Valid and user before U-mode access · Living Device",
      truth: "U=0 still traps U-mode · Living Device",
      blurb: "Law: PTE U — valid and user before U-mode access on Living Device.",
    };
  }
  if (missionId === "sf.pte-a") {
    return {
      title: "PTE accessed update",
      missionId,
      goal: "SET = ACC AND V",
      place: "Touch a valid page and A is set · Living Device",
      truth: "Software still clears A · Living Device",
      blurb: "Law: PTE A — touch a valid page and A is set on Living Device.",
    };
  }
  if (missionId === "sf.pte-d") {
    return {
      title: "PTE dirty on store",
      missionId,
      goal: "DIRTY = WR AND V",
      place: "First store on a valid page dirties it · Living Device",
      truth: "Pairs with A · Living Device",
      blurb: "Law: PTE D — first store on a valid page dirties it on Living Device.",
    };
  }
  if (missionId === "sf.mshr-f") {
    return {
      title: "MSHR full stall",
      missionId,
      goal: "STALL = FULL AND MISS",
      place: "No free miss slot means stall · Living Device",
      truth: "Fill still frees a slot · Living Device",
      blurb: "Law: MSHR full — no free miss slot means stall on Living Device.",
    };
  }

  if (missionId === "sf.priv-s") {
    return {
      title: "S-mode privilege gate",
      missionId,
      goal: "OK = NEED AND S",
      place: "Supervisor ops need S-mode · Living Device",
      truth: "M still overrides · Living Device",
      blurb: "Law: Priv-S — supervisor ops need S-mode on Living Device.",
    };
  }
  if (missionId === "sf.priv-u") {
    return {
      title: "U-mode privilege gate",
      missionId,
      goal: "OK = NEED AND U",
      place: "User ops stay in U-mode · Living Device",
      truth: "CSR still traps · Living Device",
      blurb: "Law: Priv-U — user ops stay in U-mode on Living Device.",
    };
  }
  if (missionId === "sf.pmp-r") {
    return {
      title: "PMP read allow",
      missionId,
      goal: "OK = HIT AND R",
      place: "Hit plus R allows the load · Living Device",
      truth: "Lock still freezes rules · Living Device",
      blurb: "Law: PMP R — hit plus R allows the load on Living Device.",
    };
  }
  if (missionId === "sf.pmp-w") {
    return {
      title: "PMP write allow",
      missionId,
      goal: "OK = HIT AND W",
      place: "Hit plus W allows the store · Living Device",
      truth: "Execute still separate · Living Device",
      blurb: "Law: PMP W — hit plus W allows the store on Living Device.",
    };
  }
  if (missionId === "sf.pmp-x") {
    return {
      title: "PMP execute allow",
      missionId,
      goal: "OK = HIT AND X",
      place: "Hit plus X allows the fetch · Living Device",
      truth: "Pairs with PTE X · Living Device",
      blurb: "Law: PMP X — hit plus X allows the fetch on Living Device.",
    };
  }
  if (missionId === "sf.satp-m") {
    return {
      title: "SATP mode enable",
      missionId,
      goal: "VM = MODE AND EN",
      place: "Mode plus enable arms virtual memory · Living Device",
      truth: "Bare still disables walk · Living Device",
      blurb: "Law: SATP — mode plus enable arms virtual memory on Living Device.",
    };
  }
  if (missionId === "sf.epc-a") {
    return {
      title: "EPC aligned return",
      missionId,
      goal: "OK = PC AND ALIGN",
      place: "Return PCs must be aligned · Living Device",
      truth: "MRET still restores · Living Device",
      blurb: "Law: EPC align — return PCs must be aligned on Living Device.",
    };
  }
  if (missionId === "sf.mtval-z") {
    return {
      title: "MTVAL clear when none",
      missionId,
      goal: "Z = TRAP AND NONE",
      place: "No bad value means clear · Living Device",
      truth: "Some causes still zero · Living Device",
      blurb: "Law: MTVAL zero — no bad value means clear on Living Device.",
    };
  }

  if (missionId === "sf.elmore") {
    return {
      title: "Elmore RC delay",
      missionId,
      goal: "D = R AND C",
      place: "Delay grows with R and C · Living Device",
      truth: "Distributed still beats lumped · Living Device",
      blurb: "Law: Elmore — delay grows with R and C on Living Device.",
    };
  }
  if (missionId === "sf.miller-c") {
    return {
      title: "Miller capacitance",
      missionId,
      goal: "CM = CGD AND GAIN",
      place: "Gain multiplies Cgd at the input · Living Device",
      truth: "Cgd still dominates input · Living Device",
      blurb: "Law: Miller — gain multiplies Cgd at the input on Living Device.",
    };
  }
  if (missionId === "sf.trip-p") {
    return {
      title: "Inverter trip point",
      missionId,
      goal: "SW = VIN AND MID",
      place: "Switch when Vin hits the midpoint · Living Device",
      truth: "Sizing still moves VM · Living Device",
      blurb: "Law: Trip — switch when Vin hits the midpoint on Living Device.",
    };
  }
  if (missionId === "sf.fo4") {
    return {
      title: "Fanout-of-4 unit delay",
      missionId,
      goal: "OK = DRV AND FO4",
      place: "FO4 is the unit delay · Living Device",
      truth: "Logical effort still uses it · Living Device",
      blurb: "Law: FO4 — fanout-of-4 is the unit delay on Living Device.",
    };
  }
  if (missionId === "sf.nbud") {
    return {
      title: "Noise budget both sides",
      missionId,
      goal: "OK = NMH AND NML",
      place: "Both high and low margins must hold · Living Device",
      truth: "Supply still shrinks both · Living Device",
      blurb: "Law: Noise budget — both high and low margins must hold on Living Device.",
    };
  }
  if (missionId === "sf.vil-n") {
    return {
      title: "VIL with coupled noise",
      missionId,
      goal: "OK = LOW AND NOISE",
      place: "Low plus remaining margin stays legal · Living Device",
      truth: "Ground still bounces · Living Device",
      blurb: "Law: VIL noise — low plus remaining margin stays legal on Living Device.",
    };
  }
  if (missionId === "sf.vih-n") {
    return {
      title: "VIH with coupled noise",
      missionId,
      goal: "OK = HIGH AND NOISE",
      place: "High plus remaining margin stays legal · Living Device",
      truth: "Supply droop still subtracts · Living Device",
      blurb: "Law: VIH noise — high plus remaining margin stays legal on Living Device.",
    };
  }
  if (missionId === "sf.vsat") {
    return {
      title: "Output rail saturation",
      missionId,
      goal: "RAIL = DRIVE AND SAT",
      place: "Drive plus sat reaches the rail · Living Device",
      truth: "Linear region still fails · Living Device",
      blurb: "Law: Rail sat — drive plus sat reaches the rail on Living Device.",
    };
  }

  if (missionId === "sf.axi-b") {
    return {
      title: "AXI B response fire",
      missionId,
      goal: "B = BVALID AND BREADY",
      place: "Write response fires on valid and ready · Living Device",
      truth: "BRESP still encodes status · Living Device",
      blurb: "Law: AXI B — write response fires on valid and ready on Living Device.",
    };
  }
  if (missionId === "sf.axi-r") {
    return {
      title: "AXI R data fire",
      missionId,
      goal: "R = RVALID AND RREADY",
      place: "Read data fires on valid and ready · Living Device",
      truth: "RLAST still marks last beat · Living Device",
      blurb: "Law: AXI R — read data fires on valid and ready on Living Device.",
    };
  }
  if (missionId === "sf.axi-ex") {
    return {
      title: "AXI exclusive monitor OK",
      missionId,
      goal: "OK = EXCL AND MATCH",
      place: "Exclusive plus match yields OK · Living Device",
      truth: "Snoop still clears the monitor · Living Device",
      blurb: "Law: AXI exclusive — exclusive plus match yields OK on Living Device.",
    };
  }
  if (missionId === "sf.tl-c") {
    return {
      title: "TileLink C channel fire",
      missionId,
      goal: "C = CVALID AND CREADY",
      place: "Probe-ack fires on valid and ready · Living Device",
      truth: "Release still pairs with D · Living Device",
      blurb: "Law: TileLink C — probe-ack fires on valid and ready on Living Device.",
    };
  }
  if (missionId === "sf.chi-snp") {
    return {
      title: "CHI snoop with credit",
      missionId,
      goal: "GO = SNP AND CRED",
      place: "Snoop plus credit advances · Living Device",
      truth: "SNPRESP still returns · Living Device",
      blurb: "Law: CHI snoop — snoop plus credit advances on Living Device.",
    };
  }
  if (missionId === "sf.noc-vc") {
    return {
      title: "NoC virtual channel admit",
      missionId,
      goal: "GO = FLIT AND VC",
      place: "Flit plus free VC admits · Living Device",
      truth: "Credits still per-VC · Living Device",
      blurb: "Law: NoC VC — flit plus free VC admits on Living Device.",
    };
  }
  if (missionId === "sf.id-cam") {
    return {
      title: "Response ID CAM hit",
      missionId,
      goal: "HIT = ID AND TAG",
      place: "Response ID must hit outstanding tag · Living Device",
      truth: "Out-of-order still needs it · Living Device",
      blurb: "Law: ID CAM — response ID must hit outstanding tag on Living Device.",
    };
  }
  if (missionId === "sf.wrap-b") {
    return {
      title: "AXI WRAP burst bound",
      missionId,
      goal: "OK = WRAP AND BOUND",
      place: "Wrap plus boundary keeps the burst legal · Living Device",
      truth: "Boundary equals size×len · Living Device",
      blurb: "Law: WRAP — wrap plus boundary keeps the burst legal on Living Device.",
    };
  }

  if (missionId === "sf.rob-f") {
    return {
      title: "ROB full stall",
      missionId,
      goal: "STALL = DISP AND FULL",
      place: "Dispatch stalls when the ROB is full · Living Device",
      truth: "Retirement still frees slots · Living Device",
      blurb: "Law: ROB full — dispatch stalls when the ROB is full on Living Device.",
    };
  }
  if (missionId === "sf.iq-e") {
    return {
      title: "IQ empty idle",
      missionId,
      goal: "IDLE = SCHED AND EMPTY",
      place: "Scheduler idles when the IQ is empty · Living Device",
      truth: "Wake still fills entries · Living Device",
      blurb: "Law: IQ empty — scheduler idles when the IQ is empty on Living Device.",
    };
  }
  if (missionId === "sf.lsq-f") {
    return {
      title: "LSQ full stall",
      missionId,
      goal: "STALL = MEM AND FULL",
      place: "Mem dispatch stalls when the LSQ is full · Living Device",
      truth: "Commit still drains entries · Living Device",
      blurb: "Law: LSQ full — mem dispatch stalls when the LSQ is full on Living Device.",
    };
  }
  if (missionId === "sf.st-fwd") {
    return {
      title: "Store-to-load forward",
      missionId,
      goal: "FWD = LD AND MATCH",
      place: "Load plus address match forwards · Living Device",
      truth: "Age still picks the store · Living Device",
      blurb: "Law: Store forward — load plus address match forwards on Living Device.",
    };
  }
  if (missionId === "sf.ld-kill") {
    return {
      title: "Load order-violation kill",
      missionId,
      goal: "KILL = LD AND VIOL",
      place: "Load plus order violation kills · Living Device",
      truth: "Replay still follows · Living Device",
      blurb: "Law: Load kill — load plus order violation kills on Living Device.",
    };
  }
  if (missionId === "sf.tage-a") {
    return {
      title: "TAGE entry allocate",
      missionId,
      goal: "NEW = MISS AND ALLOC",
      place: "Miss plus alloc creates a tagged entry · Living Device",
      truth: "Useful still protects entries · Living Device",
      blurb: "Law: TAGE alloc — miss plus alloc creates a tagged entry on Living Device.",
    };
  }
  if (missionId === "sf.btb-f") {
    return {
      title: "BTB full eviction",
      missionId,
      goal: "EVICT = BR AND FULL",
      place: "Branch plus full set evicts a way · Living Device",
      truth: "LRU still picks the victim · Living Device",
      blurb: "Law: BTB full — branch plus full set evicts a way on Living Device.",
    };
  }
  if (missionId === "sf.ras-f") {
    return {
      title: "RAS full drop",
      missionId,
      goal: "DROP = CALL AND FULL",
      place: "Call plus full stack drops the push · Living Device",
      truth: "Repair still snapshots · Living Device",
      blurb: "Law: RAS full — call plus full stack drops the push on Living Device.",
    };
  }

  if (missionId === "sf.consen") {
    return {
      title: "Consensus theorem term",
      missionId,
      goal: "Y = XY AND X'Y",
      place: "XY and X'Y agree on Y · Living Device",
      truth: "Hazard covers still need it · Living Device",
      blurb: "Law: Consensus — XY and X'Y agree on Y on Living Device.",
    };
  }
  if (missionId === "sf.shannon") {
    return {
      title: "Shannon expansion cofactor",
      missionId,
      goal: "F = X AND FX",
      place: "Expand F on a variable cofactor · Living Device",
      truth: "BDD still builds on it · Living Device",
      blurb: "Law: Shannon — expand F on a variable cofactor on Living Device.",
    };
  }
  if (missionId === "sf.quine") {
    return {
      title: "Quine prime implicant",
      missionId,
      goal: "PI = M1 AND M2",
      place: "Adjacent ON minterms merge to a prime · Living Device",
      truth: "Essential still covers first · Living Device",
      blurb: "Law: Quine — adjacent ON minterms merge to a prime on Living Device.",
    };
  }
  if (missionId === "sf.absorb") {
    return {
      title: "Absorption law",
      missionId,
      goal: "Y follows A when A∨AB",
      place: "A or AB is just A · Living Device",
      truth: "AB is still redundant · Living Device",
      blurb: "Law: Absorb — A or AB is just A on Living Device.",
    };
  }
  if (missionId === "sf.distrib") {
    return {
      title: "Distributive factor",
      missionId,
      goal: "Y = A AND BC",
      place: "AND factors across OR · Living Device",
      truth: "Factoring still saves gates · Living Device",
      blurb: "Law: Distribute — AND factors across OR on Living Device.",
    };
  }
  if (missionId === "sf.dmorg") {
    return {
      title: "DeMorgan NAND form",
      missionId,
      goal: "Y = NA AND NB",
      place: "OR under bar becomes AND of bars · Living Device",
      truth: "Bubble still pushes · Living Device",
      blurb: "Law: DeMorgan — OR under bar becomes AND of bars on Living Device.",
    };
  }
  if (missionId === "sf.dual") {
    return {
      title: "Boolean dual swap",
      missionId,
      goal: "OR = AND AND SWAP",
      place: "Swap AND/OR and constants · Living Device",
      truth: "DeMorgan still pairs · Living Device",
      blurb: "Law: Dual — swap AND/OR and constants on Living Device.",
    };
  }
  if (missionId === "sf.unate") {
    return {
      title: "Unate monotone function",
      missionId,
      goal: "U = F AND MONO",
      place: "Monotone in the variable · Living Device",
      truth: "Binate still blocks Espresso · Living Device",
      blurb: "Law: Unate — monotone in the variable on Living Device.",
    };
  }

  if (missionId === "sf.casex") {
    return {
      title: "Casex X wildcard match",
      missionId,
      goal: "HIT = PAT AND X",
      place: "X-bits wild-match the pattern · Living Device",
      truth: "casez still differs on Z · Living Device",
      blurb: "Law: Casex — X-bits wild-match the pattern on Living Device.",
    };
  }
  if (missionId === "sf.uif") {
    return {
      title: "Unique if conflict",
      missionId,
      goal: "BAD = A AND B",
      place: "Two true branches conflict · Living Device",
      truth: "Priority still differs · Living Device",
      blurb: "Law: Unique if — two true branches conflict on Living Device.",
    };
  }
  if (missionId === "sf.pif") {
    return {
      title: "Priority if first hit",
      missionId,
      goal: "HIT = FIRST AND EN",
      place: "First true branch wins · Living Device",
      truth: "Later still masks · Living Device",
      blurb: "Law: Priority if — first true branch wins on Living Device.",
    };
  }
  if (missionId === "sf.infl") {
    return {
      title: "Inferred latch from if",
      missionId,
      goal: "LAT = IF AND MISS",
      place: "Incomplete if holds the prior value · Living Device",
      truth: "else still closes · Living Device",
      blurb: "Law: Inferred latch — incomplete if holds the prior value on Living Device.",
    };
  }
  if (missionId === "sf.block") {
    return {
      title: "Blocking assign now",
      missionId,
      goal: "NOW = SEQ AND SAME",
      place: "= updates immediately in the block · Living Device",
      truth: "NBA still defers · Living Device",
      blurb: "Law: Blocking — = updates immediately in the block on Living Device.",
    };
  }
  if (missionId === "sf.nba") {
    return {
      title: "Nonblocking assign later",
      missionId,
      goal: "Q = CLK AND D",
      place: "<= updates after the active region · Living Device",
      truth: "Flop still prefers <= · Living Device",
      blurb: "Law: NBA — <= updates after the active region on Living Device.",
    };
  }
  if (missionId === "sf.alwc") {
    return {
      title: "always_comb complete",
      missionId,
      goal: "OK = SENS AND FULL",
      place: "Full combo with auto sensitivity · Living Device",
      truth: "Latch still flags gaps · Living Device",
      blurb: "Law: always_comb — full combo with auto sensitivity on Living Device.",
    };
  }
  if (missionId === "sf.genv") {
    return {
      title: "genvar generate loop",
      missionId,
      goal: "OK = GEN AND N",
      place: "Generate loop elaborates N copies · Living Device",
      truth: "genvar is not runtime · Living Device",
      blurb: "Law: genvar — generate loop elaborates N copies on Living Device.",
    };
  }

  if (missionId === "sf.axi-w") {
    return {
      title: "AXI W data fire",
      missionId,
      goal: "W = WVALID AND WREADY",
      place: "Write data fires on valid and ready · Living Device",
      truth: "WLAST still ends the burst · Living Device",
      blurb: "Law: AXI W — write data fires on valid and ready on Living Device.",
    };
  }
  if (missionId === "sf.axi-aw") {
    return {
      title: "AXI AW address fire",
      missionId,
      goal: "AW = AWVALID AND AWREADY",
      place: "Write address fires on valid and ready · Living Device",
      truth: "AWLEN still counts beats · Living Device",
      blurb: "Law: AXI AW — write address fires on valid and ready on Living Device.",
    };
  }
  if (missionId === "sf.tl-b") {
    return {
      title: "TileLink B channel fire",
      missionId,
      goal: "B = BVALID AND BREADY",
      place: "Probe fires on valid and ready · Living Device",
      truth: "C still acks the probe · Living Device",
      blurb: "Law: TileLink B — probe fires on valid and ready on Living Device.",
    };
  }
  if (missionId === "sf.tl-e") {
    return {
      title: "TileLink E grant-ack fire",
      missionId,
      goal: "E = EVALID AND EREADY",
      place: "Grant-ack fires on valid and ready · Living Device",
      truth: "Sink still matches Grant · Living Device",
      blurb: "Law: TileLink E — grant-ack fires on valid and ready on Living Device.",
    };
  }
  if (missionId === "sf.chi-dat") {
    return {
      title: "CHI DAT with credit",
      missionId,
      goal: "GO = DAT AND CRED",
      place: "Data plus credit advances · Living Device",
      truth: "CompData still ends · Living Device",
      blurb: "Law: CHI DAT — data plus credit advances on Living Device.",
    };
  }
  if (missionId === "sf.chi-rsp") {
    return {
      title: "CHI RSP with credit",
      missionId,
      goal: "GO = RSP AND CRED",
      place: "Response plus credit advances · Living Device",
      truth: "Comp still finalizes · Living Device",
      blurb: "Law: CHI RSP — response plus credit advances on Living Device.",
    };
  }
  if (missionId === "sf.wlast") {
    return {
      title: "AXI WLAST ends burst",
      missionId,
      goal: "DONE = W AND LAST",
      place: "Last write beat ends the burst · Living Device",
      truth: "B still waits for last · Living Device",
      blurb: "Law: WLAST — last write beat ends the burst on Living Device.",
    };
  }
  if (missionId === "sf.rlast") {
    return {
      title: "AXI RLAST ends burst",
      missionId,
      goal: "DONE = R AND LAST",
      place: "Last read beat ends the burst · Living Device",
      truth: "RID still matches AR · Living Device",
      blurb: "Law: RLAST — last read beat ends the burst on Living Device.",
    };
  }

  if (missionId === "sf.medeleg") {
    return {
      title: "MEDELEG to S-mode",
      missionId,
      goal: "S = EXC AND DELEG",
      place: "Delegated exceptions enter S-mode · Living Device",
      truth: "M still keeps undelegated · Living Device",
      blurb: "Law: MEDELEG — delegated exceptions enter S-mode on Living Device.",
    };
  }
  if (missionId === "sf.mideleg") {
    return {
      title: "MIDELEG to S-mode",
      missionId,
      goal: "S = IRQ AND DELEG",
      place: "Delegated interrupts enter S-mode · Living Device",
      truth: "MIE still gates globally · Living Device",
      blurb: "Law: MIDELEG — delegated interrupts enter S-mode on Living Device.",
    };
  }
  if (missionId === "sf.stvec") {
    return {
      title: "STVEC S-mode vector",
      missionId,
      goal: "PC = BASE AND S",
      place: "S-mode traps jump to stvec base · Living Device",
      truth: "SEPC still saves return · Living Device",
      blurb: "Law: STVEC — S-mode traps jump to stvec base on Living Device.",
    };
  }
  if (missionId === "sf.sepc") {
    return {
      title: "SEPC save return PC",
      missionId,
      goal: "SAVE = TRAP AND PC",
      place: "S-mode trap saves the return PC · Living Device",
      truth: "SRET still restores · Living Device",
      blurb: "Law: SEPC — S-mode trap saves the return PC on Living Device.",
    };
  }
  if (missionId === "sf.scause") {
    return {
      title: "SCAUSE write cause",
      missionId,
      goal: "W = TRAP AND CODE",
      place: "S-mode trap writes the cause code · Living Device",
      truth: "Handler still branches on it · Living Device",
      blurb: "Law: SCAUSE — S-mode trap writes the cause code on Living Device.",
    };
  }
  if (missionId === "sf.sie") {
    return {
      title: "SIE interrupt enable",
      missionId,
      goal: "TAKE = PEND AND SIE",
      place: "S-mode interrupts need pending and enable · Living Device",
      truth: "SPIE still saves prior · Living Device",
      blurb: "Law: SIE — S-mode interrupts need pending and enable on Living Device.",
    };
  }
  if (missionId === "sf.stval") {
    return {
      title: "STVAL badaddr capture",
      missionId,
      goal: "V = TRAP AND BAD",
      place: "S-mode trap captures badaddr · Living Device",
      truth: "mtval still duals in M · Living Device",
      blurb: "Law: STVAL — S-mode trap captures badaddr on Living Device.",
    };
  }

  if (missionId === "sf.mesi-f") {
    return {
      title: "MESI forwarder hit",
      missionId,
      goal: "F = FWD AND HIT",
      place: "Forwarder hit supplies the shared line · Living Device",
      truth: "Owned still prefers dirty share · Living Device",
      blurb: "Law: MESI-F — forwarder hit supplies the shared line on Living Device.",
    };
  }
  if (missionId === "sf.dir-inv") {
    return {
      title: "Directory invalidate sharers",
      missionId,
      goal: "ACK = DIR AND INV",
      place: "Directory invalidates sharers on request · Living Device",
      truth: "Ack still gathers · Living Device",
      blurb: "Law: Dir inv — directory invalidates sharers on request on Living Device.",
    };
  }
  if (missionId === "sf.way-p") {
    return {
      title: "Way predictor hit",
      missionId,
      goal: "OK = PRED AND HIT",
      place: "Predicted way must hit · Living Device",
      truth: "Mispred still rescans · Living Device",
      blurb: "Law: Way pred — predicted way must hit on Living Device.",
    };
  }
  if (missionId === "sf.nru") {
    return {
      title: "NRU victim pick",
      missionId,
      goal: "EVICT = REF AND VICT",
      place: "Not-recently-used victim is chosen · Living Device",
      truth: "Clock-hand still scans · Living Device",
      blurb: "Law: NRU — not-recently-used victim is chosen on Living Device.",
    };
  }
  if (missionId === "sf.rrpv") {
    return {
      title: "RRPV max victim",
      missionId,
      goal: "EVICT = MAX AND MISS",
      place: "Max re-reference interval is the victim · Living Device",
      truth: "Hit still promotes · Living Device",
      blurb: "Law: RRPV — max re-reference interval is the victim on Living Device.",
    };
  }
  if (missionId === "sf.incl2") {
    return {
      title: "Inclusive L2 holds L1",
      missionId,
      goal: "OK = L1 AND L2",
      place: "L1 lines stay in inclusive L2 · Living Device",
      truth: "Back-inv still filters · Living Device",
      blurb: "Law: Incl L2 — L1 lines stay in inclusive L2 on Living Device.",
    };
  }
  if (missionId === "sf.mshr-m") {
    return {
      title: "MSHR miss merge",
      missionId,
      goal: "MERGE = MISS AND SAME",
      place: "Same-line misses share one MSHR · Living Device",
      truth: "Full still stalls new lines · Living Device",
      blurb: "Law: MSHR merge — same-line misses share one MSHR on Living Device.",
    };
  }

  if (missionId === "sf.tlb-sd") {
    return {
      title: "TLB shootdown match drop",
      missionId,
      goal: "DROP = SHOOT AND MATCH",
      place: "Matching entries drop on shootdown · Living Device",
      truth: "Global G still spares · Living Device",
      blurb: "Law: TLB shoot — matching entries drop on shootdown on Living Device.",
    };
  }

  if (missionId === "sf.rob-ret") {
    return {
      title: "ROB retire commit",
      missionId,
      goal: "RET = HEAD AND DONE",
      place: "Oldest completed uop commits · Living Device",
      truth: "Exception still blocks retire · Living Device",
      blurb: "Law: ROB retire — oldest completed uop commits on Living Device.",
    };
  }
  if (missionId === "sf.iq-w") {
    return {
      title: "IQ source wake ready",
      missionId,
      goal: "RDY = SRC AND WAKE",
      place: "Matching wake marks the source ready · Living Device",
      truth: "Ready still gates issue · Living Device",
      blurb: "Law: IQ wake — matching wake marks the source ready on Living Device.",
    };
  }
  if (missionId === "sf.ldq-ord") {
    return {
      title: "Load queue order check",
      missionId,
      goal: "OK = LD AND OLDER",
      place: "Loads respect older stores · Living Device",
      truth: "Unknown store still stalls · Living Device",
      blurb: "Law: LDQ order — loads respect older stores on Living Device.",
    };
  }
  if (missionId === "sf.st-age") {
    return {
      title: "Oldest matching store",
      missionId,
      goal: "PICK = MATCH AND OLD",
      place: "Oldest matching store is selected · Living Device",
      truth: "Younger still loses · Living Device",
      blurb: "Law: Store age — oldest matching store is selected on Living Device.",
    };
  }
  if (missionId === "sf.wake-b") {
    return {
      title: "Complete wake broadcast",
      missionId,
      goal: "WAKE = TAG AND COMP",
      place: "Completing tags broadcast wake · Living Device",
      truth: "Width still limits the bus · Living Device",
      blurb: "Law: Wake bus — completing tags broadcast wake on Living Device.",
    };
  }
  if (missionId === "sf.sel-age") {
    return {
      title: "Oldest-ready issue select",
      missionId,
      goal: "ISS = RDY AND OLD",
      place: "Oldest ready uop issues · Living Device",
      truth: "Port still binds the pick · Living Device",
      blurb: "Law: Age select — oldest ready uop issues on Living Device.",
    };
  }
  if (missionId === "sf.br-free") {
    return {
      title: "Mispredict freelist restore",
      missionId,
      goal: "FREE = MISP AND SNAP",
      place: "Mispredict restores the freelist snapshot · Living Device",
      truth: "RAT still recovers · Living Device",
      blurb: "Law: Br free — mispredict restores the freelist snapshot on Living Device.",
    };
  }
  if (missionId === "sf.alu-p1") {
    return {
      title: "Second ALU port issue",
      missionId,
      goal: "ISS = RDY AND P1",
      place: "Ready uops issue on the second ALU port · Living Device",
      truth: "Port0 still steals first · Living Device",
      blurb: "Law: ALU p1 — ready uops issue on the second ALU port on Living Device.",
    };
  }

  if (missionId === "sf.eye-m") {
    return {
      title: "Eye diagram mask pass",
      missionId,
      goal: "OK = OPEN AND MASK",
      place: "Open eye must clear the mask · Living Device",
      truth: "Jitter still closes the eye · Living Device",
      blurb: "Law: Eye mask — open eye must clear the mask on Living Device.",
    };
  }
  if (missionId === "sf.isi") {
    return {
      title: "Inter-symbol interference",
      missionId,
      goal: "ISI = PREV AND CUR",
      place: "Prior symbols spill into the current bit · Living Device",
      truth: "DFE still cancels tails · Living Device",
      blurb: "Law: ISI — prior symbols spill into the current bit on Living Device.",
    };
  }
  if (missionId === "sf.ring") {
    return {
      title: "LC edge ringing",
      missionId,
      goal: "RING = EDGE AND LC",
      place: "Edges excite LC parasitics · Living Device",
      truth: "Damping still kills the ring · Living Device",
      blurb: "Law: Ringing — edges excite LC parasitics on Living Device.",
    };
  }
  if (missionId === "sf.over") {
    return {
      title: "Edge overshoot rail",
      missionId,
      goal: "OS = FAST AND Z",
      place: "Fast edges on mismatched Z spike the rail · Living Device",
      truth: "Termination still matches Z · Living Device",
      blurb: "Law: Overshoot — fast edges on mismatched Z spike the rail on Living Device.",
    };
  }
  if (missionId === "sf.ber") {
    return {
      title: "Bit-error rate budget",
      missionId,
      goal: "OK = SNR AND EYE",
      place: "SNR and eye must both clear the budget · Living Device",
      truth: "FEC still relaxes the floor · Living Device",
      blurb: "Law: BER — SNR and eye must both clear the budget on Living Device.",
    };
  }
  if (missionId === "sf.pjit") {
    return {
      title: "Pattern-dependent jitter",
      missionId,
      goal: "PJ = DATA AND EDGE",
      place: "Data patterns shift edge timing · Living Device",
      truth: "RJ still looks random · Living Device",
      blurb: "Law: PJIT — data patterns shift edge timing on Living Device.",
    };
  }
  if (missionId === "sf.xtalk") {
    return {
      title: "Aggressor crosstalk couple",
      missionId,
      goal: "XT = AGG AND COUP",
      place: "Aggressor plus coupling disturbs the victim · Living Device",
      truth: "Spacing still cuts couple · Living Device",
      blurb: "Law: Xtalk — aggressor plus coupling disturbs the victim on Living Device.",
    };
  }
  if (missionId === "sf.sso") {
    return {
      title: "Simultaneous switching bounce",
      missionId,
      goal: "BOUNCE = N AND L",
      place: "Many drivers plus inductance bounce the rail · Living Device",
      truth: "Decap still holds the rail · Living Device",
      blurb: "Law: SSO — many drivers plus inductance bounce the rail on Living Device.",
    };
  }

  if (missionId === "sf.axi-ar") {
    return {
      title: "AXI AR address fire",
      missionId,
      goal: "AR = ARVALID AND ARREADY",
      place: "Read address fires on valid and ready · Living Device",
      truth: "ARLEN still counts beats · Living Device",
      blurb: "Law: AXI AR — read address fires on valid and ready on Living Device.",
    };
  }
  if (missionId === "sf.arlen") {
    return {
      title: "AXI ARLEN latch",
      missionId,
      goal: "HOLD = AR AND LEN",
      place: "Read burst length latches with AR · Living Device",
      truth: "RLAST still ends the burst · Living Device",
      blurb: "Law: ARLEN — read burst length latches with AR on Living Device.",
    };
  }
  if (missionId === "sf.awid") {
    return {
      title: "AXI AWID tag",
      missionId,
      goal: "TAG = AW AND ID",
      place: "Write ID tags the outstanding write · Living Device",
      truth: "BID still mirrors the tag · Living Device",
      blurb: "Law: AWID — write ID tags the outstanding write on Living Device.",
    };
  }
  if (missionId === "sf.arid") {
    return {
      title: "AXI ARID tag",
      missionId,
      goal: "TAG = AR AND ID",
      place: "Read ID tags the outstanding read · Living Device",
      truth: "RID still returns the tag · Living Device",
      blurb: "Law: ARID — read ID tags the outstanding read on Living Device.",
    };
  }
  if (missionId === "sf.axbrst") {
    return {
      title: "AxBURST type accept",
      missionId,
      goal: "OK = AX AND TYPE",
      place: "Legal burst type is accepted with AX · Living Device",
      truth: "FIXED/INCR/WRAP still differ · Living Device",
      blurb: "Law: AxBURST — legal burst type is accepted with AX on Living Device.",
    };
  }
  if (missionId === "sf.fixed-b") {
    return {
      title: "AXI FIXED burst same addr",
      missionId,
      goal: "SAME = FIXED AND BEAT",
      place: "Address stays put across beats · Living Device",
      truth: "Peripherals still use FIXED · Living Device",
      blurb: "Law: FIXED — address stays put across beats on Living Device.",
    };
  }
  if (missionId === "sf.axlock") {
    return {
      title: "AxLOCK exclusive attr",
      missionId,
      goal: "EX = AX AND LOCK",
      place: "Exclusive attribute arms with AX · Living Device",
      truth: "Monitor still tracks the pair · Living Device",
      blurb: "Law: AxLOCK — exclusive attribute arms with AX on Living Device.",
    };
  }
  if (missionId === "sf.qos-n") {
    return {
      title: "QoS high wins narrow",
      missionId,
      goal: "GO = HI AND WIN",
      place: "High QoS wins the contended port · Living Device",
      truth: "Starvation still needs aging · Living Device",
      blurb: "Law: QoS narrow — high QoS wins the contended port on Living Device.",
    };
  }

  if (missionId === "sf.spie") {
    return {
      title: "SPIE save prior SIE",
      missionId,
      goal: "SAVE = TRAP AND SIE",
      place: "Trap saves prior SIE · Living Device",
      truth: "SRET still restores SIE · Living Device",
      blurb: "Law: SPIE — trap saves prior SIE on Living Device.",
    };
  }
  if (missionId === "sf.mpie") {
    return {
      title: "MPIE save prior MIE",
      missionId,
      goal: "SAVE = TRAP AND MIE",
      place: "Trap saves prior MIE · Living Device",
      truth: "MRET still restores MIE · Living Device",
      blurb: "Law: MPIE — trap saves prior MIE on Living Device.",
    };
  }
  if (missionId === "sf.spp") {
    return {
      title: "SPP prior privilege",
      missionId,
      goal: "SPP = TRAP AND PREV",
      place: "Trap saves prior privilege · Living Device",
      truth: "SRET still returns to it · Living Device",
      blurb: "Law: SPP — trap saves prior privilege on Living Device.",
    };
  }
  if (missionId === "sf.mpp") {
    return {
      title: "MPP prior mode for MRET",
      missionId,
      goal: "MPP = TRAP AND PREV",
      place: "Trap saves prior mode for MRET · Living Device",
      truth: "MPRV still reads MPP · Living Device",
      blurb: "Law: MPP — trap saves prior mode for MRET on Living Device.",
    };
  }
  if (missionId === "sf.mprv") {
    return {
      title: "MPRV load uses MPP",
      missionId,
      goal: "MPP = MPRV AND LOAD",
      place: "Loads use MPP privilege when set · Living Device",
      truth: "Fetch still ignores MPRV · Living Device",
      blurb: "Law: MPRV — loads use MPP privilege when set on Living Device.",
    };
  }
  if (missionId === "sf.sum") {
    return {
      title: "SUM supervisor user memory",
      missionId,
      goal: "OK = SUM AND U",
      place: "S may touch user pages when set · Living Device",
      truth: "PTE.U still marks user · Living Device",
      blurb: "Law: SUM — S may touch user pages when set on Living Device.",
    };
  }
  if (missionId === "sf.tvm") {
    return {
      title: "TVM traps SATP access",
      missionId,
      goal: "TRAP = TVM AND SATP",
      place: "S-mode SATP access traps when set · Living Device",
      truth: "SFENCE still traps too · Living Device",
      blurb: "Law: TVM — S-mode SATP access traps when set on Living Device.",
    };
  }
  if (missionId === "sf.tsr") {
    return {
      title: "TSR traps SRET",
      missionId,
      goal: "TRAP = TSR AND SRET",
      place: "SRET traps when TSR is set · Living Device",
      truth: "Hypervisor still intercepts · Living Device",
      blurb: "Law: TSR — SRET traps when TSR is set on Living Device.",
    };
  }

  if (missionId === "sf.unreach") {
    return {
      title: "Unreachable state encoding",
      missionId,
      goal: "BAD = ENC AND NREACH",
      place: "Encoded but never entered is bad · Living Device",
      truth: "Coverage still misses it · Living Device",
      blurb: "Law: Unreach — encoded but never entered is bad on Living Device.",
    };
  }
  if (missionId === "sf.dead-st") {
    return {
      title: "Dead state no exit",
      missionId,
      goal: "DEAD = IN AND STUCK",
      place: "Stuck with input and no exit · Living Device",
      truth: "Reset still escapes · Living Device",
      blurb: "Law: Dead state — stuck with input and no exit on Living Device.",
    };
  }
  if (missionId === "sf.lock-in") {
    return {
      title: "Fault lock-in hold",
      missionId,
      goal: "LOCK = ERR AND HOLD",
      place: "Fault holds until reset · Living Device",
      truth: "Clear still needs reset · Living Device",
      blurb: "Law: Lock-in — fault holds until reset on Living Device.",
    };
  }
  if (missionId === "sf.cov-arc") {
    return {
      title: "Transition arc coverage",
      missionId,
      goal: "HIT = FROM AND TO",
      place: "FROM and TO together cover the edge · Living Device",
      truth: "State coverage still misses arcs · Living Device",
      blurb: "Law: Cov arc — FROM and TO together cover the edge on Living Device.",
    };
  }
  if (missionId === "sf.oh-dec") {
    return {
      title: "Binary to one-hot decode",
      missionId,
      goal: "OH = BIN AND EN",
      place: "Enabled binary becomes one-hot · Living Device",
      truth: "Multi-hot still illegal · Living Device",
      blurb: "Law: Onehot decode — enabled binary becomes one-hot on Living Device.",
    };
  }
  if (missionId === "sf.def-x") {
    return {
      title: "Default unknown to safe",
      missionId,
      goal: "GO = UNK AND SAFE",
      place: "Unknown maps to safe when armed · Living Device",
      truth: "full_case still lies · Living Device",
      blurb: "Law: Default X — unknown maps to safe when armed on Living Device.",
    };
  }
  if (missionId === "sf.min-h") {
    return {
      title: "Min Hamming adjacent codes",
      missionId,
      goal: "D1 = A AND B",
      place: "Adjacent codes differ by one · Living Device",
      truth: "Multi-bit still glitches · Living Device",
      blurb: "Law: Min Hamming — adjacent codes differ by one on Living Device.",
    };
  }
  if (missionId === "sf.sync-rel") {
    return {
      title: "Async reset sync release",
      missionId,
      goal: "SYNC = ASYNC AND CLK",
      place: "Reset releases on the clock · Living Device",
      truth: "Assert still stays async · Living Device",
      blurb: "Law: Sync release — reset releases on the clock on Living Device.",
    };
  }

  if (missionId === "sf.vipt-a") {
    return {
      title: "VIPT synonym alias",
      missionId,
      goal: "ALIAS = VTAG AND PTAG",
      place: "Same index, different page collides · Living Device",
      truth: "Physical tag still checks · Living Device",
      blurb: "Law: VIPT alias — same index, different page collides on Living Device.",
    };
  }
  if (missionId === "sf.tlb-m") {
    return {
      title: "TLB miss starts walk",
      missionId,
      goal: "WALK = LOOKUP AND MISS",
      place: "Lookup miss starts the walk · Living Device",
      truth: "Hit still skips the walk · Living Device",
      blurb: "Law: TLB miss — lookup miss starts the walk on Living Device.",
    };
  }
  if (missionId === "sf.pg-flt") {
    return {
      title: "Page fault on bad PTE",
      missionId,
      goal: "FAULT = WALK AND BAD",
      place: "Walk hits a bad PTE · Living Device",
      truth: "Handler still runs · Living Device",
      blurb: "Law: Page fault — walk hits a bad PTE on Living Device.",
    };
  }
  if (missionId === "sf.fshare") {
    return {
      title: "False sharing bounce",
      missionId,
      goal: "BOUNCE = LINE AND CORE",
      place: "Same line, different words bounce · Living Device",
      truth: "Padding still helps · Living Device",
      blurb: "Law: False share — same line, different words bounce on Living Device.",
    };
  }
  if (missionId === "sf.fillb") {
    return {
      title: "Fill buffer allocate",
      missionId,
      goal: "FILL = MISS AND SLOT",
      place: "Miss plus free slot allocates · Living Device",
      truth: "Full still stalls · Living Device",
      blurb: "Law: Fill buffer — miss plus free slot allocates on Living Device.",
    };
  }
  if (missionId === "sf.walloc") {
    return {
      title: "Write-allocate on miss",
      missionId,
      goal: "ALLOC = STORE AND MISS",
      place: "Store miss allocates the line · Living Device",
      truth: "Write-no-allocate still skips · Living Device",
      blurb: "Law: Write-allocate — store miss allocates the line on Living Device.",
    };
  }
  if (missionId === "sf.pte-g") {
    return {
      title: "PTE global survives flush",
      missionId,
      goal: "KEEP = GLOBAL AND SFENCE",
      place: "Global mappings survive ASID flush · Living Device",
      truth: "Full fence still drops · Living Device",
      blurb: "Law: PTE G — global mappings survive ASID flush on Living Device.",
    };
  }
  if (missionId === "sf.excl-c") {
    return {
      title: "Exclusive L1/L2 line",
      missionId,
      goal: "EXCL = L1 AND L2",
      place: "Detect when both levels claim the line · Living Device",
      truth: "Inclusive still duplicates · Living Device",
      blurb: "Law: Exclusive — detect when both levels claim the line on Living Device.",
    };
  }

  if (missionId === "sf.bht-t") {
    return {
      title: "BHT taken predict",
      missionId,
      goal: "PRED = IDX AND TAKEN",
      place: "Indexed taken entry predicts taken · Living Device",
      truth: "2-bit still saturates · Living Device",
      blurb: "Law: BHT — indexed taken entry predicts taken on Living Device.",
    };
  }
  if (missionId === "sf.misp-r") {
    return {
      title: "Mispredict resolve flush",
      missionId,
      goal: "FLUSH = RESOLVE AND WRONG",
      place: "Wrong resolution flushes younger · Living Device",
      truth: "Freelist still restores · Living Device",
      blurb: "Law: Mispred resolve — wrong resolution flushes younger on Living Device.",
    };
  }
  if (missionId === "sf.stlf") {
    return {
      title: "Store-to-load forward",
      missionId,
      goal: "FWD = ADDR AND OLDER",
      place: "Matching older store forwards · Living Device",
      truth: "Age still orders · Living Device",
      blurb: "Law: STLF — matching older store forwards on Living Device.",
    };
  }
  if (missionId === "sf.pfwd") {
    return {
      title: "Partial forward stall",
      missionId,
      goal: "STALL = OVERLAP AND PARTIAL",
      place: "Incomplete overlap stalls the load · Living Device",
      truth: "Full forward still wins · Living Device",
      blurb: "Law: Partial fwd — incomplete overlap stalls the load on Living Device.",
    };
  }
  if (missionId === "sf.memdep") {
    return {
      title: "Memory dependence hold",
      missionId,
      goal: "DEP = LOAD AND STORE",
      place: "Load waits on possible older store · Living Device",
      truth: "Violation still flushes · Living Device",
      blurb: "Law: Mem dep — load waits on possible older store on Living Device.",
    };
  }
  if (missionId === "sf.ldq-f") {
    return {
      title: "LDQ full alloc stall",
      missionId,
      goal: "STALL = ALLOC AND FULL",
      place: "Allocate against full queue stalls · Living Device",
      truth: "Retire still frees · Living Device",
      blurb: "Law: LDQ full — allocate against full queue stalls on Living Device.",
    };
  }
  if (missionId === "sf.preg") {
    return {
      title: "Physical dest allocate",
      missionId,
      goal: "PDEST = RENAME AND FREE",
      place: "Rename plus free reg allocates PDEST · Living Device",
      truth: "Map table still updates · Living Device",
      blurb: "Law: Phys reg — rename plus free reg allocates PDEST on Living Device.",
    };
  }
  if (missionId === "sf.fl-rec") {
    return {
      title: "Freelist recycle old",
      missionId,
      goal: "FREE = RETIRE AND OLD",
      place: "Retire frees the old physical · Living Device",
      truth: "Mispredict still restores · Living Device",
      blurb: "Law: Freelist — retire frees the old physical on Living Device.",
    };
  }

  if (missionId === "sf.ex-ok") {
    return {
      title: "Exclusive store success",
      missionId,
      goal: "OK = EXCL AND MATCH",
      place: "Matching reservation succeeds · Living Device",
      truth: "Lost still fails · Living Device",
      blurb: "Law: Exclusive OK — matching reservation succeeds on Living Device.",
    };
  }
  if (missionId === "sf.ex-fail") {
    return {
      title: "Exclusive reservation lost",
      missionId,
      goal: "FAIL = EXCL AND LOST",
      place: "Lost reservation fails the store · Living Device",
      truth: "Snoop still clears · Living Device",
      blurb: "Law: Exclusive fail — lost reservation fails the store on Living Device.",
    };
  }
  if (missionId === "sf.axuser") {
    return {
      title: "AxUSER sideband pass",
      missionId,
      goal: "PASS = USER AND VALID",
      place: "Sideband rides a valid beat · Living Device",
      truth: "Slaves still may ignore · Living Device",
      blurb: "Law: AxUSER — sideband rides a valid beat on Living Device.",
    };
  }
  if (missionId === "sf.beat-g") {
    return {
      title: "Burst beat gap bubble",
      missionId,
      goal: "BUBBLE = GAP AND BURST",
      place: "Idle beat inside an open burst · Living Device",
      truth: "Backpressure still inserts · Living Device",
      blurb: "Law: Beat gap — idle beat inside an open burst on Living Device.",
    };
  }
  if (missionId === "sf.atop") {
    return {
      title: "AXI ATOP atomic write",
      missionId,
      goal: "ATOMIC = ATOP AND AW",
      place: "Atomic op rides the AW beat · Living Device",
      truth: "Exclusive still differs · Living Device",
      blurb: "Law: ATOP — atomic op rides the AW beat on Living Device.",
    };
  }
  if (missionId === "sf.rr-g") {
    return {
      title: "Round-robin fair grant",
      missionId,
      goal: "GRANT = REQ AND TURN",
      place: "Request on turn gets the grant · Living Device",
      truth: "Starvation still avoids · Living Device",
      blurb: "Law: Round-robin — request on turn gets the grant on Living Device.",
    };
  }
  if (missionId === "sf.wrr") {
    return {
      title: "Weighted round-robin grant",
      missionId,
      goal: "GRANT = REQ AND WEIGHT",
      place: "Request with weight wins the slot · Living Device",
      truth: "Quantum still refills · Living Device",
      blurb: "Law: Weighted RR — request with weight wins the slot on Living Device.",
    };
  }
  if (missionId === "sf.pri-age") {
    return {
      title: "Aged priority wins",
      missionId,
      goal: "WIN = PRI AND AGE",
      place: "Aged priority wins arbitration · Living Device",
      truth: "Static priority still stucks · Living Device",
      blurb: "Law: Priority age — aged priority wins arbitration on Living Device.",
    };
  }

  if (missionId === "sf.mcause") {
    return {
      title: "MCAUSE latch on trap",
      missionId,
      goal: "CAUSE = TRAP AND CODE",
      place: "Trap latches the cause code · Living Device",
      truth: "Software still reads · Living Device",
      blurb: "Law: MCAUSE — trap latches the cause code on Living Device.",
    };
  }
  if (missionId === "sf.mcause-i") {
    return {
      title: "MCAUSE interrupt bit",
      missionId,
      goal: "INT = IRQ AND TRAP",
      place: "IRQ trap sets the interrupt bit · Living Device",
      truth: "Exception still clears · Living Device",
      blurb: "Law: MCAUSE INT — IRQ trap sets the interrupt bit on Living Device.",
    };
  }
  if (missionId === "sf.mscratch") {
    return {
      title: "MSCRATCH handler temp",
      missionId,
      goal: "HOLD = SWAP AND VAL",
      place: "Swap holds the handler temporary · Living Device",
      truth: "Trap entry still swaps · Living Device",
      blurb: "Law: MSCRATCH — swap holds the handler temporary on Living Device.",
    };
  }
  if (missionId === "sf.sscratch") {
    return {
      title: "SSCRATCH S-mode temp",
      missionId,
      goal: "HOLD = SWAP AND VAL",
      place: "S-mode swap holds the temporary · Living Device",
      truth: "Mscratch still separates · Living Device",
      blurb: "Law: SSCRATCH — S-mode swap holds the temporary on Living Device.",
    };
  }
  if (missionId === "sf.mip-p") {
    return {
      title: "MIP pending take",
      missionId,
      goal: "TAKE = PEND AND EN",
      place: "Pending and enabled IRQ is taken · Living Device",
      truth: "MIE still gates globally · Living Device",
      blurb: "Law: MIP — pending and enabled IRQ is taken on Living Device.",
    };
  }
  if (missionId === "sf.pmp-l") {
    return {
      title: "PMP lock blocks write",
      missionId,
      goal: "BLOCK = LOCK AND WRITE",
      place: "Locked entry blocks writes · Living Device",
      truth: "Reset still clears · Living Device",
      blurb: "Law: PMP L — locked entry blocks writes on Living Device.",
    };
  }
  if (missionId === "sf.pmp-a") {
    return {
      title: "PMP address mode match",
      missionId,
      goal: "MATCH = MODE AND HIT",
      place: "Active mode plus hit matches · Living Device",
      truth: "OFF still disables · Living Device",
      blurb: "Law: PMP A — active mode plus hit matches on Living Device.",
    };
  }
  if (missionId === "sf.vect-t") {
    return {
      title: "Vectored trap offset",
      missionId,
      goal: "OFFSET = VECT AND IRQ",
      place: "IRQ in vectored mode adds offset · Living Device",
      truth: "Direct still shares base · Living Device",
      blurb: "Law: Vectored — IRQ in vectored mode adds offset on Living Device.",
    };
  }

  if (missionId === "sf.tok-b") {
    return {
      title: "Token bucket admit",
      missionId,
      goal: "GO = TOKEN AND REQ",
      place: "Token plus request admits · Living Device",
      truth: "Empty still stalls · Living Device",
      blurb: "Law: Token bucket — token plus request admits on Living Device.",
    };
  }
  if (missionId === "sf.bw-cap") {
    return {
      title: "Bandwidth over budget",
      missionId,
      goal: "LIMIT = RATE AND OVER",
      place: "Over-budget rate is limited · Living Device",
      truth: "Token still pairs · Living Device",
      blurb: "Law: BW cap — over-budget rate is limited on Living Device.",
    };
  }
  if (missionId === "sf.id-haz") {
    return {
      title: "Same-ID order hazard",
      missionId,
      goal: "HAZ = SAME AND OUT",
      place: "Same ID out-of-order is a hazard · Living Device",
      truth: "Cross-ID still allowed · Living Device",
      blurb: "Law: ID hazard — same ID out-of-order is a hazard on Living Device.",
    };
  }
  if (missionId === "sf.reord") {
    return {
      title: "Reorder buffer hold",
      missionId,
      goal: "HOLD = EARLY AND WAIT",
      place: "Early beat waits on older · Living Device",
      truth: "In-order still delivers · Living Device",
      blurb: "Law: Reorder — early beat waits on older on Living Device.",
    };
  }
  if (missionId === "sf.aw-w") {
    return {
      title: "AW and W couple",
      missionId,
      goal: "ISSUE = AW AND W",
      place: "Address and data both ready to issue · Living Device",
      truth: "WLAST still ends · Living Device",
      blurb: "Law: AW-W — address and data both ready to issue on Living Device.",
    };
  }
  if (missionId === "sf.b-hs") {
    return {
      title: "B response handshake",
      missionId,
      goal: "DONE = BVALID AND BREADY",
      place: "Valid/ready completes the write response · Living Device",
      truth: "ID still returns · Living Device",
      blurb: "Law: B fire — valid/ready completes the write response on Living Device.",
    };
  }
  if (missionId === "sf.ar-rdy") {
    return {
      title: "AR address accept",
      missionId,
      goal: "ACCEPT = ARVALID AND ARREADY",
      place: "Valid/ready accepts the read address · Living Device",
      truth: "R still follows · Living Device",
      blurb: "Law: AR ready — valid/ready accepts the read address on Living Device.",
    };
  }
  if (missionId === "sf.afifo") {
    return {
      title: "Async FIFO both sides",
      missionId,
      goal: "LEVEL = WR AND RD",
      place: "Both clock sides update level · Living Device",
      truth: "Gray still crosses · Living Device",
      blurb: "Law: Async FIFO — both clock sides update level on Living Device.",
    };
  }

  if (missionId === "sf.huge-p") {
    return {
      title: "Huge page PTE cover",
      missionId,
      goal: "COVER = HUGE AND HIT",
      place: "One PTE covers many pages · Living Device",
      truth: "Walk still shortens · Living Device",
      blurb: "Law: Huge page — one PTE covers many pages on Living Device.",
    };
  }
  if (missionId === "sf.pref-st") {
    return {
      title: "Stream prefetch next",
      missionId,
      goal: "PREF = STREAM AND MISS",
      place: "Stream miss prefetches the next line · Living Device",
      truth: "Pollution still risks · Living Device",
      blurb: "Law: Stream pref — stream miss prefetches the next line on Living Device.",
    };
  }
  if (missionId === "sf.wcomb") {
    return {
      title: "Write-combine merge",
      missionId,
      goal: "COMB = STORE AND MERGE",
      place: "Mergeable stores combine · Living Device",
      truth: "Eviction still flushes · Living Device",
      blurb: "Law: Write combine — mergeable stores combine on Living Device.",
    };
  }
  if (missionId === "sf.nc-r") {
    return {
      title: "Noncacheable bypass",
      missionId,
      goal: "BYPASS = NC AND ACCESS",
      place: "Noncacheable access bypasses cache · Living Device",
      truth: "MMIO still needs it · Living Device",
      blurb: "Law: NC region — noncacheable access bypasses cache on Living Device.",
    };
  }
  if (missionId === "sf.dir-sh") {
    return {
      title: "Directory sharer set",
      missionId,
      goal: "S = SHARE AND READ",
      place: "Read in share state records a sharer · Living Device",
      truth: "Invalidate still fans out · Living Device",
      blurb: "Law: Dir share — read in share state records a sharer on Living Device.",
    };
  }
  if (missionId === "sf.dir-own") {
    return {
      title: "Directory owner grant",
      missionId,
      goal: "M = OWN AND WRITE",
      place: "Write ownership is granted · Living Device",
      truth: "Sharers still invalidate · Living Device",
      blurb: "Law: Dir owner — write ownership is granted on Living Device.",
    };
  }
  if (missionId === "sf.tlb-f") {
    return {
      title: "TLB fill from walk",
      missionId,
      goal: "FILL = WALK AND PTE",
      place: "Walk plus PTE installs the entry · Living Device",
      truth: "Miss still starts the walk · Living Device",
      blurb: "Law: TLB fill — walk plus PTE installs the entry on Living Device.",
    };
  }
  if (missionId === "sf.sect") {
    return {
      title: "Sectored line hit",
      missionId,
      goal: "HIT = SECTOR AND VALID",
      place: "Valid sector hits inside the line · Living Device",
      truth: "Tag still shares · Living Device",
      blurb: "Law: Sectored — valid sector hits inside the line on Living Device.",
    };
  }

  if (missionId === "sf.chi-rq") {
    return {
      title: "CHI request with credit",
      missionId,
      goal: "SEND = REQ AND CREDIT",
      place: "Request needs credit to send · Living Device",
      truth: "Snoop still returns · Living Device",
      blurb: "Law: CHI req — request needs credit to send on Living Device.",
    };
  }
  if (missionId === "sf.flit") {
    return {
      title: "Flit link advance",
      missionId,
      goal: "MOVE = VALID AND READY",
      place: "Valid/ready advances the flit · Living Device",
      truth: "Head still routes · Living Device",
      blurb: "Law: Flit — valid/ready advances the flit on Living Device.",
    };
  }
  if (missionId === "sf.hflit") {
    return {
      title: "Head flit route setup",
      missionId,
      goal: "SETUP = HEAD AND ROUTE",
      place: "Head plus route sets up the path · Living Device",
      truth: "Body still locks · Living Device",
      blurb: "Law: Head flit — head plus route sets up the path on Living Device.",
    };
  }
  if (missionId === "sf.tflit") {
    return {
      title: "Tail flit path free",
      missionId,
      goal: "FREE = TAIL AND OPEN",
      place: "Tail frees the open path · Living Device",
      truth: "Credit still returns · Living Device",
      blurb: "Law: Tail flit — tail frees the open path on Living Device.",
    };
  }
  if (missionId === "sf.worm") {
    return {
      title: "Wormhole body hold",
      missionId,
      goal: "HOLD = BODY AND LOCK",
      place: "Body holds the locked path · Living Device",
      truth: "Deadlock still risks · Living Device",
      blurb: "Law: Wormhole — body holds the locked path on Living Device.",
    };
  }
  if (missionId === "sf.vc-cr") {
    return {
      title: "Virtual channel credit",
      missionId,
      goal: "GO = VC AND CREDIT",
      place: "Selected VC with credit may go · Living Device",
      truth: "Deadlock still breaks · Living Device",
      blurb: "Law: VC credit — selected VC with credit may go on Living Device.",
    };
  }
  if (missionId === "sf.barr") {
    return {
      title: "Barrier all-arrive release",
      missionId,
      goal: "RELEASE = ARRIVE AND ALL",
      place: "Arrive plus all releases · Living Device",
      truth: "Fence still pairs · Living Device",
      blurb: "Law: Barrier — arrive plus all releases on Living Device.",
    };
  }
  if (missionId === "sf.xy-rt") {
    return {
      title: "XY dimension-order turn",
      missionId,
      goal: "TURN = DX AND DY",
      place: "Both deltas force a turn decision · Living Device",
      truth: "X-first still orders · Living Device",
      blurb: "Law: XY route — both deltas force a turn decision on Living Device.",
    };
  }

  if (missionId === "sf.misa-a") {
    return {
      title: "MISA extension advertise",
      missionId,
      goal: "AVAIL = EXT AND EN",
      place: "Enabled extensions are advertised · Living Device",
      truth: "Software still probes · Living Device",
      blurb: "Law: MISA — enabled extensions are advertised on Living Device.",
    };
  }
  if (missionId === "sf.mhart") {
    return {
      title: "MHARTID readable",
      missionId,
      goal: "ID = HART AND READ",
      place: "Hart id is readable · Living Device",
      truth: "Boot still reads it · Living Device",
      blurb: "Law: MHARTID — hart id is readable on Living Device.",
    };
  }
  if (missionId === "sf.satp-p") {
    return {
      title: "SATP root PPN set",
      missionId,
      goal: "ROOT = MODE AND PPN",
      place: "Mode plus PPN sets the root · Living Device",
      truth: "Bare still disables · Living Device",
      blurb: "Law: SATP PPN — mode plus PPN sets the root on Living Device.",
    };
  }
  if (missionId === "sf.stimec") {
    return {
      title: "STIMECMP timer fire",
      missionId,
      goal: "IRQ = TIME AND CMP",
      place: "Time equals compare fires IRQ · Living Device",
      truth: "WFI still wakes · Living Device",
      blurb: "Law: STIMECMP — time equals compare fires IRQ on Living Device.",
    };
  }
  if (missionId === "sf.senv") {
    return {
      title: "SENVCFG apply",
      missionId,
      goal: "ENV = CFG AND S",
      place: "S-mode config applies env controls · Living Device",
      truth: "U-mode still inherits · Living Device",
      blurb: "Law: SENVCFG — S-mode config applies env controls on Living Device.",
    };
  }
  if (missionId === "sf.misa-m") {
    return {
      title: "MISA MXL width",
      missionId,
      goal: "WIDTH = MXL AND READ",
      place: "Readable XLEN width · Living Device",
      truth: "RV32/64 still encodes · Living Device",
      blurb: "Law: MISA MXL — readable XLEN width on Living Device.",
    };
  }
  if (missionId === "sf.scause-i") {
    return {
      title: "SCAUSE interrupt bit",
      missionId,
      goal: "INT = IRQ AND STRAP",
      place: "S-mode IRQ trap sets interrupt bit · Living Device",
      truth: "Exception still clears · Living Device",
      blurb: "Law: SCAUSE INT — S-mode IRQ trap sets interrupt bit on Living Device.",
    };
  }
  if (missionId === "sf.stvec-v") {
    return {
      title: "STVEC vectored offset",
      missionId,
      goal: "OFF = VECT AND SIRQ",
      place: "S-IRQ adds offset · Living Device",
      truth: "Direct still shares base · Living Device",
      blurb: "Law: STVEC vectored — S-IRQ adds offset on Living Device.",
    };
  }

  if (missionId === "sf.leff") {
    return {
      title: "Logical effort G",
      missionId,
      goal: "G = CIN AND COUT",
      place: "Topology shapes G · Living Device",
      truth: "Inverter still normalizes · Living Device",
      blurb: "Law: Logical effort — topology shapes G on Living Device.",
    };
  }
  if (missionId === "sf.geff") {
    return {
      title: "Electrical effort H",
      missionId,
      goal: "H = FANOUT AND SIZE",
      place: "Fanout over size is H · Living Device",
      truth: "Sizing still trades · Living Device",
      blurb: "Law: Electrical effort — fanout over size is H on Living Device.",
    };
  }
  if (missionId === "sf.beff") {
    return {
      title: "Branching effort B",
      missionId,
      goal: "B = BRANCH AND OFF",
      place: "Off-path branch multiplies B · Living Device",
      truth: "Side loads still tax · Living Device",
      blurb: "Law: Branching effort — off-path branch multiplies B on Living Device.",
    };
  }
  if (missionId === "sf.peff") {
    return {
      title: "Path effort F",
      missionId,
      goal: "F = G AND H",
      place: "G times H is F · Living Device",
      truth: "Stage count still roots · Living Device",
      blurb: "Law: Path effort — G times H is F on Living Device.",
    };
  }
  if (missionId === "sf.seff") {
    return {
      title: "Stage effort share",
      missionId,
      goal: "FHAT = F AND N",
      place: "Path effort shared by N stages · Living Device",
      truth: "Hat-F still targets ~4 · Living Device",
      blurb: "Law: Stage effort — path effort shared by N stages on Living Device.",
    };
  }
  if (missionId === "sf.tau") {
    return {
      title: "Process tau unit",
      missionId,
      goal: "TAU = RC AND UNIT",
      place: "RC unit time of the process · Living Device",
      truth: "FO4 still counts in tau · Living Device",
      blurb: "Law: Tau — RC unit time of the process on Living Device.",
    };
  }
  if (missionId === "sf.dibl") {
    return {
      title: "DIBL barrier lower",
      missionId,
      goal: "LEAK = SHORT AND VDS",
      place: "Short channel plus VDS increases leak · Living Device",
      truth: "Vt still drops · Living Device",
      blurb: "Law: DIBL — short channel plus VDS increases leak on Living Device.",
    };
  }
  if (missionId === "sf.np-d") {
    return {
      title: "NP dual-rail domino",
      missionId,
      goal: "DUAL = EVAL AND PRE",
      place: "Evaluate after precharge is dual-rail · Living Device",
      truth: "Keeper still fights · Living Device",
      blurb: "Law: NP domino — evaluate after precharge is dual-rail on Living Device.",
    };
  }

  if (missionId === "sf.cskew") {
    return {
      title: "Clock skew launch-capture",
      missionId,
      goal: "SKEW = LAUNCH AND CAPTURE",
      place: "Launch versus capture edge difference · Living Device",
      truth: "Hold still tightens · Living Device",
      blurb: "Law: Clock skew — launch versus capture edge difference on Living Device.",
    };
  }
  if (missionId === "sf.uskew") {
    return {
      title: "Useful skew helps setup",
      missionId,
      goal: "HELP = LATE AND SETUP",
      place: "Late capture can help setup · Living Device",
      truth: "Hold still pays · Living Device",
      blurb: "Law: Useful skew — late capture can help setup on Living Device.",
    };
  }
  if (missionId === "sf.borrow") {
    return {
      title: "Latch time borrow",
      missionId,
      goal: "LOAN = TRANSP AND SLACK",
      place: "Open latch loans slack · Living Device",
      truth: "Pulse latch still limits · Living Device",
      blurb: "Law: Time borrow — open latch loans slack on Living Device.",
    };
  }
  if (missionId === "sf.platch") {
    return {
      title: "Pulse latch sample",
      missionId,
      goal: "Q = PULSE AND D",
      place: "Pulse window samples D · Living Device",
      truth: "Min pulse still needs · Living Device",
      blurb: "Law: Pulse latch — pulse window samples D on Living Device.",
    };
  }
  if (missionId === "sf.scen") {
    return {
      title: "Scan enable shift",
      missionId,
      goal: "SHIFT = SE AND CLK",
      place: "SE plus clock arms shift · Living Device",
      truth: "Capture still returns · Living Device",
      blurb: "Law: Scan enable — SE plus clock arms shift on Living Device.",
    };
  }
  if (missionId === "sf.tck") {
    return {
      title: "JTAG TCK advances TAP",
      missionId,
      goal: "TAP = TCK AND TMS",
      place: "Clock plus TMS advances TAP · Living Device",
      truth: "IR/DR still select · Living Device",
      blurb: "Law: JTAG TCK — clock plus TMS advances TAP on Living Device.",
    };
  }
  if (missionId === "sf.tdi") {
    return {
      title: "JTAG TDI enters chain",
      missionId,
      goal: "CHAIN = TDI AND SHIFT",
      place: "Data enters the chain in shift · Living Device",
      truth: "TDO still exits · Living Device",
      blurb: "Law: JTAG TDI — data enters the chain in shift on Living Device.",
    };
  }
  if (missionId === "sf.mpw") {
    return {
      title: "Minimum pulse width",
      missionId,
      goal: "OK = HIGH AND LOW",
      place: "Both phases must meet width · Living Device",
      truth: "Duty still couples · Living Device",
      blurb: "Law: Min pulse — both phases must meet width on Living Device.",
    };
  }

  if (missionId === "sf.mesh") {
    return {
      title: "Mesh grid neighbor hop",
      missionId,
      goal: "HOP = X AND Y",
      place: "X and Y neighbor hop · Living Device",
      truth: "Diameter still scales · Living Device",
      blurb: "Law: Mesh — X and Y neighbor hop on Living Device.",
    };
  }
  if (missionId === "sf.adapt") {
    return {
      title: "Adaptive congestion reroute",
      missionId,
      goal: "REROUTE = CONG AND ALT",
      place: "Congestion plus alternate reroutes · Living Device",
      truth: "Livelock still risks · Living Device",
      blurb: "Law: Adaptive — congestion plus alternate reroutes on Living Device.",
    };
  }
  if (missionId === "sf.esc-vc") {
    return {
      title: "Escape VC breaks deadlock",
      missionId,
      goal: "FREE = DEAD AND ESC",
      place: "Deadlock plus escape frees progress · Living Device",
      truth: "Turn model still prevents · Living Device",
      blurb: "Law: Escape VC — deadlock plus escape frees progress on Living Device.",
    };
  }
  if (missionId === "sf.turn-m") {
    return {
      title: "Turn model allow",
      missionId,
      goal: "OK = TURN AND ALLOW",
      place: "Only allowed turns proceed · Living Device",
      truth: "Cycles still break · Living Device",
      blurb: "Law: Turn model — only allowed turns proceed on Living Device.",
    };
  }
  if (missionId === "sf.hotsp") {
    return {
      title: "Hotspot center load",
      missionId,
      goal: "HOT = LOAD AND CENTER",
      place: "Center load concentrates traffic · Living Device",
      truth: "Valiant still randomizes · Living Device",
      blurb: "Law: Hotspot — center load concentrates traffic on Living Device.",
    };
  }
  if (missionId === "sf.valiant") {
    return {
      title: "Valiant random intermediate",
      missionId,
      goal: "TWO = RAND AND DEST",
      place: "Random intermediate then dest · Living Device",
      truth: "Two-phase still costs hops · Living Device",
      blurb: "Law: Valiant — random intermediate then dest on Living Device.",
    };
  }
  if (missionId === "sf.wfirst") {
    return {
      title: "West-first turn order",
      missionId,
      goal: "FIRST = WEST AND NEED",
      place: "Required west hops go first · Living Device",
      truth: "North-last still pairs · Living Device",
      blurb: "Law: West-first — required west hops go first on Living Device.",
    };
  }
  if (missionId === "sf.nlast") {
    return {
      title: "North-last turn order",
      missionId,
      goal: "LAST = NORTH AND DONE",
      place: "North only after others done · Living Device",
      truth: "West-first still starts · Living Device",
      blurb: "Law: North-last — north only after others done on Living Device.",
    };
  }

  if (missionId === "sf.iq-f") {
    return {
      title: "IQ full alloc stall",
      missionId,
      goal: "STALL = ALLOC AND FULL",
      place: "Allocate against full IQ stalls · Living Device",
      truth: "Wake still frees · Living Device",
      blurb: "Law: IQ full — allocate against full IQ stalls on Living Device.",
    };
  }
  if (missionId === "sf.stq-f") {
    return {
      title: "STQ full store stall",
      missionId,
      goal: "STALL = STORE AND FULL",
      place: "Store against full STQ stalls · Living Device",
      truth: "Commit still drains · Living Device",
      blurb: "Law: STQ full — store against full STQ stalls on Living Device.",
    };
  }
  if (missionId === "sf.poison") {
    return {
      title: "Poisoned value squash",
      missionId,
      goal: "SQUASH = BAD AND USE",
      place: "Using a bad value squashes · Living Device",
      truth: "Misspec still marks · Living Device",
      blurb: "Law: Poison — using a bad value squashes on Living Device.",
    };
  }
  if (missionId === "sf.disp-w") {
    return {
      title: "Dispatch width limit",
      missionId,
      goal: "DISP = READY AND SLOTS",
      place: "Ready ops need free slots · Living Device",
      truth: "Frontend still throttles · Living Device",
      blurb: "Law: Dispatch width — ready ops need free slots on Living Device.",
    };
  }
  if (missionId === "sf.iss-w") {
    return {
      title: "Issue width limit",
      missionId,
      goal: "ISSUE = READY AND PORTS",
      place: "Ready ops need free ports · Living Device",
      truth: "Ports still specialize · Living Device",
      blurb: "Law: Issue width — ready ops need free ports on Living Device.",
    };
  }
  if (missionId === "sf.bypass") {
    return {
      title: "Result bypass forward",
      missionId,
      goal: "FWD = PROD AND CONS",
      place: "Producer meets consumer on the forward net · Living Device",
      truth: "RF still writes later · Living Device",
      blurb: "Law: Bypass — producer meets consumer on the forward net on Living Device.",
    };
  }
  if (missionId === "sf.stset") {
    return {
      title: "Store-set dependence wait",
      missionId,
      goal: "WAIT = PRED AND LOAD",
      place: "Predicted dependence makes the load wait · Living Device",
      truth: "Violation still recovers · Living Device",
      blurb: "Law: Store set — predicted dependence makes the load wait on Living Device.",
    };
  }
  if (missionId === "sf.ras-ov") {
    return {
      title: "RAS overflow drop",
      missionId,
      goal: "DROP = PUSH AND FULL",
      place: "Push against full stack drops · Living Device",
      truth: "Call depth still grows · Living Device",
      blurb: "Law: RAS overflow — push against full stack drops on Living Device.",
    };
  }

  if (missionId === "sf.nmh") {
    return {
      title: "High noise margin NMH",
      missionId,
      goal: "NMH = VOH AND VIH",
      place: "VOH and VIH define high noise margin · Living Device",
      truth: "Noise still eats margin · Living Device",
      blurb: "Law: NMH — VOH and VIH define high noise margin on Living Device.",
    };
  }
  if (missionId === "sf.nml") {
    return {
      title: "Low noise margin NML",
      missionId,
      goal: "NML = VIL AND VOL",
      place: "VIL and VOL define low noise margin · Living Device",
      truth: "Ground bounce still eats · Living Device",
      blurb: "Law: NML — VIL and VOL define low noise margin on Living Device.",
    };
  }
  if (missionId === "sf.restore") {
    return {
      title: "Level restore to rail",
      missionId,
      goal: "RAIL = DEG AND GATE",
      place: "Gate restores a degraded level to the rail · Living Device",
      truth: "Nonrestoring still passes · Living Device",
      blurb: "Law: Restore — gate restores a degraded level to the rail on Living Device.",
    };
  }
  if (missionId === "sf.regen") {
    return {
      title: "Gain regenerates levels",
      missionId,
      goal: "SHARP = IN AND GAIN",
      place: "High gain sharpens levels · Living Device",
      truth: "Unity points still bound · Living Device",
      blurb: "Law: Regenerate — high gain sharpens levels on Living Device.",
    };
  }
  if (missionId === "sf.vth-sw") {
    return {
      title: "Switching threshold cross",
      missionId,
      goal: "SWITCH = VIN AND MID",
      place: "Vin crosses midpoint · Living Device",
      truth: "VTC still shapes · Living Device",
      blurb: "Law: Switching threshold — Vin crosses midpoint on Living Device.",
    };
  }
  if (missionId === "sf.vtc") {
    return {
      title: "Voltage transfer curve",
      missionId,
      goal: "VOUT = VIN AND INV",
      place: "Inverter maps Vin to Vout · Living Device",
      truth: "Steepness still means gain · Living Device",
      blurb: "Law: VTC — inverter maps Vin to Vout on Living Device.",
    };
  }
  if (missionId === "sf.unity") {
    return {
      title: "Unity-gain noise bounds",
      missionId,
      goal: "UG = SLOPE AND NEG1",
      place: "Slope -1 bounds noise margins · Living Device",
      truth: "VIH/VIL still sit there · Living Device",
      blurb: "Law: Unity gain — slope -1 bounds noise margins on Living Device.",
    };
  }
  if (missionId === "sf.low-sw") {
    return {
      title: "Low-swing sensed valid",
      missionId,
      goal: "OK = SWING AND SENSE",
      place: "Sensed reduced swing stays valid · Living Device",
      truth: "Amplifiers still restore · Living Device",
      blurb: "Law: Low swing — sensed reduced swing stays valid on Living Device.",
    };
  }

  if (missionId === "sf.sstatus") {
    return {
      title: "SSTATUS readable view",
      missionId,
      goal: "VIEW = SIE AND READ",
      place: "S-mode status is readable · Living Device",
      truth: "SPIE still shadows · Living Device",
      blurb: "Law: SSTATUS — S-mode status is readable on Living Device.",
    };
  }
  if (missionId === "sf.sie-g") {
    return {
      title: "SIE enables pending IRQ",
      missionId,
      goal: "TAKE = SIE AND PEND",
      place: "Enable plus pending takes the IRQ · Living Device",
      truth: "Global MIE still gates · Living Device",
      blurb: "Law: SIE — enable plus pending takes the IRQ on Living Device.",
    };
  }
  if (missionId === "sf.sip-p") {
    return {
      title: "SIP pending latch",
      missionId,
      goal: "PEND = IRQ AND EN",
      place: "Enabled IRQ latches pending · Living Device",
      truth: "Software still clears · Living Device",
      blurb: "Law: SIP — enabled IRQ latches pending on Living Device.",
    };
  }
  if (missionId === "sf.sedeleg") {
    return {
      title: "Exception delegate to S",
      missionId,
      goal: "TO_S = EXC AND DELEG",
      place: "Delegated exceptions go to S · Living Device",
      truth: "Page faults still land in S · Living Device",
      blurb: "Law: SEDELEG — delegated exceptions go to S on Living Device.",
    };
  }
  if (missionId === "sf.sideleg") {
    return {
      title: "Interrupt delegate to S",
      missionId,
      goal: "TO_S = IRQ AND DELEG",
      place: "Delegated interrupts go to S · Living Device",
      truth: "Timer still lands in S · Living Device",
      blurb: "Law: SIDELEG — delegated interrupts go to S on Living Device.",
    };
  }
  if (missionId === "sf.sepc-w") {
    return {
      title: "SEPC saves trap PC",
      missionId,
      goal: "SAVE = TRAP AND PC",
      place: "Trap saves the return PC · Living Device",
      truth: "SRET still restores · Living Device",
      blurb: "Law: SEPC — trap saves the return PC on Living Device.",
    };
  }
  if (missionId === "sf.stval-c") {
    return {
      title: "STVAL fault address",
      missionId,
      goal: "BAD = FAULT AND ADDR",
      place: "Fault address is captured · Living Device",
      truth: "Some traps still zero · Living Device",
      blurb: "Law: STVAL — fault address is captured on Living Device.",
    };
  }
  if (missionId === "sf.pmpcfg") {
    return {
      title: "PMPCFG region arm",
      missionId,
      goal: "ARM = CFG AND LOCK",
      place: "Config plus lock arms the region · Living Device",
      truth: "Locked still sticky · Living Device",
      blurb: "Law: PMPCFG — config plus lock arms the region on Living Device.",
    };
  }

  if (missionId === "sf.snp-f") {
    return {
      title: "Snoop filter pass",
      missionId,
      goal: "PASS = SNOOP AND FILTER",
      place: "Matching filter passes the snoop · Living Device",
      truth: "Bandwidth still saves · Living Device",
      blurb: "Law: Snoop filter — matching filter passes the snoop on Living Device.",
    };
  }
  if (missionId === "sf.incl-l2") {
    return {
      title: "Inclusive L2 holds L1",
      missionId,
      goal: "HOLD = L1 AND L2",
      place: "L2 holds every L1 line · Living Device",
      truth: "Back-invalidate still forces · Living Device",
      blurb: "Law: Inclusive L2 — L2 holds every L1 line on Living Device.",
    };
  }
  if (missionId === "sf.excl-l2") {
    return {
      title: "Exclusive L2 line move",
      missionId,
      goal: "MOVE = L1 AND L2",
      place: "Line moves between levels · Living Device",
      truth: "Capacity still grows · Living Device",
      blurb: "Law: Exclusive L2 — line moves between levels on Living Device.",
    };
  }
  if (missionId === "sf.wna") {
    return {
      title: "Write-no-allocate bypass",
      missionId,
      goal: "BYPASS = MISS AND STORE",
      place: "Store miss bypasses fill · Living Device",
      truth: "Streaming still prefers · Living Device",
      blurb: "Law: Write-no-allocate — store miss bypasses fill on Living Device.",
    };
  }
  if (missionId === "sf.vic-c") {
    return {
      title: "Victim cache hold",
      missionId,
      goal: "HOLD = EVICT AND DIRTY",
      place: "Dirty eviction is held briefly · Living Device",
      truth: "Conflict still thrashs · Living Device",
      blurb: "Law: Victim cache — dirty eviction is held briefly on Living Device.",
    };
  }
  if (missionId === "sf.page-w") {
    return {
      title: "Page-table walk PTE",
      missionId,
      goal: "PTE = MISS AND WALK",
      place: "Miss walk returns a PTE · Living Device",
      truth: "Huge pages still short-circuit · Living Device",
      blurb: "Law: Page walk — miss walk returns a PTE on Living Device.",
    };
  }
  if (missionId === "sf.tlb-w") {
    return {
      title: "TLB miss walk fill",
      missionId,
      goal: "HIT = MISS AND FILL",
      place: "Miss plus fill becomes hit · Living Device",
      truth: "Shootdown still invalidates · Living Device",
      blurb: "Law: TLB walk fill — miss plus fill becomes hit on Living Device.",
    };
  }
  if (missionId === "sf.sf-m") {
    return {
      title: "Snoop filter directory miss",
      missionId,
      goal: "DROP = DIR AND SNOOP",
      place: "Directory miss drops the snoop · Living Device",
      truth: "False positive still snoops · Living Device",
      blurb: "Law: Filter miss — directory miss drops the snoop on Living Device.",
    };
  }

  if (missionId === "sf.ks") {
    return {
      title: "Kogge-Stone prefix carry",
      missionId,
      goal: "C = G OR P",
      place: "Prefix combine makes the next carry · Living Device",
      truth: "Log depth still buys · Living Device",
      blurb: "Law: Kogge-Stone — prefix combine makes the next carry on Living Device.",
    };
  }
  if (missionId === "sf.bk") {
    return {
      title: "Brent-Kung sparse prefix",
      missionId,
      goal: "C = G OR P",
      place: "Sparse prefix still forms carry · Living Device",
      truth: "Wire still saves · Living Device",
      blurb: "Law: Brent-Kung — sparse prefix still forms carry on Living Device.",
    };
  }
  if (missionId === "sf.csa32") {
    return {
      title: "Carry-save 3:2 compressor",
      missionId,
      goal: "S = A⊕B⊕Cin; Cout = maj",
      place: "Three bits become sum and carry · Living Device",
      truth: "Wallace still stacks · Living Device",
      blurb: "Law: CSA 3:2 — three bits become sum and carry on Living Device.",
    };
  }
  if (missionId === "sf.be") {
    return {
      title: "Booth radix-2 encode",
      missionId,
      goal: "SEL = Y0 XOR Y1",
      place: "Differing bits select a nonzero digit · Living Device",
      truth: "Recode still halves · Living Device",
      blurb: "Law: Booth encode — differing bits select a nonzero digit on Living Device.",
    };
  }
  if (missionId === "sf.popc") {
    return {
      title: "Popcount ones contribute",
      missionId,
      goal: "N = A OR B",
      place: "Ones contribute into the count tree · Living Device",
      truth: "Adder tree still folds · Living Device",
      blurb: "Law: Popcount — ones contribute into the count tree on Living Device.",
    };
  }
  if (missionId === "sf.lzc") {
    return {
      title: "Leading-zero count arm",
      missionId,
      goal: "Z = NOT MSB AND REST",
      place: "Count arms while MSB is clear · Living Device",
      truth: "Normalize still needs · Living Device",
      blurb: "Law: Leading zero — count arms while MSB is clear on Living Device.",
    };
  }
  if (missionId === "sf.satadd") {
    return {
      title: "Saturating add clamp",
      missionId,
      goal: "SAT = SUM OR OV",
      place: "Overflow clamps to the rail · Living Device",
      truth: "DSP still clamps · Living Device",
      blurb: "Law: Saturate add — overflow clamps to the rail on Living Device.",
    };
  }
  if (missionId === "sf.ohmux") {
    return {
      title: "One-hot mux select",
      missionId,
      goal: "Y = OH AND D",
      place: "Hot select gates data · Living Device",
      truth: "Decoder still feeds · Living Device",
      blurb: "Law: One-hot mux — hot select gates data on Living Device.",
    };
  }

  if (missionId === "sf.tori") {
    return {
      title: "Torus wraparound hop",
      missionId,
      goal: "HOP = EDGE AND WRAP",
      place: "Edge wraps to the far side · Living Device",
      truth: "Diameter still halves · Living Device",
      blurb: "Law: Torus wrap — edge wraps to the far side on Living Device.",
    };
  }
  if (missionId === "sf.dline") {
    return {
      title: "Dateline escape VC",
      missionId,
      goal: "OK = CROSS AND VC1",
      place: "Escape VC makes ring cross safe · Living Device",
      truth: "Cycle still breaks · Living Device",
      blurb: "Law: Dateline — escape VC makes ring cross safe on Living Device.",
    };
  }
  if (missionId === "sf.obliv") {
    return {
      title: "Oblivious fixed path",
      missionId,
      goal: "PATH = SRC AND DST",
      place: "Fixed path ignores load · Living Device",
      truth: "Adaptive still differs · Living Device",
      blurb: "Law: Oblivious — fixed path ignores load on Living Device.",
    };
  }
  if (missionId === "sf.bpres") {
    return {
      title: "Backpressure stall",
      missionId,
      goal: "STALL = FULL AND REQ",
      place: "Full downstream stalls the request · Living Device",
      truth: "Credit still replaces · Living Device",
      blurb: "Law: Backpressure — full downstream stalls the request on Living Device.",
    };
  }
  if (missionId === "sf.arbr") {
    return {
      title: "Round-robin arbiter grant",
      missionId,
      goal: "GNT = R0 OR R1",
      place: "Any requester can win a grant · Living Device",
      truth: "Fairness still rotates · Living Device",
      blurb: "Law: RR arbiter — any requester can win a grant on Living Device.",
    };
  }
  if (missionId === "sf.arbf") {
    return {
      title: "Fixed-priority arbiter",
      missionId,
      goal: "GNT = HI OR LO",
      place: "High or low can grant, high preferred · Living Device",
      truth: "Low still starves · Living Device",
      blurb: "Law: Fixed arbiter — high or low can grant, high preferred on Living Device.",
    };
  }
  if (missionId === "sf.vchan") {
    return {
      title: "VC allocation grant",
      missionId,
      goal: "ALLOC = FREE AND REQ",
      place: "Free VC grants the request · Living Device",
      truth: "Head flit still holds · Living Device",
      blurb: "Law: VC allocate — free VC grants the request on Living Device.",
    };
  }
  if (missionId === "sf.sa-g") {
    return {
      title: "Switch allocation grant",
      missionId,
      goal: "SA = VA AND PORT",
      place: "VA plus free port wins SA · Living Device",
      truth: "Crossbar still steers · Living Device",
      blurb: "Law: Switch alloc — VA plus free port wins SA on Living Device.",
    };
  }

  if (missionId === "sf.free-l") {
    return {
      title: "Freelist release on retire",
      missionId,
      goal: "FREE = RETIRE AND OLD",
      place: "Retire frees the old phys reg · Living Device",
      truth: "Rename still allocates · Living Device",
      blurb: "Law: Freelist — retire frees the old phys reg on Living Device.",
    };
  }
  if (missionId === "sf.btb-m") {
    return {
      title: "BTB miss not-taken fallthrough",
      missionId,
      goal: "NT = BR AND MISS",
      place: "Branch falls through not-taken · Living Device",
      truth: "Cold still costs · Living Device",
      blurb: "Law: BTB miss — branch falls through not-taken on Living Device.",
    };
  }
  if (missionId === "sf.ras-u") {
    return {
      title: "RAS push on call",
      missionId,
      goal: "PUSH = CALL AND LINK",
      place: "Call pushes the return link · Living Device",
      truth: "Depth still bounds · Living Device",
      blurb: "Law: RAS push — call pushes the return link on Living Device.",
    };
  }
  if (missionId === "sf.ras-d") {
    return {
      title: "RAS pop on return",
      missionId,
      goal: "POP = RET AND HIT",
      place: "Return pops the predicted target · Living Device",
      truth: "Underflow still fails · Living Device",
      blurb: "Law: RAS pop — return pops the predicted target on Living Device.",
    };
  }
  if (missionId === "sf.ret-s") {
    return {
      title: "Return-stack top target",
      missionId,
      goal: "TGT = RET AND TOP",
      place: "Top-of-stack is the return target · Living Device",
      truth: "Empty still misses · Living Device",
      blurb: "Law: Return stack — top-of-stack is the return target on Living Device.",
    };
  }
  if (missionId === "sf.ibr") {
    return {
      title: "Indirect branch BTB target",
      missionId,
      goal: "TGT = IND AND BTB",
      place: "BTB supplies the target · Living Device",
      truth: "ITTAGE still refines · Living Device",
      blurb: "Law: Indirect branch — BTB supplies the target on Living Device.",
    };
  }
  if (missionId === "sf.loop-t") {
    return {
      title: "Loop counter terminate",
      missionId,
      goal: "EXIT = CNT AND ZERO",
      place: "Counter zero exits the loop · Living Device",
      truth: "Trip count still trains · Living Device",
      blurb: "Law: Loop terminate — counter zero exits the loop on Living Device.",
    };
  }
  if (missionId === "sf.itt") {
    return {
      title: "ITTAGE tagged history hit",
      missionId,
      goal: "HIT = HIST AND TAG",
      place: "Tagged history match is a hit · Living Device",
      truth: "Geometric still lengths · Living Device",
      blurb: "Law: ITTAGE — tagged history match is a hit on Living Device.",
    };
  }

  if (missionId === "sf.mmie") {
    return {
      title: "MSTATUS global MIE gate",
      missionId,
      goal: "EN = MIE AND GIE",
      place: "Global interrupt enable arms · Living Device",
      truth: "Nest still masks · Living Device",
      blurb: "Law: MSTATUS.MIE — global interrupt enable arms on Living Device.",
    };
  }
  if (missionId === "sf.mieg") {
    return {
      title: "MIE pending interrupt fire",
      missionId,
      goal: "FIRE = PEND AND MIE",
      place: "Pending and enable fire the IRQ · Living Device",
      truth: "MIP still latches · Living Device",
      blurb: "Law: MIE gate — pending and enable fire the IRQ on Living Device.",
    };
  }
  if (missionId === "sf.mepcw") {
    return {
      title: "MEPC trap PC save",
      missionId,
      goal: "SAVE = TRAP AND PC",
      place: "Trap saves PC · Living Device",
      truth: "MRET still resumes · Living Device",
      blurb: "Law: MEPC — trap saves PC on Living Device.",
    };
  }
  if (missionId === "sf.mtvalc") {
    return {
      title: "MTVAL fault address capture",
      missionId,
      goal: "CAP = FAULT AND ADDR",
      place: "Fault captures the bad address · Living Device",
      truth: "Page fault still reports · Living Device",
      blurb: "Law: MTVAL — fault captures the bad address on Living Device.",
    };
  }
  if (missionId === "sf.wfiw") {
    return {
      title: "WFI wait until IRQ",
      missionId,
      goal: "WAKE = IDLE AND IRQ",
      place: "IRQ wakes the idle wait · Living Device",
      truth: "Power still saves · Living Device",
      blurb: "Law: WFI — IRQ wakes the idle wait on Living Device.",
    };
  }
  if (missionId === "sf.srete") {
    return {
      title: "SRET privilege return",
      missionId,
      goal: "RET = SRET AND SIE",
      place: "Return restores SIE · Living Device",
      truth: "SPIE still copies · Living Device",
      blurb: "Law: SRET — return restores SIE on Living Device.",
    };
  }
  if (missionId === "sf.sfencv") {
    return {
      title: "SFENCE.VMA TLB invalidate",
      missionId,
      goal: "INV = FENCE AND ASID",
      place: "Fence invalidates TLB by ASID · Living Device",
      truth: "Global still shoots · Living Device",
      blurb: "Law: SFENCE.VMA — fence invalidates TLB by ASID on Living Device.",
    };
  }
  if (missionId === "sf.sv39v") {
    return {
      title: "SV39 page-table walk",
      missionId,
      goal: "PTE = VA AND VALID",
      place: "Valid VA walks to a PTE · Living Device",
      truth: "Levels still cascade · Living Device",
      blurb: "Law: SV39 — valid VA walks to a PTE on Living Device.",
    };
  }

  if (missionId === "sf.agea") {
    return {
      title: "Age-based arbiter grant",
      missionId,
      goal: "GNT = OLD AND REQ",
      place: "Oldest ready wins the grant · Living Device",
      truth: "Timestamp still ranks · Living Device",
      blurb: "Law: Age arbiter — oldest ready wins the grant on Living Device.",
    };
  }
  if (missionId === "sf.marb") {
    return {
      title: "Matrix arbiter cell grant",
      missionId,
      goal: "GNT = ROW AND COL",
      place: "Row and column cell grants · Living Device",
      truth: "Pairwise still stores · Living Device",
      blurb: "Law: Matrix arbiter — row and column cell grants on Living Device.",
    };
  }
  if (missionId === "sf.arbl") {
    return {
      title: "LRU arbiter grant",
      missionId,
      goal: "GNT = MRU AND REQ",
      place: "Least-recent ready wins · Living Device",
      truth: "Recency still tracks · Living Device",
      blurb: "Law: LRU arbiter — least-recent ready wins on Living Device.",
    };
  }
  if (missionId === "sf.credb") {
    return {
      title: "Credit bubble on send",
      missionId,
      goal: "BUB = SEND AND CRED",
      place: "Send without credit bubbles · Living Device",
      truth: "Count still tracks · Living Device",
      blurb: "Law: Credit bubble — send without credit bubbles on Living Device.",
    };
  }
  if (missionId === "sf.vcg") {
    return {
      title: "VC grant hold",
      missionId,
      goal: "GNT = WIN AND HOLD",
      place: "Winner holds the channel grant · Living Device",
      truth: "Tail still releases · Living Device",
      blurb: "Law: VC grant — winner holds the channel grant on Living Device.",
    };
  }
  if (missionId === "sf.stg") {
    return {
      title: "Switch traversal grant",
      missionId,
      goal: "ST = VA AND SA",
      place: "VA and SA unlock traversal · Living Device",
      truth: "Crossbar still steers · Living Device",
      blurb: "Law: ST grant — VA and SA unlock traversal on Living Device.",
    };
  }
  if (missionId === "sf.rcg") {
    return {
      title: "Route compute on head",
      missionId,
      goal: "RC = HEAD AND ROUTE",
      place: "Head flit computes the route · Living Device",
      truth: "Body still inherits · Living Device",
      blurb: "Law: RC grant — head flit computes the route on Living Device.",
    };
  }
  if (missionId === "sf.cutt") {
    return {
      title: "Cut-through body follow",
      missionId,
      goal: "CUT = HEAD AND BODY",
      place: "Body follows head without store · Living Device",
      truth: "Latency still shrinks · Living Device",
      blurb: "Law: Cut-through — body follows head without store on Living Device.",
    };
  }

  if (missionId === "sf.strp") {
    return {
      title: "Stride prefetch next line",
      missionId,
      goal: "PREF = STRIDE AND HIT",
      place: "Steady stride prefetches next · Living Device",
      truth: "Distance still trains · Living Device",
      blurb: "Law: Stride pref — steady stride prefetches next on Living Device.",
    };
  }
  if (missionId === "sf.sbuf") {
    return {
      title: "Stream buffer sequential fill",
      missionId,
      goal: "FILL = SEQ AND MISS",
      place: "Sequential miss fills the stream · Living Device",
      truth: "Depth still hides · Living Device",
      blurb: "Law: Stream buffer — sequential miss fills the stream on Living Device.",
    };
  }
  if (missionId === "sf.plru") {
    return {
      title: "PLRU tree victim pick",
      missionId,
      goal: "VICT = TREE AND MISS",
      place: "Tree bits pick the victim · Living Device",
      truth: "True LRU still costs · Living Device",
      blurb: "Law: PLRU — tree bits pick the victim on Living Device.",
    };
  }
  if (missionId === "sf.srrip") {
    return {
      title: "SRRIP max-RRPV victim",
      missionId,
      goal: "VICT = RRPV AND MAX",
      place: "Max RRPV is the victim · Living Device",
      truth: "Scan still resists · Living Device",
      blurb: "Law: SRRIP — max RRPV is the victim on Living Device.",
    };
  }
  if (missionId === "sf.waya") {
    return {
      title: "Way predictor tag hit",
      missionId,
      goal: "HIT = PRED AND TAG",
      place: "Predicted way tag hits · Living Device",
      truth: "Energy still saves · Living Device",
      blurb: "Law: Way predict — predicted way tag hits on Living Device.",
    };
  }
  if (missionId === "sf.fb") {
    return {
      title: "Fill buffer line hold",
      missionId,
      goal: "HOLD = MISS AND LINE",
      place: "Miss holds the fill line · Living Device",
      truth: "Critical-word still first · Living Device",
      blurb: "Law: Fill buffer — miss holds the fill line on Living Device.",
    };
  }
  if (missionId === "sf.mshrc") {
    return {
      title: "MSHR same-line coalesce",
      missionId,
      goal: "JOIN = MISS AND SAME",
      place: "Same-line miss joins MSHR · Living Device",
      truth: "Bandwidth still saves · Living Device",
      blurb: "Law: MSHR coalesce — same-line miss joins MSHR on Living Device.",
    };
  }
  if (missionId === "sf.dirf") {
    return {
      title: "Directory owner data forward",
      missionId,
      goal: "FWD = REQ AND OWNER",
      place: "Owner forwards data · Living Device",
      truth: "3-hop still shortens · Living Device",
      blurb: "Law: Directory forward — owner forwards data on Living Device.",
    };
  }

  if (missionId === "sf.qosw") {
    return {
      title: "QoS weighted class grant",
      missionId,
      goal: "GNT = WGT AND REQ",
      place: "Weighted class wins its share · Living Device",
      truth: "Deficit still tracks · Living Device",
      blurb: "Law: QoS weight — weighted class wins its share on Living Device.",
    };
  }
  if (missionId === "sf.pinv") {
    return {
      title: "Priority inversion block",
      missionId,
      goal: "BLOCK = LOW AND HOLD",
      place: "Low holder blocks high · Living Device",
      truth: "Inheritance still lifts · Living Device",
      blurb: "Law: Priority invert — low holder blocks high on Living Device.",
    };
  }
  if (missionId === "sf.dimo") {
    return {
      title: "Dimension-order X-then-Y",
      missionId,
      goal: "TURN = XDONE AND YNEED",
      place: "Finish X before Y turn · Living Device",
      truth: "Deadlock still breaks · Living Device",
      blurb: "Law: Dim-order — finish X before Y turn on Living Device.",
    };
  }
  if (missionId === "sf.xyyx") {
    return {
      title: "XY-YX dual DOR classes",
      missionId,
      goal: "OK = XY OR YX",
      place: "Dual DOR classes avoid deadlock · Living Device",
      truth: "VC still separates · Living Device",
      blurb: "Law: XY-YX — dual DOR classes avoid deadlock on Living Device.",
    };
  }
  if (missionId === "sf.looka") {
    return {
      title: "Look-ahead next hop",
      missionId,
      goal: "LA = NEXT AND HEAD",
      place: "Next hop known at head · Living Device",
      truth: "Pipeline still hides · Living Device",
      blurb: "Law: Look-ahead — next hop known at head on Living Device.",
    };
  }
  if (missionId === "sf.specsa") {
    return {
      title: "Speculative SA with VA",
      missionId,
      goal: "SA = SPEC AND VA",
      place: "Speculative SA races VA · Living Device",
      truth: "Kill still recovers · Living Device",
      blurb: "Law: Spec SA — speculative SA races VA on Living Device.",
    };
  }
  if (missionId === "sf.tokb") {
    return {
      title: "Token-bucket packet admit",
      missionId,
      goal: "SEND = TOKEN AND PKT",
      place: "Token admits the packet · Living Device",
      truth: "Rate still shapes · Living Device",
      blurb: "Law: Token bucket — token admits the packet on Living Device.",
    };
  }
  if (missionId === "sf.mcast") {
    return {
      title: "Multicast root fanout",
      missionId,
      goal: "FAN = ROOT AND MASK",
      place: "Root fans to the mask set · Living Device",
      truth: "Tree still replicates · Living Device",
      blurb: "Law: Multicast — root fans to the mask set on Living Device.",
    };
  }

  if (missionId === "sf.mxrb") {
    return {
      title: "MXR executable-page read",
      missionId,
      goal: "READ = MXR AND XONLY",
      place: "Executable pages become readable · Living Device",
      truth: "SUM still pairs · Living Device",
      blurb: "Law: MXR — executable pages become readable on Living Device.",
    };
  }
  if (missionId === "sf.twb") {
    return {
      title: "TW traps lower-priv WFI",
      missionId,
      goal: "TRAP = TW AND WFI",
      place: "Lower-priv WFI traps · Living Device",
      truth: "Idle still costs · Living Device",
      blurb: "Law: TW — lower-priv WFI traps on Living Device.",
    };
  }
  if (missionId === "sf.ube") {
    return {
      title: "UBE user big-endian",
      missionId,
      goal: "BE = UBE AND ULOAD",
      place: "User big-endian loads · Living Device",
      truth: "SBE still mirrors · Living Device",
      blurb: "Law: UBE — user big-endian loads on Living Device.",
    };
  }
  if (missionId === "sf.menvc") {
    return {
      title: "MENVCFG apply FIOM",
      missionId,
      goal: "ENV = FIOM AND APPLY",
      place: "Machine envcfg applies · Living Device",
      truth: "CBZE still zeros · Living Device",
      blurb: "Law: MENVCFG — machine envcfg applies on Living Device.",
    };
  }
  if (missionId === "sf.senvc") {
    return {
      title: "SENVCFG apply CBZE",
      missionId,
      goal: "ENV = CBZE AND APPLY",
      place: "Supervisor envcfg applies · Living Device",
      truth: "FIOM still fences · Living Device",
      blurb: "Law: SENVCFG — supervisor envcfg applies on Living Device.",
    };
  }
  if (missionId === "sf.scount") {
    return {
      title: "SCOUNTEREN U-mode allow",
      missionId,
      goal: "OK = EN AND UMODE",
      place: "U-mode counter read allowed · Living Device",
      truth: "CY/TM/IR still bits · Living Device",
      blurb: "Law: SCOUNTEREN — U-mode counter read allowed on Living Device.",
    };
  }
  if (missionId === "sf.mcounth") {
    return {
      title: "MCOUNTEREN S-mode allow",
      missionId,
      goal: "OK = EN AND SMODE",
      place: "S-mode counter read allowed · Living Device",
      truth: "HPM still masks · Living Device",
      blurb: "Law: MCOUNTEREN — S-mode counter read allowed on Living Device.",
    };
  }
  if (missionId === "sf.minh") {
    return {
      title: "MCOUNTINHIBIT freeze",
      missionId,
      goal: "HOLD = INH AND TICK",
      place: "Inhibit freezes the counter · Living Device",
      truth: "CY/IR still bits · Living Device",
      blurb: "Law: MCOUNTINHIBIT — inhibit freezes the counter on Living Device.",
    };
  }

  if (missionId === "sf.meta") {
    return {
      title: "Meta-predictor table chooser",
      missionId,
      goal: "PICK = LOC OR GLB",
      place: "Chooser picks a table · Living Device",
      truth: "Hysteresis still sticks · Living Device",
      blurb: "Law: Meta predictor — chooser picks a table on Living Device.",
    };
  }
  if (missionId === "sf.conf") {
    return {
      title: "High-confidence predict use",
      missionId,
      goal: "USE = PRED AND HI",
      place: "High confidence uses the predict · Living Device",
      truth: "Override still stalls · Living Device",
      blurb: "Law: Confidence — high confidence uses the predict on Living Device.",
    };
  }
  if (missionId === "sf.nlu") {
    return {
      title: "NLU decoded uop count",
      missionId,
      goal: "N = UOP AND DEC",
      place: "Decoded uops are counted · Living Device",
      truth: "Macro still expands · Living Device",
      blurb: "Law: NLU — decoded uops are counted on Living Device.",
    };
  }
  if (missionId === "sf.awake") {
    return {
      title: "Wakeup tag broadcast match",
      missionId,
      goal: "RDY = TAG AND MATCH",
      place: "Broadcast tag match makes ready · Living Device",
      truth: "CAM still scans · Living Device",
      blurb: "Law: Wakeup — broadcast tag match makes ready on Living Device.",
    };
  }
  if (missionId === "sf.selq") {
    return {
      title: "Select-queue ready issue",
      missionId,
      goal: "ISS = RDY AND PORT",
      place: "Ready plus free port issues · Living Device",
      truth: "Age still ranks · Living Device",
      blurb: "Law: Select — ready plus free port issues on Living Device.",
    };
  }
  if (missionId === "sf.tageu") {
    return {
      title: "TAGE useful-bit keep",
      missionId,
      goal: "KEEP = U AND HIT",
      place: "Useful bit keeps the entry · Living Device",
      truth: "Allocate still steals · Living Device",
      blurb: "Law: TAGE useful — useful bit keeps the entry on Living Device.",
    };
  }
  if (missionId === "sf.btba") {
    return {
      title: "BTB allocate on taken miss",
      missionId,
      goal: "ALLOC = MISS AND TAKEN",
      place: "Taken miss allocates · Living Device",
      truth: "LRU still picks · Living Device",
      blurb: "Law: BTB allocate — taken miss allocates on Living Device.",
    };
  }
  if (missionId === "sf.cmw") {
    return {
      title: "Commit width head done",
      missionId,
      goal: "COM = HEAD AND DONE",
      place: "Head done commits · Living Device",
      truth: "In-order still forces · Living Device",
      blurb: "Law: Commit width — head done commits on Living Device.",
    };
  }

  if (missionId === "sf.mill") {
    return {
      title: "Miller multiplied Cgd",
      missionId,
      goal: "CM = CGD AND GAIN",
      place: "Gain multiplies Cgd · Living Device",
      truth: "Pole still splits · Living Device",
      blurb: "Law: Miller — gain multiplies Cgd on Living Device.",
    };
  }
  if (missionId === "sf.slew") {
    return {
      title: "Slew rate I over C",
      missionId,
      goal: "SR = I AND C",
      place: "Current into C sets slew · Living Device",
      truth: "Large-signal still limits · Living Device",
      blurb: "Law: Slew — current into C sets slew on Living Device.",
    };
  }
  if (missionId === "sf.ctle") {
    return {
      title: "CTLE high-freq equalize",
      missionId,
      goal: "EQ = HF AND CH",
      place: "High-freq boost equalizes the channel · Living Device",
      truth: "Peaking still trades · Living Device",
      blurb: "Law: CTLE — high-freq boost equalizes the channel on Living Device.",
    };
  }
  if (missionId === "sf.ffe") {
    return {
      title: "FFE pre-cursor TX shape",
      missionId,
      goal: "TX = TAP AND PRE",
      place: "Pre-cursor tap shapes TX · Living Device",
      truth: "Post-cursor still cancels · Living Device",
      blurb: "Law: FFE — pre-cursor tap shapes TX on Living Device.",
    };
  }
  if (missionId === "sf.dfe") {
    return {
      title: "DFE prior-bit subtract",
      missionId,
      goal: "SUB = PREV AND W",
      place: "Prior bit weighted subtract · Living Device",
      truth: "Error still propagates · Living Device",
      blurb: "Law: DFE — prior bit weighted subtract on Living Device.",
    };
  }
  if (missionId === "sf.cdr") {
    return {
      title: "CDR phase-detect lock",
      missionId,
      goal: "LOCK = EDGE AND PD",
      place: "Phase detect locks the clock · Living Device",
      truth: "Bang-bang still bangs · Living Device",
      blurb: "Law: CDR — phase detect locks the clock on Living Device.",
    };
  }
  if (missionId === "sf.termz") {
    return {
      title: "Termination match Z0",
      missionId,
      goal: "MATCH = Z0 AND RT",
      place: "Termination matches Z0 · Living Device",
      truth: "Reflection still rings · Living Device",
      blurb: "Law: Term Z — termination matches Z0 on Living Device.",
    };
  }
  if (missionId === "sf.rcd") {
    return {
      title: "RC delay product tau",
      missionId,
      goal: "TAU = R AND C",
      place: "R·C product sets delay · Living Device",
      truth: "Elmore still sums · Living Device",
      blurb: "Law: RC delay — R·C product sets delay on Living Device.",
    };
  }

  if (missionId === "sf.esp") {
    return {
      title: "Espresso ON/DC cover",
      missionId,
      goal: "COV = ON OR DC",
      place: "Cover uses ON and don't-cares · Living Device",
      truth: "Expand still grows · Living Device",
      blurb: "Law: Espresso — cover uses ON and don't-cares on Living Device.",
    };
  }
  if (missionId === "sf.bdd") {
    return {
      title: "BDD ordered-var node",
      missionId,
      goal: "NODE = VAR AND ORD",
      place: "Ordered var builds a node · Living Device",
      truth: "ROBDD still shares · Living Device",
      blurb: "Law: BDD — ordered var builds a node on Living Device.",
    };
  }
  if (missionId === "sf.sop") {
    return {
      title: "Sum-of-products OR",
      missionId,
      goal: "F = T1 OR T2",
      place: "Sum of products · Living Device",
      truth: "Minterm still lists · Living Device",
      blurb: "Law: SOP — sum of products on Living Device.",
    };
  }
  if (missionId === "sf.pos") {
    return {
      title: "Product-of-sums AND",
      missionId,
      goal: "F = C1 AND C2",
      place: "Product of sums · Living Device",
      truth: "Maxterm still lists · Living Device",
      blurb: "Law: POS — product of sums on Living Device.",
    };
  }
  if (missionId === "sf.dmx") {
    return {
      title: "Demux selected path",
      missionId,
      goal: "Y = D AND SEL",
      place: "Selected path gets data · Living Device",
      truth: "Decoder still steers · Living Device",
      blurb: "Law: Demux — selected path gets data on Living Device.",
    };
  }
  if (missionId === "sf.oh") {
    return {
      title: "One-hot exclusive check",
      missionId,
      goal: "OK = A XOR B",
      place: "Exactly one hot · Living Device",
      truth: "Invalid still traps · Living Device",
      blurb: "Law: One-hot — exactly one hot on Living Device.",
    };
  }
  if (missionId === "sf.gry") {
    return {
      title: "Gray adjacent-bit code",
      missionId,
      goal: "G = B0 XOR B1",
      place: "Adjacent codes differ by one · Living Device",
      truth: "Glitch still dies · Living Device",
      blurb: "Law: Gray — adjacent codes differ by one on Living Device.",
    };
  }
  if (missionId === "sf.ham") {
    return {
      title: "Hamming parity check",
      missionId,
      goal: "CHK = P XOR D",
      place: "Parity checks data · Living Device",
      truth: "Syndrome still locates · Living Device",
      blurb: "Law: Hamming — parity checks data on Living Device.",
    };
  }

  if (missionId === "sf.flitq") {
    return {
      title: "Flit queue enqueue",
      missionId,
      goal: "ENQ = FLIT AND SPACE",
      place: "Free slot enqueues the flit · Living Device",
      truth: "Depth still hides · Living Device",
      blurb: "Law: Flit queue — free slot enqueues the flit on Living Device.",
    };
  }
  if (missionId === "sf.sah") {
    return {
      title: "SA hold through body",
      missionId,
      goal: "HOLD = GNT AND BODY",
      place: "Grant held through body flits · Living Device",
      truth: "Tail still releases · Living Device",
      blurb: "Law: SA hold — grant held through body flits on Living Device.",
    };
  }
  if (missionId === "sf.vah") {
    return {
      title: "VA hold while keep",
      missionId,
      goal: "HOLD = ALLOC AND KEEP",
      place: "Allocated VC held while keep · Living Device",
      truth: "Tail still frees · Living Device",
      blurb: "Law: VA hold — allocated VC held while keep on Living Device.",
    };
  }
  if (missionId === "sf.xbarg") {
    return {
      title: "Crossbar port match",
      missionId,
      goal: "XBAR = IN AND OUT",
      place: "Matched ports connect · Living Device",
      truth: "Conflict still blocks · Living Device",
      blurb: "Law: Crossbar — matched ports connect on Living Device.",
    };
  }
  if (missionId === "sf.routet") {
    return {
      title: "Route table hit port",
      missionId,
      goal: "PORT = DST AND HIT",
      place: "Hit picks the output port · Living Device",
      truth: "Miss still floods · Living Device",
      blurb: "Law: Route table — hit picks the output port on Living Device.",
    };
  }
  if (missionId === "sf.inj") {
    return {
      title: "Network inject ready",
      missionId,
      goal: "INJ = PKT AND READY",
      place: "NI injects when ready · Living Device",
      truth: "Credit still admits · Living Device",
      blurb: "Law: Inject — NI injects when ready on Living Device.",
    };
  }
  if (missionId === "sf.ej") {
    return {
      title: "Local tail eject",
      missionId,
      goal: "EJECT = LOCAL AND TAIL",
      place: "Local tail ejects the packet · Living Device",
      truth: "Head still sets up · Living Device",
      blurb: "Law: Eject — local tail ejects the packet on Living Device.",
    };
  }
  if (missionId === "sf.ordr") {
    return {
      title: "Reorder buffer release",
      missionId,
      goal: "REL = SEQ AND BUF",
      place: "In-order seq releases the buffer · Living Device",
      truth: "OOO still arrives · Living Device",
      blurb: "Law: Reorder — in-order seq releases the buffer on Living Device.",
    };
  }

  if (missionId === "sf.mesio") {
    return {
      title: "MESI shared-to-owned store",
      missionId,
      goal: "OWN = SHARED AND STORE",
      place: "Store upgrades shared to owned · Living Device",
      truth: "Invalidate still fans · Living Device",
      blurb: "Law: MESI Owned — store upgrades shared to owned on Living Device.",
    };
  }
  if (missionId === "sf.moesif") {
    return {
      title: "MOESI forwarder snoop resp",
      missionId,
      goal: "RESP = FWD AND REQ",
      place: "Forwarder answers the snoop · Living Device",
      truth: "Dirty still shares · Living Device",
      blurb: "Law: MOESI Forward — forwarder answers the snoop on Living Device.",
    };
  }
  if (missionId === "sf.setd") {
    return {
      title: "Set-dueling policy pick",
      missionId,
      goal: "WIN = A OR B",
      place: "Dueling policies pick a winner · Living Device",
      truth: "Follower still copies · Living Device",
      blurb: "Law: Set duel — dueling policies pick a winner on Living Device.",
    };
  }
  if (missionId === "sf.hitum") {
    return {
      title: "Hit-under-miss progress",
      missionId,
      goal: "PROG = HIT AND MISS",
      place: "Hit proceeds under miss · Living Device",
      truth: "MSHR still tracks · Living Device",
      blurb: "Law: Hit-under-miss — hit proceeds under miss on Living Device.",
    };
  }
  if (missionId === "sf.filld") {
    return {
      title: "Fill last-beat done",
      missionId,
      goal: "DONE = DATA AND LAST",
      place: "Last beat completes the fill · Living Device",
      truth: "Critical-word still first · Living Device",
      blurb: "Law: Fill done — last beat completes the fill on Living Device.",
    };
  }
  if (missionId === "sf.dinv") {
    return {
      title: "Directory invalidate ack",
      missionId,
      goal: "ACK = DIR AND INV",
      place: "Invalidate is acked · Living Device",
      truth: "Sharers still fan · Living Device",
      blurb: "Law: Dir invalidate — invalidate is acked on Living Device.",
    };
  }
  if (missionId === "sf.prefn") {
    return {
      title: "Confident next prefetch",
      missionId,
      goal: "ISS = NEXT AND CONF",
      place: "Confident next issues · Living Device",
      truth: "Thrash still wastes · Living Device",
      blurb: "Law: Prefetch next — confident next issues on Living Device.",
    };
  }
  if (missionId === "sf.vicw") {
    return {
      title: "Dirty victim writeback",
      missionId,
      goal: "WB = DIRTY AND EVICT",
      place: "Dirty victim writes back · Living Device",
      truth: "Clean still drops · Living Device",
      blurb: "Law: Victim writeback — dirty victim writes back on Living Device.",
    };
  }

  if (missionId === "sf.cyc") {
    return {
      title: "CYCLE counter tick",
      missionId,
      goal: "INC = EN AND CLK",
      place: "Enabled cycle counter ticks · Living Device",
      truth: "Inhibit still freezes · Living Device",
      blurb: "Law: CYCLE — enabled cycle counter ticks on Living Device.",
    };
  }
  if (missionId === "sf.instr") {
    return {
      title: "INSTRET retire count",
      missionId,
      goal: "INC = RET AND EN",
      place: "Retired insn increments · Living Device",
      truth: "Trap still skips · Living Device",
      blurb: "Law: INSTRET — retired insn increments on Living Device.",
    };
  }
  if (missionId === "sf.timr") {
    return {
      title: "TIME CSR mtime read",
      missionId,
      goal: "VAL = MTIME AND RD",
      place: "CSR read returns mtime · Living Device",
      truth: "Platform still maps · Living Device",
      blurb: "Law: TIME — CSR read returns mtime on Living Device.",
    };
  }
  if (missionId === "sf.hpme") {
    return {
      title: "HPM event count",
      missionId,
      goal: "CNT = EVT AND EN",
      place: "Event with enable counts · Living Device",
      truth: "Event still selects · Living Device",
      blurb: "Law: HPM — event with enable counts on Living Device.",
    };
  }
  if (missionId === "sf.mhpme") {
    return {
      title: "MHPMEVENT select config",
      missionId,
      goal: "CFG = SEL AND EVT",
      place: "Event select configures HPM · Living Device",
      truth: "WARL still clamps · Living Device",
      blurb: "Law: MHPMEVENT — event select configures HPM on Living Device.",
    };
  }
  if (missionId === "sf.sscof") {
    return {
      title: "SSCOFPMF overflow IRQ",
      missionId,
      goal: "IRQ = OF AND IE",
      place: "Overflow with IE raises IRQ · Living Device",
      truth: "scountovf still sticky · Living Device",
      blurb: "Law: SSCOFPMF — overflow with IE raises IRQ on Living Device.",
    };
  }
  if (missionId === "sf.stcmp") {
    return {
      title: "STIMECMP timer compare",
      missionId,
      goal: "FIRE = TIME AND CMP",
      place: "Time meets compare fires · Living Device",
      truth: "mtimecmp still duals · Living Device",
      blurb: "Law: STIMECMP — time meets compare fires on Living Device.",
    };
  }
  if (missionId === "sf.mtime") {
    return {
      title: "mtime free-running advance",
      missionId,
      goal: "ADV = TICK AND RUN",
      place: "Free-running timer advances · Living Device",
      truth: "Memory-map still places · Living Device",
      blurb: "Law: mtime — free-running timer advances on Living Device.",
    };
  }

  if (missionId === "sf.wall") {
    return {
      title: "Wallace tree PP reduce",
      missionId,
      goal: "RED = PP AND CSA",
      place: "Partial products reduce in a tree · Living Device",
      truth: "Height still falls · Living Device",
      blurb: "Law: Wallace — partial products reduce in a tree on Living Device.",
    };
  }
  if (missionId === "sf.dadd") {
    return {
      title: "Dadda dot-height thin",
      missionId,
      goal: "THIN = DOT AND MAX",
      place: "Dots thin to max height · Living Device",
      truth: "Fewer still CSAs · Living Device",
      blurb: "Law: Dadda — dots thin to max height on Living Device.",
    };
  }
  if (missionId === "sf.hc") {
    return {
      title: "Han-Carlson hybrid prefix",
      missionId,
      goal: "C = G OR P",
      place: "Hybrid prefix forms carry · Living Device",
      truth: "Sparse still saves · Living Device",
      blurb: "Law: Han-Carlson — hybrid prefix forms carry on Living Device.",
    };
  }
  if (missionId === "sf.csa42") {
    return {
      title: "Carry-save 4:2 compressor",
      missionId,
      goal: "S = A⊕B⊕Cin; Cout compress",
      place: "Four bits compress toward two · Living Device",
      truth: "Wallace still stacks · Living Device",
      blurb: "Law: CSA 4:2 — four bits compress toward two on Living Device.",
    };
  }
  if (missionId === "sf.booth4") {
    return {
      title: "Booth radix-4 digit select",
      missionId,
      goal: "SEL = Y XOR Y2",
      place: "Overlapping bits select a digit · Living Device",
      truth: "Recode still halves · Living Device",
      blurb: "Law: Booth radix-4 — overlapping bits select a digit on Living Device.",
    };
  }
  if (missionId === "sf.arrm") {
    return {
      title: "Array-mul bit product",
      missionId,
      goal: "PP = AI AND BJ",
      place: "Bit product forms a PP · Living Device",
      truth: "Diagonal still shifts · Living Device",
      blurb: "Law: Array mul — bit product forms a PP on Living Device.",
    };
  }
  if (missionId === "sf.rest") {
    return {
      title: "Restoring-div trial quot",
      missionId,
      goal: "Q = R AND D",
      place: "Trial subtract sets quotient · Living Device",
      truth: "Restore still adds-back · Living Device",
      blurb: "Law: Restoring div — trial subtract sets quotient on Living Device.",
    };
  }
  if (missionId === "sf.tzc") {
    return {
      title: "Trailing-zero count arm",
      missionId,
      goal: "Z = LSB0 AND REST",
      place: "Count arms while LSB is clear · Living Device",
      truth: "CTZ still scans · Living Device",
      blurb: "Law: Trailing zero — count arms while LSB is clear on Living Device.",
    };
  }

  if (missionId === "sf.sqsh") {
    return {
      title: "Squash younger kill",
      missionId,
      goal: "KILL = MISP AND YOUNG",
      place: "Younger uops die on mispredict · Living Device",
      truth: "ROB still walks · Living Device",
      blurb: "Law: Squash — younger uops die on mispredict on Living Device.",
    };
  }
  if (missionId === "sf.renm") {
    return {
      title: "Rename arch-to-phys map",
      missionId,
      goal: "PHYS = ARCH AND FREE",
      place: "Arch maps to free phys · Living Device",
      truth: "RAT still updates · Living Device",
      blurb: "Law: Rename — arch maps to free phys on Living Device.",
    };
  }
  if (missionId === "sf.robc") {
    return {
      title: "ROB safe-head retire",
      missionId,
      goal: "RET = HEAD AND SAFE",
      place: "Safe head retires · Living Device",
      truth: "Exception still blocks · Living Device",
      blurb: "Law: ROB commit — safe head retires on Living Device.",
    };
  }
  if (missionId === "sf.iqs") {
    return {
      title: "IQ oldest-ready pick",
      missionId,
      goal: "PICK = RDY AND OLDEST",
      place: "Oldest ready wins IQ · Living Device",
      truth: "Age still ranks · Living Device",
      blurb: "Law: IQ select — oldest ready wins on Living Device.",
    };
  }
  if (missionId === "sf.alu2") {
    return {
      title: "Second ALU overflow",
      missionId,
      goal: "P2 = UOP AND P1BUSY",
      place: "Second ALU takes overflow · Living Device",
      truth: "Issue still width-limits · Living Device",
      blurb: "Law: ALU port2 — second ALU takes overflow on Living Device.",
    };
  }
  if (missionId === "sf.mulp") {
    return {
      title: "MUL free-pipe issue",
      missionId,
      goal: "ISS = MUL AND FREE",
      place: "Mul issues to free pipe · Living Device",
      truth: "Latency still pipelines · Living Device",
      blurb: "Law: MUL port — mul issues to a free pipe on Living Device.",
    };
  }
  if (missionId === "sf.divp") {
    return {
      title: "DIV idle start",
      missionId,
      goal: "GO = DIV AND IDLE",
      place: "Div starts when unit idle · Living Device",
      truth: "Long still stalls · Living Device",
      blurb: "Law: DIV port — div starts when unit idle on Living Device.",
    };
  }
  if (missionId === "sf.agen") {
    return {
      title: "AGEN base+offset EA",
      missionId,
      goal: "EA = BASE AND OFF",
      place: "Base plus offset forms EA · Living Device",
      truth: "Scale still shifts · Living Device",
      blurb: "Law: AGEN — base plus offset forms EA on Living Device.",
    };
  }

  if (missionId === "sf.vca") {
    return {
      title: "VC free-slot allocate",
      missionId,
      goal: "VC = REQ AND FREE",
      place: "Request wins free VC · Living Device",
      truth: "Credit still bounds · Living Device",
      blurb: "Law: VC alloc — request wins free VC on Living Device.",
    };
  }
  if (missionId === "sf.swa") {
    return {
      title: "Switch outport grant",
      missionId,
      goal: "GRANT = WIN AND OUTFREE",
      place: "Winner takes free outport · Living Device",
      truth: "SA still holds · Living Device",
      blurb: "Law: SW alloc — winner takes free outport on Living Device.",
    };
  }
  if (missionId === "sf.xbac") {
    return {
      title: "Crossbar matched xfer",
      missionId,
      goal: "XFER = IN AND MATCH",
      place: "Matched input crosses · Living Device",
      truth: "Grant still precedes · Living Device",
      blurb: "Law: Xbar connect — matched input crosses on Living Device.",
    };
  }
  if (missionId === "sf.headh") {
    return {
      title: "Head flit route start",
      missionId,
      goal: "ROUTE = HEAD AND VALID",
      place: "Head flit starts route · Living Device",
      truth: "VC still allocates · Living Device",
      blurb: "Law: Head flit — head flit starts route on Living Device.",
    };
  }
  if (missionId === "sf.bodyh") {
    return {
      title: "Body flit held path",
      missionId,
      goal: "PASS = BODY AND HOLD",
      place: "Body follows held path · Living Device",
      truth: "Head still locked · Living Device",
      blurb: "Law: Body flit — body follows held path on Living Device.",
    };
  }
  if (missionId === "sf.tailh") {
    return {
      title: "Tail flit resource free",
      missionId,
      goal: "FREE = TAIL AND DONE",
      place: "Tail frees held resources · Living Device",
      truth: "VC still returns · Living Device",
      blurb: "Law: Tail flit — tail frees held resources on Living Device.",
    };
  }
  if (missionId === "sf.credr") {
    return {
      title: "Credit empty-slot return",
      missionId,
      goal: "CRED = SLOT AND EMPTY",
      place: "Empty slot returns credit · Living Device",
      truth: "Inject still waits · Living Device",
      blurb: "Law: Credit return — empty slot returns credit on Living Device.",
    };
  }
  if (missionId === "sf.vcstl") {
    return {
      title: "Starved VC steal idle",
      missionId,
      goal: "STEAL = STARVE AND IDLE",
      place: "Starved flow steals idle VC · Living Device",
      truth: "Fairness still limits · Living Device",
      blurb: "Law: VC steal — starved flow steals idle VC on Living Device.",
    };
  }

  if (missionId === "sf.snpd") {
    return {
      title: "Snoop owner data supply",
      missionId,
      goal: "DATA = HIT AND OWNER",
      place: "Owner supplies snoop data · Living Device",
      truth: "Shared still silents · Living Device",
      blurb: "Law: Snoop data — owner supplies snoop data on Living Device.",
    };
  }
  if (missionId === "sf.invk") {
    return {
      title: "Local invalidate ack",
      missionId,
      goal: "ACK = INV AND LOCAL",
      place: "Local line acks invalidate · Living Device",
      truth: "Directory still waits · Living Device",
      blurb: "Law: Inv ack — local line acks invalidate on Living Device.",
    };
  }
  if (missionId === "sf.wbd") {
    return {
      title: "Dirty eviction writeback",
      missionId,
      goal: "WB = DIRTY AND EVICT",
      place: "Dirty eviction writes back · Living Device",
      truth: "Clean still skips · Living Device",
      blurb: "Law: WB data — dirty eviction writes back on Living Device.",
    };
  }
  if (missionId === "sf.filq") {
    return {
      title: "Miss fill-queue enqueue",
      missionId,
      goal: "ENQ = MISS AND SLOT",
      place: "Miss enqueues free fill slot · Living Device",
      truth: "Full still stalls · Living Device",
      blurb: "Law: Fill queue — miss enqueues free fill slot on Living Device.",
    };
  }
  if (missionId === "sf.l2h") {
    return {
      title: "L2 valid-tag hit",
      missionId,
      goal: "HIT = TAG AND VALID",
      place: "Matching valid tag hits L2 · Living Device",
      truth: "L1 still refills · Living Device",
      blurb: "Law: L2 hit — matching valid tag hits L2 on Living Device.",
    };
  }
  if (missionId === "sf.l2m") {
    return {
      title: "L2 request miss",
      missionId,
      goal: "MISS = REQ AND NOHIT",
      place: "Request with no hit is miss · Living Device",
      truth: "MSHR still allocates · Living Device",
      blurb: "Law: L2 miss — request with no hit is miss on Living Device.",
    };
  }
  if (missionId === "sf.msha") {
    return {
      title: "MSHR free-entry alloc",
      missionId,
      goal: "ALLOC = MISS AND FREE",
      place: "Miss takes free MSHR · Living Device",
      truth: "Coalesce still merges · Living Device",
      blurb: "Law: MSHR alloc — miss takes free MSHR on Living Device.",
    };
  }
  if (missionId === "sf.mfull") {
    return {
      title: "MSHR full miss stall",
      missionId,
      goal: "STALL = MISS AND FULL",
      place: "Full MSHR stalls new miss · Living Device",
      truth: "Free still unblocks · Living Device",
      blurb: "Law: MSHR full — full MSHR stalls new miss on Living Device.",
    };
  }

  if (missionId === "sf.asidf") {
    return {
      title: "ASID-matched TLB flush",
      missionId,
      goal: "FLUSH = ASID AND MATCH",
      place: "Matching ASID flushes TLB · Living Device",
      truth: "Global still survives · Living Device",
      blurb: "Law: ASID flush — matching ASID flushes TLB on Living Device.",
    };
  }
  if (missionId === "sf.tlbsf") {
    return {
      title: "Local SFENCE TLB invalidate",
      missionId,
      goal: "INV = SFENCE AND LOCAL",
      place: "Local SFENCE invalidates TLB · Living Device",
      truth: "ASID still filters · Living Device",
      blurb: "Law: TLB SFENCE — local SFENCE invalidates TLB on Living Device.",
    };
  }
  if (missionId === "sf.ecalu") {
    return {
      title: "User ecall trap to S",
      missionId,
      goal: "TRAP = ECALL AND UMODE",
      place: "User ecall traps to S · Living Device",
      truth: "sepc still captures · Living Device",
      blurb: "Law: ECALL U — user ecall traps to S on Living Device.",
    };
  }
  if (missionId === "sf.mretr") {
    return {
      title: "MRET prior-mode restore",
      missionId,
      goal: "REST = MRET AND MMODE",
      place: "mret restores prior mode · Living Device",
      truth: "mstatus still swaps · Living Device",
      blurb: "Law: MRET restore — mret restores prior mode on Living Device.",
    };
  }
  if (missionId === "sf.sretr") {
    return {
      title: "SRET prior-mode restore",
      missionId,
      goal: "REST = SRET AND SMODE",
      place: "sret restores prior mode · Living Device",
      truth: "sstatus still swaps · Living Device",
      blurb: "Law: SRET restore — sret restores prior mode on Living Device.",
    };
  }
  if (missionId === "sf.pmpr") {
    return {
      title: "PMP load allow check",
      missionId,
      goal: "OK = LOAD AND ALLOW",
      place: "PMP allows the load · Living Device",
      truth: "Fault still traps · Living Device",
      blurb: "Law: PMP read — PMP allows the load on Living Device.",
    };
  }
  if (missionId === "sf.pmpw") {
    return {
      title: "PMP store allow check",
      missionId,
      goal: "OK = STORE AND ALLOW",
      place: "PMP allows the store · Living Device",
      truth: "Fault still traps · Living Device",
      blurb: "Law: PMP write — PMP allows the store on Living Device.",
    };
  }
  if (missionId === "sf.satpm") {
    return {
      title: "SATP valid mode enable",
      missionId,
      goal: "VM = MODE AND VALID",
      place: "Valid mode enables VM · Living Device",
      truth: "Bare still disables · Living Device",
      blurb: "Law: SATP mode — valid mode enables VM on Living Device.",
    };
  }

  if (missionId === "sf.glitchf") {
    return {
      title: "Wide-pulse glitch filter",
      missionId,
      goal: "PASS = PULSE AND WIDE",
      place: "Only wide pulse passes · Living Device",
      truth: "Narrow still dies · Living Device",
      blurb: "Law: Glitch filter — only wide pulse passes on Living Device.",
    };
  }
  if (missionId === "sf.metas") {
    return {
      title: "Async-edge metastability",
      missionId,
      goal: "META = ASYNC AND EDGE",
      place: "Async near edge can metastable · Living Device",
      truth: "Synchronizer still chains · Living Device",
      blurb: "Law: Metastability — async near edge can metastable on Living Device.",
    };
  }
  if (missionId === "sf.drives") {
    return {
      title: "Strong-over-weak drive",
      missionId,
      goal: "WIN = STRONG AND WEAK",
      place: "Strong drive wins weak · Living Device",
      truth: "Contention still Xs · Living Device",
      blurb: "Law: Drive strength — strong drive wins weak on Living Device.",
    };
  }
  if (missionId === "sf.floatz") {
    return {
      title: "Disabled driver float Z",
      missionId,
      goal: "Z = EN AND OFF",
      place: "Disabled driver floats Z · Living Device",
      truth: "Pull still defines · Living Device",
      blurb: "Law: Float Z — disabled driver floats Z on Living Device.",
    };
  }
  if (missionId === "sf.pullw") {
    return {
      title: "Pull sets floating bus",
      missionId,
      goal: "LEVEL = ZBUS AND PULL",
      place: "Pull sets floating bus level · Living Device",
      truth: "Strong still overrides · Living Device",
      blurb: "Law: Pull weak — pull sets floating bus level on Living Device.",
    };
  }
  if (missionId === "sf.zprop") {
    return {
      title: "Z propagates through pass",
      missionId,
      goal: "OUTZ = INZ AND PASS",
      place: "Z propagates through pass · Living Device",
      truth: "Strong still blocks · Living Device",
      blurb: "Law: Z propagate — Z propagates through pass on Living Device.",
    };
  }
  if (missionId === "sf.contn") {
    return {
      title: "Opposing drives contend X",
      missionId,
      goal: "X = D0 AND D1",
      place: "Opposing drives contend to X · Living Device",
      truth: "Strength still resolves · Living Device",
      blurb: "Law: Contention — opposing drives contend to X on Living Device.",
    };
  }
  if (missionId === "sf.stren") {
    return {
      title: "Superior strength resolve",
      missionId,
      goal: "RES = SUP AND INF",
      place: "Superior strength resolves · Living Device",
      truth: "Equal still Xs · Living Device",
      blurb: "Law: Strength resolve — superior strength resolves on Living Device.",
    };
  }

  if (missionId === "sf.xyr") {
    return {
      title: "XY dimension-order turn",
      missionId,
      goal: "Y = DX AND DONE",
      place: "Y-turn after X done · Living Device",
      truth: "Deadlock still avoids · Living Device",
      blurb: "Law: XY route — Y-turn after X done on Living Device.",
    };
  }
  if (missionId === "sf.yxr") {
    return {
      title: "YX dimension-order turn",
      missionId,
      goal: "X = DY AND DONE",
      place: "X-turn after Y done · Living Device",
      truth: "XY still duals · Living Device",
      blurb: "Law: YX route — X-turn after Y done on Living Device.",
    };
  }
  if (missionId === "sf.escp") {
    return {
      title: "Blocked flow escape VC",
      missionId,
      goal: "USE = BLOCK AND ESC",
      place: "Blocked flow uses escape · Living Device",
      truth: "Deadlock still breaks · Living Device",
      blurb: "Law: Escape VC — blocked flow uses escape on Living Device.",
    };
  }
  if (missionId === "sf.date") {
    return {
      title: "Ring dateline VC1 force",
      missionId,
      goal: "VC1 = CROSS AND RING",
      place: "Ring dateline forces VC1 · Living Device",
      truth: "Wrap still crosses · Living Device",
      blurb: "Law: Dateline — ring dateline forces VC1 on Living Device.",
    };
  }
  if (missionId === "sf.ucast") {
    return {
      title: "Unicast dest match deliver",
      missionId,
      goal: "ONE = DST AND MATCH",
      place: "Single dest match delivers · Living Device",
      truth: "Multicast still fans · Living Device",
      blurb: "Law: Unicast — single dest match delivers on Living Device.",
    };
  }
  if (missionId === "sf.barack") {
    return {
      title: "All-arrive barrier ack",
      missionId,
      goal: "ACK = ARRIVE AND ALL",
      place: "All arrivals ack barrier · Living Device",
      truth: "Early still waits · Living Device",
      blurb: "Law: Barrier ack — all arrivals ack barrier on Living Device.",
    };
  }
  if (missionId === "sf.wrap") {
    return {
      title: "Torus edge wrap-around",
      missionId,
      goal: "WRAP = EDGE AND TORUS",
      place: "Torus edge wraps · Living Device",
      truth: "Mesh still stops · Living Device",
      blurb: "Law: Wrap-around — torus edge wraps on Living Device.",
    };
  }
  if (missionId === "sf.pktg") {
    return {
      title: "Aged starved packet prio",
      missionId,
      goal: "PRIO = AGE AND STARVE",
      place: "Aged starved packet gains prio · Living Device",
      truth: "Fairness still rises · Living Device",
      blurb: "Law: Packet age — aged starved packet gains prio on Living Device.",
    };
  }

  if (missionId === "sf.lsu2") {
    return {
      title: "LSU free-port issue",
      missionId,
      goal: "ISS = MEM AND FREE",
      place: "Mem uop issues to free LSU · Living Device",
      truth: "AGEN still feeds · Living Device",
      blurb: "Law: LSU port — mem uop issues to free LSU on Living Device.",
    };
  }
  if (missionId === "sf.brp") {
    return {
      title: "Branch free-port issue",
      missionId,
      goal: "ISS = BR AND FREE",
      place: "Branch issues to free BR unit · Living Device",
      truth: "Predict still early · Living Device",
      blurb: "Law: BR port — branch issues to free BR unit on Living Device.",
    };
  }
  if (missionId === "sf.dcp") {
    return {
      title: "Dcache tag-hit port",
      missionId,
      goal: "HIT = REQ AND TAG",
      place: "Dcache req with tag hit · Living Device",
      truth: "Miss still fills · Living Device",
      blurb: "Law: D$ port — dcache req with tag hit on Living Device.",
    };
  }
  if (missionId === "sf.icp") {
    return {
      title: "Icache fetch-hit line",
      missionId,
      goal: "LINE = FETCH AND HIT",
      place: "Icache fetch hit returns line · Living Device",
      truth: "Miss still stalls fetch · Living Device",
      blurb: "Law: I$ port — icache fetch hit returns line on Living Device.",
    };
  }
  if (missionId === "sf.fpup") {
    return {
      title: "FPU free-port issue",
      missionId,
      goal: "ISS = FP AND FREE",
      place: "FP uop issues to free FPU · Living Device",
      truth: "Latency still pipelines · Living Device",
      blurb: "Law: FPU port — fp uop issues to free FPU on Living Device.",
    };
  }
  if (missionId === "sf.ldf") {
    return {
      title: "Load store-match forward",
      missionId,
      goal: "FWD = LOAD AND MATCH",
      place: "Load forwards from matching store · Living Device",
      truth: "Age still orders · Living Device",
      blurb: "Law: Load forward — load forwards from matching store on Living Device.",
    };
  }
  if (missionId === "sf.pfq") {
    return {
      title: "Prefetch miss-queue enqueue",
      missionId,
      goal: "ENQ = MISS AND SLOT",
      place: "Miss enqueues free prefetch slot · Living Device",
      truth: "Full still drops · Living Device",
      blurb: "Law: Prefetch queue — miss enqueues free prefetch slot on Living Device.",
    };
  }
  if (missionId === "sf.stl2") {
    return {
      title: "Same-addr STLF hit",
      missionId,
      goal: "HIT = STORE AND SAME",
      place: "Store-to-load forward same addr · Living Device",
      truth: "Size still aligns · Living Device",
      blurb: "Law: STLF hit — store-to-load forward same addr on Living Device.",
    };
  }

  if (missionId === "sf.minr") {
    return {
      title: "Shortest-path dest pick",
      missionId,
      goal: "PICK = DST AND SHORT",
      place: "Shortest path toward dest · Living Device",
      truth: "Adaptive still detours · Living Device",
      blurb: "Law: Min route — shortest path toward dest on Living Device.",
    };
  }
  if (missionId === "sf.holb") {
    return {
      title: "Head-of-line tail stall",
      missionId,
      goal: "STALL = HEAD AND BLOCK",
      place: "Head-of-line blocks tail · Living Device",
      truth: "VOQ still splits · Living Device",
      blurb: "Law: HOL block — head-of-line blocks tail on Living Device.",
    };
  }
  if (missionId === "sf.west") {
    return {
      title: "Negative-dx west pick",
      missionId,
      goal: "W = DXNEG AND ROUTE",
      place: "Negative dx picks west · Living Device",
      truth: "East still duals · Living Device",
      blurb: "Law: West turn — negative dx picks west on Living Device.",
    };
  }
  if (missionId === "sf.nrth") {
    return {
      title: "Positive-dy north pick",
      missionId,
      goal: "N = DYPOS AND ROUTE",
      place: "Positive dy picks north · Living Device",
      truth: "South still duals · Living Device",
      blurb: "Law: North turn — positive dy picks north on Living Device.",
    };
  }
  if (missionId === "sf.adpt") {
    return {
      title: "Congestion alt detour",
      missionId,
      goal: "DET = CONG AND ALT",
      place: "Congestion detours on alt · Living Device",
      truth: "Minimal still preferred · Living Device",
      blurb: "Law: Adaptive route — congestion detours on alt on Living Device.",
    };
  }
  if (missionId === "sf.vali") {
    return {
      title: "Valiant random intermediate",
      missionId,
      goal: "VIA = RAND AND DST",
      place: "Random intermediate then dest · Living Device",
      truth: "Load still balances · Living Device",
      blurb: "Law: Valiant route — random intermediate then dest on Living Device.",
    };
  }
  if (missionId === "sf.hopc") {
    return {
      title: "Max hop-count drop",
      missionId,
      goal: "DROP = HOP AND MAX",
      place: "Hop count at max drops · Living Device",
      truth: "TTL still mirrors · Living Device",
      blurb: "Law: Hop count — hop count at max drops on Living Device.",
    };
  }
  if (missionId === "sf.turnc") {
    return {
      title: "Allowed turn-pair pass",
      missionId,
      goal: "OK = FROM AND TO",
      place: "Allowed turn pair passes · Living Device",
      truth: "Forbidden still deadlocks · Living Device",
      blurb: "Law: Turn model — allowed turn pair passes on Living Device.",
    };
  }

  if (missionId === "sf.wfi") {
    return {
      title: "WFI idle IRQ wake",
      missionId,
      goal: "WAKE = IDLE AND IRQ",
      place: "Idle waits until IRQ wakes · Living Device",
      truth: "Power still drops · Living Device",
      blurb: "Law: WFI wake — idle waits until IRQ wakes on Living Device.",
    };
  }
  if (missionId === "sf.vmf") {
    return {
      title: "VM fence translation sync",
      missionId,
      goal: "SYNC = FENCE AND VM",
      place: "Fence syncs VM translations · Living Device",
      truth: "TLB still flushes · Living Device",
      blurb: "Law: VM fence — fence syncs VM translations on Living Device.",
    };
  }
  if (missionId === "sf.pmpx") {
    return {
      title: "PMP execute allow check",
      missionId,
      goal: "OK = FETCH AND XOK",
      place: "PMP allows execute · Living Device",
      truth: "Fault still traps · Living Device",
      blurb: "Law: PMP exec — PMP allows execute on Living Device.",
    };
  }
  if (missionId === "sf.pmpc") {
    return {
      title: "PMP CFG lock hold",
      missionId,
      goal: "HOLD = CFG AND LOCK",
      place: "Locked CFG holds · Living Device",
      truth: "Unlock still needs reset · Living Device",
      blurb: "Law: PMP cfg lock — locked CFG holds on Living Device.",
    };
  }
  if (missionId === "sf.henvc") {
    return {
      title: "HENVCFG V-mode apply",
      missionId,
      goal: "APPLY = HENV AND V",
      place: "HENVCFG applies in V-mode · Living Device",
      truth: "HS still configures · Living Device",
      blurb: "Law: HENVCFG — HENVCFG applies in V-mode on Living Device.",
    };
  }
  if (missionId === "sf.mtimeh") {
    return {
      title: "mtime high-word carry",
      missionId,
      goal: "HIGH = LOW AND CARRY",
      place: "Low wrap advances high · Living Device",
      truth: "RV32 still splits · Living Device",
      blurb: "Law: mtimeh — low wrap advances high on Living Device.",
    };
  }
  if (missionId === "sf.mstat") {
    return {
      title: "MSTATUS MIE take pending",
      missionId,
      goal: "TAKE = MIE AND PEND",
      place: "Global MIE takes pending · Living Device",
      truth: "MPIE still saves · Living Device",
      blurb: "Law: MSTATUS MIE — global MIE takes pending on Living Device.",
    };
  }
  if (missionId === "sf.mepcr") {
    return {
      title: "MEPC trap PC save",
      missionId,
      goal: "SAVE = TRAP AND PC",
      place: "Trap saves PC to mepc · Living Device",
      truth: "mret still restores · Living Device",
      blurb: "Law: MEPC save — trap saves PC to mepc on Living Device.",
    };
  }

  if (missionId === "sf.llsc") {
    return {
      title: "LL/SC reservation pair",
      missionId,
      goal: "PAIR = LR AND SC",
      place: "Linked load pairs with SC · Living Device",
      truth: "Monitor still arms · Living Device",
      blurb: "Law: LL/SC pair — linked load pairs with SC on Living Device.",
    };
  }
  if (missionId === "sf.scfl") {
    return {
      title: "SC reservation-lost fail",
      missionId,
      goal: "FAIL = SC AND LOST",
      place: "SC fails when reservation lost · Living Device",
      truth: "Snoop still clears · Living Device",
      blurb: "Law: SC fail — SC fails when reservation lost on Living Device.",
    };
  }
  if (missionId === "sf.amoa") {
    return {
      title: "AMO atomic add update",
      missionId,
      goal: "SUM = AMO AND ADD",
      place: "Atomic add updates memory · Living Device",
      truth: "RMW still locks · Living Device",
      blurb: "Law: AMO add — atomic add updates memory on Living Device.",
    };
  }
  if (missionId === "sf.amos") {
    return {
      title: "AMO atomic swap old",
      missionId,
      goal: "OLD = AMO AND SWAP",
      place: "Atomic swap returns old · Living Device",
      truth: "Exchange still atomic · Living Device",
      blurb: "Law: AMO swap — atomic swap returns old on Living Device.",
    };
  }
  if (missionId === "sf.excl") {
    return {
      title: "LR exclusive monitor arm",
      missionId,
      goal: "MON = LR AND ADDR",
      place: "LR arms exclusive monitor · Living Device",
      truth: "Size still granules · Living Device",
      blurb: "Law: Exclusive mon — LR arms exclusive monitor on Living Device.",
    };
  }
  if (missionId === "sf.rawr") {
    return {
      title: "Read-after-write hazard",
      missionId,
      goal: "HAZ = WRITE AND READ",
      place: "Read-after-write hazards · Living Device",
      truth: "Forward still helps · Living Device",
      blurb: "Law: RAW hazard — read-after-write hazards on Living Device.",
    };
  }
  if (missionId === "sf.warw") {
    return {
      title: "Write-after-read hazard",
      missionId,
      goal: "HAZ = READ AND WRITE",
      place: "Write-after-read hazards · Living Device",
      truth: "Antidependence still names · Living Device",
      blurb: "Law: WAR hazard — write-after-read hazards on Living Device.",
    };
  }
  if (missionId === "sf.waww") {
    return {
      title: "Write-after-write hazard",
      missionId,
      goal: "HAZ = W1 AND W2",
      place: "Write-after-write hazards · Living Device",
      truth: "Last still wins · Living Device",
      blurb: "Law: WAW hazard — write-after-write hazards on Living Device.",
    };
  }

  if (missionId === "sf.cons") {
    return {
      title: "Consensus term form",
      missionId,
      goal: "C = A AND B",
      place: "Consensus term from A and B · Living Device",
      truth: "Tautology still drops · Living Device",
      blurb: "Law: Consensus — consensus term from A and B on Living Device.",
    };
  }
  if (missionId === "sf.prim") {
    return {
      title: "Prime maximal implicant",
      missionId,
      goal: "PRIME = IMP AND MAX",
      place: "Maximal implicant is prime · Living Device",
      truth: "Essential still forces · Living Device",
      blurb: "Law: Prime imp — maximal implicant is prime on Living Device.",
    };
  }
  if (missionId === "sf.ess") {
    return {
      title: "Essential prime cover",
      missionId,
      goal: "ESS = PRIME AND ONLY",
      place: "Only cover makes essential · Living Device",
      truth: "Petrick still finishes · Living Device",
      blurb: "Law: Essential — only cover makes essential on Living Device.",
    };
  }
  if (missionId === "sf.petr") {
    return {
      title: "Petrick product-of-sums",
      missionId,
      goal: "PROD = COL AND ROW",
      place: "Petrick product of sums · Living Device",
      truth: "Expand still multiplies · Living Device",
      blurb: "Law: Petrick — Petrick product of sums on Living Device.",
    };
  }
  if (missionId === "sf.cov2") {
    return {
      title: "Minimal ON-set cover",
      missionId,
      goal: "COVER = ON AND MIN",
      place: "Minimal cover hits ON-set · Living Device",
      truth: "DC still free · Living Device",
      blurb: "Law: Cover min — minimal cover hits ON-set on Living Device.",
    };
  }
  if (missionId === "sf.impl") {
    return {
      title: "Cube implies function",
      missionId,
      goal: "IMP = CUBE AND F",
      place: "Cube implies F · Living Device",
      truth: "Prime still maximises · Living Device",
      blurb: "Law: Implicant — cube implies F on Living Device.",
    };
  }
  if (missionId === "sf.qexp") {
    return {
      title: "Quine adjacent combine",
      missionId,
      goal: "COMB = M1 AND M2",
      place: "Adjacent minterms combine · Living Device",
      truth: "Distance-1 still merges · Living Device",
      blurb: "Law: Quine expand — adjacent minterms combine on Living Device.",
    };
  }
  if (missionId === "sf.ucov") {
    return {
      title: "Unate cover valid",
      missionId,
      goal: "OK = UNATE AND COVER",
      place: "Unate cover is valid · Living Device",
      truth: "Binate still branches · Living Device",
      blurb: "Law: Unate cover — unate cover is valid on Living Device.",
    };
  }

  if (missionId === "sf.tsu") {
    return {
      title: "Setup early-D meet",
      missionId,
      goal: "OK = D AND EARLY",
      place: "D stable early meets setup · Living Device",
      truth: "Path still steals · Living Device",
      blurb: "Law: Setup time — D stable early meets setup on Living Device.",
    };
  }
  if (missionId === "sf.thld") {
    return {
      title: "Hold late-D meet",
      missionId,
      goal: "OK = D AND LATE",
      place: "D holds late after edge · Living Device",
      truth: "Fast path still races · Living Device",
      blurb: "Law: Hold time — D holds late after edge on Living Device.",
    };
  }
  if (missionId === "sf.tcq") {
    return {
      title: "Clock-to-Q delay",
      missionId,
      goal: "CQ = CLK AND Q",
      place: "Q updates after clk-to-Q · Living Device",
      truth: "Setup still budgets · Living Device",
      blurb: "Law: Clk-to-Q — Q updates after clk-to-Q on Living Device.",
    };
  }
  if (missionId === "sf.jitt") {
    return {
      title: "Edge noise jitter",
      missionId,
      goal: "JIT = EDGE AND NOISE",
      place: "Noise moves edge into jitter · Living Device",
      truth: "Uncertainty still budgets · Living Device",
      blurb: "Law: Jitter — noise moves edge into jitter on Living Device.",
    };
  }
  if (missionId === "sf.cdc") {
    return {
      title: "Cross-domain sync need",
      missionId,
      goal: "SYNC = SRC AND DST",
      place: "Cross-domain needs sync · Living Device",
      truth: "Metastability still risks · Living Device",
      blurb: "Law: CDC sync — cross-domain needs sync on Living Device.",
    };
  }
  if (missionId === "sf.pw") {
    return {
      title: "Minimum pulse width",
      missionId,
      goal: "OK = PULSE AND WIDE",
      place: "Pulse meets min width · Living Device",
      truth: "Glitch still fails · Living Device",
      blurb: "Law: Pulse width — pulse meets min width on Living Device.",
    };
  }
  if (missionId === "sf.asyn") {
    return {
      title: "Async input filter clean",
      missionId,
      goal: "CLEAN = ASYNC AND FILT",
      place: "Filter cleans async · Living Device",
      truth: "Bounce still rings · Living Device",
      blurb: "Law: Async filter — filter cleans async on Living Device.",
    };
  }
  if (missionId === "sf.retim") {
    return {
      title: "Retiming balance path",
      missionId,
      goal: "BAL = LOGIC AND MOVE",
      place: "Move regs balances path · Living Device",
      truth: "Period still drops · Living Device",
      blurb: "Law: Retiming — move regs balances path on Living Device.",
    };
  }

  if (missionId === "sf.sth") {
    return {
      title: "Negative-dy south pick",
      missionId,
      goal: "S = DYNEG AND ROUTE",
      place: "Negative dy picks south · Living Device",
      truth: "North still duals · Living Device",
      blurb: "Law: South turn — negative dy picks south on Living Device.",
    };
  }
  if (missionId === "sf.est") {
    return {
      title: "Positive-dx east pick",
      missionId,
      goal: "E = DXPOS AND ROUTE",
      place: "Positive dx picks east · Living Device",
      truth: "West still duals · Living Device",
      blurb: "Law: East turn — positive dx picks east on Living Device.",
    };
  }
  if (missionId === "sf.vcz") {
    return {
      title: "VC0 class request",
      missionId,
      goal: "VC0 = REQ AND CLASS0",
      place: "Class-0 request takes VC0 · Living Device",
      truth: "Escape still prefers · Living Device",
      blurb: "Law: VC0 class — class-0 request takes VC0 on Living Device.",
    };
  }
  if (missionId === "sf.vco") {
    return {
      title: "VC1 class request",
      missionId,
      goal: "VC1 = REQ AND CLASS1",
      place: "Class-1 request takes VC1 · Living Device",
      truth: "Dateline still upgrades · Living Device",
      blurb: "Law: VC1 class — class-1 request takes VC1 on Living Device.",
    };
  }
  if (missionId === "sf.cthru") {
    return {
      title: "Cut-through head forward",
      missionId,
      goal: "FWD = HEAD AND FREE",
      place: "Head forwards before tail · Living Device",
      truth: "Store-and-forward still waits · Living Device",
      blurb: "Law: Cut-through — head forwards before tail on Living Device.",
    };
  }
  if (missionId === "sf.ageq") {
    return {
      title: "Oldest packet front",
      missionId,
      goal: "FRONT = PKT AND OLD",
      place: "Oldest packet to front · Living Device",
      truth: "Fairness still rises · Living Device",
      blurb: "Law: Age queue — oldest packet to front on Living Device.",
    };
  }
  if (missionId === "sf.priq") {
    return {
      title: "High-prio ready win",
      missionId,
      goal: "WIN = HI AND READY",
      place: "High-prio ready wins · Living Device",
      truth: "Age still backs · Living Device",
      blurb: "Law: Prio queue — high-prio ready wins on Living Device.",
    };
  }
  if (missionId === "sf.wh") {
    return {
      title: "Wormhole flit pipeline",
      missionId,
      goal: "PIPE = FLIT AND HOLD",
      place: "Flits pipe while path held · Living Device",
      truth: "Virtual cut-through still buffers · Living Device",
      blurb: "Law: Wormhole — flits pipe while path held on Living Device.",
    };
  }

  if (missionId === "sf.ha") {
    return {
      title: "Half-adder sum bit",
      missionId,
      goal: "S = A XOR B",
      place: "Sum bit from A and B · Living Device",
      truth: "Carry still ANDs · Living Device",
      blurb: "Law: Half adder — sum bit from A and B on Living Device.",
    };
  }
  if (missionId === "sf.fa2") {
    return {
      title: "Full-adder carry out",
      missionId,
      goal: "Cout = A AND Cin",
      place: "Carry when A and Cin · Living Device",
      truth: "Majority still forms Cout · Living Device",
      blurb: "Law: Full adder — carry when A and Cin on Living Device.",
    };
  }
  if (missionId === "sf.rca") {
    return {
      title: "Ripple-carry stage",
      missionId,
      goal: "Co = Ci AND Gi",
      place: "Stage carry ripples · Living Device",
      truth: "Delay still grows · Living Device",
      blurb: "Law: Ripple carry — stage carry ripples on Living Device.",
    };
  }
  if (missionId === "sf.cla2") {
    return {
      title: "Look-ahead carry form",
      missionId,
      goal: "C = G OR P",
      place: "Look-ahead carry from G or P · Living Device",
      truth: "Group still prefixes · Living Device",
      blurb: "Law: CLA carry — look-ahead carry from G or P on Living Device.",
    };
  }
  if (missionId === "sf.mux4") {
    return {
      title: "4:1 selected data",
      missionId,
      goal: "Y = D AND SEL",
      place: "Selected data passes · Living Device",
      truth: "Decode still steers · Living Device",
      blurb: "Law: Mux4 — selected data passes on Living Device.",
    };
  }
  if (missionId === "sf.dec3") {
    return {
      title: "Enabled decode line",
      missionId,
      goal: "Y = EN AND A",
      place: "Enabled address line fires · Living Device",
      truth: "One-hot still guarantees · Living Device",
      blurb: "Law: Decoder — enabled address line fires on Living Device.",
    };
  }
  if (missionId === "sf.enc4") {
    return {
      title: "Priority encode highest",
      missionId,
      goal: "A = I AND HI",
      place: "Highest active input encodes · Living Device",
      truth: "Priority still ranks · Living Device",
      blurb: "Law: Encoder — highest active input encodes on Living Device.",
    };
  }
  if (missionId === "sf.absv") {
    return {
      title: "Absolute-value negate",
      missionId,
      goal: "ABS = NEG AND X",
      place: "Negate when sign set · Living Device",
      truth: "Two's still complements · Living Device",
      blurb: "Law: Abs value — negate when sign set on Living Device.",
    };
  }

  if (missionId === "sf.lsq") {
    return {
      title: "LSQ free-slot enqueue",
      missionId,
      goal: "ENQ = LD AND SLOT",
      place: "Load enters free LSQ slot · Living Device",
      truth: "Address still waits · Living Device",
      blurb: "Law: LSQ enqueue — load enters free LSQ slot on Living Device.",
    };
  }
  if (missionId === "sf.stq") {
    return {
      title: "STQ free-slot enqueue",
      missionId,
      goal: "ENQ = ST AND SLOT",
      place: "Store enters free STQ slot · Living Device",
      truth: "Commit still drains · Living Device",
      blurb: "Law: STQ enqueue — store enters free STQ slot on Living Device.",
    };
  }
  if (missionId === "sf.iqf") {
    return {
      title: "IQ full dispatch stall",
      missionId,
      goal: "STALL = DISP AND FULL",
      place: "Full IQ stalls dispatch · Living Device",
      truth: "Select still drains · Living Device",
      blurb: "Law: IQ full — full IQ stalls dispatch on Living Device.",
    };
  }
  if (missionId === "sf.robn") {
    return {
      title: "ROB full dispatch stall",
      missionId,
      goal: "STALL = DISP AND FULL",
      place: "Full ROB stalls dispatch · Living Device",
      truth: "Retire still frees · Living Device",
      blurb: "Law: ROB full — full ROB stalls dispatch on Living Device.",
    };
  }
  if (missionId === "sf.byp2") {
    return {
      title: "Bypass producer feed",
      missionId,
      goal: "FWD = PROD AND NEED",
      place: "Producer feeds needy consumer · Living Device",
      truth: "RF still lags · Living Device",
      blurb: "Law: Bypass — producer feeds needy consumer on Living Device.",
    };
  }
  if (missionId === "sf.kill2") {
    return {
      title: "Kill younger on bad",
      missionId,
      goal: "KILL = BAD AND YOUNG",
      place: "Bad event kills younger · Living Device",
      truth: "Squash still walks · Living Device",
      blurb: "Law: Kill younger — bad event kills younger on Living Device.",
    };
  }
  if (missionId === "sf.stal2") {
    return {
      title: "Hazard pipe stall",
      missionId,
      goal: "STALL = HAZ AND PIPE",
      place: "Hazard stalls the pipe · Living Device",
      truth: "Bubble still inserts · Living Device",
      blurb: "Law: Pipe stall — hazard stalls the pipe on Living Device.",
    };
  }
  if (missionId === "sf.flsh2") {
    return {
      title: "Mispredict pipe flush",
      missionId,
      goal: "FLUSH = MISP AND PIPE",
      place: "Mispredict flushes pipe · Living Device",
      truth: "Redirect still fetches · Living Device",
      blurb: "Law: Pipe flush — mispredict flushes pipe on Living Device.",
    };
  }

  if (missionId === "sf.bne2") {
    return {
      title: "BNE take gate",
      missionId,
      goal: "TAKE = EQ_N AND EN",
      place: "Not-equal branch fires · Living Device",
      truth: "EQ still inverts · Living Device",
      blurb: "Law: BNE take — not-equal branch fires on Living Device.",
    };
  }
  if (missionId === "sf.blt2") {
    return {
      title: "BLT take gate",
      missionId,
      goal: "TAKE = LT AND EN",
      place: "Less-than branch fires · Living Device",
      truth: "SLT still feeds · Living Device",
      blurb: "Law: BLT take — less-than branch fires on Living Device.",
    };
  }
  if (missionId === "sf.aluctl") {
    return {
      title: "ALU funct control",
      missionId,
      goal: "OP = F3 AND DEC",
      place: "Funct selects ALU op · Living Device",
      truth: "Opcode still qualifies · Living Device",
      blurb: "Law: ALU control — funct selects ALU op on Living Device.",
    };
  }
  if (missionId === "sf.jtar") {
    return {
      title: "Jump target select",
      missionId,
      goal: "TGT = J AND BASE",
      place: "Jump uses base target · Living Device",
      truth: "PC still adds · Living Device",
      blurb: "Law: Jump target — jump uses base target on Living Device.",
    };
  }
  if (missionId === "sf.ldsext") {
    return {
      title: "Load sign-extend enable",
      missionId,
      goal: "SEXT = LD AND SIGN",
      place: "Signed load extends · Living Device",
      truth: "LB/LH still differ · Living Device",
      blurb: "Law: Load sext — signed load extends on Living Device.",
    };
  }
  if (missionId === "sf.stbe") {
    return {
      title: "Store byte-enable",
      missionId,
      goal: "BE = ST AND MASK",
      place: "Store enables byte lane · Living Device",
      truth: "SB/SH still mask · Living Device",
      blurb: "Law: Store BE — store enables byte lane on Living Device.",
    };
  }
  if (missionId === "sf.pchk") {
    return {
      title: "Privilege access check",
      missionId,
      goal: "OK = PRIV AND EN",
      place: "Privilege allows access · Living Device",
      truth: "U-mode still faults · Living Device",
      blurb: "Law: Priv check — privilege allows access on Living Device.",
    };
  }
  if (missionId === "sf.trapg") {
    return {
      title: "Exception trap gate",
      missionId,
      goal: "TRAP = EXC AND IE",
      place: "Exception takes when enabled · Living Device",
      truth: "Cause still latches · Living Device",
      blurb: "Law: Trap gate — exception takes when enabled on Living Device.",
    };
  }

  if (missionId === "sf.odor") {
    return {
      title: "Open-drain wired-OR",
      missionId,
      goal: "BUS = A_OD OR B_OD",
      place: "Either OD pulls bus · Living Device",
      truth: "Pull-up still restores · Living Device",
      blurb: "Law: Open-drain OR — either OD pulls bus on Living Device.",
    };
  }
  if (missionId === "sf.wand") {
    return {
      title: "Wired-AND net",
      missionId,
      goal: "NET = A AND B",
      place: "Wired net needs both high · Living Device",
      truth: "Open-collector still sinks · Living Device",
      blurb: "Law: Wired-AND — wired net needs both high on Living Device.",
    };
  }
  if (missionId === "sf.pup") {
    return {
      title: "Pull-up float raise",
      missionId,
      goal: "HI = FLOAT AND PU",
      place: "Pull-up raises floating net · Living Device",
      truth: "Z still needs bias · Living Device",
      blurb: "Law: Pull-up — pull-up raises floating net on Living Device.",
    };
  }
  if (missionId === "sf.pdn") {
    return {
      title: "Pull-down float sink",
      missionId,
      goal: "LO = FLOAT AND PD",
      place: "Pull-down sinks floating net · Living Device",
      truth: "Idle still needs ground · Living Device",
      blurb: "Law: Pull-down — pull-down sinks floating net on Living Device.",
    };
  }
  if (missionId === "sf.hiz2") {
    return {
      title: "Hi-Z driver disable",
      missionId,
      goal: "Z = EN_N AND DRV",
      place: "Disabled driver floats · Living Device",
      truth: "Enable still gates · Living Device",
      blurb: "Law: Hi-Z disable — disabled driver floats on Living Device.",
    };
  }
  if (missionId === "sf.str0") {
    return {
      title: "Strong-0 over weak-1",
      missionId,
      goal: "WIN = S0 AND W1",
      place: "Strong-0 beats weak-1 · Living Device",
      truth: "Strength still orders · Living Device",
      blurb: "Law: Strong-0 win — strong-0 beats weak-1 on Living Device.",
    };
  }
  if (missionId === "sf.xdet") {
    return {
      title: "Contention X detect",
      missionId,
      goal: "X = A AND B",
      place: "Opposing drives make X · Living Device",
      truth: "Resolve still fails · Living Device",
      blurb: "Law: X detect — opposing drives make X on Living Device.",
    };
  }
  if (missionId === "sf.keep2") {
    return {
      title: "Bus keeper hold",
      missionId,
      goal: "KEEP = BUS AND HOLD",
      place: "Keeper holds last level · Living Device",
      truth: "Weak still holds · Living Device",
      blurb: "Law: Bus keeper — keeper holds last level on Living Device.",
    };
  }

  if (missionId === "sf.wbfill") {
    return {
      title: "Write-buffer free fill",
      missionId,
      goal: "ENQ = ST AND SLOT",
      place: "Store enters free write-buffer slot · Living Device",
      truth: "Drain still retires · Living Device",
      blurb: "Law: WBUF fill — store enters free write-buffer slot on Living Device.",
    };
  }
  if (missionId === "sf.vicb") {
    return {
      title: "Dirty victim writeback",
      missionId,
      goal: "WB = EVICT AND DIRTY",
      place: "Dirty victim needs writeback · Living Device",
      truth: "Clean still drops · Living Device",
      blurb: "Law: Victim buffer — dirty victim needs writeback on Living Device.",
    };
  }
  if (missionId === "sf.dirinv") {
    return {
      title: "Directory sharer invalidate",
      missionId,
      goal: "INV = GETM AND SHARER",
      place: "GetM invalidates sharers · Living Device",
      truth: "Exclusive still upgrades · Living Device",
      blurb: "Law: Directory invalidate — GetM invalidates sharers on Living Device.",
    };
  }
  if (missionId === "sf.mesi2") {
    return {
      title: "MESI snoop keep Shared",
      missionId,
      goal: "SHARE = HIT AND SNOOP",
      place: "Snoop hit keeps Shared · Living Device",
      truth: "Modified still writebacks · Living Device",
      blurb: "Law: MESI share — snoop hit keeps Shared on Living Device.",
    };
  }
  if (missionId === "sf.plru2") {
    return {
      title: "PLRU full-set victim",
      missionId,
      goal: "VICTIM = MISS AND FULL",
      place: "Full set picks PLRU victim · Living Device",
      truth: "Tree still updates · Living Device",
      blurb: "Law: PLRU victim — full set picks PLRU victim on Living Device.",
    };
  }
  if (missionId === "sf.mshr2") {
    return {
      title: "MSHR same-line merge",
      missionId,
      goal: "MERGE = MISS AND SAME",
      place: "Same-line miss merges MSHR · Living Device",
      truth: "Primary still allocates · Living Device",
      blurb: "Law: MSHR merge — same-line miss merges MSHR on Living Device.",
    };
  }
  if (missionId === "sf.pref2") {
    return {
      title: "Stride prefetch issue",
      missionId,
      goal: "ISSUE = STRIDE AND TRAIN",
      place: "Trained stride issues prefetch · Living Device",
      truth: "Confidence still gates · Living Device",
      blurb: "Law: Prefetch issue — trained stride issues prefetch on Living Device.",
    };
  }
  if (missionId === "sf.tlb2") {
    return {
      title: "TLB miss page walk",
      missionId,
      goal: "WALK = LOOKUP AND MISS",
      place: "TLB miss starts page walk · Living Device",
      truth: "PTE still loads · Living Device",
      blurb: "Law: TLB miss walk — TLB miss starts page walk on Living Device.",
    };
  }

  if (missionId === "sf.skid2") {
    return {
      title: "Skid buffer hold",
      missionId,
      goal: "HOLD = VALID AND STALL",
      place: "Skid holds accepted beat · Living Device",
      truth: "Ready still deasserts · Living Device",
      blurb: "Law: Skid hold — skid holds accepted beat on Living Device.",
    };
  }
  if (missionId === "sf.crd2") {
    return {
      title: "Credit forward go",
      missionId,
      goal: "GO = CRED AND REQ",
      place: "Credit allows forward · Living Device",
      truth: "Return still frees · Living Device",
      blurb: "Law: Credit go — credit allows forward on Living Device.",
    };
  }
  if (missionId === "sf.rr2") {
    return {
      title: "Round-robin turn grant",
      missionId,
      goal: "GRANT = A AND TURN",
      place: "Round-robin grants on turn · Living Device",
      truth: "Pointer still advances · Living Device",
      blurb: "Law: RR grant — round-robin grants on turn on Living Device.",
    };
  }
  if (missionId === "sf.prio2") {
    return {
      title: "High-priority grant win",
      missionId,
      goal: "WIN = HI AND REQ",
      place: "High priority wins grant · Living Device",
      truth: "Low still waits · Living Device",
      blurb: "Law: Prio win — high priority wins grant on Living Device.",
    };
  }
  if (missionId === "sf.beat2") {
    return {
      title: "Ready-valid beat fire",
      missionId,
      goal: "BEAT = VALID AND READY",
      place: "Handshake transfers beat · Living Device",
      truth: "Payload still latches · Living Device",
      blurb: "Law: Beat fire — handshake transfers beat on Living Device.",
    };
  }
  if (missionId === "sf.stallv") {
    return {
      title: "Valid not-ready stall",
      missionId,
      goal: "STALL = VALID AND RDY_N",
      place: "Valid waits when not ready · Living Device",
      truth: "Hold still freezes · Living Device",
      blurb: "Law: Valid stall — valid waits when not ready on Living Device.",
    };
  }
  if (missionId === "sf.flit2") {
    return {
      title: "Head-body flit packet",
      missionId,
      goal: "PKT = HEAD AND BODY",
      place: "Head+body form packet · Living Device",
      truth: "Tail still ends · Living Device",
      blurb: "Law: Flit packet — head+body form packet on Living Device.",
    };
  }
  if (missionId === "sf.qos2") {
    return {
      title: "QoS ready pass",
      missionId,
      goal: "PASS = QOS AND READY",
      place: "High QoS passes first · Living Device",
      truth: "Weight still shapes · Living Device",
      blurb: "Law: QoS pass — high QoS passes first on Living Device.",
    };
  }

  if (missionId === "sf.wake2") {
    return {
      title: "Ready-tag wake match",
      missionId,
      goal: "WAKE = RDY AND MATCH",
      place: "Ready tag wakes dependents · Living Device",
      truth: "IQ still arms · Living Device",
      blurb: "Law: Wake match — ready tag wakes dependents on Living Device.",
    };
  }
  if (missionId === "sf.ren2") {
    return {
      title: "Rename free-phys map",
      missionId,
      goal: "MAP = ARCH AND FREE",
      place: "Free phys maps arch reg · Living Device",
      truth: "RAT still updates · Living Device",
      blurb: "Law: Rename map — free phys maps arch reg on Living Device.",
    };
  }
  if (missionId === "sf.free2") {
    return {
      title: "Retire freelist return",
      missionId,
      goal: "FREE = RETIRE AND OLD",
      place: "Retire frees old phys · Living Device",
      truth: "Squash still restores · Living Device",
      blurb: "Law: Freelist return — retire frees old phys on Living Device.",
    };
  }
  if (missionId === "sf.iss2") {
    return {
      title: "Ready port issue",
      missionId,
      goal: "ISSUE = RDY AND PORT",
      place: "Ready op takes free port · Living Device",
      truth: "Age still breaks ties · Living Device",
      blurb: "Law: Issue select — ready op takes free port on Living Device.",
    };
  }
  if (missionId === "sf.cmmt2") {
    return {
      title: "ROB head commit",
      missionId,
      goal: "COMMIT = HEAD AND DONE",
      place: "ROB head commits when done · Living Device",
      truth: "In-order still binds · Living Device",
      blurb: "Law: ROB commit — ROB head commits when done on Living Device.",
    };
  }
  if (missionId === "sf.sqsh2") {
    return {
      title: "Mispredict squash younger",
      missionId,
      goal: "SQUASH = MISP AND YOUNG",
      place: "Mispredict squashes younger · Living Device",
      truth: "Freelist still restores · Living Device",
      blurb: "Law: Squash younger — mispredict squashes younger on Living Device.",
    };
  }
  if (missionId === "sf.raw2") {
    return {
      title: "RAW producer hazard",
      missionId,
      goal: "HAZ = USE AND PROD",
      place: "Consumer needs prior producer · Living Device",
      truth: "Bypass still covers · Living Device",
      blurb: "Law: RAW hazard — consumer needs prior producer on Living Device.",
    };
  }
  if (missionId === "sf.btb2") {
    return {
      title: "BTB hit target",
      missionId,
      goal: "TGT = PC AND HIT",
      place: "BTB hit supplies target · Living Device",
      truth: "Miss still falls through · Living Device",
      blurb: "Law: BTB hit target — BTB hit supplies target on Living Device.",
    };
  }

  if (missionId === "sf.bge2") {
    return {
      title: "BGE take gate",
      missionId,
      goal: "TAKE = GE AND EN",
      place: "Greater-or-equal branch fires · Living Device",
      truth: "BLT still complements · Living Device",
      blurb: "Law: BGE take — greater-or-equal branch fires on Living Device.",
    };
  }
  if (missionId === "sf.bltu2") {
    return {
      title: "BLTU take gate",
      missionId,
      goal: "TAKE = LTU AND EN",
      place: "Unsigned less-than branch fires · Living Device",
      truth: "Unsigned still drops sign · Living Device",
      blurb: "Law: BLTU take — unsigned less-than branch fires on Living Device.",
    };
  }
  if (missionId === "sf.slti2") {
    return {
      title: "SLTI set-immediate",
      missionId,
      goal: "SET = LT AND IMM",
      place: "Compare-immediate sets bit · Living Device",
      truth: "SLT still shares ALU · Living Device",
      blurb: "Law: SLTI set — compare-immediate sets bit on Living Device.",
    };
  }
  if (missionId === "sf.andi2") {
    return {
      title: "ANDI immediate mask",
      missionId,
      goal: "AND = RS1 AND IMM",
      place: "Immediate AND masks bits · Living Device",
      truth: "Zero-extend still widens · Living Device",
      blurb: "Law: ANDI mask — immediate AND masks bits on Living Device.",
    };
  }
  if (missionId === "sf.ori2") {
    return {
      title: "ORI immediate set",
      missionId,
      goal: "OR = RS1 OR IMM",
      place: "Immediate OR sets bits · Living Device",
      truth: "Bit-set still merges · Living Device",
      blurb: "Law: ORI set — immediate OR sets bits on Living Device.",
    };
  }
  if (missionId === "sf.csrr2") {
    return {
      title: "CSR read enable",
      missionId,
      goal: "RD = CSR AND EN",
      place: "CSR read returns value · Living Device",
      truth: "Privilege still gates · Living Device",
      blurb: "Law: CSR read — CSR read returns value on Living Device.",
    };
  }
  if (missionId === "sf.csrw2") {
    return {
      title: "CSR write update",
      missionId,
      goal: "UPD = WR AND EN",
      place: "CSR write updates field · Living Device",
      truth: "WARL still clamps · Living Device",
      blurb: "Law: CSR write — CSR write updates field on Living Device.",
    };
  }
  if (missionId === "sf.fence2") {
    return {
      title: "Fence memory order",
      missionId,
      goal: "ORDER = PRED AND SUCC",
      place: "Fence orders pred before succ · Living Device",
      truth: "Device still observes · Living Device",
      blurb: "Law: Fence order — fence orders pred before succ on Living Device.",
    };
  }

  if (missionId === "sf.retry2") {
    return {
      title: "Nack pending retry",
      missionId,
      goal: "RETRY = NACK AND PEND",
      place: "Nack reissues pending flit · Living Device",
      truth: "Credit still returns · Living Device",
      blurb: "Law: Link retry — nack reissues pending flit on Living Device.",
    };
  }
  if (missionId === "sf.nack2") {
    return {
      title: "Full-buffer nack",
      missionId,
      goal: "NACK = FULL AND REQ",
      place: "Full buffer nacks request · Living Device",
      truth: "Backpressure still rises · Living Device",
      blurb: "Law: Buffer nack — full buffer nacks request on Living Device.",
    };
  }
  if (missionId === "sf.ack2") {
    return {
      title: "Match response ack",
      missionId,
      goal: "ACK = DONE AND MATCH",
      place: "Completed beat acks match · Living Device",
      truth: "ID still tags · Living Device",
      blurb: "Law: Resp ack — completed beat acks match on Living Device.",
    };
  }
  if (missionId === "sf.tail2") {
    return {
      title: "Last-beat tail flit",
      missionId,
      goal: "TAIL = LAST AND VALID",
      place: "Last valid beat is tail · Living Device",
      truth: "Head still opens · Living Device",
      blurb: "Law: Tail flit — last valid beat is tail on Living Device.",
    };
  }
  if (missionId === "sf.route2") {
    return {
      title: "Dest port route",
      missionId,
      goal: "SEL = DEST AND PORT",
      place: "Dest matches output port · Living Device",
      truth: "XY still decomposes · Living Device",
      blurb: "Law: Route select — dest matches output port on Living Device.",
    };
  }
  if (missionId === "sf.hop2") {
    return {
      title: "Max-hop drop",
      missionId,
      goal: "DROP = HOP AND MAX",
      place: "Hop count hits max drop · Living Device",
      truth: "TTL still decrements · Living Device",
      blurb: "Law: Hop drop — hop count hits max drop on Living Device.",
    };
  }
  if (missionId === "sf.turn2") {
    return {
      title: "Allowed turn pair",
      missionId,
      goal: "OK = IN AND OUT",
      place: "Allowed turn pair passes · Living Device",
      truth: "180 still bans · Living Device",
      blurb: "Law: Turn legal — allowed turn pair passes on Living Device.",
    };
  }
  if (missionId === "sf.token2") {
    return {
      title: "Token holder grant",
      missionId,
      goal: "GRANT = TOKEN AND REQ",
      place: "Token holder grants request · Living Device",
      truth: "Ring still rotates · Living Device",
      blurb: "Law: Token grant — token holder grants request on Living Device.",
    };
  }

  if (missionId === "sf.waw2") {
    return {
      title: "WAW same-addr order",
      missionId,
      goal: "HAZ = W1 AND W2",
      place: "Two writes same addr order · Living Device",
      truth: "Store-buffer still merges · Living Device",
      blurb: "Law: WAW hazard — two writes same addr order on Living Device.",
    };
  }
  if (missionId === "sf.war2") {
    return {
      title: "WAR read-before-write",
      missionId,
      goal: "HAZ = RD AND WR",
      place: "Read must complete before write · Living Device",
      truth: "Bypass still feeds · Living Device",
      blurb: "Law: WAR hazard — read must complete before write on Living Device.",
    };
  }
  if (missionId === "sf.snoop2") {
    return {
      title: "Snoop hit response",
      missionId,
      goal: "RESP = BUS AND HIT",
      place: "Snoop hit drives bus response · Living Device",
      truth: "Modified still writebacks · Living Device",
      blurb: "Law: Snoop resp — snoop hit drives bus response on Living Device.",
    };
  }
  if (missionId === "sf.incl3") {
    return {
      title: "Inclusive L1-in-L2",
      missionId,
      goal: "OK = L1 AND L2",
      place: "L1 hit requires L2 present · Living Device",
      truth: "Back-invalidate still purges · Living Device",
      blurb: "Law: Inclusive hold — L1 hit requires L2 present on Living Device.",
    };
  }
  if (missionId === "sf.owner2") {
    return {
      title: "MOESI dirty owner",
      missionId,
      goal: "OWN = DIRTY AND SHARE",
      place: "Dirty sharer is owner · Living Device",
      truth: "Silent still drops · Living Device",
      blurb: "Law: MOESI owner — dirty sharer is owner on Living Device.",
    };
  }
  if (missionId === "sf.way2") {
    return {
      title: "Free-way miss alloc",
      missionId,
      goal: "ALLOC = MISS AND FREE",
      place: "Miss fills free way · Living Device",
      truth: "PLRU still picks when full · Living Device",
      blurb: "Law: Way alloc — miss fills free way on Living Device.",
    };
  }
  if (missionId === "sf.inv2") {
    return {
      title: "Hit-line invalidate",
      missionId,
      goal: "INV = CMD AND HIT",
      place: "Invalidate cmd clears hit line · Living Device",
      truth: "Valid still drops · Living Device",
      blurb: "Law: Line invalidate — invalidate cmd clears hit line on Living Device.",
    };
  }
  if (missionId === "sf.clean2") {
    return {
      title: "Clean victim drop",
      missionId,
      goal: "DROP = EVICT AND CLEAN",
      place: "Clean victim drops without WB · Living Device",
      truth: "Dirty still writebacks · Living Device",
      blurb: "Law: Clean drop — clean victim drops without WB on Living Device.",
    };
  }

  if (missionId === "sf.slack2") {
    return {
      title: "Positive timing slack",
      missionId,
      goal: "OK = REQ AND ARR",
      place: "Required meets arrival · Living Device",
      truth: "Path still dominates · Living Device",
      blurb: "Law: Timing slack — required meets arrival on Living Device.",
    };
  }
  if (missionId === "sf.skew2") {
    return {
      title: "Clock edge skew",
      missionId,
      goal: "SKEW = CLKA AND CLKB",
      place: "Two edges differ in time · Living Device",
      truth: "Useful still steals · Living Device",
      blurb: "Law: Clock skew — two edges differ in time on Living Device.",
    };
  }
  if (missionId === "sf.mtbf2") {
    return {
      title: "Metastability resolve",
      missionId,
      goal: "SAFE = META AND RES",
      place: "Metastability resolves in time · Living Device",
      truth: "Tau still decays · Living Device",
      blurb: "Law: MTBF resolve — metastability resolves in time on Living Device.",
    };
  }
  if (missionId === "sf.sync2") {
    return {
      title: "Async-to-clock sample",
      missionId,
      goal: "SYNC = ASYNC AND CLK",
      place: "Async samples into clock · Living Device",
      truth: "Two-FF still chains · Living Device",
      blurb: "Law: Domain sync — async samples into clock on Living Device.",
    };
  }
  if (missionId === "sf.latch2") {
    return {
      title: "Level-sensitive latch",
      missionId,
      goal: "Q = D AND EN",
      place: "Transparent when enable high · Living Device",
      truth: "Edge-FF still differs · Living Device",
      blurb: "Law: Level latch — transparent when enable high on Living Device.",
    };
  }
  if (missionId === "sf.recov2") {
    return {
      title: "Async clear recovery",
      missionId,
      goal: "OK = CLR AND CLK",
      place: "Async clear meets recovery · Living Device",
      truth: "Removal still mirrors · Living Device",
      blurb: "Law: Recovery time — async clear meets recovery on Living Device.",
    };
  }
  if (missionId === "sf.duty2") {
    return {
      title: "Clock duty balance",
      missionId,
      goal: "BAL = HI AND LO",
      place: "High and low phases balance · Living Device",
      truth: "PLL still corrects · Living Device",
      blurb: "Law: Duty balance — high and low phases balance on Living Device.",
    };
  }
  if (missionId === "sf.glitch2") {
    return {
      title: "Wide-pulse glitch pass",
      missionId,
      goal: "PASS = PULSE AND WIDE",
      place: "Wide pulse survives filter · Living Device",
      truth: "Narrow still dies · Living Device",
      blurb: "Law: Glitch filter — wide pulse survives filter on Living Device.",
    };
  }

  if (missionId === "sf.burst2") {
    return {
      title: "Multi-beat burst start",
      missionId,
      goal: "BURST = LEN AND GO",
      place: "Length+go starts multi-beat · Living Device",
      truth: "Beat still counts · Living Device",
      blurb: "Law: Burst fire — length+go starts multi-beat on Living Device.",
    };
  }
  if (missionId === "sf.id2") {
    return {
      title: "Request-response ID match",
      missionId,
      goal: "MATCH = REQ_ID AND RSP_ID",
      place: "Response tags request · Living Device",
      truth: "Reorder still buffers · Living Device",
      blurb: "Law: ID match — response tags request on Living Device.",
    };
  }
  if (missionId === "sf.req2") {
    return {
      title: "Valid address request",
      missionId,
      goal: "REQ = VALID AND ADDR",
      place: "Valid address issues request · Living Device",
      truth: "Decode still selects · Living Device",
      blurb: "Law: Addr request — valid address issues request on Living Device.",
    };
  }
  if (missionId === "sf.resp2") {
    return {
      title: "Last-data response done",
      missionId,
      goal: "DONE = DATA AND LAST",
      place: "Last data beat completes · Living Device",
      truth: "ERROR still flags · Living Device",
      blurb: "Law: Resp done — last data beat completes on Living Device.",
    };
  }
  if (missionId === "sf.lock2") {
    return {
      title: "Exclusive bus lock hold",
      missionId,
      goal: "HOLD = LOCK AND OWN",
      place: "Lock owner holds bus · Living Device",
      truth: "Atomic still needs · Living Device",
      blurb: "Law: Bus lock — lock owner holds bus on Living Device.",
    };
  }
  if (missionId === "sf.split2") {
    return {
      title: "Wide-beat lane split",
      missionId,
      goal: "PART = WIDE AND EN",
      place: "Wide beat splits to lanes · Living Device",
      truth: "Align still matters · Living Device",
      blurb: "Law: Width split — wide beat splits to lanes on Living Device.",
    };
  }
  if (missionId === "sf.merge2") {
    return {
      title: "Lane-to-wide merge",
      missionId,
      goal: "WIDE = A AND B",
      place: "Both lanes form wide beat · Living Device",
      truth: "Packing still aligns · Living Device",
      blurb: "Law: Lane merge — both lanes form wide beat on Living Device.",
    };
  }
  if (missionId === "sf.fan2") {
    return {
      title: "Source fanout enable",
      missionId,
      goal: "FAN = SRC AND EN",
      place: "Source fans when enabled · Living Device",
      truth: "Load still slows · Living Device",
      blurb: "Law: Fanout enable — source fans when enabled on Living Device.",
    };
  }

  if (missionId === "sf.xori2") {
    return {
      title: "XORI immediate flip",
      missionId,
      goal: "XOR = RS1 XOR IMM",
      place: "Immediate XOR flips bits · Living Device",
      truth: "Invert still toggles · Living Device",
      blurb: "Law: XORI flip — immediate XOR flips bits on Living Device.",
    };
  }
  if (missionId === "sf.slli2") {
    return {
      title: "SLLI left shift imm",
      missionId,
      goal: "OUT = RS1 AND SH",
      place: "Left shift by immediate · Living Device",
      truth: "Zero still fills low · Living Device",
      blurb: "Law: SLLI shift — left shift by immediate on Living Device.",
    };
  }
  if (missionId === "sf.srli2") {
    return {
      title: "SRLI right shift imm",
      missionId,
      goal: "OUT = RS1 AND SH",
      place: "Logical right shift by imm · Living Device",
      truth: "Zero still fills high · Living Device",
      blurb: "Law: SRLI shift — logical right shift by imm on Living Device.",
    };
  }
  if (missionId === "sf.lui2") {
    return {
      title: "LUI upper immediate",
      missionId,
      goal: "HI = IMM AND EN",
      place: "Upper immediate places high · Living Device",
      truth: "Low still zeros · Living Device",
      blurb: "Law: LUI place — upper immediate places high on Living Device.",
    };
  }
  if (missionId === "sf.jalr2") {
    return {
      title: "JALR base-plus-imm",
      missionId,
      goal: "TGT = BASE AND IMM",
      place: "Base+imm forms jump target · Living Device",
      truth: "Link still saves PC+4 · Living Device",
      blurb: "Law: JALR target — base+imm forms jump target on Living Device.",
    };
  }
  if (missionId === "sf.lb2") {
    return {
      title: "LB byte load enable",
      missionId,
      goal: "BYTE = MEM AND EN",
      place: "Enabled load takes low byte · Living Device",
      truth: "Sign-extend still widens · Living Device",
      blurb: "Law: LB load — enabled load takes low byte on Living Device.",
    };
  }
  if (missionId === "sf.sw2") {
    return {
      title: "SW word store enable",
      missionId,
      goal: "STORE = DATA AND WE",
      place: "Write-enable stores word · Living Device",
      truth: "Address still aligns · Living Device",
      blurb: "Law: SW store — write-enable stores word on Living Device.",
    };
  }
  if (missionId === "sf.ebreak2") {
    return {
      title: "EBREAK breakpoint trap",
      missionId,
      goal: "TRAP = OPC AND EN",
      place: "Breakpoint opcode takes trap · Living Device",
      truth: "Cause still latches · Living Device",
      blurb: "Law: EBREAK trap — breakpoint opcode takes trap on Living Device.",
    };
  }

  if (missionId === "sf.dmorg2") {
    return {
      title: "De Morgan NAND dual",
      missionId,
      goal: "Y = A_N OR B_N",
      place: "NOT(A∧B) equals A'∨B' · Living Device",
      truth: "Bubble still pushes · Living Device",
      blurb: "Law: De Morgan — NOT(A∧B) equals A'∨B' on Living Device.",
    };
  }
  if (missionId === "sf.absorp2") {
    return {
      title: "Absorption collapse",
      missionId,
      goal: "Y follows A",
      place: "A∨(A∧B) collapses to A · Living Device",
      truth: "Cover still drops · Living Device",
      blurb: "Law: Absorption — A∨(A∧B) collapses to A on Living Device.",
    };
  }
  if (missionId === "sf.idem2") {
    return {
      title: "Idempotent AND",
      missionId,
      goal: "Y = A AND A2",
      place: "A∧A equals A · Living Device",
      truth: "Duplicate still vanishes · Living Device",
      blurb: "Law: Idempotent — A∧A equals A on Living Device.",
    };
  }
  if (missionId === "sf.ident2") {
    return {
      title: "AND identity one",
      missionId,
      goal: "Y = A AND ONE",
      place: "A∧1 equals A · Living Device",
      truth: "1 still passes · Living Device",
      blurb: "Law: Identity — A∧1 equals A on Living Device.",
    };
  }
  if (missionId === "sf.annul2") {
    return {
      title: "AND annihilator zero",
      missionId,
      goal: "Y = A AND ZERO",
      place: "A∧0 equals 0 · Living Device",
      truth: "0 still forces · Living Device",
      blurb: "Law: Annihilator — A∧0 equals 0 on Living Device.",
    };
  }
  if (missionId === "sf.dist2") {
    return {
      title: "Distributive factor",
      missionId,
      goal: "Y = A AND B",
      place: "Factor form shares A · Living Device",
      truth: "Factor still pulls · Living Device",
      blurb: "Law: Distributive — factor form shares A on Living Device.",
    };
  }
  if (missionId === "sf.compl2") {
    return {
      title: "Complement to one",
      missionId,
      goal: "ONE = A OR A_N",
      place: "A∨A' equals 1 · Living Device",
      truth: "Pair still covers · Living Device",
      blurb: "Law: Complement — A∨A' equals 1 on Living Device.",
    };
  }
  if (missionId === "sf.xorid2") {
    return {
      title: "XOR identity zero",
      missionId,
      goal: "Y = A XOR ZERO",
      place: "A⊕0 equals A · Living Device",
      truth: "0 still passes · Living Device",
      blurb: "Law: XOR identity — A⊕0 equals A on Living Device.",
    };
  }

  if (missionId === "sf.sat2") {
    return {
      title: "Overflow saturate clip",
      missionId,
      goal: "SAT = OVF AND SIGN",
      place: "Overflow clips to rail · Living Device",
      truth: "Wrap still differs · Living Device",
      blurb: "Law: Saturate clip — overflow clips to rail on Living Device.",
    };
  }
  if (missionId === "sf.cmp2") {
    return {
      title: "Enabled greater-than",
      missionId,
      goal: "GT = A_GT AND EN",
      place: "Enabled greater-than asserts · Living Device",
      truth: "Subtract still signs · Living Device",
      blurb: "Law: Compare GT — enabled greater-than asserts on Living Device.",
    };
  }
  if (missionId === "sf.eq2") {
    return {
      title: "Bitwise equality",
      missionId,
      goal: "EQ = A XNOR B",
      place: "Equal bits match · Living Device",
      truth: "XOR still zeros · Living Device",
      blurb: "Law: Equality — equal bits match on Living Device.",
    };
  }
  if (missionId === "sf.neq2") {
    return {
      title: "Bitwise inequality",
      missionId,
      goal: "NE = A XOR B",
      place: "Unequal bits differ · Living Device",
      truth: "Any-bit still ORs · Living Device",
      blurb: "Law: Inequality — unequal bits differ on Living Device.",
    };
  }
  if (missionId === "sf.min2") {
    return {
      title: "Min path select",
      missionId,
      goal: "MIN = A_LT AND SEL",
      place: "Less-than picks min path · Living Device",
      truth: "Mux still steers · Living Device",
      blurb: "Law: Min select — less-than picks min path on Living Device.",
    };
  }
  if (missionId === "sf.max2") {
    return {
      title: "Max path select",
      missionId,
      goal: "MAX = A_GT AND SEL",
      place: "Greater-than picks max path · Living Device",
      truth: "Dual still mirrors min · Living Device",
      blurb: "Law: Max select — greater-than picks max path on Living Device.",
    };
  }
  if (missionId === "sf.clz2") {
    return {
      title: "Leading-zero count arm",
      missionId,
      goal: "CLZ = MSB0 AND EN",
      place: "Leading-zero count arms · Living Device",
      truth: "Priority still scans · Living Device",
      blurb: "Law: Count leading zeros — leading-zero count arms on Living Device.",
    };
  }
  if (missionId === "sf.rev2") {
    return {
      title: "Bit-reverse enable",
      missionId,
      goal: "REV = IN AND EN",
      place: "Enabled reverse mirrors bits · Living Device",
      truth: "FFT still needs · Living Device",
      blurb: "Law: Bit reverse — enabled reverse mirrors bits on Living Device.",
    };
  }

  if (missionId === "sf.nm2") {
    return {
      title: "High noise margin",
      missionId,
      goal: "NMH = VOH AND VIH",
      place: "High rail clears VIH · Living Device",
      truth: "NML still mirrors · Living Device",
      blurb: "Law: Noise margin high — high rail clears VIH on Living Device.",
    };
  }
  if (missionId === "sf.vil2") {
    return {
      title: "VIL valid low",
      missionId,
      goal: "LOW = VIN AND LIM",
      place: "Input under VIL reads low · Living Device",
      truth: "Threshold still bands · Living Device",
      blurb: "Law: VIL valid low — input under VIL reads low on Living Device.",
    };
  }
  if (missionId === "sf.vih2") {
    return {
      title: "VIH valid high",
      missionId,
      goal: "HIGH = VIN AND LIM",
      place: "Input over VIH reads high · Living Device",
      truth: "Hysteresis still widens · Living Device",
      blurb: "Law: VIH valid high — input over VIH reads high on Living Device.",
    };
  }
  if (missionId === "sf.vol2") {
    return {
      title: "VOL under load",
      missionId,
      goal: "VOL = OUT AND LOAD",
      place: "Low out holds under load · Living Device",
      truth: "Sink still currents · Living Device",
      blurb: "Law: VOL under load — low out holds under load on Living Device.",
    };
  }
  if (missionId === "sf.voh2") {
    return {
      title: "VOH under load",
      missionId,
      goal: "VOH = OUT AND LOAD",
      place: "High out holds under load · Living Device",
      truth: "Source still currents · Living Device",
      blurb: "Law: VOH under load — high out holds under load on Living Device.",
    };
  }
  if (missionId === "sf.fan3") {
    return {
      title: "Fanout load budget",
      missionId,
      goal: "OK = DRV AND N",
      place: "Drive meets N loads · Living Device",
      truth: "Capacitance still slows · Living Device",
      blurb: "Law: Fanout budget — drive meets N loads on Living Device.",
    };
  }
  if (missionId === "sf.tau2") {
    return {
      title: "RC delay product",
      missionId,
      goal: "TAU = R AND C",
      place: "Resistance and cap set tau · Living Device",
      truth: "Elmore still sums · Living Device",
      blurb: "Law: RC delay tau — resistance and cap set tau on Living Device.",
    };
  }
  if (missionId === "sf.slew2") {
    return {
      title: "Edge slew budget",
      missionId,
      goal: "OK = EDGE AND FAST",
      place: "Edge meets slew budget · Living Device",
      truth: "di/dt still rings · Living Device",
      blurb: "Law: Slew rate OK — edge meets slew budget on Living Device.",
    };
  }

  if (missionId === "sf.age3") {
    return {
      title: "Oldest-ready issue pick",
      missionId,
      goal: "PICK = OLD AND RDY",
      place: "Oldest ready wins issue · Living Device",
      truth: "Matrix still compares · Living Device",
      blurb: "Law: Age order pick — oldest ready wins issue on Living Device.",
    };
  }
  if (missionId === "sf.wake3") {
    return {
      title: "Tag broadcast wake",
      missionId,
      goal: "WAKE = TAG AND BROAD",
      place: "Tag broadcast wakes match · Living Device",
      truth: "CAM still matches · Living Device",
      blurb: "Law: Wake broadcast — tag broadcast wakes match on Living Device.",
    };
  }
  if (missionId === "sf.rob3") {
    return {
      title: "ROB head exception",
      missionId,
      goal: "TRAP = HEAD AND EXC",
      place: "Head exception takes trap · Living Device",
      truth: "Younger still squashes · Living Device",
      blurb: "Law: ROB exception — head exception takes trap on Living Device.",
    };
  }
  if (missionId === "sf.iq3") {
    return {
      title: "IQ oldest-ready select",
      missionId,
      goal: "SEL = RDY AND OLD",
      place: "Ready oldest leaves IQ · Living Device",
      truth: "Port still binds · Living Device",
      blurb: "Law: IQ select — ready oldest leaves IQ on Living Device.",
    };
  }
  if (missionId === "sf.fwd3") {
    return {
      title: "Matching result forward",
      missionId,
      goal: "FWD = MATCH AND VALID",
      place: "Matching valid result forwards · Living Device",
      truth: "Priority still picks stage · Living Device",
      blurb: "Law: Forward mux — matching valid result forwards on Living Device.",
    };
  }
  if (missionId === "sf.stall3") {
    return {
      title: "Load-use interlock",
      missionId,
      goal: "STALL = LOAD AND USE",
      place: "Load-use forces stall · Living Device",
      truth: "Bubble still inserts · Living Device",
      blurb: "Law: Load-use stall — load-use forces stall on Living Device.",
    };
  }
  if (missionId === "sf.flush3") {
    return {
      title: "Wrong-path branch flush",
      missionId,
      goal: "FLUSH = TAKE AND WRONG",
      place: "Mispredict take flushes · Living Device",
      truth: "Redirect still fetches · Living Device",
      blurb: "Law: Branch flush — mispredict take flushes on Living Device.",
    };
  }
  if (missionId === "sf.pred3") {
    return {
      title: "History-bias predict",
      missionId,
      goal: "TAKE = HIST AND BIAS",
      place: "History and bias predict take · Living Device",
      truth: "BTB still supplies target · Living Device",
      blurb: "Law: Branch predict — history and bias predict take on Living Device.",
    };
  }

  if (missionId === "sf.cred2") {
    return {
      title: "Credit return release",
      missionId,
      goal: "GO = RET AND FREE",
      place: "Returned free credit enables send · Living Device",
      truth: "Counter still increments · Living Device",
      blurb: "Law: Credit return — returned free credit enables send on Living Device.",
    };
  }
  if (missionId === "sf.vc2") {
    return {
      title: "Virtual-channel class pick",
      missionId,
      goal: "VC = CLS AND REQ",
      place: "Classed request claims VC · Living Device",
      truth: "Class still isolates · Living Device",
      blurb: "Law: VC class pick — classed request claims VC on Living Device.",
    };
  }
  if (missionId === "sf.rtry2") {
    return {
      title: "Nack-pending retry",
      missionId,
      goal: "RETRY = NACK AND PEND",
      place: "Nack on pending issues retry · Living Device",
      truth: "Scoreboard still holds · Living Device",
      blurb: "Law: Nack retry — nack on pending issues retry on Living Device.",
    };
  }
  if (missionId === "sf.tmo2") {
    return {
      title: "Transaction wait timeout",
      missionId,
      goal: "TMO = WAIT AND EXP",
      place: "Waited expiry fires timeout · Living Device",
      truth: "Watchdog still counts · Living Device",
      blurb: "Law: Txn timeout — waited expiry fires timeout on Living Device.",
    };
  }
  if (missionId === "sf.bpres2") {
    return {
      title: "Full-buffer backpressure",
      missionId,
      goal: "HOLD = FULL AND VALID",
      place: "Full valid holds beat · Living Device",
      truth: "Ready still drops · Living Device",
      blurb: "Law: Backpressure hold — full valid holds beat on Living Device.",
    };
  }
  if (missionId === "sf.adec2") {
    return {
      title: "Address decode device hit",
      missionId,
      goal: "DEV = HIT AND SEL",
      place: "Hit select enables device · Living Device",
      truth: "Base still compares · Living Device",
      blurb: "Law: Addr decode — hit select enables device on Living Device.",
    };
  }
  if (missionId === "sf.arb2") {
    return {
      title: "Masked request grant",
      missionId,
      goal: "GNT = REQA AND MASK",
      place: "Masked request wins grant · Living Device",
      truth: "Round-robin still rotates · Living Device",
      blurb: "Law: Masked arbiter — masked request wins grant on Living Device.",
    };
  }
  if (missionId === "sf.skid3") {
    return {
      title: "Stalled valid skid capture",
      missionId,
      goal: "CAP = IN_V AND STALL",
      place: "Stalled valid captures skid · Living Device",
      truth: "Bubble still hides · Living Device",
      blurb: "Law: Skid capture — stalled valid captures skid on Living Device.",
    };
  }

  if (missionId === "sf.tag2") {
    return {
      title: "Tag-valid cache hit",
      missionId,
      goal: "HIT = TAG AND V",
      place: "Matching valid tag hits · Living Device",
      truth: "Compare still matches · Living Device",
      blurb: "Law: Tag valid hit — matching valid tag hits on Living Device.",
    };
  }
  if (missionId === "sf.way3") {
    return {
      title: "Any-way hit OR",
      missionId,
      goal: "WAY = HIT0 OR HIT1",
      place: "Any way hit asserts · Living Device",
      truth: "Mux still picks data · Living Device",
      blurb: "Law: Way OR hit — any way hit asserts on Living Device.",
    };
  }
  if (missionId === "sf.set2") {
    return {
      title: "Set-index enable",
      missionId,
      goal: "SET = IDX AND EN",
      place: "Enabled index selects set · Living Device",
      truth: "Bits still extract · Living Device",
      blurb: "Law: Set index enable — enabled index selects set on Living Device.",
    };
  }
  if (missionId === "sf.lru2") {
    return {
      title: "LRU unused victim",
      missionId,
      goal: "VICT = COLD AND PICK",
      place: "Cold way pick is victim · Living Device",
      truth: "Age still updates · Living Device",
      blurb: "Law: LRU victim — cold way pick is victim on Living Device.",
    };
  }
  if (missionId === "sf.mesi3") {
    return {
      title: "MESI owner-write Modified",
      missionId,
      goal: "M = OWN AND WR",
      place: "Owner write enters M · Living Device",
      truth: "Dirty still sets · Living Device",
      blurb: "Law: MESI modified — owner write enters M on Living Device.",
    };
  }
  if (missionId === "sf.inv3") {
    return {
      title: "Snoop-hit invalidate",
      missionId,
      goal: "INV = SNOOP AND HIT",
      place: "Snoop hit invalidates line · Living Device",
      truth: "Shared still drops · Living Device",
      blurb: "Law: Snoop invalidate — snoop hit invalidates line on Living Device.",
    };
  }
  if (missionId === "sf.wb2") {
    return {
      title: "Dirty eviction writeback",
      missionId,
      goal: "WB = DIRTY AND EVICT",
      place: "Dirty eviction writes back · Living Device",
      truth: "Bus still claims · Living Device",
      blurb: "Law: Dirty writeback — dirty eviction writes back on Living Device.",
    };
  }
  if (missionId === "sf.fill2") {
    return {
      title: "Miss data fill",
      missionId,
      goal: "FILL = MISS AND DATA",
      place: "Miss with data fills line · Living Device",
      truth: "MSHR still allocates · Living Device",
      blurb: "Law: Miss fill — miss with data fills line on Living Device.",
    };
  }

  if (missionId === "sf.pc2") {
    return {
      title: "PC increment enable",
      missionId,
      goal: "NPC = INC AND EN",
      place: "Enabled increment advances PC · Living Device",
      truth: "+4 still adds · Living Device",
      blurb: "Law: PC next — enabled increment advances PC on Living Device.",
    };
  }
  if (missionId === "sf.imm2") {
    return {
      title: "Immediate select mux",
      missionId,
      goal: "IMM = ISEL AND IR",
      place: "Selected immediate from IR · Living Device",
      truth: "I/S/B/U/J still reshape · Living Device",
      blurb: "Law: Imm mux — selected immediate from IR on Living Device.",
    };
  }
  if (missionId === "sf.alu3") {
    return {
      title: "ALU op enable",
      missionId,
      goal: "ALU = OP AND EN",
      place: "Enabled op drives ALU · Living Device",
      truth: "Funct still decodes · Living Device",
      blurb: "Law: ALU enable — enabled op drives ALU on Living Device.",
    };
  }
  if (missionId === "sf.beq2") {
    return {
      title: "Branch-equal take",
      missionId,
      goal: "TAKE = EQ AND BR",
      place: "Equal branch takes · Living Device",
      truth: "Subtract still zeros · Living Device",
      blurb: "Law: Branch equal take — equal branch takes on Living Device.",
    };
  }
  if (missionId === "sf.lw2") {
    return {
      title: "Load data writeback",
      missionId,
      goal: "WB = LOAD AND DATA",
      place: "Load data writes back · Living Device",
      truth: "Align still shifts · Living Device",
      blurb: "Law: Load writeback — load data writes back on Living Device.",
    };
  }
  if (missionId === "sf.sw3") {
    return {
      title: "Store byte-enable write",
      missionId,
      goal: "WE = STORE AND BE",
      place: "Store with BE writes · Living Device",
      truth: "Size still masks · Living Device",
      blurb: "Law: Store byte-enable — store with BE writes on Living Device.",
    };
  }
  if (missionId === "sf.csr2") {
    return {
      title: "CSR read enable",
      missionId,
      goal: "RDATA = CSR AND REN",
      place: "Enabled CSR read returns · Living Device",
      truth: "Address still decodes · Living Device",
      blurb: "Law: CSR read — enabled CSR read returns on Living Device.",
    };
  }
  if (missionId === "sf.trap2") {
    return {
      title: "Exception trap gate",
      missionId,
      goal: "TRAP = EXC AND IE",
      place: "Enabled exception traps · Living Device",
      truth: "Cause still latches · Living Device",
      blurb: "Law: Trap gate — enabled exception traps on Living Device.",
    };
  }

  if (missionId === "sf.ras2") {
    return {
      title: "RAS return pop",
      missionId,
      goal: "POP = RET AND DEPTH",
      place: "Ret with depth pops · Living Device",
      truth: "Call still pushes · Living Device",
      blurb: "Law: RAS return pop — ret with depth pops on Living Device.",
    };
  }
  if (missionId === "sf.btb3") {
    return {
      title: "BTB hit-predict target",
      missionId,
      goal: "TGT = HIT AND PRED",
      place: "Hit predict supplies target · Living Device",
      truth: "Tag still matches · Living Device",
      blurb: "Law: BTB target — hit predict supplies target on Living Device.",
    };
  }
  if (missionId === "sf.ren3") {
    return {
      title: "Rename allocate map",
      missionId,
      goal: "PHYS = ARCH AND ALLOC",
      place: "Arch dest allocates phys · Living Device",
      truth: "RAT still writes · Living Device",
      blurb: "Law: Rename map — arch dest allocates phys on Living Device.",
    };
  }
  if (missionId === "sf.free3") {
    return {
      title: "Freelist retire release",
      missionId,
      goal: "FREE = RETIRE AND OLD",
      place: "Retire frees old phys · Living Device",
      truth: "Checkpoint still restores · Living Device",
      blurb: "Law: Freelist release — retire frees old phys on Living Device.",
    };
  }
  if (missionId === "sf.iss3") {
    return {
      title: "Ready port issue",
      missionId,
      goal: "ISS = RDY AND PORT",
      place: "Ready port issues op · Living Device",
      truth: "Age still picks · Living Device",
      blurb: "Law: Issue port — ready port issues op on Living Device.",
    };
  }
  if (missionId === "sf.kill3") {
    return {
      title: "Mispredict kill younger",
      missionId,
      goal: "KILL = MISP AND YOUNG",
      place: "Mispredict kills younger · Living Device",
      truth: "Fetch still redirects · Living Device",
      blurb: "Law: Kill younger — mispredict kills younger on Living Device.",
    };
  }
  if (missionId === "sf.cmmt3") {
    return {
      title: "ROB head commit",
      missionId,
      goal: "CMT = HEAD AND DONE",
      place: "Head done commits · Living Device",
      truth: "Store still drains · Living Device",
      blurb: "Law: ROB commit — head done commits on Living Device.",
    };
  }
  if (missionId === "sf.sqsh3") {
    return {
      title: "Trap squash tail",
      missionId,
      goal: "SQSH = TRAP AND TAIL",
      place: "Trap squashes tail · Living Device",
      truth: "Freelist still bulk-restores · Living Device",
      blurb: "Law: Squash tail — trap squashes tail on Living Device.",
    };
  }

  if (missionId === "sf.flit3") {
    return {
      title: "Head-or-body flit packet",
      missionId,
      goal: "PKT = HEAD OR BODY",
      place: "Head or body forms packet · Living Device",
      truth: "Tail still ends · Living Device",
      blurb: "Law: Flit packet — head or body forms packet on Living Device.",
    };
  }
  if (missionId === "sf.qos3") {
    return {
      title: "High-class QoS pass",
      missionId,
      goal: "PASS = HI AND RDY",
      place: "High-class ready passes · Living Device",
      truth: "Weight still ages · Living Device",
      blurb: "Law: QoS pass — high-class ready passes on Living Device.",
    };
  }
  if (missionId === "sf.token3") {
    return {
      title: "Token holder grant",
      missionId,
      goal: "GNT = HOLD AND REQ",
      place: "Token holder grants request · Living Device",
      truth: "Ring still rotates · Living Device",
      blurb: "Law: Token grant — token holder grants request on Living Device.",
    };
  }
  if (missionId === "sf.route3") {
    return {
      title: "Valid dest port route",
      missionId,
      goal: "PORT = DEST AND VALID",
      place: "Valid dest selects port · Living Device",
      truth: "XY still steers · Living Device",
      blurb: "Law: Route port — valid dest selects port on Living Device.",
    };
  }
  if (missionId === "sf.hop3") {
    return {
      title: "Over-max hop drop",
      missionId,
      goal: "DROP = OVER AND VALID",
      place: "Over-max valid drops · Living Device",
      truth: "Counter still increments · Living Device",
      blurb: "Law: Hop drop — over-max valid drops on Living Device.",
    };
  }
  if (missionId === "sf.turn3") {
    return {
      title: "Allowed turn pair",
      missionId,
      goal: "OK = IN AND OUT",
      place: "Allowed turn pair passes · Living Device",
      truth: "West-first still forbids · Living Device",
      blurb: "Law: Turn allow — allowed turn pair passes on Living Device.",
    };
  }
  if (missionId === "sf.nack3") {
    return {
      title: "Full-buffer request nack",
      missionId,
      goal: "NACK = FULL AND REQ",
      place: "Full buffer nacks request · Living Device",
      truth: "Retry still follows · Living Device",
      blurb: "Law: Full nack — full buffer nacks request on Living Device.",
    };
  }
  if (missionId === "sf.ack3") {
    return {
      title: "Matching last-beat ack",
      missionId,
      goal: "ACK = MATCH AND LAST",
      place: "Matching last beat acks · Living Device",
      truth: "Id still compares · Living Device",
      blurb: "Law: Match ack — matching last beat acks on Living Device.",
    };
  }

  if (missionId === "sf.hold2") {
    return {
      title: "Hold-time data window",
      missionId,
      goal: "HOLD = D AND CLK",
      place: "Data held through clock edge · Living Device",
      truth: "Path still races clock · Living Device",
      blurb: "Law: Hold window — data held through clock edge on Living Device.",
    };
  }
  if (missionId === "sf.setup2") {
    return {
      title: "Setup-time data window",
      missionId,
      goal: "SETUP = D AND CLK",
      place: "Data stable before clock · Living Device",
      truth: "Max-path still steals · Living Device",
      blurb: "Law: Setup window — data stable before clock on Living Device.",
    };
  }
  if (missionId === "sf.jitter2") {
    return {
      title: "Clock edge jitter",
      missionId,
      goal: "JIT = EDGE AND UNC",
      place: "Uncertain edge adds jitter · Living Device",
      truth: "PLL still filters · Living Device",
      blurb: "Law: Clock jitter — uncertain edge adds jitter on Living Device.",
    };
  }
  if (missionId === "sf.cdc2") {
    return {
      title: "Clock-domain crossing",
      missionId,
      goal: "XING = SRC AND DST",
      place: "Async domains cross · Living Device",
      truth: "Synchronizer still chains · Living Device",
      blurb: "Law: CDC crossing — async domains cross on Living Device.",
    };
  }
  if (missionId === "sf.meta2") {
    return {
      title: "Async clock metastability",
      missionId,
      goal: "META = ASYNC AND CLK",
      place: "Async at clock risks meta · Living Device",
      truth: "MTBF still multiplies · Living Device",
      blurb: "Law: Metastability risk — async at clock risks meta on Living Device.",
    };
  }
  if (missionId === "sf.async2") {
    return {
      title: "Enabled async reset clear",
      missionId,
      goal: "CLR = RST AND EN",
      place: "Enabled async reset clears · Living Device",
      truth: "Release still syncs · Living Device",
      blurb: "Law: Async clear — enabled async reset clears on Living Device.",
    };
  }
  if (missionId === "sf.pulse2") {
    return {
      title: "Wide pulse stretch",
      missionId,
      goal: "PULSE = IN AND WIDE",
      place: "Wide input stretches pulse · Living Device",
      truth: "Toggle still handshakes · Living Device",
      blurb: "Law: Pulse stretch — wide input stretches pulse on Living Device.",
    };
  }
  if (missionId === "sf.edge2") {
    return {
      title: "Prior-low rise detect",
      missionId,
      goal: "RISE = WAS0 AND NOW1",
      place: "Prior-low current-high rises · Living Device",
      truth: "Sample still delays one cycle · Living Device",
      blurb: "Law: Rise detect — prior-low current-high rises on Living Device.",
    };
  }

  if (missionId === "sf.mshr3") {
    return {
      title: "MSHR miss allocate",
      missionId,
      goal: "ALLOC = MISS AND FREE",
      place: "Miss with free entry allocates · Living Device",
      truth: "Merge still coalesces · Living Device",
      blurb: "Law: MSHR allocate — miss with free entry allocates on Living Device.",
    };
  }
  if (missionId === "sf.tlb3") {
    return {
      title: "TLB VPN valid hit",
      missionId,
      goal: "HIT = VPN AND V",
      place: "Matching valid VPN hits · Living Device",
      truth: "Walk still refills · Living Device",
      blurb: "Law: TLB hit — matching valid VPN hits on Living Device.",
    };
  }
  if (missionId === "sf.pref3") {
    return {
      title: "Confident stride prefetch",
      missionId,
      goal: "PREF = STRIDE AND CONF",
      place: "Confident stride prefetches · Living Device",
      truth: "Distance still leads · Living Device",
      blurb: "Law: Prefetch issue — confident stride prefetches on Living Device.",
    };
  }
  if (missionId === "sf.snoop3") {
    return {
      title: "Bus probe tag hit",
      missionId,
      goal: "HIT = BUS AND TAG",
      place: "Bus probe tag hits · Living Device",
      truth: "MESI still transitions · Living Device",
      blurb: "Law: Snoop tag hit — bus probe tag hits on Living Device.",
    };
  }
  if (missionId === "sf.dirty2") {
    return {
      title: "Write-hit dirty set",
      missionId,
      goal: "DIRTY = WR AND HIT",
      place: "Write hit sets dirty · Living Device",
      truth: "Writeback still drains · Living Device",
      blurb: "Law: Dirty set — write hit sets dirty on Living Device.",
    };
  }
  if (missionId === "sf.victim2") {
    return {
      title: "Full-set victim evict",
      missionId,
      goal: "EVICT = NEED AND FULL",
      place: "Full set need evicts · Living Device",
      truth: "LRU still picks · Living Device",
      blurb: "Law: Victim evict — full set need evicts on Living Device.",
    };
  }
  if (missionId === "sf.line2") {
    return {
      title: "Fill line install valid",
      missionId,
      goal: "INST = FILL AND V",
      place: "Fill marks line valid · Living Device",
      truth: "Tag still writes · Living Device",
      blurb: "Law: Line install — fill marks line valid on Living Device.",
    };
  }
  if (missionId === "sf.excl2") {
    return {
      title: "MESI exclusive clean owner",
      missionId,
      goal: "E = OWN AND CLEAN",
      place: "Sole clean owner is E · Living Device",
      truth: "Silent upgrade still writes · Living Device",
      blurb: "Law: MESI exclusive — sole clean owner is E on Living Device.",
    };
  }

  if (missionId === "sf.reg2") {
    return {
      title: "Register-file write enable",
      missionId,
      goal: "WR = WE AND DATA",
      place: "Enabled data writes register · Living Device",
      truth: "x0 still hardwires zero · Living Device",
      blurb: "Law: Regfile write — enabled data writes register on Living Device.",
    };
  }
  if (missionId === "sf.dec2") {
    return {
      title: "Valid opcode decode",
      missionId,
      goal: "CTRL = OPC AND VALID",
      place: "Valid opcode drives controls · Living Device",
      truth: "Illegal still traps · Living Device",
      blurb: "Law: Decode enable — valid opcode drives controls on Living Device.",
    };
  }
  if (missionId === "sf.auipc2") {
    return {
      title: "AUIPC PC-imm base",
      missionId,
      goal: "SUM = PC AND IMM",
      place: "PC plus upper imm forms base · Living Device",
      truth: "Shift still places U-imm · Living Device",
      blurb: "Law: AUIPC sum — PC plus upper imm forms base on Living Device.",
    };
  }
  if (missionId === "sf.jal2") {
    return {
      title: "Jump-and-link commit",
      missionId,
      goal: "JAL = LINK AND TGT",
      place: "Link and target jump-and-link · Living Device",
      truth: "ra still saves · Living Device",
      blurb: "Law: JAL link — link and target jump-and-link on Living Device.",
    };
  }
  if (missionId === "sf.bne3") {
    return {
      title: "Branch not-equal take",
      missionId,
      goal: "TAKE = NE AND BR",
      place: "Unequal branch takes · Living Device",
      truth: "Xor still detects differ · Living Device",
      blurb: "Law: Branch not-equal — unequal branch takes on Living Device.",
    };
  }
  if (missionId === "sf.slt2") {
    return {
      title: "Set-less-than enable",
      missionId,
      goal: "SET = LT AND EN",
      place: "Enabled less-than sets bit · Living Device",
      truth: "Subtract still signs · Living Device",
      blurb: "Law: Set-less-than — enabled less-than sets bit on Living Device.",
    };
  }
  if (missionId === "sf.mul2") {
    return {
      title: "Multiply op enable",
      missionId,
      goal: "MUL = OP AND EN",
      place: "Enabled mul op multiplies · Living Device",
      truth: "Latency still multi-cycles · Living Device",
      blurb: "Law: Mul enable — enabled mul op multiplies on Living Device.",
    };
  }
  if (missionId === "sf.abi2") {
    return {
      title: "Call stack frame",
      missionId,
      goal: "FRAME = CALL AND SP",
      place: "Call with SP builds frame · Living Device",
      truth: "Callee-saved still spills · Living Device",
      blurb: "Law: ABI frame — call with SP builds frame on Living Device.",
    };
  }

  if (missionId === "sf.noise2") {
    return {
      title: "Noise-margin safe band",
      missionId,
      goal: "SAFE = VIN AND MARGIN",
      place: "Input inside margin stays safe · Living Device",
      truth: "VIL/VIH still bound · Living Device",
      blurb: "Law: Noise margin safe — input inside margin stays safe on Living Device.",
    };
  }
  if (missionId === "sf.glitch3") {
    return {
      title: "Hazard transition glitch",
      missionId,
      goal: "GLITCH = HAZ AND TRANS",
      place: "Hazard transition glitches · Living Device",
      truth: "Cover still kills static-1 · Living Device",
      blurb: "Law: Static hazard glitch — hazard transition glitches on Living Device.",
    };
  }
  if (missionId === "sf.tri2") {
    return {
      title: "Tri-state bus drive",
      missionId,
      goal: "BUS = EN AND D",
      place: "Enabled data drives bus · Living Device",
      truth: "Contention still fights · Living Device",
      blurb: "Law: Tri-state drive — enabled data drives bus on Living Device.",
    };
  }
  if (missionId === "sf.od2") {
    return {
      title: "Open-drain pull idle",
      missionId,
      goal: "WIRE = PULL AND IDLE",
      place: "Pull-up with idle floats high · Living Device",
      truth: "Wired-AND still forms · Living Device",
      blurb: "Law: Open-drain wire — pull-up with idle floats high on Living Device.",
    };
  }
  if (missionId === "sf.hyst2") {
    return {
      title: "Hysteresis band switch",
      missionId,
      goal: "OUT = IN AND BAND",
      place: "Input past band switches · Living Device",
      truth: "VT+ / VT− still split · Living Device",
      blurb: "Law: Hysteresis band — input past band switches on Living Device.",
    };
  }
  if (missionId === "sf.zdet2") {
    return {
      title: "Floating Z detect",
      missionId,
      goal: "Z = FLOAT AND SENSE",
      place: "Floating sense detects Z · Living Device",
      truth: "Weak keeper still holds · Living Device",
      blurb: "Law: Z detect — floating sense detects Z on Living Device.",
    };
  }
  if (missionId === "sf.maj2") {
    return {
      title: "Two-input majority pair",
      missionId,
      goal: "MAJ = A AND B",
      place: "Two-of-three pair votes · Living Device",
      truth: "Third input still completes · Living Device",
      blurb: "Law: Majority vote — two-of-three pair votes on Living Device.",
    };
  }
  if (missionId === "sf.schmitt2") {
    return {
      title: "Schmitt slow-edge clean",
      missionId,
      goal: "CLEAN = SLOW AND EN",
      place: "Enabled slow edge cleans · Living Device",
      truth: "Dual threshold still snaps · Living Device",
      blurb: "Law: Schmitt clean — enabled slow edge cleans on Living Device.",
    };
  }

  if (missionId === "sf.beat3") {
    return {
      title: "Ready-valid beat fire",
      missionId,
      goal: "FIRE = VALID AND READY",
      place: "Both high fires beat · Living Device",
      truth: "Skid still catches stall · Living Device",
      blurb: "Law: Ready-valid beat — both high fires beat on Living Device.",
    };
  }
  if (missionId === "sf.burst3") {
    return {
      title: "Length-start burst open",
      missionId,
      goal: "BURST = LEN AND START",
      place: "Length with start opens burst · Living Device",
      truth: "Beat-count still decrements · Living Device",
      blurb: "Law: Burst start — length with start opens burst on Living Device.",
    };
  }
  if (missionId === "sf.id3") {
    return {
      title: "Same-id response match",
      missionId,
      goal: "MATCH = SAME AND VALID",
      place: "Same valid ids complete txn · Living Device",
      truth: "Reorder still buffers · Living Device",
      blurb: "Law: ID match — same valid ids complete txn on Living Device.",
    };
  }
  if (missionId === "sf.cred3") {
    return {
      title: "Nonzero credit send",
      missionId,
      goal: "OK = CNT AND SEND",
      place: "Nonzero credit allows send · Living Device",
      truth: "Return still increments · Living Device",
      blurb: "Law: Credit check — nonzero credit allows send on Living Device.",
    };
  }
  if (missionId === "sf.vc3") {
    return {
      title: "Classed VC credit go",
      missionId,
      goal: "GO = CLASS AND CRED",
      place: "Classed credit advances VC · Living Device",
      truth: "Escape still breaks deadlock · Living Device",
      blurb: "Law: VC credit go — classed credit advances VC on Living Device.",
    };
  }
  if (missionId === "sf.lock3") {
    return {
      title: "Owner bus lock hold",
      missionId,
      goal: "LOCK = OWN AND HOLD",
      place: "Owner hold keeps lock · Living Device",
      truth: "Atomic still RMW · Living Device",
      blurb: "Law: Bus lock hold — owner hold keeps lock on Living Device.",
    };
  }
  if (missionId === "sf.split3") {
    return {
      title: "Wide beat lane split",
      missionId,
      goal: "LANE = WIDE AND EN",
      place: "Enabled wide splits lanes · Living Device",
      truth: "Strobe still masks bytes · Living Device",
      blurb: "Law: Lane split — enabled wide splits lanes on Living Device.",
    };
  }
  if (missionId === "sf.rdy3") {
    return {
      title: "Active space ready",
      missionId,
      goal: "READY = SPACE AND ACTIVE",
      place: "Active with space is ready · Living Device",
      truth: "Almost-full still deasserts · Living Device",
      blurb: "Law: Downstream ready — active with space is ready on Living Device.",
    };
  }

  if (missionId === "sf.cla3") {
    return {
      title: "CLA generate-or-propagate",
      missionId,
      goal: "C = G OR P",
      place: "Generate or propagate arms carry · Living Device",
      truth: "Prefix still parallelizes · Living Device",
      blurb: "Law: CLA carry arm — generate or propagate arms carry on Living Device.",
    };
  }
  if (missionId === "sf.rot2") {
    return {
      title: "Rotate with shift amount",
      missionId,
      goal: "OUT = IN AND SH",
      place: "Input with shift rotates · Living Device",
      truth: "Wrap still reconnects MSB · Living Device",
      blurb: "Law: Rotate enable — input with shift rotates on Living Device.",
    };
  }
  if (missionId === "sf.pop3") {
    return {
      title: "Popcount enabled bit",
      missionId,
      goal: "CNT = BIT AND EN",
      place: "Enabled one-bits count · Living Device",
      truth: "Tree still sums · Living Device",
      blurb: "Law: Popcount bit — enabled one-bits count on Living Device.",
    };
  }
  if (missionId === "sf.bcd2") {
    return {
      title: "Binary-to-BCD enable",
      missionId,
      goal: "BCD = BIN AND EN",
      place: "Enabled binary becomes BCD · Living Device",
      truth: "Double-dabble still shifts · Living Device",
      blurb: "Law: BCD convert — enabled binary becomes BCD on Living Device.",
    };
  }
  if (missionId === "sf.crc2") {
    return {
      title: "CRC poly data step",
      missionId,
      goal: "CRC = DATA AND POLY",
      place: "Data with poly updates CRC · Living Device",
      truth: "LFSR still shifts · Living Device",
      blurb: "Law: CRC step — data with poly updates CRC on Living Device.",
    };
  }
  if (missionId === "sf.lut2") {
    return {
      title: "Enabled LUT address read",
      missionId,
      goal: "DOUT = ADDR AND EN",
      place: "Enabled address reads LUT · Living Device",
      truth: "Init still programs bits · Living Device",
      blurb: "Law: LUT read — enabled address reads LUT on Living Device.",
    };
  }
  if (missionId === "sf.cmp3") {
    return {
      title: "Enabled greater-than",
      missionId,
      goal: "GT = AGT AND EN",
      place: "Enabled greater-than asserts · Living Device",
      truth: "Subtract still signs · Living Device",
      blurb: "Law: Compare GT — enabled greater-than asserts on Living Device.",
    };
  }
  if (missionId === "sf.shl2") {
    return {
      title: "Logical shift left",
      missionId,
      goal: "OUT = IN AND SH",
      place: "Input with amount shifts left · Living Device",
      truth: "Zero still fills LSB · Living Device",
      blurb: "Law: Shift left — input with amount shifts left on Living Device.",
    };
  }

  if (missionId === "sf.lsq2") {
    return {
      title: "LSQ load allocate",
      missionId,
      goal: "ENT = LD AND ADDR",
      place: "Load with address enters LSQ · Living Device",
      truth: "Age still orders · Living Device",
      blurb: "Law: LSQ allocate — load with address enters LSQ on Living Device.",
    };
  }
  if (missionId === "sf.stq2") {
    return {
      title: "STQ store enqueue",
      missionId,
      goal: "Q = ST AND DATA",
      place: "Store with data queues · Living Device",
      truth: "Commit still drains · Living Device",
      blurb: "Law: STQ enqueue — store with data queues on Living Device.",
    };
  }
  if (missionId === "sf.byp3") {
    return {
      title: "Producer-need bypass",
      missionId,
      goal: "BYP = PROD AND NEED",
      place: "Producer meets need bypasses · Living Device",
      truth: "Priority still picks EX over MEM · Living Device",
      blurb: "Law: Bypass forward — producer meets need bypasses on Living Device.",
    };
  }
  if (missionId === "sf.raw3") {
    return {
      title: "RAW write-read hazard",
      missionId,
      goal: "HAZ = WR AND RD",
      place: "Write-read same reg hazards · Living Device",
      truth: "Scoreboard still tracks · Living Device",
      blurb: "Law: RAW hazard — write-read same reg hazards on Living Device.",
    };
  }
  if (missionId === "sf.fwd2") {
    return {
      title: "EX-or-MEM forward source",
      missionId,
      goal: "SEL = EX OR MEM",
      place: "EX or MEM stage can forward · Living Device",
      truth: "Priority still prefers younger · Living Device",
      blurb: "Law: Forward select — EX or MEM stage can forward on Living Device.",
    };
  }
  if (missionId === "sf.rob2") {
    return {
      title: "ROB slot allocate",
      missionId,
      goal: "SLOT = ALLOC AND SPACE",
      place: "Alloc with space takes slot · Living Device",
      truth: "In-order still commits · Living Device",
      blurb: "Law: ROB allocate — alloc with space takes slot on Living Device.",
    };
  }
  if (missionId === "sf.iq2") {
    return {
      title: "IQ dispatch enter",
      missionId,
      goal: "IQ = DISP AND ROOM",
      place: "Dispatch with room enters IQ · Living Device",
      truth: "Readiness still gates issue · Living Device",
      blurb: "Law: IQ dispatch — dispatch with room enters IQ on Living Device.",
    };
  }
  if (missionId === "sf.wake4") {
    return {
      title: "Done wakes waiter",
      missionId,
      goal: "WAKE = DONE AND WAIT",
      place: "Done result wakes waiter · Living Device",
      truth: "Tag still broadcasts · Living Device",
      blurb: "Law: Wake waiting — done result wakes waiter on Living Device.",
    };
  }

  if (missionId === "sf.merge3") {
    return {
      title: "Dual-lane wide merge",
      missionId,
      goal: "WIDE = L0 AND L1",
      place: "Both lanes merge wide · Living Device",
      truth: "Align still packs · Living Device",
      blurb: "Law: Lane merge — both lanes merge wide on Living Device.",
    };
  }
  if (missionId === "sf.wide2") {
    return {
      title: "Narrow pack to wide",
      missionId,
      goal: "WIDE = NARROW AND PACK",
      place: "Packed narrow becomes wide · Living Device",
      truth: "Gear-box still ratios · Living Device",
      blurb: "Law: Width pack — packed narrow becomes wide on Living Device.",
    };
  }
  if (missionId === "sf.req3") {
    return {
      title: "Valid address request",
      missionId,
      goal: "REQ = ADDR AND VALID",
      place: "Valid address issues request · Living Device",
      truth: "Decode still maps · Living Device",
      blurb: "Law: Address request — valid address issues request on Living Device.",
    };
  }
  if (missionId === "sf.resp3") {
    return {
      title: "Last-data response done",
      missionId,
      goal: "DONE = DATA AND LAST",
      place: "Last data completes response · Living Device",
      truth: "Id still matches · Living Device",
      blurb: "Law: Response done — last data completes response on Living Device.",
    };
  }
  if (missionId === "sf.arb3") {
    return {
      title: "Any-request arbiter busy",
      missionId,
      goal: "BUSY = REQA OR REQB",
      place: "Any request keeps arbiter busy · Living Device",
      truth: "Grant still one-hots · Living Device",
      blurb: "Law: Arbiter busy — any request keeps arbiter busy on Living Device.",
    };
  }
  if (missionId === "sf.skid4") {
    return {
      title: "Full-valid skid stall",
      missionId,
      goal: "STALL = FULL AND IN_V",
      place: "Full with valid stalls input · Living Device",
      truth: "Capture still hides one beat · Living Device",
      blurb: "Law: Skid stall — full with valid stalls input on Living Device.",
    };
  }
  if (missionId === "sf.flit4") {
    return {
      title: "Valid tail end-of-packet",
      missionId,
      goal: "EOP = TAIL AND VALID",
      place: "Valid tail ends packet · Living Device",
      truth: "Head still opens · Living Device",
      blurb: "Law: End-of-packet — valid tail ends packet on Living Device.",
    };
  }
  if (missionId === "sf.qos4") {
    return {
      title: "Weighted eligible win",
      missionId,
      goal: "WIN = WEIGHT AND ELIG",
      place: "Weighted eligible wins · Living Device",
      truth: "Deficit still accumulates · Living Device",
      blurb: "Law: QoS weight win — weighted eligible wins on Living Device.",
    };
  }

  if (missionId === "sf.div3") {
    return {
      title: "Divide op enable",
      missionId,
      goal: "DIV = OP AND EN",
      place: "Enabled div op divides · Living Device",
      truth: "Latency still multi-cycles · Living Device",
      blurb: "Law: Div enable — enabled div op divides on Living Device.",
    };
  }
  if (missionId === "sf.rem2") {
    return {
      title: "Remainder op enable",
      missionId,
      goal: "REM = OP AND EN",
      place: "Enabled rem op remainders · Living Device",
      truth: "Sign still follows dividend · Living Device",
      blurb: "Law: Rem enable — enabled rem op remainders on Living Device.",
    };
  }
  if (missionId === "sf.fence3") {
    return {
      title: "Pred-succ memory fence",
      missionId,
      goal: "FENCE = PRED AND SUCC",
      place: "Pred-succ orders memory · Living Device",
      truth: "IO still separates · Living Device",
      blurb: "Law: Memory fence — pred-succ orders memory on Living Device.",
    };
  }
  if (missionId === "sf.ecall2") {
    return {
      title: "System-call trap",
      missionId,
      goal: "TRAP = SYS AND EN",
      place: "Enabled system call traps · Living Device",
      truth: "Privilege still elevates · Living Device",
      blurb: "Law: ECALL trap — enabled system call traps on Living Device.",
    };
  }
  if (missionId === "sf.mux2") {
    return {
      title: "Select steers data1",
      missionId,
      goal: "Y = SEL AND D1",
      place: "Select steers data1 · Living Device",
      truth: "ALU still sources B · Living Device",
      blurb: "Law: Datapath mux — select steers data1 on Living Device.",
    };
  }
  if (missionId === "sf.isa2") {
    return {
      title: "Matching opcode hit",
      missionId,
      goal: "HIT = OPC AND MATCH",
      place: "Matching opcode hits ISA · Living Device",
      truth: "Illegal still traps · Living Device",
      blurb: "Law: ISA opcode hit — matching opcode hits ISA on Living Device.",
    };
  }
  if (missionId === "sf.sub2") {
    return {
      title: "Subtract op enable",
      missionId,
      goal: "SUB = OP AND EN",
      place: "Enabled sub op subtracts · Living Device",
      truth: "Invert-B still forms · Living Device",
      blurb: "Law: Sub enable — enabled sub op subtracts on Living Device.",
    };
  }
  if (missionId === "sf.add3") {
    return {
      title: "Add op enable",
      missionId,
      goal: "ADD = OP AND EN",
      place: "Enabled add op adds · Living Device",
      truth: "Carry still chains · Living Device",
      blurb: "Law: Add enable — enabled add op adds on Living Device.",
    };
  }

  if (missionId === "sf.sop2") {
    return {
      title: "SOP any-term cover",
      missionId,
      goal: "COVER = TERM0 OR TERM1",
      place: "Any term covers · Living Device",
      truth: "Don't-cares still free · Living Device",
      blurb: "Law: SOP cover — any product term covers on Living Device.",
    };
  }
  if (missionId === "sf.pos2") {
    return {
      title: "POS all-clause hold",
      missionId,
      goal: "HOLD = CLAUSE0 AND CLAUSE1",
      place: "All clauses hold · Living Device",
      truth: "Maxterms still dual · Living Device",
      blurb: "Law: POS hold — every sum clause must hold on Living Device.",
    };
  }
  if (missionId === "sf.prime2") {
    return {
      title: "Essential unique prime",
      missionId,
      goal: "ESS = PRIME AND UNIQUE",
      place: "Unique prime is essential · Living Device",
      truth: "Non-essential still optional · Living Device",
      blurb: "Law: Essential prime — unique prime cover is essential on Living Device.",
    };
  }
  if (missionId === "sf.cov3") {
    return {
      title: "Full on-set cover",
      missionId,
      goal: "FULL = ON AND COVERED",
      place: "On-set fully covered · Living Device",
      truth: "Off-set still ignored · Living Device",
      blurb: "Law: Full cover — entire on-set is covered on Living Device.",
    };
  }
  if (missionId === "sf.nand4") {
    return {
      title: "NAND of both inputs",
      missionId,
      goal: "Y = NOT (A AND B)",
      place: "NAND of both · Living Device",
      truth: "Universal still builds all · Living Device",
      blurb: "Law: NAND both — low only when both high on Living Device.",
    };
  }
  if (missionId === "sf.nor4") {
    return {
      title: "NOR of either input",
      missionId,
      goal: "Y = NOT (A OR B)",
      place: "NOR of either · Living Device",
      truth: "Universal still dual · Living Device",
      blurb: "Law: NOR either — high only when both low on Living Device.",
    };
  }
  if (missionId === "sf.dist3") {
    return {
      title: "AND-over-OR distribute",
      missionId,
      goal: "EXP witnesses A AND (B OR C)",
      place: "AND distributes over OR · Living Device",
      truth: "Factor still reverses · Living Device",
      blurb: "Law: Distribute expand — AND distributes over OR on Living Device.",
    };
  }
  if (missionId === "sf.compl3") {
    return {
      title: "DeMorgan complement push",
      missionId,
      goal: "PUSH = NOT A OR NOT B",
      place: "Complement pushes through AND · Living Device",
      truth: "OR dual still holds · Living Device",
      blurb: "Law: Complement push — NOT through AND becomes OR on Living Device.",
    };
  }

  if (missionId === "sf.tag3") {
    return {
      title: "Tag-index match",
      missionId,
      goal: "MATCH = TAG \u2227 IDX",
      place: "Tag compare match \u00b7 Living Device",
      truth: "Hierarchy still deepens \u00b7 Living Device",
      blurb: "Law: Tag match \u2014 tag with index matches line on Living Device.",
    };
  }
  if (missionId === "sf.way4") {
    return {
      title: "Valid way hit",
      missionId,
      goal: "HIT = WAY \u2227 V",
      place: "Way hit select \u00b7 Living Device",
      truth: "Hierarchy still deepens \u00b7 Living Device",
      blurb: "Law: Way hit \u2014 valid way select hits on Living Device.",
    };
  }
  if (missionId === "sf.set3") {
    return {
      title: "Enabled set select",
      missionId,
      goal: "SEL = IDX \u2227 EN",
      place: "Set index decode \u00b7 Living Device",
      truth: "Hierarchy still deepens \u00b7 Living Device",
      blurb: "Law: Set select \u2014 enabled index selects set on Living Device.",
    };
  }
  if (missionId === "sf.lru3") {
    return {
      title: "LRU victim pick",
      missionId,
      goal: "PICK = LRU \u2227 NEED",
      place: "LRU victim pick \u00b7 Living Device",
      truth: "Hierarchy still deepens \u00b7 Living Device",
      blurb: "Law: LRU pick \u2014 need picks LRU victim on Living Device.",
    };
  }
  if (missionId === "sf.mesi4") {
    return {
      title: "MESI shared probe",
      missionId,
      goal: "S = PROBE \u2227 HIT",
      place: "MESI shared probe \u00b7 Living Device",
      truth: "Hierarchy still deepens \u00b7 Living Device",
      blurb: "Law: MESI shared \u2014 probe hit enters S on Living Device.",
    };
  }
  if (missionId === "sf.inv4") {
    return {
      title: "Snoop invalidate",
      missionId,
      goal: "INV = SNOOP \u2227 HIT",
      place: "Snoop invalidate \u00b7 Living Device",
      truth: "Hierarchy still deepens \u00b7 Living Device",
      blurb: "Law: Snoop inval \u2014 snoop hit invalidates on Living Device.",
    };
  }
  if (missionId === "sf.wb3") {
    return {
      title: "Dirty writeback fire",
      missionId,
      goal: "WB = DIRTY \u2227 EVICT",
      place: "Dirty writeback fire \u00b7 Living Device",
      truth: "Hierarchy still deepens \u00b7 Living Device",
      blurb: "Law: Writeback fire \u2014 dirty evict writes back on Living Device.",
    };
  }
  if (missionId === "sf.fill3") {
    return {
      title: "Miss fill request",
      missionId,
      goal: "REQ = MISS \u2227 EN",
      place: "Miss fill request \u00b7 Living Device",
      truth: "Hierarchy still deepens \u00b7 Living Device",
      blurb: "Law: Fill request \u2014 enabled miss requests fill on Living Device.",
    };
  }

  if (missionId === "sf.moore2") {
    return {
      title: "Moore state lamp",
      missionId,
      goal: "OUT = S1 \u2227 S0",
      place: "Moore state lamp \u00b7 Living Device",
      truth: "State still remembers · Living Device",
      blurb: "Law: Moore lamp \u2014 state-only output when both bits high on Living Device.",
    };
  }
  if (missionId === "sf.mealy2") {
    return {
      title: "Mealy input gate",
      missionId,
      goal: "Z = S \u2227 X",
      place: "Mealy input gate \u00b7 Living Device",
      truth: "State still remembers · Living Device",
      blurb: "Law: Mealy gate \u2014 state and input fire output on Living Device.",
    };
  }
  if (missionId === "sf.onehot2") {
    return {
      title: "One-hot legal check",
      missionId,
      goal: "OK = W0 \u2295 W1",
      place: "One-hot legal check \u00b7 Living Device",
      truth: "State still remembers · Living Device",
      blurb: "Law: One-hot OK \u2014 exclusive single hot is legal on Living Device.",
    };
  }
  if (missionId === "sf.jk2") {
    return {
      title: "JK toggle arm",
      missionId,
      goal: "T = J \u2227 K",
      place: "JK toggle arm \u00b7 Living Device",
      truth: "State still remembers · Living Device",
      blurb: "Law: JK toggle \u2014 both high arms toggle on Living Device.",
    };
  }
  if (missionId === "sf.sr2") {
    return {
      title: "SR forbidden detect",
      missionId,
      goal: "BAD = S \u2227 R",
      place: "SR forbidden both \u00b7 Living Device",
      truth: "State still remembers · Living Device",
      blurb: "Law: SR forbidden \u2014 both high is illegal on Living Device.",
    };
  }
  if (missionId === "sf.toggle2") {
    return {
      title: "T enable gate",
      missionId,
      goal: "EN = T \u2227 CLK",
      place: "T enable gate \u00b7 Living Device",
      truth: "State still remembers · Living Device",
      blurb: "Law: T enable \u2014 T with clock enables toggle on Living Device.",
    };
  }
  if (missionId === "sf.traffic2") {
    return {
      title: "Traffic walk grant",
      missionId,
      goal: "WALK = BTN \u2227 GREEN",
      place: "Traffic walk grant \u00b7 Living Device",
      truth: "State still remembers · Living Device",
      blurb: "Law: Traffic walk \u2014 button on green grants walk on Living Device.",
    };
  }
  if (missionId === "sf.mutex2") {
    return {
      title: "Mutex single grant",
      missionId,
      goal: "GNT = REQ \u2227 FREE",
      place: "Mutex single grant \u00b7 Living Device",
      truth: "State still remembers · Living Device",
      blurb: "Law: Mutex grant \u2014 request while free grants on Living Device.",
    };
  }

  if (missionId === "sf.beat4") {
    return {
      title: "Ready-valid beat fire",
      missionId,
      goal: "FIRE = VALID \u2227 READY",
      place: "Ready-valid beat fire \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Beat fire \u2014 valid with ready transfers one beat on Living Device.",
    };
  }
  if (missionId === "sf.burst4") {
    return {
      title: "Burst length start",
      missionId,
      goal: "START = LEN \u2227 GO",
      place: "Burst length start \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Burst start \u2014 length with go starts burst on Living Device.",
    };
  }
  if (missionId === "sf.id4") {
    return {
      title: "Same-ID match complete",
      missionId,
      goal: "DONE = SAME \u2227 VALID",
      place: "Same-ID match complete \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: ID match \u2014 same ID with valid completes on Living Device.",
    };
  }
  if (missionId === "sf.cred4") {
    return {
      title: "Credit send allow",
      missionId,
      goal: "SEND = CNT \u2227 REQ",
      place: "Credit send allow \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Credit send \u2014 credit with request allows send on Living Device.",
    };
  }
  if (missionId === "sf.vc4") {
    return {
      title: "VC class credit advance",
      missionId,
      goal: "ADV = CLASS \u2227 CRED",
      place: "VC class credit advance \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: VC advance \u2014 classed credit advances VC on Living Device.",
    };
  }
  if (missionId === "sf.lock4") {
    return {
      title: "Bus lock hold",
      missionId,
      goal: "HOLD = OWN \u2227 LOCK",
      place: "Bus lock hold \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Bus lock \u2014 owner with lock holds bus on Living Device.",
    };
  }
  if (missionId === "sf.split4") {
    return {
      title: "Lane split enable",
      missionId,
      goal: "SPLIT = WIDE \u2227 EN",
      place: "Lane split enable \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Lane split \u2014 enabled wide splits lanes on Living Device.",
    };
  }
  if (missionId === "sf.rdy2") {
    return {
      title: "Active-space ready",
      missionId,
      goal: "READY = SPACE \u2227 ACTIVE",
      place: "Active-space ready \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Active ready \u2014 active with space is ready on Living Device.",
    };
  }

  if (missionId === "sf.pred2") {
    return {
      title: "Branch predict take",
      missionId,
      goal: "TAKE = PRED \u2227 VALID",
      place: "Branch predict take \u00b7 Living Device",
      truth: "Pipe still moves · Living Device",
      blurb: "Law: Predict take \u2014 valid prediction takes branch on Living Device.",
    };
  }
  if (missionId === "sf.btb4") {
    return {
      title: "BTB target hit",
      missionId,
      goal: "HIT = TAG \u2227 V",
      place: "BTB target hit \u00b7 Living Device",
      truth: "Pipe still moves · Living Device",
      blurb: "Law: BTB hit \u2014 valid tag match hits BTB on Living Device.",
    };
  }
  if (missionId === "sf.flush2") {
    return {
      title: "Mispredict pipe flush",
      missionId,
      goal: "FLUSH = MISP \u2227 EN",
      place: "Mispredict pipe flush \u00b7 Living Device",
      truth: "Pipe still moves · Living Device",
      blurb: "Law: Pipe flush \u2014 enabled mispredict flushes on Living Device.",
    };
  }
  if (missionId === "sf.stall2") {
    return {
      title: "Load-use stall",
      missionId,
      goal: "STALL = LOAD \u2227 USE",
      place: "Load-use stall \u00b7 Living Device",
      truth: "Pipe still moves · Living Device",
      blurb: "Law: Load-use stall \u2014 load with use stalls on Living Device.",
    };
  }
  if (missionId === "sf.haz2") {
    return {
      title: "Data hazard detect",
      missionId,
      goal: "HAZ = WAW \u2228 RAW",
      place: "Data hazard detect \u00b7 Living Device",
      truth: "Pipe still moves · Living Device",
      blurb: "Law: Data hazard \u2014 WAW or RAW asserts hazard on Living Device.",
    };
  }
  if (missionId === "sf.fwd4") {
    return {
      title: "EX/MEM forward select",
      missionId,
      goal: "FWD = MATCH \u2227 EN",
      place: "EX/MEM forward select \u00b7 Living Device",
      truth: "Pipe still moves · Living Device",
      blurb: "Law: Forward select \u2014 enabled match forwards on Living Device.",
    };
  }
  if (missionId === "sf.kill4") {
    return {
      title: "Younger op kill",
      missionId,
      goal: "KILL = FLUSH \u2227 YOUNG",
      place: "Younger op kill \u00b7 Living Device",
      truth: "Pipe still moves · Living Device",
      blurb: "Law: Younger kill \u2014 flush kills younger ops on Living Device.",
    };
  }
  if (missionId === "sf.wb4") {
    return {
      title: "Writeback port grant",
      missionId,
      goal: "GNT = READY \u2227 REQ",
      place: "Writeback port grant \u00b7 Living Device",
      truth: "Pipe still moves · Living Device",
      blurb: "Law: WB grant \u2014 ready request grants writeback on Living Device.",
    };
  }

  if (missionId === "sf.pc3") {
    return {
      title: "PC plus four",
      missionId,
      goal: "NPC = PC \u2227 EN",
      place: "PC plus four \u00b7 Living Device",
      truth: "ISA still executes · Living Device",
      blurb: "Law: PC+4 \u2014 enabled PC advances next fetch on Living Device.",
    };
  }
  if (missionId === "sf.imm3") {
    return {
      title: "Immediate mux pick",
      missionId,
      goal: "IMM = SEL \u2227 RAW",
      place: "Immediate mux pick \u00b7 Living Device",
      truth: "ISA still executes · Living Device",
      blurb: "Law: Imm mux \u2014 select with raw forms immediate on Living Device.",
    };
  }
  if (missionId === "sf.alu4") {
    return {
      title: "ALU op enable",
      missionId,
      goal: "Y = OP \u2227 EN",
      place: "ALU op enable \u00b7 Living Device",
      truth: "ISA still executes · Living Device",
      blurb: "Law: ALU enable \u2014 enabled op drives result on Living Device.",
    };
  }
  if (missionId === "sf.beq3") {
    return {
      title: "Branch equal take",
      missionId,
      goal: "TAKE = EQ \u2227 EN",
      place: "Branch equal take \u00b7 Living Device",
      truth: "ISA still executes · Living Device",
      blurb: "Law: BEQ take \u2014 enabled equal takes branch on Living Device.",
    };
  }
  if (missionId === "sf.lw3") {
    return {
      title: "Load word fire",
      missionId,
      goal: "LOAD = MEM \u2227 EN",
      place: "Load word fire \u00b7 Living Device",
      truth: "ISA still executes · Living Device",
      blurb: "Law: LW fire \u2014 enabled mem access loads word on Living Device.",
    };
  }
  if (missionId === "sf.sw4") {
    return {
      title: "Store word fire",
      missionId,
      goal: "STORE = MEM \u2227 EN",
      place: "Store word fire \u00b7 Living Device",
      truth: "ISA still executes · Living Device",
      blurb: "Law: SW fire \u2014 enabled mem access stores word on Living Device.",
    };
  }
  if (missionId === "sf.csr3") {
    return {
      title: "CSR read enable",
      missionId,
      goal: "RDATA = CSR \u2227 EN",
      place: "CSR read enable \u00b7 Living Device",
      truth: "ISA still executes · Living Device",
      blurb: "Law: CSR read \u2014 enabled CSR returns data on Living Device.",
    };
  }
  if (missionId === "sf.trap3") {
    return {
      title: "Trap vector take",
      missionId,
      goal: "VEC = EXC \u2227 EN",
      place: "Trap vector take \u00b7 Living Device",
      truth: "ISA still executes · Living Device",
      blurb: "Law: Trap vector \u2014 enabled exception vectors on Living Device.",
    };
  }

  if (missionId === "sf.setup3") {
    return {
      title: "Setup slack ok",
      missionId,
      goal: "OK = DATA \u2227 CLK",
      place: "Setup slack ok \u00b7 Living Device",
      truth: "Time still binds · Living Device",
      blurb: "Law: Setup OK \u2014 data with clock edge meets setup on Living Device.",
    };
  }
  if (missionId === "sf.hold3") {
    return {
      title: "Hold after edge",
      missionId,
      goal: "HOLD = DATA \u2227 CLK",
      place: "Hold after edge \u00b7 Living Device",
      truth: "Time still binds · Living Device",
      blurb: "Law: Hold OK \u2014 data after edge meets hold on Living Device.",
    };
  }
  if (missionId === "sf.skew3") {
    return {
      title: "Clock skew budget",
      missionId,
      goal: "BUDGET = SKEW \u2227 SLACK",
      place: "Clock skew budget \u00b7 Living Device",
      truth: "Time still binds · Living Device",
      blurb: "Law: Skew budget \u2014 skew with slack stays in budget on Living Device.",
    };
  }
  if (missionId === "sf.meta3") {
    return {
      title: "Metastability resolve",
      missionId,
      goal: "RES = META \u2227 WAIT",
      place: "Metastability resolve \u00b7 Living Device",
      truth: "Time still binds · Living Device",
      blurb: "Law: Meta resolve \u2014 wait through metastability resolves on Living Device.",
    };
  }
  if (missionId === "sf.sync3") {
    return {
      title: "Two-flop sync lock",
      missionId,
      goal: "LOCK = D \u2227 CLK",
      place: "Two-flop sync lock \u00b7 Living Device",
      truth: "Time still binds · Living Device",
      blurb: "Law: Sync lock \u2014 data on local clock locks domain on Living Device.",
    };
  }
  if (missionId === "sf.async3") {
    return {
      title: "Async assert catch",
      missionId,
      goal: "CATCH = ASYNC \u2227 EN",
      place: "Async assert catch \u00b7 Living Device",
      truth: "Time still binds · Living Device",
      blurb: "Law: Async catch \u2014 enabled async assert is caught on Living Device.",
    };
  }
  if (missionId === "sf.edge3") {
    return {
      title: "Rising edge pulse",
      missionId,
      goal: "PULSE = D \u2227 PREV",
      place: "Rising edge pulse \u00b7 Living Device",
      truth: "Time still binds · Living Device",
      blurb: "Law: Rise pulse \u2014 D with PREV low pattern pulses on Living Device.",
    };
  }
  if (missionId === "sf.latch3") {
    return {
      title: "Level latch open",
      missionId,
      goal: "Q = D \u2227 G",
      place: "Level latch open \u00b7 Living Device",
      truth: "Time still binds · Living Device",
      blurb: "Law: Latch open \u2014 gate high passes D to Q on Living Device.",
    };
  }

  if (missionId === "sf.noise3") {
    return {
      title: "Noise margin safe",
      missionId,
      goal: "SAFE = VIN \u2227 MARGIN",
      place: "Noise margin safe \u00b7 Living Device",
      truth: "Levels still hold · Living Device",
      blurb: "Law: Noise safe \u2014 input with margin stays valid on Living Device.",
    };
  }
  if (missionId === "sf.glitch4") {
    return {
      title: "Static hazard glitch",
      missionId,
      goal: "GLITCH = HAZ \u2227 TRANS",
      place: "Static hazard glitch \u00b7 Living Device",
      truth: "Levels still hold · Living Device",
      blurb: "Law: Hazard glitch \u2014 hazard with transition glitches on Living Device.",
    };
  }
  if (missionId === "sf.tri3") {
    return {
      title: "Tri-state drive",
      missionId,
      goal: "BUS = EN \u2227 D",
      place: "Tri-state drive \u00b7 Living Device",
      truth: "Levels still hold · Living Device",
      blurb: "Law: Tri-state drive \u2014 enable with data drives bus on Living Device.",
    };
  }
  if (missionId === "sf.od3") {
    return {
      title: "Open-drain wire",
      missionId,
      goal: "WIRE = PULL \u2227 IDLE",
      place: "Open-drain wire \u00b7 Living Device",
      truth: "Levels still hold · Living Device",
      blurb: "Law: Open-drain \u2014 pull-up with idle floats high on Living Device.",
    };
  }
  if (missionId === "sf.hyst3") {
    return {
      title: "Hysteresis band",
      missionId,
      goal: "OUT = IN \u2227 BAND",
      place: "Hysteresis band \u00b7 Living Device",
      truth: "Levels still hold · Living Device",
      blurb: "Law: Hysteresis \u2014 input with band switches cleanly on Living Device.",
    };
  }
  if (missionId === "sf.zdet3") {
    return {
      title: "Floating Z detect",
      missionId,
      goal: "Z = FLOAT \u2227 SENSE",
      place: "Floating Z detect \u00b7 Living Device",
      truth: "Levels still hold · Living Device",
      blurb: "Law: Z detect \u2014 floating sense detects Z on Living Device.",
    };
  }
  if (missionId === "sf.maj4") {
    return {
      title: "Majority vote",
      missionId,
      goal: "MAJ = A \u2227 B",
      place: "Majority vote \u00b7 Living Device",
      truth: "Levels still hold · Living Device",
      blurb: "Law: Majority \u2014 agreeing pair votes majority on Living Device.",
    };
  }
  if (missionId === "sf.schmitt3") {
    return {
      title: "Schmitt clean",
      missionId,
      goal: "CLEAN = SLOW \u2227 EN",
      place: "Schmitt clean \u00b7 Living Device",
      truth: "Levels still hold · Living Device",
      blurb: "Law: Schmitt clean \u2014 enabled slow edge cleans on Living Device.",
    };
  }

  if (missionId === "sf.tag4") {
    return {
      title: "Tag-index match",
      missionId,
      goal: "MATCH = TAG \u2227 IDX",
      place: "Tag compare match \u00b7 Living Device",
      truth: "Hierarchy still deepens · Living Device",
      blurb: "Law: Tag match \u2014 tag with index matches line on Living Device.",
    };
  }
  if (missionId === "sf.way5") {
    return {
      title: "Valid way hit",
      missionId,
      goal: "HIT = WAY \u2227 V",
      place: "Way hit select \u00b7 Living Device",
      truth: "Hierarchy still deepens · Living Device",
      blurb: "Law: Way hit \u2014 valid way select hits on Living Device.",
    };
  }
  if (missionId === "sf.set4") {
    return {
      title: "Enabled set select",
      missionId,
      goal: "SEL = IDX \u2227 EN",
      place: "Set index decode \u00b7 Living Device",
      truth: "Hierarchy still deepens · Living Device",
      blurb: "Law: Set select \u2014 enabled index selects set on Living Device.",
    };
  }
  if (missionId === "sf.lru4") {
    return {
      title: "LRU victim pick",
      missionId,
      goal: "PICK = LRU \u2227 NEED",
      place: "LRU victim pick \u00b7 Living Device",
      truth: "Hierarchy still deepens · Living Device",
      blurb: "Law: LRU pick \u2014 need picks LRU victim on Living Device.",
    };
  }
  if (missionId === "sf.mesi5") {
    return {
      title: "MESI shared probe",
      missionId,
      goal: "S = PROBE \u2227 HIT",
      place: "MESI shared probe \u00b7 Living Device",
      truth: "Hierarchy still deepens · Living Device",
      blurb: "Law: MESI shared \u2014 probe hit enters S on Living Device.",
    };
  }
  if (missionId === "sf.inv5") {
    return {
      title: "Snoop invalidate",
      missionId,
      goal: "INV = SNOOP \u2227 HIT",
      place: "Snoop invalidate \u00b7 Living Device",
      truth: "Hierarchy still deepens · Living Device",
      blurb: "Law: Snoop inval \u2014 snoop hit invalidates on Living Device.",
    };
  }
  if (missionId === "sf.wb5") {
    return {
      title: "Dirty writeback fire",
      missionId,
      goal: "WB = DIRTY \u2227 EVICT",
      place: "Dirty writeback fire \u00b7 Living Device",
      truth: "Hierarchy still deepens · Living Device",
      blurb: "Law: Writeback fire \u2014 dirty evict writes back on Living Device.",
    };
  }
  if (missionId === "sf.fill4") {
    return {
      title: "Miss fill request",
      missionId,
      goal: "REQ = MISS \u2227 EN",
      place: "Miss fill request \u00b7 Living Device",
      truth: "Hierarchy still deepens · Living Device",
      blurb: "Law: Fill request \u2014 enabled miss requests fill on Living Device.",
    };
  }

  if (missionId === "sf.token4") {
    return {
      title: "Token grant pass",
      missionId,
      goal: "PASS = TOKEN \u2227 REQ",
      place: "Token grant pass \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Token pass \u2014 token with request grants pass on Living Device.",
    };
  }
  if (missionId === "sf.route4") {
    return {
      title: "Route match hit",
      missionId,
      goal: "HIT = DST \u2227 MATCH",
      place: "Route match hit \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Route hit \u2014 dest match hits route on Living Device.",
    };
  }
  if (missionId === "sf.hop4") {
    return {
      title: "Hop count advance",
      missionId,
      goal: "ADV = HOP \u2227 EN",
      place: "Hop count advance \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Hop advance \u2014 enabled hop advances count on Living Device.",
    };
  }
  if (missionId === "sf.turn4") {
    return {
      title: "Turn model allow",
      missionId,
      goal: "ALLOW = TURN \u2227 LEGAL",
      place: "Turn model allow \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Turn allow \u2014 legal turn is allowed on Living Device.",
    };
  }
  if (missionId === "sf.nack4") {
    return {
      title: "NACK retry fire",
      missionId,
      goal: "RETRY = NACK \u2227 EN",
      place: "NACK retry fire \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: NACK retry \u2014 enabled NACK retries on Living Device.",
    };
  }
  if (missionId === "sf.ack4") {
    return {
      title: "ACK complete beat",
      missionId,
      goal: "DONE = ACK \u2227 LAST",
      place: "ACK complete beat \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: ACK done \u2014 ACK with last completes on Living Device.",
    };
  }
  if (missionId === "sf.skid5") {
    return {
      title: "Skid buffer stall",
      missionId,
      goal: "STALL = FULL \u2227 IN_V",
      place: "Skid buffer stall \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: Skid stall \u2014 full with valid stalls input on Living Device.",
    };
  }
  if (missionId === "sf.flit5") {
    return {
      title: "End-of-packet flit",
      missionId,
      goal: "EOP = TAIL \u2227 VALID",
      place: "End-of-packet flit \u00b7 Living Device",
      truth: "Link still flows · Living Device",
      blurb: "Law: EOP \u2014 valid tail ends packet on Living Device.",
    };
  }

  if (missionId === "sf.nmos2") {
    return {
      title: "nMOS pull-down on",
      missionId,
      goal: "PD = G \u2227 EN",
      place: "nMOS pull-down on \u00b7 Living Device",
      truth: "Silicon still switches · Living Device",
      blurb: "Law: nMOS on \u2014 gate with enable pulls down on Living Device.",
    };
  }
  if (missionId === "sf.pmos2") {
    return {
      title: "pMOS pull-up on",
      missionId,
      goal: "PU = G \u2227 EN",
      place: "pMOS pull-up on \u00b7 Living Device",
      truth: "Silicon still switches · Living Device",
      blurb: "Law: pMOS on \u2014 active gate with enable pulls up on Living Device.",
    };
  }
  if (missionId === "sf.pass2") {
    return {
      title: "Pass transistor enable",
      missionId,
      goal: "Y = EN \u2227 D",
      place: "Pass transistor enable \u00b7 Living Device",
      truth: "Silicon still switches · Living Device",
      blurb: "Law: Pass enable \u2014 enable with data conducts on Living Device.",
    };
  }
  if (missionId === "sf.ratio2") {
    return {
      title: "Ratioed fight win",
      missionId,
      goal: "OK = PD \u2227 PU",
      place: "Ratioed fight win \u00b7 Living Device",
      truth: "Silicon still switches · Living Device",
      blurb: "Law: Ratioed win \u2014 PD with PU load reaches valid low on Living Device.",
    };
  }
  if (missionId === "sf.aoi2") {
    return {
      title: "AOI complex enable",
      missionId,
      goal: "Y = AND \u2227 OR",
      place: "AOI complex enable \u00b7 Living Device",
      truth: "Silicon still switches · Living Device",
      blurb: "Law: AOI enable \u2014 AND with OR path densifies on Living Device.",
    };
  }
  if (missionId === "sf.oai2") {
    return {
      title: "OAI complex enable",
      missionId,
      goal: "Y = OR \u2227 AND",
      place: "OAI complex enable \u00b7 Living Device",
      truth: "Silicon still switches · Living Device",
      blurb: "Law: OAI enable \u2014 OR with AND path densifies on Living Device.",
    };
  }
  if (missionId === "sf.tg2") {
    return {
      title: "Transmission gate pass",
      missionId,
      goal: "Y = EN \u2227 D",
      place: "Transmission gate pass \u00b7 Living Device",
      truth: "Silicon still switches · Living Device",
      blurb: "Law: TG pass \u2014 enable with data passes full levels on Living Device.",
    };
  }
  if (missionId === "sf.keeper2") {
    return {
      title: "Weak keeper hold",
      missionId,
      goal: "HOLD = DRV \u2227 WEAK",
      place: "Weak keeper hold \u00b7 Living Device",
      truth: "Silicon still switches · Living Device",
      blurb: "Law: Keeper hold \u2014 drive with weak retain holds node on Living Device.",
    };
  }

  return null;
}
