import { t, configuredLocale, type LocaleId } from "../lib/i18n";
import { createEffect, createMemo, createSignal, ErrorBoundary, lazy, Show } from "solid-js";
import { useParams, A } from "@solidjs/router";
import { Button, StatePanel } from "@signal-foundry/ui";
import { loadProject } from "../lib/projectStore";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { track } from "../lib/analytics";

const CircuitStudio = lazy(() =>
  import("../editor/CircuitStudioApp").then((module) => ({ default: module.CircuitStudio })),
);

export function ProjectPage() {
  const localeId = () => configuredLocale() as LocaleId;
  const params = useParams<{ projectId: string }>();
  const [selectedCircuit, setSelectedCircuit] = createSignal<string | null>(null);
  const [projectRevision, setProjectRevision] = createSignal(0);
  const [focusStudioOnMount, setFocusStudioOnMount] = createSignal(false);

  const selectCircuit = (id: string) => {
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

  return (
    <Show
      when={project()}
      fallback={
        <div class="p-8">
          <StatePanel
            state="error"
            title={t("project.notFound", localeId())}
            description={t("project.missingLocalBody", localeId())}
            action={
              <A href="/#support" data-project-support-home>
                <Button variant="ghost">{t("project.backHome", localeId())}</Button>
              </A>
            }
          />
        </div>
      }
    >
      {(p) => (
        <Show
          when={activeCircuitId()}
          keyed
          fallback={
            <div data-project-empty-tip>
              <StatePanel
                state="empty"
                title={t("project.noActiveCircuit", localeId())}
                description={t("project.emptyCircuitBody", localeId())}
              />
              <A
                href="/#support"
                class="cs-btn cs-btn--xs mt-2 inline-flex"
                data-project-empty-support-faq
              >
                {t("project.emptySupport", localeId())}
              </A>
            </div>
          }
        >
          {(id) => (
            <ErrorBoundary
              fallback={(err, reset) => (
                <div class="p-6 font-mono text-[12px] text-rose-100" data-studio-crash>
                  <div class="mb-2 text-[15px] font-700">
                    {t("project.studioFailed", localeId())}
                  </div>
                  <pre class="max-h-[50vh] overflow-auto whitespace-pre-wrap opacity-90">
                    {String(err)}
                    {"\n"}
                    {(err as Error)?.stack ?? ""}
                  </pre>
                  <p
                    class="mt-3 font-sans text-[12px] leading-snug text-rose-50/85"
                    data-studio-crash-tip
                  >
                    {t("project.crashTip", localeId())}
                  </p>
                  <A
                    href="/#support"
                    class="cs-btn cs-btn--xs mt-2 inline-flex"
                    data-project-crash-support-faq
                  >
                    {t("project.crashSupport", localeId())}
                  </A>
                  <button type="button" class="cs-btn mt-4" onClick={() => reset()}>
                    {t("project.retry", localeId())}
                  </button>
                </div>
              )}
            >
              <CircuitStudio
                project={p()}
                circuitId={id}
                circuitName={activeCircuitName()}
                onSelectCircuit={selectCircuit}
                focusOnMount={focusStudioOnMount()}
              />
            </ErrorBoundary>
          )}
        </Show>
      )}
    </Show>
  );
}
