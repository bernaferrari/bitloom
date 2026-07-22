#!/usr/bin/env node
/**
 * Full Gate-1 curriculum spine smoke (cert + stages 1–6 stranger coaches).
 * Pure vitest contracts only — no Steam AppID claim.
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const web = join(root, "apps/web");

const files = [
  // cert / first hour
  "src/lib/firstLightAssembleContract.test.ts",
  "src/lib/earlyCertAssembleContract.test.ts",
  "src/lib/cmpEqAssembleContract.test.ts",
  "src/lib/midCertAssembleContract.test.ts",
  "src/lib/certFinaleAssembleContract.test.ts",
  "src/lib/fullCertSeventeenContract.test.ts",
  "src/lib/pathChoiceContract.test.ts",
  "src/lib/productLoopContract.test.ts",
  "src/lib/nextMissionToastContract.test.ts",
  "src/lib/ctaDedupContract.test.ts",
  "src/lib/postBossCertWireContract.test.ts",
  "src/lib/regHoldClearSmoke.test.ts",
  // stage 1
  "src/lib/aluOrAssembleContract.test.ts",
  "src/lib/kmap2AssembleContract.test.ts",
  "src/lib/plaSopAssembleContract.test.ts",
  "src/lib/shift2AssembleContract.test.ts",
  // stage 2
  "src/lib/counter4AssembleContract.test.ts",
  "src/lib/gray2AssembleContract.test.ts",
  "src/lib/stage2SeqAssembleContract.test.ts",
  // stage 3
  "src/lib/stage3WidthAssembleContract.test.ts",
  // stage 4
  "src/lib/stage4StructureAssembleContract.test.ts",
  // stage 5–6
  "src/lib/stage56CapstoneAssembleContract.test.ts",
  "src/lib/pipelineClearContract.test.ts",
  // steam honesty
  "src/lib/steamReviewKillers.test.ts",
  "src/lib/steamStore.test.ts",
];

const r = spawnSync(
  "npx",
  ["vitest", "run", "--reporter=dot", ...files],
  { cwd: web, stdio: "inherit", shell: process.platform === "win32" },
);
if (r.status !== 0) {
  console.error("\nCurriculum spine smoke FAILED");
  process.exit(r.status || 1);
}
console.log("\nCurriculum spine smoke OK — cert + stages 1–6 stranger coaches green");
