
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");
const mp = readFileSync(join(here, "../editor/MissionPanel.tsx"), "utf8");
const ap = readFileSync(join(here, "../editor/AssessmentPanel.tsx"), "utf8");

describe("factory/export + mission prediction chrome i18n", () => {
  it("factories, HDL export, prediction labels localize", () => {
    expect(app).toMatch(/rail\.stateMachines|rail\.cpuFactories|rail\.hdlExport/);
    expect(app).toMatch(/rail\.placeTrafficFsm|rail\.viewStructuralHdl/);
    expect(app).not.toMatch(/>\s*State machines\s*</);
    expect(app).not.toMatch(/>\s*Open Share exports\s*</);
    expect(mp).toMatch(/mission\.firstStimulus|mission\.yourOutputs/);
    expect(ap).toMatch(/assess\.backHome|assess\.simulateClosed/);
    expect(t("rail.cpuFactories", "pt-BR")).toMatch(/[Ff]ábricas|[Ff]actor/);
    expect(t("mission.firstStimulus", "pt-BR")).toMatch(/estímulo|Primeiro/i);
  });
});
