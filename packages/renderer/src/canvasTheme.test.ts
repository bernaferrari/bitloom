import { describe, expect, it } from "vitest";
import {
  canvasThemeColors,
  componentFillColor,
  hasIntegratedInversionPort,
  portColor,
  signalColor,
} from "./canvasTheme";

describe("canvas theme semantics", () => {
  it("remaps the same semantic roles for light and dark canvases", () => {
    const light = canvasThemeColors("light");
    const dark = canvasThemeColors("dark");

    expect(light.bg).not.toBe(dark.bg);
    expect(light.componentSel).not.toBe(dark.componentSel);
    expect(light.logicFill).not.toBe(light.memoryFill);
    expect(dark.logicFill).not.toBe(dark.instrumentFill);
  });

  it("assigns restrained object families without changing component semantics", () => {
    const colors = canvasThemeColors("light");

    expect(componentFillColor(colors, "C-AND")).toBe(colors.logicFill);
    expect(componentFillColor(colors, "C-DFF")).toBe(colors.memoryFill);
    expect(componentFillColor(colors, "C-LED")).toBe(colors.ioFill);
    expect(componentFillColor(colors, "C-INPUT")).toBe(colors.ioFill);
    expect(colors.ioActiveFill).not.toBe(colors.ioFill);
  });

  it("keeps signal and port color meanings consistent", () => {
    const colors = canvasThemeColors("dark");

    expect(signalColor(colors, "1")).toBe(colors.wire1);
    expect(signalColor(colors, "0000")).toBe(colors.wire0);
    expect(signalColor(colors, "10X1")).toBe(colors.wireX);
    expect(portColor(colors, "Z")).toBe(colors.pinX);
  });

  it("identifies gates whose inversion bubble replaces a generic output port", () => {
    expect(hasIntegratedInversionPort("C-NOT")).toBe(true);
    expect(hasIntegratedInversionPort("C-NAND")).toBe(true);
    expect(hasIntegratedInversionPort("C-XNOR")).toBe(true);
    expect(hasIntegratedInversionPort("C-AND")).toBe(false);
  });
});
