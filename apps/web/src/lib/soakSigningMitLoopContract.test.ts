import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../../../..");

describe("soak + signing partner docs MIT honesty", () => {
  it("soak protocol checks Support FAQ + Predict first + track verbs; signing refuses invented secrets/90%+", () => {
    const soak = readFileSync(join(root, "apps/desktop/steam/SOAK_PROTOCOL.md"), "utf8");
    const sign = readFileSync(join(root, "apps/desktop/steam/SIGNING.md"), "utf8");
    const setup = readFileSync(join(root, "apps/desktop/steam/SETUP_APPID.md"), "utf8");
    expect(soak).toMatch(/Support FAQ/i);
    expect(soak).toMatch(/Predict first/i);
    expect(soak).toMatch(/Test structure/i);
    expect(soak).toMatch(/BUILD \/ RUN \/ EXPLAIN|MONTAR \/ RODAR \/ EXPLICAR/);
    expect(soak).toMatch(/Restore seed|Softlock/i);
    expect(soak).toMatch(/readyForNinetyPlusClaim.: false|never auto/i);
    expect(sign).toMatch(/Do \*\*not\*\* commit secrets|not commit secrets/i);
    expect(sign).toMatch(/not\*\* replace stranger|does \*\*not\*\* replace stranger|does not replace stranger/i);
    expect(sign).toMatch(/steam:ship-check|gate1/);
    expect(setup).toMatch(/Do not invent|do not invent/i);
    expect(setup).toMatch(/set-steam-appid|steam:appid/);
    expect(setup).toMatch(/SOAK_PROTOCOL|stranger/i);
  });
});
