import { describe, expect, it } from "vitest";
import { coachToastCopy } from "./coachToastCopy";

describe("coach ready-bridge PT polish", () => {
  it("localizes AND/NOT/MUX ready and UART/Gray seed opens", () => {
    expect(coachToastCopy("AND is ready — wire the bridge", "pt-BR")).toMatch(/Ponte AND|pront/i);
    expect(coachToastCopy("NOT is ready — wire the bridge", "pt-BR")).toMatch(/Ponte NOT|pront/i);
    expect(coachToastCopy("MUX is ready — wire the lanes", "pt-BR")).toMatch(/MUX|pistas|pront/i);
    expect(coachToastCopy("AND is ready — wire the bridge", "pt-BR").startsWith("AND ")).toBe(
      false,
    );
    expect(coachToastCopy("NOT is ready — wire the bridge", "pt-BR").startsWith("NOT ")).toBe(
      false,
    );
    expect(
      coachToastCopy("UART shift — place 3×REGISTER: SI→Q0→Q1→Q2 on shared CLK", "pt-BR"),
    ).toMatch(/Deslocador UART|UART/i);
    expect(
      coachToastCopy(
        "UART shift — place 3×REGISTER: SI→Q0→Q1→Q2 on shared CLK",
        "pt-BR",
      ).startsWith("Shift UART"),
    ).toBe(false);
    expect(coachToastCopy("Gray2 — place 2×REGISTER + NOT: D0=¬Q1, D1=Q0 on CLK", "pt-BR")).toMatch(
      /Gray|Código Gray|Codigo Gray/i,
    );
  });
});
