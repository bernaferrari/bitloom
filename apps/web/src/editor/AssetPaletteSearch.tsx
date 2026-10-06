import type { ComponentDef } from "@signal-foundry/components";
import { createUniqueId, Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { paletteNavigationIndex } from "./paletteInteraction";

export function AssetPaletteSearch(props: {
  locale: LocaleId;
  query: string;
  focusIndex: number;
  browsing: boolean;
  descriptionId?: string;
  flatItems: readonly ComponentDef[];
  onQueryChange: (query: string) => void;
  onClearSearch: () => void;
  onFocusChange: (index: number) => void;
  onChooseFocused: () => void;
}) {
  const searchId = createUniqueId();
  const hintId = createUniqueId();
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
          aria-describedby={[hintId, props.descriptionId].filter(Boolean).join(" ")}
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
                event.stopPropagation();
                props.onClearSearch();
              }
              return;
            }
            if (!props.flatItems.length) return;
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              const index = paletteNavigationIndex(
                event.key,
                props.focusIndex,
                props.flatItems.length,
                props.browsing,
              );
              if (index === null) return;
              event.preventDefault();
              event.stopPropagation();
              props.onFocusChange(index);
            } else if (event.key === "Enter") {
              event.preventDefault();
              event.stopPropagation();
              props.onChooseFocused();
            }
          }}
        />
        <Show when={props.query}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("palette.clearSearch", props.locale)}
            onClick={props.onClearSearch}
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
