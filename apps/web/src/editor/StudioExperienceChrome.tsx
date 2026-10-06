import type { ProjectDocument } from "@signal-foundry/project-model";
import { experienceFromMetadata } from "../lib/experience";
import type { StudioShellPort } from "./studioShellPort";
import { ExperienceChrome } from "./ExperienceChrome";
import { openPlayDemandContext, openPlayWorkloadContext } from "./playDemandNavigation";

/** The header follows the live project, including newly earned machine checkpoints. */
export function StudioExperienceChrome(props: {
  project: ProjectDocument;
  shell: Pick<
    StudioShellPort,
    | "props"
    | "localeId"
    | "choosePlayDirection"
    | "setInspectorTab"
    | "setRightPanelOpen"
    | "activeMission"
    | "missionCheck"
    | "goNextMission"
    | "runMissionCheck"
  >;
}) {
  return (
    <ExperienceChrome
      experience={experienceFromMetadata(props.project.metadata).id}
      locale={props.shell.localeId()}
      projectId={props.project.id}
      playCampaign={props.project.metadata.playCampaign}
      project={props.project}
      circuitId={props.shell.props.circuitId}
      {...(props.shell.activeMission()?.id
        ? { activeMissionId: props.shell.activeMission()!.id }
        : {})}
      activeMissionPassed={props.shell.missionCheck()?.ok === true}
      onSelectMachineCircuit={props.shell.props.onSelectCircuit}
      onContinueMachine={props.shell.goNextMission}
      onTestGoal={props.shell.runMissionCheck}
      onChoosePlayDirection={props.shell.choosePlayDirection}
      onOpenPlayWorkload={() => openPlayWorkloadContext(props.shell)}
      onOpenPlayDemand={() => openPlayDemandContext(props.shell)}
      {...(props.project.metadata.assignmentId
        ? { assignmentId: props.project.metadata.assignmentId }
        : {})}
    />
  );
}
