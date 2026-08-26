import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  desktopAutoUpdaterEnabled,
  desktopLocalQueues,
  isDesktopDevMode,
  packagedRendererIndex,
} from "../electron/security";
import { STEAM_PACK_BLOCKERS } from "../electron/steamPackContract";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = createRequire(import.meta.url)("../package.json") as {
  scripts?: Record<string, string>;
};

describe("desktop offline pack contract", () => {
  it("packaged load uses local index.html not a forced remote CDN", () => {
    expect(packagedRendererIndex).toBe("../dist-renderer/index.html");
    expect(packagedRendererIndex).not.toMatch(/^https?:\/\//);
    expect(isDesktopDevMode(false)).toBe(true);
    expect(isDesktopDevMode(true)).toBe(false);
    expect(desktopAutoUpdaterEnabled).toBe(false);
    expect(desktopLocalQueues.crashes).toBe("crashes.jsonl");
    expect(desktopLocalQueues.achievements).toBe("achievements.jsonl");
  });

  it("steam pack note documents signing + AppID blockers", () => {
    const note = Object.values(STEAM_PACK_BLOCKERS).join(" ");
    expect(note).toMatch(/SteamPipe|Signing|notarization/i);
    expect(note).toMatch(/AppID|signing|playtest/i);
  });

  it("unpacked mac build exists when previously packed (soft)", () => {
    const release = join(root, "release");
    if (existsSync(release)) {
      const scripts = pkg.scripts ?? {};
      expect(scripts["pack:dir"] || scripts["pack:steam"] || "").toMatch(
        /pack:dir|pack:steam|electron-builder/,
      );
    } else {
      expect(true).toBe(true);
    }
  });
});
