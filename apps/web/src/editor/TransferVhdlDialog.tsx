import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";
import { isBackdropClick } from "./transferDialogsModel";

export function TransferVhdlDialog(props: {
  locale: LocaleId;
  open: boolean;
  text: string;
  onClose: () => void;
  onCopied: () => void;
}) {
  let dialog: HTMLDivElement | undefined;
  const focusOwner = createDialogFocusOwner({
    open: () => props.open,
    container: () => dialog,
    initialFocus: () => dialog?.querySelector<HTMLButtonElement>("[data-vhdl-copy]"),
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
          aria-label={t("props.vhdlExport", props.locale)}
          tabIndex={-1}
          data-vhdl-dialog
          onKeyDown={focusOwner.onKeyDown}
        >
          <h2 class="text-base font-semibold tracking-normal">
            {t("share.structuralVhdl", props.locale)}
          </h2>
          <p class="text-muted-foreground" style={{ "font-size": "0.88rem" }}>
            {t("share.generatedNetlist", props.locale)}
          </p>
          <pre
            class="overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-background/50 p-3 font-mono text-xs text-muted-foreground"
            data-vhdl-output
          >
            {props.text}
          </pre>
          <div class="mt-3 flex justify-end gap-2">
            <Button
              variant="ghost"
              data-vhdl-copy
              onClick={async () => {
                await navigator.clipboard.writeText(props.text);
                props.onCopied();
              }}
            >
              {t("common.copy", props.locale)}
            </Button>
            <Button data-vhdl-close onClick={props.onClose}>
              {t("common.close", props.locale)}
            </Button>
          </div>
        </div>
      </div>
    </Show>
  );
}
