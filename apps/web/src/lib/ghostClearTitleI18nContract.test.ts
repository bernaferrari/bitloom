import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("ghost clear title i18n", () => {
  it("records foundry ghost clears with missionCopy titles, not bare m.title", () => {
    expect(app).toMatch(/recordGhostClear\(/);
    expect(app).toMatch(
      /recordGhostClear\([\s\S]{0,180}?title:\s*missionCopy\(m\.id,\s*localeId\(\),\s*m\)\.title/,
    );
    // bare English mission title must not be the only ghost label source
    expect(app).not.toMatch(
      /recordGhostClear\([\s\S]{0,120}?title:\s*m\.title\s*,/,
    );
    expect(t("coach.domain.seq", "pt-BR")).toMatch(/seq/i);
  });
});
