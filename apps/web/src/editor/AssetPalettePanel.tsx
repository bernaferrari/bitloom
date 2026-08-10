import type { ComponentDef } from "@signal-foundry/components";
import { For, Show } from "solid-js";
import { SymbolIcon } from "../components/SymbolIcon";
import { componentCopy } from "../lib/componentCopy";
import { recommendedPlaceType } from "../lib/firstHour";
import { t, type LocaleId } from "../lib/i18n";
import type { Mission } from "../lib/missions";

export type PaletteGroup = {
  id: string;
  label: string;
  items: ComponentDef[];
};

type AssetPalettePanelProps = {
  locale: LocaleId;
  query: string;
  focusIndex: number;
  groups: readonly PaletteGroup[];
  flatItems: readonly ComponentDef[];
  collapsedGroups: Readonly<Record<string, boolean>>;
  iconOnly: boolean;
  placeType: string;
  tool: string;
  activeMission: Mission | null;
  components: { typeId: string }[];
  onQueryChange: (query: string) => void;
  onFocusChange: (index: number) => void;
  onGroupCollapsedChange: (groupId: string, collapsed: boolean) => void;
  onChoose: (item: ComponentDef) => void;
  onOpenSupport: () => void;
};

export function AssetPalettePanel(props: AssetPalettePanelProps) {
  const copyFor = (item: ComponentDef) => componentCopy(item.typeId, props.locale, item);

  const chooseFocused = () => {
    const item = props.flatItems[props.focusIndex] ?? props.flatItems[0];
    if (item) props.onChoose(item);
  };

  return (
    <div class="flex min-h-0 flex-1 flex-col" data-asset-palette>
      <div class="px-2 py-2">
        <input
          class="cs-search"
          placeholder={t("palette.search", props.locale)}
          aria-label={t("palette.search", props.locale)}
          data-palette-search
          value={props.query}
          onInput={(event) => props.onQueryChange(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (!props.flatItems.length) return;
            if (event.key === "ArrowDown") {
              event.preventDefault();
              props.onFocusChange(Math.min(props.flatItems.length - 1, props.focusIndex + 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              props.onFocusChange(Math.max(0, props.focusIndex - 1));
            } else if (event.key === "Enter") {
              event.preventDefault();
              chooseFocused();
            }
          }}
        />
        <p class="mt-1.5 text-[12px] leading-snug text-muted-foreground" data-palette-tip>
          {t("palette.tip", props.locale)}
        </p>
        <button type="button" class="cs-btn cs-btn--xs mt-1 w-full" data-palette-support-faq onClick={props.onOpenSupport}>
          {t("palette.supportFaq", props.locale)}
        </button>
        <Show when={!props.query.trim()}>
          <p class="mt-1.5 px-0.5 text-[12px] leading-snug text-muted-foreground">
            {t("palette.basics", props.locale)} · / {t("palette.fullCatalog", props.locale)}
          </p>
        </Show>
      </div>
      <div class={`cs-scroll min-h-0 flex-1 overflow-auto px-2 pb-3 ${props.iconOnly ? "cs-assets-icons" : ""}`}>
        <Show
          when={props.groups.length > 0}
          fallback={
            <div class="cs-insp-empty py-10">
              <div class="cs-insp-empty-title">{t("empty.noShapes", props.locale)}</div>
              <p class="cs-insp-empty-body">{t("empty.noShapesBody", props.locale)}</p>
            </div>
          }
        >
          <div class="flex flex-col px-0.5 pb-2">
            <For each={props.groups}>
              {(group) => {
                const open = () => props.collapsedGroups[group.id] !== true;
                return (
                  <div class="cs-lib-section">
                    <button
                      type="button"
                      class="cs-lib-head"
                      aria-expanded={open()}
                      onClick={() => props.onGroupCollapsedChange(group.id, open())}
                    >
                      <span>{group.label}</span>
                      <svg viewBox="0 0 24 24" class={`size-3.5 transition-transform ${open() ? "rotate-0" : "-rotate-90"}`} fill="none" stroke="currentColor" stroke-width="1.7">
                        <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </button>
                    <Show when={open()}>
                      <ul class="cs-lib-grid">
                        <For each={group.items}>
                          {(item) => {
                            const flatIndex = () => props.flatItems.findIndex((entry) => entry.typeId === item.typeId);
                            return (
                              <li>
                                <button
                                  type="button"
                                  title={copyFor(item).name}
                                  aria-label={copyFor(item).name}
                                  aria-pressed={props.placeType === item.typeId && props.tool === "place"}
                                  data-focused={props.focusIndex === flatIndex() ? "true" : undefined}
                                  data-place-id={item.typeId}
                                  data-recommended={recommendedPlaceType(props.activeMission, props.components) === item.typeId ? "true" : undefined}
                                  class="cs-asset data-[focused=true]:ring-1 data-[focused=true]:ring-primary/40 data-[recommended=true]:ring-2 data-[recommended=true]:ring-sky-400/70 data-[recommended=true]:bg-sky-500/10"
                                  onClick={() => props.onChoose(item)}
                                >
                                  <SymbolIcon typeId={item.typeId} title={copyFor(item).name} />
                                  <span class="cs-asset-label w-full truncate text-[12px] font-medium tracking-normal text-muted-foreground">
                                    {copyFor(item).name}
                                  </span>
                                </button>
                              </li>
                            );
                          }}
                        </For>
                      </ul>
                    </Show>
                  </div>
                );
              }}
            </For>
          </div>
        </Show>
      </div>
    </div>
  );
}
