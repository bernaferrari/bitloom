import { Show, type JSX } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { LabCoachDockChrome } from "./LabCoachDockChrome";
import { LabCoachDockEarlyMid } from "./LabCoachDockEarlyMid";
import { LabCoachDockSeqPathAlu } from "./LabCoachDockSeqPathAlu";
import { labCoachDockVisible, labCoachShowApply } from "./labCoachDockBodyModel";
import type { LabCoachDockSnapshots } from "./labCoachDockSnapshots";
import type { LabCoachDockState } from "./labCoachDockState";
import type { createLabCoachDockTabs } from "./labCoachDockTabs";

export function LabCoachDockBody(p: {
  s: LabCoachDockState;
  n: LabCoachDockSnapshots;
  tabs: ReturnType<typeof createLabCoachDockTabs>;
  locale: () => LocaleId;
  faceLiving: (s: string) => string;
  status: (msg: string) => void;
  missionId: string | null | undefined;
  onApplyBoard: (() => void) | undefined;
  allowed: () => boolean;
}): JSX.Element {
  const s = p.s;
  const tabs = p.tabs;
  return (
    <Show when={labCoachDockVisible(p.allowed(), tabs.labCoachTabs().length)}>
      <div
        class="pointer-events-auto absolute bottom-3 left-3 z-30 max-w-[min(22rem,92vw)]"
        data-lab-coach-dock
      >
        <div class="rounded-lg border border-border/60 bg-background/90 p-1.5 shadow-lg backdrop-blur">
          <LabCoachDockChrome
            locale={p.locale()}
            status={p.status}
            expanded={s.labCoachExpanded}
            setExpanded={s.setLabCoachExpanded}
            domains={tabs.labCoachDomains}
            domainFilter={s.labCoachDomainFilter}
            setDomainFilter={s.setLabCoachDomainFilter}
            tabs={tabs.labCoachTabs}
            tabsVisible={tabs.labCoachTabsVisible}
            tab={s.labCoachTab}
            setTab={s.setLabCoachTab}
            showApply={labCoachShowApply(p.onApplyBoard, p.missionId)}
            onApply={p.onApplyBoard}
          />
          <LabCoachDockEarlyMid
            s={s}
            n={p.n}
            locale={p.locale}
            faceLiving={p.faceLiving}
            status={p.status}
            missionId={p.missionId}
          />
          <LabCoachDockSeqPathAlu
            s={s}
            n={p.n}
            locale={p.locale}
            faceLiving={p.faceLiving}
            status={p.status}
            missionId={p.missionId}
          />
        </div>
      </div>
    </Show>
  );
}
