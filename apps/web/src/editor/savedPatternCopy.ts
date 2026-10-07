import type { LocaleId } from "../lib/i18n";

const copy = {
  en: {
    mode: "Saved",
    title: "Saved patterns",
    search: "Search saved patterns",
    placeholder: "Find a pattern…",
    help: "Choose a pattern, then click the canvas to place a copy. Esc cancels.",
    empty: "Keep your best circuits close",
    emptyHelp:
      "Select parts, then choose More → Save blueprint. Your patterns stay here after reload.",
    part: "part",
    parts: "parts",
    wire: "wire",
    wires: "wires",
    place: "Place {name}",
    rename: "Rename {name}",
    name: "Pattern name",
    save: "Save name",
    cancel: "Cancel",
    noMatches: "No matching patterns",
    noMatchesHelp: "Try another name or clear your search.",
    clear: "Clear search",
    results: "{n} patterns",
    result: "{n} pattern",
    unavailable: "Saved patterns could not be read. Allow storage for this site, then retry.",
    invalid:
      "This saved library could not be read. Restore a backup from Settings. Your stored data has been kept.",
    skipped:
      "{n} damaged patterns could not be read. Re-save them from their original circuits. Other patterns are ready to use.",
    skippedOne:
      "One damaged pattern could not be read. Re-save it from its original circuit. Other patterns are ready to use.",
    retry: "Retry",
    renameFailed:
      "The name could not be saved. Free some space or allow storage for this site, then try again.",
    renamed: "Renamed pattern to {name}.",
    readOnly: "Open an editable circuit to place a pattern.",
  },
  "pt-BR": {
    mode: "Salvos",
    title: "Padrões salvos",
    search: "Buscar padrões salvos",
    placeholder: "Encontre um padrão…",
    help: "Escolha um padrão e clique na área de edição para posicionar uma cópia. Esc cancela.",
    empty: "Tenha seus melhores circuitos à mão",
    emptyHelp:
      "Selecione peças e escolha Mais → Salvar blueprint. Seus padrões continuam aqui após recarregar.",
    part: "peça",
    parts: "peças",
    wire: "fio",
    wires: "fios",
    place: "Posicionar {name}",
    rename: "Renomear {name}",
    name: "Nome do padrão",
    save: "Salvar nome",
    cancel: "Cancelar",
    noMatches: "Nenhum padrão encontrado",
    noMatchesHelp: "Tente outro nome ou limpe a busca.",
    clear: "Limpar busca",
    results: "{n} padrões",
    result: "{n} padrão",
    unavailable:
      "Não foi possível ler os padrões salvos. Permita o armazenamento deste site e tente novamente.",
    invalid:
      "Não foi possível ler esta biblioteca. Restaure um backup nas Configurações. Os dados armazenados foram preservados.",
    skipped:
      "Não foi possível ler {n} padrões danificados. Salve-os novamente a partir dos circuitos originais. Os outros estão prontos para usar.",
    skippedOne:
      "Não foi possível ler um padrão danificado. Salve-o novamente a partir do circuito original. Os outros estão prontos para usar.",
    retry: "Tentar novamente",
    renameFailed:
      "Não foi possível salvar o nome. Libere espaço ou permita o armazenamento deste site e tente novamente.",
    renamed: "Padrão renomeado para {name}.",
    readOnly: "Abra um circuito editável para posicionar um padrão.",
  },
} as const;

export function savedPatternCopy(locale: LocaleId) {
  return copy[locale];
}

export function savedPatternCounts(locale: LocaleId, parts: number, wires: number) {
  const words = savedPatternCopy(locale);
  return `${parts} ${parts === 1 ? words.part : words.parts} · ${wires} ${wires === 1 ? words.wire : words.wires}`;
}
