import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { hasSystemShare } from "./shareCardModel";
import type { ShareCardProps } from "./ShareCard";

export function ShareCardSystem(props: ShareCardProps & { locale: LocaleId; shareText: string }) {
  return (
    <Show when={hasSystemShare(typeof navigator === "undefined" ? undefined : navigator)}>
      <Button
        variant="soft"
        class="w-full"
        data-share-system
        onClick={async () => {
          try {
            await navigator.share({
              title: props.projectName,
              text: props.shareText,
              url: location.href,
            });
          } catch {
            /* cancelled */
          }
        }}
      >
        {t("share.system", props.locale)}
      </Button>
    </Show>
  );
}
