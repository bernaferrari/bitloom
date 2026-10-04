import type { YComponent, YWire } from "@signal-foundry/collab";
import { describe, expect, it, vi } from "vitest";
import {
  checkPlayOnboarding,
  checkStudioPlayOnboarding,
  maybeAdvancePlayOnboarding,
} from "./playOnboardingOwner";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";
import { missionById } from "../lib/missions";

const c = (id: string, typeId: string, label: string): YComponent => ({
  id: id as never,
  typeId,
  label,
  x: 0,
  y: 0,
  rotation: 0 as never,
});

describe("Play onboarding owner", () => {
  it("does not intercept checks or seed replacement in directly launched Play challenges", () => {
    const seedBeatTwo = vi.fn();
    const ports = {
      projectId: "direct-score",
      experience: "play",
      locale: "en" as const,
      components: [c("a", "C-INPUT", "A"), c("y", "C-OUTPUT", "Y")],
      wires: [
        { id: "w", points: [], start: { componentId: "a" }, end: { componentId: "y" } },
      ] as unknown as YWire[],
      seedBeatTwo,
      openPrediction: vi.fn(),
      setStatus: vi.fn(),
    };
    expect(checkPlayOnboarding(ports)).toEqual({ handled: false, ok: false });
    expect(maybeAdvancePlayOnboarding(ports)).toEqual({ beat: 1, beat1Complete: false });
    expect(seedBeatTwo).not.toHaveBeenCalled();
  });
  it("leaves a later machine's check alone even in an opted-in introduction project", () => {
    const seed = vi.fn();
    expect(
      checkStudioPlayOnboarding({
        projectId: "later-score",
        projectLive: () => ({
          metadata: { experience: "play", playCampaign: FIRST_HOUR_CAMPAIGN_ID },
        }),
        localeId: () => "en",
        getBinding: () => undefined,
        dispatchDocumentCommand: seed,
        applyStarterSeed: seed,
        activeMission: () => missionById("sf.counter4") ?? null,
        setActiveMission: vi.fn(),
        setInspectorTab: vi.fn(),
        setRightPanelOpen: vi.fn(),
        setStatus: vi.fn(),
      }),
    ).toEqual({ handled: false, ok: false });
    expect(seed).not.toHaveBeenCalled();
  });
  it("transitions only explicit Play after the direct wire exists", () => {
    const storage = new Map<string, string>();
    const s = {
      getItem: (k: string) => storage.get(k) ?? null,
      setItem: (k: string, v: string) => storage.set(k, v),
    } as unknown as Storage;
    const seedBeatTwo = vi.fn();
    const openPrediction = vi.fn();
    const p = {
      projectId: "p",
      experience: "play",
      campaignId: FIRST_HOUR_CAMPAIGN_ID,
      storage: s,
      locale: "en" as const,
      components: [c("a", "C-INPUT", "A"), c("y", "C-OUTPUT", "Y")],
      wires: [
        {
          id: "w" as never,
          points: [],
          start: { componentId: "a" as never },
          end: { componentId: "y" as never },
        },
      ] as YWire[],
      seedBeatTwo,
      openPrediction,
      setStatus: vi.fn(),
    };
    expect(maybeAdvancePlayOnboarding(p)).toEqual({ beat: 2, beat1Complete: true });
    expect(seedBeatTwo).toHaveBeenCalledOnce();
    expect(openPrediction).toHaveBeenCalledOnce();
    expect(maybeAdvancePlayOnboarding({ ...p, experience: "studio" })).toEqual({
      beat: 2,
      beat1Complete: true,
    });
  });
});
