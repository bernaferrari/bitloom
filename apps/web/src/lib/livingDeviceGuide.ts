/**
 * Display Foundry guide — calm, once-per-beat hints that connect the board
 * to Demand Dial → Make Chip → Stamp without turning first hour into a wall.
 */
import type { LocaleId } from "./i18n";
import type { LivingDeviceSnapshot } from "./livingDevice";

export type LivingGuideKind =
  | "first_glow"
  | "raise_demand"
  | "starved_fabric"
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

const FIRST_HOUR = new Set(["sf.blink", "sf.first-light", "sf.and", "sf.or-static"]);

function copy(locale: LocaleId): Record<LivingGuideKind, { goal: string; blurb: string }> {
  if (locale === "pt-BR") {
    return {
      first_glow: {
        goal: "Primeira luz",
        blurb: "O Dispositivo Vivo viu o brilho. Suba a demanda quando quiser sentir o gargalo.",
      },
      raise_demand: {
        goal: "Aumentar demanda",
        blurb: "Gire o seletor de demanda — o tecido do display precisa crescer com a pressão.",
      },
      starved_fabric: {
        goal: "Tecido insuficiente",
        blurb: "Coloque mais LED/Pixel/Output na placa, ou Make Chip e carimbe o bloco que já funciona.",
      },
      flowing_seal: {
        goal: "Fluindo — sele o chip",
        blurb: "A demanda está atendida. Selecione a região e Make Chip para reutilizar em escala.",
      },
      stamp_inventory: {
        goal: "Carimbe seu chip",
        blurb: "Um chip selado está armado — clique na placa ou no inventário para carimbar em escala.",
      },
      idle_place: {
        goal: "Acenda o display",
        blurb: "Ligue um LED ou Output e rode a sim — o Dispositivo Vivo é o motor de demanda.",
      },
    };
  }
  return {
    first_glow: {
      goal: "First glow",
      blurb: "The Living Device saw your light. Raise demand when you want to feel the bottleneck.",
    },
    raise_demand: {
      goal: "Raise demand",
      blurb: "Turn the Demand Dial — display fabric must grow with pressure.",
    },
    starved_fabric: {
      goal: "Fabric starved",
      blurb: "Place more LED/Pixel/Output on the board, or Make Chip and stamp what already works.",
    },
    flowing_seal: {
      goal: "Flowing — seal a chip",
      blurb: "Demand is met. Select the region and Make Chip to reuse it at larger scale.",
    },
    stamp_inventory: {
      goal: "Stamp your chip",
      blurb: "A sealed chip is armed — click the board or the inventory chip to stamp at scale.",
    },
    idle_place: {
      goal: "Light the display",
      blurb: "Drive an LED or Output and run sim — the Living Device is the demand engine.",
    },
  };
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

  // Priority: celebrate glow → seal when flowing → stamp inventory → starve → raise → idle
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
  if (demandLevel >= 1 && !living.coverageMet) {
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
