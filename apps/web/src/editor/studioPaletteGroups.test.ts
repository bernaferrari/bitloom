import { describe, expect, it } from "vitest";
import type { ComponentDef } from "@signal-foundry/components";
import { uiText as t } from "../lib/i18n";
import { buildPaletteGroups } from "./studioPaletteGroups";

function def(typeId: string, family: string, name = typeId): ComponentDef {
  return { typeId, name, family, width: 40, height: 28, pins: [], description: name };
}

describe("studio palette groups", () => {
  it("puts the mission-recommended part in a single Needed now group", () => {
    const groups = buildPaletteGroups({
      locale: "en",
      catalog: [def("C-INPUT", "io", "Input"), def("C-NOT", "gates", "NOT")],
      filtered: [def("C-INPUT", "io", "Input"), def("C-NOT", "gates", "NOT")],
      recentTypeIds: ["C-NOT"],
      query: "",
      recommendedTypeId: "C-NOT",
    });

    expect(groups[0]).toMatchObject({
      id: "recommended",
      label: t("palette.neededNow", "en"),
      items: [{ typeId: "C-NOT" }],
    });
    expect(
      groups.flatMap((group) => group.items).filter((item) => item.typeId === "C-NOT"),
    ).toHaveLength(1);
    expect(groups.find((group) => group.id === "recents")).toBeUndefined();
  });

  it("shows recents once and removes them from browse catalog groups", () => {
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
    expect(gates?.items.map((item) => item.typeId)).toEqual(["C-OR"]);
    expect(
      groups.flatMap((group) => group.items).filter((item) => item.typeId === "C-AND"),
    ).toHaveLength(1);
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
