import { uiText as t, type LocaleId } from "../lib/i18n";
import { WorkspaceStateFlags } from "./WorkspaceStateFlags";
import { WorkspaceStatePersistence } from "./WorkspaceStatePersistence";
import type { WorkspaceHydrationState } from "./workspaceStateTypes";

export type { WorkspaceHydrationState } from "./workspaceStateTypes";

export type WorkspaceStateBarProps = {
  locale: LocaleId;
  hydration: WorkspaceHydrationState;
  persistenceError: boolean;
  retryingPersistence: boolean;
  persisted: boolean;
  online: boolean;
  readOnly: boolean;
  largeDocument: boolean;
  performanceMode: boolean;
  onRetryPersistence: () => void;
  onExportBackup: () => void;
  onEnablePerformanceMode: () => void;
  remoteMode?: "local" | "connecting" | "connected" | "reconnecting" | "error";
  remotePeerCount?: number;
};

export function WorkspaceStateBar(props: WorkspaceStateBarProps) {
  const persistenceFailed = () => props.hydration === "error" || props.persistenceError;
  return (
    <aside
      class="cs-workspace-statebar"
      aria-label={t("workspace.statusAria", props.locale)}
      data-workspace-statebar
    >
      <WorkspaceStatePersistence
        locale={props.locale}
        hydration={props.hydration}
        persistenceFailed={persistenceFailed()}
        persisted={props.persisted}
        retryingPersistence={props.retryingPersistence}
        onRetryPersistence={props.onRetryPersistence}
        onExportBackup={props.onExportBackup}
      />
      <WorkspaceStateFlags
        locale={props.locale}
        online={props.online}
        readOnly={props.readOnly}
        largeDocument={props.largeDocument}
        performanceMode={props.performanceMode}
        remoteMode={props.remoteMode}
        remotePeerCount={props.remotePeerCount}
        onExportBackup={props.onExportBackup}
        onEnablePerformanceMode={props.onEnablePerformanceMode}
      />
    </aside>
  );
}
