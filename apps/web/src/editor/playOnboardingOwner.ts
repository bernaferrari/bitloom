import type { LocaleId } from "../lib/i18n";
import { uiText as t } from "../lib/i18n";
import {
  advancePlayOnboarding,
  beatOneComplete,
  loadPlayOnboarding,
  PLAY_FIRST_LIGHT_MISSION_ID,
  savePlayOnboarding,
  type PlayOnboardingState,
} from "../lib/playOnboarding";
import {
  listComponents,
  listWires,
  type CircuitBinding,
  type YComponent,
  type YWire,
} from "@signal-foundry/collab";
import { recordFirstHourEvent } from "./firstHourCampaignOwner";
import { FIRST_HOUR_CAMPAIGN_ID } from "../lib/firstHourCampaign";
import type { Mission } from "../lib/missions";
import type { BatchEditorCommand } from "./document/commands";
import { clearAndSeedPlayBeatTwo } from "./playOnboardingBoardActions";

export type PlayOnboardingOwnerPorts = Readonly<{
  projectId: string;
  experience: string | undefined;
  campaignId?: string | undefined;
  storage?: Storage;
  components: readonly YComponent[];
  wires: readonly YWire[];
  locale: LocaleId;
  seedBeatTwo: () => void;
  setStatus: (status: string) => void;
  openPrediction: () => void;
}>;

export type PlayOnboardingCheck = Readonly<{ handled: boolean; ok: boolean; message?: string }>;

/** Narrow workspace seam consumed by CircuitStudioApp's existing live session. */
export type StudioPlayOnboardingPorts = Readonly<{
  projectId: string;
  projectLive: () => Readonly<{ metadata: Readonly<Record<string, string>> }>;
  localeId: () => LocaleId;
  getBinding: () => CircuitBinding | undefined;
  dispatchDocumentCommand: (command: BatchEditorCommand) => unknown;
  applyStarterSeed: (kind: string) => void;
  activeMission: () => Mission | null;
  setActiveMission: (mission: Mission | null) => void;
  setInspectorTab: (tab: "mission") => void;
  setRightPanelOpen: (open: boolean) => void;
  setStatus: (status: string) => void;
}>;

export function playBeatTwoGoal(mission: Mission, locale: LocaleId): Mission {
  return {
    ...mission,
    id: mission.id === PLAY_FIRST_LIGHT_MISSION_ID ? "sf.blink" : mission.id,
    goal: t("play.onboarding.beat2", locale),
    requirePrediction: true,
  };
}

/** Handle Play's first explicit Test without leaking certification semantics. */
export function checkPlayOnboarding(p: PlayOnboardingOwnerPorts): PlayOnboardingCheck {
  if (p.experience !== "play" || p.campaignId !== FIRST_HOUR_CAMPAIGN_ID)
    return { handled: false, ok: false };
  if (loadPlayOnboarding(p.projectId, p.storage).beat !== 1) return { handled: false, ok: false };
  const complete = beatOneComplete(p.components, p.wires);
  if (!complete) {
    const message = t("play.onboarding.beat1", p.locale);
    p.setStatus(message);
    return { handled: true, ok: false, message };
  }
  const next = maybeAdvancePlayOnboarding(p);
  return { handled: true, ok: next.beat === 2, message: t("play.onboarding.beat2", p.locale) };
}

/** Own the complete Play UI transition while the editor only supplies stable ports. */
export function checkStudioPlayOnboarding(p: StudioPlayOnboardingPorts): PlayOnboardingCheck {
  if (p.activeMission()?.id !== PLAY_FIRST_LIGHT_MISSION_ID) return { handled: false, ok: false };
  const binding = p.getBinding();
  return checkPlayOnboarding({
    projectId: p.projectId,
    experience: p.projectLive().metadata.experience,
    campaignId: p.projectLive().metadata.playCampaign,
    ...(typeof localStorage === "undefined" ? {} : { storage: localStorage }),
    components: binding ? listComponents(binding) : [],
    wires: binding ? listWires(binding) : [],
    locale: p.localeId(),
    seedBeatTwo: () =>
      clearAndSeedPlayBeatTwo(binding, p.dispatchDocumentCommand, () =>
        p.applyStarterSeed("play-first-light-beat2"),
      ),
    setStatus: p.setStatus,
    openPrediction: () => {
      const mission = p.activeMission();
      if (!mission) return;
      p.setActiveMission(playBeatTwoGoal(mission, p.localeId()));
      p.setInspectorTab("mission");
      p.setRightPanelOpen(true);
    },
  });
}

/**
 * Play-only completion seam. The owner is deliberately opt-in by metadata so
 * normal missions (including legacy sf.blink), Studio, and Classroom never
 * enter this state machine.
 */
export function maybeAdvancePlayOnboarding(p: PlayOnboardingOwnerPorts): PlayOnboardingState {
  const current = loadPlayOnboarding(p.projectId, p.storage);
  if (p.experience !== "play" || p.campaignId !== FIRST_HOUR_CAMPAIGN_ID || current.beat !== 1)
    return current;
  const next = advancePlayOnboarding(current, p.components, p.wires);
  if (next === current) return current;
  savePlayOnboarding(p.projectId, next, p.storage);
  // Keep the first-hour spine beside the existing board-level onboarding seam.
  // Later actions report typed events directly; this first event proves the
  // campaign is resumable from the actual project runtime.
  recordFirstHourEvent(
    {
      projectId: p.projectId,
      experience: p.experience,
      campaignId: p.campaignId,
      ...(p.storage ? { storage: p.storage } : {}),
    },
    "direct-wire",
  );
  p.seedBeatTwo();
  p.setStatus(t("play.onboarding.beat2", p.locale));
  p.openPrediction();
  return next;
}
