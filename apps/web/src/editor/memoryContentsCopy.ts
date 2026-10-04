import type { LocaleId } from "../lib/i18n";
import type { MemoryContentsError, MemorySpec } from "./memoryContents";

export function memoryContentsCopy(locale: LocaleId, spec: MemorySpec) {
  return locale === "pt-BR" ? {
    title: spec.writable ? "Conteúdo inicial" : "Conteúdo da ROM",
    capacity: `${spec.cells} endereços × ${spec.bits} bit${spec.bits === 1 ? "" : "s"}`,
    label: "Endereço: dado (hexadecimal)",
    hint: "Um endereço por linha, como 0: 01. Endereços omitidos recebem zero.",
    lifecycle: spec.writable ? "Aplicar reinicia a RAM com estes dados. Escritas da simulação não alteram o conteúdo inicial salvo." : "Estes dados ficam salvos com o circuito e definem a saída de cada endereço.",
    format: "Formato de arquivo",
    formatHint: "Importe endereço: dado em hexadecimal ou v2.0 raw do Logisim (palavras em ordem, de zero em diante; aceita contagem*dado). Comentários começam com # ou //.",
    apply: "Aplicar conteúdo", discard: "Descartar edições", import: "Importar…", export: "Exportar .hex",
    imported: "Arquivo carregado. Revise os dados e aplique para salvar.",
    saved: "Conteúdo salvo. Simulação reiniciada.", unsaved: "Edições não aplicadas.",
    ready: "Conteúdo salvo no circuito.", loading: "Lendo arquivo…", readError: "Não foi possível ler o arquivo.",
    sizeError: "O arquivo deve ter no máximo 64 KiB.", locked: "Desbloqueie o componente para editar seu conteúdo.",
  } : {
    title: spec.writable ? "Initial contents" : "ROM contents",
    capacity: `${spec.cells} addresses × ${spec.bits} bit${spec.bits === 1 ? "" : "s"}`,
    label: "Address: data (hexadecimal)",
    hint: "One address per line, like 0: 01. Omitted addresses become zero.",
    lifecycle: spec.writable ? "Applying restarts RAM with these values. Simulation writes do not change the saved initial contents." : "These values save with your circuit and define the output at each address.",
    format: "File format",
    formatHint: "Import hexadecimal address: data or Logisim v2.0 raw (words in order from address zero; count*data is supported). Comments start with # or //.",
    apply: "Apply contents", discard: "Discard edits", import: "Import…", export: "Export .hex",
    imported: "File loaded. Review the values and apply to save.",
    saved: "Contents saved. Simulation restarted.", unsaved: "Unapplied edits.",
    ready: "Contents saved in the circuit.", loading: "Reading file…", readError: "Could not read the file.",
    sizeError: "Files must be no larger than 64 KiB.", locked: "Unlock the component to edit its contents.",
  };
}

export function memoryContentsErrorCopy(error: MemoryContentsError, spec: MemorySpec, locale: LocaleId): string {
  const messages = locale === "pt-BR" ? {
    empty: "Informe pelo menos um endereço e dado.",
    syntax: "Use endereço: dado em hexadecimal, como 0: 01.",
    address: `Endereço fora do intervalo 0–${(spec.cells - 1).toString(16).toUpperCase()}.`,
    value: `O dado deve estar entre 0 e ${(2 ** spec.bits - 1).toString(16).toUpperCase()} (${spec.bits} bits).`,
    duplicate: "Cada endereço deve aparecer uma única vez.",
    count: `O conteúdo ultrapassa os ${spec.cells} endereços, ou tem uma repetição inválida.`,
    size: "O conteúdo deve ter no máximo 64 KiB.",
  } : {
    empty: "Enter at least one address and value.",
    syntax: "Use hexadecimal address: data, like 0: 01.",
    address: `Address is outside 0–${(spec.cells - 1).toString(16).toUpperCase()}.`,
    value: `Data must be between 0 and ${(2 ** spec.bits - 1).toString(16).toUpperCase()} (${spec.bits} bits).`,
    duplicate: "Each address must appear only once.",
    count: `Contents exceed ${spec.cells} addresses, or a repeat count is invalid.`,
    size: "Contents must be no larger than 64 KiB.",
  };
  return `${error.line ? `${locale === "pt-BR" ? "Linha" : "Line"} ${error.line}: ` : ""}${messages[error.code]}`;
}
