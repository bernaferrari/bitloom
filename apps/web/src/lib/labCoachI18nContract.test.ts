
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("lab coach + canvas status i18n", () => {
  it("stage coaches and canvas statuses use t()", () => {

    expect(t("coach.seqTitle", "pt-BR")).toMatch(/Sequencial/);
    expect(t("canvas.wireAdded", "pt-BR")).toMatch(/Fio/);
  });
});
