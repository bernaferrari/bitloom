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

export function AssetPaletteGroups(props: {
  locale: LocaleId;
  groups: readonly PaletteGroup[];
  flatItems: readonly ComponentDef[];
  collapsedGroups: Readonly<Record<string, boolean>>;
  focusIndex: number;
  placeType: string;
  tool: string;
  activeMission: Mission | null;
  components: { typeId: string }[];
  query: string;
  onGroupCollapsedChange: (groupId: string, collapsed: boolean) => void;
  onChoose: (item: ComponentDef) => void;
}) {
  const recommended = (typeId: string) =>
    recommendedPlaceType(props.activeMission, props.components) === typeId;
  const copyFor = (item: ComponentDef) => componentCopy(item.typeId, props.locale, item);
  return (
    <Show
      when={props.groups.length > 0}
      fallback={
        <Show
          when={props.query.trim().length === 0}
          fallback={
            <div class="cs-insp-empty py-10">
              <div class="cs-insp-empty-title">
                {t("palette.noMatches", props.locale).replace("{query}", props.query.trim())}
              </div>
              <p class="cs-insp-empty-body">{t("palette.noMatchesBody", props.locale)}</p>
            </div>
          }
        >
          <div class="cs-insp-empty py-10">
            <div class="cs-insp-empty-title">{t("empty.noShapes", props.locale)}</div>
            <p class="cs-insp-empty-body">{t("empty.noShapesBody", props.locale)}</p>
          </div>
        </Show>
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
                  <svg
                    viewBox="0 0 24 24"
                    class={`size-3.5 transition-transform ${open() ? "rotate-0" : "-rotate-90"}`}
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.7"
                  >
                    <path d="m6 9 6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
                <Show when={open()}>
                  <ul class="cs-lib-grid">
                    <For each={group.items}>
                      {(item) => {
                        const flatIndex = () =>
                          props.flatItems.findIndex((entry) => entry.typeId === item.typeId);
                        return (
                          <li>
                            <button
                              type="button"
                              title={copyFor(item).name}
                              aria-label={copyFor(item).name}
                              aria-pressed={
                                props.placeType === item.typeId && props.tool === "place"
                              }
                              data-focused={props.focusIndex === flatIndex() ? "true" : undefined}
                              data-place-id={item.typeId}
                              data-recommended={recommended(item.typeId) ? "true" : undefined}
                              class="cs-asset data-[focused=true]:ring-2 data-[focused=true]:ring-primary data-[recommended=true]:ring-2 data-[recommended=true]:ring-[var(--ring)] data-[recommended=true]:bg-primary/10"
                              onClick={() => props.onChoose(item)}
                            >
                              <SymbolIcon
                                typeId={item.typeId}
                                title={`${copyFor(item).name}${recommended(item.typeId) ? ` — ${t("palette.recommended", props.locale)}` : ""}`}
                              />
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
  );
}
