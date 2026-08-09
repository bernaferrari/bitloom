
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { coachCtaLabel } from "./coachCta";

const here = dirname(fileURLToPath(import.meta.url));

const coach = readFileSync(join(here, "./coachCta.ts"), "utf8");

describe("coach CTA + mission chrome i18n", () => {
  it("uses coachCtaLabel helper instead of nested English ternary", () => {

    expect(coach).toMatch(/Build first light · lock Y=1/);
    expect(coachCtaLabel("sf.blink", "en")).toMatch(/first light/i);
    expect(coachCtaLabel("sf.blink", "pt-BR")).toMatch(/primeira luz|Monte/i);
    expect(coachCtaLabel("sf.and", "pt-BR")).toMatch(/AND/i);

  });
});
