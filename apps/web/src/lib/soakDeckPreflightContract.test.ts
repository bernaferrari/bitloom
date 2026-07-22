import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("soak + deck preflight honesty", () => {
  it("web docs point at soak protocol and deck checklist has automation preflight", () => {
    const webSoak = join(root, "apps/web/docs/SOAK_PROTOCOL.md");
    const deskSoak = join(root, "apps/desktop/steam/SOAK_PROTOCOL.md");
    const deck = join(root, "apps/web/docs/DECK_PLAYTEST_CHECKLIST.md");
    expect(existsSync(deskSoak)).toBe(true);
    expect(existsSync(webSoak)).toBe(true);
    expect(existsSync(deck)).toBe(true);
    const ws = readFileSync(webSoak, "utf8");
    expect(ws).toMatch(/SOAK_PROTOCOL|Deck|stranger|AppID/);
    expect(ws).toMatch(/readyForNinetyPlusClaim|90%/);
    const d = readFileSync(deck, "utf8");
    expect(d).toMatch(/gate1:smoke|gate1-smoke/);
    expect(d).toMatch(/steam-readiness/);
    expect(d).toMatch(/Automation preflight|preflight/i);
  });

  it("readiness script still refuses AppID 0 and reports tip coverage", () => {
    const script = readFileSync(join(root, "scripts/steam-readiness.mjs"), "utf8");
    expect(script).toMatch(/readyForNinetyPlusClaim:\s*false/);
    expect(script).toMatch(/foundry tip coverage|tip coverage/);
    expect(script).toMatch(/AppID is 0|appid === 0/);
  });
});
