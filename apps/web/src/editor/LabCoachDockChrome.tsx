import { Show, type Accessor, type JSX, type Setter } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { LabCoachDomain, LabCoachTabId } from "../lib/labCoachPolicy";
import type { LabCoachTab } from "./labCoachTabsModel";
import { LabCoachDockHeader } from "./LabCoachDockHeader";
import { LabCoachDockTabs } from "./LabCoachDockTabBar";

export type LabCoachDockChromeProps = {
  locale: LocaleId;
  status: (msg: string) => void;
  expanded: Accessor<boolean>;
  setExpanded: Setter<boolean>;
  domains: Accessor<LabCoachDomain[]>;
  domainFilter: Accessor<LabCoachDomain | null>;
  setDomainFilter: Setter<LabCoachDomain | null>;
  tabs: Accessor<LabCoachTab[]>;
  tabsVisible: Accessor<LabCoachTab[]>;
  tab: Accessor<LabCoachTabId>;
  setTab: Setter<LabCoachTabId>;
  showApply: boolean;
  onApply: (() => void) | undefined;
};

export function LabCoachDockChrome(props: LabCoachDockChromeProps): JSX.Element {
  return (
    <>
      <LabCoachDockHeader locale={props.locale} status={props.status} />
      <LabCoachDockTabs
        locale={props.locale}
        expanded={props.expanded}
        setExpanded={props.setExpanded}
        domains={props.domains}
        domainFilter={props.domainFilter}
        setDomainFilter={props.setDomainFilter}
        tabs={props.tabs}
        tabsVisible={props.tabsVisible}
        tab={props.tab}
        setTab={props.setTab}
      />
      <Show when={props.showApply}>
        <div class="mb-1">
          <button
            type="button"
            class="cs-btn cs-btn--xs w-full"
            data-coach-apply
            onClick={() => props.onApply?.()}
          >
            {t("coach.applyLabSeed", props.locale)}
          </button>
        </div>
      </Show>
    </>
  );
}
