import { For } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";
import type { Fet } from "../lib/implementationDepth";
import { forgeFetLine } from "./cmosForgeNetworkModel";

export function CmosForgeNetworkLists(props: { locale: LocaleId; fets: readonly Fet[] }) {
  return (
    <div class="mt-2 grid grid-cols-2 gap-2 text-[12px]">
      <div class="rounded-lg border border-sky-500/30 bg-sky-500/10 p-2">
        <div class="font-700 text-sky-100/90">{t("cmos.pmos", props.locale)}</div>
        <For each={props.fets.filter((f) => f.kind === "pmos")}>
          {(f) => (
            <div class="mt-1 font-mono text-muted-foreground">
              {forgeFetLine(f)}
            </div>
          )}
        </For>
      </div>
      <div class="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2">
        <div class="font-700 text-amber-100/90">{t("cmos.nmos", props.locale)}</div>
        <For each={props.fets.filter((f) => f.kind === "nmos")}>
          {(f) => (
            <div class="mt-1 font-mono text-muted-foreground">
              {forgeFetLine(f)}
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
