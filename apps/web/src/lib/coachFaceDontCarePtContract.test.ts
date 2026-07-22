import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const face = readFileSync(join(here, "coachFaceCopy.ts"), "utf8");

describe("coachFace don't-care PT", () => {
  it("glosses don't-care as irrelevante", () => {
    expect(face).toMatch(/don\'t-care \(irrelevante\)/);
  });
});
