#!/usr/bin/env node
/**
 * Crash/soak harness for Steam QA — reruns gate1 smoke, then curriculum spine smoke.
 * Not a substitute for human Deck playtests; catches regressions under repeat load.
 *
 * Usage: node scripts/soak-gate1.mjs [rounds=3]
 */
import { spawnSync } from "node:child_process";
import { appendFileSync, mkdirSync, existsSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const rounds = Math.max(1, Math.min(20, Number(process.argv[2] || 3) || 3));
const root = process.cwd();
const logDir = join(root, ".local", "soak");
if (!existsSync(logDir)) mkdirSync(logDir, { recursive: true });
const logFile = join(logDir, "gate1-soak.jsonl");
const summaryFile = join(logDir, "gate1-soak-latest.json");

const results = [];
let failed = 0;
const t0 = Date.now();

function runNode(scriptRel) {
  const started = Date.now();
  const r = spawnSync(process.execPath, [join(root, scriptRel)], {
    cwd: root,
    encoding: "utf8",
    env: process.env,
    maxBuffer: 20 * 1024 * 1024,
  });
  return {
    ms: Date.now() - started,
    ok: r.status === 0,
    status: r.status,
    tail: String(r.stdout || r.stderr || "")
      .split("\n")
      .filter(Boolean)
      .slice(-8)
      .join("\n"),
  };
}

for (let i = 1; i <= rounds; i++) {
  const r = runNode("scripts/gate1-smoke.mjs");
  if (!r.ok) failed += 1;
  const row = {
    at: new Date().toISOString(),
    round: i,
    kind: "gate1",
    rounds,
    ok: r.ok,
    status: r.status,
    ms: r.ms,
    tail: r.tail,
  };
  results.push(row);
  appendFileSync(logFile, JSON.stringify(row) + "\n");
  console.log(`soak ${i}/${rounds}: ${r.ok ? "OK" : "FAIL"} ${r.ms}ms`);
  if (!r.ok) console.log(r.tail);
}

const spine = runNode("scripts/curriculum-spine-smoke.mjs");
if (!spine.ok) failed += 1;
const spineRow = {
  at: new Date().toISOString(),
  round: "spine",
  kind: "spine",
  ok: spine.ok,
  status: spine.status,
  ms: spine.ms,
  tail: spine.tail,
};
results.push(spineRow);
appendFileSync(logFile, JSON.stringify(spineRow) + "\n");
console.log(`spine: ${spine.ok ? "OK" : "FAIL"} ${spine.ms}ms`);
if (!spine.ok) console.log(spine.tail);

const readiness = runNode("scripts/steam-readiness.mjs");
const readyRow = {
  at: new Date().toISOString(),
  round: "steam-readiness",
  kind: "steam-readiness",
  ok: readiness.ok,
  status: readiness.status,
  ms: readiness.ms,
  tail: readiness.tail,
};
results.push(readyRow);
appendFileSync(logFile, JSON.stringify(readyRow) + "\n");
console.log(`steam-readiness: ${readiness.ok ? "OK" : "FAIL"} ${readiness.ms}ms`);
if (!readiness.ok) console.log(readiness.tail);
// readiness exits 0 even with blockers unless --strict; surface report path
let readyReport = null;
try {
  readyReport = JSON.parse(
    readFileSync(join(root, ".local", "steam-readiness.json"), "utf8"),
  );
} catch {
  /* optional */
}

const gate1Failed = results.filter((x) => x.kind === "gate1" && !x.ok).length;
const gate1Passed = rounds - gate1Failed;
const summary = {
  at: new Date().toISOString(),
  rounds,
  failed: failed + (readiness.ok ? 0 : 1),
  gate1Passed,
  gate1Failed,
  spineOk: spine.ok,
  steamReadinessOk: readiness.ok,
  steamAppId: readyReport?.appId ?? null,
  steamBlockers: readyReport?.blockers ?? [],
  readyForPublicDepot: !!readyReport?.readyForPublicDepot,
  readyForNinetyPlusClaim: false,
  totalMs: Date.now() - t0,
  logFile,
  ok: failed === 0 && spine.ok && readiness.ok,
};
writeFileSync(summaryFile, JSON.stringify(summary, null, 2));
console.log(
  summary.ok
    ? `Soak OK — ${summary.gate1Passed}/${rounds} gate1 + spine + readiness in ${summary.totalMs}ms`
    : `Soak FAILED — see ${logFile}`,
);
if (summary.steamBlockers?.length) {
  console.log("Steam blockers (not a soak failure unless readiness script crashed):");
  for (const b of summary.steamBlockers) console.log("  BLOCK", b);
}
console.log("90%+ claim: NOT CLEAR (human Deck/stranger soak required)");
process.exit(summary.ok ? 0 : 1);
