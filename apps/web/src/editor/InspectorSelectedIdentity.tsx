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

export function InspectorSelectedIdentity(
  props: InspectorPropertiesPanelProps & { selected: YComponent },
) {
  const selected = () => props.selected;
  const variants = () => {
    const definition = getComponentDef(selected().typeId) as
      { variants?: { id: string; name: string }[] } | undefined;
    return inspectorVariants(definition?.variants);
  };
  return (
    <div class="cs-fig-section">
      <div class="flex items-center gap-2 px-3 pb-2 pt-3">
        <SymbolIcon typeId={selected().typeId} class="size-10 bg-secondary/60" />
        <div class="min-w-0 flex-1">
          <div class="truncate text-[13px] font-semibold tracking-normal">
            {componentDisplayName(selected())}
          </div>
          <div
            class="truncate font-mono text-[12px] text-muted-foreground"
            title={selected().typeId}
          >
            {inspectorTypeShort(selected().typeId)}
          </div>
        </div>
      </div>
      <div class="cs-fig-row">
        <span class="cs-fig-label">{t("design.name", props.locale)}</span>
        <input
          class="cs-fig-input"
          value={selected().label ?? ""}
          placeholder={t("design.namePlaceholder", props.locale)}
          aria-label={t("props.componentLabel", props.locale)}
          data-props-label
          onInput={(event) => props.onLabelChange(selected().id, event.currentTarget.value)}
        />
      </div>
      <Show when={variants().length > 0}>
        <div class="cs-fig-row">
          <span class="cs-fig-label">{t("design.variant", props.locale)}</span>
          <select
            class="cs-fig-input"
            value={selected().variant}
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
        <div class="cs-fig-section px-3 pb-3">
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
        </div>
      </Show>
    </div>
  );
}
