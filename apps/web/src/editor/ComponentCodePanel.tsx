import type { YComponent } from "@signal-foundry/collab";
import type { ComponentCodeLang } from "@signal-foundry/hdl";
import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { RepresentationMode } from "../lib/productLenses";
import { ComponentCodeEmpty } from "./ComponentCodeEmpty";
import { ComponentCodeRepMode } from "./ComponentCodeRepMode";
import { ComponentCodeSelected } from "./ComponentCodeSelected";

export type CodeLanguage = ComponentCodeLang;

export type ComponentCodePanelProps = {
  locale: LocaleId;
  representationMode: RepresentationMode;
  selected: YComponent | null;
  components: readonly YComponent[];
  language: CodeLanguage;
  code: string;
  onRepresentationModeChange: (mode: RepresentationMode) => void;
  onOpenSupport: () => void;
  onSelectComponent: (component: YComponent) => void;
  onOpenShare: () => void;
  onCopy: () => void | Promise<void>;
  onLanguageChange: (language: CodeLanguage) => void;
  onExport: (language: CodeLanguage) => void;
  onRunStarlarkExample: (example: "inverter" | "half_adder") => void;
};

export function ComponentCodePanel(props: ComponentCodePanelProps) {
  return (
    <div
      class="cs-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-auto p-3"
      data-component-code-panel
    >
      <ComponentCodeRepMode
        locale={props.locale}
        representationMode={props.representationMode}
        onRepresentationModeChange={props.onRepresentationModeChange}
        onOpenSupport={props.onOpenSupport}
      />
      <Show
        when={props.selected}
        fallback={
          <ComponentCodeEmpty
            locale={props.locale}
            components={props.components}
            onOpenSupport={props.onOpenSupport}
            onSelectComponent={props.onSelectComponent}
            onOpenShare={props.onOpenShare}
          />
        }
      >
        {(selected) => (
          <ComponentCodeSelected
            locale={props.locale}
            selected={selected()}
            language={props.language}
            code={props.code}
            onCopy={props.onCopy}
            onLanguageChange={props.onLanguageChange}
            onExport={props.onExport}
            onRunStarlarkExample={props.onRunStarlarkExample}
          />
        )}
      </Show>
    </div>
  );
}
