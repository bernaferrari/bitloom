import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { localizeGhostDelta } from "./ghostDeltaCopy";
import { costScore, ghostDelta, isBetterCost } from "./foundryFloor";

const here = dirname(fileURLToPath(import.meta.url));

describe("ghost delta copy i18n", () => {
  it("localizes first clear and beat ghost", () => {
    const first = localizeGhostDelta(
      undefined,
      { gates: 4, wires: 3, delay: 2, area: 4, modules: 1 },
      "pt-BR",
    )!;
    expect(first.beat).toBe(true);
    expect(first.text).toMatch(/Primeira limpeza|ghost/i);

    const ghost = { gates: 12, wires: 10, delay: 6, area: 12, modules: 0, at: "t", clears: 1 };
    const better = { gates: 4, wires: 3, delay: 2, area: 4, modules: 1 };
    expect(isBetterCost(better, ghost)).toBe(true);
    expect(costScore(better)).toBeLessThan(costScore(ghost));

    const enBeat = ghostDelta(ghost, better)!;
    expect(enBeat.beat).toBe(true);

    const beat = localizeGhostDelta(ghost, better, "pt-BR")!;
    expect(beat.beat).toBe(true);
    expect(beat.text).toMatch(/Novo ghost/);
    expect(beat.text).not.toEqual(enBeat.text);

    const lead = localizeGhostDelta(better as never, ghost, "pt-BR")!;
    // worse cost should not beat
    expect(lead.beat).toBe(false);
    expect(lead.text).toMatch(/Ghost na frente|Ghost empatado|Matched|leads/i);

    const en = localizeGhostDelta(
      undefined,
      { gates: 1, wires: 1, delay: 1, area: 1, modules: 0 },
      "en",
    )!;
    expect(en.text).toMatch(/First clear/);
  });

  it("app uses localizeGhostDelta", () => {
    const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
    expect(app).toMatch(/localizeGhostDelta/);
    expect(app).toMatch(/ghostDeltaCopy/);
  });
});
