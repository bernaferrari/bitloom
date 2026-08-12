export type LogisimCorpusFixture = Readonly<{
  id: string;
  profile: "classic" | "evolution";
  purpose: string;
  xml: string;
  expectedKinds: readonly string[];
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
    xml: `<project source="logisim-evolution" version="1.0"><circuit name="bus"><comp lib="0" loc="(50,50)" name="Splitter"><a name="fanout" val="4"/><a name="bitwidth" val="8"/></comp><comp lib="0" loc="(120,50)" name="Tunnel"><a name="label" val="DATA"/></comp></circuit></project>`,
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
];
