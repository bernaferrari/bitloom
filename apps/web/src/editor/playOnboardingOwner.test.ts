import type { YComponent, YWire } from "@signal-foundry/collab";
import { describe, expect, it, vi } from "vitest";
import { maybeAdvancePlayOnboarding } from "./playOnboardingOwner";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";

const c = (id: string, typeId: string, label: string): YComponent => ({
  id: id as never, typeId, label, x: 0, y: 0, rotation: 0 as never,
});

describe("Play onboarding owner", () => {
  it("transitions only explicit Play after the direct wire exists", () => {
    const storage = new Map<string, string>();
    const s = { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v) } as unknown as Storage;
    const seedBeatTwo = vi.fn();
    const openPrediction = vi.fn();
    const p = {
      projectId: "p", experience: "play", campaignId: FIRST_HOUR_CAMPAIGN_ID, storage: s, locale: "en" as const,
      components: [c("a", "C-INPUT", "A"), c("y", "C-OUTPUT", "Y")],
      wires: [{ id: "w" as never, points: [], start: { componentId: "a" as never }, end: { componentId: "y" as never } }] as YWire[],
      seedBeatTwo, openPrediction, setStatus: vi.fn(),
    };
    expect(maybeAdvancePlayOnboarding(p)).toEqual({ beat: 2, beat1Complete: true });
    expect(seedBeatTwo).toHaveBeenCalledOnce();
    expect(openPrediction).toHaveBeenCalledOnce();
    expect(maybeAdvancePlayOnboarding({ ...p, experience: "studio" })).toEqual({ beat: 2, beat1Complete: true });
  });
});
