import type { YComponent, YWire, UndoStack } from "@signal-foundry/collab";
import type { Mission } from "../lib/missions";
import { gradeHeldOutCircuit, type LearningAssessment } from "../lib/learningEvidence";
import {
  circuitAssessmentSkillId,
  clearCircuitAssessmentResult,
  saveCircuitAssessmentResult,
  type CircuitAssessmentResult,
} from "../lib/learningAssessmentRoute";
import { createStudyEventRecorder, type StudyEventRecorder } from "../lib/telemetry";
import { recordRetrievalSession } from "../lib/retrievalProgress";

type StudyLearningPorts = {
  projectId: string;
  learningAssessment: () => LearningAssessment | null;
  setActiveMissionSignal: (mission: Mission | null) => void;
  listComponents: () => YComponent[];
  listWires: () => YWire[];
  setLearningAssessmentResult: (result: CircuitAssessmentResult | null) => void;
  setStatus: (message: string) => void;
  studyExportedStatus: () => string;
  getUndo: () => UndoStack | undefined;
  getActiveMission: () => Mission | null;
  canMutate: () => boolean;
  onHistoryApplied?: () => void;
};

export type StudioLearningSession = {
  studyEvents: StudyEventRecorder;
  setActiveMission: (mission: Mission | null) => void;
  completeStudyTask: (taskId: string) => void;
  performHistory: (redo: boolean) => void;
  exportStudyData: () => void;
  submitLearningAssessment: () => ReturnType<typeof gradeHeldOutCircuit> | null;
  retryLearningAssessment: () => void;
  dispose: () => void;
};

/**
 * Owns the learning-session boundary for the editor.
 *
 * Mission selection is UI state, but task lifecycle, assessment evidence, and
 * the explicit study-data export are one domain concern. Keeping that concern
 * behind callbacks lets the canvas shell expose signals without becoming the
 * owner of telemetry or grading rules.
 */
export function createStudioLearningSession(ports: StudyLearningPorts): StudioLearningSession {
  const studyEvents = createStudyEventRecorder({
    sessionId: `studio-${ports.projectId}-${Date.now()}`,
  });
  let activeStudyTask: string | null = null;

  const setActiveMission = (mission: Mission | null): void => {
    const nextTask = mission?.id ?? null;
    if (nextTask === activeStudyTask) {
      ports.setActiveMissionSignal(mission);
      return;
    }
    if (activeStudyTask) studyEvents.abandonTask(activeStudyTask);
    activeStudyTask = nextTask;
    if (nextTask) studyEvents.startTask(nextTask);
    ports.setActiveMissionSignal(mission);
  };

  const completeStudyTask = (taskId: string): void => {
    studyEvents.completeTask(taskId);
    if (activeStudyTask === taskId) activeStudyTask = null;
  };

  const performHistory = (redo: boolean): void => {
    if (!ports.canMutate()) return;
    const history = ports.getUndo();
    if (!history || !(redo ? history.canRedo() : history.canUndo())) return;
    if (redo) {
      history.redo();
      ports.onHistoryApplied?.();
      return;
    }
    history.undo();
    ports.onHistoryApplied?.();
    const missionId = ports.getActiveMission()?.id;
    if (missionId) studyEvents.recordUndo(missionId);
  };

  const exportStudyData = (): void => {
    const blob = new Blob([studyEvents.exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `signal-foundry-study-${ports.projectId}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    ports.setStatus(ports.studyExportedStatus());
  };

  const submitLearningAssessment = (): ReturnType<typeof gradeHeldOutCircuit> | null => {
    const assessment = ports.learningAssessment();
    if (!assessment) return null;
    const checked = gradeHeldOutCircuit(assessment.id, ports.listComponents(), ports.listWires());
    const now = new Date();
    const saved = saveCircuitAssessmentResult(ports.projectId, assessment.id, checked, now);
    ports.setLearningAssessmentResult(saved);
    const skillId = circuitAssessmentSkillId(assessment.id);
    if (skillId) {
      recordRetrievalSession(
        [{ id: assessment.id, domainId: skillId }],
        [{ id: assessment.id, ok: checked.ok }],
        now,
      );
    }
    ports.setStatus(saved.message);
    return checked;
  };

  const retryLearningAssessment = (): void => {
    const assessment = ports.learningAssessment();
    if (!assessment) return;
    clearCircuitAssessmentResult(ports.projectId, assessment.id);
    ports.setLearningAssessmentResult(null);
    ports.setStatus(assessment.objective);
  };

  return {
    studyEvents,
    setActiveMission,
    completeStudyTask,
    performHistory,
    exportStudyData,
    submitLearningAssessment,
    retryLearningAssessment,
    dispose: () => {
      if (activeStudyTask) studyEvents.abandonTask(activeStudyTask);
    },
  };
}
