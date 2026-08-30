import LucideDownload from "lucide-solid/icons/download";
import LucideEye from "lucide-solid/icons/eye";
import LucideGauge from "lucide-solid/icons/gauge";
import LucideUsers from "lucide-solid/icons/users";
import LucideWifiOff from "lucide-solid/icons/wifi-off";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function WorkspaceStateFlags(props: {
  locale: LocaleId;
  online: boolean;
  readOnly: boolean;
  largeDocument: boolean;
  performanceMode: boolean;
  remoteMode?: "local" | "connecting" | "connected" | "reconnecting" | "error" | undefined;
  remotePeerCount?: number | undefined;
  onExportBackup: () => void;
  onEnablePerformanceMode: () => void;
}) {
  return (
    <>
      <Show when={!props.online}>
        <span
          class="cs-workspace-state is-warning"
          role="status"
          data-workspace-offline
          data-offline-studio="true"
        >
          <LucideWifiOff size={15} aria-hidden="true" />
          {t("workspace.offline", props.locale)}
          <button
            type="button"
            class="cs-workspace-state__action"
            onClick={props.onExportBackup}
            title={t("workspace.backup", props.locale)}
            data-workspace-backup
          >
            <LucideDownload size={15} aria-hidden="true" />
            <span>{t("workspace.backup", props.locale)}</span>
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
          {t(
            props.remoteMode === "connected"
              ? "collab.state.connected"
              : props.remoteMode === "reconnecting"
                ? "collab.state.reconnecting"
                : props.remoteMode === "error"
                  ? "collab.state.error"
                  : "collab.state.connecting",
            props.locale,
          )}
          <Show
            when={props.remoteMode === "connected" && typeof props.remotePeerCount === "number"}
          >
            <span class="font-mono">{(props.remotePeerCount ?? 0) + 1}</span>
          </Show>
        </span>
      </Show>
      <Show when={props.readOnly}>
        <span class="cs-workspace-state" role="status" data-workspace-readonly data-viewer-banner>
          <LucideEye size={15} aria-hidden="true" />
          {t("workspace.readOnly", props.locale)}
        </span>
      </Show>
      <Show when={props.largeDocument}>
        <span
          class="cs-workspace-state is-warning"
          role="status"
          data-workspace-large-document
          data-advisory-threshold="1000"
        >
          <LucideGauge size={15} aria-hidden="true" />
          {t("workspace.largeDocument", props.locale)}
          <Show when={!props.performanceMode}>
            <button
              type="button"
              class="cs-workspace-state__action"
              onClick={props.onEnablePerformanceMode}
              title={t("workspace.enablePerformance", props.locale)}
              data-workspace-enable-performance
            >
              {t("workspace.enablePerformance", props.locale)}
            </button>
          </Show>
        </span>
      </Show>
    </>
  );
}
