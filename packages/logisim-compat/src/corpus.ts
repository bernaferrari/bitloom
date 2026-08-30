export type LogicLevel = "0" | "1" | "X" | "Z";

export type LogisimTruthVector = Readonly<{
  inputs: Readonly<Record<string, LogicLevel>>;
  outputs: Readonly<Record<string, LogicLevel>>;
}>;

export type LogisimCorpusFixture = Readonly<{
  id: string;
  profile: "classic" | "evolution";
  purpose: string;
  xml: string;
  expectedKinds: readonly string[];
  truth?: readonly LogisimTruthVector[];
  timing?: readonly LogisimTruthVector[];
}>;

/** Small clean-room corpus covering the constructs we claim to inspect. */
export const LOGISIM_CORPUS: readonly LogisimCorpusFixture[] = [
  {
    id: "classic-combinational",
    profile: "classic",
    purpose: "pins, facing, labels, gates, and a wire",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="facing" val="east"/><a name="label" val="A"/></comp><comp lib="1" loc="(80,10)" name="NOT Gate"/><comp lib="0" loc="(150,10)" name="Output Pin"><a name="label" val="Y"/></comp><wire from="(30,10)" to="(80,10)"/></circuit></project>`,
  },
  {
    id: "evolution-hierarchy",
    profile: "evolution",
    purpose: "nested circuits and subcircuit preservation",
    expectedKinds: ["circuit", "component"],
    xml: `<project source="logisim-evolution" version="1.0"><circuit name="main"><comp lib="0" loc="(20,20)" name="Subcircuit"><a name="circuit" val="child"/></comp></circuit><circuit name="child"><comp lib="0" loc="(10,10)" name="AND Gate"/></circuit></project>`,
  },
  {
    id: "bus-and-splitter",
    profile: "evolution",
    purpose: "splitter and bus-oriented attributes remain visible",
    expectedKinds: ["circuit", "component"],
    xml: `<project source="logisim-evolution" version="1.0"><circuit name="bus"><comp lib="0" loc="(50,50)" name="Splitter"><a name="fanout" val="4"/><a name="bitwidth" val="8"/></comp><comp lib="0" loc="(120,50)" name="Tunnel"><a name="label" val="DATA"/></comp><comp lib="0" loc="(150,50)" name="Tunnel"><a name="label" val="DATA"/><a name="width" val="4"/></comp></circuit></project>`,
  },
  {
    id: "sequential-memory",
    profile: "classic",
    purpose: "clock, register, and memory classifications",
    expectedKinds: ["circuit", "component"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="state"><comp lib="0" loc="(20,20)" name="Clock"/><comp lib="4" loc="(80,20)" name="Register"><a name="width" val="8"/></comp><comp lib="5" loc="(160,20)" name="RAM"><a name="addrWidth" val="4"/></comp></circuit></project>`,
  },
  {
    id: "opaque-construct",
    profile: "classic",
    purpose: "unknown components and malformed wires cannot disappear",
    expectedKinds: ["circuit", "component", "wire", "unknown"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="opaque"><comp lib="9" loc="(20,20)" name="Future Magic"><a name="secret" val="keep"/></comp><wire from="bad" to="(10,10)"/><custom-widget value="preserve"/></circuit></project>`,
  },
  {
    id: "inverter-truth",
    profile: "classic",
    purpose: "mapped inverter matches the NOT truth table after import",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="A"/></comp><comp lib="1" loc="(80,10)" name="NOT Gate"/><comp lib="0" loc="(120,10)" name="Output Pin"><a name="label" val="Y"/></comp><wire from="(10,10)" to="(40,10)"/><wire from="(80,10)" to="(120,10)"/></circuit></project>`,
    truth: [
      { inputs: { A: "0" }, outputs: { Y: "1" } },
      { inputs: { A: "1" }, outputs: { Y: "0" } },
    ],
  },
  {
    id: "buffer-truth",
    profile: "classic",
    purpose: "mapped non-inverting buffer preserves 0, 1, and unknown levels",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="A"/></comp><comp lib="1" loc="(80,10)" name="Buffer"/><comp lib="0" loc="(120,10)" name="Output Pin"><a name="label" val="Y"/></comp><wire from="(10,10)" to="(40,10)"/><wire from="(80,10)" to="(120,10)"/></circuit></project>`,
    truth: [
      { inputs: { A: "0" }, outputs: { Y: "0" } },
      { inputs: { A: "1" }, outputs: { Y: "1" } },
      { inputs: { A: "X" }, outputs: { Y: "X" } },
    ],
  },
  {
    id: "and-truth",
    profile: "classic",
    purpose: "mapped AND matches the 2-input truth table after import",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="A"/></comp><comp lib="0" loc="(10,30)" name="Pin"><a name="label" val="B"/></comp><comp lib="1" loc="(80,20)" name="AND Gate"/><comp lib="0" loc="(120,20)" name="Output Pin"><a name="label" val="Y"/></comp><wire from="(10,10)" to="(40,10)"/><wire from="(10,30)" to="(40,30)"/><wire from="(80,20)" to="(120,20)"/></circuit></project>`,
    truth: [
      { inputs: { A: "0", B: "0" }, outputs: { Y: "0" } },
      { inputs: { A: "0", B: "1" }, outputs: { Y: "0" } },
      { inputs: { A: "1", B: "0" }, outputs: { Y: "0" } },
      { inputs: { A: "1", B: "1" }, outputs: { Y: "1" } },
    ],
  },
  {
    id: "register-timing",
    profile: "classic",
    purpose: "mapped register samples D on the rising clock edge",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,20)" name="Pin"><a name="label" val="D"/></comp><comp lib="0" loc="(60,50)" name="Clock"><a name="label" val="CLK"/></comp><comp lib="4" loc="(80,20)" name="Register"><a name="label" val="Q"/></comp><comp lib="0" loc="(120,20)" name="Output Pin"><a name="label" val="Y"/></comp><wire from="(10,20)" to="(40,20)"/><wire from="(60,50)" to="(60,40)"/><wire from="(80,20)" to="(120,20)"/></circuit></project>`,
    timing: [
      { inputs: { D: "1", CLK: "0" }, outputs: { Y: "0" } },
      { inputs: { D: "1", CLK: "1" }, outputs: { Y: "1" } },
      { inputs: { D: "0", CLK: "1" }, outputs: { Y: "1" } },
      { inputs: { D: "0", CLK: "0" }, outputs: { Y: "1" } },
      { inputs: { D: "0", CLK: "1" }, outputs: { Y: "0" } },
    ],
  },
  {
    id: "xor-parity-tree",
    profile: "classic",
    purpose: "two chained XOR gates compute odd parity; exercises multi-pass settle",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="A"/></comp><comp lib="0" loc="(10,30)" name="Pin"><a name="label" val="B"/></comp><comp lib="0" loc="(10,50)" name="Pin"><a name="label" val="C"/></comp><comp lib="1" loc="(80,20)" name="XOR Gate"/><comp lib="1" loc="(140,40)" name="XOR Gate"/><comp lib="0" loc="(180,40)" name="Output Pin"><a name="label" val="P"/></comp><wire from="(10,10)" to="(40,10)"/><wire from="(10,30)" to="(40,30)"/><wire from="(80,20)" to="(100,20)"/><wire from="(100,20)" to="(100,30)"/><wire from="(10,50)" to="(100,50)"/><wire from="(140,40)" to="(180,40)"/></circuit></project>`,
    truth: [
      { inputs: { A: "0", B: "0", C: "0" }, outputs: { P: "0" } },
      { inputs: { A: "1", B: "0", C: "0" }, outputs: { P: "1" } },
      { inputs: { A: "1", B: "1", C: "0" }, outputs: { P: "0" } },
      { inputs: { A: "1", B: "0", C: "1" }, outputs: { P: "0" } },
      { inputs: { A: "1", B: "1", C: "1" }, outputs: { P: "1" } },
    ],
  },
  {
    id: "four-state-or-and",
    profile: "classic",
    purpose: "AND dominance (0 wins over X) and OR dominance (1 wins over X) four-state semantics",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="A"/></comp><comp lib="0" loc="(10,30)" name="Pin"><a name="label" val="B"/></comp><comp lib="0" loc="(10,70)" name="Pin"><a name="label" val="C"/></comp><comp lib="1" loc="(80,20)" name="AND Gate"/><comp lib="1" loc="(140,40)" name="OR Gate"/><comp lib="0" loc="(180,40)" name="Output Pin"><a name="label" val="Y"/></comp><wire from="(10,10)" to="(40,10)"/><wire from="(10,30)" to="(40,30)"/><wire from="(80,20)" to="(100,20)"/><wire from="(100,20)" to="(100,30)"/><wire from="(10,70)" to="(100,70)"/><wire from="(100,70)" to="(100,50)"/><wire from="(140,40)" to="(180,40)"/></circuit></project>`,
    truth: [
      { inputs: { A: "0", B: "X", C: "X" }, outputs: { Y: "X" } },
      { inputs: { A: "1", B: "1", C: "X" }, outputs: { Y: "1" } },
      { inputs: { A: "1", B: "0", C: "Z" }, outputs: { Y: "X" } },
      { inputs: { A: "0", B: "X", C: "1" }, outputs: { Y: "1" } },
      { inputs: { A: "1", B: "X", C: "0" }, outputs: { Y: "X" } },
      { inputs: { A: "1", B: "1", C: "0" }, outputs: { Y: "1" } },
    ],
  },
  {
    id: "splitter-bit-split",
    profile: "classic",
    purpose:
      "even-split Splitter fans a 4-bit bus into four 1-bit legs; X lands on its own leg only",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="B0"/></comp><comp lib="0" loc="(10,50)" name="Pin"><a name="label" val="B1"/></comp><comp lib="0" loc="(10,90)" name="Pin"><a name="label" val="B2"/></comp><comp lib="0" loc="(10,130)" name="Pin"><a name="label" val="B3"/></comp><comp lib="0" loc="(80,10)" name="Splitter"><a name="fanout" val="4"/><a name="bitwidth" val="4"/></comp><comp lib="0" loc="(160,10)" name="Pin"><a name="output" val="true"/><a name="label" val="Y0"/></comp><comp lib="0" loc="(160,50)" name="Pin"><a name="output" val="true"/><a name="label" val="Y1"/></comp><comp lib="0" loc="(160,90)" name="Pin"><a name="output" val="true"/><a name="label" val="Y2"/></comp><comp lib="0" loc="(160,130)" name="Pin"><a name="output" val="true"/><a name="label" val="Y3"/></comp><wire from="(10,10)" to="(80,10)"/><wire from="(10,50)" to="(80,50)"/><wire from="(10,90)" to="(80,90)"/><wire from="(10,130)" to="(80,130)"/><wire from="(120,10)" to="(160,10)"/><wire from="(120,50)" to="(160,50)"/><wire from="(120,90)" to="(160,90)"/><wire from="(120,130)" to="(160,130)"/></circuit></project>`,
    truth: [
      {
        inputs: { B0: "0", B1: "1", B2: "0", B3: "1" },
        outputs: { Y0: "0", Y1: "1", Y2: "0", Y3: "1" },
      },
      {
        inputs: { B0: "1", B1: "1", B2: "1", B3: "1" },
        outputs: { Y0: "1", Y1: "1", Y2: "1", Y3: "1" },
      },
      {
        inputs: { B0: "X", B1: "1", B2: "0", B3: "1" },
        outputs: { Y0: "X", Y1: "1", Y2: "0", Y3: "1" },
      },
    ],
  },
  {
    id: "bit-extender-zero-sign",
    profile: "classic",
    purpose: "Bit Extender widens 4 to 8 bits; zero-fill and sign-fill instances side by side",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="A0"/></comp><comp lib="0" loc="(10,50)" name="Pin"><a name="label" val="A1"/></comp><comp lib="0" loc="(10,90)" name="Pin"><a name="label" val="A2"/></comp><comp lib="0" loc="(10,130)" name="Pin"><a name="label" val="A3"/></comp><comp lib="0" loc="(80,10)" name="Bit Extender"><a name="in_width" val="4"/><a name="out_width" val="8"/><a name="extend_type" val="zero"/></comp><comp lib="0" loc="(260,10)" name="Bit Extender"><a name="in_width" val="4"/><a name="out_width" val="8"/><a name="extend_type" val="sign"/></comp><comp lib="0" loc="(160,130)" name="Pin"><a name="output" val="true"/><a name="label" val="Z3"/></comp><comp lib="0" loc="(160,170)" name="Pin"><a name="output" val="true"/><a name="label" val="Z4"/></comp><comp lib="0" loc="(340,130)" name="Pin"><a name="output" val="true"/><a name="label" val="S3"/></comp><comp lib="0" loc="(340,170)" name="Pin"><a name="output" val="true"/><a name="label" val="S4"/></comp><wire from="(10,10)" to="(80,10)"/><wire from="(10,50)" to="(80,50)"/><wire from="(10,90)" to="(80,90)"/><wire from="(10,130)" to="(80,130)"/><wire from="(10,10)" to="(260,10)"/><wire from="(10,50)" to="(260,50)"/><wire from="(10,90)" to="(260,90)"/><wire from="(10,130)" to="(260,130)"/><wire from="(120,130)" to="(160,130)"/><wire from="(120,170)" to="(160,170)"/><wire from="(300,130)" to="(340,130)"/><wire from="(300,170)" to="(340,170)"/></circuit></project>`,
    truth: [
      {
        inputs: { A0: "1", A1: "0", A2: "1", A3: "1" },
        outputs: { Z3: "1", Z4: "0", S3: "1", S4: "1" },
      },
      {
        inputs: { A0: "0", A1: "1", A2: "0", A3: "X" },
        outputs: { Z3: "X", Z4: "0", S3: "X", S4: "X" },
      },
      {
        inputs: { A0: "X", A1: "1", A2: "0", A3: "0" },
        outputs: { Z3: "0", Z4: "0", S3: "0", S4: "0" },
      },
    ],
  },
  {
    id: "rom4-truth",
    profile: "classic",
    purpose: "2-bit-address ROM reads its programmed 4-word contents; X address reads X",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,20)" name="Pin"><a name="label" val="A1"/></comp><comp lib="0" loc="(10,40)" name="Pin"><a name="label" val="A0"/></comp><comp lib="5" loc="(100,30)" name="ROM"><a name="addrWidth" val="2"/><a name="dataWidth" val="1"/><a name="contents" val="0110"/></comp><comp lib="0" loc="(140,30)" name="Pin"><a name="output" val="true"/><a name="label" val="Y"/></comp><wire from="(10,20)" to="(60,20)"/><wire from="(10,40)" to="(60,40)"/><wire from="(100,30)" to="(140,30)"/></circuit></project>`,
    truth: [
      { inputs: { A1: "0", A0: "0" }, outputs: { Y: "0" } },
      { inputs: { A1: "0", A0: "1" }, outputs: { Y: "1" } },
      { inputs: { A1: "1", A0: "0" }, outputs: { Y: "1" } },
      { inputs: { A1: "1", A0: "1" }, outputs: { Y: "0" } },
      { inputs: { A1: "X", A0: "1" }, outputs: { Y: "X" } },
    ],
  },
  {
    id: "pla-truth",
    profile: "classic",
    purpose: "2-input PLA reads its programmed 4-word table; X address reads X",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,20)" name="Pin"><a name="label" val="A1"/></comp><comp lib="0" loc="(10,40)" name="Pin"><a name="label" val="A0"/></comp><comp lib="9" loc="(100,30)" name="PLA"><a name="inputs" val="2"/><a name="contents" val="0110"/></comp><comp lib="0" loc="(140,30)" name="Pin"><a name="output" val="true"/><a name="label" val="Y"/></comp><wire from="(10,20)" to="(60,20)"/><wire from="(10,40)" to="(60,40)"/><wire from="(100,30)" to="(140,30)"/></circuit></project>`,
    truth: [
      { inputs: { A1: "0", A0: "0" }, outputs: { Y: "0" } },
      { inputs: { A1: "0", A0: "1" }, outputs: { Y: "1" } },
      { inputs: { A1: "1", A0: "0" }, outputs: { Y: "1" } },
      { inputs: { A1: "1", A0: "1" }, outputs: { Y: "0" } },
      { inputs: { A1: "X", A0: "1" }, outputs: { Y: "X" } },
    ],
  },
  {
    id: "pla-exotic-width",
    profile: "classic",
    purpose:
      "a PLA with an input count outside the scalar 2-input subset stays fail-closed unsupported",
    expectedKinds: ["circuit", "component"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="9" loc="(20,20)" name="PLA"><a name="inputs" val="4"/></comp></circuit></project>`,
  },
  {
    id: "ram8-timing",
    profile: "classic",
    purpose: "8x1 RAM writes and reads cells; X data-on-write poisons a cell until overwritten",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,0)" name="Pin"><a name="label" val="A2"/></comp><comp lib="0" loc="(10,20)" name="Pin"><a name="label" val="A1"/></comp><comp lib="0" loc="(10,40)" name="Pin"><a name="label" val="A0"/></comp><comp lib="0" loc="(10,60)" name="Pin"><a name="label" val="WE"/></comp><comp lib="0" loc="(10,80)" name="Pin"><a name="label" val="D"/></comp><comp lib="5" loc="(100,30)" name="RAM"><a name="addrWidth" val="3"/><a name="dataWidth" val="1"/></comp><comp lib="0" loc="(140,30)" name="Pin"><a name="output" val="true"/><a name="label" val="Q"/></comp><wire from="(10,0)" to="(60,0)"/><wire from="(10,20)" to="(60,20)"/><wire from="(10,40)" to="(60,40)"/><wire from="(10,60)" to="(60,60)"/><wire from="(10,80)" to="(60,80)"/><wire from="(100,30)" to="(140,30)"/></circuit></project>`,
    timing: [
      { inputs: { A2: "1", A1: "0", A0: "1", WE: "1", D: "1" }, outputs: { Q: "1" } },
      { inputs: { A2: "1", A1: "0", A0: "1", WE: "0", D: "0" }, outputs: { Q: "1" } },
      { inputs: { A2: "0", A1: "0", A0: "0", WE: "0", D: "0" }, outputs: { Q: "0" } },
      { inputs: { A2: "1", A1: "0", A0: "1", WE: "0", D: "0" }, outputs: { Q: "1" } },
      { inputs: { A2: "1", A1: "0", A0: "1", WE: "1", D: "X" }, outputs: { Q: "X" } },
      { inputs: { A2: "1", A1: "0", A0: "1", WE: "0", D: "0" }, outputs: { Q: "X" } },
      { inputs: { A2: "1", A1: "0", A0: "1", WE: "1", D: "0" }, outputs: { Q: "0" } },
      { inputs: { A2: "X", A1: "0", A0: "1", WE: "1", D: "1" }, outputs: { Q: "X" } },
      { inputs: { A2: "0", A1: "0", A0: "0", WE: "1", D: "1" }, outputs: { Q: "1" } },
    ],
  },
  {
    id: "counter-timing",
    profile: "classic",
    purpose: "2-bit counter increments on each clock rise and saturates at 3",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(60,60)" name="Clock"><a name="label" val="CLK"/></comp><comp lib="4" loc="(80,20)" name="Counter"><a name="width" val="2"/></comp><comp lib="0" loc="(120,20)" name="Pin"><a name="output" val="true"/><a name="label" val="Q0"/></comp><comp lib="0" loc="(120,40)" name="Pin"><a name="output" val="true"/><a name="label" val="Q1"/></comp><wire from="(60,60)" to="(60,40)"/><wire from="(80,20)" to="(120,20)"/><wire from="(80,40)" to="(120,40)"/></circuit></project>`,
    timing: [
      { inputs: { CLK: "0" }, outputs: { Q0: "0", Q1: "0" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "1", Q1: "0" } },
      { inputs: { CLK: "0" }, outputs: { Q0: "1", Q1: "0" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "0", Q1: "1" } },
      { inputs: { CLK: "0" }, outputs: { Q0: "0", Q1: "1" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "1", Q1: "1" } },
      { inputs: { CLK: "0" }, outputs: { Q0: "1", Q1: "1" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "1", Q1: "1" } },
      { inputs: { CLK: "X" }, outputs: { Q0: "1", Q1: "1" } },
      { inputs: { CLK: "1" }, outputs: { Q0: "1", Q1: "1" } },
    ],
  },
  {
    id: "shiftreg-timing",
    profile: "classic",
    purpose: "4-bit shift register shifts serial data left on each clock rise",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="D"/></comp><comp lib="0" loc="(60,60)" name="Clock"><a name="label" val="CLK"/></comp><comp lib="4" loc="(100,20)" name="Shift Register"><a name="width" val="4"/><a name="length" val="4"/></comp><comp lib="0" loc="(180,20)" name="Pin"><a name="output" val="true"/><a name="label" val="Q0"/></comp><comp lib="0" loc="(180,60)" name="Pin"><a name="output" val="true"/><a name="label" val="Q1"/></comp><comp lib="0" loc="(180,100)" name="Pin"><a name="output" val="true"/><a name="label" val="Q2"/></comp><comp lib="0" loc="(180,140)" name="Pin"><a name="output" val="true"/><a name="label" val="Q3"/></comp><wire from="(10,10)" to="(60,10)"/><wire from="(60,60)" to="(60,50)"/><wire from="(140,20)" to="(180,20)"/><wire from="(140,60)" to="(180,60)"/><wire from="(140,100)" to="(180,100)"/><wire from="(140,140)" to="(180,140)"/></circuit></project>`,
    timing: [
      { inputs: { D: "1", CLK: "0" }, outputs: { Q0: "0", Q1: "0", Q2: "0", Q3: "0" } },
      { inputs: { D: "1", CLK: "1" }, outputs: { Q0: "1", Q1: "0", Q2: "0", Q3: "0" } },
      { inputs: { D: "0", CLK: "0" }, outputs: { Q0: "1", Q1: "0", Q2: "0", Q3: "0" } },
      { inputs: { D: "0", CLK: "1" }, outputs: { Q0: "0", Q1: "1", Q2: "0", Q3: "0" } },
      { inputs: { D: "1", CLK: "0" }, outputs: { Q0: "0", Q1: "1", Q2: "0", Q3: "0" } },
      { inputs: { D: "1", CLK: "1" }, outputs: { Q0: "1", Q1: "0", Q2: "1", Q3: "0" } },
      { inputs: { D: "1", CLK: "0" }, outputs: { Q0: "1", Q1: "0", Q2: "1", Q3: "0" } },
      { inputs: { D: "1", CLK: "1" }, outputs: { Q0: "1", Q1: "1", Q2: "0", Q3: "1" } },
      { inputs: { D: "X", CLK: "0" }, outputs: { Q0: "1", Q1: "1", Q2: "0", Q3: "1" } },
      { inputs: { D: "X", CLK: "1" }, outputs: { Q0: "X", Q1: "1", Q2: "1", Q3: "0" } },
    ],
  },
  {
    id: "jkff-timing",
    profile: "classic",
    purpose: "edge JK flip-flop holds, sets, resets, toggles, and refuses to edge on an X clock",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="J"/></comp><comp lib="0" loc="(10,30)" name="Pin"><a name="label" val="K"/></comp><comp lib="0" loc="(60,60)" name="Clock"><a name="label" val="CLK"/></comp><comp lib="4" loc="(90,20)" name="JK Flip-Flop"/><comp lib="0" loc="(160,20)" name="Pin"><a name="output" val="true"/><a name="label" val="Q"/></comp><wire from="(10,10)" to="(50,10)"/><wire from="(10,30)" to="(50,30)"/><wire from="(60,60)" to="(60,50)"/><wire from="(90,20)" to="(160,20)"/></circuit></project>`,
    timing: [
      { inputs: { J: "1", K: "1", CLK: "0" }, outputs: { Q: "0" } },
      { inputs: { J: "1", K: "1", CLK: "1" }, outputs: { Q: "1" } },
      { inputs: { J: "1", K: "1", CLK: "0" }, outputs: { Q: "1" } },
      { inputs: { J: "1", K: "1", CLK: "1" }, outputs: { Q: "0" } },
      { inputs: { J: "1", K: "0", CLK: "0" }, outputs: { Q: "0" } },
      { inputs: { J: "1", K: "0", CLK: "1" }, outputs: { Q: "1" } },
      { inputs: { J: "0", K: "1", CLK: "1" }, outputs: { Q: "1" } },
      { inputs: { J: "1", K: "1", CLK: "X" }, outputs: { Q: "1" } },
      { inputs: { J: "1", K: "1", CLK: "0" }, outputs: { Q: "1" } },
      { inputs: { J: "1", K: "1", CLK: "1" }, outputs: { Q: "0" } },
      { inputs: { J: "X", K: "0", CLK: "0" }, outputs: { Q: "0" } },
      { inputs: { J: "X", K: "0", CLK: "1" }, outputs: { Q: "X" } },
      { inputs: { J: "0", K: "0", CLK: "1" }, outputs: { Q: "0" } },
    ],
  },
  {
    id: "sr-timing",
    profile: "classic",
    purpose:
      "level SR latch sets, resets, holds, resolves the forbidden pair to X, and lets a known control dominate an unknown partner",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="S"/></comp><comp lib="0" loc="(10,30)" name="Pin"><a name="label" val="R"/></comp><comp lib="4" loc="(90,20)" name="SR Flip-Flop"/><comp lib="0" loc="(160,20)" name="Pin"><a name="output" val="true"/><a name="label" val="Q"/></comp><wire from="(10,10)" to="(50,10)"/><wire from="(10,30)" to="(50,30)"/><wire from="(90,20)" to="(160,20)"/></circuit></project>`,
    timing: [
      { inputs: { S: "1", R: "0" }, outputs: { Q: "1" } },
      { inputs: { S: "0", R: "0" }, outputs: { Q: "1" } },
      { inputs: { S: "0", R: "1" }, outputs: { Q: "0" } },
      { inputs: { S: "1", R: "1" }, outputs: { Q: "X" } },
      { inputs: { S: "0", R: "0" }, outputs: { Q: "0" } },
      { inputs: { S: "X", R: "1" }, outputs: { Q: "0" } },
      { inputs: { S: "1", R: "X" }, outputs: { Q: "1" } },
      { inputs: { S: "X", R: "0" }, outputs: { Q: "1" } },
    ],
  },
  {
    id: "button-truth",
    profile: "classic",
    purpose: "momentary button drives its labeled net like an input pin; undriven reads X",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Button"><a name="label" val="GO"/></comp><comp lib="0" loc="(80,10)" name="LED"><a name="label" val="Y"/></comp><wire from="(10,10)" to="(80,10)"/></circuit></project>`,
    truth: [
      { inputs: { GO: "0" }, outputs: { Y: "0" } },
      { inputs: { GO: "1" }, outputs: { Y: "1" } },
      { inputs: { GO: "X" }, outputs: { Y: "X" } },
    ],
  },
  {
    id: "hexdigit-truth",
    profile: "classic",
    purpose: "hex digit display consumes its input net without driving it",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="A"/><a name="width" val="4"/></comp><comp lib="0" loc="(80,10)" name="Hex Digit Display"><a name="label" val="HEX"/></comp><wire from="(10,10)" to="(80,10)"/></circuit></project>`,
    truth: [
      { inputs: { A: "0" }, outputs: { HEX: "0" } },
      { inputs: { A: "1" }, outputs: { HEX: "1" } },
      { inputs: { A: "X" }, outputs: { HEX: "X" } },
    ],
  },
  {
    id: "tunnel-truth",
    profile: "classic",
    purpose: "same-label tunnels alias one net and an X rides the alias unchanged",
    expectedKinds: ["circuit", "component", "wire"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Pin"><a name="label" val="A"/><a name="width" val="4"/></comp><comp lib="0" loc="(60,10)" name="Tunnel"><a name="label" val="DATA"/><a name="width" val="4"/></comp><comp lib="0" loc="(120,10)" name="Tunnel"><a name="label" val="DATA"/><a name="width" val="4"/></comp><comp lib="0" loc="(160,10)" name="Pin"><a name="output" val="true"/><a name="label" val="Y"/><a name="width" val="4"/></comp><wire from="(10,10)" to="(60,10)"/><wire from="(120,10)" to="(160,10)"/></circuit></project>`,
    truth: [
      { inputs: { A: "0" }, outputs: { Y: "0" } },
      { inputs: { A: "1" }, outputs: { Y: "1" } },
      { inputs: { A: "X" }, outputs: { Y: "X" } },
    ],
  },
  {
    id: "tunnel-width-mismatch",
    profile: "classic",
    purpose: "same-label tunnels with disagreeing widths stay fail-closed unsupported",
    expectedKinds: ["circuit", "component"],
    xml: `<project source="2.7.1" version="1.0"><circuit name="main"><comp lib="0" loc="(10,10)" name="Tunnel"><a name="label" val="DATA"/></comp><comp lib="0" loc="(40,10)" name="Tunnel"><a name="label" val="DATA"/><a name="width" val="4"/></comp></circuit></project>`,
  },
];
