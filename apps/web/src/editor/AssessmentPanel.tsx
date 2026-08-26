import type { AssessmentMode } from "./assessmentPanelModel";
import { AssessmentPanelSession } from "./AssessmentPanelSession";

export { VoltagePanel } from "./AssessmentVoltagePanel";

export function AssessmentPanel(props: {
  mode?: AssessmentMode;
  /** Prefer these domainIds when mode=practice (exam weak-domain handoff). */
  domainIds?: string[];
  onDone?: (score: number, pass?: boolean) => void;
}) {
  return <AssessmentPanelSession {...props} />;
}
