import {
  LucideDownload,
  LucideEye,
  LucideGauge,
  LucideHardDrive,
  LucideLoaderCircle,
  LucideRefreshCw,
  LucideWifiOff,
  LucideUsers,
} from "lucide-solid";
import { Show } from "solid-js";
import { t, type LocaleId } from "../lib/i18n";

export type WorkspaceHydrationState = "loading" | "ready" | "error";

type WorkspaceStateBarProps = {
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
  return <aside class="cs-workspace-statebar" aria-label={t("workspace.statusAria", props.locale)} data-workspace-statebar>
    <Show when={props.hydration === "loading"} fallback={
      <Show when={persistenceFailed()} fallback={
        <span class="cs-workspace-state is-ok" data-workspace-persisted={props.persisted ? "true" : "false"}>
          <LucideHardDrive size={15} aria-hidden="true" />
          {t(props.persisted ? "workspace.saved" : "workspace.saving", props.locale)}
        </span>
      }>
        <span class="cs-workspace-state is-error" role="alert" data-workspace-persistence-error>
          <LucideHardDrive size={15} aria-hidden="true" />
          {t("workspace.persistenceError", props.locale)}
          <button type="button" class="cs-workspace-state__action" disabled={props.retryingPersistence} onClick={() => queueMicrotask(props.onRetryPersistence)} title={t("workspace.retry", props.locale)} data-workspace-retry>
            <Show when={props.retryingPersistence} fallback={<LucideRefreshCw size={15} aria-hidden="true" />}>
              <LucideLoaderCircle class="cs-workspace-state__spinner" size={15} aria-hidden="true" />
            </Show>
            <span>{t(props.retryingPersistence ? "workspace.retrying" : "workspace.retry", props.locale)}</span>
          </button>
          <button type="button" class="cs-workspace-state__action" onClick={props.onExportBackup} title={t("workspace.backup", props.locale)} data-workspace-error-backup>
            <LucideDownload size={15} aria-hidden="true" /><span>{t("workspace.backup", props.locale)}</span>
          </button>
        </span>
      </Show>
    }>
      <span class="cs-workspace-state" role="status" data-workspace-loading>
        <LucideLoaderCircle class="cs-workspace-state__spinner" size={15} aria-hidden="true" />
        {t("workspace.loading", props.locale)}
      </span>
    </Show>
    <Show when={!props.online}>
      <span class="cs-workspace-state is-warning" role="status" data-workspace-offline data-offline-studio="true">
        <LucideWifiOff size={15} aria-hidden="true" />{t("workspace.offline", props.locale)}
        <button type="button" class="cs-workspace-state__action" onClick={props.onExportBackup} title={t("workspace.backup", props.locale)} data-workspace-backup>
          <LucideDownload size={15} aria-hidden="true" /><span>{t("workspace.backup", props.locale)}</span>
        </button>
      </span>
    </Show>
    <Show when={props.remoteMode && props.remoteMode !== "local"}>
      <span
        class={`cs-workspace-state ${props.remoteMode === "error" ? "is-error" : props.remoteMode === "reconnecting" ? "is-warning" : "is-ok"}`}
        role={props.remoteMode === "error" ? "alert" : "status"}
        data-workspace-collaboration={props.remoteMode}
      >
        <LucideUsers size={15} aria-hidden="true" />
        {t(props.remoteMode === "connected" ? "collab.state.connected" : props.remoteMode === "reconnecting" ? "collab.state.reconnecting" : props.remoteMode === "error" ? "collab.state.error" : "collab.state.connecting", props.locale)}
        <Show when={props.remoteMode === "connected" && typeof props.remotePeerCount === "number"}>
          <span class="font-mono">{(props.remotePeerCount ?? 0) + 1}</span>
        </Show>
      </span>
    </Show>
    <Show when={props.readOnly}>
      <span class="cs-workspace-state" role="status" data-workspace-readonly data-viewer-banner>
        <LucideEye size={15} aria-hidden="true" />{t("workspace.readOnly", props.locale)}
      </span>
    </Show>
    <Show when={props.largeDocument}>
      <span class="cs-workspace-state is-warning" role="status" data-workspace-large-document data-advisory-threshold="1000">
        <LucideGauge size={15} aria-hidden="true" />{t("workspace.largeDocument", props.locale)}
        <Show when={!props.performanceMode}>
          <button type="button" class="cs-workspace-state__action" onClick={props.onEnablePerformanceMode} title={t("workspace.enablePerformance", props.locale)} data-workspace-enable-performance>
            {t("workspace.enablePerformance", props.locale)}
          </button>
        </Show>
      </span>
    </Show>
  </aside>;
}
