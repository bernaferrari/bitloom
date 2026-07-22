import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

describe("desktop security contract (FR-024)", () => {
  it("preload does not expose filesystem or child_process", () => {
    const src = stripComments(readFileSync(join(root, "electron/preload.ts"), "utf8"));
    expect(src).not.toMatch(/\bfrom\s+["']node:fs["']/);
    expect(src).not.toMatch(/\bfrom\s+["']fs["']/);
    expect(src).not.toMatch(/child_process/);
    expect(src).not.toMatch(/require\(/);
    expect(src).toMatch(/contextBridge\.exposeInMainWorld/);
    expect(src).toMatch(/getInfo/);
  });

  it("main enables contextIsolation and disables nodeIntegration", () => {
    const src = readFileSync(join(root, "electron/main.ts"), "utf8");
    expect(src).toMatch(/contextIsolation:\s*true/);
    expect(src).toMatch(/nodeIntegration:\s*false/);
    expect(src).toMatch(/sandbox:\s*true/);
  });
});
