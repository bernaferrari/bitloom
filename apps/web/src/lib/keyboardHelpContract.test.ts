
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { formatPlaytime, loadPlaytime, startPlaySession, flushPlaySession } from "./playtime";

const here = dirname(fileURLToPath(import.meta.url));
const appSrc = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("Steam keyboard + playtime honesty", () => {
  it("? opens settings help; tip promises match keymap", () => {
    expect(appSrc).toMatch(/e\.key === "\?"/);
    expect(appSrc).toMatch(/setSettingsOpen\(true\)/);
    expect(appSrc).toMatch(/data-keymap-card/);
    expect(appSrc).toMatch(/data-studio-playtime/);
    // tip mentions ? help
    expect(appSrc).toMatch(/\? help/);
  });

  it("playtime formats and persists session ticks", () => {
    expect(formatPlaytime(0)).toBe("0m");
    expect(formatPlaytime(90 * 60000)).toMatch(/1h/);
    const started = startPlaySession({ totalMs: 1000, sessionStartedAt: null });
    expect(started.sessionStartedAt).toBeTruthy();
    const flushed = flushPlaySession({
      totalMs: 0,
      sessionStartedAt: Date.now() - 5000,
    });
    expect(flushed.totalMs).toBeGreaterThanOrEqual(4000);
    expect(typeof loadPlaytime().totalMs).toBe("number");
  });
});
