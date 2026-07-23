import { describe, expect, it } from "vitest";
import { glossaryEntryCopy } from "./glossary";
import { t } from "./i18n";

describe("glossary + probe labels name Living Device proof", () => {
  it("glossary entries and tip keep Living Device honesty without replacing MIT defs", () => {
    const mux = glossaryEntryCopy("mux", "en");
    expect(mux).toBeTruthy();
    expect(mux!.def + " " + mux!.example).toMatch(/Living Device/i);
    expect(mux!.def.toLowerCase()).toMatch(/multiplexer|routes|select/i);

    const muxPt = glossaryEntryCopy("mux", "pt-BR");
    expect(muxPt!.def + " " + (muxPt!.example || "")).toMatch(/Dispositivo Vivo/i);

    const hazard = glossaryEntryCopy("hazard", "en");
    expect(hazard!.def + " " + hazard!.example).toMatch(/Living Device/i);

    expect(t("glossary.tip", "en")).toMatch(/Living Device|predict/i);
    expect(t("glossary.tip", "pt-BR")).toMatch(/Dispositivo Vivo|prever/i);
    expect(t("ach.savedLocal", "en")).toMatch(/Living Device|Saved locally|Steam/i);
    expect(t("labels.netPin", "en")).toMatch(/Living Device|net|pin/i);
    expect(t("labels.signal", "pt-BR")).toMatch(/Dispositivo Vivo|sinal/i);
  });
});
