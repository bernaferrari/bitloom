import type { LocaleId } from "../lib/i18n";
import type { CurriculumSpineView } from "./curriculumSpineModel";
import { CurriculumSpineLabPath } from "./CurriculumSpineLabPath";
import { CurriculumSpineRemaining } from "./CurriculumSpineRemaining";

export function CurriculumSpineLabs(props: {
  locale: LocaleId;
  view: CurriculumSpineView;
  openSupport: (topic: string) => void;
  openMission: (missionId: string) => void;
}) {
  return (
    <>
      <CurriculumSpineRemaining
        locale={props.locale}
        view={props.view}
        openSupport={props.openSupport}
        openMission={props.openMission}
      />
      <CurriculumSpineLabPath
        locale={props.locale}
        view={props.view}
        openSupport={props.openSupport}
        openMission={props.openMission}
      />
    </>
  );
}
