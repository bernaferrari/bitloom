import { describe, expect, it } from "vitest";
import { localizePrimaryNextLabel, localizePrimaryNextDetail } from "./primaryNextCopy";

describe("primaryNext PT uses Missão not Quest", () => {
  it("Open Mission/Open Quest and Test structure calm chrome", () => {
    expect(localizePrimaryNextLabel("Open Quest", "pt-BR")).toMatch(/Abrir Missão/i);
    expect(localizePrimaryNextLabel("Open Quest", "pt-BR")).not.toMatch(/Quest/i);
    expect(localizePrimaryNextLabel("Test structure", "pt-BR")).toMatch(/Testar estrutura/i);
    expect(localizePrimaryNextDetail("Lock your guess before Test structure.", "pt-BR")).toMatch(
      /Trave seu palpite antes de Testar estrutura/i,
    );
    // EN unchanged
    expect(localizePrimaryNextLabel("Open Quest", "en")).toBe("Open Quest");
    expect(localizePrimaryNextLabel("Open Mission", "en")).toBe("Open Mission");
    expect(localizePrimaryNextLabel("Open Mission", "pt-BR")).toMatch(/Abrir Missão/i);
    expect(localizePrimaryNextDetail("Place parts or use the seed I/O.", "pt-BR")).toMatch(
      /placa inicial/i,
    );
    expect(localizePrimaryNextDetail("Place parts or use the seed I/O.", "pt-BR")).not.toMatch(
      /\bseed\b/i,
    );
    expect(localizePrimaryNextDetail("Commit Y, then verify — MIT style.", "pt-BR")).toMatch(
      /Trave Y/i,
    );
  });
});
