import { For, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { Fet } from "../lib/implementationDepth";
import { appendDefaultFet, toggleFetField } from "./cmosForgeModel";
import { cloneFets } from "./cmosForgeNetworkModel";

export function CmosForgeNetworkEditor(props: {
  locale: LocaleId;
  fets: readonly Fet[];
  customFets: Fet[] | null;
  onCustomFets: (fets: Fet[] | null) => void;
}) {
  return (
    <>
      <button
        type="button"
        class="cs-btn cs-btn--ghost cs-btn--sm mt-2 w-full"
        onClick={() => props.onCustomFets(cloneFets(props.fets))}
      >
        {t("cmos.editFetList", props.locale)}
      </button>
      <Show when={props.customFets}>
        {(fets) => (
          <div class="mt-2 space-y-1 rounded-lg border border-border/50 p-2">
            <For each={fets()}>
              {(f, i) => (
                <div class="flex flex-wrap items-center gap-1 font-mono text-[12px]">
                  <select
                    class="cs-fig-input max-w-[4.5rem]"
                    value={f.kind}
                    onChange={(e) =>
                      props.onCustomFets(toggleFetField(fets(), i(), "kind", e.currentTarget.value))
                    }
                  >
                    <option value="pmos">pMOS</option>
                    <option value="nmos">nMOS</option>
                  </select>
                  <span>g=</span>
                  <input
                    class="cs-fig-input max-w-[3rem]"
                    value={f.gate}
                    onInput={(e) =>
                      props.onCustomFets(toggleFetField(fets(), i(), "gate", e.currentTarget.value))
                    }
                  />
                  <input
                    class="cs-fig-input max-w-[3rem]"
                    value={f.a}
                    onInput={(e) =>
                      props.onCustomFets(toggleFetField(fets(), i(), "a", e.currentTarget.value))
                    }
                  />
                  <span>—</span>
                  <input
                    class="cs-fig-input max-w-[3rem]"
                    value={f.b}
                    onInput={(e) =>
                      props.onCustomFets(toggleFetField(fets(), i(), "b", e.currentTarget.value))
                    }
                  />
                </div>
              )}
            </For>
            <button
              type="button"
              class="text-[12px] text-primary"
              onClick={() => props.onCustomFets(appendDefaultFet(fets() ?? []))}
            >
              {t("cmos.addFet", props.locale)}
            </button>
          </div>
        )}
      </Show>
    </>
  );
}
