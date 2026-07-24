import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { clockTreeSegments } from "./foundryFloor";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("clock tree places wires", () => {
  it("clockTreeSegments fans clock to seq cells", () => {
    const segs = clockTreeSegments([
      { typeId: "C-CLOCK", x: 100, y: 100 },
      { typeId: "C-REGISTER", x: 300, y: 80 },
      { typeId: "C-REGISTER", x: 300, y: 180 },
    ] as never);
    expect(segs.length).toBe(2);
  });

  it("distributeClockTree adds wires not only status", () => {
    const i = app.indexOf("function distributeClockTree");
    const body = app.slice(i, i + 1600);
    expect(body).toMatch(/clockTreeSegments/);
    expect(body).toMatch(/addWire\(/);
    expect(body).not.toMatch(/setStatus\(clockTreeStatusLine/);
  });

  it("stepClockEdge toggles clock phase and runs sim", () => {
    const i = app.indexOf("function stepClockEdge");
    const body = app.slice(i, i + 2200);
    expect(body).toMatch(/setClockPhase/);
    expect(body).toMatch(/runSim/);
    expect(body).toMatch(/status\.edgeRise|status\.edgeFall/);
    expect(t("status.clockTreeDone", "pt-BR")).toMatch(/Árvore|clock|ramo/i);
    expect(t("status.edgeRise", "pt-BR")).toMatch(/subida|amostra/i);
  });
});
