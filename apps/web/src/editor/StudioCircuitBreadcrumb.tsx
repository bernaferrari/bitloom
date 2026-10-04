import { For } from "solid-js";
import { uiText as t } from "../lib/i18n";
import type { StudioCircuitSwitcherProps } from "./StudioCircuitSwitcher";
import {
  circuitNameById,
  currentCircuitLabel,
  hierarchySupportTopic,
  parentModuleId,
} from "./studioCircuitSwitcherModel";

export function StudioCircuitBreadcrumb(props: StudioCircuitSwitcherProps) {
  const name = (id: string) => circuitNameById(props.circuits, id);
  return (
    <div
      class="ml-1 flex ui-max-w-breadcrumb items-center gap-0.5 overflow-hidden text-xs text-muted-foreground"
      data-module-breadcrumb
      title={t("module.path", props.locale)}
    >
      <span class="sr-only" data-module-tip>
        {t("module.tip", props.locale)}
      </span>
      <button
        type="button"
        class="cs-btn cs-btn--ghost cs-btn--xs shrink-0 px-1.5"
        data-module-tip-support-faq
        title={t("module.tipSupport", props.locale)}
        aria-label={t("module.tipSupport", props.locale)}
        onClick={() => props.onOpenSupport(hierarchySupportTopic())}
      >
        ?
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--ghost cs-btn--sm shrink-0 px-1.5"
        data-module-up
        aria-label={t("module.up", props.locale)}
        title={t("module.tip", props.locale)}
        onClick={() =>
          props.onSelectCircuit(
            parentModuleId(props.moduleStack, props.circuits[0]?.id ?? props.circuitId),
          )
        }
      >
        ← {t("module.up", props.locale)}
      </button>
      <For each={props.moduleStack}>
        {(id) => (
          <button
            type="button"
            class="truncate rounded px-1 hover:bg-accent hover:text-foreground"
            data-module-crumb={id}
            onClick={() => props.onSelectCircuit(id)}
          >
            {name(id)} <span class="opacity-40"> /</span>
          </button>
        )}
      </For>
      <span class="truncate font-600 text-foreground/90">
        {currentCircuitLabel(props.circuits, props.circuitId, props.circuitName)}
      </span>
    </div>
  );
}
