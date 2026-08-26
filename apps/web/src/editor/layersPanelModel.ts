import type { LocaleId } from "../lib/i18n";

export function layersHeading(locale: LocaleId): string {
  return locale === "pt-BR" ? "Camadas" : "Layers";
}

export function layersGhostLabel(locale: LocaleId, ghost: boolean): string {
  if (locale === "pt-BR") return ghost ? "Atenuar outras" : "Somente ativa";
  return ghost ? "Ghost others" : "Solo active";
}

export function layersAddLabel(locale: LocaleId): string {
  return locale === "pt-BR" ? "+ Piso" : "+ Floor";
}

export function layersActiveLabel(locale: LocaleId): string {
  return locale === "pt-BR" ? "Ativa" : "Active";
}

export function layersModulesSummary(locale: LocaleId): string {
  return locale === "pt-BR" ? "Módulos e conquistas" : "Modules and achievements";
}

export function layerDisplayName(
  raw: string,
  floorLabel: string,
): string {
  const match = raw.match(/^(?:Floor|Layer)\s*(\d+)$/i);
  if (match) return floorLabel.replace("{n}", match[1]!);
  if (raw === "Layer" || raw === "Floor") return floorLabel.replace("{n}", "0");
  return raw;
}

export function layerDefaultId(layerId: string | undefined): string {
  return layerId ?? "L0";
}

export function layerColor(visible: boolean | undefined, color: string | undefined): string {
  return visible === false ? "transparent" : (color ?? "#38bdf8");
}

export function layerMetaLine(id: string, z: number | undefined, count: number): string {
  return `${id} · z=${z ?? 0} · ${count} parts`;
}

export function layersReversed<T>(layers: readonly T[]): T[] {
  return [...layers].reverse();
}
