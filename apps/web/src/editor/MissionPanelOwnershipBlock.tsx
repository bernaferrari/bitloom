import { Show } from "solid-js";
import { uiText as t } from "../lib/i18n";
import { dispatchMissionSupport, ownedBorrowedLine } from "./missionPanelModel";
import type { MissionPanelProgressProps } from "./missionPanelTypes";

export function MissionPanelOwnershipBlock(props: MissionPanelProgressProps) {
  const locale = () => props.locale;
  return (
    <Show when={props.frontier && !props.primaryCoachOwns}>
      <div class="mb-3 rounded-lg border border-border/60 px-2.5 py-2 text-[12px]" data-ownership>
        <div class="font-600">{t("mission.ownership", locale())}</div>
        <p class="mt-1 text-muted-foreground">
          {ownedBorrowedLine(
            props.frontier!.owned,
            props.frontier!.total,
            props.frontier!.borrowed,
            locale(),
          )}
        </p>
        <button
          type="button"
          class="cs-btn cs-btn--xs mt-1.5 w-full"
          data-ownership-support-faq
          onClick={() => dispatchMissionSupport("hierarchy")}
        >
          {t("mission.ownershipSupport", locale())}
        </button>
      </div>
    </Show>
  );
}
