import {
  labCoachComposeChip,
  labCoachComposeOkAttr,
  labCoachComposeState,
  labCoachNmhVolts,
  labCoachNmlVolts,
  labCoachVinVolts,
  labCoachVoltTitle,
} from "./labCoachTimingView";
import type { LabCoachMidPanelsProps } from "./LabCoachMidPanels";

export function LabCoachVoltLevels(p: LabCoachMidPanelsProps) {
  const snap = p.voltSnap()!;
  return (
    <>
      <div class="mb-0.5 font-650" data-volt-probe>
        {p.faceLiving(labCoachVoltTitle(snap.title))}
        <span class="cs-chip cs-chip--xs ml-1" data-volt-family>
          {snap.family}
        </span>
        <span class="cs-chip cs-chip--xs ml-1" data-volt-class>
          {p.faceLiving(snap.clsLabel)}
        </span>
      </div>
      <div class="mb-0.5 flex flex-wrap gap-1 font-mono text-[12px]" data-volt-levels>
        <span class="cs-chip cs-chip--xs">{labCoachVinVolts(snap.v)}</span>
        <span class="cs-chip cs-chip--xs" data-volt-nml>
          {labCoachNmlVolts(snap.nml)}
        </span>
        <span class="cs-chip cs-chip--xs" data-volt-nmh>
          {labCoachNmhVolts(snap.nmh)}
        </span>
        <span
          class="cs-chip cs-chip--xs"
          data-volt-compose
          data-volt-compose-ok={labCoachComposeOkAttr(snap.composeOk)}
        >
          {labCoachComposeChip(
            p.faceLiving("compose"),
            p.faceLiving(labCoachComposeState(snap.composeOk)),
          )}
        </span>
      </div>
    </>
  );
}
