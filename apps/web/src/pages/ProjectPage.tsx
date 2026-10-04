import { configuredLocale, type LocaleId } from "../lib/i18n";
import {
  createEffect,
  createMemo,
  createSignal,
  ErrorBoundary,
  lazy,
  Show,
  Suspense,
} from "solid-js";
import { useParams, useSearchParams } from "@solidjs/router";
import { loadProject, saveProject } from "../lib/projectStore";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { track } from "../lib/analytics";
import { assessmentById } from "../lib/learningEvidence";
import { preloadStarterSeedRuntime } from "../editor/starterSeedRuntime";
import { createSessionClipboardStore } from "../editor/selection/sessionClipboard";
import { ProjectRouteState } from "./ProjectRouteState";
import "./ProjectRoute.css";

const CircuitStudio = lazy(() =>
  import("../editor/CircuitStudioApp").then((module) => ({ default: module.CircuitStudio })),
);

export function ProjectPage() {
  const localeId = () => configuredLocale() as LocaleId;
  const params = useParams<{ projectId: string }>();
  const [searchParams] = useSearchParams();
  const [selectedCircuit, setSelectedCircuit] = createSignal<string | null>(null);
  const [projectRevision, setProjectRevision] = createSignal(0);
  const [focusStudioOnMount, setFocusStudioOnMount] = createSignal(false);
  const sessionClipboard = createSessionClipboardStore();

  const selectCircuit = (id: string) => {
    const current = loadProject(params.projectId);
    const selected = current?.circuits.find((circuit) => circuit.id === id);
    if (
      (current?.metadata.playFirstMachineCircuitId || current?.metadata.playMachine === "score") &&
      selected
    ) {
      saveProject({
        ...current,
        activeCircuitId: selected.id,
        updatedAt: new Date().toISOString(),
      });
    }
    setFocusStudioOnMount(true);
    setProjectRevision((revision) => revision + 1);
    setSelectedCircuit(id);
  };

  const project = createMemo<ProjectDocument | null>(() => {
    projectRevision();
    const id = params.projectId;
    if (!id) return null;
    return loadProject(id);
  });

  createEffect(() => {
    const currentProject = project();
    if (!currentProject) return;
    const requestedSeed = sessionStorage.getItem(`cs:seed:${currentProject.id}`);
    if (requestedSeed && requestedSeed !== "blank") void preloadStarterSeedRuntime();
  });

  createEffect(() => {
    const p = project();
    if (p) track({ type: "project_open", projectId: p.id });
  });

  const activeCircuitId = createMemo(() => {
    const p = project();
    if (!p) return null;
    return selectedCircuit() ?? p.activeCircuitId ?? p.circuits[0]?.id ?? null;
  });

  const activeCircuitName = createMemo(() => {
    const p = project();
    const id = activeCircuitId();
    if (!p || !id) return "Main";
    return p.circuits.find((c) => c.id === id)?.name ?? "Main";
  });
  const learningAssessmentId = createMemo(() => {
    const id = String(searchParams.assessment ?? "");
    return assessmentById(id)?.id;
  });

  return (
    <Show when={project()} fallback={<ProjectRouteState locale={localeId()} state="missing" />}>
      {(p) => (
        <Show
          when={activeCircuitId()}
          keyed
          fallback={<ProjectRouteState locale={localeId()} state="empty" />}
        >
          {(id) => (
            <ErrorBoundary
              fallback={(error, reset) => (
                <ProjectRouteState
                  locale={localeId()}
                  state="crash"
                  error={error}
                  onRetry={reset}
                />
              )}
            >
              <Suspense fallback={<ProjectRouteState locale={localeId()} state="loading" />}>
                <CircuitStudio
                  project={p()}
                  circuitId={id}
                  circuitName={activeCircuitName()}
                  onSelectCircuit={selectCircuit}
                  focusOnMount={focusStudioOnMount()}
                  sessionClipboard={sessionClipboard}
                  {...(learningAssessmentId()
                    ? { learningAssessmentId: learningAssessmentId() as string }
                    : {})}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </Show>
      )}
    </Show>
  );
}
