import type { ComponentDef } from "@signal-foundry/components";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function AssetPaletteSearch(props: {
  locale: LocaleId;
  query: string;
  focusIndex: number;
  flatItems: readonly ComponentDef[];
  onQueryChange: (query: string) => void;
  onFocusChange: (index: number) => void;
  onChooseFocused: () => void;
}) {
  const searchId = "asset-palette-search";
  const hintId = "asset-palette-search-hint";
  return (
    <div class="px-2 py-2">
      <div class="mb-1 flex items-center justify-between gap-2">
        <label for={searchId} class="text-[12px] font-650 text-foreground">
          {t("palette.searchLabel", props.locale)}
        </label>
        <span id={hintId} class="text-[12px] text-muted-foreground">
          {t("palette.searchHint", props.locale)}
        </span>
      </div>
      <input
        id={searchId}
        type="search"
        class="cs-search text-[16px]"
        placeholder={t("palette.search", props.locale)}
        aria-describedby={hintId}
        aria-keyshortcuts="/ P"
        autocomplete="off"
        spellcheck={false}
        data-palette-search
        value={props.query}
        onInput={(event) => props.onQueryChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            if (props.query) {
              event.preventDefault();
              props.onQueryChange("");
            }
            return;
          }
          if (!props.flatItems.length) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            props.onFocusChange(Math.min(props.flatItems.length - 1, props.focusIndex + 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            props.onFocusChange(Math.max(0, props.focusIndex - 1));
          } else if (event.key === "Enter") {
            event.preventDefault();
            props.onChooseFocused();
          }
        }}
      />
    </div>
  );
}
