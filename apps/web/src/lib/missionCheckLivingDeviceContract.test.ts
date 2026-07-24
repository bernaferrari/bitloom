import { describe, expect, it } from "vitest";
import { missionCheckMessageCopy } from "./missionCheckCopy";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

describe("mission structure checks name Living Device", () => {
  it("first-light / AND / half-add / register tips point at Living Device fabric", () => {
    const missions = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "missions.ts"),
      "utf8",
    );
    const and = [...missions.matchAll(/"(Place AND from Gates[^"]+)"/g)].map((m) => m[1])[0];
    const half = [...missions.matchAll(/"(Half-adder needs[^"]+)"/g)].map((m) => m[1])[0];
    const reg = [...missions.matchAll(/"(Place a REGISTER and wire D\/CLK[^"]+)"/g)].map((m) => m[1])[0];
    const not = [...missions.matchAll(/"(Place a NOT between A and LED Y[^"]+)"/g)].map((m) => m[1])[0];

    expect(and).toMatch(/Living Device/i);
    expect(half).toMatch(/Living Device/i);
    expect(reg).toMatch(/Living Device/i);
    expect(not).toMatch(/Living Device/i);

    for (const msg of [and, half, reg, not]) {
      const pt = missionCheckMessageCopy(msg!, "pt-BR");
      expect(pt, msg).toMatch(/Dispositivo Vivo/i);
      expect(pt, msg).not.toMatch(/^Place /);
      expect(pt, msg).not.toMatch(/^Half-adder needs/);
    }

    // EN path keeps Living Device
    expect(missionCheckMessageCopy(and!, "en")).toMatch(/Living Device/i);
  });
});
