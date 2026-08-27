#!/usr/bin/env node
/**
 * Launch smoke for the electron-builder `dir` target output of the desktop shell.
 *
 * Explicit expectations (keep in sync with apps/desktop/electron-builder.yml):
 *
 * Build, from the repo root:
 *   pnpm pack:desktop
 *   = pnpm --filter @signal-foundry/desktop pack:dir
 *   = electron-vite build
 *     && CSC_IDENTITY_AUTO_DISCOVERY=false electron-builder --dir --config electron-builder.yml
 *
 * That writes unpacked applications under apps/desktop/release/ (host arch only;
 * the dmg/AppImage/nsis artifacts are plain files in release/ and are ignored):
 *   macOS (dir, arm64 build): mac-arm64/Signal Foundry.app/Contents/MacOS/Signal Foundry
 *   macOS (dir, x64 build):   mac/Signal Foundry.app/Contents/MacOS/Signal Foundry
 *   Linux (dir, x64):         linux-unpacked/signal-foundry  (or "Signal Foundry")
 *   Windows (dir, x64):       win-unpacked/Signal Foundry.exe
 *
 * Runtime contract (apps/desktop/electron/main.ts): the executable is spawned
 * with `--signal-foundry-smoke --no-sandbox` and must print
 * `desktop launch smoke: renderer loaded` on stdout, then exit 0.
 *
 * CI runs this on Linux headless as `xvfb-run -a pnpm smoke:desktop`
 * (.github/workflows/ci.yml, "Launch packaged desktop smoke").
 *
 * Exit codes: 0 pass · 1 launch/timeout/marker failure · 2 no unpacked executable.
 */
import { existsSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const release = join(root, "apps/desktop/release");

/** Canonical electron-builder `dir` layouts this smoke accepts, per platform. */
const CANONICAL_DIR_LAYOUTS = [
  "mac-arm64/Signal Foundry.app/Contents/MacOS/Signal Foundry",
  "mac/Signal Foundry.app/Contents/MacOS/Signal Foundry",
  "linux-unpacked/signal-foundry",
  "linux-unpacked/Signal Foundry",
  "win-unpacked/Signal Foundry.exe",
];

// Prefer the canonical layouts, then fall back to scanning release/
// subdirectories (covers universal mac builds and renamed executables).
const candidates = CANONICAL_DIR_LAYOUTS.map((layout) => join(release, layout));
if (existsSync(release)) {
  for (const directory of readdirSync(release, { withFileTypes: true })) {
    if (!directory.isDirectory()) continue;
    const folder = join(release, directory.name);
    candidates.push(
      join(folder, "signal-foundry"),
      join(folder, "Signal Foundry"),
      join(folder, "Signal Foundry.app", "Contents", "MacOS", "Signal Foundry"),
      join(folder, "Signal Foundry.exe"),
    );
  }
}
const executable = candidates.find((candidate) => existsSync(candidate));
if (!executable) {
  console.error("desktop launch smoke: no unpacked executable found under apps/desktop/release/");
  if (existsSync(release)) {
    const subdirectories = readdirSync(release, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    console.error(
      `desktop launch smoke: release/ subdirectories: ${subdirectories.join(", ") || "(none)"}`,
    );
  } else {
    console.error("desktop launch smoke: apps/desktop/release/ does not exist");
  }
  console.error("desktop launch smoke: expected one of:");
  for (const layout of CANONICAL_DIR_LAYOUTS) {
    console.error(`  apps/desktop/release/${layout}`);
  }
  console.error(
    "desktop launch smoke: build first with `pnpm pack:desktop`, then rerun `pnpm smoke:desktop`",
  );
  process.exit(2);
}
const matchedLayout = CANONICAL_DIR_LAYOUTS.find((layout) => join(release, layout) === executable);
const child = spawn(executable, ["--signal-foundry-smoke", "--no-sandbox"], {
  cwd: root,
  stdio: ["ignore", "pipe", "pipe"],
  env: { ...process.env, ELECTRON_DISABLE_SANDBOX: "1" },
});
let output = "";
child.stdout.on("data", (chunk) => {
  output += chunk.toString();
});
child.stderr.on("data", (chunk) => {
  output += chunk.toString();
});
const timeout = setTimeout(() => {
  child.kill("SIGTERM");
  console.error(output);
  console.error("desktop launch smoke: timed out");
  process.exit(1);
}, 30_000);
child.on("exit", (code, signal) => {
  clearTimeout(timeout);
  if (code === 0 && output.includes("desktop launch smoke: renderer loaded")) {
    console.error(
      matchedLayout
        ? `desktop launch smoke: matched electron-builder dir layout ${matchedLayout}`
        : `desktop launch smoke: launched non-canonical executable ${relative(root, executable)}`,
    );
    console.log(output.trim());
    return;
  }
  console.error(output);
  console.error(`desktop launch smoke: failed (${code ?? signal})`);
  process.exit(1);
});
