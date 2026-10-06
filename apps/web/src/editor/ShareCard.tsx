import { createSignal, onCleanup, Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import type { ImportReport } from "@signal-foundry/logisim-compat";
import { uiText as t, configuredLocale } from "../lib/i18n";
import { CollaborationPanel, type CollaborationPanelProps } from "./CollaborationPanel";
import {
  importErrorMessage,
  shareCardLine,
  shareCardVisible,
  shareCopyFlashMs,
} from "./shareCardModel";
import { ShareCardExports } from "./ShareCardExports";
import { ShareCardHeader } from "./ShareCardHeader";
import { ShareCardQuick } from "./ShareCardQuick";
import { ShareCardSystem } from "./ShareCardSystem";
import { ShareLogisimImport } from "./ShareLogisimImport";

export type ShareCardProps = {
  visible?: boolean;
  projectName: string;
  circuitName: string;
  partCount: number;
  wireCount: number;
  onExportPng: () => void;
  onExportSvg?: () => void;
  onExportGit: () => void;
  onExportVhdl: () => void;
  onExportVerilog?: () => void;
  onExportCirc?: (format?: "native" | "standard") => string | void;
  onCopyRemix: () => Promise<void> | void;
  onSaveSnapshot?: () => Promise<void> | void;
  onOpenSnapshot?: () => Promise<void> | void;
  onClose?: () => void;
  /** Web vs desktop — share stays local-first until Steam Cloud exists. */
  offlineHint?: string;
  /** Secure .circ parse → report (never silent drop). */
  onImportCirc?: (file: File) => Promise<ImportReport | null> | ImportReport | null;
  importReport?: ImportReport | null;
  collaboration?: Omit<CollaborationPanelProps, "locale">;
};

export function ShareCard(props: ShareCardProps) {
  const locale = () => configuredLocale();
  const [copied, setCopied] = createSignal<"link" | "remix" | null>(null);
  const [copying, setCopying] = createSignal<"link" | "remix" | null>(null);
  const [copyError, setCopyError] = createSignal(false);
  const [saving, setSaving] = createSignal(false);
  const [saveError, setSaveError] = createSignal(false);
  const [opening, setOpening] = createSignal(false);
  const [openError, setOpenError] = createSignal(false);
  const [importing, setImporting] = createSignal(false);
  const [importErr, setImportErr] = createSignal<string | null>(null);
  const shareText = () =>
    shareCardLine(props.projectName, props.circuitName, props.partCount, props.wireCount, locale());
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;
  onCleanup(() => {
    disposed = true;
    if (copyTimer) clearTimeout(copyTimer);
  });

  async function copy(kind: "link" | "remix", fn: () => Promise<void> | void) {
    if (copying()) return;
    if (copyTimer) clearTimeout(copyTimer);
    setCopied(null);
    setCopyError(false);
    setCopying(kind);
    try {
      await fn();
      if (disposed) return;
      setCopied(kind);
      copyTimer = setTimeout(() => setCopied(null), shareCopyFlashMs());
    } catch {
      if (!disposed) setCopyError(true);
    } finally {
      if (!disposed) setCopying(null);
    }
  }

  async function onCircPicked(file: File | undefined) {
    if (!file || !props.onImportCirc) return;
    setImportErr(null);
    setImporting(true);
    try {
      await props.onImportCirc(file);
    } catch (e) {
      setImportErr(importErrorMessage(e));
    } finally {
      setImporting(false);
    }
  }

  async function saveSnapshot() {
    if (!props.onSaveSnapshot || saving()) return;
    const focused = document.activeElement;
    const returnFocus = focused instanceof HTMLElement && focused.closest("[data-share-card]") ? focused : null;
    setSaveError(false);
    setSaving(true);
    try {
      await props.onSaveSnapshot();
    } catch {
      if (!disposed) setSaveError(true);
    } finally {
      if (!disposed) {
        setSaving(false);
        // Disabling Save can blur it during a browser download. Preserve the
        // keyboard context only when focus has not moved to another control.
        if (returnFocus?.isConnected && document.activeElement === document.body)
          returnFocus.focus({ preventScroll: true });
      }
    }
  }

  async function openSnapshot() {
    if (!props.onOpenSnapshot || opening()) return;
    setOpenError(false);
    setOpening(true);
    try {
      await props.onOpenSnapshot();
    } catch {
      if (!disposed) setOpenError(true);
    } finally {
      if (!disposed) setOpening(false);
    }
  }

  return (
    <Show when={shareCardVisible(props.visible)}>
      <div
        class="cs-secondary-surface cs-share-surface cs-scroll min-h-0 flex-1 space-y-3 overflow-auto p-3"
        data-share-card
        role="region"
        aria-label={t("share.panelAria", locale())}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || event.defaultPrevented || event.isComposing || event.repeat || !props.onClose) return;
          event.preventDefault();
          event.stopPropagation();
          props.onClose();
        }}
      >
        <ShareCardHeader {...props} locale={locale()} shareText={shareText()} />
        <ShareCardQuick
          {...props}
          locale={locale()}
          shareText={shareText()}
          copied={copied()}
          copying={copying()}
          copyError={copyError()}
          saving={saving()}
          saveError={saveError()}
          onSave={() => void saveSnapshot()}
          onCopy={(kind, fn) => void copy(kind, fn)}
        />
        <Show when={props.collaboration}>
          {(collaboration) => (
            <details class="cs-secondary-disclosure" data-share-collaboration>
              <summary>{t("collab.title", locale())}</summary>
              <CollaborationPanel locale={locale()} {...collaboration()} />
            </details>
          )}
        </Show>
        <details class="cs-secondary-disclosure" data-share-advanced>
          <summary>{t("share.export", locale())}</summary>
          <div class="cs-secondary-disclosure__body">
            <ShareCardExports {...props} locale={locale()} />
            <Show when={props.onOpenSnapshot}>
              <div class="grid gap-1.5">
                <Button
                  variant="outline"
                  data-share-open-snapshot
                  disabled={opening()}
                  aria-busy={opening()}
                  onClick={() => void openSnapshot()}
                >
                  {t("share.openSnapshot", locale())}
                </Button>
                <p class="text-xs leading-relaxed text-muted-foreground">
                  {t("share.openSnapshotHint", locale())}
                </p>
                <Show when={openError()}>
                  <p class="text-xs text-destructive" role="alert">
                    {t("share.openSnapshotFailed", locale())}
                  </p>
                </Show>
              </div>
            </Show>
            <Show when={!!props.onImportCirc}>
              <ShareLogisimImport
                locale={locale()}
                importing={importing()}
                importErr={importErr()}
                importReport={props.importReport}
                onCircPicked={(file) => void onCircPicked(file)}
              />
            </Show>
            <ShareCardSystem {...props} locale={locale()} shareText={shareText()} />
            <p class="text-xs leading-relaxed text-muted-foreground">
              {t("share.snapshotHint", locale())}{" "}
              <a href="/#recovery" class="font-medium text-primary underline underline-offset-4">
                {t("share.openRecovery", locale())}
              </a>
            </p>
          </div>
        </details>
      </div>
    </Show>
  );
}
