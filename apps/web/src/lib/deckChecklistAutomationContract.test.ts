import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const deck = readFileSync(join(here, "../../docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");
const faq = readFileSync(join(here, "../../../desktop/steam/SUPPORT_FAQ.md"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("deck checklist automation evidence", () => {
  it("documents code-backed spine/fail/deck items without claiming live 90%", () => {
    expect(deck).toMatch(/Code-backed \(still Deck-verify\)/);
    expect(deck).toMatch(/data-stage-required-id/);
    expect(deck).toMatch(/data-related-lock-tip/);
    expect(deck).toMatch(/missionTrackOf/);
    expect(deck).toMatch(/data-fail-vector/);
    expect(deck).toMatch(/circuit-studio\.padTip/);
    expect(deck).toMatch(/alu-or, counter4, alu-w4, rv32i-build/);
    expect(deck).toMatch(/Human Deck rows above remain required/);
    expect(deck).not.toMatch(/readyForNinetyPlusClaim.: true/);
    expect(deck).toMatch(/SHIP_CHECKLIST/);
    expect(deck).toMatch(/stranger N≥10|N≥10/i);
  });

  it("FAQ teaches MIT loop and local-first Steam honesty", () => {
    expect(faq).toMatch(/MIT loop/);
    expect(faq).toMatch(/Predict/);
    expect(faq).toMatch(/BUILD \/ RUN \/ EXPLAIN/);
    expect(faq).toMatch(/no silent Steam Cloud/i);
    expect(faq).toMatch(/local-first/i);
    expect(app).toMatch(/data-stage-required-id/);
    expect(app).toMatch(/data-fail-vector/);
  });
});
