import type { YComponent } from "@signal-foundry/collab";
import { createPackedLogicValue } from "@signal-foundry/core";
import { For, Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { defaultCodeBlockSource, parseCodeBlock } from "@signal-foundry/simulator-js";
import { PackedInputControl } from "./PackedInputControl";
import type { InspectorPropertiesPanelProps } from "./InspectorPropertiesPanel";
import {
  inspectorInputToggleLabel,
  inspectorIsInputType,
  inspectorIsPackedBus,
  inspectorLockLabel,
  inspectorPackedWidth,
} from "./inspectorPropertiesModel";

export function InspectorSelectedLayer(
  props: InspectorPropertiesPanelProps & { selected: YComponent },
) {
  const selected = () => props.selected;
  const code = () => selected().code || defaultCodeBlockSource();
  return (
    <>
      <div class="cs-fig-section">
        <div class="cs-fig-section-title">{t("insp.layer", props.locale)}</div>
        <div class="cs-fig-row">
          <span class="cs-fig-label">{t("sel.lock", props.locale)}</span>
          <button
            type="button"
            class={`cs-fig-toggle ${selected().locked ? "cs-fig-toggle--on" : ""}`}
            aria-pressed={!!selected().locked}
            disabled={!!props.readOnly}
            data-props-lock
            onClick={() => props.onLockChange(selected().id, !selected().locked)}
          >
            {inspectorLockLabel(
              !!selected().locked,
              t("common.on", props.locale),
              t("common.off", props.locale),
            )}
          </button>
        </div>
        <Show when={inspectorIsInputType(selected().typeId)}>
          <div class="cs-fig-row">
            <span class="cs-fig-label">{t("design.value", props.locale)}</span>
            <button
              type="button"
              class="cs-fig-toggle cs-fig-toggle--on"
              data-props-toggle-input
              onClick={() => props.onToggleInput(selected().id)}
            >
              {inspectorInputToggleLabel(props.inputDrives[selected().id])}
            </button>
          </div>
        </Show>
        <Show when={inspectorIsPackedBus(selected().typeId)}>
          <PackedInputControl
            locale={props.locale}
            ownerId={String(selected().id)}
            readOnly={!!props.readOnly || !!selected().locked}
            value={
              props.packedInputDrives[selected().id] ??
              createPackedLogicValue(Array(inspectorPackedWidth(selected().typeId)).fill("0"))
            }
            onChange={(value) => props.onPackedInputChange(selected().id, value)}
          />
        </Show>
        <Show when={selected().typeId === "C-CODE"}>
          <div class="cs-fig-section">
            <div class="cs-fig-section-title">{t("insp.function", props.locale)}</div>
            <p class="mb-1.5 px-1 text-xs leading-snug text-muted-foreground">
              {t("share.editDefLive", props.locale)}
            </p>
            <textarea
              class="cs-code-editor"
              spellcheck={false}
              rows={10}
              value={code()}
              readOnly={!!props.readOnly || !!selected().locked}
              aria-label={t("insp.function", props.locale)}
              data-props-code
              onInput={(event) => {
                if (!props.readOnly && !selected().locked)
                  props.onCodeChange(selected().id, event.currentTarget.value);
              }}
            />
            <div class="mt-1.5 flex flex-wrap gap-1 px-0.5 text-xs text-muted-foreground">
              <For each={parseCodeBlock(code()).inputs}>
                {(port) => (
                  <span class="rounded bg-muted/50 px-1.5 py-0.5 font-mono">in {port.name}</span>
                )}
              </For>
              <For each={parseCodeBlock(code()).outputs}>
                {(port) => (
                  <span class="rounded bg-primary/15 px-1.5 py-0.5 font-mono text-primary">
                    out {port.name}
                  </span>
                )}
              </For>
            </div>
          </div>
        </Show>
        <Show when={selected().typeId === "C-SUBCIRCUIT" && selected().refCircuitId}>
          <div class="cs-fig-row">
            <span class="cs-fig-label">{t("design.child", props.locale)}</span>
            <button
              type="button"
              class="cs-fig-link"
              data-open-chip-guts
              onClick={() => props.onOpenSubcircuit(selected())}
            >
              {t("design.open", props.locale)}
            </button>
          </div>
        </Show>
      </div>
      <div class="cs-fig-section">
        <div class="cs-fig-section-title">{t("insp.code", props.locale)}</div>
        <button
          type="button"
          class="cs-fig-primary mx-3 mb-3 flex h-8 ui-w-inset items-center justify-center rounded-lg bg-secondary text-xs font-medium hover:bg-accent"
          data-props-open-code
          onClick={props.onOpenCode}
        >
          {t("rail.viewStructuralHdl", props.locale)}
        </button>
      </div>
    </>
  );
}
