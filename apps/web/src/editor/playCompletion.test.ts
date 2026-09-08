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
