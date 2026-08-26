import { configuredLocale, type LocaleId } from "../lib/i18n";
import { createMemo } from "solid-js";
import type { CmosNetwork, Fet } from "../lib/implementationDepth";
import { evalCmosCell } from "../lib/implementationDepth";
import { cmosCanvasHeight, cmosCanvasWidth, cmosDefaultStim } from "./cmosNetworkCanvasModel";
import { CmosNetworkChrome } from "./CmosNetworkChrome";
import { CmosNetworkSvg } from "./CmosNetworkSvg";

/**
 * Teaching schematic of a static CMOS cell (not SPICE geometry).
 */
export function CmosNetworkCanvas(props: {
  cell: CmosNetwork;
  stim?: Record<string, "0" | "1">;
  fets?: Fet[];
  width?: number;
  height?: number;
}) {
  const localeId = () => configuredLocale() as LocaleId;
  const w = () => cmosCanvasWidth(props.width);
  const h = () => cmosCanvasHeight(props.height);
  const fets = () => props.fets ?? props.cell.fets;
  const yVal = createMemo(() => evalCmosCell(props.cell, props.stim ?? cmosDefaultStim()));
  return (
    <div class="space-y-1" data-cmos-network>
      <CmosNetworkChrome locale={localeId()} />
      <CmosNetworkSvg
        locale={localeId()}
        cell={props.cell}
        stim={props.stim}
        fets={fets()}
        width={w()}
        height={h()}
        yVal={yVal()}
      />
    </div>
  );
}
