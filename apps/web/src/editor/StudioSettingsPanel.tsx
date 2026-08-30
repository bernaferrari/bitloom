import { Show } from "solid-js";
import { Portal } from "solid-js/web";
import { uiText as t } from "../lib/i18n";
import { downloadLocalBackup } from "../lib/localBackup";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";
import { StudioSettingsForm } from "./StudioSettingsForm";
import {
  applyBackupText,
  backupDownloadStatusKey,
  backupRestoreStatusKey,
  type StudioSettingsPanelProps,
} from "./studioSettingsModel";

export type { StudioSettingsPanelProps, SupportTopic, UiScale } from "./studioSettingsModel";

export function StudioSettingsPanel(props: StudioSettingsPanelProps) {
  let panel: HTMLDivElement | undefined;
  let closeButton: HTMLButtonElement | undefined;
  const locale = () => props.locale;
  const focusOwner = createDialogFocusOwner({
    open: () => props.open,
    container: () => panel,
    initialFocus: () => closeButton,
    onEscape: props.onClose,
  });

  const downloadBackup = () => {
    try {
      downloadLocalBackup(props.getBackupProject());
      props.onStatus(t(backupDownloadStatusKey(true), locale()));
    } catch {
      props.onStatus(t(backupDownloadStatusKey(false), locale()));
    }
  };

  const restoreBackup = async (file: File) => {
    const result = applyBackupText(await file.text());
    if (!result.ok) {
      props.onStatus(t(backupRestoreStatusKey(false), locale()));
      return;
    }
    props.onStatus(t(backupRestoreStatusKey(true), locale()));
    location.reload();
  };

  return (
    <Show when={props.open}>
      <Portal>
        <div
          ref={panel}
          class="cs-settings-backdrop fixed inset-0 z-[70] grid place-items-center bg-black/70 p-4"
          data-settings-panel
          role="dialog"
          aria-modal="true"
          aria-label={t("settings.aria", locale())}
          tabIndex={-1}
          onClick={(event) => event.target === event.currentTarget && props.onClose()}
          onKeyDown={focusOwner.onKeyDown}
        >
          <StudioSettingsForm
            {...props}
            closeButtonRef={(el) => {
              closeButton = el;
            }}
            onDownloadBackup={downloadBackup}
            onRestoreBackup={(file) => {
              void restoreBackup(file);
            }}
          />
        </div>
      </Portal>
    </Show>
  );
}
