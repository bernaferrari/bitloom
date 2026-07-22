import { describe, expect, it } from "vitest";
import { assistForScaffold, assistForPathDifficulty } from "./scaffoldAssist";

describe("path difficulty × scaffold assist", () => {
  it("gentle keeps living assist open", () => {
    const a = assistForPathDifficulty(assistForScaffold("living"), "gentle");
    expect(a.liveValues).toBe(true);
    expect(a.whyEnabled).toBe(true);
    expect(a.aiEnabled).toBe(true);
    expect(a.requirePrediction).toBe(false);
  });

  it("hardline forces predict-first on living labs", () => {
    const a = assistForPathDifficulty(assistForScaffold("living"), "hardline");
    expect(a.requirePrediction).toBe(true);
    expect(a.aiEnabled).toBe(false);
    expect(a.whyEnabled).toBe(true);
    expect(a.label.toLowerCase()).toMatch(/hardline|predict/);
  });

  it("standard is identity", () => {
    const base = assistForScaffold("limited");
    expect(assistForPathDifficulty(base, "standard")).toEqual(base);
  });

  it("blueprint stays closed-tool under gentle", () => {
    const a = assistForPathDifficulty(assistForScaffold("blueprint"), "gentle");
    expect(a.allowSim).toBe(false);
    expect(a.liveValues).toBe(false);
  });
});
