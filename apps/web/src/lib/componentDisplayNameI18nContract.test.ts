import { describe, expect, it } from "vitest";
import type { ComponentId } from "@signal-foundry/core";
import { componentDisplayName } from "../editor/labels";

describe("componentDisplayName i18n", () => {
  it("uses componentCopy for unlabeled parts and keeps user labels", () => {
    expect(
      componentDisplayName({ id: "1" as ComponentId, typeId: "C-INPUT", label: "" }, "en"),
    ).toMatch(/Input|INPUT/i);
    expect(
      componentDisplayName({ id: "1" as ComponentId, typeId: "C-INPUT", label: "" }, "pt-BR"),
    ).toMatch(/Entrada/i);
    expect(
      componentDisplayName({ id: "1" as ComponentId, typeId: "C-XNOR", label: "" }, "pt-BR"),
    ).toMatch(/XNOR/i);
    expect(
      componentDisplayName({ id: "1" as ComponentId, typeId: "C-AND", label: "MyAnd" }, "pt-BR"),
    ).toBe("MyAnd");
    expect(
      componentDisplayName({ id: "1" as ComponentId, typeId: "C-OR", label: "cs_abc" }, "en"),
    ).toMatch(/^OR$/i);
  });
});
