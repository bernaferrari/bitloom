import { describe, expect, it } from "vitest";
import {
  hdlCircuitName,
  hdlLanguageLabel,
  logisimImportStatus,
  packedHdlStatusKey,
} from "./studioHdlExport";
import { buildWireAddCommand } from "./studioFinishWire";

describe("studio HDL / wire-add helpers", () => {
  it("normalizes HDL names and packed status keys", () => {
    expect(hdlCircuitName("Half Adder!")).toBe("Half_Adder_");
    expect(hdlCircuitName("")).toBe("circuit");
    expect(packedHdlStatusKey("wire-width-mismatch")).toBe("status.packedWidth");
    expect(packedHdlStatusKey("invalid-wire-endpoint")).toBe("status.packedEndpoint");
    expect(hdlLanguageLabel("vhdl")).toBe("VHDL");
  });

  it("builds a wire.add command with source→target receiver mapping", () => {
    expect(
      buildWireAddCommand(
        {
          valid: true,
          driver: { componentId: "a", pinId: "y", direction: "out" },
          receiver: { componentId: "b", pinId: "a", direction: "in" },
          width: 1,
        },
        [
          { x: 0, y: 0 },
          { x: 10, y: 0 },
        ],
        "L0",
      ),
    ).toEqual({
      type: "wire.add",
      points: [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
      ],
      options: {
        layerId: "L0",
        start: { componentId: "a", pinId: "y", role: "source" },
        end: { componentId: "b", pinId: "a", role: "target" },
      },
    });
  });

  it("formats logisim import status", () => {
    expect(
      logisimImportStatus(
        false,
        "p",
        0,
        "bad",
        "see",
        (e) => `fail:${e}`,
        (p) => `ok:${p}`,
        (n) => ` w${n}`,
      ),
    ).toBe("fail:bad");
    expect(
      logisimImportStatus(
        true,
        "p",
        2,
        undefined,
        "see",
        (e) => `fail:${e}`,
        (p) => `ok:${p}`,
        (n) => ` w${n}`,
      ),
    ).toBe("ok:p w2");
  });
});
