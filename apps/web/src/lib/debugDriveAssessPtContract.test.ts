import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

describe("debug.drive + assess.simulateClosed pt-BR", () => {
  it("uses Portuguese labels instead of English closed-tool/drive loanwords", () => {
    expect(t("debug.drive", "pt-BR")).toMatch(/acionamento|drive/i);
    expect(t("debug.drive", "pt-BR")).not.toBe("drive");
    expect(t("assess.simulateClosed", "pt-BR")).toMatch(/prova|fechada|simular/i);
    expect(t("assess.simulateClosed", "pt-BR")).not.toMatch(/closed-tool/i);
    expect(t("assess.simulateClosed", "en")).toMatch(/closed-tool|Simulate/i);

  });
});
