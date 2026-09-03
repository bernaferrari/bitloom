import { A } from "@solidjs/router";
import { For, Show, createMemo, createSignal } from "solid-js";
import type { ProjectDocument } from "@signal-foundry/project-model";
import {
  validateAssignmentProjectIdentity,
  type AssignmentArtifact,
} from "../lib/classroomAssignment";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { loadProject, saveProject } from "../lib/projectStore";
import {
  classroomSubmissionState,
  persistClassroomSubmissionState,
  requiredEvidenceFor,
  runAssignmentTests,
  stateAfterTestRun,
  submitClassroomAssignment,
  type AssignmentTestRun,
  type ClassroomSubmissionState,
} from "../lib/classroomSubmission";

type Props = Readonly<{
  artifact: AssignmentArtifact;
  locale: LocaleId;
  projectId: string | null;
  onOpenStarter: () => void;
}>;

type Feedback = Readonly<{ tone: "success" | "error"; title: string; body: string }>;

function failedRunFeedback(run: AssignmentTestRun, locale: LocaleId): Feedback {
  const test = run.tests.find((item) => !item.ok);
  const vector = test?.vectors.find((item) => !item.ok);
  const mismatch = vector
    ? Object.entries(vector.expected).find(([key, expected]) =>
        vector.actual[key] !== (expected ? "1" : "0"),
      )
    : null;
  if (!test || !vector || !mismatch) {
    return {
      tone: "error",
      title: t("classroom.testFailedTitle", locale),
      body: run.error ?? t("classroom.testRunFailed", locale),
    };
  }
  const [output, expected] = mismatch;
  return {
    tone: "error",
    title: t("classroom.testFailedTitle", locale),
    body: t("classroom.testFailureDetail", locale)
      .replace("{test}", testLabel(test.testId, locale))
      .replace("{output}", output)
      .replace("{expected}", String(expected))
      .replace("{actual}", vector.actual[output] ?? "X"),
  };
}

function testLabel(testId: string, locale: LocaleId): string {
  if (testId === "on") return locale === "pt-BR" ? "Entrada ligada" : "Input on";
  return testId;
}

function evidenceLabel(kind: "project" | "test-results" | "explanation", locale: LocaleId): string {
  if (kind === "project") return locale === "pt-BR" ? "Projeto salvo" : "Project saved";
  if (kind === "test-results") return locale === "pt-BR" ? "Testes visíveis" : "Visible tests";
  return locale === "pt-BR" ? "Explicação" : "Explanation";
}

function stateProject(projectId: string | null, artifact: AssignmentArtifact): ProjectDocument | null {
  const project = projectId ? loadProject(projectId) : null;
  return validateAssignmentProjectIdentity(project, artifact).ok ? project : null;
}

