import { fileURLToPath } from "node:url";
import { buildDuo } from "../../game/duo";
import { buildRV } from "../../game/rvHardware";
import { changeDepth } from "../../game/depth";
import { programPipeline, mixedLoop } from "../../game/isaBridge";
import { buildMips } from "../../game/mips";
import { buildPipelineCpu } from "../../game/pipelineCpu";
import { Engine } from "../../sim/engine";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { computeTruthTable } from "../../ui/truthTable";
import { exportCirc } from "./export";
import { importCirc } from "./import";
import { loadSubmission } from "../../grading/submission";

function hybridCpu() {
  return programPipeline(changeDepth(buildPipelineCpu(), 8), mixedLoop);
}

const jar = process.env.LOGISIM_JAR;
const base = new URL("../../../../../test-vectors/logisim/", import.meta.url);
const labs = ["half-adder", "full-adder", "comparator-2bit"];
const lab = (name: string) =>
  readFileSync(
    new URL("real-corpus/nishatrhythm-Digital-Logic-Design-Lab/" + name + ".circ", base),
    "utf8",
  );

it.each([...labs, "multiplexer-8to1"])(
  "accepts annotated %s submissions through the grader",
  async (name) => {
    const loaded = await loadSubmission(lab(name), { importCirc: async () => importCirc });
    expect(loaded.format).toBe("logisim-circ");
    expect(loaded.project.circuits[loaded.project.main]!.notes.length).toBeGreaterThan(0);
  },
);

it("keeps the incomplete shift register out of grading", async () => {
  await expect(
    loadSubmission(lab("shift-register-incomplete"), { importCirc: async () => importCirc }),
  ).rejects.toThrow(/Shift Register/);
});

