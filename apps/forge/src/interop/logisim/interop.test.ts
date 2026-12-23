import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Engine } from "../../sim/engine";
import type { Project } from "../../model/types";
import { importCirc } from "./import";
import { exportCirc } from "./export";
const xml = `<project source="2.7.1" version="1.0"><lib name="0" desc="#Wiring"/><lib name="1" desc="#Gates"/><main name="main"/><circuit name="main">
<comp lib="0" name="Pin" loc="(20,30)"><a name="label" val="A"/></comp>
<comp lib="1" name="NOT Gate" loc="(80,30)"/>
<comp lib="0" name="Pin" loc="(100,30)"><a name="output" val="true"/><a name="label" val="Y"/></comp>
<wire from="(20,30)" to="(50,30)"/><wire from="(80,30)" to="(100,30)"/>
</circuit></project>`;
function truth(project: Project) {
  const circuit = project.circuits[project.main]!, a = circuit.parts.find(p => p.label === "A")!, y = circuit.parts.find(p => p.label === "Y")!;
  const engine = new Engine(); engine.compile(project, project.main);
  return [0, 1].map(value => { engine.setInput(a.id, value); return engine.value(engine.netAt(y.id, "i", "in"), 1); });
}
describe("Forge Logisim interoperability", () => {
  it("resolves real source pin anchors before replacing geometry and preserves logic on roundtrip", () => {
    const first = importCirc(xml); expect(first.report.errors).toEqual([]);
    expect(truth(first.project)).toEqual([{ v: 1, u: 0 }, { v: 0, u: 0 }]);
    const exported = exportCirc(first.project); expect(exported.report.errors).toEqual([]);
    const reopened = importCirc(exported.xml); expect(reopened.report.errors).toEqual([]);
    expect(truth(reopened.project)).toEqual(truth(first.project));
  });
  it("refuses unsafe XML and reports unsupported components instead of guessing", () => {
    expect(() => importCirc('<!DOCTYPE project SYSTEM "file:///etc/passwd"><project/>')).toThrow();
    const result = importCirc(xml.replace('NOT Gate', 'Mystery CPU'));
    expect(result.report.errors.join(" ")).toContain("not supported");
    expect(exportCirc({ ...result.project, circuits: { main: { id: "main", name: "main", parts: [{ id: "x", kind: "tty", x: 0, y: 0, rot: 0, props: {} }], wires: [], notes: [] } } }).xml).toBe("");
  });
});

