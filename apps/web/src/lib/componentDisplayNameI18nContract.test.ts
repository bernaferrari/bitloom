import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { ComponentId } from "@signal-foundry/core";
import { componentDisplayName } from "../editor/labels";

const here = dirname(fileURLToPath(import.meta.url));
const labels = readFileSync(join(here, "../editor/labels.ts"), "utf8");

describe("componentDisplayName i18n", () => {
  it("uses componentCopy for unlabeled parts and keeps user labels", () => {
    expect(labels).toMatch(/componentCopy/);
    expect(componentDisplayName({ id: "1" as ComponentId, typeId: "C-INPUT", label: "" }, "en")).toMatch(/Input|INPUT/i);
    expect(componentDisplayName({ id: "1" as ComponentId, typeId: "C-INPUT", label: "" }, "pt-BR")).toMatch(/Entrada/i);
    expect(componentDisplayName({ id: "1" as ComponentId, typeId: "C-XNOR", label: "" }, "pt-BR")).toMatch(/XNOR/i);
    expect(componentDisplayName({ id: "1" as ComponentId, typeId: "C-AND", label: "MyAnd" }, "pt-BR")).toBe("MyAnd");
    // never leak cs_ ids when label is internal
    expect(componentDisplayName({ id: "1" as ComponentId, typeId: "C-OR", label: "cs_abc" }, "en")).toMatch(/^OR$/i);
  });
});
