import { type Accessor, type JSX, type Setter } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import type { CacheLine } from "../lib/cacheCoach";
import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { LabCoachCacheView } from "./LabCoachCacheView";
import { LabCoachFsmView } from "./LabCoachFsmView";
import { snapCache, snapFsm } from "./labCoachSnaps";

export type LabCoachFsmCachePanelsProps = {
  tab: LabCoachTabId;
  locale: LocaleId;
  missionId: string | null | undefined;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  fsmSnap: Accessor<ReturnType<typeof snapFsm>>;
  fsmState: Accessor<string>;
  fsmInput: Accessor<"0" | "1">;
  setFsmState: Setter<string>;
  setFsmY: Setter<string>;
  setFsmTrace: Setter<string[]>;
  setFsmInput: Setter<"0" | "1">;
  cacheSnap: Accessor<ReturnType<typeof snapCache>>;
  cacheLines: Accessor<CacheLine[]>;
  cacheStream: Accessor<number>;
  setCacheLines: Setter<CacheLine[]>;
  setCacheHits: Setter<number>;
  setCacheMisses: Setter<number>;
  setCacheLast: Setter<{ addr: number; hit: boolean; index: number; tag: number } | undefined>;
  setCacheStream: Setter<number>;
};

export function LabCoachFsmCachePanels(p: LabCoachFsmCachePanelsProps): JSX.Element {
  return (
    <>
      <LabCoachFsmView
        tab={p.tab}
        locale={p.locale}
        missionId={p.missionId}
        faceLiving={p.faceLiving}
        status={p.status}
        fsmSnap={p.fsmSnap}
        fsmState={p.fsmState}
        fsmInput={p.fsmInput}
        setFsmState={p.setFsmState}
        setFsmY={p.setFsmY}
        setFsmTrace={p.setFsmTrace}
        setFsmInput={p.setFsmInput}
      />
      <LabCoachCacheView
        tab={p.tab}
        locale={p.locale}
        faceLiving={p.faceLiving}
        status={p.status}
        cacheSnap={p.cacheSnap}
        cacheLines={p.cacheLines}
        cacheStream={p.cacheStream}
        setCacheLines={p.setCacheLines}
        setCacheHits={p.setCacheHits}
        setCacheMisses={p.setCacheMisses}
        setCacheLast={p.setCacheLast}
        setCacheStream={p.setCacheStream}
      />
    </>
  );
}
