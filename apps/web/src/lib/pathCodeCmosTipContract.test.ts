import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { labCoachDockAllowed } from "./labCoachPolicy";

const here = dirname(fileURLToPath(import.meta.url));
const path = readFileSync(join(here, "../editor/PathPicker.tsx"), "utf8");
const code = readFileSync(join(here, "../editor/CodeView.tsx"), "utf8");
const cmos = readFileSync(join(here, "../editor/CmosNetworkCanvas.tsx"), "utf8");

describe("path picker + code view + cmos network tips", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("teaches depth tracks, export honesty, CMOS schematic", () => {
    expect(path).toMatch(/data-path-picker/);
    expect(path).toMatch(/data-path-picker-tip/);
    expect(path).toMatch(/path\.pickerTip/);
    expect(code).toMatch(/data-code-tip/);
    expect(code).toMatch(/code\.tip/);
    expect(cmos).toMatch(/data-cmos-network-tip/);
    expect(cmos).toMatch(/cmos\.networkTip/);
    expect(cmos).toMatch(/data-cmos-network-tip/);
  });
});
