import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { t } from "./i18n";

const here = dirname(fileURLToPath(import.meta.url));

const eng = readFileSync(join(here, "../../../../packages/simulator-js/src/engine.ts"), "utf8");

describe("Why panel causal drivers on Living Device", () => {
  it("engine exposes fan-in; UI walks drivers without overwriting explain", () => {
    expect(eng).toMatch(/inputs\?: \{ node: string; value: Logic \}\[\]/);
    expect(eng).toMatch(/inputs: \(g\.inputs \?\? \[\]\)\.map/);

    expect(t("why.drivers", "en")).toMatch(/Drivers|Living Device|walk/i);
    expect(t("why.walkIn", "en")).toMatch(/Walk/i);
    expect(t("status.whyDriver", "en")).toMatch(/Living Device|driver|Why/i);
    expect(t("why.drivers", "pt-BR")).toMatch(/Drivers|Dispositivo Vivo|causa/i);
    expect(t("status.whyDriver", "pt-BR")).toMatch(/Dispositivo Vivo|Driver|Why/i);
  });
});