export function ClassroomAssignmentWorkspace(props: Props) {
  const [project, setProject] = createSignal<ProjectDocument | null>(
    stateProject(props.projectId, props.artifact),
  );
  const [state, setState] = createSignal<ClassroomSubmissionState | null>(
    project() ? classroomSubmissionState(project()!, props.artifact.id) : null,
  );
  const [run, setRun] = createSignal<AssignmentTestRun | null>(state()?.lastRun ?? null);
  const [explanation, setExplanation] = createSignal(state()?.explanation ?? "");
  const [feedback, setFeedback] = createSignal<Feedback | null>(null);
  const [busy, setBusy] = createSignal(false);

  const evidence = createMemo(() => {
    const current = project();
    const currentState = state();
    return current && currentState
      ? requiredEvidenceFor(props.artifact, current, {
          ...currentState,
          explanation: explanation(),
        })
      : ({ project: false, "test-results": false, explanation: false } as const);
  });
  const canSubmit = createMemo(() =>
    props.artifact.submission.requiredEvidence.every((kind) => evidence()[kind]),
  );

  function persist(nextState: ClassroomSubmissionState, current = project()): void {
    if (!current) return;
    const nextProject = persistClassroomSubmissionState(current, nextState);
    saveProject(nextProject);
    setProject(nextProject);
    setState(nextState);
  }

  function refreshProject(): ProjectDocument | null {
    const current = stateProject(props.projectId, props.artifact);
    if (!current) return null;
    const nextState = classroomSubmissionState(current, props.artifact.id);
    setProject(current);
    setState(nextState);
    setRun(nextState.lastRun);
    setExplanation(nextState.explanation);
    return current;
  }

  async function runTests(): Promise<void> {
    const current = refreshProject();
    const currentState = state();
    if (!current || !currentState || busy()) return;
    setBusy(true);
    try {
      const result = await runAssignmentTests(props.artifact, current);
      const nextState = stateAfterTestRun(props.artifact, current, currentState, result);
      persist(nextState, current);
      setRun(result);
      setFeedback(result.ok
        ? {
            tone: "success",
            title: t("classroom.testsPassedTitle", props.locale),
            body: t("classroom.testRunPassed", props.locale),
          }
        : failedRunFeedback(result, props.locale));
    } finally {
      setBusy(false);
    }
  }

  function updateExplanation(value: string): void {
    setExplanation(value);
    const current = project();
    const currentState = state();
    if (current && currentState) persist({ ...currentState, explanation: value }, current);
  }

  function submit(): void {
    const current = refreshProject();
    const currentState = state();
    if (!current || !currentState || busy()) return;
    setBusy(true);
    try {
      const decision = submitClassroomAssignment(
        props.artifact,
        current,
        { ...currentState, explanation: explanation() },
        explanation(),
      );
      persist(decision.state, current);
      setFeedback({
        tone: decision.ok ? "success" : "error",
        title: t(decision.ok ? "classroom.submittedTitle" : "classroom.submissionBlockedTitle", props.locale),
        body: decision.ok ? t("classroom.submissionSaved", props.locale) : decision.issues.join(" · "),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section class="cs-classroom-assignment" data-classroom-workspace aria-labelledby="classroom-assignment-title">
      <header class="cs-classroom-assignment__header">
        <div>
          <p class="cs-classroom-assignment__eyebrow">{t("home.experience.classroomLabel", props.locale)}</p>
          <h2 id="classroom-assignment-title">{t("classroom.workspaceTitle", props.locale)}</h2>
          <p>{t("classroom.workspaceBlurb", props.locale)}</p>
        </div>
        <span class="cs-quiz-mode">{props.artifact.title}</span>
      </header>

      <div class="cs-classroom-steps" aria-label={t("classroom.workflow", props.locale)}>
        <article data-classroom-step="build">
          <span>01</span>
          <strong>{t("classroom.stepBuild", props.locale)}</strong>
          <p>{t("classroom.stepBuildHint", props.locale)}</p>
        </article>
        <article data-classroom-step="test">
          <span>02</span>
          <strong>{t("classroom.stepTest", props.locale)}</strong>
          <p>{t("classroom.stepTestHint", props.locale)}</p>
        </article>
        <article data-classroom-step="submit">
          <span>03</span>
          <strong>{t("classroom.stepSubmit", props.locale)}</strong>
          <p>{t("classroom.stepSubmitHint", props.locale)}</p>
        </article>
      </div>

      <div class="cs-classroom-assignment__brief">
        <div>
          <h3>{t("classroom.assignmentTitle", props.locale)}</h3>
          <p>{t("classroom.assignmentLocal", props.locale)}</p>
        </div>
        <dl>
          <div><dt>{t("classroom.allowedParts", props.locale)}</dt><dd>{props.artifact.allowedComponents.length}</dd></div>
          <div><dt>{t("classroom.visibleTests", props.locale)}</dt><dd>{props.artifact.visibleTests.length}</dd></div>
          <div><dt>{t("classroom.rubric", props.locale)}</dt><dd>{props.artifact.rubric.reduce((sum, item) => sum + item.points, 0)} {t("classroom.points", props.locale)}</dd></div>
        </dl>
      </div>

      <Show when={project()} fallback={
        <div class="cs-classroom-empty" data-classroom-empty>
          <div>
            <strong>{t("classroom.noProject", props.locale)}</strong>
            <p>{t("classroom.noProjectHint", props.locale)}</p>
          </div>
          <button type="button" class="cs-btn cs-btn--primary" onClick={props.onOpenStarter} data-open-assignment-starter>
            {t("classroom.openStarter", props.locale)}
          </button>
        </div>
      }>
        <div class="cs-classroom-project" data-classroom-project>
          <div class="cs-classroom-project__topline">
            <div>
              <span class="cs-classroom-assignment__eyebrow">{t("classroom.projectLabel", props.locale)}</span>
              <strong>{project()!.name}</strong>
            </div>
            <A class="cs-btn cs-btn--secondary cs-btn--sm" href={`/project/${project()!.id}`} data-open-classroom-project>
              {t("classroom.openProject", props.locale)}
            </A>
          </div>

          <div class="cs-classroom-evidence" data-classroom-evidence>
            <div class="cs-classroom-evidence__heading">
              <h3>{t("classroom.evidenceTitle", props.locale)}</h3>
              <span>{state()?.attempts ?? 0}/{props.artifact.submission.maxAttempts} {t("classroom.attempts", props.locale)}</span>
            </div>
            <div class="cs-classroom-evidence__list">
              <For each={props.artifact.submission.requiredEvidence}>
                {(kind) => <div data-evidence-kind={kind} data-evidence-ready={evidence()[kind] ? "true" : "false"}>
                  <span aria-hidden="true">{evidence()[kind] ? "✓" : "○"}</span>
                  <span>
                    {evidenceLabel(kind, props.locale)}
                    <span class="sr-only">
                      {` — ${t(
                        evidence()[kind]
                          ? "classroom.evidenceReady"
                          : "classroom.evidencePending",
                        props.locale,
                      )}`}
                    </span>
                  </span>
                </div>}
              </For>
            </div>
          </div>

          <Show when={run()}>
            {(lastRun) => <div class="cs-classroom-test-run" data-classroom-test-run>
              <div class="cs-classroom-evidence__heading">
                <h3>{t("classroom.testResults", props.locale)}</h3>
                <strong>{lastRun().passed}/{lastRun().total}</strong>
              </div>
              <div class="cs-classroom-test-list">
                <For each={lastRun().tests}>
                  {(test) => <div data-classroom-test={test.testId} data-test-ok={test.ok ? "true" : "false"}>
                    <span aria-hidden="true">{test.ok ? "✓" : "!"}</span>
                    <span>{testLabel(test.testId, props.locale)}</span>
                    <small>{test.passed}/{test.total}</small>
                  </div>}
                </For>
              </div>
            </div>}
          </Show>

          <Show when={props.artifact.submission.requiredEvidence.includes("explanation")}>
            <label class="cs-classroom-explanation" for="classroom-explanation">
              <span>{t("classroom.explanationLabel", props.locale)}</span>
              <small>{t("classroom.explanationHint", props.locale)}</small>
              <textarea id="classroom-explanation" value={explanation()} onInput={(event) => updateExplanation(event.currentTarget.value)} />
            </label>
          </Show>

          <div class="cs-classroom-actions">
            <button type="button" class="cs-btn cs-btn--secondary" onClick={runTests} disabled={busy() || state()?.status === "submitted"} data-run-assignment-tests>
              {busy() ? t("classroom.working", props.locale) : t("classroom.runTests", props.locale)}
            </button>
            <button type="button" class="cs-btn cs-btn--primary" onClick={submit} disabled={busy() || !canSubmit() || state()?.status === "submitted"} data-submit-assignment>
              {state()?.status === "submitted" ? t("classroom.submitted", props.locale) : t("classroom.submit", props.locale)}
            </button>
          </div>
          <Show when={feedback()}>
            {(notice) => (
              <div
                class="cs-classroom-status"
                data-tone={notice().tone}
                role={notice().tone === "error" ? "alert" : "status"}
                aria-live="polite"
                data-classroom-status
              >
                <span aria-hidden="true">{notice().tone === "error" ? "!" : "✓"}</span>
                <div>
                  <strong>{notice().title}</strong>
                  <p>{notice().body}</p>
                </div>
              </div>
            )}
          </Show>
        </div>
      </Show>
    </section>
  );
}
