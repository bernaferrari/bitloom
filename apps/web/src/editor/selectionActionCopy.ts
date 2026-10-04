import type { LocaleId } from "../lib/i18n";

export function selectionPlacementStatus(
  action: "duplicate" | "paste",
  count: number,
  inPlace: boolean,
  locale: LocaleId,
): string {
  if (locale === "pt-BR") {
    const verb = action === "duplicate" ? "Duplicou" : "Colou";
    return `${verb} ${count} ${count === 1 ? "peça" : "peças"}${inPlace ? " no mesmo lugar" : ""}`;
  }
  const verb = action === "duplicate" ? "Duplicated" : "Pasted";
  return `${verb} ${count} ${count === 1 ? "part" : "parts"}${inPlace ? " in place" : ""}`;
}
