import { For, Show } from "solid-js";
import { t, configuredLocale } from "../lib/i18n";
import { estimateAreaDelay } from "../lib/minispec";
import type { BooleanNetwork } from "../lib/implementationDepth";
import { pushGatesTowardCmos } from "../lib/implementationDepth";
import { cmosAreaDelayLine, cmosGateChain } from "./cmosForgeModel";

export function CmosForgeElabPreview(props: {
  elab: BooleanNetwork | null;
  pushed: ReturnType<typeof pushGatesTowardCmos> | null;
}) {
  return (
    <>
      <Show when={props.elab}>
        {(e) => {
          const ad = () => estimateAreaDelay(e());
          return (
            <div class="mt-2 font-mono text-[12px] text-foreground/90">
              {e().expr}
              <div class="mt-1 text-muted-foreground">
                gates: {cmosGateChain(e().gates, " → ")}
              </div>
              <div class="mt-1 text-[12px] text-violet-200/80">{cmosAreaDelayLine(ad())}</div>
            </div>
          );
        }}
      </Show>
      <Show when={props.pushed}>
        {(p) => (
          <div class="mt-2 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2 py-1.5 text-[12px]">
            <div class="font-600 text-violet-100/90">{t("cmos.push", configuredLocale())}</div>
            <div class="mt-0.5 text-muted-foreground">
              {cmosGateChain(p().net.gates, " + ")}
            </div>
            <For each={p().warnings}>{(w) => <div class="mt-0.5 text-[12px] text-amber-100/80">{w}</div>}</For>
          </div>
        )}
      </Show>
    </>
  );
}
