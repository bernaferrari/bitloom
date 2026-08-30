import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { scaffoldHintCopy } from "./missionCopy";
import { buildScaffoldHint, missionById } from "./missions";

describe("structure-fail and scaffold teaching copy", () => {
  it("keeps EN/PT repair instructions without internal presentation markers", () => {
    const en = missionCheckMessageCopy(
      "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin",
      "en",
    );
    expect(en).not.toMatch(/^(?:Law|Lei):|board|placa/i);
    expect(en).toMatch(/AND|wire|pin/i);
    const pt = missionCheckMessageCopy(
      "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin",
      "pt-BR",
    );
    expect(pt).not.toMatch(/^(?:Law|Lei):|board|placa/i);
    expect(pt.length).toBeGreaterThan(10);

    const closedEn = missionCheckMessageCopy(
      "Blueprint Desk — answer the static prompt (no live sim required).",
      "en",
    );
    expect(closedEn).toMatch(/board|dark on purpose/i);

    const and = missionById("sf.and");
    expect(and).toBeTruthy();
    const hintEn = scaffoldHintCopy("sf.and", "en", buildScaffoldHint(and!));
    expect(hintEn).not.toMatch(/^(?:Law|Lei):|board|placa/i);
    expect(hintEn).toMatch(/AND|Wire|prediction/i);
    const hintPt = scaffoldHintCopy("sf.and", "pt-BR", buildScaffoldHint(and!));
    expect(hintPt).not.toMatch(/^(?:Law|Lei):|board|placa/i);

    const blink = missionById("sf.blink");
    const blinkHint = scaffoldHintCopy("sf.blink", "en", buildScaffoldHint(blink!));
    expect(blinkHint).toMatch(/NOT|Y|toggle/i);
  });
});
