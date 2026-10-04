import type { ComponentDef } from "@signal-foundry/components";
import { componentCopy } from "../lib/componentCopy";
import { uiText as t, type LocaleId } from "../lib/i18n";

export const PALETTE_FAMILY_ORDER = [
  "io",
  "gates",
  "arith",
  "hdl",
  "sequential",
  "wiring",
  "memory",
  "plexers",
  "debug",
  "other",
] as const;

export const CORE_BY_FAMILY: Record<string, readonly string[]> = {
  io: [
    "C-INPUT",
    "C-OUTPUT",
    "C-BUS1-INPUT",
    "C-BUS1-OUTPUT",
    "C-BUS4-INPUT",
    "C-BUS4-OUTPUT",
    "C-BUS8-INPUT",
    "C-BUS8-OUTPUT",
    "C-CLOCK",
    "C-SPEAKER",
    "C-PIXEL",
    "C-CONTRACT",
    "C-LED",
    "C-PROBE",
    "C-VIA",
    "C-HEXDIG",
    "C-SEVEN_SEG",
    "C-BITBAR",
    "C-SCOPE",
    "C-ASSERT",
    "C-LABEL",
  ],
  gates: [
    "C-AND",
    "C-OR",
    "C-NOT",
    "C-NAND",
    "C-NOR",
    "C-XOR",
    "C-XNOR",
    "C-BUF",
    "C-MUX2",
    "C-HALFADD",
    "C-ADDER",
    "C-BUS4-NOT",
    "C-BUS4-AND",
    "C-BUS8-NOT",
    "C-BUS8-AND",
  ],
  sequential: [
    "C-REGISTER",
    "C-BUS8-REGISTER",
    "C-BUS8-COUNTER",
    "C-DFF",
    "C-TFF",
    "C-JKFF",
    "C-LATCH",
    "C-SR",
    "C-CLOCK",
  ],
  wiring: [
    "C-VIA",
    "C-INPUT",
    "C-OUTPUT",
    "C-BUS8-SPLIT4",
    "C-BUS8-CONCAT4",
    "C-PROBE",
    "C-LABEL",
    "C-TRI",
    "C-PULL",
  ],
  memory: ["C-ROM4", "C-RAM8", "C-BUS8-RAM16"],
  plexers: ["C-MUX2", "C-BUS8-MUX", "C-DEMUX12", "C-DECODER24"],
  arith: [
    "C-HALFADD",
    "C-ADDER",
    "C-BUS8-ADD",
    "C-BUS8-SUB",
    "C-BUS8-MUL",
    "C-BUS8-DIV",
    "C-BUS8-NEG",
    "C-BUS8-SHL",
    "C-BUS8-SHR",
    "C-BUS8-SAR",
    "C-BUS8-POPCOUNT",
    "C-BUS8-EQ",
    "C-BUS8-LT",
  ],
};

export function paletteFamilyLabels(locale: LocaleId): Record<string, string> {
  return {
    io: t("palette.io", locale),
    debug: t("palette.debug", locale),
    gates: t("palette.gates", locale),
    arith: t("palette.arith", locale),
    hdl: t("palette.hdl", locale),
    sequential: t("palette.sequential", locale),
    wiring: t("palette.wiring", locale),
    memory: t("palette.memory", locale),
    plexers: t("palette.plexers", locale),
    other: t("palette.other", locale),
  };
}

function searchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function searchRank(item: ComponentDef, query: string, locale: LocaleId): number {
  const copy = componentCopy(item.typeId, locale, item);
  const names = [item.name, copy.name, item.typeId, item.typeId.replace(/^C-/, "")].map(searchText);
  if (names.some((name) => name === query)) return 0;
  if (names.some((name) => name.startsWith(query))) return 1;
  if (names.some((name) => name.split(/[^\p{L}\p{N}]+/u).includes(query))) return 2;
  if (names.some((name) => name.includes(query))) return 3;
  const tokens = query.split(/\s+/);
  if (tokens.every((token) => names.some((name) => name.includes(token)))) return 4;
  const details = [...names, item.description ?? "", copy.description, item.family ?? ""]
    .map(searchText)
    .join(" ");
  return tokens.every((token) => details.includes(token)) ? 5 : Infinity;
}

/** Use the same locale/accent-aware matching before grouping and ranking results. */
export function paletteMatchesQuery(item: ComponentDef, query: string, locale: LocaleId): boolean {
  const normalized = searchText(query);
  return !normalized || Number.isFinite(searchRank(item, normalized, locale));
}

