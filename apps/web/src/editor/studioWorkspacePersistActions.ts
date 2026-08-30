import { uiText as t, type LocaleId } from "../lib/i18n";
import type { ProjectDocument } from "@signal-foundry/project-model";
import type { CircuitBinding } from "@signal-foundry/collab";
import { snapshotCircuit } from "@signal-foundry/collab";
import { toProjectCircuit } from "./workspace/projectSnapshot";
import { downloadLocalBackup } from "../lib/localBackup";
import { loadProject, saveProject } from "../lib/projectStore";

export type StudioWorkspacePersistPorts = Readonly<{
  projectLive: () => ProjectDocument;
  binding: () => CircuitBinding | undefined;
  circuitId: () => string;
  projectId: () => string;
  setProjectLive: (project: ProjectDocument) => void;
  setStatus: (status: string) => void;
  locale: () => LocaleId;
  documentSession: () => { retryPersistence(): Promise<boolean> } | undefined;
  retryingPersistence: () => boolean;
  setRetryingPersistence: (retrying: boolean) => void;
}>;

export interface StudioWorkspacePersistActions {
  currentWorkspaceProject(): ProjectDocument;
  persistWorkspaceMode(mode: "freeplay" | "mission", missionId?: string): void;
  downloadCurrentWorkspaceBackup(): void;
  retryCurrentDocumentPersistence(): Promise<void>;
}

/** Workspace document snapshot / mode persistence / backup / retry (verbatim move). */
export function createStudioWorkspacePersistActions(
  p: StudioWorkspacePersistPorts,
): StudioWorkspacePersistActions {
  function currentWorkspaceProject(): ProjectDocument {
    const project = p.projectLive();
    const binding = p.binding();
    if (!binding) return project;
    return {
      ...project,
      updatedAt: new Date().toISOString(),
      circuitDocuments: {
        ...project.circuitDocuments,
        [p.circuitId()]: toProjectCircuit(snapshotCircuit(binding)),
      },
    };
  }

  function persistWorkspaceMode(mode: "freeplay" | "mission", missionId?: string) {
    const current = loadProject(p.projectId()) ?? p.projectLive();
    const { missionId: _previousMissionId, ...metadata } = current.metadata;
    const next: ProjectDocument = {
      ...current,
      updatedAt: new Date().toISOString(),
      metadata: {
        ...metadata,
        workspaceMode: mode,
        ...(mode === "mission" && missionId ? { missionId } : {}),
      },
    };
    saveProject(next);
    p.setProjectLive(next);
  }

  function downloadCurrentWorkspaceBackup() {
    try {
      downloadLocalBackup(currentWorkspaceProject());
      p.setStatus(t("settings.backupOk", p.locale()));
    } catch {
      p.setStatus(t("settings.backupFail", p.locale()));
    }
  }

  async function retryCurrentDocumentPersistence(): Promise<void> {
    if (!p.documentSession() || p.retryingPersistence()) return;
    p.setRetryingPersistence(true);
    const saved = await p.documentSession()!.retryPersistence();
    p.setRetryingPersistence(false);
    if (!saved) return;
  }

  return {
    currentWorkspaceProject,
    persistWorkspaceMode,
    downloadCurrentWorkspaceBackup,
    retryCurrentDocumentPersistence,
  };
}
