import { Button, SectionLabel } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { copyActionStatus } from "./shareCardCopy";
import { clipboardShareText, pageHref } from "./shareCardModel";
import type { ShareCardProps } from "./ShareCard";

export function ShareCardQuick(
  props: ShareCardProps & {
    locale: LocaleId;
    shareText: string;
    copied: "link" | "remix" | null;
    onCopy: (kind: "link" | "remix", fn: () => Promise<void> | void) => void;
  },
) {
  return (
    <div class="cs-share-quick">
      <SectionLabel class="mb-1.5">{t("share.quick", props.locale)}</SectionLabel>
      <div class="flex flex-col gap-1.5">
        <Button
          variant="secondary"
          class="w-full justify-between"
          data-share-copy-card
          onClick={() =>
            props.onCopy("link", async () => {
              await navigator.clipboard.writeText(clipboardShareText(props.shareText, pageHref()));
            })
          }
        >
          <span>{t("share.copyCard", props.locale)}</span>
          <span class="font-mono text-[12px] text-muted-foreground">
            {copyActionStatus(props.copied === "link", "share.fmtTxt", props.locale)}
          </span>
        </Button>
        <Button
          variant="outline"
          class="w-full justify-between"
          data-share-copy-remix
          onClick={() => props.onCopy("remix", props.onCopyRemix)}
        >
          <span>{t("share.copyRemix", props.locale)}</span>
          <span class="font-mono text-[12px] text-muted-foreground">
            {copyActionStatus(props.copied === "remix", "share.fmtJson", props.locale)}
          </span>
        </Button>
      </div>
    </div>
  );
}
