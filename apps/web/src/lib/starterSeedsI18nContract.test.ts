import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";

const SEED_TOASTS = [
  "Store-forward — FWD=ST_V∧TAG_EQ (younger load hits store buf) · Living Device",
  "FIFO flags — EMPTY=¬CNT0, FULL=CNT0 (1-deep toy) · Living Device",
  "JAL link — when JAL, L=PC+1 else hold 0 (toy link) · Living Device",
  "Rotate2 — R=0 pass; R=1 rotate left (wrap) · Living Device",
  "MESI M — enter Modified on exclusive write: M=E∧W · Living Device",
  "CLA Cout — Cout=G∨(P∧Cin) parallel carry · Living Device",
  "ROB/scoreboard issue — ISSUE=SRC_RDY∧¬BUSY · Living Device",
  "Tri-state read — DRV=OE; Y follows D only when OE · Living Device",
  "Majority3 — Y=1 when ≥2 of A,B,C are 1 · Living Device",
  "Wired-OR — Y=A∨B (either sink/assert pulls the net) · Living Device",
  "Debounce2 — Y high only after two stable high samples · Living Device",
  "JK toggle — J=K=1 toggles Q on clock · Living Device",
  "SR hold — S sets, R resets, 00 holds (no 11) · Living Device",
  "UART bit — shift register serial out on SHIFT·CLK · Living Device",
  "Beat two — FIRE=V∧R, IDLE=¬(V∨R) quiet bus · Living Device",
  "Async reset — RSTn=0 forces Q=0 else D on CLK · Living Device",
  "POR sync — release reset through 2-FF before RUN · Living Device",
  "OAI21 — Y=¬((A∨B)∧C) complex CMOS · Living Device",
  "TG enable — Y=D∧EN (pass when enabled) · Living Device",
  "DEMUX14 — one-hot route D by S1S0 · Living Device",
  "IRQ mask — TAKE=IRQ∧IE (enable gates interrupt) · Living Device",
] as const;

describe("starter seed status i18n", () => {
  it("routes setStatus through coachToastCopy and covers pt-BR", () => {
    expect(SEED_TOASTS.length).toBeGreaterThan(20);
    for (const m of SEED_TOASTS) {
      const pt = coachToastCopy(m, "pt-BR");
      expect(pt.length, m).toBeGreaterThan(3);
      expect(pt, m).not.toBe(m);
    }
    expect(coachToastCopy("Blank Living Device", "pt-BR")).toMatch(/branco|Placa|Dispositivo/i);
  });
});
