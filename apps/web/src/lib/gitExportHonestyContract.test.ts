import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { t } from "./i18n";
import { exportProjectFolder } from "@signal-foundry/project-model";

describe("Git folder export honesty (MIT + Steam local-first)", () => {
  it("exportProjectFolder emits circuit-project.json + circuits/", () => {
    const files = exportProjectFolder({
      schemaVersion: 1,
      id: "p1",
      name: "Demo",
      createdAt: 1,
      updatedAt: 1,
      circuits: [{ id: "c1", name: "main" }],
      activeCircuitId: "c1",
      metadata: {},
      circuitDocuments: {
        c1: { id: "c1", name: "main", components: [], wires: [] },
      },
    } as never);
    const paths = files.map((f) => f.path).sort();
    expect(paths).toContain("circuit-project.json");
    expect(paths.some((p) => p.startsWith("circuits/") && p.endsWith(".json"))).toBe(true);
    // stable stringify twice
    const again = exportProjectFolder({
      schemaVersion: 1,
      id: "p1",
      name: "Demo",
      createdAt: 1,
      updatedAt: 1,
      circuits: [{ id: "c1", name: "main" }],
      activeCircuitId: "c1",
      metadata: {},
      circuitDocuments: {
        c1: { id: "c1", name: "main", components: [], wires: [] },
      },
    } as never);
    expect(again.map((f) => f.content)).toEqual(files.map((f) => f.content));
  });

  it("share chrome names deterministic Git folder + Living Device", () => {
    expect(t("share.git", "en")).toMatch(/circuit-project\.json|deterministic|Git folder/i);
    expect(t("share.git", "en")).toMatch(/Living Device/i);
    expect(t("share.git", "pt-BR")).toMatch(/circuit-project\.json|determiníst|Git/i);
    expect(t("status.exportedFiles", "en")).toMatch(/circuit-project\.json|Git/i);
    expect(t("share.vhdl", "en")).toMatch(/Living Device|structural|netlist/i);
    const app = readFileSync(join(__dirname, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/exportGit|exportProjectFolder/);
    expect(app).toMatch(/git-folder\.txt|export\.txt/);
  });
});
