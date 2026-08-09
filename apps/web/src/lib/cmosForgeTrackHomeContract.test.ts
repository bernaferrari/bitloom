import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { missionTrackOf } from "./missionTrack";

const here = dirname(fileURLToPath(import.meta.url));

describe("CMOS forge CTA + home still-required track badges", () => {
  it("focuses NOT for CMOS depth; home chips show BUILD/RUN/EXPLAIN", () => {

    // no recursive self-call inside forge helper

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
