import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const panel = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("quiz domain humanize i18n", () => {
  it("never surfaces raw quiz.domain.* keys and labels arithmetic/memory/verification in PT", () => {
    expect(panel).toMatch(/function humanizeDomain/);
    expect(panel).toMatch(/Aritmética/);
    expect(panel).toMatch(/Memória/);
    expect(panel).toMatch(/Verificação/);
    expect(panel).toMatch(/arithmetic:\s*\{\s*en:\s*"Arithmetic"/);
    // dead i18n-key map removed
    expect(panel).not.toMatch(/quiz\.domain\.arithmetic/);
    expect(panel).not.toMatch(/return t\(key as never/);
  });
});
