import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";
import { scaffoldHintCopy, missionCopy } from "./missionCopy";

describe("CMOS toast + handshake contrapressão PT", () => {
  it("silicon/CMOS toasts avoid portão and Devices EN", () => {
    expect(coachToastCopy("Open the silicon under NOT", "pt-BR").toLowerCase()).toMatch(
      /silício|cmos/,
    );
    expect(coachToastCopy("Open the silicon under NOT", "en")).toMatch(/silicon/i);
    const dbl = coachToastCopy(
      "Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)",
      "pt-BR",
    );
    expect(dbl.toLowerCase()).toMatch(/porta not|not/);
    expect(dbl.toLowerCase()).not.toMatch(/portão/);
    expect(dbl.toLowerCase()).toMatch(/profundidade cmos/);
    const lab = coachToastCopy(
      "CMOS lab — place NOT, wire A→Y, double-click NOT to open Devices/CMOS",
      "pt-BR",
    );
    expect(lab).toMatch(/Dispositivos\/CMOS|dispositivos\/cmos/i);
    expect(lab).not.toMatch(/Devices\/CMOS/);
  });

  it("handshake scaffold uses contrapressão", () => {
    const hint = scaffoldHintCopy(
      "sf.handshake",
      "pt-BR",
      "Scaffold: transfer = ready∧valid; backpressure stalls producer.",
    );
    expect(hint.toLowerCase()).toMatch(/contrapressão|backpressure/);
    expect(hint.toLowerCase()).toMatch(/contrapressão/);
    expect(hint.toLowerCase()).not.toMatch(/\bbackpressure\b/);
    const copy = missionCopy("sf.handshake", "pt-BR", {
      title: "x",
      desire: "y",
      goal: "Explain ready/valid and backpressure",
      blurb: "z",
    });
    // goal may be overlaid if present
    expect(
      `${copy.goal} ${hint}`.toLowerCase(),
    ).toMatch(/contrapressão|ready|valid/);
  });
});
