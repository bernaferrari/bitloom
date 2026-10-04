import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

export function MissionBlueprintPrompt(props: {
  locale: LocaleId;
  prompt: string | undefined;
  hint: string | undefined;
}) {
  return (
    <Show when={props.prompt}>
      {(prompt) => (
        <div
          class="mt-2 rounded-lg border border-accent/20 bg-black/20 p-2"
          data-blueprint-prompt
        >
          <div class="text-xs font-700 uppercase tracking-kicker text-muted-foreground">
            {t("mission.blueprintPromptLabel", props.locale)}
          </div>
          <p class="mt-1 text-xs leading-snug text-foreground/90">{prompt()}</p>
          <Show when={props.hint}>
            {(hint) => (
              <p class="mt-1.5 text-xs leading-snug text-muted-foreground" data-blueprint-hint>
                <span class="font-600 text-muted-foreground">
                  {t("mission.blueprintHintLabel", props.locale)}:{" "}
                </span>
                {hint()}
              </p>
            )}
          </Show>
        </div>
      )}
    </Show>
  );
}
