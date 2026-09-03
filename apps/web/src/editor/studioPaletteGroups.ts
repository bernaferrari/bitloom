import type { ComponentDef } from "@signal-foundry/components";
import { uiText as t, type LocaleId } from "../lib/i18n";

export const PALETTE_FAMILY_ORDER = [
  "io",
  "debug",
  "gates",
  "arith",
  "hdl",
  "sequential",
  "wiring",
  "memory",
  "plexers",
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
  arith: ["C-HALFADD", "C-ADDER", "C-BUS8-ADD", "C-BUS8-SUB", "C-BUS8-EQ", "C-BUS8-LT"],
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

export function buildPaletteGroups(input: {
  locale: LocaleId;
  catalog: readonly ComponentDef[];
  filtered: readonly ComponentDef[];
  recentTypeIds: readonly string[];
  query: string;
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
  const q = input.query.trim().toLowerCase();
  const recommendedIds = new Set<string>();
  if (!q && input.recommendedTypeId) {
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
  if (!q) {
    const recents = input.recentTypeIds
      .map((id) => byId.get(id))
      .filter((item): item is ComponentDef => !!item && !recommendedIds.has(item.typeId))
      .slice(0, 8);
    if (recents.length) {
      recents.forEach((item) => recentIds.add(item.typeId));
      groups.push({ id: "recents", label: t("palette.recents", input.locale), items: recents });
    }
  }
  // Default browse = short core lists (FigJam "Basic"). Search unlocks the long tail.
  const browsing = !q;
  for (const id of PALETTE_FAMILY_ORDER) {
    let items = map.get(id);
    if (!items?.length) continue;
    if (browsing && CORE_BY_FAMILY[id]) {
      const rank = new Map(CORE_BY_FAMILY[id]!.map((typeId, index) => [typeId, index]));
      items = items
        .filter((item) => rank.has(item.typeId))
        .sort((a, b) => (rank.get(a.typeId) ?? 99) - (rank.get(b.typeId) ?? 99));
    } else {
      items = [...items].sort((a, b) => a.name.localeCompare(b.name));
    }
    // Defensive: one tile per typeId (catalog should already be unique).
    const seen = new Set<string>();
    items = items.filter((item) => {
      // Recents is a shortcut, not another copy of the catalog. Keep each
      // browse tile in exactly one visible group.
      if (browsing && recentIds.has(item.typeId)) return false;
      if (browsing && recommendedIds.has(item.typeId)) return false;
      if (seen.has(item.typeId)) return false;
      seen.add(item.typeId);
      return true;
    });
    if (items.length) groups.push({ id, label: labels[id] ?? id, items });
  }
  for (const [id, items] of map.entries()) {
    if (!(PALETTE_FAMILY_ORDER as readonly string[]).includes(id) && items.length) {
      groups.push({ id, label: labels[id] ?? t("palette.other", input.locale), items });
    }
  }
  if (q) {
    const exactGroupIndex = groups.findIndex((group) =>
      group.items.some((item) => item.typeId.toLowerCase() === q),
    );
    if (exactGroupIndex > 0) {
      const [exactGroup] = groups.splice(exactGroupIndex, 1);
      if (exactGroup) groups.unshift(exactGroup);
    }
  }
  return groups;
}
