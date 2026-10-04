import { For, Show } from "solid-js";
import { uiText as t, configuredLocale } from "../lib/i18n";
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
            <div class="mt-2 font-mono text-xs text-foreground/90">
              {e().expr}
              <div class="mt-1 text-muted-foreground">gates: {cmosGateChain(e().gates, " → ")}</div>
              <div class="mt-1 text-xs text-muted-foreground">{cmosAreaDelayLine(ad())}</div>
            </div>
          );
        }}
      </Show>
      <Show when={props.pushed}>
        {(p) => (
          <div class="mt-2 rounded-lg border border-accent/25 bg-accent/10 px-2 py-1.5 text-xs">
            <div class="font-600 text-muted-foreground">{t("cmos.push", configuredLocale())}</div>
            <div class="mt-0.5 text-muted-foreground">{cmosGateChain(p().net.gates, " + ")}</div>
            <For each={p().warnings}>
              {(w) => <div class="mt-0.5 text-xs text-foreground">{w}</div>}
            </For>
          </div>
        )}
      </Show>
    </>
  );
}
