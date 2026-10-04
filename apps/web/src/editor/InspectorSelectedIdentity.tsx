import type { YComponent } from "@signal-foundry/collab";
import { getComponentDef } from "@signal-foundry/components";
import { For, Show } from "solid-js";
import { SymbolIcon } from "../components/SymbolIcon";
import { uiText as t } from "../lib/i18n";
import { CmosForgePanel } from "./CmosForgePanel";
import { componentDisplayName } from "./labels";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import {
  inspectorIsForgeType,
  inspectorTypeShort,
  inspectorVariants,
} from "./inspectorPropertiesModel";
import { createInspectorFieldDraft } from "./inspectorFieldDraft";

export function InspectorSelectedIdentity(
  props: InspectorPropertiesPanelProps & { selected: YComponent },
) {
  const selected = () => props.selected;
  const readOnly = () => !!props.readOnly || !!selected().locked;
  const name = createInspectorFieldDraft({
    owner: () => String(selected().id),
    value: () => selected().label ?? "",
    disabled: readOnly,
    onCommit: (label) => props.onLabelChange(selected().id, label),
  });
  const variants = () => {
    const definition = getComponentDef(selected().typeId) as
      | { variants?: { id: string; name: string }[] }
      | undefined;
    return inspectorVariants(definition?.variants);
  };
  return (
    <div class="cs-fig-section">
      <div class="flex items-center gap-2 px-3 pb-2 pt-3">
        <SymbolIcon typeId={selected().typeId} class="size-8 text-muted-foreground" />
        <div class="min-w-0 flex-1">
          <div class="truncate ui-text-13 font-semibold tracking-normal">
            {componentDisplayName(selected())}
          </div>
          <div class="truncate font-mono text-xs text-muted-foreground" title={selected().typeId}>
            {inspectorTypeShort(selected().typeId)}
          </div>
        </div>
      </div>
      <label class="cs-fig-row">
        <span class="cs-fig-label">{t("design.name", props.locale)}</span>
        <input
          class="cs-fig-input"
          value={name.value()}
          readOnly={readOnly()}
          autocomplete="off"
          spellcheck={false}
          placeholder={t("design.namePlaceholder", props.locale)}
          aria-label={t("props.componentLabel", props.locale)}
          data-props-label
          onInput={(event) => name.edit(event.currentTarget.value)}
          onBlur={name.commit}
          onKeyDown={(event) => {
            if (event.key !== "Enter" && event.key !== "Escape") return;
            event.preventDefault();
            event.stopPropagation();
            if (event.key === "Escape") name.cancel();
            else name.commit();
            event.currentTarget.value = name.value();
            event.currentTarget.blur();
          }}
        />
      </label>
      <Show when={selected().locked && !props.readOnly}>
        <button
          type="button"
          class="cs-btn cs-btn--sm mx-3 mb-3 ui-w-inset"
          data-props-unlock
          onClick={() => props.onLockChange(selected().id, false)}
        >
          {props.locale === "pt-BR" ? "Desbloquear para editar" : "Unlock to edit"}
        </button>
      </Show>
      <Show when={variants().length > 0}>
        <div class="cs-fig-row">
          <span class="cs-fig-label">{t("design.variant", props.locale)}</span>
          <select
            class="cs-fig-input"
            value={selected().variant}
            disabled={readOnly()}
            aria-label={t("props.variant", props.locale)}
            data-props-variant
            onChange={(event) => props.onVariantChange(selected().id, event.currentTarget.value)}
          >
            <For each={variants()}>
              {(variant) => <option value={variant.id}>{variant.name}</option>}
            </For>
          </select>
        </div>
      </Show>
      <Show when={inspectorIsForgeType(selected().typeId)}>
        <details class="cs-inspector-advanced">
          <summary>
            {props.locale === "pt-BR" ? "Implementação avançada" : "Advanced implementation"}
          </summary>
          <fieldset class="cs-inspector-advanced__body min-w-0" disabled={readOnly()}>
            <CmosForgePanel
              typeId={selected().typeId}
              label={selected().label}
              {...(selected().code !== undefined ? { code: selected().code } : {})}
              level={props.implementationLevel}
              onLevel={props.onImplementationLevelChange}
              onElaboratePlace={props.onElaboratePlace}
              onMinispecPlace={props.onMinispecPlace}
              onCodeToCircuit={props.onCodeToCircuit}
              onAluBitPlace={props.onAluBitPlace}
            />
          </fieldset>
        </details>
      </Show>
    </div>
  );
}
