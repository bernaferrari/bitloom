import { uiText as t, type LocaleId } from "../lib/i18n";
import { ensureFoundryFloorCircuit } from "../lib/foundryFloor";

export type StudioFoundryFloorNavPorts = Readonly<{
  locale: LocaleId;
  projectId: string;
  liveProject: () => { id: string } | null | undefined;
  fallbackProject: unknown;
  loadProject: (id: string) => unknown;
  saveProject: (project: unknown) => void;
  setProjectLive: (project: unknown) => void;
  addCircuitToProject: (
    projectId: string,
    name: string,
  ) => { project?: unknown } | null | undefined;
  onSelectCircuit: (circuitId: string) => void;
  setStatus: (status: string) => void;
}>;

export function loadFoundryNavProject(
  id: string,
  live: { id: string } | null | undefined,
  load: (id: string) => unknown,
  fallback: unknown,
): unknown {
  try {
    // Prefer live project when it matches the open id
    if (live?.id === id) return live;
  } catch {
    /* */
  }
  try {
    return load(id);
  } catch {
    return fallback;
  }
}

export function goStudioFoundryFloorNav(p: StudioFoundryFloorNavPorts): void {
  try {
    const ens = ensureFoundryFloorCircuit(p.projectId, {
      loadProject: (id) =>
        loadFoundryNavProject(id, p.liveProject(), p.loadProject, p.fallbackProject) as never,
      saveProject: (project) => {
        try {
          p.saveProject(project);
        } catch {
          /* */
        }
        try {
          p.setProjectLive(project);
        } catch {
          /* */
        }
      },
      addCircuitToProject: (projectId, name) => {
        const res = p.addCircuitToProject(projectId, name);
        if (res?.project) {
          try {
            p.setProjectLive(res.project);
          } catch {
            /* */
          }
        }
        return res as never;
      },
    });
    if (ens?.circuitId) {
      try {
        p.onSelectCircuit(ens.circuitId);
        p.setStatus(t("status.foundryFloorOpen", p.locale));
      } catch {
        /* optional host */
      }
    } else {
      p.setStatus(t("status.foundryFloorFail", p.locale));
    }
  } catch {
    p.setStatus(t("status.foundryFloorFail", p.locale));
  }
}
