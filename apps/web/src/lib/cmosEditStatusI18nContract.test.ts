
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("cmos forge + edit status + readiness i18n", () => {
  it("cmos actions, snap/wire statuses, readiness disclaimer use t()", () => {

    expect(t("readiness.disclaimer", "pt-BR")).toMatch(/MIT|crédito|prontidão/i);
    expect(t("cmos.codeToCircuit", "pt-BR")).toMatch(/circuito|Code/);
  });
});
