#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const release = join(root, "apps/desktop/release");
const output = join(root, ".local", "desktop-release-manifest.json");
if (!existsSync(release)) {
  console.error("desktop release manifest: apps/desktop/release is missing");
  process.exit(2);
}
const files = [];
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory() || statSync(path).isDirectory()) walk(path);
    else if (statSync(path).isFile()) {
      const bytes = readFileSync(path);
      files.push({
        path: relative(root, path).replaceAll("\\", "/"),
        bytes: bytes.byteLength,
        sha256: createHash("sha256").update(bytes).digest("hex"),
      });
    }
  }
}
walk(release);
files.sort((a, b) => a.path.localeCompare(b.path));
const packageJson = JSON.parse(readFileSync(join(root, "apps/desktop/package.json"), "utf8"));
const manifest = {
  format: 1,
  product: "signal-foundry",
  version: packageJson.version,
  commit: process.env.GITHUB_SHA ?? process.env.SOURCE_COMMIT ?? "local",
  node: process.version,
  generatedAt: new Date().toISOString(),
  schemaGate: "project-model-v1",
  updatePolicy: {
    rollbackSupported: true,
    projectSchemaMin: 1,
    projectSchemaMax: 1,
  },
  signing: {
    status: process.env.CSC_LINK || process.env.CSC_NAME ? "configured" : "unsigned-local",
    identity: process.env.CSC_NAME ?? null,
    requiredForPublicRelease: true,
  },
  provenance: {
    generatedBy: "scripts/desktop-release-manifest.mjs",
    reproducibleInputs: ["apps/desktop/electron-builder.yml", "pnpm-lock.yaml"],
  },
  files,
};
mkdirSync(join(root, ".local"), { recursive: true });
writeFileSync(output, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`desktop release manifest: ${files.length} files -> ${relative(root, output)}`);
