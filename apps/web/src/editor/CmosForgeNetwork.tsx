import { configuredLocale } from "../lib/i18n";
import type { CmosCheck, CmosNetwork, Fet } from "../lib/implementationDepth";
import { CmosNetworkCanvas } from "./CmosNetworkCanvas";
import { forgeStimInputs } from "./cmosForgeModel";
import { forgeFetCountLabel, forgeHeading } from "./cmosForgeNetworkModel";
import { CmosForgeNetworkEditor } from "./CmosForgeNetworkEditor";
import { CmosForgeNetworkLists } from "./CmosForgeNetworkLists";
import { CmosForgeNetworkStim } from "./CmosForgeNetworkStim";

export function CmosForgeNetwork(props: {
  cell: CmosNetwork;
  stimA: "0" | "1";
  stimB: "0" | "1";
  y: string;
  check: CmosCheck | null;
  customFets: Fet[] | null;
  onStimA: (v: "0" | "1") => void;
  onStimB: (v: "0" | "1") => void;
  onCustomFets: (fets: Fet[] | null) => void;
}) {
  const localeId = () => configuredLocale();
  const c = () => props.cell;
  return (
    <div class="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-2.5" data-cmos-network>
      <div class="flex items-center justify-between gap-2">
        <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-emerald-200/90">
          {forgeHeading(c().title)}
        </div>
        <span class="font-mono text-[12px] text-muted-foreground">
          {forgeFetCountLabel(c().fetCount)}
        </span>
      </div>
      <div class="mt-2">
        <CmosNetworkCanvas
          cell={c()}
          stim={forgeStimInputs(c().inputs, props.stimA, props.stimB)}
          {...(props.customFets ? { fets: props.customFets } : {})}
        />
      </div>
      <CmosForgeNetworkLists locale={localeId()} fets={c().fets} />
      <CmosForgeNetworkStim
        locale={localeId()}
        inputs={c().inputs}
        stimA={props.stimA}
        stimB={props.stimB}
        y={props.y}
        check={props.check}
        notes={c().notes}
        onStimA={props.onStimA}
        onStimB={props.onStimB}
      />
      <CmosForgeNetworkEditor
        locale={localeId()}
        fets={c().fets}
        customFets={props.customFets}
        onCustomFets={props.onCustomFets}
      />
    </div>
  );
}
