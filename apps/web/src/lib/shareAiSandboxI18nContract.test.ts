
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("share/AI/sandbox chrome i18n", () => {
  it("sandbox, Logisim import, AI proposal chrome use t()", () => {
    expect(app).toMatch(/share\.sandboxMode/);
    expect(app).toMatch(/share\.importLogisim/);
    expect(app).toMatch(/share\.aiAssist|share\.aiTypedTools/);
    expect(app).toMatch(/share\.acceptAll|share\.semanticDiff|share\.ghostParts/);
    expect(app).not.toMatch(/>\s*Sandbox mode — build anything/);
    expect(app).not.toMatch(/>\s*Import Logisim\s*</);
    expect(app).not.toMatch(/>\s*Accept all\s*</);
    expect(t("share.aiTypedTools", "pt-BR")).toMatch(/proposta|JSON/i);
    expect(t("share.sandboxMode", "pt-BR")).toMatch(/área livre|sandbox|monte/i);
  });
});
