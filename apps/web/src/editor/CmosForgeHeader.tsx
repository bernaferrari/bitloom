import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { IMPLEMENTATION_LEVELS, type ImplementationLevel } from "../lib/implementationDepth";
import { cmosForgeSupportTopic, cmosLevelPressed } from "./cmosForgeModel";

export function CmosForgeHeader(props: {
  locale: LocaleId;
  level: ImplementationLevel;
  available: readonly ImplementationLevel[];
  onLevel: (l: ImplementationLevel) => void;
}) {
  return (
    <div>
      <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("cmos.implDepth", props.locale)}
      </div>
      <p class="mt-0.5 text-[12px] leading-snug text-muted-foreground" data-cmos-forge-help>
        {t("cmos.samePartDetail", props.locale)}
      </p>
      <p class="mt-1 text-[12px] leading-snug text-muted-foreground" data-cmos-forge-tip>
        {t("cmos.forgeTip", props.locale)}
      </p>
      <button
        type="button"
        class="cs-btn cs-btn--xs mt-1.5 w-full"
        data-cmos-forge-support-faq
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("cs:open-support", { detail: { topic: cmosForgeSupportTopic() } }),
          );
        }}
      >
        {t("cmos.forgeSupport", props.locale)}
      </button>
      <div class="mt-2 flex flex-wrap gap-1">
        <For each={IMPLEMENTATION_LEVELS.filter((l) => props.available.includes(l.id))}>
          {(l) => (
            <button
              type="button"
              class="rounded-lg border px-2 py-1 text-[12px] font-600"
              data-cmos-level={l.id}
              aria-pressed={cmosLevelPressed(props.level, l.id)}
              classList={{
                "border-primary/50 bg-primary/15 text-foreground": cmosLevelPressed(
                  props.level,
                  l.id,
                ),
                "border-border/70 text-muted-foreground hover:bg-muted/40": !cmosLevelPressed(
                  props.level,
                  l.id,
                ),
              }}
              onClick={() => props.onLevel(l.id)}
            >
              {l.short}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
