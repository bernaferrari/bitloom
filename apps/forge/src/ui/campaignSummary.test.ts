// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { levelById } from "../game/levels";
import { buildLevelProject } from "../game/runner";
import { placeReference } from "../game/solutions";
import { saveProgress } from "../state/storage";
import { campaignSummary } from "./campaignSummary";

describe("shared console progress", () => {
  afterEach(() => localStorage.clear());

  it("counts the opening repair once, separately from circuit puzzles", () => {
    expect(campaignSummary("en", 0, 84)).toMatchObject({
      title: "My console · 0/85",
      breakdown: "0/84 circuits + 0/1 repair",
    });
    localStorage.setItem("logigood:machine:v1", JSON.stringify({ fixed: true }));
    expect(campaignSummary("pt", 4, 84)).toMatchObject({
      title: "Meu console · 5/85",
      breakdown: "4/84 circuitos + 1/1 conserto",
    });
  });

  it("credits a working saved half adder but not an incomplete board", () => {
    const level = levelById("half")!;
    const project = buildLevelProject(level);
    const { main, circuits } = project;
    const circuit = circuits[main]!;
    saveProgress("half", { main, circuits, best: 1, solvedAt: 1 });
    expect(campaignSummary("en", 1, 84).complete).toBe(1);
    const built = placeReference(level, circuit, project, "full", "player_");
    circuit.parts.push(...built.parts);
    circuit.wires.push(...built.wires);
    saveProgress("half", { main, circuits, best: built.parts.length, solvedAt: 2 });
    expect(campaignSummary("en", 1, 84).complete).toBe(2);
    localStorage.setItem("logigood:machine:v1", JSON.stringify({ fixed: true }));
    expect(campaignSummary("en", 1, 84).complete).toBe(2);
  });
});
