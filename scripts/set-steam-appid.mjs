#!/usr/bin/env node
/**
 * One-shot Steamworks AppID applicator.
 * Writes a real partner AppID into VDF + achievements map + optional .env.local.
 * NEVER invent an AppID — pass the Steamworks value only.
 *
 * Usage:
 *   node scripts/set-steam-appid.mjs <AppID>
 *   STEAM_APP_ID=<AppID> node scripts/set-steam-appid.mjs
 *   node scripts/set-steam-appid.mjs --clear          # back to 0 (dev honesty)
 *   node scripts/set-steam-appid.mjs <AppID> --env    # also write apps/web/.env.local
 */
import { existsSync, readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const clear = args.includes("--clear");
const writeEnv = args.includes("--env");
const positional = args.filter((a) => !a.startsWith("--"));
const fromEnv = String(process.env.STEAM_APP_ID || process.env.VITE_STEAM_APP_ID || "").trim();

function die(msg) {
  console.error(`set-steam-appid: ${msg}`);
  process.exit(1);
}

let appId = 0;
if (clear) {
  appId = 0;
} else {
  const raw = positional[0] || fromEnv;
  if (!raw) {
    die(
      "pass a Steamworks AppID, or STEAM_APP_ID env, or --clear\nSee apps/desktop/steam/SETUP_APPID.md",
    );
  }
  if (!/^\d{1,10}$/.test(raw) || raw === "0") {
    die(`refusing AppID "${raw}" — must be a positive integer from Steamworks (not invented)`);
  }
  appId = Number(raw);
  if (!Number.isFinite(appId) || appId <= 0) die(`invalid AppID ${raw}`);
}

const vdfPath = join(root, "apps/desktop/steam/app_build.vdf");
const mapPath = join(root, "apps/desktop/steam/achievements.map.json");
const envLocal = join(root, "apps/web/.env.local");
const envExample = join(root, "apps/desktop/steam/ENV.example");

if (!existsSync(vdfPath)) die("missing apps/desktop/steam/app_build.vdf");
if (!existsSync(mapPath)) die("missing apps/desktop/steam/achievements.map.json");

// backup once per flip
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const bakDir = join(root, ".local", "steam-appid-bak");
try {
  mkdirSync(bakDir, { recursive: true });
  copyFileSync(vdfPath, join(bakDir, `app_build.${stamp}.vdf`));
  copyFileSync(mapPath, join(bakDir, `achievements.map.${stamp}.json`));
  const displayPathBak = join(root, "apps/desktop/steam/achievements.display.pt-BR.json");
  if (existsSync(displayPathBak))
    copyFileSync(displayPathBak, join(bakDir, `achievements.display.pt-BR.${stamp}.json`));
} catch (e) {
  console.warn("backup skipped:", e.message);
}

let vdf = readFileSync(vdfPath, "utf8");
if (!/"AppID"\s+"\d+"/.test(vdf)) die("app_build.vdf missing AppID field");
vdf = vdf.replace(/"AppID"\s+"\d+"/, `"AppID" "${appId}"`);
writeFileSync(vdfPath, vdf);

const map = JSON.parse(readFileSync(mapPath, "utf8"));
map.appid = appId;
if (!Array.isArray(map.achievements) || map.achievements.length < 5) {
  die("achievements map too thin — aborting");
}
writeFileSync(mapPath, JSON.stringify(map, null, 2) + "\n");

const displayPath = join(root, "apps/desktop/steam/achievements.display.pt-BR.json");
if (existsSync(displayPath)) {
  try {
    const display = JSON.parse(readFileSync(displayPath, "utf8"));
    display.appid = appId;
    writeFileSync(displayPath, JSON.stringify(display, null, 2) + "\n");
    console.log("updated: apps/desktop/steam/achievements.display.pt-BR.json");
  } catch (e) {
    console.warn("display.pt-BR.json update skipped:", e.message);
  }
}

if (writeEnv) {
  let body = "";
  if (existsSync(envLocal)) body = readFileSync(envLocal, "utf8");
  if (/^VITE_STEAM_APP_ID=/m.test(body)) {
    body = body.replace(/^VITE_STEAM_APP_ID=.*$/m, `VITE_STEAM_APP_ID=${appId || ""}`);
  } else {
    const header = existsSync(envExample) ? readFileSync(envExample, "utf8").trim() + "\n" : "";
    body = `${body.trim() ? body.trim() + "\n" : ""}${header.includes("VITE_STEAM_APP_ID") ? "" : "# Steamworks AppID\n"}VITE_STEAM_APP_ID=${appId || ""}\n`;
    // if header already had the key empty, still ensure one assignment
    if (!/^VITE_STEAM_APP_ID=/m.test(body)) body += `VITE_STEAM_APP_ID=${appId || ""}\n`;
  }
  writeFileSync(envLocal, body.endsWith("\n") ? body : body + "\n");
  console.log(`wrote apps/web/.env.local VITE_STEAM_APP_ID=${appId || "(cleared)"}`);
}

console.log(`Steam AppID → ${appId}${appId === 0 ? " (cleared — public depot blocked)" : ""}`);
console.log("updated: apps/desktop/steam/app_build.vdf");
console.log("updated: apps/desktop/steam/achievements.map.json");
if (existsSync(join(root, "apps/desktop/steam/achievements.display.pt-BR.json"))) {
  /* logged above when written */
}
console.log("next: node scripts/steam-readiness.mjs --strict");
if (appId > 0) {
  console.log("still human: mac/win code-sign + Deck/stranger 2h soak before 90%+ claims");
}
