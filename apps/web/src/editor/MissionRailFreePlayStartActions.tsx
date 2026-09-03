import { Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { coachToastCopy } from "../lib/coachToastCopy";
import { MISSIONS } from "../lib/missions";
import { railHasBlink } from "./missionRailModel";
import {
  freePlayBrowseId,
  freePlaySandboxHint,
  pickMissionById,
  selectOrFirst,
} from "./missionRailFreePlayModel";

export function MissionRailFreePlayStartActions(props: {
  locale: LocaleId;
  done: readonly string[];
  onFirstLight: () => void;
  onSelect: (m: (typeof MISSIONS)[number]) => void;
}) {
  return (
    <>
      <button
        type="button"
        class="cs-btn mt-4 w-full"
        data-free-play-start-light
        onClick={props.onFirstLight}
      >
        {t("rail.startFirstLight", props.locale)}
      </button>
      <Show when={railHasBlink(props.done)}>
        <button
          type="button"
          class="cs-btn cs-btn--sm mt-2 w-full"
          data-free-play-browse
          onClick={() => {
            const m = selectOrFirst(pickMissionById(MISSIONS, freePlayBrowseId()), MISSIONS[0]);
            if (m) props.onSelect(m);
          }}
        >
          {t("rail.continueBothAgree", props.locale)}
        </button>
      </Show>
      <Show when={!railHasBlink(props.done)}>
        <p class="mt-3 text-[12px] leading-snug text-muted-foreground" data-free-play-hint>
          {coachToastCopy(freePlaySandboxHint(), props.locale)}
        </p>
      </Show>
    </>
  );
}
