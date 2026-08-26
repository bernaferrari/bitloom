import { Show } from "solid-js";
import { Button } from "@signal-foundry/ui";
import { t, type LocaleId } from "../lib/i18n";
import { showNextAction } from "./missionPanelModel";

export function MissionPanelFooter(props: {
  locale: LocaleId;
  isBlueprint: boolean;
  checkDisabled: boolean;
  checkOk?: boolean | undefined;
  blueprintOk?: boolean | undefined;
  completed: boolean;
  onCheck: () => void;
  onNext?: (() => void) | undefined;
}) {
  return (
      <div class="flex gap-2 border-t border-border/70 px-3 py-2">
        <Show when={!props.isBlueprint}>
          <Button class="flex-1" disabled={props.checkDisabled} onClick={() => props.onCheck()}>
            {t("mission.testStructure", props.locale)}
          </Button>
        </Show>
        <Show when={showNextAction(props.checkOk, props.blueprintOk, props.completed)}>
          <Button variant="soft" onClick={() => props.onNext?.()}>
            {t("mission.next", props.locale)}
          </Button>
        </Show>
      </div>
  );
}