it("matches all externally measured scalar vectors in every gate orientation", () => {
  const base = new URL("../../../../../test-vectors/logisim/", import.meta.url);
  const cases = JSON.parse(readFileSync(new URL("reference-truth.json", base), "utf8"));
  const imported = importCirc(readFileSync(new URL("fixtures/reference-scalar-gates.circ", base), "utf8"));
  expect(imported.report.errors).toEqual([]);
  for (const row of cases.rows) {
    const circuit = Object.values(imported.project.circuits).find(circuit => circuit.name === row.circuit)!;
    const engine = new Engine(); engine.compile(imported.project, circuit.id);
    for (const [label, value] of Object.entries(row.inputs)) engine.setInput(circuit.parts.find(part => part.label === label)!.id, Number(value));
    for (const [label, value] of Object.entries(row.outputs)) expect(engine.value(engine.netAt(circuit.parts.find(part => part.label === label)!.id, "i", "in"), 1), row.circuit).toEqual({ v: Number(value), u: 0 });
  }
});
const envelope = (body: string) => `<project source="2.7.1"><lib name="0" desc="#Wiring"/><lib name="1" desc="#Gates"/><lib name="2" desc="#Plexers"/><lib name="3" desc="#Arithmetic"/><main name="main"/><circuit name="main">${body}</circuit></project>`;
const pin = (name: string, x: number, y: number, output = false, width = 1) => `<comp lib="0" name="Pin" loc="(${x},${y})"><a name="label" val="${name}"/><a name="width" val="${width}"/><a name="output" val="${output}"/><a name="facing" val="${output ? "west" : "east"}"/></comp>`;
const tunnel = (name: string, x: number, y: number, width = 1) => `<comp lib="0" name="Tunnel" loc="(${x},${y})"><a name="label" val="${name}"/><a name="width" val="${width}"/></comp>`;
function runPins(project: Project, values: Record<string, number>, output: string, width = 1) {
  const main = project.circuits[project.main]!, engine = new Engine(); engine.compile(project, project.main);
  for (const [label, value] of Object.entries(values)) engine.setInput(main.parts.find(part => part.label === label)!.id, value);
  return engine.value(engine.netAt(main.parts.find(part => part.label === output)!.id, "i", "in"), width);
}
it("imports measured 4-input AND anchors and preserves them on export", () => {
  const file = envelope(`<comp lib="1" name="AND Gate" loc="(200,100)"><a name="inputs" val="4"/></comp>${[-20,-10,10,20].map((dy,i) => pin(`I${i}`,150,100+dy)).join("")}${pin("Y",200,100,true)}`);
  const imported = importCirc(file); expect(imported.report.errors).toEqual([]);
  const exported = exportCirc(imported.project); expect(exported.report.errors).toEqual([]);
  const reopened = importCirc(exported.xml); expect(reopened.report.errors).toEqual([]);
  for (let n = 0; n < 16; n++) for (const project of [imported.project, reopened.project]) expect(runPins(project, Object.fromEntries([0,1,2,3].map(i=>[`I${i}`,n>>i&1])), "Y")).toEqual({ v: n===15?1:0, u:0 });
});
it("imports packed multiplexer and adder ports, including scalar carry widths", () => {
  const mux = importCirc(envelope(`<comp lib="2" name="Multiplexer" loc="(200,100)"><a name="width" val="8"/></comp>${pin("A",170,90,false,8)}${pin("B",170,110,false,8)}${pin("S",180,120)}${pin("Y",200,100,true,8)}`));
  expect(mux.report.errors).toEqual([]);
  for (const s of [0,1]) expect(runPins(mux.project,{A:0x35,B:0xCA,S:s},"Y",8)).toEqual({v:s?0xCA:0x35,u:0});
  const add = importCirc(envelope(`<comp lib="3" name="Adder" loc="(200,100)"><a name="width" val="8"/></comp>${pin("A",160,90,false,8)}${pin("B",160,110,false,8)}${pin("Cin",180,80)}${pin("Y",200,100,true,8)}${pin("Carry",180,120,true)}`));
  expect(add.report.errors).toEqual([]);
  for(const project of [add.project, importCirc(exportCirc(add.project).xml).project]) { expect(runPins(project,{A:255,B:1,Cin:1},"Y",8)).toEqual({v:1,u:0}); expect(runPins(project,{A:255,B:1,Cin:1},"Carry")).toEqual({v:1,u:0}); }
});
it("keeps classic subcircuits editable, resolves forward definitions, and exports nested pins", () => {
  const file = envelope(`${pin("A",20,100)}${tunnel("a",20,100)}${tunnel("a",170,100)}<comp name="child" loc="(200,100)"/>${pin("Y",220,100,true)}<wire from="(200,100)" to="(220,100)"/>`).replace("</project>", `<circuit name="child"><a name="appearance" val="classic"/>${pin("A",20,30)}<comp lib="1" name="NOT Gate" loc="(80,30)"/>${pin("Y",100,30,true)}<wire from="(20,30)" to="(50,30)"/><wire from="(80,30)" to="(100,30)"/></circuit></project>`);
  const imported = importCirc(file); expect(imported.report.errors).toEqual([]);
  expect(Object.values(imported.project.circuits).flatMap(c=>c.parts).some(p=>p.kind==="chip")).toBe(true);
  const exported = exportCirc(imported.project); expect(exported.report.errors).toEqual([]);
  const reopened = importCirc(exported.xml); expect(reopened.report.errors).toEqual([]);
  expect(truth(reopened.project)).toEqual([{v:1,u:0},{v:0,u:0}]);
});
it("rejects exactly-one XOR and floating disabled multiplexer outputs", () => {
  expect(importCirc(envelope('<comp lib="1" name="XOR Gate" loc="(100,100)"><a name="inputs" val="3"/></comp>')).report.errors.join()).toContain("exactly-one");
  expect(importCirc(envelope('<comp lib="2" name="Multiplexer" loc="(100,100)"><a name="enable" val="true"/><a name="disabled" val="Z"/></comp>')).report.errors.join()).toContain("floating disabled");
});
it("keeps a multiplexer enable distinct from its address on a packed bus", () => {
  const file = envelope(`<comp lib="2" name="Multiplexer" loc="(200,100)"><a name="width" val="8"/><a name="enable" val="true"/></comp>${pin("A",170,90,false,8)}${pin("B",170,110,false,8)}${pin("S",180,120)}${pin("E",190,120)}${pin("Y",200,100,true,8)}`);
  const {project}=importCirc(file);
  for (const p of [project,importCirc(exportCirc(project).xml).project]) {
    for (const E of [0,1]) for(const S of [0,1]) {
      expect(runPins(p,{A:0x35,B:0xCA,S,E},"Y",8)).toEqual({v:E?(S?0xCA:0x35):0,u:0});
    }
  }
});
it("keeps split/merge bit order and ROM contents on packed buses", () => {
  const split = importCirc(envelope(`<comp lib="0" name="Splitter" loc="(100,100)"><a name="incoming" val="4"/><a name="fanout" val="4"/></comp>${pin("A",100,100,false,4)}${[0,1,2,3].map(i=>pin(`Q${i}`,120,60+i*10,true)).join("")}`));
  expect(split.report.errors).toEqual([]);
  for (const project of [split.project, importCirc(exportCirc(split.project).xml).project]) for(const i of [0,1,2,3]) expect(runPins(project,{A:0xA},`Q${i}`)).toEqual({v:0xA>>i&1,u:0});
  const merge = importCirc(envelope(`<comp lib="0" name="Splitter" loc="(100,100)"><a name="incoming" val="4"/><a name="fanout" val="4"/></comp>${pin("Y",100,100,true,4)}${[0,1,2,3].map(i=>pin(`I${i}`,120,60+i*10)).join("")}`));
  expect(merge.report.errors).toEqual([]); expect(runPins(merge.project,{I0:1,I1:0,I2:1,I3:0},"Y",4)).toEqual({v:5,u:0});
  const rom = importCirc(envelope(`<comp lib="4" name="ROM" loc="(100,100)"><a name="addrWidth" val="2"/><a name="dataWidth" val="8"/><a name="contents">addr/data: 2 8\n11 22 33 44</a></comp>${pin("A",100,110,false,2)}${pin("Y",340,160,true,8)}`));
  expect(rom.report.errors).toEqual([]);
  for(const project of [rom.project,importCirc(exportCirc(rom.project).xml).project]) for(let a=0;a<4;a++) expect(runPins(project,{A:a},"Y",8)).toEqual({v:[0x11,0x22,0x33,0x44][a],u:0});
});
it("preserves signed comparator semantics through an editable implementation", () => {
  const file = envelope(`<comp lib="3" name="Comparator" loc="(200,100)"><a name="width" val="8"/></comp>${pin("A",160,90,false,8)}${pin("B",160,110,false,8)}${pin("Y",200,110,true)}`);
  const imported = importCirc(file); expect(imported.report.errors).toEqual([]);
  expect(runPins(imported.project,{A:255,B:1},"Y")).toEqual({v:1,u:0});
  expect(runPins(imported.project,{A:1,B:255},"Y")).toEqual({v:0,u:0});
});
it("asynchronous-read separate-bus RAM captures on real clock edges", () => {
  const file = envelope(`<comp lib="4" name="RAM" loc="(100,100)"><a name="addrWidth" val="2"/><a name="dataWidth" val="8"/><a name="asyncread" val="true"/></comp>${pin("A",100,110,false,2)}${pin("D",100,190,false,8)}${pin("WE",100,150)}${pin("CLK",100,170)}${pin("Y",340,190,true,8)}`);
  const imported = importCirc(file); expect(imported.report.errors).toEqual([]);
  const project=imported.project, main=project.circuits[project.main]!, engine=new Engine(); engine.compile(project,project.main);
  const set=(label:string,value:number)=>engine.setInput(main.parts.find(p=>p.label===label)!.id,value);
  const read=()=>engine.value(engine.netAt(main.parts.find(p=>p.label==="Y")!.id,"i","in"),8);
  set("A",2);set("D",0xAB);set("WE",1);set("CLK",0);expect(read()).toEqual({v:0,u:0});set("CLK",1);expect(read()).toEqual({v:0xAB,u:0});set("A",1);expect(read()).toEqual({v:0,u:0});set("A",2);expect(read()).toEqual({v:0xAB,u:0});
});
it("imports measured classic counter controls and counts only on rising edges", () => {
  // Pinned external 4.1.0 observed trace: 0000,0000,0001,0001,0010.
  const file = envelope(`<comp lib="4" name="Counter" loc="(200,100)"><a name="width" val="4"/><a name="appearance" val="classic"/></comp>${pin("CLK",180,120)}${pin("CLR",190,120)}${pin("EN",170,110)}${pin("Y",200,100,true,4)}`);
  const imported = importCirc(file); expect(imported.report.errors).toEqual([]);
  const project=imported.project, main=project.circuits[project.main]!, engine=new Engine();engine.compile(project,project.main);
  const set=(label:string,value:number)=>engine.setInput(main.parts.find(part=>part.label===label)!.id,value);
  const read=()=>engine.value(engine.netAt(main.parts.find(part=>part.label==="Y")!.id,"i","in"),4);
  set("CLK",0);set("EN",1);set("CLR",1);expect(read()).toEqual({v:0,u:0});set("CLR",0);expect(read()).toEqual({v:0,u:0});set("CLK",1);expect(read()).toEqual({v:1,u:0});set("CLK",0);expect(read()).toEqual({v:1,u:0});set("CLK",1);expect(read()).toEqual({v:2,u:0});
});

