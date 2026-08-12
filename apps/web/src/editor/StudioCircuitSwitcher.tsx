import { For, Show } from "solid-js";
import { LucidePlus } from "lucide-solid";
import { t, type LocaleId } from "../lib/i18n";

export type StudioCircuitSwitcherProps = Readonly<{
  locale: LocaleId;
  circuitId: string;
  circuitName: string;
  circuits: readonly { id: string; name: string }[];
  moduleStack: readonly string[];
  onSelectCircuit: (circuitId: string) => void;
  onOpenSupport: (topic: string) => void;
  onCreateCircuit: () => void;
}>;

/** Circuit selector and hierarchy breadcrumbs for the top workspace chrome. */
export function StudioCircuitSwitcher(props: StudioCircuitSwitcherProps) {
  const circuitName = (id: string) =>
    props.circuits.find((circuit) => circuit.id === id)?.name ?? id;
  return (
    <div class="flex min-w-0 shrink items-center gap-1">
      <select
        class="h-8 min-w-0 max-w-[11rem] truncate rounded-lg border-0 bg-transparent px-2 text-[13px] font-semibold tracking-normal outline-none hover:bg-accent"
        value={props.circuitId}
        onChange={(event) => props.onSelectCircuit(event.currentTarget.value)}
        title={t("chrome.switchCircuit", props.locale)}
        aria-label={t("chrome.switchCircuit", props.locale)}
        data-circuit-switch
      >
        <For each={props.circuits}>
          {(circuit) => <option value={circuit.id}>{circuit.name}</option>}
        </For>
      </select>
      <Show when={props.moduleStack.length > 0}>
        <div
          class="ml-1 flex max-w-[14rem] items-center gap-0.5 overflow-hidden text-[12px] text-muted-foreground"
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
            onClick={() => props.onOpenSupport("hierarchy")}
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
                props.moduleStack[props.moduleStack.length - 2] ??
                  props.circuits[0]?.id ??
                  props.circuitId,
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
                {circuitName(id)} <span class="opacity-40"> /</span>
              </button>
            )}
          </For>
          <span class="truncate font-600 text-foreground/90">
            {circuitName(props.circuitId) || props.circuitName}
          </span>
        </div>
      </Show>
      <button
        type="button"
        class="cs-rail-btn size-7"
        data-new-circuit
        title={t("chrome.newCircuit", props.locale)}
        aria-label={t("chrome.newCircuit", props.locale)}
        onClick={props.onCreateCircuit}
      >
        <LucidePlus size={16} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}
