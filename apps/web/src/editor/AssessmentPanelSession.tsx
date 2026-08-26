import { AssessmentPanelBody } from "./AssessmentPanelBody";
import type { AssessmentMode } from "./assessmentPanelModel";
import { createAssessmentSessionLive } from "./assessmentSessionLive";

export function AssessmentPanelSession(props: {
  mode?: AssessmentMode;
  domainIds?: string[];
  onDone?: (score: number, pass?: boolean) => void;
}) {
  return <AssessmentPanelBody {...createAssessmentSessionLive(props)} />;
}
