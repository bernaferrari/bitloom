import {
  labCoachCmosTitle,
  labCoachFetLabel,
  labCoachNmhLabel,
  labCoachNmlLabel,
  labCoachNmosChip,
  labCoachPmosChip,
  labCoachRegionIn,
  labCoachRegionOut,
  labCoachVinLabel,
  labCoachVoutLabel,
  labCoachYLogic,
} from "./labCoachEarlyView";
import type { LabCoachEarlyPanelsProps } from "./LabCoachEarlyPanels";

export function LabCoachCmosLevels(p: LabCoachEarlyPanelsProps) {
  const snap = p.cmosSnap()!;
  return (
    <>
      <div class="mb-0.5 font-650">
        {p.faceLiving(labCoachCmosTitle(snap.title))}
        <span class="cs-chip cs-chip--xs ml-1" data-cmos-y>
          {labCoachYLogic(snap.yLogic)}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-cmos-levels>
        <span class="cs-chip cs-chip--xs" data-cmos-vin>
          {labCoachVinLabel(snap.vinLabel)}
        </span>
        <span class="cs-chip cs-chip--xs" data-cmos-vout>
          {labCoachVoutLabel(snap.voutLabel)}
        </span>
        <span class="cs-chip cs-chip--xs" data-cmos-region-in>
          {labCoachRegionIn(snap.regionIn)}
        </span>
        <span class="cs-chip cs-chip--xs" data-cmos-region-out>
          {labCoachRegionOut(snap.regionOut)}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 text-[12px]" data-cmos-fets>
        <span class="cs-chip cs-chip--xs" data-cmos-pmos>
          {labCoachPmosChip(p.faceLiving(labCoachFetLabel(snap.pmosOn)))}
        </span>
        <span class="cs-chip cs-chip--xs" data-cmos-nmos>
          {labCoachNmosChip(p.faceLiving(labCoachFetLabel(snap.nmosOn)))}
        </span>
        <span class="cs-chip cs-chip--xs" data-cmos-path-chip>
          {snap.path}
        </span>
        <span class="cs-chip cs-chip--xs" data-cmos-nml>
          {labCoachNmlLabel(snap.noiseMarginLow)}
        </span>
        <span class="cs-chip cs-chip--xs" data-cmos-nmh>
          {labCoachNmhLabel(snap.noiseMarginHigh)}
        </span>
      </div>
    </>
  );
}
