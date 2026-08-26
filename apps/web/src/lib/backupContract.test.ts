import { beforeEach, describe, expect, it } from "vitest";
import { applyLocalBackup, BACKUP_KEYS, collectLocalBackup } from "./localBackup";

describe("local backup Steam progress safety", () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it("collects the progress surface in a versioned backup", () => {
    localStorage.setItem("circuit-studio.missions.v1", '{"completed":["sf.blink"]}');
    localStorage.setItem("circuit-studio.playtime.v1", '{"totalMs":120000}');
    localStorage.setItem("circuit-studio.exam.v1", '{"passed":true}');

    const backup = collectLocalBackup();

    expect(backup.version).toBe(3);
    expect(BACKUP_KEYS).toEqual(
      expect.arrayContaining([
        "circuit-studio.missions.v1",
        "circuit-studio.playtime.v1",
        "circuit-studio.exam.v1",
      ]),
    );
    expect(backup.local).toMatchObject({
      "circuit-studio.missions.v1": '{"completed":["sf.blink"]}',
      "circuit-studio.playtime.v1": '{"totalMs":120000}',
      "circuit-studio.exam.v1": '{"passed":true}',
    });
  });

  it("round-trips session progress for a machine switch", () => {
    sessionStorage.setItem("circuit-studio.coreLab.v1", '["sum3"]');
    sessionStorage.setItem("circuit-studio.examWeakDomains", '["sequential_timing"]');
    const backup = collectLocalBackup();

    localStorage.clear();
    sessionStorage.clear();
    expect(applyLocalBackup(backup)).toEqual({ ok: true });

    expect(sessionStorage.getItem("circuit-studio.coreLab.v1")).toBe('["sum3"]');
    expect(sessionStorage.getItem("circuit-studio.examWeakDomains")).toBe('["sequential_timing"]');
  });
});
