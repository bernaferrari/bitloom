import type { YComponent } from "@signal-foundry/collab";
import type { ComponentCodeLang } from "@signal-foundry/hdl";
import { Button } from "@signal-foundry/ui";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { CodeView } from "./CodeView";
import { componentDisplayName } from "./labels";
import { handleTabKeyDown } from "./tabKeyboard";

const languages = ["vhdl", "verilog", "starlark"] as const;
const languageLabels = { vhdl: "VHDL", verilog: "Verilog", starlark: "Starlark" } as const;

export function MobileCodeSelected(props: {
  locale: LocaleId;
  selected: YComponent;
  language: ComponentCodeLang;
  code: string;
  onLanguageChange: (language: "vhdl" | "verilog" | "starlark") => void;
  onCopy: () => void | Promise<void>;
}) {
  const languageTabs = new Map<ComponentCodeLang, HTMLButtonElement>();
  return (
    <>
      <div class="text-[12px] font-medium">{componentDisplayName(props.selected)}</div>
      <p class="text-[12px] text-muted-foreground">{t("rail.structuralPinStub", props.locale)}</p>
      <div
        class="flex flex-wrap gap-1"
        role="tablist"
        aria-label={t("chrome.codeLang", props.locale)}
      >
        {languages.map((id) => (
          <button
            type="button"
            id={`mobile-code-tab-${id}`}
            role="tab"
            class="cs-tab"
            aria-controls={`mobile-code-panel-${id}`}
            aria-selected={props.language === id}
            tabIndex={props.language === id ? 0 : -1}
            data-mobile-code-language={id}
            ref={(element) => languageTabs.set(id, element)}
            onClick={() => props.onLanguageChange(id)}
            onKeyDown={(event) =>
              handleTabKeyDown({
                event,
                tabs: languages,
                current: id,
                onSelect: props.onLanguageChange,
                focusTab: (language) => languageTabs.get(language)?.focus(),
              })
            }
          >
            {languageLabels[id]}
          </button>
        ))}
      </div>
      {languages.map((id) => (
        <div
          id={`mobile-code-panel-${id}`}
          role="tabpanel"
          aria-labelledby={`mobile-code-tab-${id}`}
          tabIndex={props.language === id ? 0 : -1}
          hidden={props.language !== id}
        >
          <Show when={props.language === id}>
            <CodeView
              code={props.code}
              lang={id}
              class="min-h-[10rem]"
              title={t("status.componentCodeSource", props.locale)
                .replace("{name}", componentDisplayName(props.selected))
                .replace("{lang}", id)}
            />
          </Show>
        </div>
      ))}
      <Button size="xs" class="h-8" data-mobile-code-copy onClick={props.onCopy}>
        {t("common.copy", props.locale)}
      </Button>
    </>
  );
}