it("preserves an inverted input through Logisim and all four AND rows", () => {
  const source = envelope(
    pin("A", 140, 80) + pin("B", 150, 120) + pin("Y", 200, 100, true) +
    '<comp lib="1" name="AND Gate" loc="(200,100)"><a name="inputs" val="2"/><a name="negate0" val="true"/></comp>',
  );
  const first = importCirc(source);
  expect(first.report.errors).toEqual([]);
  const encoded = exportCirc(first.project);
  expect(encoded.report.errors).toEqual([]);
  expect(encoded.xml).toContain('<a name="negate0" val="true"/>');
  const reopened = importCirc(encoded.xml);
  expect(reopened.report.errors).toEqual([]);
  for (const { project } of [first, reopened]) {
    const actual = [0, 1, 2, 3].map(i => runPins(project, { A: i >> 1, B: i & 1 }, "Y"));
    expect(actual).toEqual([0, 1, 0, 0].map(v => ({ v, u: 0 })));
  }
});

it.each(["half-adder", "full-adder", "comparator-2bit", "multiplexer-8to1"])(
  "keeps %s lab annotations editable without blocking the logic",
  (name) => {
    const base = new URL("../../../../../test-vectors/logisim/real-corpus/nishatrhythm-Digital-Logic-Design-Lab/", import.meta.url);
    const { project, report } = importCirc(readFileSync(new URL(name + ".circ", base), "utf8"));
    expect(report.errors).toEqual([]);
    const notes = project.circuits[project.main]!.notes;
    expect(notes.length).toBeGreaterThan(0);
    if (name === "half-adder") expect(notes.map(n => n.text).sort()).toEqual(["A", "B", "Carry", "Sum"]);
    notes[0]!.text = 'Label <A> & "B"';
    const exported = exportCirc(project);
    expect(exported.report.errors).toEqual([]);
    const reopened = importCirc(exported.xml);
    expect(reopened.report.errors).toEqual([]);
    expect(reopened.project.circuits[reopened.project.main]!.notes.map(n => n.text)).toEqual(notes.map(n => n.text));
  },
);

