import type { YComponent, YWire } from "@signal-foundry/collab";

export type PlayOnboardingBeat = 1 | 2;
export const PLAY_FIRST_LIGHT_MISSION_ID = "play.first-light";
export type PlayOnboardingState = Readonly<{
  beat: PlayOnboardingBeat;
  beat1Complete: boolean;
}>;

const PREFIX = "circuit-studio.play-onboarding.v1";

export function initialPlayOnboardingState(): PlayOnboardingState {
  return { beat: 1, beat1Complete: false };
}

export function beatOneComplete(components: readonly YComponent[], wires: readonly YWire[]): boolean {
  const input = components.find((c) => c.typeId === "C-INPUT" && c.label === "A");
  const output = components.find(
    (c) => (c.typeId === "C-OUTPUT" || c.typeId === "C-LED") && c.label === "Y",
  );
  if (!input || !output || components.some((c) => c.typeId === "C-NOT")) return false;
  if (wires.length !== 1) return false;
  const wire = wires[0]!;
  if (wire.start && wire.end) {
    const ends = [String(wire.start.componentId), String(wire.end.componentId)];
    return ends.includes(String(input.id)) && ends.includes(String(output.id));
  }
  return false;
}

export function advancePlayOnboarding(
  state: PlayOnboardingState,
  components: readonly YComponent[],
  wires: readonly YWire[],
): PlayOnboardingState {
  if (state.beat !== 1 || !beatOneComplete(components, wires)) return state;
  return { beat: 2, beat1Complete: true };
}

export function playOnboardingStorageKey(projectId: string): string {
  return `${PREFIX}:${projectId}`;
}

export function loadPlayOnboarding(projectId: string, storage?: Storage): PlayOnboardingState {
  try {
    const raw = storage?.getItem(playOnboardingStorageKey(projectId));
    if (!raw) return initialPlayOnboardingState();
    const parsed = JSON.parse(raw) as Partial<PlayOnboardingState>;
    return parsed.beat === 2 && parsed.beat1Complete
      ? { beat: 2, beat1Complete: true }
      : initialPlayOnboardingState();
  } catch {
    return initialPlayOnboardingState();
  }
}

export function savePlayOnboarding(
  projectId: string,
  state: PlayOnboardingState,
  storage?: Storage,
): void {
  try {
    storage?.setItem(playOnboardingStorageKey(projectId), JSON.stringify(state));
  } catch {
    /* private browsing / unavailable storage */
  }
}
