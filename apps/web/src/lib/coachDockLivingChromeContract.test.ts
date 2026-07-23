import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";
import { buildPipeSnapshot } from "./pipeCoach";
import { buildMetaSnap } from "./metaCoach";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("lab coach dock chrome stays on Living Device", () => {
  it("dock title/sections and MIT coaches name Living Device fabric", () => {
    expect(dock).toMatch(/coach\.dockTitle/);
    expect(t("coach.dockTitle", "en")).toMatch(/Living Device|Lab coach/i);
    expect(t("coach.dockTitle", "pt-BR")).toMatch(/Dispositivo Vivo|Coach/i);
    expect(t("coach.sec.pipe", "en")).toMatch(/Living Device/i);
    expect(t("coach.sec.fsm", "en")).toMatch(/Living Device/i);
    expect(t("coach.sec.setupHold", "en")).toMatch(/Living Device/i);
    expect(t("coach.sec.datapath", "en")).toMatch(/Living Device/i);
    expect(t("coach.sec.pipe", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("coach.dockHint", "en")).toMatch(/Living Device/i);

    const pipe = buildPipeSnapshot("alu_raw", true, "en");
    expect(pipe.blurb).toMatch(/Living Device/i);
    const meta = buildMetaSnap({
      phase: "idle",
      asyncIn: false,
      ff1: "0",
      ff2: "0",
      beats: 0,
      metaEvents: 0,
      locale: "en",
    });
    expect(meta.blurb).toMatch(/Living Device/i);
  });
});
