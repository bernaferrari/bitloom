import type { YComponent } from "@signal-foundry/collab";
import { type LocaleId } from "../lib/i18n";
import { ComponentCodeHeader } from "./ComponentCodeHeader";
import { ComponentCodeStarlarkActions } from "./ComponentCodeStarlarkActions";
import { ComponentCodeTabs } from "./ComponentCodeTabs";
import type { CodeLanguage } from "./componentCodeSelectedModel";

export type { CodeLanguage } from "./componentCodeSelectedModel";

export function ComponentCodeSelected(props: {
  locale: LocaleId;
  selected: YComponent;
  language: CodeLanguage;
  code: string;
  onCopy: () => void | Promise<void>;
  onLanguageChange: (language: CodeLanguage) => void;
  onExport: (language: CodeLanguage) => void;
  onRunStarlarkExample: (example: "inverter" | "half_adder") => void;
}) {
  return (
    <>
      <ComponentCodeHeader locale={props.locale} selected={props.selected} onCopy={props.onCopy} />
      <ComponentCodeTabs
        locale={props.locale}
        selected={props.selected}
        language={props.language}
        code={props.code}
        onLanguageChange={props.onLanguageChange}
      />
      <ComponentCodeStarlarkActions
        locale={props.locale}
        language={props.language}
        onExport={props.onExport}
        onRunStarlarkExample={props.onRunStarlarkExample}
      />
    </>
  );
}
