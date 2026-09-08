import { createSignal, Show } from "solid-js";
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
  const [importing, setImporting] = createSignal(false);
  const [importErr, setImportErr] = createSignal<string | null>(null);
  const shareText = () =>
    shareCardLine(props.projectName, props.circuitName, props.partCount, props.wireCount, locale());

  async function copy(kind: "link" | "remix", fn: () => Promise<void> | void) {
    await fn();
    setCopied(kind);
    setTimeout(() => setCopied(null), shareCopyFlashMs());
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

  return (
    <Show when={shareCardVisible(props.visible)}>
      <div
        class="cs-secondary-surface cs-share-surface cs-scroll min-h-0 flex-1 space-y-3 overflow-auto p-3"
        data-share-card
        role="region"
        aria-label={t("share.panelAria", locale())}
      >
        <ShareCardHeader {...props} locale={locale()} shareText={shareText()} />
        <ShareCardQuick
          {...props}
          locale={locale()}
          shareText={shareText()}
          copied={copied()}
          onCopy={copy}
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
          </div>
        </details>
      </div>
    </Show>
  );
}
