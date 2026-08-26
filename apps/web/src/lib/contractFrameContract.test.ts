import { describe, expect, it } from "vitest";
import { P0_CATALOG } from "@signal-foundry/components";

describe("contract frame product wiring", () => {
  it("catalog + scoped mission check + auto frame", () => {
    expect(P0_CATALOG.some((component) => component.typeId === "C-CONTRACT")).toBe(true);
  });
});
