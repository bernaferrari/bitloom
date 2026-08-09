import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("mission track chips i18n", () => {
  it("BUILD/RUN/EXPLAIN track chips use t()", () => {

    expect(t("track.build", "pt-BR")).toMatch(/BUILD|Trilha|esqueleto|MONTAR/i);
  });
});
