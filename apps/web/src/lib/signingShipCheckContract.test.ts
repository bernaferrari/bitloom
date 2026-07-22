import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("SIGNING.md keeps ship-check + human gates", () => {
  it("requires re-verify after signing and refuses auto 90%+", () => {
    const doc = readFileSync(join(root, "apps/desktop/steam/SIGNING.md"), "utf8");
    expect(doc).toMatch(/steam:ship-check/);
    expect(doc).toMatch(/stranger|Deck|human/i);
    expect(doc).not.toMatch(/auto.?claim 90%|90%\+.*automatic/i);
  });
});
