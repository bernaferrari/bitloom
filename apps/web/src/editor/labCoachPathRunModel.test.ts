import { describe, expect, it } from "vitest";
import { uiText as t } from "../lib/i18n";
import {
  counterMask,
  counterNext,
  dpBlockOn,
  expectPassLabel,
  hexNibble,
  nandMatchLabel,
  rippleNextA,
  rippleNextB,
  runModeLabel,
  suFlagLabel,
  suFlagsLine,
  synRevealLabel,
  toggleBit01,
} from "./labCoachPathRunModel";

describe("lab coach path/run model", () => {
  it("toggles bits and formats nand/run/setup labels", () => {
    expect(toggleBit01(0)).toBe(1);
    expect(toggleBit01(1)).toBe(0);
    expect(nandMatchLabel(true, "en")).toBe(t("coach.nand.dmOk", "en"));
    expect(nandMatchLabel(false, "en")).toBe(t("coach.nand.mismatch", "en"));
    expect(runModeLabel("pipe5", "en")).toBe(t("coach.runModePipe5", "en"));
    expect(runModeLabel("single", "en")).toBe(t("coach.runModeSingle", "en"));
    expect(expectPassLabel(true)).toBe("PASS");
    expect(expectPassLabel(false)).toBe("FAIL");
    expect(suFlagLabel(true, "en")).toBe(t("coach.ok", "en"));
    expect(suFlagLabel(false, "en")).toBe(t("coach.fail", "en"));
    expect(suFlagsLine(true, false, "en")).toBe(
      `su=${t("coach.ok", "en")} · h=${t("coach.fail", "en")}`,
    );
    expect(synRevealLabel(true, "en")).toBe(t("coach.hideModel", "en"));
    expect(synRevealLabel(false, "en")).toBe(t("coach.revealModel", "en"));
  });

  it("keeps counter wrap, ripple nibbles, and datapath active bits", () => {
    expect(counterMask(2)).toBe(3);
    expect(counterMask(4)).toBe(15);
    expect(counterNext(3, 2)).toBe(0);
    expect(counterNext(14, 4)).toBe(15);
    expect(hexNibble(15)).toBe("f");
    expect(rippleNextA(15)).toBe(0);
    expect(rippleNextB(14)).toBe(1);
    expect(dpBlockOn(["PC", "ALU"], "ALU")).toBe(true);
    expect(dpBlockOn(["PC"], "RF")).toBe(false);
  });
});
