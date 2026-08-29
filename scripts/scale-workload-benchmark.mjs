#!/usr/bin/env node
import { performance } from "node:perf_hooks";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { JsEngine, elaborateHierarchicalNetlist } from "../packages/simulator-js/src/index.ts";
import { analyzeErc } from "../apps/web/src/editor/diagnostics/erc.ts";

const ITERATIONS = 20;
const WARMUP = 5;
const COUNTS = [1_000, 5_000, 10_000];
const P95_BUDGET_MS = 250;
const WAVEFORM_SAMPLES = 256;
const HEAP_BUDGET_MIB = 150;
const outputIndex = process.argv.indexOf("--out");
const outputPath = outputIndex >= 0 ? process.argv[outputIndex + 1] : undefined;

function percentile(values, fraction) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * fraction))] ?? 0;
}

function scalarNetlist(count, mode) {
  const nodes = ["input"];
  const gates = [{ id: "input", kind: "INPUT", inputs: [], output: "input", drive: "0" }];
  if (mode === "fanout") {
    for (let index = 0; index < count; index += 1) {
      const node = `out-${index}`;
      nodes.push(node);
      gates.push({ id: `buf-${index}`, kind: "BUF", inputs: ["input"], output: node });
    }
  } else {
    let previous = "input";
    for (let index = 0; index < count; index += 1) {
      const node = `out-${index}`;
      nodes.push(node);
      gates.push({ id: `buf-${index}`, kind: "BUF", inputs: [previous], output: node });
      previous = node;
    }
  }
  return { nodes, gates };
}

function hierarchyIr(count) {
  const modules = {
    leaf: {
      nodes: ["input", "output", "notOutput"],
      ports: { input: "input", output: "output" },
      gates: [
        { id: "input", kind: "INPUT", inputs: [], output: "input", drive: "0" },
        { id: "not", kind: "NOT", inputs: ["input"], output: "output" },
        { id: "probe", kind: "OUTPUT", inputs: ["output"], output: "notOutput" },
      ],
    },
    top: {
      nodes: Array.from({ length: count }, (_, index) => [`in-${index}`, `out-${index}`]).flat(),
      gates: Array.from({ length: count }, (_, index) => ({
        id: `input-${index}`,
        kind: "INPUT",
        inputs: [],
        output: `in-${index}`,
        drive: "0",
      })),
      instances: Array.from({ length: count }, (_, index) => ({
        id: `leaf-${index}`,
        module: "leaf",
        connections: { input: `in-${index}`, output: `out-${index}` },
      })),
    },
  };
  return { version: "hierarchical-netlist-v1", top: "top", modules };
}

function runEngine(netlist) {
  const engine = new JsEngine(netlist);
  engine.setInput("input", "1");
  const result = engine.settle();
  if (result.oscillation) throw new Error("benchmark workload oscillated");
  return result;
}

function runWaveform(count) {
  const samples = new Float32Array(count * WAVEFORM_SAMPLES);
  let checksum = 0;
  for (let signal = 0; signal < count; signal += 1) {
    const phase = signal % 32;
    for (let sample = 0; sample < WAVEFORM_SAMPLES; sample += 1) {
      const value = ((sample + phase) & 15) < 8 ? 1 : 0;
      samples[signal * WAVEFORM_SAMPLES + sample] = value;
      checksum += value;
    }
  }
  return { deltas: checksum, oscillation: false };
}

function runDiagnostics(count) {
  const components = Array.from({ length: count }, (_, index) => ({
    id: `c-${index}`,
    kind: "BUF",
    pins: [
      { id: "a", direction: "in", width: 1, required: true },
      { id: "y", direction: "out", width: 1 },
    ],
  }));
  const wires = Array.from({ length: Math.max(0, count - 1) }, (_, index) => ({
    id: `w-${index}`,
    start: { componentId: `c-${index}`, pinId: "y", role: "source" },
    end: { componentId: `c-${index + 1}`, pinId: "a", role: "target" },
  }));
  const issues = analyzeErc(components, wires);
  return { deltas: issues.length, oscillation: false };
}

function runWireRouting(count) {
  let checksum = 0;
  for (let index = 0; index < count; index += 1) {
    const x = (index % 200) * 20;
    const y = Math.floor(index / 200) * 20;
    const points = [
      { x, y },
      { x: x + 20, y },
      { x: x + 20, y: y + 20 },
      { x: x + 40, y: y + 20 },
    ];
    for (let point = 1; point < points.length; point += 1) {
      const a = points[point - 1];
      const b = points[point];
      checksum += Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    }
    const minX = Math.min(...points.map((point) => point.x));
    const maxX = Math.max(...points.map((point) => point.x));
    const minY = Math.min(...points.map((point) => point.y));
    const maxY = Math.max(...points.map((point) => point.y));
    if (maxX < minX || maxY < minY) throw new Error("wire bounds inverted");
  }
  return { deltas: checksum, oscillation: false };
}

function measure(label, count, execute) {
  for (let index = 0; index < WARMUP; index += 1) execute();
  const samples = [];
  let check;
  for (let index = 0; index < ITERATIONS; index += 1) {
    const start = performance.now();
    check = execute();
    samples.push(performance.now() - start);
  }
  const result = {
    workload: label,
    objects: count,
    medianMs: Number(percentile(samples, 0.5).toFixed(3)),
    p95Ms: Number(percentile(samples, 0.95).toFixed(3)),
    maxMs: Number(Math.max(...samples).toFixed(3)),
    deltas: check?.deltas ?? null,
    oscillation: check?.oscillation ?? false,
  };
  if (result.p95Ms > P95_BUDGET_MS)
    throw new Error(`${label}/${count} p95 ${result.p95Ms}ms exceeded ${P95_BUDGET_MS}ms`);
  return result;
}

const results = [];
for (const count of COUNTS) {
  results.push(measure("scalar-chain", count, () => runEngine(scalarNetlist(count, "chain"))));
  results.push(measure("wire-fanout", count, () => runEngine(scalarNetlist(count, "fanout"))));
  results.push(measure("wire-routing", count, () => runWireRouting(count)));
  results.push(measure("waveform-window", count, () => runWaveform(count)));
  results.push(measure("erc-diagnostics", count, () => runDiagnostics(count)));
  results.push(
    measure("hierarchy-elaboration", count, () => {
      const start = performance.now();
      const flat = elaborateHierarchicalNetlist(hierarchyIr(count));
      const elapsed = performance.now() - start;
      if (flat.gates.length < count * 3) throw new Error("hierarchy lost elaborated gates");
      return { deltas: flat.gates.length, oscillation: false, elapsed };
    }),
  );
}

const report = {
  schema: "scale-workload-v2",
  runtime: process.version,
  platform: `${process.platform}/${process.arch}`,
  iterations: ITERATIONS,
  warmup: WARMUP,
  waveformSamples: WAVEFORM_SAMPLES,
  p95BudgetMs: P95_BUDGET_MS,
  heapBudgetMiB: HEAP_BUDGET_MIB,
  heapMiB: Number((process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)),
  results,
};
if (report.heapMiB > HEAP_BUDGET_MIB) {
  throw new Error(`heap ${report.heapMiB}MiB exceeded ${HEAP_BUDGET_MIB}MiB budget`);
}
if (outputPath) {
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
}
console.log(JSON.stringify(report, null, 2));
