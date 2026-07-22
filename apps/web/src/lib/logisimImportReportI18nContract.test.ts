import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const share = readFileSync(join(here, "../editor/ShareCard.tsx"), "utf8");

describe("logisim import report i18n + class honesty", () => {
  it("localizes OK/place/tags/classes and shows class summary", () => {
    expect(share).toMatch(/importClassLabel/);
    expect(share).toMatch(/importClassSummary/);
    expect(share).toMatch(/data-logisim-class-summary/);
    expect(share).toMatch(/t\("share\.ok"/);
    expect(share).toMatch(/t\("share\.placeCount"/);
    expect(share).toMatch(/t\("share\.classUnsupported"/);
    expect(share).not.toMatch(/\? "OK" :/);
    expect(share).not.toMatch(/place \$\{/);
    expect(share).not.toMatch(/>\s*ERR \{/);
    expect(share).not.toMatch(/>\s*WARN \{/);
    expect(t("share.classUnsupported", "pt-BR")).toMatch(/suporte/i);
    expect(t("share.placeCount", "pt-BR")).toMatch(/\{n\}|colocar/);
    expect(t("share.warnTag", "pt-BR")).toMatch(/AVISO/i);
  });
});
