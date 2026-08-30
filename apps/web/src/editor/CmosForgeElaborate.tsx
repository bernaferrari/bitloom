import { For } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { BooleanNetwork } from "../lib/implementationDepth";
import { pushGatesTowardCmos } from "../lib/implementationDepth";
import { CMOS_EXPR_KINDS, type CmosExprKind } from "./cmosForgeModel";
import { CmosForgeElabPreview } from "./CmosForgeElabPreview";
import { CmosForgeMinispec } from "./CmosForgeMinispec";

export function CmosForgeElaborate(props: {
  locale: LocaleId;
  exprKind: CmosExprKind;
  setExprKind: (k: CmosExprKind) => void;
  elab: BooleanNetwork | null;
  pushed: ReturnType<typeof pushGatesTowardCmos> | null;
  code?: string | undefined;
  onElaboratePlace?: (expr: CmosExprKind) => void;
  onCodeToCircuit?: (src: string) => void;
  onAluBitPlace?: () => void;
  onMinispecPlace?: (src: string) => void;
}) {
  return (
    <div class="rounded-xl border border-border/70 bg-background/40 p-2.5">
      <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-muted-foreground">
        {t("cmos.elaborate", props.locale)}
      </div>
      <div class="mt-1.5 flex flex-wrap gap-1">
        <For each={CMOS_EXPR_KINDS}>
          {(k) => (
            <button
              type="button"
              class="rounded-md border border-border/60 px-1.5 py-0.5 font-mono text-[12px]"
              data-cmos-expr={k}
              classList={{ "bg-muted/60": props.exprKind === k }}
              onClick={() => props.setExprKind(k)}
            >
              {k}
            </button>
          )}
        </For>
      </div>
      <CmosForgeElabPreview elab={props.elab} pushed={props.pushed} />
      <CmosForgeMinispec
        locale={props.locale}
        exprKind={props.exprKind}
        code={props.code}
        {...(props.onElaboratePlace ? { onElaboratePlace: props.onElaboratePlace } : {})}
        {...(props.onCodeToCircuit ? { onCodeToCircuit: props.onCodeToCircuit } : {})}
        {...(props.onAluBitPlace ? { onAluBitPlace: props.onAluBitPlace } : {})}
        {...(props.onMinispecPlace ? { onMinispecPlace: props.onMinispecPlace } : {})}
      />
    </div>
  );
}
