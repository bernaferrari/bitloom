import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const release = join(process.cwd(), "release");
console.log("Signal Foundry · Steam pack stub");
console.log("1) Build output:", release, existsSync(release) ? "OK" : "MISSING");
if (existsSync(release)) {
  for (const name of readdirSync(release)) {
    const p = join(release, name);
    const st = statSync(p);
    console.log(`   - ${name}${st.isDirectory() ? "/" : ""}`);
  }
}
console.log("2) Upload the unpacked dir to SteamPipe (depot content root).");
console.log("3) Map achievement ids from apps/web/src/lib/achievements.ts → Steamworks.");
console.log("4) Set launch option to Signal Foundry binary inside the depot.");
console.log("Signing/notarization still required for public Mac/Windows store builds.");

// Runtime paths (desktop):
//   userData/crashes/crashes.jsonl
//   userData/steam/achievements.jsonl  (queued unlocks until Steamworks wired)
console.log("Runtime: crashes → userData/crashes/crashes.jsonl");
console.log("Runtime: achievement queue → userData/steam/achievements.jsonl");
console.log("QA: Gate-1 cert has 17 capsules — clear all then Path picker (no exam softlock).");
console.log("QA: rv32i-sum needs Core lab Sum 1..3 (Arch) before Test structure.");
console.log("5) AppID: node ../../scripts/set-steam-appid.mjs <SteamworksAppID> --env");
console.log("6) Run: node ../../scripts/steam-readiness.mjs --strict");
console.log("7) Sign: see apps/desktop/steam/SIGNING.md");
console.log("8) Soak: pnpm soak:gate1 && human Deck/stranger per SOAK_PROTOCOL.md");
console.log("Do NOT claim 90%+ Steam reviews until AppID>0, signing, and stranger/Deck soak pass.");
console.log("9) Stranger N≥10: apps/desktop/steam/STRANGER_PANEL.md");
console.log("10) Deck preflight stamp: pnpm deck:preflight (not a Deck pass)");
console.log("11) Achievements CSV: apps/desktop/steam/achievements.steamworks_import.csv");
console.log("12) PT store/FAQ: STORE_PAGE.pt-BR.md + SUPPORT_FAQ.pt-BR.md");
console.log("13) Ship one-pager: apps/desktop/steam/SHIP_CHECKLIST.md");
console.log("14) Capsules: apps/desktop/steam/STORE_CAPSULE_CHECKLIST.md");
console.log("Next: pnpm steam:ship-check");

