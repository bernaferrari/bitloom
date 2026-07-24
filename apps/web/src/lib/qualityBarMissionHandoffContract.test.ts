import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../../..");

describe("quality bar path handoff uses Mission rail language", () => {
  it("STEAM_MIT_QUALITY_BAR path handoff is Mission rail not bare Quest", () => {
    const bar = readFileSync(join(root, "apps/web/docs/STEAM_MIT_QUALITY_BAR.md"), "utf8");
    expect(bar).toMatch(/Mission rail `data-path-handoff`|Mission rail.*path-handoff/i);
    expect(bar).not.toMatch(/^- Quest `data-path-handoff`/m);
    expect(bar).toMatch(/readyForNinetyPlusClaim/);
    expect(bar).toMatch(/Living Device|Make Chip/);
    expect(bar).toMatch(/Mission rail `data-stage-spine`|Mission rail.*stage-spine/i);
    expect(bar).not.toMatch(/stick in Quest/);
    expect(bar).not.toMatch(/waveform in Quest/);
    expect(bar).not.toMatch(/coach strips in Quest spine/);
  });
});
