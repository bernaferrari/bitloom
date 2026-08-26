import { Show } from "solid-js";
import { type LocaleId } from "../lib/i18n";
import { MISSIONS } from "../lib/missions";
import { freePlayFirstLightId, pickMissionById } from "./missionRailFreePlayModel";
import { MissionRailFreePlayClearedActions } from "./MissionRailFreePlayClearedActions";
import { MissionRailFreePlayStartActions } from "./MissionRailFreePlayStartActions";

export function MissionRailFreePlayActions(props: {
  locale: LocaleId;
  cleared: boolean;
  done: readonly string[];
  onSelect: (m: (typeof MISSIONS)[number]) => void;
  onOpenArch?: () => void;
}) {
  const startFirstLight = () => {
    const m = pickMissionById(MISSIONS, freePlayFirstLightId());
    if (m) props.onSelect(m);
  };
  return (
    <Show
      when={props.cleared}
      fallback={
        <MissionRailFreePlayStartActions
          locale={props.locale}
          done={props.done}
          onFirstLight={startFirstLight}
          onSelect={props.onSelect}
        />
      }
    >
      <MissionRailFreePlayClearedActions
        locale={props.locale}
        done={props.done}
        onFirstLight={startFirstLight}
        onSelect={props.onSelect}
        {...(props.onOpenArch ? { onOpenArch: props.onOpenArch } : {})}
      />
    </Show>
  );
}
