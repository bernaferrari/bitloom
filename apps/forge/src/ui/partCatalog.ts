import { LIBRARY, type Category } from "../model/library";
import type { Available } from "./PartPreview";
import { LOGISIM_ALIASES, LOGISIM_NAMES, PART_SEARCH_TERMS } from "./partSearchTerms";

const POPULAR = ["switch", "led", "and", "or", "not", "xor", "nand", "clock", "probe", "dff", "mux", "add"];
const normalize = (text: string) => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const glyphKey = (text: string) => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/gu, "");
const compoundKey = (text: string) => normalize(text).replaceAll(" ", "");
const aliasesByKind = Object.fromEntries(Object.entries(LIBRARY).map(([kind, def]) => [kind,
  [...(def.isGate ? [`${def.name} gate`] : []), ...(PART_SEARCH_TERMS[kind] ?? []), ...(LOGISIM_NAMES[kind] ? [LOGISIM_NAMES[kind]] : []), ...(LOGISIM_ALIASES[kind] ?? [])],
]));
const knownFunctions = new Set(Object.values(aliasesByKind).flat().flatMap((alias) => [glyphKey(alias), compoundKey(alias)]).filter(Boolean));

export interface CatalogItem {
  a: Available;
  name: string;
  description: string;
  category: Category;
  categoryName: string;
  score: number;
  /** The Logisim-evolution name, when it differs from ours ("Tunnel" for a Send tag). */
  logisim?: string;
}

interface CatalogText {
  name(kind: string, fallback: string): string;
  blurb(kind: string, fallback: string): string;
  category(category: Category): string;
  chipDescription: string;
}

/** The palette and quick add share names, mnemonic search, and predictable ranking. */
export function searchPartCatalog(available: Available[], query: string, text: CatalogText): CatalogItem[] {
  const needle = normalize(query);
  const tokens = needle.split(/\s+/).filter(Boolean);
  const queryGlyph = glyphKey(query);
  const compound = compoundKey(query);
  const knownFunction = knownFunctions.has(queryGlyph) || (compound.length > 0 && knownFunctions.has(compound));
  // A recognized function should not offer its opposite because "or" occurs inside "nor".
  // Explicit part/chip names and glyphs still qualify; an unavailable function stays unavailable.
  const minimumScore = knownFunction ? 200 : 0;
  return available.map((a, order) => {
    const def = LIBRARY[a.kind];
    const name = a.chip?.name ?? text.name(a.kind, def!.name);
    const description = a.chip ? text.chipDescription : text.blurb(a.kind, def!.blurb);
    const category = a.chip ? "chips" : def!.category;
    const categoryName = text.category(category);
    const normalizedName = normalize(name);
    const identifiers = [name, a.kind, a.chip?.glyph ?? "", def?.name ?? ""];
    const aliases = a.chip ? [] : aliasesByKind[a.kind] ?? [];
    const aliasText = normalize(aliases.join(" "));
    const hay = normalize([...identifiers, description, categoryName, category, def?.keywords ?? "", aliasText].join(" "));
    const matches = tokens.every((token) => hay.includes(token));
    const exactAlias = aliases.some((alias) => glyphKey(alias) === queryGlyph || (compound && compoundKey(alias) === compound));
    let score = -1;
    if (!query.trim()) {
      const popular = POPULAR.indexOf(a.kind);
      score = a.chip ? 98.5 : popular >= 0 ? 100 - popular : 40;
    } else if (a.chip?.glyph && glyphKey(a.chip.glyph) === queryGlyph) {
      score = 400;
    } else if (needle && identifiers.some((identifier) => normalize(identifier) === needle || compoundKey(identifier) === compound)) {
      score = 400;
    } else if (exactAlias) {
      score = 350;
    } else if (needle && matches) {
      score = normalizedName.startsWith(needle) ? 300 : tokens.every((token) => normalizedName.includes(token)) ? 200 : tokens.every((token) => aliasText.includes(token)) ? 180 : 100;
    } else if (compound.length >= 4 && identifiers.some((identifier) => compoundKey(identifier).includes(compound))) {
      score = 250;
    }
    const logisim = a.chip ? undefined : LOGISIM_NAMES[a.kind];
    const differs = logisim && !normalize(logisim).startsWith(normalize(def!.name)) ? logisim : undefined;
    return { a, name, description, category, categoryName, score, order, logisim: differs };
  }).filter((item) => item.score >= minimumScore).sort((a, b) => b.score - a.score || a.order - b.order);
}
