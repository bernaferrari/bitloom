import { createSignal } from "solid-js";
import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import { type ArchitecturePathId, type PathDifficulty } from "../lib/campaignPaths";
import { loadIsaFamily } from "../lib/isaLab";
import { PathPickerChoices } from "./PathPickerChoices";
import { PathPickerHeader } from "./PathPickerHeader";
import {
  commitArchitecturePath,
  enterPathShortName,
  initialDifficulty,
  initialPathId,
  loadCampaignSafe,
} from "./pathPickerModel";

export function PathPicker(props: {
  onChosen?: (pathId: ArchitecturePathId, difficulty: PathDifficulty) => void;
}) {
  const localeId = () => configuredLocale() as LocaleId;
  const initial = loadCampaignSafe();
  const [pathId, setPathId] = createSignal<ArchitecturePathId>(initialPathId(initial));
  const [diff, setDiff] = createSignal<PathDifficulty>(initialDifficulty(initial));

  function commit() {
    commitArchitecturePath(pathId(), diff());
    props.onChosen?.(pathId(), diff());
  }

  return (
    <div class="flex h-full min-h-0 flex-col px-3 py-4" data-path-picker="1">
      <PathPickerHeader locale={localeId()} />
      <PathPickerChoices
        locale={localeId()}
        pathId={pathId()}
        difficulty={diff()}
        onPath={setPathId}
        onDifficulty={setDiff}
      />
      <button type="button" class="cs-btn mt-3 w-full" data-path-enter onClick={commit}>
        {t("path.enterPath", localeId()).replace(
          "{name}",
          enterPathShortName(pathId(), localeId()),
        )}
      </button>
      <p class="mt-2 text-[12px] leading-snug text-muted-foreground" data-path-isa-skin>
        {t("path.isaSkinLine", localeId()).replace("{isa}", String(loadIsaFamily()))}
      </p>
    </div>
  );
}
