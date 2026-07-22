import { describe, expect, it } from "vitest";
import { buildMetaSnap } from "./metaCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("meta coach i18n", () => {
  it("pt-BR phases teach two-flop sync hygiene", () => {
    const idle = buildMetaSnap({
      phase: "idle",
      asyncIn: false,
      ff1: "0",
      ff2: "0",
      beats: 0,
      metaEvents: 0,
      locale: "pt-BR",
    });
    expect(idle.title).toMatch(/dois FF|Two-flop/i);
    expect(idle.blurb.toLowerCase()).toMatch(/async|metaest|ff/);
    expect(idle.whyTwo.toLowerCase()).toMatch(/dois|settle|lógica|logica/);
    const meta = buildMetaSnap({
      phase: "sample_meta",
      asyncIn: true,
      ff1: "M",
      ff2: "0",
      beats: 1,
      metaEvents: 1,
      locale: "pt-BR",
    });
    expect(meta.blurb).toMatch(/FF1|M|combo/);
    const synced = buildMetaSnap({
      phase: "synced",
      asyncIn: true,
      ff1: "1",
      ff2: "1",
      beats: 3,
      metaEvents: 1,
      locale: "pt-BR",
    });
    expect(synced.blurb.toLowerCase()).toMatch(/ff2|mtbf|estável|estavel|domínio|dominio/);
    const en = buildMetaSnap({
      phase: "idle",
      asyncIn: false,
      ff1: "0",
      ff2: "0",
      beats: 0,
      metaEvents: 0,
      locale: "en",
    });
    expect(en.blurb).toMatch(/metastable/i);
  });

  it("dock passes locale into meta builder", () => {
    expect(dock).toMatch(/buildMetaSnap\(\{[^}]*locale:\s*localeId\(\)/s);
  });
});
