import { listPaletteAll } from "@signal-foundry/components";
import type { LocaleId } from "./i18n";
import { componentCopy } from "./componentCopy";
import type { CommandItem } from "./commandPalette";

export function componentCommands(
  locale: LocaleId,
  insert: (typeId: string) => void,
): CommandItem[] {
  const priority = new Map(
    ["C-INPUT", "C-NOT", "C-OUTPUT", "C-CLOCK", "C-DFF"].map((id, index) => [id, index]),
  );
  return [...new Map(listPaletteAll().map((part) => [part.typeId, part])).values()]
    .map((part, index) => ({ part, index }))
    .sort(
      (left, right) =>
        (priority.get(left.part.typeId) ?? 100 + left.index) -
        (priority.get(right.part.typeId) ?? 100 + right.index),
    )
    .map(({ part }) => {
      const copy = componentCopy(part.typeId, locale, part);
      return {
        id: `insert-${part.typeId.toLowerCase()}`,
        label: locale === "pt-BR" ? `Inserir ${copy.name}` : `Insert ${copy.name}`,
        category: "components",
        focusPolicy: "managed",
        keywords: [part.typeId, part.family, part.name, part.description, copy.description],
        run: () => insert(part.typeId),
      };
    });
}
