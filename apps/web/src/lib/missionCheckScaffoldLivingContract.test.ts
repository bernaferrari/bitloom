import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { scaffoldHintCopy } from "./missionCopy";
import { buildScaffoldHint, missionById } from "./missions";

describe("structure-fail and scaffold hints name Living Device", () => {
  it("EN/PT structure messages and scaffold hints keep lamp-fabric honesty", () => {
    const en = missionCheckMessageCopy(
      "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin",
      "en",
    );
    expect(en).toMatch(/Living Device/i);
    expect(en).toMatch(/AND|wire|pin/i);
    const pt = missionCheckMessageCopy(
      "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin",
      "pt-BR",
    );
    expect(pt).toMatch(/Dispositivo Vivo/i);
    expect(pt.length).toBeGreaterThan(10);

    const closedEn = missionCheckMessageCopy(
      "Blueprint Desk — answer the static prompt (no live sim required).",
      "en",
    );
    expect(closedEn).toMatch(/Living Device|dark on purpose/i);

    const and = missionById("sf.and");
    expect(and).toBeTruthy();
    const hintEn = scaffoldHintCopy("sf.and", "en", buildScaffoldHint(and!));
    expect(hintEn).toMatch(/Living Device/i);
    expect(hintEn).toMatch(/AND|Wire|prediction/i);
    const hintPt = scaffoldHintCopy("sf.and", "pt-BR", buildScaffoldHint(and!));
    expect(hintPt).toMatch(/Dispositivo Vivo/i);

    const blink = missionById("sf.blink");
    const blinkHint = scaffoldHintCopy("sf.blink", "en", buildScaffoldHint(blink!));
    expect(blinkHint).toMatch(/Living Device/i);
  });
});
