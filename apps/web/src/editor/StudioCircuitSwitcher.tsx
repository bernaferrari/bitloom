import { For, Show } from "solid-js";
import LucidePlus from "lucide-solid/icons/plus";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { StudioCircuitBreadcrumb } from "./StudioCircuitBreadcrumb";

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
  return (
    <div class="flex min-w-0 shrink items-center gap-1">
      <select
        class="cs-topbar-identity min-w-0 max-w-[11rem] truncate rounded-lg border-0 bg-transparent px-2 text-[13px] font-semibold tracking-normal outline-none hover:bg-accent"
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
        <StudioCircuitBreadcrumb {...props} />
      </Show>
      <button
        type="button"
        class="cs-rail-btn cs-topbar-icon"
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
