export type BoardTip = {
  missionId: string;
  goal: string;
  place: string;
  truth: string;
  blurb: string;
};

export type BoardCelebration = {
  fanfare: "clear" | "perfect";
  kicker: string;
  title: string;
  budget: string;
  ghostBest: string | null;
  nextLabLabel: string | null;
};

export type BoardProgressSupportTopic =
  "achievements" | "factory" | "progress" | "pathChoice" | "softlock";

export interface BoardProgressToastsProps {
  achievement: { id: string; title: string; blurb: string | undefined } | null;
  achievementKicker: string;
  achievementSaved: string;
  achievementSupport: string;
  ghost: { text: string; kicker: string; goalLabel: string; blurb: string; support: string } | null;
  celebration: BoardCelebration | null;
  celebrationTruthGreen: string;
  celebrationSupport: string;
  nextUnlock: { title: string; kicker: string; support: string; dismissLabel?: string } | null;
  seedRescue: {
    kicker: string;
    title: string;
    description: string;
    softlockTip: string;
    action: string;
    support: string;
  } | null;
  tip: BoardTip | null;
  onOpenSupport: (topic: BoardProgressSupportTopic) => void;
  onOpenNextLab: () => void;
  onSeedMission: () => void;
}

export function celebrationPerfectAttr(fanfare: BoardCelebration["fanfare"]): "true" | "false" {
  return fanfare === "perfect" ? "true" : "false";
}

export function celebrationFlashClass(fanfare: BoardCelebration["fanfare"]): string {
  if (fanfare === "perfect") return "cs-stress-flash cs-stress-flash--perfect";
  return "cs-stress-flash";
}

export function ghostToastVisible<T>(ghost: T | null, celebration: unknown): T | null {
  return ghost && !celebration ? ghost : null;
}

export type ToastOverlayItem = "achievement" | "ghost" | "celebration" | "unlock" | "rescue";

export function toastOverlayItem(kind: ToastOverlayItem): ToastOverlayItem {
  return kind;
}
