import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { missionTrackOf } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const home = readFileSync(join(here, "../pages/HomePage.tsx"), "utf8");

describe("CMOS forge CTA + home still-required track badges", () => {
  it("focuses NOT for CMOS depth; home chips show BUILD/RUN/EXPLAIN", () => {
    expect(app).toMatch(/function focusCmosForge\(/);
    expect(app).toMatch(/data-fail-cmos-forge/);
    expect(app).toMatch(/cta\.openCmosForge/);
    expect(app).toMatch(/status\.openCmosFirst/);
    expect(app).toMatch(/C-NOT/);
    // no recursive self-call inside forge helper
    const body = app.slice(app.indexOf("function focusCmosForge"), app.indexOf("function focusPredictCoach"));
    expect(body).not.toMatch(/focusCmosForge\(\);/);

    expect(home).toMatch(/data-home-still-required-chip/);
    expect(home).toMatch(/data-home-still-required-track/);
    expect(home).toMatch(/missionTrackOf/);
    expect(home).toMatch(/track\.build|track\.run|track\.explain/);

    expect(missionTrackOf({ id: "sf.rv32i-build" })).toBe("build");
    expect(missionTrackOf({ id: "sf.rv32i-sum", kind: "commission" })).toBe("run");
    expect(missionTrackOf({ id: "sf.rv-explain", scaffold: "blueprint" })).toBe("explain");

    expect(t("cta.openCmosForge", "en")).toMatch(/CMOS|NOT|Living Device/i);
    expect(t("status.openCmosFirst", "en")).toMatch(/CMOS|NOT|Living Device/i);
    expect(t("track.build", "en")).toMatch(/BUILD|Living Device/i);
    expect(t("cta.openCmosForge", "pt-BR")).toMatch(/CMOS|NOT|Dispositivo Vivo/i);
    expect(t("track.run", "pt-BR")).toMatch(/RODAR|Dispositivo Vivo|Living/i);
  });
});
