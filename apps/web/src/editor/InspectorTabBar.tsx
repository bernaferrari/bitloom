import { For } from "solid-js";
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

  return (
    <div class="flex h-11 items-center gap-1 px-2 pt-1">
      <div class="contents" role="tablist">
        <For each={props.tabs}>
          {(tab) => (
            <button
              type="button"
              class="cs-tab"
              role="tab"
              id={`${idPrefix()}-tab-${tab.id}`}
              aria-controls={`${idPrefix()}-panel-${tab.id}`}
              aria-selected={props.active === tab.id}
              tabIndex={props.active === tab.id ? 0 : -1}
              data-inspector
              data-focus-clamp-tabs={props.focusClamped ? "1" : "0"}
              focus-clamp-tabs-tab={tab.id}
              ref={(element) => tabRefs.set(tab.id, element)}
              onClick={() => props.onSelect(tab.id)}
              onKeyDown={(event) =>
                handleTabKeyDown({
                  event,
                  tabs: props.tabs.map((entry) => entry.id),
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
