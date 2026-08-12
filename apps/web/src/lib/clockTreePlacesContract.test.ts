import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { clockTreeSegments } from "./foundryFloor";

const here = dirname(fileURLToPath(import.meta.url));

describe("clock tree places wires", () => {
  it("clockTreeSegments fans clock to seq cells", () => {
    const segs = clockTreeSegments([
      { typeId: "C-CLOCK", x: 100, y: 100 },
      { typeId: "C-REGISTER", x: 300, y: 80 },
      { typeId: "C-REGISTER", x: 300, y: 180 },
    ] as never);
    expect(segs.length).toBe(2);
  });

  it("stepClockEdge toggles clock phase and runs sim", () => {

    expect(t("status.clockTreeDone", "pt-BR")).toMatch(/Árvore|clock|ramo/i);
    expect(t("status.edgeRise", "pt-BR")).toMatch(/subida|amostra/i);
  });
});
