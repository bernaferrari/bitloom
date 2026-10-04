import { lazy } from "solid-js";

export const DeferredStudioDesignRailSection = lazy(() =>
  import("./StudioDesignRailSection").then((module) => ({
    default: module.StudioDesignRailSection,
  })),
);

/** Follow the campaign goal to its control without changing demand or earning evidence. */
export async function openPlayDemandContext(ports: {
  setInspectorTab: (tab: "mission") => void;
  setRightPanelOpen: (open: boolean) => void;
}): Promise<void> {
  await DeferredStudioDesignRailSection.preload();
  ports.setInspectorTab("mission");
  ports.setRightPanelOpen(true);
  requestAnimationFrame(() => {
    const control = document.querySelector<HTMLButtonElement>("[data-demand-raise]");
    control?.focus({ preventScroll: true });
    control?.scrollIntoView({ block: "nearest" });
  });
}
