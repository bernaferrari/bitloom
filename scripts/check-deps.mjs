#!/usr/bin/env node
/**
 * Dependency audit gate.
 *
 * Policy: 0 high/critical vulnerabilities allowed; moderate/low advisories
 * tolerated up to a ceiling of 5 moderate (low advisories unlimited).
 * Exit 1 (fail the lint chain) if any high/critical vuln exists or the
 * moderate count exceeds the ceiling.
 *
 * Runs `pnpm audit --prod --json` and parses the advisories from the JSON
 * report rather than human-readable output, so the gate is stable across
 * pnpm output-format changes.
 */
import { execFileSync } from "node:child_process";

const MODERATE_CEILING = 5;
const BLOCKING = new Set(["high", "critical"]);

let raw;
try {
  raw = execFileSync("pnpm", ["audit", "--prod", "--json"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  });
} catch (err) {
  // pnpm audit exits non-zero when vulns exist; stdout still carries the JSON report.
  raw = err.stdout ?? "";
  if (!raw.trim()) {
    console.error("check-deps: failed to run `pnpm audit --prod --json`:", err.message);
    process.exit(1);
  }
}

let report;
try {
  report = JSON.parse(raw);
} catch {
  console.error("check-deps: could not parse pnpm audit JSON output");
  process.exit(1);
}

// Newer audit reports use `vulnerabilities` ({name: {severity, ...}}),
// older ones use `advisories` ({id: {severity, ...}}). Accept both.
const entries = [
  ...Object.values(report.vulnerabilities ?? {}),
  ...Object.values(report.advisories ?? {}),
];

const counts = { critical: 0, high: 0, moderate: 0, low: 0 };
for (const v of entries) {
  const sev = String(v.severity ?? "").toLowerCase();
  if (sev in counts) counts[sev] += 1;
}

console.log(
  `check-deps: audit — critical=${counts.critical} high=${counts.high} moderate=${counts.moderate} low=${counts.low}`,
);

const blocking = counts.critical + counts.high;
if (blocking > 0) {
  console.error(
    `check-deps: FAIL — ${blocking} high/critical vulnerabilit${blocking === 1 ? "y" : "ies"} found (policy: 0 allowed). Run \`pnpm audit --prod\` for details.`,
  );
  process.exit(1);
}
if (counts.moderate > MODERATE_CEILING) {
  console.error(
    `check-deps: FAIL — ${counts.moderate} moderate vulnerabilities exceed ceiling of ${MODERATE_CEILING}.`,
  );
  process.exit(1);
}
console.log("check-deps: OK — dependency audit within policy.");
