import { For } from "solid-js";
import { Button } from "@signal-foundry/ui";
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
            class="rounded-lg border border-dashed border-border/60 px-2 py-2 text-xs text-muted-foreground"
            data-why-empty
          >
            {t("why.empty", props.locale)}
            <span class="mt-1 block text-xs leading-snug opacity-90" data-why-empty-tip>
              {t("why.emptyTip", props.locale)}
            </span>
            <div class="mt-1 grid">
              <Button
                variant="ghost"
                size="md"
                data-why-empty-tip-support-faq
                onClick={props.onOpenSupport}
              >
                <span class="whitespace-normal">{t("why.emptySupport", props.locale)}</span>
              </Button>
            </div>
          </li>
        }
      >
        {(probe) => (
          <li class="grid min-w-0">
            <Button
              variant="ghost"
              size="md"
              data-why-probe={probe.name}
              title={`${probe.name} = ${probe.val}`}
              onClick={() => props.onInspectNode(probe.node)}
            >
              <span class="flex w-full min-w-0 items-center justify-between gap-2 text-left">
                <span class="min-w-0 truncate">{probe.name}</span>
                <span
                  class="cs-probe-val max-w-32 shrink-0 truncate font-mono tabular-nums"
                  data-v={String(probe.val)}
                >
                  {probe.val}
                </span>
              </span>
            </Button>
          </li>
        )}
      </For>
    </ul>
  );
}
