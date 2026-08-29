import { describe, expect, it } from "vitest";
import type { ComponentDef } from "@signal-foundry/components";
import { t } from "../lib/i18n";
import { buildPaletteGroups } from "./studioPaletteGroups";

function def(typeId: string, family: string, name = typeId): ComponentDef {
  return { typeId, name, family, width: 40, height: 28, pins: [], description: name };
}

describe("studio palette groups", () => {
  it("shows recents and core tiles when browsing", () => {
    const groups = buildPaletteGroups({
      locale: "en",
      catalog: [
        def("C-AND", "gates", "AND"),
        def("C-OR", "gates", "OR"),
        def("C-TTL7400", "gates", "TTL"),
      ],
      filtered: [
        def("C-AND", "gates", "AND"),
        def("C-OR", "gates", "OR"),
        def("C-TTL7400", "gates", "TTL"),
      ],
      recentTypeIds: ["C-AND"],
      query: "",
    });
    expect(groups[0]).toMatchObject({ id: "recents", label: t("palette.recents", "en") });
    const gates = groups.find((group) => group.id === "gates");
    expect(gates?.items.map((item) => item.typeId)).toEqual(["C-AND", "C-OR"]);
  });

  it("unlocks the long tail when searching", () => {
    const groups = buildPaletteGroups({
      locale: "en",
      catalog: [def("C-AND", "gates", "AND"), def("C-TTL7400", "gates", "TTL")],
      filtered: [def("C-AND", "gates", "AND"), def("C-TTL7400", "gates", "TTL")],
      recentTypeIds: [],
      query: "ttl",
    });
    expect(groups.find((group) => group.id === "recents")).toBeUndefined();
    expect(groups.find((group) => group.id === "gates")?.items.map((item) => item.typeId)).toEqual([
      "C-AND",
      "C-TTL7400",
    ]);
  });
});
