import { describe, expect, it } from "vitest";
import { buildCoreRunSnap } from "./coreRunCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("core-run coach i18n", () => {
  it("pt-BR blurbs teach register-state proof", () => {
    const armed = buildCoreRunSnap({
      demoId: "sum3",
      mode: "single",
      ran: false,
      locale: "pt-BR",
    });
    expect(armed.blurb.toLowerCase()).toMatch(/soma|x5|halt|constantes/);
    expect(armed.takeaway.toLowerCase()).toMatch(/run|core|papel|paper/);
    const load = buildCoreRunSnap({
      demoId: "load_use",
      mode: "pipe5",
      ran: false,
      locale: "pt-BR",
    });
    expect(load.blurb.toLowerCase()).toMatch(/load-use|stall|cpi/);
    const en = buildCoreRunSnap({
      demoId: "branch_count",
      mode: "single",
      ran: false,
      locale: "en",
    });
    expect(en.blurb).toMatch(/Branches steer PC/i);
  });

  it("dock passes locale into core-run builder", () => {
    expect(dock).toMatch(/buildCoreRunSnap\(\{[\s\S]*?locale:\s*localeId\(\)/);
  });
});
