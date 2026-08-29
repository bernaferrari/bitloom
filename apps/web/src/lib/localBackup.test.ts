import { describe, expect, it, beforeEach } from "vitest";
import { createEmptyProject, type ProjectDocument } from "@signal-foundry/project-model";
import { createComponentId } from "@signal-foundry/core";
import { listProjects, saveProject } from "./projectStore";
import { applyLocalBackup, collectLocalBackup, parseBackupJson, BACKUP_KEYS } from "./localBackup";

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
    localStorage.setItem(
      "circuit-studio.onboarding.v1",
      JSON.stringify({ dismissed: true, done: ["open_quest"] }),
    );
    sessionStorage.setItem("circuit-studio.coreLab.v1", JSON.stringify(["sum3"]));
    const project = createEmptyProject({ name: "Recovered circuit", random: () => 0.42 });
    const circuitId = project.activeCircuitId!;
    const withCircuit: ProjectDocument = {
      ...project,
      circuitDocuments: {
        ...project.circuitDocuments,
        [circuitId]: {
          ...project.circuitDocuments[circuitId]!,
          components: [
            {
              id: createComponentId(() => 0.55),
              typeId: "C-INPUT",
              position: { x: 120, y: 80 },
              rotation: 0,
              properties: { label: "A" },
            },
          ],
        },
      },
    };
    const bak = collectLocalBackup(withCircuit);
    expect(bak.version).toBe(3);
    expect(BACKUP_KEYS.every((k) => k in bak.local)).toBe(true);
    expect(bak.local["circuit-studio.missions.v1"]).toContain("sf.blink");
    expect(bak.projects).toEqual([withCircuit]);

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
    expect(listProjects()).toEqual([withCircuit]);
  });

  it("exports every valid local project when invoked from Home", () => {
    const first = createEmptyProject({ name: "One", random: () => 0.1 });
    const second = createEmptyProject({ name: "Two", random: () => 0.8 });
    saveProject(first);
    saveProject(second);
    expect(
      collectLocalBackup()
        .projects.map(({ id }) => id)
        .sort(),
    ).toEqual([first.id, second.id].sort());
  });

  it("refuses to silently omit a damaged local project", () => {
    const project = createEmptyProject({ name: "Damaged", random: () => 0.4 });
    localStorage.setItem(
      "circuit-studio.m0.projects",
      JSON.stringify({
        [project.id]: { ...project, activeCircuitId: "missing" },
      }),
    );
    expect(() => collectLocalBackup()).toThrow(/Cannot back up project/);
  });

  it("rejects every project atomically and leaves progress untouched", () => {
    localStorage.setItem("circuit-studio.campaign.v1", "before");
    const valid = createEmptyProject({ name: "Valid", random: () => 0.3 });
    const result = applyLocalBackup({
      exportedAt: new Date().toISOString(),
      version: 3,
      local: { "circuit-studio.campaign.v1": "after" },
      projects: [valid, { ...valid, id: "invalid" }],
    });
    expect(result.ok).toBe(false);
    expect(localStorage.getItem("circuit-studio.campaign.v1")).toBe("before");
    expect(listProjects()).toEqual([]);
  });

  it("merges restored projects by id without replacing unrelated projects", () => {
    const retained = createEmptyProject({ name: "Retained", random: () => 0.2 });
    const restored = createEmptyProject({ name: "Restored", random: () => 0.7 });
    saveProject(retained);
    const result = applyLocalBackup(collectLocalBackup(restored));
    expect(result.ok).toBe(true);
    expect(
      listProjects()
        .map(({ id }) => id)
        .sort(),
    ).toEqual([retained.id, restored.id].sort());
  });

  it("rejects unknown versions and duplicate project ids", () => {
    const project = createEmptyProject({ random: () => 0.6 });
    expect(applyLocalBackup({ version: 99, local: {}, projects: [] }).ok).toBe(false);
    expect(applyLocalBackup({ version: 3, local: {}, projects: [project, project] }).ok).toBe(
      false,
    );
  });

  it("rejects malformed workspace metadata before restoring any progress", () => {
    const project = createEmptyProject({ random: () => 0.65 });
    localStorage.setItem("circuit-studio.campaign.v1", "before");
    const result = applyLocalBackup({
      version: 3,
      local: { "circuit-studio.campaign.v1": "after" },
      projects: [{ ...project, metadata: { workspaceMode: false } }],
    });
    expect(result.ok).toBe(false);
    expect(localStorage.getItem("circuit-studio.campaign.v1")).toBe("before");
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