export function buildPaletteGroups(input: {
  locale: LocaleId;
  catalog: readonly ComponentDef[];
  filtered: readonly ComponentDef[];
  recentTypeIds: readonly string[];
  query: string;
  browseAll?: boolean;
  recommendedTypeId?: string | null;
}): { id: string; label: string; items: ComponentDef[] }[] {
  const labels = paletteFamilyLabels(input.locale);
  const byId = new Map(input.catalog.map((item) => [item.typeId, item]));
  const map = new Map<string, ComponentDef[]>();
  const seenGlobal = new Set<string>();
  for (const item of input.filtered) {
    if (seenGlobal.has(item.typeId)) continue;
    seenGlobal.add(item.typeId);
    const fam = item.family || "other";
    const list = map.get(fam) ?? [];
    list.push(item);
    map.set(fam, list);
  }
  const groups: { id: string; label: string; items: ComponentDef[] }[] = [];
  const q = searchText(input.query);
  if (q) {
    // Keyboard choice flattens visible groups. A single result group keeps every
    // name/ID match ahead of weaker description matches across all categories.
    const items = [...map.values()]
      .flat()
      .map((item) => ({ item, rank: searchRank(item, q, input.locale) }))
      .filter((entry) => Number.isFinite(entry.rank))
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          componentCopy(a.item.typeId, input.locale, a.item).name.localeCompare(
            componentCopy(b.item.typeId, input.locale, b.item).name,
            input.locale,
          ) ||
          a.item.typeId.localeCompare(b.item.typeId),
      )
      .map((entry) => entry.item);
    return items.length
      ? [{ id: "search", label: t("palette.searchResults", input.locale), items }]
      : [];
  }
  const recommendedIds = new Set<string>();
  if (input.recommendedTypeId) {
    const recommended = byId.get(input.recommendedTypeId);
    if (recommended && input.filtered.some((item) => item.typeId === recommended.typeId)) {
      recommendedIds.add(recommended.typeId);
      groups.push({
        id: "recommended",
        label: t("palette.neededNow", input.locale),
        items: [recommended],
      });
    }
  }
  const recentIds = new Set<string>();
  const recents = input.recentTypeIds
    .filter((id, index, ids) => ids.indexOf(id) === index)
    .map((id) => byId.get(id))
    .filter(
      (item): item is ComponentDef =>
        !!item && seenGlobal.has(item.typeId) && !recommendedIds.has(item.typeId),
    )
    .slice(0, 8);
  if (recents.length) {
    recents.forEach((item) => recentIds.add(item.typeId));
    groups.push({ id: "recents", label: t("palette.recents", input.locale), items: recents });
  }
  // Essentials stay compact; All parts and search expose the complete allowed catalog.
  for (const id of PALETTE_FAMILY_ORDER) {
    let items = map.get(id);
    if (!items?.length) continue;
    if (CORE_BY_FAMILY[id]) {
      const rank = new Map(CORE_BY_FAMILY[id]!.map((typeId, index) => [typeId, index]));
      items = items
        .filter((item) => input.browseAll || rank.has(item.typeId))
        .sort(
          (a, b) =>
            (rank.get(a.typeId) ?? 99) - (rank.get(b.typeId) ?? 99) ||
            componentCopy(a.typeId, input.locale, a).name.localeCompare(
              componentCopy(b.typeId, input.locale, b).name,
              input.locale,
            ),
        );
    } else {
      items = [...items].sort((a, b) => a.name.localeCompare(b.name));
    }
    // Defensive: one tile per typeId (catalog should already be unique).
    const seen = new Set<string>();
    items = items.filter((item) => {
      // Recents is a shortcut, not another copy of the catalog. Keep each
      // browse tile in exactly one visible group.
      if (recentIds.has(item.typeId)) return false;
      if (recommendedIds.has(item.typeId)) return false;
      if (seen.has(item.typeId)) return false;
      seen.add(item.typeId);
      return true;
    });
    if (items.length) groups.push({ id, label: labels[id] ?? id, items });
  }
  for (const [id, items] of map.entries()) {
    if (!(PALETTE_FAMILY_ORDER as readonly string[]).includes(id) && items.length) {
      const available = items.filter(
        (item) => !recentIds.has(item.typeId) && !recommendedIds.has(item.typeId),
      );
      if (available.length)
        groups.push({
          id,
          label: labels[id] ?? t("palette.other", input.locale),
          items: available,
        });
    }
  }
  return groups;
}
