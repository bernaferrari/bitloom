import { LIBRARY, type Category } from "../model/library";
import type { Available } from "./PartPreview";

const POPULAR = ["switch", "led", "and", "or", "not", "xor", "nand", "clock", "probe", "dff", "mux", "add"];
const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const glyphKey = (text: string) => text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/gu, "");

export interface CatalogItem {
  a: Available;
  name: string;
  description: string;
  category: Category;
  categoryName: string;
  score: number;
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
  return available.map((a, order) => {
    const def = LIBRARY[a.kind];
    const name = a.chip?.name ?? text.name(a.kind, def!.name);
    const description = a.chip ? text.chipDescription : text.blurb(a.kind, def!.blurb);
    const category = a.chip ? "chips" : def!.category;
    const categoryName = text.category(category);
    const normalizedName = normalize(name);
    const hay = normalize([name, a.kind, description, categoryName, a.chip?.glyph ?? "", def?.name ?? "", def?.keywords ?? ""].join(" "));
    const matches = tokens.every((token) => hay.includes(token));
    let score = -1;
    if (!query.trim()) {
      const popular = POPULAR.indexOf(a.kind);
      score = a.chip ? 98.5 : popular >= 0 ? 100 - popular : 40;
    } else if (a.chip?.glyph && glyphKey(a.chip.glyph) === queryGlyph) {
      score = 400;
    } else if (needle && matches) {
      score = normalizedName === needle || normalize(a.kind) === needle || normalize(a.chip?.glyph ?? "") === needle ? 400 : normalizedName.startsWith(needle) ? 300 : tokens.every((token) => normalizedName.includes(token)) ? 200 : 100;
    }
    return { a, name, description, category, categoryName, score, order };
  }).filter((item) => item.score >= 0).sort((a, b) => b.score - a.score || a.order - b.order);
}
