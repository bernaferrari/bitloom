import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("steam pack note points at ship-check", () => {
  it("reminds AppID 0 and ship-check after pack", () => {
    const note = readFileSync(join(root, "apps/desktop/scripts/steam-pack-note.mjs"), "utf8");
    expect(note).toMatch(/steam:ship-check/);
    expect(note).toMatch(/AppID 0|appid: 0|AppID/i);
    expect(note).toMatch(/Support FAQ|STRANGER_PANEL|90%/i);
  });
});
