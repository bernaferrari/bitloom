import { uiText as t, type LocaleId } from "../lib/i18n";
import { MISSIONS } from "../lib/missions";
import { mergeCompletedIds, railSpineCleared } from "./missionRailModel";
import { MissionRailFreePlayActions } from "./MissionRailFreePlayActions";
import { MissionRailFreePlayChrome } from "./MissionRailFreePlayChrome";

export function MissionRailFreePlay(props: {
  locale: LocaleId;
  completedIds: string[];
  sessionCompletedIds: string[];
  progressCompleted: string[];
  onSelect: (m: (typeof MISSIONS)[number]) => void;
  onOpenArch?: () => void;
}) {
  const done = () =>
    mergeCompletedIds(props.completedIds, props.sessionCompletedIds, props.progressCompleted);
  const cleared = () => railSpineCleared(done());
  return (
    <div
      class="flex h-full min-h-0 flex-col px-3 py-4"
      data-free-play-rail="1"
      role="complementary"
      aria-label={t("rail.freePlayPlain", props.locale)}
    >
      <MissionRailFreePlayChrome locale={props.locale} cleared={cleared()} />
      <MissionRailFreePlayActions
        locale={props.locale}
        cleared={cleared()}
        done={done()}
        onSelect={props.onSelect}
        {...(props.onOpenArch ? { onOpenArch: props.onOpenArch } : {})}
      />
    </div>
  );
}
