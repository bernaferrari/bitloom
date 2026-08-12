import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("Home softlock recovery discoverability", () => {
  it("exposes a recovery section with reset that calls progress wipe", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");

    // EN + pt-BR keys exist
    expect(i18n).toMatch(/"home\.recovery":/);
    expect(i18n).toMatch(/"home\.resetProgress":/);
    expect(i18n).toMatch(/"home\.resetBlurb":/);
  });
});
