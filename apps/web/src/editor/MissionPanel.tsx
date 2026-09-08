import { createMissionPanelState } from "./missionPanelState";
import { MissionPanelView } from "./MissionPanelView";
import type { MissionPanelProps } from "./missionPanelTypes";

export function MissionPanel(props: MissionPanelProps) {
  const s = createMissionPanelState(props);
  return (
    <MissionPanelView
      presentation={props.presentation}
      mission={s.liveMission()}
      embedded={props.embedded}
      locale={s.localeId()}
      copy={s.copy()}
      completed={s.completed()}
      certDone={s.certProg()?.done ?? 0}
      certTotal={s.certProg()?.total}
      labSearch={s.labSearch()}
      scaffoldHint={s.scaffoldHint()}
      onSearch={s.setLabSearch}
      predLocal={s.predLocal()}
      prediction={props.prediction}
      canLock={s.canLockPrediction()}
      locked={s.locked()}
      predKind={s.predCoach()}
      onPredChange={s.setPred}
      onLock={s.onLock}
      isBlueprint={s.isBlueprint()}
      bpAnswer={s.bpAnswer()}
      bpResult={s.bpResult()}
      onAnswerChange={s.setBpAnswer}
      onSubmit={s.submitBlueprint}
      check={s.effectiveCheck()}
      pct={s.pct()}
      failCoach={s.failCoach()}
      readiness={s.readiness()}
      mastery={props.mastery}
      frontier={s.frontier()}
      completedIds={props.completedIds}
      primaryCoachOwns={s.primaryCoachOwns()}
      capsules={s.missionList()}
      onSelect={props.onSelect}
      onCheck={s.onCheck}
      onNext={props.onNext}
    />
  );
}
