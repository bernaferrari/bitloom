import LucideDownload from "lucide-solid/icons/download";
import LucideHardDrive from "lucide-solid/icons/hard-drive";
import LucideLoaderCircle from "lucide-solid/icons/loader-circle";
import LucideRefreshCw from "lucide-solid/icons/refresh-cw";
import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import type { WorkspaceHydrationState } from "./workspaceStateTypes";

export function WorkspaceStatePersistence(props: {
  locale: LocaleId;
  hydration: WorkspaceHydrationState;
  persistenceFailed: boolean;
  persisted: boolean;
  retryingPersistence: boolean;
  onRetryPersistence: () => void;
  onExportBackup: () => void;
}) {
  return (
    <Show
      when={props.hydration === "loading"}
      fallback={
        <Show
          when={props.persistenceFailed}
          fallback={
            <span
              class="cs-workspace-state is-ok"
              data-workspace-persisted={props.persisted ? "true" : "false"}
            >
              <LucideHardDrive size={15} aria-hidden="true" />
              {t(props.persisted ? "workspace.saved" : "workspace.saving", props.locale)}
            </span>
          }
        >
          <span class="cs-workspace-state is-error" role="alert" data-workspace-persistence-error>
            <LucideHardDrive size={15} aria-hidden="true" />
            {t("workspace.persistenceError", props.locale)}
            <button
              type="button"
              class="cs-workspace-state__action"
              disabled={props.retryingPersistence}
              onClick={props.onRetryPersistence}
              title={t("workspace.retry", props.locale)}
              data-workspace-retry
            >
              <Show
                when={props.retryingPersistence}
                fallback={<LucideRefreshCw size={15} aria-hidden="true" />}
              >
                <LucideLoaderCircle
                  class="cs-workspace-state__spinner"
                  size={15}
                  aria-hidden="true"
                />
              </Show>
              <span>
                {t(
                  props.retryingPersistence ? "workspace.retrying" : "workspace.retry",
                  props.locale,
                )}
              </span>
            </button>
            <button
              type="button"
              class="cs-workspace-state__action"
              onClick={props.onExportBackup}
              title={t("workspace.backup", props.locale)}
              data-workspace-error-backup
            >
              <LucideDownload size={15} aria-hidden="true" />
              <span>{t("workspace.backup", props.locale)}</span>
            </button>
          </span>
        </Show>
      }
    >
      <span class="cs-workspace-state" role="status" data-workspace-loading>
        <LucideLoaderCircle class="cs-workspace-state__spinner" size={15} aria-hidden="true" />
        {t("workspace.loading", props.locale)}
      </span>
    </Show>
  );
}
