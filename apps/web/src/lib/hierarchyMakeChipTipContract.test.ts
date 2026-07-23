import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("hierarchy + stamp + demand factory language", () => {
  it("module tip uses Make Chip not Fold; stamp/floor name Living Device; demand controls marked", () => {
    expect(t("module.tip", "en")).toMatch(/Make Chip|black-box chip|Living Device/i);
    expect(t("module.tip", "en")).not.toMatch(/\bFold\b/);
    expect(t("module.tip", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|chip/i);
    expect(t("module.tip", "pt-BR")).not.toMatch(/\bDobre\b/);
    expect(t("status.foundryInvHint", "en")).toMatch(/Living Device|Make Chip|stamp/i);
    expect(t("status.foundryFloorOpen", "en")).toMatch(/Living Device|demand|inventory/i);
    expect(app).toMatch(/data-demand-raise/);
    expect(app).toMatch(/data-demand-ease/);
    expect(app).toMatch(/data-demand-dial|data-living-device/);
  });
});
