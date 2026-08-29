#!/usr/bin/env node
import { readFileSync } from "node:fs";

const inputIndex = process.argv.indexOf("--input");
const inputPath = inputIndex >= 0 ? process.argv[inputIndex + 1] : ".local/scale-workload-v2.json";
if (!inputPath) throw new Error("--input requires a report path");

const report = JSON.parse(readFileSync(inputPath, "utf8"));
if (report.schema !== "scale-workload-v2")
  throw new Error(`unsupported scale report schema: ${String(report.schema)}`);
if (!Number.isFinite(report.p95BudgetMs) || report.p95BudgetMs <= 0)
  throw new Error("report has no positive p95 budget");
if (!Number.isFinite(report.heapBudgetMiB) || !Number.isFinite(report.heapMiB))
  throw new Error("report has no heap measurements");
if (report.heapMiB > report.heapBudgetMiB)
  throw new Error(`heap ${report.heapMiB}MiB exceeded ${report.heapBudgetMiB}MiB`);

const requiredWorkloads = [
  "scalar-chain",
  "wire-fanout",
  "wire-routing",
  "waveform-window",
  "erc-diagnostics",
  "hierarchy-elaboration",
];
const requiredCounts = [1000, 5000, 10000];
const results = Array.isArray(report.results) ? report.results : [];
const seen = new Set();
for (const result of results) {
  const key = `${result.workload}/${result.objects}`;
  if (seen.has(key)) throw new Error(`duplicate workload result: ${key}`);
  seen.add(key);
  if (!requiredWorkloads.includes(result.workload))
    throw new Error(`unexpected workload: ${String(result.workload)}`);
  if (!requiredCounts.includes(result.objects)) throw new Error(`unexpected workload size: ${key}`);
  for (const field of ["medianMs", "p95Ms", "maxMs"]) {
    if (!Number.isFinite(result[field]) || result[field] < 0)
      throw new Error(`${key} has invalid ${field}`);
  }
  if (result.p95Ms > report.p95BudgetMs)
    throw new Error(`${key} p95 ${result.p95Ms}ms exceeded ${report.p95BudgetMs}ms`);
  if (result.oscillation === true) throw new Error(`${key} oscillated`);
}
for (const workload of requiredWorkloads) {
  for (const count of requiredCounts) {
    const key = `${workload}/${count}`;
    if (!seen.has(key)) throw new Error(`missing workload result: ${key}`);
  }
}

console.log(
  JSON.stringify(
    {
      schema: report.schema,
      platform: report.platform,
      runtime: report.runtime,
      workloadCount: results.length,
      p95BudgetMs: report.p95BudgetMs,
      heapMiB: report.heapMiB,
      heapBudgetMiB: report.heapBudgetMiB,
      status: "pass",
    },
    null,
    2,
  ),
);
