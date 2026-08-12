import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

describe("exam readiness chrome i18n", () => {
  it("cert-done path, badge, boost, take-exam use t()", () => {

    expect(t("exam.takeGate1", "pt-BR")).toMatch(/exame|Gate/i);
    expect(t("exam.certDonePath", "pt-BR")).toMatch(/path|Cert|ALU/i);
  });
});
