import { createUniqueId, Show } from "solid-js";
import LucidePanelLeftClose from "lucide-solid/icons/panel-left-close";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { AssetPalettePanel } from "./AssetPalettePanel";
import { LayersPanel } from "./LayersPanel";
import { VersionHistoryPanel } from "./VersionHistoryPanel";
import { handleTabKeyDown } from "./tabKeyboard";

type LeftPanelId = "assets" | "layers" | "versions";

export function StudioLeftRail(props: {
  open: boolean;
  locale: LocaleId;
  panel: LeftPanelId;
  onPanelChange: (id: LeftPanelId) => void;
  onClose: () => void;
  assets: Omit<Parameters<typeof AssetPalettePanel>[0], "locale">;
  layers: Omit<Parameters<typeof LayersPanel>[0], "locale">;
  versions: Omit<Parameters<typeof VersionHistoryPanel>[0], "locale">;
}) {
  const idPrefix = createUniqueId();
  const tabRefs = new Map<LeftPanelId, HTMLButtonElement>();
  const panels = ["assets", "layers", "versions"] as const;
  return (
    <Show when={props.open}>
      <aside
        class="cs-panel cs-studio-left"
        aria-label={t("dock.assets", props.locale)}
        data-studio-left-panel
      >
        <div class="cs-studio-left__header">
          <div
            class="cs-studio-left__tabs"
            role="tablist"
            aria-label={t("dock.assets", props.locale)}
          >
            {(
              [
                ["assets", "rail.shapes"],
                ["layers", "rail.layers"],
                ["versions", "rail.history"],
              ] as const
            ).map(([id, labelKey]) => (
              <button
                type="button"
                class="cs-tab"
                role="tab"
                id={`${idPrefix}-tab-${id}`}
                aria-selected={props.panel === id}
                aria-controls={`${idPrefix}-panel-${id}`}
                tabIndex={props.panel === id ? 0 : -1}
                data-left-panel={id}
                ref={(element) => tabRefs.set(id, element)}
                onClick={() => props.onPanelChange(id)}
                onKeyDown={(event) =>
                  handleTabKeyDown({
                    event,
                    tabs: panels,
                    current: id,
                    onSelect: props.onPanelChange,
                    focusTab: (next) => tabRefs.get(next)?.focus(),
                  })
                }
              >
                {t(labelKey, props.locale)}
              </button>
            ))}
          </div>
          <button
            type="button"
            class="cs-rail-btn cs-studio-left__close"
            aria-label={`${t("common.close", props.locale)} · ${t("chrome.partsLibrary", props.locale)}`}
            title={`${t("common.close", props.locale)} · ${t("chrome.partsLibrary", props.locale)}`}
            data-close-parts-library
            onClick={props.onClose}
          >
            <LucidePanelLeftClose size={17} stroke-width={1.8} aria-hidden="true" />
          </button>
        </div>
        <div
          class="flex min-h-0 flex-1 flex-col"
          role="tabpanel"
          id={`${idPrefix}-panel-${props.panel}`}
          aria-labelledby={`${idPrefix}-tab-${props.panel}`}
        >
          <Show when={props.panel === "assets"}>
            <AssetPalettePanel locale={props.locale} {...props.assets} />
          </Show>
          <Show when={props.panel === "layers"}>
            <LayersPanel locale={props.locale} {...props.layers} />
          </Show>
          <Show when={props.panel === "versions"}>
            <VersionHistoryPanel locale={props.locale} {...props.versions} />
          </Show>
        </div>
      </aside>
    </Show>
  );
}
