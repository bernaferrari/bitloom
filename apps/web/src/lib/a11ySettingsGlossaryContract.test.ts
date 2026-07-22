
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { glossaryTermsIn } from "./glossary";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("a11y settings + glossary stranger surface", () => {
  it("settings expose mute/motion/deck and OS reduced-motion default", () => {
    expect(app).toMatch(/data-settings-mute/);
    expect(app).toMatch(/data-settings-reduce-motion/);
    expect(app).toMatch(/data-settings-deck/);
    expect(app).toMatch(/prefers-reduced-motion:\s*reduce/);
  });

  it("glossary chips are keyboard toggles with examples", () => {
    expect(app).toMatch(/data-glossary-term/);
    expect(app).toMatch(/aria-expanded/);
    expect(app).toMatch(/data-glossary-example/);
    expect(app).toMatch(/cs-glossary-example/);
    const hits = glossaryTermsIn("mux hazard datapath uart setup time");
    expect(hits.length).toBeGreaterThanOrEqual(3);
    expect(hits.some((h) => h.example.length > 8)).toBe(true);
  });
});
