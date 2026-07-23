import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const css = readFileSync(join(here, "../app.css"), "utf8");
const bar = readFileSync(join(here, "../../docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");

describe("Living Device sim state + full factory quality bar", () => {
  it("exposes sim-running/flowing attrs and documents stamp→wire→lamps loop", () => {
    expect(app).toMatch(/data-sim-running=/);
    expect(app).toMatch(/data-living-flowing=/);
    expect(app).toMatch(/data-living-device/);
    expect(css).toMatch(/data-sim-running="0"/);
    expect(bar).toMatch(/Stamp → Wire|Wire ports/);
    expect(bar).toMatch(/open guts|Hierarchy/i);
    expect(bar).toMatch(/Living Device glow/);
    expect(bar).not.toMatch(/readyForNinetyPlusClaim.*true/);
  });
});
