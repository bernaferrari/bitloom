#!/usr/bin/env node
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const release = join(root, "apps/desktop/release");
const candidates = [];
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
  console.error("desktop launch smoke: no unpacked executable found; run pnpm pack:desktop first");
  process.exit(2);
}
const child = spawn(executable, ["--signal-foundry-smoke", "--no-sandbox"], {
  cwd: root,
  stdio: ["ignore", "pipe", "pipe"],
  env: { ...process.env, ELECTRON_DISABLE_SANDBOX: "1" },
});
let output = "";
child.stdout.on("data", (chunk) => { output += chunk.toString(); });
child.stderr.on("data", (chunk) => { output += chunk.toString(); });
const timeout = setTimeout(() => {
  child.kill("SIGTERM");
  console.error(output);
  console.error("desktop launch smoke: timed out");
  process.exit(1);
}, 30_000);
child.on("exit", (code, signal) => {
  clearTimeout(timeout);
  if (code === 0 && output.includes("desktop launch smoke: renderer loaded")) {
    console.log(output.trim());
    return;
  }
  console.error(output);
  console.error(`desktop launch smoke: failed (${code ?? signal})`);
  process.exit(1);
});
