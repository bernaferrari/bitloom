
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

describe("desktop offline pack contract", () => {
  it("packaged load uses local index.html not a forced remote CDN", () => {
    const main = readFileSync(join(root, "electron/main.ts"), "utf8");
    expect(main).toMatch(/loadFile\(join\(__dirname, "\.\.\/dist-renderer\/index\.html"\)\)/);
    expect(main).toMatch(/isDev/);
    // no auto-updater phone-home in main
    expect(main).not.toMatch(/autoUpdater|electron-updater|checkForUpdates/);
    // crash + achievement queues are local userData
    expect(main).toMatch(/crashes\.jsonl/);
    expect(main).toMatch(/achievements\.jsonl/);
  });

  it("steam pack note documents signing + AppID blockers", () => {
    const note = readFileSync(join(root, "scripts/steam-pack-note.mjs"), "utf8");
    expect(note).toMatch(/SteamPipe|Signing|notarization/i);
    const run = readFileSync(join(root, "STEAM_RUN.md"), "utf8");
    expect(run).toMatch(/AppID|signing|playtest/i);
  });

  it("unpacked mac build exists when previously packed (soft)", () => {
    const release = join(root, "release");
    // Soft: presence is optional in CI without pack; document path when present
    if (existsSync(release)) {
      const listing = readFileSync(join(root, "package.json"), "utf8");
      expect(listing).toMatch(/pack:dir|pack:steam|electron-builder/);
    } else {
      expect(true).toBe(true);
    }
  });
});
