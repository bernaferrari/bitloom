import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { P0_CATALOG } from "@signal-foundry/components";
import { componentCopy } from "./componentCopy";

const here = dirname(fileURLToPath(import.meta.url));
const cat = readFileSync(join(here, "../../../../packages/components/src/catalog.ts"), "utf8");
const app = readFileSync(join(here, "../editor/CircuitStudioApp.tsx"), "utf8");

describe("XNOR palette discoverability", () => {
  it("catalog + locale copy match equality search terms; studio searches copy", () => {
    const def = P0_CATALOG.find((c) => c.typeId === "C-XNOR");
    expect(def).toBeTruthy();
    expect(def!.description.toLowerCase()).toMatch(/equal|eq|xnor/);
    expect(cat).toMatch(/C-XNOR/);
    const pt = componentCopy("C-XNOR", "pt-BR", def!);
    expect((pt.description + pt.name).toLowerCase()).toMatch(/igual|xnor|eq/);
    expect(app).toMatch(/componentCopy\(item\.typeId/);
    expect(app).toMatch(/hay\.includes\(q\)/);
  });
});
