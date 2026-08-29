import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { checkMission, missionById, coachFirstFailKey } from "./missions";

describe("CODE living fail coach EN+pt-BR", () => {
  it("mutex/ripple/pla coach keys localize both locales", () => {
    for (const key of [
      "coach.mutexMultiHot",
      "coach.rippleAdd",
      "coach.plaMajority",
      "coach.aluWidth",
    ] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en.length).toBeGreaterThan(20);
      expect(pt.length).toBeGreaterThan(20);
      expect(en).not.toBe(pt);
      expect(en).toMatch(/Living Device/i);
      expect(pt).toMatch(/Dispositivo Vivo|Living Device/i);
    }
  });

  it("stub CODE checkMission maps to CODE coach keys", () => {
    const stub = {
      id: "code",
      typeId: "C-CODE",
      x: 0,
      y: 0,
      label: "CODE",
      code: "y = a",
    };
    const m = missionById("sf.pla-sop")!;
    const r = checkMission(
      m,
      [
        stub as never,
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" } as never,
        { id: "b", typeId: "C-INPUT", x: 0, y: 20, label: "B" } as never,
        { id: "c", typeId: "C-INPUT", x: 0, y: 40, label: "C" } as never,
        { id: "y", typeId: "C-OUTPUT", x: 100, y: 0, label: "Y" } as never,
      ],
      [] as never,
    );
    expect(r.ok).toBe(false);
    expect(coachFirstFailKey(r, m)).toBe("coach.plaMajority");
  });
});
