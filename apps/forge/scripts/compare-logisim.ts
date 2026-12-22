// Run with pnpm --dir apps/forge exec tsx scripts/compare-logisim.ts [output-directory]
import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { cpus, platform, arch, release } from "node:os";
import { resolve, join } from "node:path";
import { buildStarCatch } from "../src/game/starCatch";
import { buildDuo, changeBus } from "../src/game/duo";
import { duoLessons, duoProgram } from "../src/game/duoPrograms";
import { duoTrace } from "../src/game/duoTrace";
import { changeDepth } from "../src/game/depth";
import { listing, mixedLoop, programPipeline } from "../src/game/isaBridge";
import { buildPipelineCpu, prefixProgram } from "../src/game/pipelineCpu";
import { buildPixelComputer } from "../src/game/pixelComputer";
import { withDisplayPins } from "../src/interop/logisim/displayBus";
import { exportCirc } from "../src/interop/logisim/export";
import { importCirc } from "../src/interop/logisim/import";
import type { Project } from "../src/model/types";
import { Engine } from "../src/sim/engine";

const jar = process.env.LOGISIM_JAR;
assert(jar, "Set LOGISIM_JAR to the pinned Logisim-evolution binary.");
const java = process.env.JAVA ?? "java";
const root = resolve(import.meta.dirname, "../../..");
const reference = JSON.parse(
  readFileSync(join(root, "test-vectors/logisim/reference-ports.json"), "utf8"),
);
const hash = (bytes: string | Buffer) => createHash("sha256").update(bytes).digest("hex");
assert.equal(hash(readFileSync(jar)), reference.sha256);
const output = resolve(process.argv[2] ?? "dist/edge-benchmark");
mkdirSync(output, { recursive: true });
const warmup = 3,
  measured = 7;
const results: object[] = [];
const median = (xs: number[]) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;

// Observe every top-level source. Both engines load the very same XML, including
// the pins. Keep GUI, frame history, conversion, validation and I/O out of timing.
function instrument(p: Project) {
  const c = p.circuits[p.main]!;
  const sim = new Engine();
  sim.compile(p, p.main);
  const seen = new Set<string>();
  const x = Math.max(...c.parts.map((part) => part.x)) + 32;
  for (const { from } of c.wires.slice()) {
    const id = "Tap_" + from.part + "_" + from.pin;
    if (seen.has(id)) continue;
    seen.add(id);
    if (
      c.wires.some(
        (w) =>
          w.from.part === from.part &&
          w.from.pin === from.pin &&
          c.parts.some((q) => q.id === w.to.part && q.kind === "probe"),
      )
    )
      continue;
    const bits = sim.netWidth[sim.netAt(from.part, from.pin, "out")]!;
    c.parts.push({ id, label: id, kind: "probe", rot: 0, props: { bits }, x, y: seen.size * 6 });
    c.wires.push({ id, from, to: { part: id, pin: "i" } });
  }
  const { xml, report } = exportCirc(p);
  assert.deepEqual(report.errors, []);
  return xml;
}

// A hand-wired flat control circuit with no exported components or tunnels.
function chain(count: number) {
  let circuit = '<comp lib="0" name="Clock" loc="(100,100)"/>';
  let x = 100;
  for (let i = 0; i < count; i++) {
    circuit += '<wire from="(' + x + ',100)" to="(' + (x + 30) + ',100)"/>';
    x += 60;
    circuit += '<comp lib="1" name="NOT Gate" loc="(' + x + ',100)"/>';
  }
  circuit +=
    '<wire from="(' +
    x +
    ',100)" to="(' +
    (x + 30) +
    ',100)"/><comp lib="0" name="Pin" loc="(' +
    (x + 30) +
    ',100)"><a name="output" val="true"/><a name="label" val="ResultPin"/></comp>';
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<project source="2.7.1" version="1.0"><lib name="0" desc="#Wiring"/><lib name="1" desc="#Gates"/><main name="main"/><circuit name="main">' +
    circuit +
    "</circuit></project>"
  );
}