// Run against a separate simulator so equal bugs in import and export cannot cancel out.
it.skipIf(!jar)(
  "matches the reference on original files, converted logic and re-exported circuits",
  () => {
    const reference = JSON.parse(readFileSync(new URL("reference-ports.json", base), "utf8"));
    expect(createHash("sha256").update(readFileSync(jar!)).digest("hex")).toBe(reference.sha256);
    const dir = mkdtempSync(join(tmpdir(), "forge-logisim-"));
    function simulate(xml: string) {
      const path = join(dir, "main.circ");
      writeFileSync(path, xml);
      const table = execFileSync(
        process.env.JAVA ?? "java",
        ["-Djava.awt.headless=true", "-jar", jar!, "--tty", "table", path],
        { encoding: "utf8", timeout: 15000 },
      );
      return table
        .trim()
        .split(/\r?\n/)
        .slice(1)
        .map((row) => row.replace(/\s/g, ""));
    }
    try {
      for (const name of labs) {
        const original = lab(name);
        const expected = simulate(original);
        const { project } = importCirc(original);
        const data = computeTruthTable(project, project.main);
        if ("error" in data) throw new Error(data.error);
        expect(
          data.rows.map((row) => [...row.ins, ...row.outs.map((o) => (o.u ? "X" : o.v))].join("")),
        ).toEqual(expected);
        expect(simulate(exportCirc(project).xml)).toEqual(expected);
      }
      // With a single select bit we can check both control pins in all four
      // orientations against the external simulator without enumerating 24 inputs.
      const mux =
        importCirc(`<project source="2.7.1" version="1.0"><lib name="0" desc="#Wiring"/><lib name="2" desc="#Plexers"/><main name="main"/><circuit name="main">
      <comp lib="2" name="Multiplexer" loc="(200,100)"><a name="enable" val="true"/></comp>
      <comp lib="0" name="Pin" loc="(170,90)"/><comp lib="0" name="Pin" loc="(170,110)"/>
      <comp lib="0" name="Pin" loc="(180,120)"/><comp lib="0" name="Pin" loc="(190,120)"/>
      <comp lib="0" name="Pin" loc="(200,100)"><a name="output" val="true"/></comp>
    </circuit></project>`).project;
      const muxPart = mux.circuits[mux.main]!.parts.find((p) => p.kind === "mux")!;
      const muxRows = Array.from({ length: 16 }, (_, i) => {
        const [a, b, s, en] = i.toString(2).padStart(4, "0");
        return [a, b, s, en, en === "0" ? "0" : s === "1" ? b : a].join("");
      });
      for (const rot of [0, 1, 2, 3] as const) {
        muxPart.rot = rot;
        expect(simulate(exportCirc(mux).xml)).toEqual(muxRows);
      }
      const { project } = importCirc(lab("half-adder"));
      const gate = project.circuits[project.main]!.parts.find((p) => p.kind === "and")!;
      // This lab routes B to the upper AND input and A to the lower one. Invert A.
      gate.props.negate = 2;
      for (const rot of [0, 1, 2, 3] as const) {
        gate.rot = rot;
        expect(simulate(exportCirc(project).xml)).toEqual(["0000", "0111", "1010", "1100"]);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
  120000,
);

// The lab draws the same circuit twice, once from gates and once with a multiplexer.
// Drive each bank with the same 12 bits, including the independent enable terminals.
it("selects the right bit in both 8-to-1 designs for every data word, address and enable", () => {
  const { project } = importCirc(lab("multiplexer-8to1"));
  const reopened = importCirc(exportCirc(project).xml);
  expect(reopened.report.errors).toEqual([]);
  for (const board of [project, reopened.project]) {
    const engine = new Engine();
    engine.compile(board, board.main);
    const parts = board.circuits[board.main]!.parts;
    const at = (x: number, y: number) => {
      const coord = (n: number) => (board === project ? n : 15 + 2 * n);
      return parts.find((p) => p.x === coord(x) && p.y === coord(y))!.id;
    };
    const upper = [20, 28, 37, 46, 55, 64, 73, 82].map((y) => at(7, y));
    const lower = upper.map((_, i) => at(34, 96 + 3 * i));
    const addresses = [25, 21, 17].map((x) => at(x, 7));
    const select = at(47, 125);
    const enables = [at(11, 7), at(46, 130)];
    const outputs = [at(148, 49), at(71, 107)].map((id) => engine.netAt(id, "i", "in"));
    for (let word = 0; word < 256; word++) {
      for (const bank of [upper, lower])
        bank.forEach((id, i) => engine.setInput(id, (word >> i) & 1));
      for (let address = 0; address < 8; address++) {
        addresses.forEach((id, i) => engine.setInput(id, (address >> i) & 1));
        engine.setInput(select, address);
        for (const enabled of [0, 1]) {
          enables.forEach((id) => engine.setInput(id, enabled));
          const v = enabled & (word >> address);
          for (const net of outputs) {
            const actual = engine.value(net, 1);
            if (actual.u || actual.v !== v)
              throw new Error(JSON.stringify({ word, address, enabled, net, actual, v }));
          }
        }
      }
    }
  }
});

function wideMemory(): import("../../model/types").Project {
  const parts: import("../../model/types").Part[] = [];
  const add = (
    kind: string,
    id: string,
    x: number,
    y: number,
    bits: number,
    props: Record<string, string | number> = {},
  ) => parts.push({ id, kind, label: id, x, y, rot: 0, props: { bits, ...props } });
  add("const", "address", 0, 0, 4, { value: 0 });
  add("rom", "program", 24, 0, 64, { addr: 4, data: "FEDCBA9876543211" });
  add("const", "write", 0, 14, 1, { value: 1 });
  add("clock", "clock", 0, 28, 1);
  add("ram", "bank", 52, 0, 64, { addr: 4 });
  add("probe", "result", 84, 0, 64);
  const wires = [
    "address.o.program.a",
    "address.o.bank.a",
    "write.o.bank.we",
    "clock.o.bank.clk",
    "program.q.bank.d",
    "bank.q.result.i",
  ].map((line, i) => {
    const [a, b, c, d] = line.split(".");
    return { id: "w" + i, from: { part: a!, pin: b! }, to: { part: c!, pin: d! } };
  });
  return {
    name: "Memory",
    main: "main",
    id: "memory",
    updatedAt: 0,
    circuits: { main: { id: "main", name: "Main", parts, wires, notes: [] } },
  };
}
it("retains all bits through wide ROM and RAM export and import", () => {
  const { xml, report } = exportCirc(wideMemory());
  expect(report.errors).toEqual([]);
  const imported = importCirc(xml);
  expect(imported.report.errors).toEqual([]);
  const sim = new Engine();
  sim.compile(imported.project, imported.project.main);
  sim.tick();
  const net = sim.nodes.find((n) => n.part.kind === "ram")!.outs[0]!;
  expect([sim.high[net], sim.v[net]]).toEqual([0xfedcba98, 0x76543211]);
});

// Import/export can agree with each other while disagreeing with Logisim
// about XML whitespace, pin order or physical component geometry.
it.skipIf(!jar).each([buildMips, buildPipelineCpu, hybridCpu, buildRV, buildDuo, wideMemory])(
  "matches the reference simulator on every top-level net for %s",
  (build) => {
    const reference = JSON.parse(readFileSync(new URL("reference-ports.json", base), "utf8"));
    expect(createHash("sha256").update(readFileSync(jar!)).digest("hex")).toBe(reference.sha256);
    const dir = mkdtempSync(join(tmpdir(), "forge-cpu-"));
    try {
      const project = build();
      const sim = new Engine();
      sim.compile(project, project.main);
      const circuit = project.circuits[project.main]!;
      const nets = new Map(
        circuit.wires.map(({ from }) => [
          "forge_" + from.part + "_" + from.pin,
          sim.netAt(from.part, from.pin, "out"),
        ]),
      );
      const path = join(dir, "cpu.circ");
      writeFileSync(path, exportCirc(project).xml);
      const probe = fileURLToPath(new URL("../../scripts/logisim-reference/CpuProbe.java", base));
      const edges = 233;
      const output = execFileSync(
        process.env.JAVA ?? "java",
        ["-Djava.awt.headless=true", "-cp", jar!, probe, path, String(edges)],
        { encoding: "utf8", timeout: 25000 },
      );
      const rows = output.trim().split(/\r?\n/);
      const names = rows.shift()!.split("\t");
      expect(names).toEqual([...nets.keys()].sort());
      expect(rows).toHaveLength(edges);
      for (const [edge, row] of rows.entries()) {
        const values = row.split("\t");
        expect(values).toHaveLength(names.length);
        names.forEach((name, i) => {
          const net = nets.get(name)!;
          const { v, u } = sim.value(net, sim.netWidth[net]!);
          const expected = (BigInt(sim.high[net] ?? 0) << 32n) | BigInt(v);
          if (
            u ||
            sim.highUnknown[net] ||
            !/^[0-9a-f]+$/i.test(values[i]!) ||
            BigInt("0x" + values[i]) !== expected
          ) {
            throw Error(
              name +
                " at edge " +
                edge +
                ": " +
                values[i] +
                " vs " +
                expected.toString(16) +
                " (unknown mask " +
                u +
                ")",
            );
          }
        });
        sim.tick();
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
  30000,
);
