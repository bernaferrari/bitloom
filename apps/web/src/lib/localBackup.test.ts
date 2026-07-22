
import { describe, expect, it, beforeEach } from "vitest";
import {
  applyLocalBackup,
  collectLocalBackup,
  parseBackupJson,
  BACKUP_KEYS,
} from "./localBackup";

describe("localBackup round-trip", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("collects known keys and restores them", () => {
    localStorage.setItem("circuit-studio.missions.v1", JSON.stringify({ completed: ["sf.blink"] }));
    localStorage.setItem("circuit-studio.playtime.v1", JSON.stringify({ totalMs: 60000 }));
    localStorage.setItem("circuit-studio.mute", "1");
    localStorage.setItem("circuit-studio.uiScale", "130");
    localStorage.setItem("circuit-studio.deck", "1");
    localStorage.setItem("circuit-studio.onboarding.v1", JSON.stringify({ dismissed: true, done: ["open_quest"] }));
    sessionStorage.setItem("circuit-studio.coreLab.v1", JSON.stringify(["sum3"]));
    const bak = collectLocalBackup({ id: "p1" });
    expect(bak.version).toBe(2);
    expect(BACKUP_KEYS.every((k) => k in bak.local)).toBe(true);
    expect(bak.local["circuit-studio.missions.v1"]).toContain("sf.blink");
    expect(bak.project).toEqual({ id: "p1" });

    localStorage.clear();
    sessionStorage.clear();
    const r = applyLocalBackup(bak);
    expect(r.ok).toBe(true);
    expect(localStorage.getItem("circuit-studio.missions.v1")).toContain("sf.blink");
    expect(localStorage.getItem("circuit-studio.playtime.v1")).toContain("60000");
    expect(localStorage.getItem("circuit-studio.mute")).toBe("1");
    expect(localStorage.getItem("circuit-studio.uiScale")).toBe("130");
    expect(localStorage.getItem("circuit-studio.deck")).toBe("1");
    expect(localStorage.getItem("circuit-studio.onboarding.v1")).toContain("open_quest");
    expect(sessionStorage.getItem("circuit-studio.coreLab.v1")).toContain("sum3");
  });

  it("parses JSON and accepts legacy top-level fields", () => {
    const legacy = {
      exportedAt: "2026-01-01T00:00:00.000Z",
      missions: JSON.stringify({ completed: ["sf.and"] }),
      campaign: null,
      achievements: null,
      mastery: null,
    };
    const text = JSON.stringify(legacy);
    const parsed = parseBackupJson(text);
    const r = applyLocalBackup(parsed as never);
    expect(r.ok).toBe(true);
    expect(localStorage.getItem("circuit-studio.missions.v1")).toContain("sf.and");
  });
});
