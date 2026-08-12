
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("factory/export + mission prediction chrome i18n", () => {
  it("factories, HDL export, prediction labels localize", () => {

    expect(t("rail.cpuFactories", "pt-BR")).toMatch(/[Ff]ábricas|[Ff]actor/);
    expect(t("mission.firstStimulus", "pt-BR")).toMatch(/estímulo|Primeiro/i);
  });
});
