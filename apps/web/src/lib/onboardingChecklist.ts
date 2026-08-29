/** First-hour cert checklist — Steam-friendly onboarding without a wall of text. */
const KEY = "circuit-studio.onboarding.v1";

export type OnboardStepId =
  "open_quest" | "predict" | "place_or_seed" | "test_structure" | "next_mission";

export type OnboardState = {
  dismissed: boolean;
  done: OnboardStepId[];
};

export const ONBOARD_STEPS: {
  id: OnboardStepId;
  title: string;
  blurb: string;
}[] = [
  {
    id: "open_quest",
    title: "Open Mission",
    blurb:
      "Law: Mission rail holds the MIT beat — brief, Predict, Test. Living Device mirrors the lamps.",
  },
  {
    id: "predict",
    title: "Predict first",
    blurb: "Law: lock Y before the sim — MIT commit-then-verify. Living Device mirrors the result.",
  },
  {
    id: "place_or_seed",
    title: "Build the bridge",
    blurb: "Law: seed or place from the palette — wire until Living Device lamps can glow.",
  },
  {
    id: "test_structure",
    title: "Test structure",
    blurb:
      "Law: truth table must hold under the budget. Check Living Device lamps — Support FAQ if dark fabric looks like a softlock.",
  },
  {
    id: "next_mission",
    title: "Advance",
    blurb:
      "Law: clear the beat, then take the next capsule — Living Device keeps the physics honest. Softlock escape in Settings is last resort after export backup · Support FAQ.",
  },
];

export function loadOnboard(): OnboardState {
  if (typeof localStorage === "undefined") return { dismissed: false, done: [] };
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "{}") as OnboardState;
    return {
      dismissed: !!p.dismissed,
      done: Array.isArray(p.done) ? (p.done as OnboardStepId[]) : [],
    };
  } catch {
    return { dismissed: false, done: [] };
  }
}

export function saveOnboard(s: OnboardState): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function markOnboardStep(id: OnboardStepId): OnboardState {
  const s = loadOnboard();
  if (!s.done.includes(id)) s.done = [...s.done, id];
  saveOnboard(s);
  return s;
}

export function dismissOnboard(): OnboardState {
  const s = { ...loadOnboard(), dismissed: true };
  saveOnboard(s);
  return s;
}

export function onboardComplete(s: OnboardState = loadOnboard()): boolean {
  return s.dismissed || ONBOARD_STEPS.every((st) => s.done.includes(st.id));
}
