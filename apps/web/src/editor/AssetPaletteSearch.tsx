import type { ComponentDef } from "@signal-foundry/components";
import { t, type LocaleId } from "../lib/i18n";

export function AssetPaletteSearch(props: {
  locale: LocaleId;
  query: string;
  focusIndex: number;
  flatItems: readonly ComponentDef[];
  onQueryChange: (query: string) => void;
  onFocusChange: (index: number) => void;
  onChooseFocused: () => void;
}) {
  return (
    <div class="px-2 py-2">
      <input
        class="cs-search"
        placeholder={t("palette.search", props.locale)}
        aria-label={t("palette.search", props.locale)}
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
