import { For } from "solid-js";
import type { LocaleId } from "../lib/i18n";

export type StudioViewMode = "2d" | "2.5d" | "3d";

const modes: readonly StudioViewMode[] = ["2d", "2.5d", "3d"];

/** Projections share one document; changing the view never edits it. */
export function StudioViewSwitcher(props: {
  locale: LocaleId;
  label?: string;
  mode: StudioViewMode;
  onChange: (mode: StudioViewMode) => void;
}) {
  const description = (mode: StudioViewMode) => {
    if (props.locale === "pt-BR")
      return mode === "2d" ? "Vista plana" : mode === "2.5d" ? "Vista ortográfica" : "Câmera livre";
    return mode === "2d" ? "Flat view" : mode === "2.5d" ? "Orthographic view" : "Free camera";
  };
  return (
    <div
      class="cs-view-switcher"
      role="group"
      aria-label={props.label ?? (props.locale === "pt-BR" ? "Vista do circuito" : "Circuit view")}
    >
      <For each={modes}>
        {(mode) => (
          <button
            type="button"
            class="cs-view-option"
            data-view-mode={mode}
            title={description(mode)}
            aria-label={`${mode.toUpperCase()}: ${description(mode)}`}
            aria-pressed={props.mode === mode}
            onClick={() => props.onChange(mode)}
          >
            {mode.toUpperCase()}
          </button>
        )}
      </For>
    </div>
  );
}
