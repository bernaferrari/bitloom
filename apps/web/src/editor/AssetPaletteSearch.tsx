import type { ComponentDef } from "@signal-foundry/components";
import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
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
        <label for={searchId} class="text-xs font-650 text-foreground">
          {t("palette.searchLabel", props.locale)}
        </label>
        <span id={hintId} class="text-xs text-muted-foreground">
          {t("palette.searchHint", props.locale)}
        </span>
      </div>
      <div class="flex items-center gap-1">
        <input
          id={searchId}
          type="search"
          class="cs-search min-w-0 flex-1 text-base"
          placeholder={t("palette.search", props.locale)}
          aria-describedby={hintId}
          aria-keyshortcuts="/ P"
          autocomplete="off"
          spellcheck={false}
          data-palette-search
          value={props.query}
          onInput={(event) => props.onQueryChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.isComposing || event.keyCode === 229) return;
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
        <Show when={props.query}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("palette.clearSearch", props.locale)}
            onClick={() => {
              props.onQueryChange("");
              document.getElementById(searchId)?.focus();
            }}
          >
            <span aria-hidden="true">×</span>
          </Button>
        </Show>
      </div>
      <Show when={props.query.trim()}>
        <p class="mt-1 text-xs tabular-nums text-muted-foreground" role="status" aria-live="polite">
          {t("palette.results", props.locale).replace("{n}", String(props.flatItems.length))}
        </p>
      </Show>
    </div>
  );
}
