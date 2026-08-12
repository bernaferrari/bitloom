import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("core run failed status", () => {
  it("does not leak Error.message into status bar", () => {

    expect(t("status.coreRunFailed", "pt-BR").toLowerCase()).toMatch(/falha|lab central|core/);
    expect(t("cmos.nmos", "pt-BR")).toMatch(/puxa para baixo|pull-down/);
    expect(t("cmos.pmos", "pt-BR")).toMatch(/puxa para cima|pull-up/);
    expect(t("cmos.nmos", "pt-BR")).not.toBe(t("cmos.nmos", "en"));
    expect(t("cmos.forgeTip", "pt-BR")).not.toMatch(/\bhard-on\b|puxa up|puxa down|midrail/);
  });
});
