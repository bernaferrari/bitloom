import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("exam readiness chrome i18n", () => {
  it("cert-done path, badge, boost, take-exam use t()", () => {
    expect(app).toMatch(/exam\.readyLabel/);
    expect(app).toMatch(/exam\.certDonePath/);
    expect(app).toMatch(/exam\.badgeOnFile/);
    expect(app).toMatch(/exam\.boostHint/);
    expect(app).toMatch(/exam\.takeGate1/);
    expect(app).not.toMatch(/Cert done —/);
    expect(app).not.toMatch(/Exam badge on file/);
    expect(app).not.toMatch(/Optional: Take Gate 1 exam/);
    expect(app).not.toMatch(/Optional: \{t\(/);
    expect(t("exam.takeGate1", "pt-BR")).toMatch(/exame|Gate/i);
    expect(t("exam.certDonePath", "pt-BR")).toMatch(/path|Cert|ALU/i);
  });
});
