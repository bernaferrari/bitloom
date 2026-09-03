/**
 * Display Foundry guide — calm, once-per-beat hints that connect the board
 * to Demand Dial → Make Chip → Stamp without turning first hour into a wall.
 */
import { uiText as t, type LocaleId } from "./i18n";
import type { LivingDeviceSnapshot } from "./livingDevice";
import { PLAY_FIRST_LIGHT_MISSION_ID } from "./playOnboarding";

export type LivingGuideKind =
  | "first_glow"
  | "raise_demand"
  | "starved_fabric"
  | "starved_chips"
  | "starved_depth"
  | "flowing_seal"
  | "stamp_inventory"
  | "idle_place";

export type LivingGuideTip = {
  kind: LivingGuideKind;
  goal: string;
  blurb: string;
};

export type LivingGuideInput = {
  locale: LocaleId;
  living: LivingDeviceSnapshot;
  demandLevel: number;
  simRunning: boolean;
  /** Sealed chips waiting to stamp. */
  moduleCount?: number;
  /** Mission ids where we keep the dock ultra-quiet. */
  missionId?: string | null;
  /** Tips already shown this session (kind keys). */
  seen: ReadonlySet<string>;
};

const FIRST_HOUR = new Set([
  PLAY_FIRST_LIGHT_MISSION_ID,
  "sf.blink",
  "sf.first-light",
  "sf.and",
  "sf.or-static",
]);

const GUIDE_I18N: Record<LivingGuideKind, { goal: string; blurb: string }> = {
  first_glow: { goal: "living.coachFirstGlowGoal", blurb: "living.coachFirstGlowBlurb" },
  raise_demand: { goal: "living.demandRaise", blurb: "living.raiseDemandGuideBlurb" },
  starved_fabric: { goal: "living.coachStarvedGoal", blurb: "living.coachStarvedBlurb" },
  starved_chips: { goal: "living.bottleneckChips", blurb: "living.coachStarvedBlurb" },
  starved_depth: { goal: "living.bottleneckDepth", blurb: "living.coachStarvedBlurb" },
  flowing_seal: { goal: "living.coachFlowingGoal", blurb: "living.coachFlowingBlurb" },
  stamp_inventory: { goal: "living.stampGuideGoal", blurb: "living.stampGuideBlurb" },
  idle_place: { goal: "living.idleGuideGoal", blurb: "living.idleGuideBlurb" },
};

function copy(locale: LocaleId): Record<LivingGuideKind, { goal: string; blurb: string }> {
  const out = {} as Record<LivingGuideKind, { goal: string; blurb: string }>;
  for (const kind of Object.keys(GUIDE_I18N) as LivingGuideKind[]) {
    const keys = GUIDE_I18N[kind];
    out[kind] = {
      goal: t(keys.goal as any, locale),
      blurb: t(keys.blurb as any, locale),
    };
  }
  return out;
}

/**
 * Pick at most one tip. Returns null when calm silence is better.
 */
export function livingDeviceGuide(input: LivingGuideInput): LivingGuideTip | null {
  const c = copy(input.locale);
  const { living, demandLevel, simRunning, seen } = input;
  const quietFirstHour = input.missionId != null && FIRST_HOUR.has(input.missionId);

  const take = (kind: LivingGuideKind): LivingGuideTip | null => {
    if (seen.has(kind)) return null;
    // During first-hour sparks, only allow first_glow once something actually lit.
    if (quietFirstHour && kind !== "first_glow" && kind !== "flowing_seal") return null;
    return { kind, ...c[kind] };
  };

  // Priority: celebrate glow → seal when flowing → stamp inventory → capacity starve → fabric starve → raise → idle
  if (living.litCount > 0 && demandLevel === 0 && !seen.has("first_glow")) {
    return take("first_glow");
  }
  if (living.flowing && demandLevel >= 1) {
    const seal = take("flowing_seal");
    if (seal) return seal;
  }
  if ((input.moduleCount ?? 0) > 0) {
    const stamp = take("stamp_inventory");
    if (stamp) return stamp;
  }
  // Capacity teeth: Make Chip / depth before more lamps when that's the real bottleneck
  if (demandLevel >= 2 && living.bottleneck === "chips" && !living.capacityOk) {
    const tip = take("starved_chips");
    if (tip) return tip;
  }
  if (demandLevel >= 3 && living.bottleneck === "depth" && !living.capacityOk) {
    const tip = take("starved_depth");
    if (tip) return tip;
  }
  if (demandLevel >= 1 && (!living.coverageMet || living.bottleneck === "emitters")) {
    return take("starved_fabric");
  }
  if (living.litCount > 0 && demandLevel === 0 && living.coverageMet) {
    return take("raise_demand");
  }
  if (!quietFirstHour && simRunning && living.emitterCount === 0 && demandLevel >= 1) {
    return take("idle_place");
  }
  return null;
}

export function livingGuideSeenKey(kind: LivingGuideKind): string {
  return kind;
}
