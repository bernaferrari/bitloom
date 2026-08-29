#!/usr/bin/env node
/**
 * Deck preflight stamp — paste into DECK_PLAYTEST_CHECKLIST sign-off.
 * Does NOT run gate1 (fast). Reads last steam-readiness.json if present;
 * always re-runs steam-readiness for a fresh stamp.
 *
 * Human Deck rows remain required for 90%+ claims.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Refresh readiness
const rr = spawnSync(process.execPath, [join(root, "scripts/steam-readiness.mjs")], {
  cwd: root,
  encoding: "utf8",
});
if (rr.status && rr.status !== 0 && rr.status !== 2) {
  console.error(rr.stdout || "");
  console.error(rr.stderr || "");
  process.exit(rr.status ?? 1);
}

const readinessPath = join(root, ".local/steam-readiness.json");
const report = existsSync(readinessPath)
  ? JSON.parse(readFileSync(readinessPath, "utf8"))
  : { blockers: ["no readiness json"], ok: [], warnings: [] };

const coachDir = join(root, "apps/web/src/lib");
const coachFiles = readdirSync(coachDir).filter((n) => n.endsWith("Coach.ts"));
let noLoc = 0;
for (const name of coachFiles) {
  const src = readFileSync(join(coachDir, name), "utf8");
  if (!/LocaleId|locale\?:|from "\.\/i18n"/.test(src)) noLoc++;
}

const livingSpineContracts = [
  "livingSpineCoachCoverageContract.test.ts",
  "livingSpineFailCoachContract.test.ts",
  "livingPathEmptyFreepassContract.test.ts",
  "codeLabBodyFreepassContract.test.ts",
  "codeCoachFailI18nContract.test.ts",
  "remainingSpineCoachContract.test.ts",
  "softlockBeatTipContract.test.ts",
];
const livingPresent = livingSpineContracts.filter((n) => existsSync(join(coachDir, n)));
const livingSpineOk =
  livingPresent.length === livingSpineContracts.length
    ? `living-spine MIT softlock pack ${livingPresent.length}/${livingSpineContracts.length}`
    : `living-spine pack partial ${livingPresent.length}/${livingSpineContracts.length} (missing ${livingSpineContracts.filter((n) => !livingPresent.includes(n)).join(", ")})`;

const certSpinePack = [
  "certSpineEmptyFreepassContract.test.ts",
  "certSpineFailCoachContract.test.ts",
  "labPathBlueprintRigorContract.test.ts",
];
const certPresent = certSpinePack.filter((n) => existsSync(join(coachDir, n)));
const certSpineOk =
  certPresent.length === certSpinePack.length
    ? `cert spine MIT pack ${certPresent.length}/${certSpinePack.length}`
    : `cert spine MIT pack partial ${certPresent.length}/${certSpinePack.length}`;

const postCertPack = [
  "pathQuizFreepassContract.test.ts",
  "practiceQuizMinPhraseContract.test.ts",
  "welcomeMitPredictContract.test.ts",
  "demandDialOptionalInviteContract.test.ts",
  "quizGlueFreepassContract.test.ts",
  "agentProposalSafetyI18nContract.test.ts",
];
const postPresent = postCertPack.filter((n) => existsSync(join(coachDir, n)));
const postCertOk =
  postPresent.length === postCertPack.length
    ? `post-cert MIT pack ${postPresent.length}/${postCertPack.length}`
    : `post-cert MIT pack partial ${postPresent.length}/${postCertPack.length}`;

const tipOk =
  (report.ok || []).find((x) => /foundry tip coverage/.test(x)) || "tip coverage unknown";
const coachOk =
  noLoc === 0
    ? `lab coaches locale-complete ${coachFiles.length}/${coachFiles.length}`
    : `coaches missing locale: ${noLoc}`;
const stranger =
  (report.ok || []).find((x) => /stranger-quality contracts/.test(x)) ||
  "stranger contracts unknown";
const panel =
  (report.ok || []).find((x) => /STRANGER_PANEL/.test(x)) ||
  (existsSync(join(root, "apps/desktop/steam/STRANGER_PANEL.md"))
    ? "STRANGER_PANEL template on disk"
    : "STRANGER_PANEL missing");
const csv =
  (report.ok || []).find((x) => /steamworks CSV/.test(x)) ||
  (existsSync(join(root, "apps/desktop/steam/achievements.steamworks_import.csv"))
    ? "achievements CSV on disk"
    : "achievements CSV missing");
const capsule = existsSync(join(root, "apps/desktop/steam/STORE_CAPSULE_CHECKLIST.md"))
  ? "STORE_CAPSULE_CHECKLIST present"
  : "STORE_CAPSULE_CHECKLIST missing";
const ship = existsSync(join(root, "apps/desktop/steam/SHIP_CHECKLIST.md"))
  ? "SHIP_CHECKLIST present"
  : "SHIP_CHECKLIST missing";

const ts = new Date().toISOString();
const stamp = [
  "## Software preflight stamp (not a Deck pass)",
  "",
  `- Generated: ${ts}`,
  `- AppID: ${report.appId ?? 0}`,
  `- readyForPublicDepot: ${!!report.readyForPublicDepot}`,
  `- readyForNinetyPlusClaim: ${!!report.readyForNinetyPlusClaim} (automation never claims 90%+)`,
  `- ${tipOk}`,
  `- ${coachOk}`,
  `- ${stranger}`,
  `- ${livingSpineOk}`,
  `- ${certSpineOk}`,
  `- ${postCertOk}`,
  `- ${panel}`,
  `- ${csv}`,
  `- ${capsule}`,
  `- ${ship}`,
  `- Blockers: ${(report.blockers || []).length ? (report.blockers || []).join(" | ") : "(none)"}`,
  `- Warnings: ${(report.warnings || []).length ? (report.warnings || []).join(" | ") : "(none)"}`,
  "",
  "Human still required: Deck 2h checklist + STRANGER_PANEL.md (N≥10) + STORE_CAPSULE_CHECKLIST.md assets + SHIP_CHECKLIST.md.\nPaste under DECK_PLAYTEST_CHECKLIST sign-off. Still required: human Deck 2h + stranger N≥10.",
  "",
].join("\n");

mkdirSync(join(root, ".local"), { recursive: true });
const out = join(root, ".local/deck-preflight-stamp.md");
writeFileSync(out, stamp);
process.stdout.write(stamp);
console.error(`Wrote ${out}`);
