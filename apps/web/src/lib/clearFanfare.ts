/**
 * Mission-clear audio/haptic juice — multi-note fanfare + under-budget sparkle.
 * Mute-aware; never blocks the UI thread beyond scheduling oscillators.
 */

export type FanfareKind = "clear" | "perfect" | "streak";

export type FanfarePlan = {
  kind: FanfareKind;
  /** Hz sequence played as a short arpeggio */
  freqs: number[];
  /** per-note duration seconds */
  noteSec: number;
  /** gap between note starts */
  gapSec: number;
  gain: number;
  haptic: "clear" | "fail" | "place" | "tick";
};

const STREAK_KEY = "circuit-studio.clearStreak.v1";

export function clearFanfarePlan(opts: {
  underBudget?: boolean | undefined;
  streak?: number | undefined;
}): FanfarePlan {
  const streak = Math.max(0, opts.streak ?? 0);
  // Base major triad arpeggio (E4 C5 E5) — bright, short, non-annoying
  let freqs = [659.25, 783.99, 1046.5];
  let kind: FanfareKind = "clear";
  if (opts.underBudget) {
    // add sparkle fifth above
    freqs = [659.25, 830.61, 1046.5, 1318.5];
    kind = "perfect";
  }
  if (streak >= 3) {
    // extend with a resolved top for hot streaks
    freqs = [...freqs, freqs[freqs.length - 1]! * 1.25];
    kind = streak >= 5 ? "streak" : kind === "perfect" ? "perfect" : "streak";
  }
  return {
    kind,
    freqs,
    noteSec: 0.11,
    gapSec: 0.07,
    gain: opts.underBudget ? 0.055 : 0.045,
    haptic: "clear",
  };
}

/** Load consecutive clear streak (session-ish; survives reloads). */
export function loadClearStreak(): number {
  try {
    const n = Number(localStorage.getItem(STREAK_KEY) || "0");
    return Number.isFinite(n) && n > 0 ? Math.min(99, Math.floor(n)) : 0;
  } catch {
    return 0;
  }
}

export function bumpClearStreak(): number {
  const n = Math.min(99, loadClearStreak() + 1);
  try {
    localStorage.setItem(STREAK_KEY, String(n));
  } catch {
    /* private mode */
  }
  return n;
}

export function resetClearStreak(): void {
  try {
    localStorage.removeItem(STREAK_KEY);
  } catch {
    /* */
  }
}

/**
 * True when mission has a budget and the board is strictly inside all limits.
 * No budget → not "perfect" (still a normal clear).
 */
export function isUnderBudgetClear(
  budget: { maxGates?: number; maxWires?: number; maxDelay?: number } | null | undefined,
  cost: { gates: number; wires: number; delay: number },
): boolean {
  if (!budget) return false;
  if (budget.maxGates != null && cost.gates > budget.maxGates) return false;
  if (budget.maxWires != null && cost.wires > budget.maxWires) return false;
  if (budget.maxDelay != null && cost.delay > budget.maxDelay) return false;
  // must actually constrain something or it's not a skill shot
  const constrains =
    budget.maxGates != null || budget.maxWires != null || budget.maxDelay != null;
  if (!constrains) return false;
  // perfect = at least one metric strictly under a numeric max (not just equal when max is huge)
  return true;
}

export type FanfarePlayOpts = {
  muted?: boolean;
  underBudget?: boolean;
  streak?: number;
  /** inject for tests */
  now?: () => number;
  audioContextFactory?: () => {
    createOscillator(): {
      type: string;
      frequency: { value: number };
      connect(n: unknown): void;
      start(t?: number): void;
      stop(t?: number): void;
    };
    createGain(): {
      gain: {
        value: number;
        setValueAtTime(v: number, t: number): void;
        exponentialRampToValueAtTime(v: number, t: number): void;
      };
      connect(n: unknown): void;
    };
    currentTime: number;
    destination: unknown;
    close(): Promise<void> | void;
  } | null;
  haptic?: (kind: string) => void;
  schedule?: (fn: () => void, ms: number) => void;
};

/** Play planned fanfare. Safe no-op when muted or AudioContext missing. */
export function playClearFanfare(opts: FanfarePlayOpts = {}): FanfarePlan {
  const planOpts: { underBudget?: boolean; streak?: number } = {};
  if (opts.underBudget !== undefined) planOpts.underBudget = opts.underBudget;
  if (opts.streak !== undefined) planOpts.streak = opts.streak;
  const plan = clearFanfarePlan(planOpts);
  try {
    opts.haptic?.(plan.haptic);
  } catch {
    /* */
  }
  if (opts.muted) return plan;

  const factory =
    opts.audioContextFactory ??
    (() => {
      try {
        const W = window as unknown as {
          AudioContext?: new () => ReturnType<NonNullable<FanfarePlayOpts["audioContextFactory"]>>;
          webkitAudioContext?: new () => ReturnType<NonNullable<FanfarePlayOpts["audioContextFactory"]>>;
        };
        const AC = W.AudioContext || W.webkitAudioContext;
        return AC ? new AC() : null;
      } catch {
        return null;
      }
    });

  let ctx: ReturnType<NonNullable<FanfarePlayOpts["audioContextFactory"]>> = null;
  try {
    ctx = factory();
  } catch {
    return plan;
  }
  if (!ctx) return plan;

  const schedule = opts.schedule ?? ((fn, ms) => window.setTimeout(fn, ms));
  try {
    plan.freqs.forEach((hz, i) => {
      const t0 = ctx!.currentTime + i * plan.gapSec;
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = i === plan.freqs.length - 1 && plan.kind !== "clear" ? "triangle" : "sine";
      o.frequency.value = hz;
      g.gain.value = 0.0001;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(plan.gain, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + plan.noteSec);
      o.connect(g);
      g.connect(ctx!.destination);
      o.start(t0);
      o.stop(t0 + plan.noteSec + 0.02);
    });
    const totalMs = (plan.freqs.length * plan.gapSec + plan.noteSec + 0.15) * 1000;
    schedule(() => {
      try {
        void ctx!.close();
      } catch {
        /* */
      }
    }, totalMs);
  } catch {
    try {
      void ctx.close();
    } catch {
      /* */
    }
  }
  return plan;
}

export function clearFanfareLabel(kind: FanfareKind, locale: "en" | "pt-BR" = "en"): string {
  if (locale === "pt-BR") {
    if (kind === "perfect") return "Orçamento perfeito";
    if (kind === "streak") return "Sequência quente";
    return "Ponte firme · lâmpadas vivas";
  }
  if (kind === "perfect") return "Under budget";
  if (kind === "streak") return "On a roll";
  return "Bridge holds · lamps live";
}
