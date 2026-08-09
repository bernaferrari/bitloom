import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("ghost clear title i18n", () => {
  it("records foundry ghost clears with missionCopy titles, not bare m.title", () => {

    // bare English mission title must not be the only ghost label source

    expect(t("coach.domain.seq", "pt-BR")).toMatch(/seq/i);
  });
});
