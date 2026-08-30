import { For, Show } from "solid-js";
import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import { elaborateMinispec, MINISPEC_EXAMPLES } from "../lib/minispec";
import { type CmosExprKind, cmosMinispecFirstLine, codeToCircuitSource } from "./cmosForgeModel";

export function CmosForgeMinispec(props: {
  locale: LocaleId;
  exprKind: CmosExprKind;
  code?: string | undefined;
  onElaboratePlace?: (expr: CmosExprKind) => void;
  onCodeToCircuit?: (src: string) => void;
  onAluBitPlace?: () => void;
  onMinispecPlace?: (src: string) => void;
}) {
  return (
    <>
      <Show when={props.onElaboratePlace}>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          onClick={() => props.onElaboratePlace?.(props.exprKind)}
        >
          {t("cmos.placeElaborated", props.locale)}
        </button>
      </Show>
      <Show when={props.onCodeToCircuit}>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-1.5 w-full"
          data-code-to-circuit
          onClick={() => props.onCodeToCircuit?.(codeToCircuitSource(props.code, props.exprKind))}
        >
          {t("cmos.codeToCircuit", props.locale)}
        </button>
      </Show>
      <Show when={props.onAluBitPlace}>
        <button
          type="button"
          class="cs-btn cs-btn--ghost cs-btn--sm mt-1.5 w-full"
          onClick={() => props.onAluBitPlace?.()}
        >
          {t("cmos.nestAlu", props.locale)}
        </button>
      </Show>
      <div class="mt-2">
        <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
          {t("cmos.minispec", configuredLocale())}
        </div>
        <For each={MINISPEC_EXAMPLES}>
          {(ex) => (
            <button
              type="button"
              class="mt-1 w-full rounded-lg border border-border/50 px-2 py-1 text-left font-mono text-[12px] text-muted-foreground hover:bg-muted/30"
              onClick={() => {
                const r = elaborateMinispec(ex);
                if (r && props.onMinispecPlace) props.onMinispecPlace(ex);
              }}
            >
              {cmosMinispecFirstLine(ex)}
            </button>
          )}
        </For>
      </div>
    </>
  );
}
