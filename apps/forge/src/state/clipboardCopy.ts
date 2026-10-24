import { tx, type Locale, type Text } from "../i18n";

const recursivePaste = {
  en: "A chip cannot contain itself. Paste outside this chip.",
  pt: "Um chip não pode conter a si mesmo. Cole fora deste chip.",
  fr: "Une puce ne peut pas se contenir elle-même. Collez en dehors de cette puce.",
  hi: "चिप अपने अंदर नहीं हो सकती। इस चिप के बाहर पेस्ट करें।",
  "zh-TW": "晶片不能包含自己。請貼到這個晶片之外。",
  "zh-CN": "芯片不能包含自己。请粘贴到这个芯片之外。",
} satisfies Record<Locale, string> & Text;

export const recursivePasteWarning = (locale: Locale) => tx(recursivePaste, locale);

const summary = {
  en: "Forge circuit: {parts} parts, {wires} wires. Paste it into Forge.",
  pt: "Circuito do Forge: {parts} peças, {wires} fios. Cole no Forge.",
  fr: "Forge circuit: {parts} parts, {wires} wires. Paste it into Forge.",
  hi: "Forge circuit: {parts} parts, {wires} wires. Paste it into Forge.",
  "zh-TW": "Forge circuit: {parts} parts, {wires} wires. Paste it into Forge.",
  "zh-CN": "Forge circuit: {parts} parts, {wires} wires. Paste it into Forge.",
} satisfies Record<Locale, string> & Text;

const fill = (text: string, vars: Record<string, number>) => text.replace(/\{(\w+)\}/g, (match, name: string) => (vars[name] !== undefined ? String(vars[name]) : match));

/** The human line inside a copy on the system clipboard. */
export const clipboardSummaryText = (locale: Locale, vars: { parts: number; wires: number }) => fill(tx(summary, locale), vars);
