import { describe, expect, it } from "vitest";
import { listPaletteAll, type ComponentDef } from "@signal-foundry/components";
import { uiText as t } from "../lib/i18n";
import { buildPaletteGroups, paletteMatchesQuery } from "./studioPaletteGroups";

function def(typeId: string, family: string, name = typeId): ComponentDef {
  return { typeId, name, family, width: 40, height: 28, pins: [], description: name };
}

describe("studio palette groups", () => {
  it("makes every allowed catalog part discoverable in All parts without duplicating recents", () => {
    const catalog = listPaletteAll();
    const groups = buildPaletteGroups({
      locale: "en",
      catalog,
      filtered: catalog,
      query: "",
      recentTypeIds: ["C-NOT"],
      browseAll: true,
    });
    const ids = groups.flatMap((group) => group.items.map((item) => item.typeId));
    expect(new Set(ids)).toEqual(new Set(catalog.map((item) => item.typeId)));
    expect(ids).toHaveLength(new Set(ids).size);
    expect(ids).toContain("C-SHIFTREG4");
    expect(ids).toContain("C-BUS8-OR");
  });

  it("does not let recent parts bypass the filtered catalog", () => {
    const allowed = def("C-NOT", "gates", "NOT");
    const hidden = def("C-REGISTER", "sequential", "Register");
    const groups = buildPaletteGroups({
      locale: "en",
      catalog: [allowed, hidden],
      filtered: [allowed],
      query: "",
      recentTypeIds: [hidden.typeId, allowed.typeId],
      browseAll: true,
    });
    expect(groups.flatMap((group) => group.items.map((item) => item.typeId))).toEqual([
      allowed.typeId,
    ]);
  });

  it.each(["flip flop", "flop flip", "Flip-Flop", "register shift", "shift / register"])(
    "finds parts regardless of word order and separators: %s",
    (query) => {
      const catalog = listPaletteAll();
      const expected = query.toLowerCase().includes("flop") ? "C-DFF" : "C-SHIFTREG4";
      expect(
        catalog.filter((item) => paletteMatchesQuery(item, query, "en")).map((item) => item.typeId),
      ).toContain(expected);
    },
  );

  it.each(["NOT", "not", " C-NOT "])(
    "places the exact NOT gate first in the flattened keyboard results for %s",
    (query) => {
      const catalog = listPaletteAll();
      const filtered = catalog.filter((item) => paletteMatchesQuery(item, query, "en"));
      const groups = buildPaletteGroups({
        locale: "en",
        catalog,
        filtered,
        query,
        recentTypeIds: ["C-LABEL"],
      });
      expect(groups.flatMap((group) => group.items)[0]?.typeId).toBe("C-NOT");
    },
  );

  it("ranks a named result ahead of description matches in earlier browse categories", () => {
    const annotation = { ...def("C-LABEL", "debug", "Label plate"), description: "NOT annotation" };
    const unrelated = { ...def("C-INPUT", "io", "Input"), description: "Invert with NOT" };
    const not = def("C-NOT", "gates", "NOT");
    const catalog = [annotation, unrelated, not, not];
    const groups = buildPaletteGroups({
      locale: "en",
      catalog,
      filtered: catalog,
      query: "not",
      recentTypeIds: [],
    });
    expect(groups).toHaveLength(1);
    expect(groups[0]?.id).toBe("search");
    expect(groups.flatMap((group) => group.items).map((item) => item.typeId)).toEqual([
      "C-NOT",
      "C-INPUT",
      "C-LABEL",
    ]);
  });

  it.each([
    ["saída", "C-OUTPUT"],
    ["SAIDA", "C-OUTPUT"],
    ["sai\u0301da", "C-OUTPUT"],
    ["código", "C-CODE"],
    ["codigo", "C-CODE"],
    ["rotulo", "C-LABEL"],
    ["Output", "C-OUTPUT"],
  ])("matches localized and unaccented names before description results: %s", (query, expected) => {
    const catalog = listPaletteAll();
    const filtered = catalog.filter((item) => paletteMatchesQuery(item, query!, "pt-BR"));
    const groups = buildPaletteGroups({
      locale: "pt-BR",
      catalog,
      filtered,
      query: query!,
      recentTypeIds: [],
    });
    expect(groups.flatMap((group) => group.items)[0]?.typeId).toBe(expected);
  });

  it("keeps descriptive searches useful and gives basic gates an early browse category", () => {
    const catalog = listPaletteAll();
    const described = catalog.filter((item) => paletteMatchesQuery(item, "inversor", "pt-BR"));
    const search = buildPaletteGroups({
      locale: "pt-BR",
      catalog,
      filtered: described,
      query: "inversor",
      recentTypeIds: [],
    });
    expect(search.flatMap((group) => group.items).some((item) => item.typeId === "C-NOT")).toBe(
      true,
    );
    const basics = [def("C-LABEL", "debug"), def("C-NOT", "gates"), def("C-INPUT", "io")];
    const browse = buildPaletteGroups({
      locale: "en",
      catalog: basics,
      filtered: basics,
      query: "",
      recentTypeIds: [],
    });
    expect(browse.map((group) => group.id)).toEqual(["io", "gates", "debug"]);
  });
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
      recentTypeIds: ["C-AND", "C-AND", "missing"],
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
    expect(groups.flatMap((group) => group.items).map((item) => item.typeId)).toEqual([
      "C-TTL7400",
    ]);
  });

  it("dedupes recent and recommended parts in extra browse families", () => {
    const recent = def("C-EXTRA-RECENT", "custom", "Recent tool");
    const recommended = def("C-EXTRA-NEEDED", "custom", "Needed tool");
    const catalog = [recent, recommended];
    const groups = buildPaletteGroups({
      locale: "en",
      catalog,
      filtered: catalog,
      query: "",
      recentTypeIds: [recent.typeId, recent.typeId, recommended.typeId],
      recommendedTypeId: recommended.typeId,
    });
    expect(groups.map((group) => group.id)).toEqual(["recommended", "recents"]);
    expect(groups.flatMap((group) => group.items).map((item) => item.typeId)).toEqual([
      recommended.typeId,
      recent.typeId,
    ]);
  });
});
