import { Show, createSignal } from "solid-js";
import { useNavigate, useSearchParams, A } from "@solidjs/router";
import { AssessmentPanel } from "../editor/AssessmentPanel";
import { uiText as t, configuredLocale, type LocaleId } from "../lib/i18n";
import { domainById } from "../lib/foundryCurriculum";
import { domainCopy } from "../lib/foundryCopy";
import { CircuitAssessmentLauncher } from "../editor/CircuitAssessmentLauncher";
import { createCircuitAssessmentProject } from "../lib/learningAssessmentRoute";
import { QuizWorkspaceHeader, type QuizMode } from "./QuizWorkspaceHeader";
import "./SecondaryRoutes.css";
import "./QuizRoute.css";
import {
  createClassroomProject,
  INTRO_ASSIGNMENT,
  INTRO_ASSIGNMENT_ID,
  validateAssignmentProjectIdentity,
} from "../lib/classroomAssignment";
import { listProjects, loadProject, saveProject } from "../lib/projectStore";
import { ClassroomAssignmentWorkspace } from "./ClassroomAssignmentWorkspace";

function humanizeDomain(id: string, locale: LocaleId): string {
  const d = domainById(id);
  if (d) {
    return domainCopy(id, locale, d).title;
  }
  return id.replace(/_/g, " ");
}

export function QuizPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [localeId] = createSignal<LocaleId>(configuredLocale());
  const mode = (): QuizMode =>
    params.mode === "exam"
      ? "exam"
      : params.mode === "delayed"
        ? "delayed"
        : params.mode === "heldout"
          ? "heldout"
          : params.mode === "circuit"
            ? "circuit"
            : params.mode === "path"
              ? "path"
              : "practice";
  const assignment = () =>
    String(params.assignment ?? "") === INTRO_ASSIGNMENT_ID ? INTRO_ASSIGNMENT : null;
  const openAssignmentStarter = () => {
    const assignmentValue = assignment();
    if (!assignmentValue) return;
    const project = createClassroomProject(assignmentValue);
    saveProject(project);
    navigate(`/project/${project.id}?assignment=${encodeURIComponent(assignmentValue.id)}`);
  };
  const assignmentProjectId = () => {
    const assignmentValue = assignment();
    if (!assignmentValue) return null;
    const requested = String(params.project ?? "").trim();
    const candidate = requested
      ? loadProject(requested)
      : listProjects().find((project) => validateAssignmentProjectIdentity(project, assignmentValue).ok) ?? null;
    return validateAssignmentProjectIdentity(candidate, assignmentValue).ok ? candidate!.id : null;
  };
  const domainIds = () => {
    const raw = String(params.domains ?? "").trim();
    if (!raw) {
      try {
        const s = sessionStorage.getItem("circuit-studio.examWeakDomains");
        if (s) return JSON.parse(s) as string[];
      } catch {
        /* */
      }
      return [] as string[];
    }
    return raw
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);
  };

  const title = () => {
    const m = assignment() ? "classroom" : mode();
    if (m === "exam") return t("quiz.examTitle", localeId());
    if (m === "delayed") return t("quiz.delayedTitle", localeId());
    if (m === "heldout") return t("quiz.heldoutTitle", localeId());
    if (m === "circuit")
      return localeId() === "pt-BR" ? "Avaliação prática de circuitos" : "Circuit build assessment";
    if (m === "classroom") return t("classroom.workspaceTitle", localeId());
    if (m === "path") return t("quiz.pathTitle", localeId());
    if (domainIds().length) return t("quiz.practiceWeakTitle", localeId());
    return t("quiz.practiceTitle", localeId());
  };

  return (
    <main
      class="cs-scroll cs-secondary-route cs-quiz-page"
      data-quiz-page
      data-assignment-id={assignment()?.id}
      aria-labelledby="quiz-page-title"
    >
      <div class="cs-quiz-workspace">
        <QuizWorkspaceHeader
          locale={localeId()}
          mode={assignment() ? "classroom" : mode()}
          title={title()}
          domains={domainIds().map((domain) => humanizeDomain(domain, localeId()))}
        />
        <section class="cs-scroll cs-quiz-assessment" aria-label={title()}>
          <Show
            when={assignment()}
            fallback={
              <Show
                when={mode() === "circuit"}
                fallback={
                  <>
                    <Show when={mode() === "heldout" || mode() === "delayed"}>
                      <A
                        href="/quiz?mode=circuit"
                        class="cs-btn mx-3 mt-3 flex"
                        data-open-circuit-assessments
                      >
                        {localeId() === "pt-BR"
                          ? "Abrir avaliações de construção"
                          : "Open circuit build assessments"}
                      </A>
                    </Show>
                    <AssessmentPanel
                      mode={
                        mode() === "exam"
                          ? "exam"
                          : mode() === "delayed"
                            ? "delayed"
                            : mode() === "heldout"
                              ? "heldout"
                              : mode() === "path"
                                ? "path"
                                : "practice"
                      }
                      domainIds={domainIds()}
                      onDone={() => {
                        /* stay on page; results shown in panel */
                      }}
                    />
                  </>
                }
              >
                <CircuitAssessmentLauncher
                  locale={localeId()}
                  onLaunch={(assessmentId) => {
                    const launch = createCircuitAssessmentProject(assessmentId);
                    if (launch) navigate(launch.href);
                  }}
                />
              </Show>
            }
          >
            {(item) => (
              <ClassroomAssignmentWorkspace
                artifact={item()}
                locale={localeId()}
                projectId={assignmentProjectId()}
                onOpenStarter={openAssignmentStarter}
              />
            )}
          </Show>
        </section>
      </div>
    </main>
  );
}
