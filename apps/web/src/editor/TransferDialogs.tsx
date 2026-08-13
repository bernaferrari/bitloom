import { For, Show } from "solid-js";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import { Button } from "@signal-foundry/ui";
import { t, type LocaleId } from "../lib/i18n";
import { createDialogFocusOwner } from "./accessibility/focusOwnership";

type TransferDialogsProps = {
  locale: LocaleId;
  vhdlOpen: boolean;
  vhdlText: string;
  importOpen: boolean;
  importReport: ImportReport | null;
  onCloseVhdl: () => void;
  onCloseImport: () => void;
  onCopiedVhdl: () => void;
  onImportFile: (file: File) => void;
  onOpenImportSupport: () => void;
};

export function TransferDialogs(props: TransferDialogsProps) {
  let vhdlDialog: HTMLDivElement | undefined;
  let importDialog: HTMLDivElement | undefined;
  const vhdlFocusOwner = createDialogFocusOwner({
    open: () => props.vhdlOpen,
    container: () => vhdlDialog,
    initialFocus: () => vhdlDialog?.querySelector<HTMLButtonElement>("[data-vhdl-copy]"),
    onEscape: props.onCloseVhdl,
  });
  const importFocusOwner = createDialogFocusOwner({
    open: () => props.importOpen,
    container: () => importDialog,
    initialFocus: () => importDialog?.querySelector<HTMLInputElement>("[data-import-file]"),
    onEscape: props.onCloseImport,
  });

  const copyVhdl = async () => {
    await navigator.clipboard.writeText(props.vhdlText);
    props.onCopiedVhdl();
  };

  return (
    <>
      <Show when={props.vhdlOpen}>
        <div
          class="fixed inset-0 z-40 grid place-items-center bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && props.onCloseVhdl()}
        >
          <div
            ref={vhdlDialog}
            class="max-h-[min(80vh,720px)] w-[min(640px,100%)] overflow-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={t("props.vhdlExport", props.locale)}
            tabIndex={-1}
            data-vhdl-dialog
            onKeyDown={vhdlFocusOwner.onKeyDown}
          >
            <h2 class="text-base font-semibold tracking-normal">{t("share.structuralVhdl", props.locale)}</h2>
            <p class="text-muted-foreground" style={{ "font-size": "0.88rem" }}>
              {t("share.generatedNetlist", props.locale)}
            </p>
            <pre
              class="overflow-auto whitespace-pre-wrap rounded-lg border border-border bg-background/50 p-3 font-mono text-xs text-muted-foreground"
              data-vhdl-output
            >
              {props.vhdlText}
            </pre>
            <div class="mt-3 flex justify-end gap-2">
              <Button variant="ghost" data-vhdl-copy onClick={copyVhdl}>{t("common.copy", props.locale)}</Button>
              <Button data-vhdl-close onClick={props.onCloseVhdl}>{t("common.close", props.locale)}</Button>
            </div>
          </div>
        </div>
      </Show>

      <Show when={props.importOpen}>
        <div
          class="fixed inset-0 z-40 grid place-items-center bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => event.target === event.currentTarget && props.onCloseImport()}
        >
          <div
            ref={importDialog}
            class="max-h-[min(80vh,720px)] w-[min(640px,100%)] overflow-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={t("props.logisimImport", props.locale)}
            tabIndex={-1}
            data-import-dialog
            onKeyDown={importFocusOwner.onKeyDown}
          >
            <h2 class="text-base font-semibold tracking-normal">{t("share.importLogisim", props.locale)}</h2>
            <p class="text-muted-foreground" style={{ "font-size": "0.88rem" }}>
              {t("share.logisimSecure", props.locale)}
            </p>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-2 w-full"
              data-import-modal-support-faq
              onClick={props.onOpenImportSupport}
            >
              {t("share.importSupport", props.locale)}
            </button>
            <input
              type="file"
              data-import-file
              aria-label={t("share.importLogisim", props.locale)}
              accept=".circ,.xml,text/xml"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) props.onImportFile(file);
              }}
            />
            <Show when={props.importReport}>
              {(report) => (
                <div class="mt-3.5">
                  <div class="mb-2 inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2 py-0.5 font-mono text-[12px] text-muted-foreground tabular-nums">
                    {report().ok ? t("share.importOk", props.locale) : t("share.importBlocked", props.locale)} · {report().profile} · {report().items.length} items
                  </div>
                  <ul class="flex flex-col gap-1">
                    <For each={report().items.slice(0, 40)}>
                      {(item) => (
                        <li>
                          <div class="grid w-full grid-cols-1 items-center gap-2 rounded-lg border border-border bg-background/30 px-2 py-1.5 text-left transition-colors hover:bg-muted/50">
                            <span>
                              <span class="block text-[13px] font-medium tracking-normal">{item.kind}: {item.name}</span>
                              <span class="font-mono text-[12px] text-muted-foreground">{item.classification}</span>
                            </span>
                          </div>
                        </li>
                      )}
                    </For>
                  </ul>
                </div>
              )}
            </Show>
            <div class="mt-3 flex justify-end gap-2">
              <Button data-import-close onClick={props.onCloseImport}>{t("common.close", props.locale)}</Button>
            </div>
          </div>
        </div>
      </Show>
    </>
  );
}
