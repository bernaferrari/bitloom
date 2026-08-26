import { Show } from "solid-js";
import { configuredLocale } from "../lib/i18n";
import { type ImplementationLevel, levelsAvailableForType } from "../lib/implementationDepth";
import { CmosForgeNetwork } from "./CmosForgeNetwork";
import { CmosForgeElaborate } from "./CmosForgeElaborate";
import { CmosForgeHeader } from "./CmosForgeHeader";
import { CmosForgeStaticTable } from "./CmosForgeStaticTable";
import { createCmosForgeState } from "./cmosForgeState";

export function CmosForgePanel(props: {
  typeId: string;
  label?: string;
  code?: string;
  level: ImplementationLevel;
  onLevel: (l: ImplementationLevel) => void;
  onElaboratePlace?: (expr: "not" | "and" | "or" | "nand" | "nor" | "xor" | "xnor") => void;
  minispecSrc?: string;
  onMinispecPlace?: (src: string) => void;
  onCodeToCircuit?: (src: string) => void;
  onAluBitPlace?: () => void;
}) {
  const localeId = () => configuredLocale();
  const s = createCmosForgeState({
    typeId: () => props.typeId,
    level: () => props.level,
    code: () => props.code,
  });

  return (
    <div class="space-y-3" data-cmos-forge="1">
      <CmosForgeHeader
        locale={localeId()}
        level={props.level}
        available={levelsAvailableForType(props.typeId)}
        onLevel={props.onLevel}
      />
      <Show when={props.level === "boolean" || props.level === "gate"}>
        <CmosForgeElaborate
          locale={localeId()}
          exprKind={s.exprKind()}
          setExprKind={s.setExprKind}
          elab={s.elab()}
          pushed={s.pushed()}
          code={props.code}
          {...(props.onElaboratePlace ? { onElaboratePlace: props.onElaboratePlace } : {})}
          {...(props.onCodeToCircuit ? { onCodeToCircuit: props.onCodeToCircuit } : {})}
          {...(props.onAluBitPlace ? { onAluBitPlace: props.onAluBitPlace } : {})}
          {...(props.onMinispecPlace ? { onMinispecPlace: props.onMinispecPlace } : {})}
        />
      </Show>
      <Show when={props.level === "cmos" && s.activeCell()}>
        {(c) => (
          <CmosForgeNetwork
            cell={c()}
            stimA={s.stimA()}
            stimB={s.stimB()}
            y={s.y()}
            check={s.check()}
            customFets={s.customFets()}
            onStimA={s.setStimA}
            onStimB={s.setStimB}
            onCustomFets={s.setCustomFets}
          />
        )}
      </Show>
      <CmosForgeStaticTable locale={localeId()} />
    </div>
  );
}
