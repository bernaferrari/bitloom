import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("contract frame / truth bridge status i18n", () => {
  it("does not hardcode EN frame suffixes or bridge collapse toast", () => {
    expect(app).toMatch(/status\.scopedContractFrame/);
    expect(app).toMatch(/status\.contractFrameClearSuffix/);
    expect(app).toMatch(/status\.truthBridgeCollapse/);
    expect(app).not.toMatch(/scoped to contract frame`/);
    expect(app).not.toMatch(/contract frame clear`/);
    expect(app).not.toMatch(/bridge collapses`/);
    expect(t("status.scopedContractFrame", "pt-BR")).toMatch(/contrato|frame/i);
    expect(t("status.truthBridgeCollapse", "pt-BR")).toMatch(/Tabela|colapsa/);
    expect(t("status.truthBridgeCollapse", "pt-BR")).not.toBe(
      t("status.truthBridgeCollapse", "en"),
    );
  });
});
