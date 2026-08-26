export type TabOrientation = "horizontal" | "vertical";

type TabKeyboardOptions<T extends string> = {
  event: KeyboardEvent;
  tabs: readonly T[];
  current: T;
  orientation?: TabOrientation;
  onSelect: (tab: T) => void;
  focusTab: (tab: T) => void;
};

export function handleTabKeyDown<T extends string>(options: TabKeyboardOptions<T>): boolean {
  const { event, tabs, current, onSelect, focusTab } = options;
  if (tabs.length === 0 || event.altKey || event.ctrlKey || event.metaKey) return false;

  const currentIndex = Math.max(0, tabs.indexOf(current));
  const orientation = options.orientation ?? "horizontal";
  let nextIndex: number | null = null;

  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = tabs.length - 1;
  if (orientation === "horizontal" && event.key === "ArrowLeft") {
    nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  }
  if (orientation === "horizontal" && event.key === "ArrowRight") {
    nextIndex = (currentIndex + 1) % tabs.length;
  }
  if (orientation === "vertical" && event.key === "ArrowUp") {
    nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
  }
  if (orientation === "vertical" && event.key === "ArrowDown") {
    nextIndex = (currentIndex + 1) % tabs.length;
  }

  if (nextIndex === null) return false;

  event.preventDefault();
  const next = tabs[nextIndex];
  if (!next) return false;
  onSelect(next);
  focusTab(next);
  return true;
}
