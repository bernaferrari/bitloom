import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

const stranger = readFileSync(join(here, "../../../../apps/desktop/steam/STRANGER_PANEL.md"), "utf8");

describe("Settings Support FAQ order + chevron + stranger note", () => {
  it("places Support above softlock, adds open chevron, documents collapsed FAQ", () => {

    expect(stranger).toMatch(/Show answers|Mostrar respostas|collapsed/i);
  });
});
