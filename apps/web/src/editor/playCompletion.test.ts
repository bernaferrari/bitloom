import { describe, expect, it } from "vitest";
import { initialFirstHourCampaign } from "../lib/firstHourCampaign";
import { playCompletion, playContinuation } from "./playCompletion";
import type { MissionClearedModel } from "./MissionClearedToast";
const model: MissionClearedModel = {
  title: "First light",
  nextTitle: "AND",
  nextId: "sf.and",
  nextTrack: "lab",
  nextLabel: "Next",
  takeaway: null,
  pathChoiceNeeded: false,
  offerFold: true,
  spineDone: false,
  tip: null,
};
describe("Play completion follows the same-board campaign", () => {
  it("advances a visual counter to its display without returning to certification", () => {
    const owned = { ...initialFirstHourCampaign(), ownershipChoice: "visual" as const };
    expect(playCompletion(model, "sf.counter4", owned, "en")).toMatchObject({
      nextId: "sf.counter-display",
      nextTitle: "Give it a display",
      offerFold: false,
    });
    expect(playCompletion(model, "sf.counter-display", owned, "en")).toMatchObject({
      nextId: "sf.score-controls",
      spineDone: false,
      offerFold: false,
    });
    expect(playCompletion(model, "sf.counter4", null, "en")).toBe(model);
  });
  it("keeps a direct machine challenge on its cumulative path without intro completion", () => {
    const metadata = { experience: "play", playMachine: "score" };
    expect(playCompletion(model, "sf.counter4", null, "en", metadata)).toMatchObject({
      nextId: "sf.counter-display",
      pathChoiceNeeded: false,
      nextTrack: "build",
    });
    expect(playCompletion(model, "sf.score-controls", null, "pt-BR", metadata)).toMatchObject({
      nextId: null,
      nextTitle: null,
      offerFold: false,
      spineDone: false,
      takeaway: expect.stringContaining("próxima borda"),
    });
  });
  it("keeps standalone Play directions out of unrelated certification lessons", () => {
    expect(playCompletion(model, "sf.pwm2", null, "en", { playDirection: "sound" })).toMatchObject({
      nextId: null,
      pathChoiceNeeded: false,
    });
    expect(
      playCompletion(model, "sf.rv32i-sum", null, "en", { playDirection: "programmable" }),
    ).toMatchObject({
      nextId: null,
      pathChoiceNeeded: false,
    });
  });
  const campaign = { ...initialFirstHourCampaign(), current: "repetition" as const };
  it("replaces the unrelated lesson link with the real repetition step", () => {
    expect(playCompletion(model, "sf.blink", campaign, "en")).toMatchObject({
      title: "Inverter complete",
      nextId: null,
      offerFold: false,
      continueOnBoard: { label: "Repeat the pattern four times" },
    });
    expect(
      playContinuation("sf.blink", { ...campaign, current: "make-chip" }, "pt-BR")?.hint,
    ).toContain("Make Chip");
  });
  it("preserves lesson navigation outside the unfinished Play campaign", () => {
    expect(playCompletion(model, "sf.blink", null, "en")).toBe(model);
    expect(playCompletion(model, "sf.and", campaign, "en")).toBe(model);
    expect(
      playCompletion(model, "sf.blink", { ...campaign, ownershipChoice: "visual" }, "en"),
    ).toBe(model);
    expect(playCompletion(null, "sf.blink", campaign, "en")).toBeNull();
  });
});
