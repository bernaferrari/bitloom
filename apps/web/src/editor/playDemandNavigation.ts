import { lazy } from "solid-js";

export const DeferredStudioDesignRailSection = lazy(() =>
  import("./StudioDesignRailSection").then((module) => ({
    default: module.StudioDesignRailSection,
  })),
);

type PlayContextPorts = {
  setInspectorTab: (tab: "mission") => void;
  setRightPanelOpen: (open: boolean) => void;
};

let pendingFocus: (() => void) | undefined;

async function openPlayContext(ports: PlayContextPorts, selector: string): Promise<void> {
  pendingFocus?.();
  const studio = document.querySelector<HTMLElement>(".cs-studio");
  if (!studio) return;
  let active = true;
  let observer: MutationObserver | undefined;
  const cancel = () => {
    active = false;
    observer?.disconnect();
    for (const type of ["keydown", "pointerdown", "focusin"])
      document.removeEventListener(type, cancel, true);
    if (pendingFocus === cancel) pendingFocus = undefined;
  };
  pendingFocus = cancel;
  for (const type of ["keydown", "pointerdown", "focusin"])
    document.addEventListener(type, cancel, true);
  try {
    await DeferredStudioDesignRailSection.preload();
    if (!active || !studio.isConnected) {
      cancel();
      return;
    }
    const focusControl = () => {
      if (!studio.isConnected) {
        cancel();
        return;
      }
      const control = studio.querySelector<HTMLButtonElement>(
        `[data-studio-right-panel] ${selector}`,
      );
      if (!control || control.disabled || control.closest("[hidden], [inert]")) return;
      cancel();
      control.focus({ preventScroll: true });
      control.scrollIntoView({ block: "nearest" });
    };
    observer = new MutationObserver(focusControl);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden", "inert", "disabled"],
    });
    ports.setInspectorTab("mission");
    ports.setRightPanelOpen(true);
    focusControl();
  } catch (error) {
    cancel();
    throw error;
  }
}

/** Follow a goal to its real controls; opening never runs or earns evidence. */
export function openPlayDemandContext(ports: PlayContextPorts): Promise<void> {
  return openPlayContext(ports, "[data-demand-raise]");
}

export function openPlayWorkloadContext(ports: PlayContextPorts): Promise<void> {
  return openPlayContext(ports, "[data-living-run]");
}
