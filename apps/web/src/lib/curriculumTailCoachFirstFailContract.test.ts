import { describe, expect, it } from "vitest";
import { coachFirstFailKey, type MissionCheck } from "./missions";
import { t } from "./i18n";

const fail = { ok: false, message: "structure mismatch" } as MissionCheck;

describe("curriculum tail first-fail coaches", () => {
  it("routes remaining foundry missions to specific coaches", () => {
    expect(coachFirstFailKey(fail, { id: "sf.shift2" } as any)).toBe("coach.shift2");
    expect(coachFirstFailKey(fail, { id: "sf.fp-order" } as any)).toBe("coach.fpOrder");
    expect(coachFirstFailKey(fail, { id: "sf.uart-shift" } as any)).toBe("coach.uartShift");
    expect(coachFirstFailKey(fail, { id: "sf.cache-hit" } as any)).toBe("coach.cacheHit");
    expect(coachFirstFailKey(fail, { id: "sf.path-synth" } as any)).toBe("coach.pathSynth");
    expect(coachFirstFailKey(fail, { id: "sf.cla-idea" } as any)).toBe("coach.claIdea");
    expect(coachFirstFailKey(fail, { id: "sf.dec24" } as any)).toBe("coach.dec24");
    expect(coachFirstFailKey(fail, { id: "sf.pri-enc" } as any)).toBe("coach.priEnc");
    expect(coachFirstFailKey(fail, { id: "sf.sr-nor" } as any)).toBe("coach.srNor");
    expect(coachFirstFailKey(fail, { id: "sf.cmp-gt" } as any)).toBe("coach.cmpGt");
    expect(coachFirstFailKey(fail, { id: "sf.setup-live" } as any)).toBe("coach.setupLive");
    expect(coachFirstFailKey(fail, { id: "sf.traffic" } as any)).toBe("coach.traffic");
    expect(coachFirstFailKey(fail, { id: "sf.seq-10" } as any)).toBe("coach.seq10");
    expect(coachFirstFailKey(fail, { id: "sf.rom-lut" } as any)).toBe("coach.romLut");
    expect(coachFirstFailKey(fail, { id: "sf.rv-decode" } as any)).toBe("coach.rvDecode");
    expect(coachFirstFailKey(fail, { id: "sf.x86-micro" } as any)).toBe("coach.x86Micro");

    expect(t("coach.dec24", "pt-BR")).toMatch(/one-hot|Y0|inversor/i);
    expect(t("coach.claIdea", "pt-BR")).toMatch(/G=|P=|CLA|ripple/i);
    expect(t("coach.seq10", "pt-BR").toLowerCase()).toMatch(/mealy|histór|histor|anterior/);
    expect(t("coach.x86Micro", "pt-BR")).toMatch(/micro-op|CISC|RV|decode/i);
    expect(t("coach.cacheHit", "pt-BR")).toMatch(/valid|tag|miss/i);
    expect(t("coach.shift2", "en")).toMatch(/shift-left|S selects/i);
  });
});
