import { describe, expect, it } from "vitest";
import { coachFirstFailKey, type MissionCheck } from "./missions";
import { t } from "./i18n";

const fail = { ok: false, message: "structure mismatch" } as MissionCheck;

describe("alias mission first-fail coaches", () => {
  it("maps legacy/first-hour ids to real coaches", () => {
    expect(coachFirstFailKey(fail, { id: "sf.not" } as any)).toBe("coach.blinkNot");
    expect(coachFirstFailKey(fail, { id: "sf.inverter" } as any)).toBe("coach.blinkNot");
    expect(coachFirstFailKey(fail, { id: "sf.first-light" } as any)).toBe("coach.blinkNot");
    expect(coachFirstFailKey(fail, { id: "sf.or" } as any)).toBe("coach.orStatic");
    expect(coachFirstFailKey(fail, { id: "sf.nand" } as any)).toBe("coach.gate1Boss");
    expect(coachFirstFailKey(fail, { id: "sf.latch-sr" } as any)).toBe("coach.srLatch");
    expect(coachFirstFailKey(fail, { id: "sf.dff" } as any)).toBe("coach.regHold");
    expect(coachFirstFailKey(fail, { id: "sf.datapath" } as any)).toBe("coach.datapath1");
    expect(coachFirstFailKey(fail, { id: "sf.cache-sense" } as any)).toBe("coach.cacheHit");
    expect(coachFirstFailKey(fail, { id: "sf.mux-chain" } as any)).toBe("coach.muxSelect");

    // still prefer message-specific coaching when present
    expect(
      coachFirstFailKey(
        { ok: false, message: "Place NOT between A and Y" } as MissionCheck,
        { id: "sf.not" } as any,
      ),
    ).toBe("coach.placeNot");

    expect(t("coach.blinkNot", "pt-BR").toLowerCase()).toMatch(/not|primeira|luz|inver/);
    expect(t("coach.muxSelect", "pt-BR").length).toBeGreaterThan(12);
  });
});
