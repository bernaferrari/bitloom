import { createSignal, Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { clipboardShareText, hasSystemShare } from "./shareCardModel";
import type { ShareCardProps } from "./ShareCard";

export function ShareCardSystem(props: ShareCardProps & { locale: LocaleId; shareText: string }) {
  const [sharing, setSharing] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  return (
    <Show when={hasSystemShare(typeof navigator === "undefined" ? undefined : navigator)}>
      <div class="grid">
        <Button
          variant="soft"
          data-share-system
          disabled={sharing()}
          onClick={async () => {
            if (sharing()) return;
            setSharing(true);
            setFailed(false);
            try {
              await navigator.share({
                title: props.projectName,
                text: clipboardShareText(props.shareText, props.projectName, props.circuitName),
              });
            } catch (error) {
              if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
            } finally {
              setSharing(false);
            }
          }}
        >
          {t("share.system", props.locale)}
        </Button>
        <Show when={failed()}>
          <p class="mt-2 text-xs leading-relaxed text-destructive" role="alert">
            {t("share.systemFailed", props.locale)}
          </p>
        </Show>
      </div>
    </Show>
  );
}
