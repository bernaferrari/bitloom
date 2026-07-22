import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("steam pack note honesty", () => {
  it("refuses automated 90%+ claims and points at AppID/signing/human soaks", () => {
    const note = readFileSync(join(root, "apps/desktop/scripts/steam-pack-note.mjs"), "utf8");
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    expect(note).toMatch(/Do NOT claim 90%\+/i);
    expect(note).toMatch(/AppID/);
    expect(note).toMatch(/SIGNING\.md/);
    expect(note).toMatch(/SOAK_PROTOCOL|stranger|Deck/i);
    expect(note).toMatch(/steam:ship-check|steam-readiness/);
    expect(note).toMatch(/achievements\.steamworks_import\.csv/);
    expect(note).toMatch(/SHIP_CHECKLIST/);
    expect(String(pkg.scripts?.["pack:steam"] || "")).toMatch(/steam-pack-note/);
    expect(String(pkg.scripts?.["pack:steam"] || "")).toMatch(/steam-readiness/);
  });
});
