import { describe, expect, it } from "vitest";
import { P0_CATALOG } from "@signal-foundry/components";
import { componentCopy } from "./componentCopy";

describe("XNOR palette discoverability", () => {
  it("catalog + locale copy match equality search terms", () => {
    const def = P0_CATALOG.find((c) => c.typeId === "C-XNOR");
    expect(def).toBeTruthy();
    expect(def!.description.toLowerCase()).toMatch(/equal|eq|xnor/);
    const pt = componentCopy("C-XNOR", "pt-BR", def!);
    expect((pt.description + pt.name).toLowerCase()).toMatch(/igual|xnor|eq/);
  });
});
