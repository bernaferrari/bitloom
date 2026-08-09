import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

describe("path lab status i18n", () => {
  it("path capsule status uses status.pathLab", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "../../");

    const i18n = readFileSync(join(root, "src/lib/i18n.ts"), "utf8");

    expect(i18n.split('"status.pathLab"').length).toBeGreaterThanOrEqual(3);
    expect(i18n).toContain("Aula {n}");
  });
});
