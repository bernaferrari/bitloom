import { describe, expect, it } from "vitest";
import { createWaveSession } from "./studioWaveSession";

function sessionWithLog() {
  const events: string[] = [];
  const session = createWaveSession({
    setBreakArmed: (v) => {
      events.push(`armed:${String(v)}`);
    },
    setWaveHistory: (v) => {
      events.push(`history:${v.length}`);
    },
    resetThroughput: () => {
      events.push("resetThroughput");
    },
    setThroughput: (v) => {
      events.push(`throughput:${String(v)}`);
    },
  });
  return { events, session };
}

describe("studio wave session", () => {
  it("is a no-op when prepare is called with the same key", () => {
    const { events, session } = sessionWithLog();
    session.prepare("circuit-a");
    session.waveT = 12;
    session.prevBreakValues = { clk: "1" };
    events.length = 0;

    const snapshot = session.prepare("circuit-a");

    expect(events).toEqual([]);
    expect(session.waveT).toBe(12);
    expect(session.prevBreakValues).toEqual({ clk: "1" });
    expect(snapshot).toEqual({
      previousBreakValues: { clk: "1" },
      previousWaveTime: 12,
    });
  });

  it("resets wave state when prepare is called with a new key", () => {
    const { events, session } = sessionWithLog();
    session.prepare("circuit-a");
    session.waveT = 12;
    session.prevBreakValues = { clk: "1" };
    events.length = 0;

    const snapshot = session.prepare("circuit-b");

    expect(events).toEqual([
      "armed:false",
      "history:0",
      "resetThroughput",
      "throughput:null",
    ]);
    expect(session.waveT).toBe(0);
    expect(session.prevBreakValues).toEqual({});
    expect(snapshot).toEqual({
      previousBreakValues: {},
      previousWaveTime: 0,
    });
  });
});
