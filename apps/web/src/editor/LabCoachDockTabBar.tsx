import { For, Show, type Accessor, type Setter } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { labCoachDomain, type LabCoachDomain, type LabCoachTabId } from "../lib/labCoachPolicy";
import { labCoachMoreLabel } from "./labCoachChromeModel";
import { domainLabel as livingDomain, tabLabel as livingTab } from "./labCoachCopy";
import type { LabCoachTab } from "./labCoachTabsModel";

export function LabCoachDockTabs(props: {
  locale: LocaleId;
  expanded: Accessor<boolean>;
  setExpanded: Setter<boolean>;
  domains: Accessor<LabCoachDomain[]>;
  domainFilter: Accessor<LabCoachDomain | null>;
  setDomainFilter: Setter<LabCoachDomain | null>;
  tabs: Accessor<LabCoachTab[]>;
  tabsVisible: Accessor<LabCoachTab[]>;
  tab: Accessor<LabCoachTabId>;
  setTab: Setter<LabCoachTabId>;
}) {
  const domainLabel = (dom: string) => livingDomain(dom, props.locale);
  const tabLabel = (id: string, fallback: string) => livingTab(id, fallback, props.locale);
  return (
    <>
      <Show when={props.expanded() && props.domains().length > 1}>
        <div class="mb-1 flex flex-wrap items-center gap-1" data-lab-coach-domains>
          <button
            type="button"
            class={`cs-chip cs-chip--xs ${props.domainFilter() === null ? "cs-chip--on" : ""}`}
            data-lab-coach-domain-all
            onClick={() => props.setDomainFilter(null)}
          >
            {t("coach.all", props.locale)}
          </button>
          <For each={props.domains()}>
            {(domain) => (
              <button
                type="button"
                class={`cs-chip cs-chip--xs ${props.domainFilter() === domain ? "cs-chip--on" : ""}`}
                data-lab-coach-domain={domain}
                onClick={() => {
                  props.setDomainFilter(domain);
                  const first = props.tabs().find((tab) => labCoachDomain(tab.id) === domain);
                  if (first) props.setTab(first.id);
                }}
              >
                {domainLabel(domain)}
              </button>
            )}
          </For>
        </div>
      </Show>
      <div class="mb-1 flex flex-wrap items-center gap-1" data-lab-coach-tabs>
        <For each={props.tabsVisible()}>
          {(tab) => (
            <button
              type="button"
              class={`cs-chip cs-chip--xs ${props.tab() === tab.id ? "cs-chip--on" : ""}`}
              data-lab-coach-tab={tab.id}
              onClick={() => props.setTab(tab.id)}
            >
              {tabLabel(tab.id, tab.label)}
            </button>
          )}
        </For>
        <Show when={props.tabs().length > 1 || props.expanded()}>
          <button
            type="button"
            class="cs-btn cs-btn--xs"
            data-lab-coach-more
            onClick={() => props.setExpanded((open) => !open)}
          >
            {labCoachMoreLabel(
              props.expanded(),
              props.tabs().length - props.tabsVisible().length,
              props.locale,
            )}
          </button>
        </Show>
      </div>
    </>
  );
}
