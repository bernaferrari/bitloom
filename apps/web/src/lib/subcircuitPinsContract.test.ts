
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { layoutSubcircuitBox, portsFromCircuitComponents } from "@circuit-studio/components";

const here = dirname(fileURLToPath(import.meta.url));
const extras = readFileSync(
  join(here, "../../../../packages/components/src/studioExtras.ts"),
  "utf8",
);
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("subcircuit pin geometry contract", () => {
  it("layout returns pins; app maps box.pins for C-SUBCIRCUIT", () => {
    expect(extras).toMatch(/pins:\s*PinDef/);
    expect(app).toMatch(/layoutSubcircuitBox\(ports\)/);
    expect(app).toMatch(/box\.pins\.map/);
    const box = layoutSubcircuitBox(
      portsFromCircuitComponents([
        { typeId: "C-INPUT", label: "A" },
        { typeId: "C-OUTPUT", label: "Y" },
      ]),
    );
    expect(box.pins[0]!.offset).toEqual({ x: 0, y: expect.any(Number) });
    expect(box.pins[1]!.offset.x).toBe(box.width);
  });
});
