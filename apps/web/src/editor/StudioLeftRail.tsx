import { Show } from "solid-js";
import LucidePanelLeftClose from "lucide-solid/icons/panel-left-close";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { AssetPalettePanel } from "./AssetPalettePanel";
import { LayersPanel } from "./LayersPanel";
import { VersionHistoryPanel } from "./VersionHistoryPanel";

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
  return (
    <Show when={props.open}>
      <aside
        class="cs-panel cs-studio-left"
        aria-label={t("dock.assets", props.locale)}
        data-studio-left-panel
      >
        <div class="cs-studio-left__header">
          <div class="cs-studio-left__tabs" role="tablist">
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
                aria-selected={props.panel === id}
                data-left-panel={id}
                onClick={() => props.onPanelChange(id)}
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
        <Show when={props.panel === "assets"}>
          <AssetPalettePanel locale={props.locale} {...props.assets} />
        </Show>
        <Show when={props.panel === "layers"}>
          <LayersPanel locale={props.locale} {...props.layers} />
        </Show>
        <Show when={props.panel === "versions"}>
          <VersionHistoryPanel locale={props.locale} {...props.versions} />
        </Show>
      </aside>
    </Show>
  );
}
