import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export type WhyProbeRow = { node: string; name: string; val: string };

export function WhyPanelProbes(props: {
  locale: LocaleId;
  probes: readonly WhyProbeRow[];
  onInspectNode: (node: string) => void;
  onOpenSupport: () => void;
}) {
  return (
    <ul class="space-y-0.5" data-why-probes>
      <For
        each={props.probes}
        fallback={
          <li
            class="rounded-lg border border-dashed border-border/60 px-2 py-2 text-[12px] text-muted-foreground"
            data-why-empty
          >
            {t("why.empty", props.locale)}
            <span class="mt-1 block text-[12px] leading-snug opacity-90" data-why-empty-tip>
              {t("why.emptyTip", props.locale)}
            </span>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1 w-full"
              data-why-empty-tip-support-faq
              onClick={props.onOpenSupport}
            >
              {t("why.emptySupport", props.locale)}
            </button>
          </li>
        }
      >
        {(probe) => (
          <li class="cs-probe-row grid grid-cols-[1fr_auto] items-center gap-2">
            <button
              type="button"
              class="truncate text-left text-[12px] hover:text-primary"
              data-why-probe={probe.name}
              onClick={() => props.onInspectNode(probe.node)}
            >
              {probe.name}
            </button>
            <span class="cs-probe-val font-mono" data-v={String(probe.val)}>
              {probe.val}
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}
