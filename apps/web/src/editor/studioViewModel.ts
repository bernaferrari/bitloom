import type { StudioBoardOverlaysPort, StudioDesignRailPort } from "./studioPanelPorts";
import type { StudioDialogsPort } from "./studioDialogsPort";
import type { StudioRailPort } from "./studioRailPort";
import type { StudioShellPort } from "./studioShellPort";

/**
 * Render-ready Studio regions.
 *
 * Each region receives only its own interface. The composition root constructs
 * these adapters explicitly so adding a dependency to one region cannot
 * silently expose it to every other region.
 */
export type StudioViewModel = Readonly<{
  shell: StudioShellPort;
  rail: StudioRailPort;
  overlays: StudioBoardOverlaysPort;
  designRail: StudioDesignRailPort;
  dialogs: StudioDialogsPort;
}>;
