import { playClearFanfare, type FanfarePlan } from "../lib/clearFanfare";
import { speakerRiseFromValues } from "./studioSimRun";

type SpeakerPulseAudioContext = {
  currentTime: number;
  destination: unknown;
  createOscillator(): {
    type: string;
    frequency: { value: number };
    connect(node: unknown): void;
    start(when?: number): void;
    stop(when?: number): void;
    onended: (() => void) | null;
  };
  createGain(): {
    gain: {
      value: number;
      exponentialRampToValueAtTime(value: number, when: number): void;
    };
    connect(node: unknown): void;
  };
  close(): Promise<void> | void;
};

type SpeakerAudioContextCtor = { new (): SpeakerPulseAudioContext };

function resolveSpeakerAudioContext(
  explicit?: SpeakerAudioContextCtor,
): SpeakerAudioContextCtor | undefined {
  if (explicit) return explicit;
  const win = globalThis as typeof globalThis & {
    AudioContext?: SpeakerAudioContextCtor;
    webkitAudioContext?: SpeakerAudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext;
}

export function pulseSpeakerFromValues(p: {
  muted: boolean;
  speakers: readonly { id: string; label?: string }[];
  values: Record<string, string | number | undefined>;
  prev: Map<string, string>;
  rise: typeof speakerRiseFromValues;
  audioContext?: SpeakerAudioContextCtor;
}): void {
  if (p.muted) return;
  if (!p.speakers.length) return;
  try {
    if (!p.rise(p.values, p.speakers, p.prev)) return;
    const AudioCtx = resolveSpeakerAudioContext(p.audioContext);
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = 440;
    gain.gain.value = 0.04;
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
    oscillator.stop(ctx.currentTime + 0.09);
    oscillator.onended = () => {
      void ctx.close();
    };
  } catch {
    /* autoplay / private */
  }
}

export function playFailPulse(p: { haptic: (k: "fail") => void }): void {
  try {
    p.haptic("fail");
  } catch {
    /* */
  }
}

export function playClearChime(p: {
  muted: boolean;
  underBudget?: boolean;
  haptic: (k: "fail" | "clear") => void;
  setKind: (kind: unknown) => void;
  playFanfare: typeof playClearFanfare;
}): FanfarePlan {
  const plan = p.playFanfare({
    muted: p.muted,
    underBudget: !!p.underBudget,
    haptic: (kind) => {
      try {
        p.haptic(kind === "fail" ? "fail" : "clear");
      } catch {
        /* */
      }
    },
  });
  try {
    p.setKind(plan.kind);
  } catch {
    /* */
  }
  return plan;
}
