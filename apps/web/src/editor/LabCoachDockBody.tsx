import { Show, type JSX } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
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
      <details class="cs-lab-coach-disclosure" data-lab-coach-dock>
        <summary data-lab-coach-summary>{t("coach.dockTitle", p.locale())}</summary>
        <div class="cs-lab-coach-surface">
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
      </details>
    </Show>
  );
}