function compare(name: string, xml: string, edges: number) {
  const file = join(output, name + ".circ");
  writeFileSync(file, xml);
  const { project, report } = importCirc(xml);
  assert.deepEqual(report.errors, []);
  const sim = new Engine();
  sim.compile(project, project.main);
  const outputs = sim.traces
    .filter((t) => t.kind === "probe" || t.kind === "led")
    .sort((a, b) => (a.label < b.label ? -1 : a.label > b.label ? 1 : 0));
  assert(outputs.length);
  const trace = execFileSync(
    java,
    [
      "-Djava.awt.headless=true",
      "-cp",
      jar!,
      join(root, "scripts/logisim-reference/EdgeProbe.java"),
      file,
      String(edges),
      String(warmup),
      String(measured),
    ],
    { encoding: "utf8", timeout: 240000, maxBuffer: 16000000 },
  )
    .trim()
    .split(/\r?\n/);
  assert.deepEqual(
    trace.shift()!.split("\t"),
    outputs.map((t) => t.label),
  );
  const evolution = trace.splice(edges + 1).map(Number);
  assert.equal(evolution.length, measured);
  assert(evolution.every((t) => Number.isFinite(t) && t > 0));
  const check = (edge: number) => {
    const row = trace[edge]!.split("\t");
    assert.equal(row.length, outputs.length);
    for (const [i, pin] of outputs.entries()) {
      const v = sim.value(pin.net, pin.width);
      const text = row[i]!;
      if (v.u || !Number.isFinite(v.v) || !/^[0-9a-f]+$/i.test(text) || parseInt(text, 16) !== v.v)
        throw Error(
          name +
            " at edge " +
            edge +
            " " +
            pin.label +
            " expected " +
            text +
            " got " +
            v.v.toString(16) +
            " mask " +
            v.u,
        );
    }
  };
  const forge: number[] = [];
  for (let run = -1; run < warmup + measured; run++) {
    sim.reset();
    if (run === -1) check(0);
    const start = performance.now();
    for (let i = 1; i <= edges; i++) {
      sim.tick();
      if (sim.oscillating) throw Error("Unstable at edge " + i);
      if (run === -1) check(i);
    }
    const elapsed = performance.now() - start;
    check(edges);
    if (run >= warmup) forge.push(elapsed);
  }
  assert(new Set(trace).size > 1, "No observable changes");
  if (name.startsWith("chain")) assert(trace.every((row, i) => Number(row) === i % 2));
  // The screen samples the bus just before its rising edge.
  if (name.startsWith("gpu-") || name === "star-catch") {
    const column = (label: string) => outputs.findIndex((t) => t.label === label);
    const rows = trace.map((row) => row.split("\t"));
    const pixels: number[] = [];
    for (let i = 1; i < rows.length; i++) {
      const last = rows[i - 1]!;
      if (
        last[column("PixelClock")] === "0" &&
        rows[i]![column("PixelClock")] === "1" &&
        last[column("PixelWrite")] === "1"
      ) {
        const index =
          16 * parseInt(last[column("PixelY")]!, 16) + parseInt(last[column("PixelX")]!, 16);
        assert.equal(index, pixels.length % 256);
        pixels.push(parseInt(last[column("PixelRGB")]!, 16));
      }
    }
    assert.equal(pixels.length, name === "star-catch" ? 512 : 256);
    assert(pixels.some((v) => v > 0));
    if (name === "star-catch") assert.notDeepEqual(pixels.slice(0, 256), pixels.slice(256));
  }
  const result = {
    name,
    sha256: hash(xml),
    edges,
    pins: outputs.length,
    values: (edges + 1) * outputs.length,
    traceSha256: hash(trace.join("\n")),
    logigoodMs: forge,
    evolutionMs: evolution,
    logigoodMedianMs: median(forge),
    evolutionMedianMs: median(evolution),
    ratio: median(evolution) / median(forge),
  };
  results.push(result);
  console.log(
    name,
    result.values,
    "values match",
    result.logigoodMedianMs.toFixed(2),
    "vs",
    result.evolutionMedianMs.toFixed(2),
    "ms",
    result.ratio.toFixed(2) + "x",
  );
}

if (process.argv.includes("--duo")) {
  const base = buildDuo();
  for (const [index, lesson] of duoLessons.entries()) {
    const board = duoProgram(base, lesson);
    const trace = duoTrace(board);
    assert(trace.complete && trace.result === (index === 0 ? 1 : lesson.target));
    compare("dual-" + (index + 1), instrument(board), trace.end * 2);
  }
  const stale = changeBus(duoProgram(base, duoLessons[2]!), { coherent: false });
  assert.equal(duoTrace(stale).issue?.title, "Stale cache line");
  compare("dual-invalidation-off", instrument(stale), duoTrace(stale).end * 2);
} else if (process.argv.includes("--hybrid")) {
  const deep = changeDepth(buildPipelineCpu(), 8);
  const prefix = listing(prefixProgram).split("\n");
  assert.equal(prefix[9], "addu $t3, $t3, $t2");
  prefix[9] = "arm.add r11, r11, r10";
  compare("eight-stage-loop", instrument(programPipeline(deep, mixedLoop)), 90);
  compare("eight-stage-prefix", instrument(programPipeline(deep, prefix.join("\n"))), 322);
} else {
  compare("star-catch", instrument(withDisplayPins(buildStarCatch())), 2818);
  compare("chain-0", chain(0), 16384);
  compare("chain-32", chain(32), 4096);
  compare("pipeline", instrument(buildPipelineCpu()), 232);
  for (const n of [16, 64, 256] as const)
    compare(
      "gpu-" + n,
      instrument(withDisplayPins(buildPixelComputer(true, undefined, n))),
      1106 + 4096 / n,
    );
}
const meta = {
  cpu: cpus()[0]?.model,
  platform: platform(),
  arch: arch(),
  release: release(),
  node: process.version,
  java: execFileSync(java, ["--version"], { encoding: "utf8" }).trim(),
  evolution: reference.version,
  jarSha256: reference.sha256,
  warmup,
  measured,
  results,
};
writeFileSync(join(output, "results.json"), JSON.stringify(meta, null, 2) + "\n");
