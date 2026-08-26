import type { JSX } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { LabCoachEarlyPanels } from "./LabCoachEarlyPanels";
import { LabCoachMidPanels } from "./LabCoachMidPanels";
import type { LabCoachDockSnapshots } from "./labCoachDockSnapshots";
import type { LabCoachDockState } from "./labCoachDockState";

export function LabCoachDockEarlyMid(p: {
  s: LabCoachDockState;
  n: LabCoachDockSnapshots;
  locale: () => LocaleId;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  missionId: string | null | undefined;
}): JSX.Element {
  const s = p.s;
  const n = p.n;
  return (
    <>
      <LabCoachEarlyPanels
        tab={s.labCoachTab()}
        locale={p.locale()}
        missionId={p.missionId}
        faceLiving={p.faceLiving}
        status={p.status}
        pipeSnap={n.pipeSnap}
        pipeForward={s.pipeForward}
        pipeScenario={s.pipeScenario}
        setPipeForward={s.setPipeForward}
        setPipeScenario={s.setPipeScenario}
        fsmSnap={n.fsmSnap}
        fsmState={s.fsmState}
        fsmInput={s.fsmInput}
        setFsmState={s.setFsmState}
        setFsmY={s.setFsmY}
        setFsmTrace={s.setFsmTrace}
        setFsmInput={s.setFsmInput}
        cacheSnap={n.cacheSnap}
        cacheLines={s.cacheLines}
        cacheStream={s.cacheStream}
        setCacheLines={s.setCacheLines}
        setCacheHits={s.setCacheHits}
        setCacheMisses={s.setCacheMisses}
        setCacheLast={s.setCacheLast}
        setCacheStream={s.setCacheStream}
        bitsSnap={n.bitsSnap}
        bits={s.bits}
        setBits={s.setBits}
        kmapSnap={n.kmapSnap}
        kmapCells={s.kmapCells}
        setKmapCells={s.setKmapCells}
        cmosSnap={n.cmosSnap}
        cmosVin={s.cmosVin}
        setCmosVin={s.setCmosVin}
      />
      <LabCoachMidPanels
        tab={s.labCoachTab()}
        locale={p.locale()}
        faceLiving={p.faceLiving}
        status={p.status}
        rvSnap={n.rvSnap}
        rvDecodeLane={n.rvDecodeLane}
        rvFunct={s.rvFunct}
        rvA={s.rvA}
        rvB={s.rvB}
        rvBranch={s.rvBranch}
        setRvFunct={s.setRvFunct}
        setRvA={s.setRvA}
        setRvB={s.setRvB}
        setRvBranch={s.setRvBranch}
        hsSnap={n.hsSnap}
        hsValid={s.hsValid}
        hsReady={s.hsReady}
        hsTransfers={s.hsTransfers}
        hsStalls={s.hsStalls}
        setHsValid={s.setHsValid}
        setHsReady={s.setHsReady}
        setHsTransfers={s.setHsTransfers}
        setHsStalls={s.setHsStalls}
        setHsNote={s.setHsNote}
        graySnap={n.graySnap}
        setGrayIndex={s.setGrayIndex}
        metaSnap={n.metaSnap}
        metaState={s.metaState}
        setMetaState={s.setMetaState}
        majSnap={n.majSnap}
        majIn={s.majIn}
        setMajIn={s.setMajIn}
        delaySnap={n.delaySnap}
        delayA={s.delayA}
        delayT={s.delayT}
        setDelayA={s.setDelayA}
        setDelayT={s.setDelayT}
        voltSnap={n.voltSnap}
        voltFamily={s.voltFamily}
        voltV={s.voltV}
        setVoltFamily={s.setVoltFamily}
        setVoltV={s.setVoltV}
        claSnap={n.claSnap}
        claA={s.claA}
        claB={s.claB}
        setClaA={s.setClaA}
        setClaB={s.setClaB}
      />
    </>
  );
}