it("reports an active-low lamp instead of showing the opposite state", () => {
  const file = '<project source="2.7.1"><lib name="5" desc="#I/O"/><main name="main"/><circuit name="main"><comp lib="5" name="LED" loc="(100,100)"><a name="active" val="false"/></comp></circuit></project>';
  expect(importCirc(file).report.errors.join()).toContain("active-low");
});

it("lets the reader finish the README half adder and take all four cases back to .circ", () => {
  const file = new URL("../../../../../docs/examples/half-adder.circ", import.meta.url);
  const { project, report } = importCirc(readFileSync(file, "utf8"));
  expect(report.errors).toEqual([]);
  const circuit = project.circuits[project.main]!;
  const gate = circuit.parts.find((p) => p.kind === "and")!;
  const carry = circuit.parts.find((p) => p.label === "Carry")!;
  expect(circuit.wires.some((w) => w.to.part === carry.id)).toBe(false);
  circuit.wires.push({
    id: "finish-carry",
    from: { part: gate.id, pin: "o" },
    to: { part: carry.id, pin: "i" },
  });
  const saved = exportCirc(project);
  expect(saved.report.errors).toEqual([]);
  const reopened = importCirc(saved.xml);
  expect(reopened.report.errors).toEqual([]);
  for (const design of [project, reopened.project]) {
    for (const A of [0, 1]) for (const B of [0, 1]) {
      expect(runPins(design, { A, B }, "Sum")).toEqual({ v: A ^ B, u: 0 });
      expect(runPins(design, { A, B }, "Carry")).toEqual({ v: A & B, u: 0 });
    }
  }
});
