import { Show } from "solid-js";
import { Button, SectionLabel } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { copyActionStatus } from "./shareCardCopy";
import { clipboardShareText } from "./shareCardModel";
import type { ShareCardProps } from "./ShareCard";

export function ShareCardQuick(
  props: ShareCardProps & {
    locale: LocaleId;
    shareText: string;
    copied: "link" | "remix" | null;
    copying: "link" | "remix" | null;
    copyError: boolean;
    saving: boolean;
    saveError: boolean;
    onSave: () => void;
    onCopy: (kind: "link" | "remix", fn: () => Promise<void> | void) => void;
  },
) {
  return (
    <div class="cs-share-quick">
      <SectionLabel>{t("share.quick", props.locale)}</SectionLabel>
      <p class="mt-1 text-xs leading-relaxed text-muted-foreground">
        {t("share.imageHint", props.locale)}
      </p>
      <div class="mt-1.5 flex flex-col gap-1.5">
        <Button data-share-export-png onClick={props.onExportPng}>
          {t("share.saveImage", props.locale)}
        </Button>
        <Show when={props.onSaveSnapshot}>
          <Button
            variant="outline"
            data-share-save-snapshot
            disabled={props.saving}
            aria-busy={props.saving}
            onClick={props.onSave}
          >
            {t("share.saveSnapshot", props.locale)}
          </Button>
        </Show>
        <Button
          variant="secondary"
          data-share-copy-card
          disabled={props.copying !== null}
          onClick={() =>
            props.onCopy("link", async () => {
              await navigator.clipboard.writeText(
                clipboardShareText(props.shareText, props.projectName, props.circuitName),
              );
            })
          }
        >
          <span class="flex w-full items-center justify-between gap-2">
            <span>{t("share.copyCard", props.locale)}</span>
            <span class="font-mono text-xs text-muted-foreground">
              {props.copying === "link"
                ? t("share.copying", props.locale)
                : copyActionStatus(props.copied === "link", "share.fmtTxt", props.locale)}
            </span>
          </span>
        </Button>
        <Button
          variant="outline"
          data-share-copy-remix
          disabled={props.copying !== null}
          onClick={() => props.onCopy("remix", props.onCopyRemix)}
        >
          <span class="flex w-full items-center justify-between gap-2">
            <span>{t("share.copyRemix", props.locale)}</span>
            <span class="font-mono text-xs text-muted-foreground">
              {props.copying === "remix"
                ? t("share.copying", props.locale)
                : copyActionStatus(props.copied === "remix", "share.fmtJson", props.locale)}
            </span>
          </span>
        </Button>
      </div>
      <p class="mt-2 text-xs leading-relaxed text-muted-foreground">
        {t("share.summaryHint", props.locale)}
      </p>
      <Show when={props.copyError}>
        <p class="mt-2 text-xs leading-relaxed text-destructive" role="alert" data-share-copy-error>
          {t("share.copyFailed", props.locale)}
        </p>
      </Show>
      <Show when={props.saveError}>
        <p class="mt-2 text-xs leading-relaxed text-destructive" role="alert">
          {t("status.saveFailed", props.locale)}
        </p>
      </Show>
      <span class="sr-only" role="status" aria-live="polite">
        {props.copied ? t("share.copied", props.locale) : ""}
      </span>
    </div>
  );
}
