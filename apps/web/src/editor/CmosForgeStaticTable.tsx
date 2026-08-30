import { For } from "solid-js";
import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import { canBeSingleStaticCmosCopy } from "../lib/implementationDepth";
import { CMOS_STATIC_FNS } from "./cmosForgeModel";

export function CmosForgeStaticTable(props: { locale: LocaleId }) {
  return (
    <div class="rounded-xl border border-border/60 bg-background/30 p-2.5 text-[12px]">
      <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("cmos.singleStatic", props.locale)}
      </div>
      <For each={CMOS_STATIC_FNS}>
        {(fn) => {
          const r = canBeSingleStaticCmosCopy(fn, configuredLocale());
          return (
            <div class="mt-1 flex gap-2 border-t border-border/40 py-1">
              <span class="w-10 font-mono font-600">{fn}</span>
              <span classList={{ "text-emerald-300/90": r.ok, "text-amber-200/80": !r.ok }}>
                {r.yesNo}
              </span>
              <span class="text-muted-foreground">{r.reason}</span>
            </div>
          );
        }}
      </For>
    </div>
  );
}
