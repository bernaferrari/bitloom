import type { ComponentCodeLang } from "@signal-foundry/hdl";

export type CodeLanguage = ComponentCodeLang;

export const CODE_LANGUAGES = [
  "vhdl",
  "verilog",
  "starlark",
] as const satisfies readonly CodeLanguage[];

export const CODE_LANGUAGE_LABELS = {
  vhdl: "VHDL",
  verilog: "Verilog",
  starlark: "Starlark",
} as const;

export function codeTabId(id: CodeLanguage): string {
  return `component-code-tab-${id}`;
}

export function codePanelId(id: CodeLanguage): string {
  return `component-code-panel-${id}`;
}

export function codeTabIndex(selected: boolean): 0 | -1 {
  return selected ? 0 : -1;
}

export function isStarlarkLang(language: CodeLanguage): boolean {
  return language === "starlark";
}

export function codeSourceTitle(template: string, name: string, lang: string): string {
  return template.replace("{name}", name).replace("{lang}", lang);
}

export function halfAdderStarName(): string {
  return "half_adder.star";
}
