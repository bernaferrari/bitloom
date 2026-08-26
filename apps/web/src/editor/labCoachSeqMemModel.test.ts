import { describe, expect, it } from "vitest";
import {
  fpCpiSeqPanelKeys,
  mutexSrPanelKeys,
  pickPanelProps,
  romRingPanelKeys,
} from "./labCoachSeqMemModel";
import type { LabCoachSeqMemPanelsProps } from "./labCoachSeqMemTypes";

describe("labCoachSeqMemModel", () => {
  it("routes seq/mem leftovers into mutex/sr, rom/ring, and fp/cpi/seq rails", () => {
    expect(mutexSrPanelKeys()).toContain("mutexSnap");
    expect(mutexSrPanelKeys()).toContain("srIsJk");
    expect(mutexSrPanelKeys()).not.toContain("romSnap");
    expect(romRingPanelKeys()).toContain("romSnap");
    expect(romRingPanelKeys()).toContain("ringSi");
    expect(romRingPanelKeys()).not.toContain("fpSnap");
    expect(fpCpiSeqPanelKeys()).toContain("fpSnap");
    expect(fpCpiSeqPanelKeys()).toContain("seqD");
    expect(fpCpiSeqPanelKeys()).not.toContain("missionId");
  });

  it("picks only the requested panel props", () => {
    const p = {
      tab: "seq",
      locale: "en",
      missionId: "sf.blink",
      faceLiving: (s: string) => s,
      status: () => undefined,
      fpSnap: () => null,
      seqD: () => 1,
      seqQ: () => 0,
    } as unknown as LabCoachSeqMemPanelsProps;
    expect(pickPanelProps(p, ["tab", "locale", "seqD"])).toEqual({
      tab: "seq",
      locale: "en",
      seqD: p.seqD,
    });
  });
});
