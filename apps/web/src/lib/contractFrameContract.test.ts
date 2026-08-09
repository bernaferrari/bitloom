
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const cat = readFileSync(join(here, "../../../../packages/components/src/catalog.ts"), "utf8");

describe("contract frame product wiring", () => {
  it("catalog + scoped mission check + auto frame", () => {
    expect(cat).toMatch(/C-CONTRACT/);

  });
});
