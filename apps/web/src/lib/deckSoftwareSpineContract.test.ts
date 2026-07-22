import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");
const deck = readFileSync(join(here, "../../docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");

/**
 * Software preflight for Deck checklist rows that are code-backed.
 * Human Deck soak remains required for 90%+ claims (see checklist sign-off).
 */
describe("deck software spine hooks", () => {
  it("checklist still requires human Deck sign-off", () => {
    expect(deck).toMatch(/Human Deck rows above remain required|still required for Steam/i);
    expect(deck).toMatch(/Sign-off \(human \/ Deck/i);
  });

  it("home still-required + cloud disclaimer hooks exist", () => {
    expect(home).toMatch(/data-home-still-required/);
    expect(home).toMatch(/data-cloud-disclaimer|data-home-cloud-disclaimer/);
  });

  it("studio has pause quit, fail vectors, track, offline, controller once", () => {
    expect(app).toMatch(/data-quit-home/);
    expect(app).toMatch(/data-fail-vector/);
    expect(app).toMatch(/data-mission-track/);
    expect(app).toMatch(/data-offline-studio|data-offline/);
    expect(app).toMatch(/data-controller-tip-once/);
  });

  it("stage toast + related lock + RV track handoff hooks exist", () => {
    expect(app).toMatch(/data-stage-toast/);
    expect(app).toMatch(/toast\.stageClearedNext/);
    expect(app).toMatch(/data-related-lock-tip|data-related-locked/);
    expect(app).toMatch(/data-lab-hint-track|missionTrackOf/);
  });
});
