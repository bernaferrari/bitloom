import type { YComponent } from "@signal-foundry/collab";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { CodeView } from "./CodeView";
import { componentDisplayName } from "./labels";
import { handleTabKeyDown } from "./tabKeyboard";
import {
  CODE_LANGUAGE_LABELS,
  CODE_LANGUAGES,
  codePanelId,
  codeSourceTitle,
  codeTabId,
  codeTabIndex,
  type CodeLanguage,
} from "./componentCodeSelectedModel";

export function ComponentCodeTabs(props: {
  locale: LocaleId;
  selected: YComponent;
  language: CodeLanguage;
  code: string;
  onLanguageChange: (language: CodeLanguage) => void;
}) {
  const languageTabs = new Map<CodeLanguage, HTMLButtonElement>();
  return (
    <>
      <div
        class="flex flex-wrap gap-1"
        role="tablist"
        aria-label={t("chrome.codeLang", props.locale)}
      >
        {CODE_LANGUAGES.map((id) => (
          <button
            type="button"
            id={codeTabId(id)}
            role="tab"
            class="cs-tab"
            aria-controls={codePanelId(id)}
            aria-selected={props.language === id}
            tabIndex={codeTabIndex(props.language === id)}
            data-code-language={id}
            ref={(element) => languageTabs.set(id, element)}
            onClick={() => props.onLanguageChange(id)}
            onKeyDown={(event) =>
              handleTabKeyDown({
                event,
                tabs: CODE_LANGUAGES,
                current: id,
                onSelect: props.onLanguageChange,
                focusTab: (language) => languageTabs.get(language)?.focus(),
              })
            }
          >
            {CODE_LANGUAGE_LABELS[id]}
          </button>
        ))}
      </div>
      {CODE_LANGUAGES.map((id) => (
        <div
          id={codePanelId(id)}
          role="tabpanel"
          aria-labelledby={codeTabId(id)}
          tabIndex={codeTabIndex(props.language === id)}
          hidden={props.language !== id}
          class="min-h-[12rem] flex-1"
        >
          <Show when={props.language === id}>
            <CodeView
              code={props.code}
              lang={id}
              class="min-h-[12rem]"
              title={codeSourceTitle(
                t("status.componentCodeSource", props.locale),
                componentDisplayName(props.selected),
                id,
              )}
            />
          </Show>
        </div>
      ))}
    </>
  );
}
