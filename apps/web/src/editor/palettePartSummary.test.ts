import { describe, expect, it } from "vitest";
import { listPaletteAll } from "@signal-foundry/components";
import { palettePartSummary } from "./palettePartSummary";

const part = (id: string) => listPaletteAll().find((item) => item.typeId === id)!;

describe("actual palette port summaries", () => {
  it("distinguishes signal sources, sinks and logic with their actual widths", () => {
    expect(palettePartSummary(part("C-INPUT"), "en")).toBe("1 output · 1-bit");
    expect(palettePartSummary(part("C-OUTPUT"), "en")).toBe("1 input · 1-bit");
    expect(palettePartSummary(part("C-BUS8-AND"), "en")).toBe("2 inputs · 1 output · 8-bit");
  });
  it("does not imply that a comparison result or memory control is eight bits", () => {
    expect(palettePartSummary(part("C-BUS8-EQ"), "en")).toBe("2 8-bit inputs · 1 1-bit output");
    expect(palettePartSummary(part("C-BUS8-RAM16"), "en")).toBe(
      "2 1-bit inputs · 1 4-bit input · 1 8-bit input · 1 8-bit output",
    );
  });
  it("localizes bidirectional and default code ports without making up annotation pins", () => {
    expect(palettePartSummary(part("C-VIA"), "pt-BR")).toBe("1 porta bidirecional · 1 bit");
    expect(palettePartSummary(part("C-BUS8-AND"), "pt-BR")).toBe("2 entradas · 1 saída · 8 bits");
    expect(palettePartSummary(part("C-NOTE"), "en")).toBe("No electrical ports.");
    expect(palettePartSummary(part("C-CODE"), "en")).toBe(
      "Default ports: 2 inputs · 1 output · 1-bit",
    );
  });
});
