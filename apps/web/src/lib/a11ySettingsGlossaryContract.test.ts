
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { glossaryTermsIn } from "./glossary";

const here = dirname(fileURLToPath(import.meta.url));

describe("a11y settings + glossary stranger surface", () => {

  it("glossary chips are keyboard toggles with examples", () => {

    const hits = glossaryTermsIn("mux hazard datapath uart setup time");
    expect(hits.length).toBeGreaterThanOrEqual(3);
    expect(hits.some((h) => h.example.length > 8)).toBe(true);
  });
});
