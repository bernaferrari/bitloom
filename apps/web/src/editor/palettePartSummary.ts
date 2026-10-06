import type { ComponentDef } from "@signal-foundry/components";
import type { LocaleId } from "../lib/i18n";

/** Describe electrical ports from the actual catalog, including mixed bus widths. */
export function palettePartSummary(item: ComponentDef, locale: LocaleId): string {
  const pt = locale === "pt-BR";
  if (item.typeId === "C-SUBCIRCUIT")
    return pt ? "As portas seguem o circuito escolhido." : "Ports follow the chosen circuit.";
  if (!item.pins.length) return pt ? "Sem portas elétricas." : "No electrical ports.";
  const width = (pin: ComponentDef["pins"][number]) => pin.bitWidth ?? 1;
  const widths = new Set(item.pins.map(width));
  const groups: string[] = [];
  const names = pt
    ? {
        in: ["entrada", "entradas"],
        out: ["saída", "saídas"],
        inout: ["porta bidirecional", "portas bidirecionais"],
      }
    : {
        in: ["input", "inputs"],
        out: ["output", "outputs"],
        inout: ["bidirectional port", "bidirectional ports"],
      };
  for (const direction of ["in", "out", "inout"] as const) {
    const pins = item.pins.filter((pin) => pin.direction === direction);
    const counts = new Map<number, number>();
    for (const pin of pins) counts.set(width(pin), (counts.get(width(pin)) ?? 0) + 1);
    const label = (n: number) => names[direction][n === 1 ? 0 : 1];
    if (widths.size === 1 && pins.length) groups.push(`${pins.length} ${label(pins.length)}`);
    else
      for (const [bits, count] of [...counts].sort((a, b) => a[0] - b[0]))
        groups.push(
          pt
            ? `${count} ${label(count)} de ${bits} ${bits === 1 ? "bit" : "bits"}`
            : `${count} ${bits}-bit ${label(count)}`,
        );
  }
  if (widths.size === 1) {
    const bits = [...widths][0]!;
    groups.push(pt ? `${bits} ${bits === 1 ? "bit" : "bits"}` : `${bits}-bit`);
  }
  const summary = groups.join(" · ");
  return item.typeId === "C-CODE"
    ? `${pt ? "Portas iniciais" : "Default ports"}: ${summary}`
    : summary;
}
