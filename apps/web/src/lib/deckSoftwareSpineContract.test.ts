import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const deck = readFileSync(join(here, "../../docs/DECK_PLAYTEST_CHECKLIST.md"), "utf8");

/**
 * Software preflight for Deck checklist rows that are code-backed.
 * Human Deck soak remains required for 90%+ claims (see checklist sign-off).
 */
describe("deck software spine hooks", () => {
  it("checklist still requires human Deck sign-off", () => {
    expect(deck).toMatch(/Human Deck rows above remain required|still required for Steam/i);
    expect(deck).toMatch(/Sign-off \(human \/ Deck/i);
  });

});
