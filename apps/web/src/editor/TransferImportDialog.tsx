import { Show } from "solid-js";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";
import { importAcceptAttr, isBackdropClick } from "./transferDialogsModel";
import { TransferImportReport } from "./TransferImportReport";

export function TransferImportDialog(props: {
  locale: LocaleId;
  open: boolean;
  report: ImportReport | null;
  onClose: () => void;
  onImportFile: (file: File) => void;
  onOpenSupport: () => void;
}) {
  let dialog: HTMLDivElement | undefined;
  const focusOwner = createDialogFocusOwner({
    open: () => props.open,
    container: () => dialog,
    initialFocus: () => dialog?.querySelector<HTMLInputElement>("[data-import-file]"),
    onEscape: props.onClose,
  });
  return (
    <Show when={props.open}>
      <div
        class="fixed inset-0 z-40 grid place-items-center bg-black/55 p-4 backdrop-blur-sm"
        onMouseDown={(event) =>
          isBackdropClick(event.target, event.currentTarget) && props.onClose()
        }
      >
        <div
          ref={dialog}
          class="max-h-[min(80vh,720px)] w-[min(640px,100%)] overflow-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-2xl"
          role="dialog"
          aria-modal="true"
          aria-label={t("props.logisimImport", props.locale)}
          tabIndex={-1}
          data-import-dialog
          onKeyDown={focusOwner.onKeyDown}
        >
          <h2 class="text-base font-semibold tracking-normal">
            {t("share.importLogisim", props.locale)}
          </h2>
          <p class="text-muted-foreground" style={{ "font-size": "0.88rem" }}>
            {t("share.logisimSecure", props.locale)}
          </p>
          <button
            type="button"
            class="cs-btn cs-btn--xs mt-2 w-full"
            data-import-modal-support-faq
            onClick={props.onOpenSupport}
          >
            {t("share.importSupport", props.locale)}
          </button>
          <input
            type="file"
            data-import-file
            aria-label={t("share.importLogisim", props.locale)}
            accept={importAcceptAttr()}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) props.onImportFile(file);
            }}
          />
          <TransferImportReport locale={props.locale} report={props.report} />
          <div class="mt-3 flex justify-end gap-2">
            <Button data-import-close onClick={props.onClose}>
              {t("common.close", props.locale)}
            </Button>
          </div>
        </div>
      </div>
    </Show>
  );
}
