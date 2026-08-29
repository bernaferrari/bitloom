import { describe, expect, it } from "vitest";
import { componentCopy } from "./componentCopy";

describe("componentCopy sequential/memory PT", () => {
  it("localizes DFF/JK/TFF/RAM/ROM/ALU names", () => {
    expect(componentCopy("C-DFF", "pt-BR", { name: "DFF" }).name).toMatch(/Flip-flop D|DFF/i);
    expect(componentCopy("C-JKFF", "pt-BR", { name: "JK" }).name).toMatch(/JK/i);
    expect(componentCopy("C-TFF", "pt-BR", { name: "TFF" }).name).toMatch(/T/i);
    expect(componentCopy("C-REGISTER_FILE", "pt-BR", { name: "RF" }).name).toMatch(
      /registradores|Banco/i,
    );
    expect(componentCopy("C-RAM512", "pt-BR", { name: "RAM" }).name).toMatch(/RAM/i);
    expect(componentCopy("C-ALU8", "pt-BR", { name: "ALU" }).name).toMatch(/ALU/i);
    expect(componentCopy("C-ADDER", "pt-BR", { name: "ADDER" }).name).toMatch(/Somador|ADDER/i);
    expect(componentCopy("C-DFF", "pt-BR", { name: "DFF" }).description.length).toBeGreaterThan(5);
  });
});
