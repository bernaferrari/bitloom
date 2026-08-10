import { For } from "solid-js";

export interface InspectorTabBarProps<T extends string> {
  tabs: readonly { id: T; label: string }[];
  active: T;
  focusClamped: boolean;
  collapseTitle: string;
  collapseLabel: string;
  onSelect: (id: T) => void;
  onCollapse: () => void;
}

export function InspectorTabBar<T extends string>(props: InspectorTabBarProps<T>) {
  return (
    <div class="flex h-11 items-center gap-1 px-2 pt-1">
      <div class="contents" role="tablist">
        <For each={props.tabs}>
          {(tab) => (
            <button
              type="button"
              class="cs-tab"
              role="tab"
              aria-selected={props.active === tab.id}
              data-inspector
              data-focus-clamp-tabs={props.focusClamped ? "1" : "0"}
              focus-clamp-tabs-tab={tab.id}
              onClick={() => props.onSelect(tab.id)}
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
