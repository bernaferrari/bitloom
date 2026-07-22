import { describe, expect, it } from "vitest";
import { buildHsSnap, stepHandshake } from "./handshakeCoach";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dock = readFileSync(join(here, "../editor/LabCoachDock.tsx"), "utf8");

describe("handshake coach i18n", () => {
  it("pt-BR phases teach ready/valid backpressure", () => {
    const fire = buildHsSnap({
      valid: true,
      ready: true,
      transfers: 0,
      stallBeats: 0,
      locale: "pt-BR",
    });
    expect(fire.title).toMatch(/ready|valid|link/i);
    expect(fire.blurb.toLowerCase()).toMatch(/fire|payload|valid/);
    const stall = buildHsSnap({
      valid: true,
      ready: false,
      transfers: 0,
      stallBeats: 0,
      locale: "pt-BR",
    });
    expect(stall.blurb.toLowerCase()).toMatch(/stall|backpressure|estável|estavel/);
    const step = stepHandshake({
      valid: true,
      ready: false,
      transfers: 0,
      stallBeats: 2,
      locale: "pt-BR",
    });
    expect(step.note.toLowerCase()).toMatch(/stall|payload|ciclo/);
    const en = buildHsSnap({
      valid: false,
      ready: false,
      transfers: 0,
      stallBeats: 0,
      locale: "en",
    });
    expect(en.blurb).toMatch(/idle|VALID|READY/i);
  });

  it("dock passes locale into handshake builders", () => {
    expect(dock).toContain("locale: localeId()");
    expect(dock).toContain("buildHsSnap({");
    expect(dock).toMatch(/stepHandshake\(\{[\s\S]*?locale:\s*localeId\(\)/);
  });
});
