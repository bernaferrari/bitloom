import { describe, expect, it } from "vitest";
import {
  cmosCanvasHeight,
  cmosCanvasWidth,
  cmosDefaultStim,
  cmosFetFill,
  cmosFetLabel,
  cmosFetOn,
  cmosGndY,
  cmosInputLabel,
  cmosSupportTopic,
  cmosYLabel,
} from "./cmosNetworkCanvasModel";

describe("cmos network canvas leftovers", () => {
  it("keeps default size, stim, FET on/labels, and support topic", () => {
    expect(cmosCanvasWidth(undefined)).toBe(280);
    expect(cmosCanvasHeight(undefined)).toBe(200);
    expect(cmosDefaultStim()).toEqual({ A: "0", B: "0" });
    expect(cmosGndY(200)).toBe(172);
    expect(cmosFetOn({ A: "1" }, "nmos", "A")).toBe(true);
    expect(cmosFetOn({ A: "0" }, "pmos", "A")).toBe(true);
    expect(cmosYLabel(1)).toBe("Y=1");
    expect(cmosInputLabel("A", undefined)).toBe("A=?");
    expect(cmosFetLabel("pmos", "A")).toBe("p/A");
    expect(cmosSupportTopic()).toBe("hierarchy");
    expect(cmosFetFill("nmos", false)).toBe("#1e293b");
  });
});
