import { describe, expect, it } from "vitest";
import { signalValueText } from "./signalValueFormat";

describe("readable signal values", () => {
  it("keeps elementary bits literal in every numeric format", () => {
    for (const format of ["auto", "binary", "hex", "decimal"] as const) {
      expect(signalValueText(1, 0, 1, format)).toBe("1");
      expect(signalValueText(0, 1, 1, format)).toBe("X");
    }
  });

  it("starts small words in binary and wide known buses in compact hexadecimal", () => {
    expect(signalValueText(7, 0, 4, "auto")).toBe("0111");
    expect(signalValueText(0xa5, 0, 8, "auto")).toBe("0xA5");
    expect(signalValueText(0xff00ff00, 0, 32, "auto")).toBe("0xFF00FF00");
  });

  it("groups binary from the least significant end without discarding any bit", () => {
    expect(signalValueText(0x35, 0, 6, "binary")).toBe("11 0101");
    expect(signalValueText(0xff00ff00, 0, 32, "binary")).toBe("1111 1111 0000 0000 1111 1111 0000 0000");
  });

  it("shows exact unknown positions even when a numeric format was chosen", () => {
    for (const format of ["auto", "hex", "decimal"] as const)
      expect(signalValueText(0x85, 0x12, 8, format)).toBe("100X 01X1");
  });

  it("masks to the physical width and keeps 32-bit decimal unsigned", () => {
    expect(signalValueText(0xff, 0, 5, "hex")).toBe("0x1F");
    expect(signalValueText(0xff, 0, 5, "decimal")).toBe("31");
    expect(signalValueText(-1, 0, 32, "decimal")).toBe("4294967295");
    expect(signalValueText(7, 0x100, 4, "hex")).toBe("0x7");
  });
});
