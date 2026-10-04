import { For, Show } from "solid-js";
import { handleTabKeyDown } from "./tabKeyboard";

export interface InspectorTabBarProps<T extends string> {
  tabs: readonly { id: T; label: string }[];
  active: T;
  focusClamped: boolean;
  collapseTitle: string;
  collapseLabel: string;
  onSelect: (id: T) => void;
  onCollapse: () => void;
  idPrefix?: string;
}

export function InspectorTabBar<T extends string>(props: InspectorTabBarProps<T>) {
  const tabRefs = new Map<T, HTMLButtonElement>();
  const idPrefix = () => props.idPrefix ?? "design-rail";
  const primaryTabs = () =>
    props.tabs.some((tab) => tab.id === "props")
      ? props.tabs.filter((tab) => tab.id === "props" || tab.id === "code")
      : props.tabs;
  const tools = () => props.tabs.filter((tab) => !primaryTabs().includes(tab));
  const activeTool = () => tools().find((tab) => tab.id === props.active);

  return (
    <div class="cs-inspector-nav flex min-w-0 items-center gap-1 px-2">
      <div class="cs-inspector-tabs" role="tablist">
        <For each={primaryTabs()}>
          {(tab) => (
            <button
              type="button"
              class="cs-tab"
              role="tab"
              id={`${idPrefix()}-tab-${tab.id}`}
              aria-selected={props.active === tab.id}
              tabIndex={
                props.active === tab.id || (activeTool() && tab.id === primaryTabs()[0]?.id)
                  ? 0
                  : -1
              }
              data-inspector
              data-focus-clamp-tabs={props.focusClamped ? "1" : "0"}
              focus-clamp-tabs-tab={tab.id}
              ref={(element) => tabRefs.set(tab.id, element)}
              onClick={() => props.onSelect(tab.id)}
              onKeyDown={(event) =>
                handleTabKeyDown({
                  event,
                  tabs: primaryTabs().map((entry) => entry.id),
                  current: tab.id,
                  onSelect: props.onSelect,
                  focusTab: (id) => tabRefs.get(id)?.focus(),
                })
              }
            >
              {tab.label}
            </button>
          )}
        </For>
      </div>
      <Show when={tools().length}>
        <select
          class="cs-inspector-tools"
          aria-label="Workspace tools"
          value={activeTool()?.id ?? ""}
          onChange={(event) => {
            const tool = tools().find((tab) => tab.id === event.currentTarget.value);
            if (tool) props.onSelect(tool.id);
          }}
        >
          <option value="" disabled>
            Tools
          </option>
          <For each={tools()}>{(tab) => <option value={tab.id}>{tab.label}</option>}</For>
        </select>
      </Show>
      <button
        type="button"
        class="cs-rail-btn size-8 shrink-0"
        title={props.collapseTitle}
        aria-label={props.collapseLabel}
        onClick={props.onCollapse}
      >
        <svg
          viewBox="0 0 24 24"
          class="size-3.5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
        >
          <path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
  );
}
