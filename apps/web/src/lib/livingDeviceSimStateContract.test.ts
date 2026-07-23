import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../app.css"), "utf8");
const bar = readFileSync(join(here, "../../docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
const stranger = readFileSync(
  join(here, "../../../desktop/steam/STRANGER_PANEL.md"),
  "utf8",
);

describe("Living Device sim state + full factory quality bar", () => {
  it("exposes sim-running/flowing attrs and documents stamp→wire→lamps loop", () => {
    expect(app).toMatch(/data-sim-running=/);
    expect(app).toMatch(/data-living-flowing=/);
    expect(app).toMatch(/data-living-device/);
    expect(app).toMatch(/data-living-sim-off|living\.simOffHint/);
    expect(app).toMatch(/data-living-run/);
    expect(app).toMatch(/onClick=\{\(\) => runSim\(\)\}/);
    expect(css).toMatch(/data-sim-running="0"/);
    expect(bar).toMatch(/Stamp → Wire|Wire ports/);
    expect(bar).toMatch(/open guts|Hierarchy/i);
    expect(bar).toMatch(/Living Device glow/);
    expect(bar).not.toMatch(/readyForNinetyPlusClaim.*true/);
    expect(t("living.simOffHint", "en")).toMatch(/Sim off|lamp|sim/i);
    expect(t("living.simOffHint", "pt-BR")).toMatch(/Sim|lâmpada|tecido/i);
    expect(stranger).toMatch(/Wire arm|Living Device lamps|Make Chip/i);
  });
});
