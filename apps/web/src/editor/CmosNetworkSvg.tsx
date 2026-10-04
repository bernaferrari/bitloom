import type { LocaleId } from "../lib/i18n";
import type { CmosNetwork, Fet } from "../lib/implementationDepth";
import { CmosNetworkFets } from "./CmosNetworkFets";
import { CmosNetworkRails } from "./CmosNetworkRails";

export function CmosNetworkSvg(props: {
  locale: LocaleId;
  cell: CmosNetwork;
  stim?: Record<string, "0" | "1"> | undefined;
  fets: Fet[];
  width: number;
  height: number;
  yVal: "0" | "1" | "Z" | "X" | string;
}) {
  return (
    <svg
      viewBox={`0 0 ${props.width} ${props.height}`}
      class="w-full rounded-xl border border-border/60 bg-foreground"
      data-cmos-canvas="1"
    >
      <CmosNetworkRails
        locale={props.locale}
        cell={props.cell}
        stim={props.stim}
        width={props.width}
        height={props.height}
        yVal={props.yVal}
      />
      <CmosNetworkFets
        stim={props.stim}
        fets={props.fets}
        width={props.width}
        height={props.height}
      />
    </svg>
  );
}
