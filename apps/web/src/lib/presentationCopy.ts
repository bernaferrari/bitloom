export type PresentationCopyDensity = "task" | "teaching";

const LAW_MARKER = /\b(?:Law|Lei):\s*/gi;
const LAW_LEAD_SENTENCE = /^(?:Law|Lei):\s*.*?[.!?]\s+(?=\S)/i;
const PRODUCT_ONLY_SUFFIX =
  /\s*[·—-]\s*(?:Living Device|Dispositivo Vivo|(?:the )?board|(?:a )?placa)\s*[.!]?$/i;

/**
 * Converts evidence-rich source copy into calm product copy without mutating
 * the underlying curriculum strings. Task copy drops a duplicated leading
 * evidence sentence; teaching copy keeps its substance and only removes the
 * internal label.
 */
export function presentationCopy(
  source: string,
  density: PresentationCopyDensity = "teaching",
): string {
  let copy = source.trim();
  if (!copy) return copy;

  if (density === "task" && LAW_LEAD_SENTENCE.test(copy)) {
    copy = copy.replace(LAW_LEAD_SENTENCE, "");
  }

  copy = copy.replace(LAW_MARKER, "");

  copy = copy
    .replace(PRODUCT_ONLY_SUFFIX, "")
    .replace(/\bSupport FAQ\b/gi, "Help")
    .replace(/\bFAQ de Suporte\b/gi, "Ajuda")
    .replace(/\bno Dispositivo Vivo\b/gi, "na placa")
    .replace(/\bdo Dispositivo Vivo\b/gi, "da placa")
    .replace(/\bao Dispositivo Vivo\b/gi, "à placa")
    .replace(/\bDispositivo Vivo\b/gi, "a placa")
    .replace(/\bon the Living Device\b/gi, "on the board")
    .replace(/\bon Living Device\b/gi, "on the board")
    .replace(/\bLiving Device\b/gi, "the board")
    .replace(/\bon board\b/gi, "on the board")
    .replace(/\bboard lamps\b/gi, "the board lamps")
    .replace(/\bdo placa\b/gi, "da placa")
    .replace(/\bno placa\b/gi, "na placa")
    .replace(/\bo a placa\b/gi, "a placa")
    .replace(/\bthe board board\b/gi, "the board")
    .replace(/\ba placa placa\b/gi, "a placa")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s*·\s*·\s*/g, " · ")
    .replace(/\s{2,}/g, " ")
    .trim();

  return copy.charAt(0).toUpperCase() + copy.slice(1);
}

export function taskCopy(source: string): string {
  return presentationCopy(source, "task");
}

export function teachingCopy(source: string): string {
  return presentationCopy(source, "teaching");
}
