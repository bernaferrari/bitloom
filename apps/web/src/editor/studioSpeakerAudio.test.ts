import { describe, expect, it } from "vitest";
import { playClearFanfare } from "../lib/clearFanfare";
import { speakerRiseFromValues } from "./studioSimRun";
import { playClearChime, playFailPulse, pulseSpeakerFromValues } from "./studioSpeakerAudio";

describe("studio speaker audio", () => {
  it("mute short-circuits before rise or audio", () => {
    let rose = 0;
    let constructed = 0;
    pulseSpeakerFromValues({
      muted: true,
      speakers: [{ id: "spk" }],
      values: { "spk:a": "1" },
      prev: new Map([["spk", "0"]]),
      rise: (...args) => {
        rose += 1;
        return speakerRiseFromValues(...args);
      },
      audioContext: class {
        currentTime = 0;
        destination = {};
        constructor() {
          constructed += 1;
        }
        createOscillator() {
          throw new Error("muted audio must not construct");
        }
        createGain() {
          throw new Error("muted audio must not construct");
        }
        close() {}
      },
    });
    expect(rose).toBe(0);
    expect(constructed).toBe(0);
  });

  it("returns when there are no speakers", () => {
    let rose = 0;
    pulseSpeakerFromValues({
      muted: false,
      speakers: [],
      values: { "spk:a": "1" },
      prev: new Map(),
      rise: (...args) => {
        rose += 1;
        return speakerRiseFromValues(...args);
      },
    });
    expect(rose).toBe(0);
  });

  it("fail pulse fires fail haptic", () => {
    const events: string[] = [];
    playFailPulse({
      haptic: (kind) => {
        events.push(kind);
      },
    });
    expect(events).toEqual(["fail"]);
  });

  it("does not play when speaker values do not rise", () => {
    let constructed = 0;
    pulseSpeakerFromValues({
      muted: false,
      speakers: [{ id: "spk" }],
      values: { "spk:a": "0" },
      prev: new Map([["spk", "0"]]),
      rise: speakerRiseFromValues,
      audioContext: class {
        currentTime = 0;
        destination = {};
        constructor() {
          constructed += 1;
        }
        createOscillator() {
          throw new Error("no-rise audio must not construct");
        }
        createGain() {
          throw new Error("no-rise audio must not construct");
        }
        close() {}
      },
    });
    expect(constructed).toBe(0);
  });

  it("plays a square 440Hz 0.08s pulse on speaker rise", () => {
    const ramps: Array<{ value: number; when: number }> = [];
    const stops: number[] = [];
    const oscillator = {
      type: "",
      frequency: { value: 0 },
      connect() {},
      start() {},
      stop(when?: number) {
        if (when !== undefined) stops.push(when);
      },
      onended: null as (() => void) | null,
    };
    const gain = {
      gain: {
        value: 0,
        exponentialRampToValueAtTime(value: number, when: number) {
          ramps.push({ value, when });
        },
      },
      connect() {},
    };
    pulseSpeakerFromValues({
      muted: false,
      speakers: [{ id: "spk" }],
      values: { "spk:a": "1" },
      prev: new Map([["spk", "0"]]),
      rise: speakerRiseFromValues,
      audioContext: class {
        currentTime = 0;
        destination = {};
        createOscillator() {
          return oscillator;
        }
        createGain() {
          return gain;
        }
        close() {}
      },
    });
    expect(oscillator.type).toBe("square");
    expect(oscillator.frequency.value).toBe(440);
    expect(ramps).toEqual([{ value: 0.0001, when: 0.08 }]);
    expect(stops).toEqual([0.09]);
  });

  it("clear chime plays fanfare and records kind", () => {
    const events: string[] = [];
    const plan = playClearChime({
      muted: true,
      underBudget: true,
      haptic: (kind) => {
        events.push(`haptic:${kind}`);
      },
      setKind: (kind) => {
        events.push(`kind:${String(kind)}`);
      },
      playFanfare: (opts) => {
        events.push(`fanfare:muted=${String(opts.muted)}:under=${String(opts.underBudget)}`);
        return playClearFanfare(opts);
      },
    });
    expect(plan.kind).toBe("perfect");
    expect(events[0]).toMatch(/^fanfare:muted=true:under=true$/);
    expect(events).toContain("kind:perfect");
  });
});
