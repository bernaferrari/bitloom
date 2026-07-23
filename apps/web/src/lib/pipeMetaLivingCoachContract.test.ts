import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildPipeSnapshot } from "./pipeCoach";
import { buildMetaSnap } from "./metaCoach";

const here = dirname(fileURLToPath(import.meta.url));
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("pipeline + meta coaches keep Living Device factory honesty", () => {
  it("pipe/meta blurbs name Living Device; edge tick samples live D", () => {
    const pipe = buildPipeSnapshot("load_use", true, "en");
    expect(pipe.blurb).toMatch(/Living Device/i);
    expect(pipe.fix).toMatch(/Living Device/i);
    expect(pipe.cpiBlurb).toMatch(/Living Device/i);
    const pipePt = buildPipeSnapshot("branch", false, "pt-BR");
    expect(pipePt.blurb).toMatch(/Dispositivo Vivo/i);
    expect(pipePt.fix).toMatch(/Dispositivo Vivo/i);

    const meta = buildMetaSnap({
      phase: "synced",
      asyncIn: true,
      ff1: "1",
      ff2: "1",
      beats: 2,
      metaEvents: 0,
      locale: "en",
    });
    expect(meta.blurb).toMatch(/Living Device/i);
    expect(meta.whyTwo).toMatch(/Living Device/i);
    expect(meta.title).toMatch(/Living Device/i);
    const metaPt = buildMetaSnap({
      phase: "sample_meta",
      asyncIn: true,
      ff1: "M",
      ff2: "0",
      beats: 1,
      metaEvents: 1,
      locale: "pt-BR",
    });
    expect(metaPt.blurb).toMatch(/Dispositivo Vivo/i);
    expect(metaPt.whyTwo).toMatch(/Dispositivo Vivo/i);

    expect(app).toMatch(/sampleSeqLabeledValues\(/);
    expect(app).toMatch(/data-edge-wave-data-tick[\s\S]{0,400}sampleSeqLabeledValues\(/);
    expect(app).not.toMatch(/values: \{ CLK: "0", D: "0" \}/);
  });
});
