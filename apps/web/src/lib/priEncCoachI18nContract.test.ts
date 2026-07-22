import { describe, expect, it } from "vitest";
import { buildPriSnap } from "./priEncCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("priority encoder coach i18n", () => {
  it("pt-BR blurbs teach A>B arbiter slice", () => {
    const none = buildPriSnap({ a: 0, b: 0 }, "pt-BR");
    expect(none.title).toMatch(/prioridade|Priority|A>B/i);
    expect(none.v).toBe(0);
    expect(none.blurb.toLowerCase()).toMatch(/sem pedido|v=0|don't-care|invalid/);
    const a = buildPriSnap({ a: 1, b: 1 }, "pt-BR");
    expect(a.code).toBe("10");
    expect(a.blurb.toLowerCase()).toMatch(/a vence|y=10|árbitro|arbitro|wins/);
    const b = buildPriSnap({ a: 0, b: 1 }, "pt-BR");
    expect(b.code).toBe("01");
    expect(b.blurb.toLowerCase()).toMatch(/só b|y=01|prioridade/);
    const en = buildPriSnap({ a: 1, b: 0 }, "en");
    expect(en.blurb).toMatch(/A wins|Classic arbiter/i);
  });

  it("dock passes locale into priority builder", () => {
    expect(dock).toContain("buildPriSnap(priIn(), localeId())");
  });
});
