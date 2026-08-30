import { Route, Router } from "@solidjs/router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AnalyticsSummary } from "../lib/analytics";
import { renderSolid, type RenderedSolid } from "../test/renderSolid";
import { AnalyticsDashboard } from "./AnalyticsDashboard";
import { HomeSupportCenter } from "./HomeSupportCenter";
import { ProjectRouteState } from "./ProjectRouteState";
import { QuizWorkspaceHeader } from "./QuizWorkspaceHeader";

let rendered: RenderedSolid | undefined;

afterEach(() => {
  rendered?.dispose();
  rendered = undefined;
  vi.restoreAllMocks();
});

function summary(total = 0): AnalyticsSummary {
  return {
    total,
    last7d: total,
    simRuns: total,
    avgDeltas: total ? 4 : 0,
    places: total * 2,
    wires: total * 3,
    exports: 0,
    comments: 0,
    topComponents: total ? [{ typeId: "C-AND", count: 2 }] : [],
    recent: [],
    byType: total ? { sim_run: total } : {},
  };
}

describe("secondary route surfaces", () => {
  it("renders analytics as a human dashboard with raw diagnostics collapsed", () => {
    const onClear = vi.fn();
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <AnalyticsDashboard
              locale="en"
              summary={summary(3)}
              playtime="24m"
              missions={4}
              achievements={2}
              crashes={[]}
              onRefresh={() => undefined}
              onClear={onClear}
            />
          )}
        />
      </Router>
    ));

    const dashboard = rendered.container;
    expect(dashboard.querySelectorAll("[data-analytics-kpis] article")).toHaveLength(4);
    expect(dashboard.textContent).toContain("Circuit practice");
    expect(dashboard.querySelector<HTMLDetailsElement>("[data-crash-log]")?.open).toBe(false);

    vi.spyOn(window, "confirm").mockReturnValue(true);
    dashboard.querySelector<HTMLButtonElement>("[data-analytics-clear]")?.click();
    expect(onClear).toHaveBeenCalledOnce();
  });

  it("keeps assessment rules closed while exposing mode and time honestly", () => {
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <QuizWorkspaceHeader
              locale="en"
              mode="practice"
              title="Practice check"
              domains={["Boolean logic"]}
            />
          )}
        />
      </Router>
    ));

    const header = rendered.container;
    expect(header.textContent).toContain("15-minute practice");
    expect(header.querySelector<HTMLDetailsElement>("[data-quiz-support-tip]")?.open).toBe(false);
    expect(header.querySelector("[data-practice-domains]")?.textContent).toContain("Boolean logic");
  });

  it("names independent assessment without exposing internal test terminology", () => {
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <>
              <QuizWorkspaceHeader locale="en" mode="heldout" title="Review" domains={[]} />
              <QuizWorkspaceHeader locale="pt-BR" mode="heldout" title="Revisão" domains={[]} />
            </>
          )}
        />
      </Router>
    ));

    const surface = rendered.container;
    expect(surface.textContent).toContain("Independent review");
    expect(surface.textContent).toContain("Revisão independente");
    expect(surface.textContent).not.toMatch(/held[- ]?out/i);
  });

  it("keeps task-first support and assessment guidance complete in Portuguese", () => {
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <>
              <HomeSupportCenter locale="pt-BR" hidden={false} />
              <QuizWorkspaceHeader
                locale="pt-BR"
                mode="practice"
                title="Verificação prática"
                domains={["Lógica booleana"]}
              />
              <ProjectRouteState locale="pt-BR" state="missing" />
            </>
          )}
        />
      </Router>
    ));

    const surface = rendered.container;
    expect(surface.textContent).toContain("Buscar na ajuda");
    expect(surface.textContent).toContain("A placa está vazia ou travada");
    expect(surface.textContent).toContain("Prática de 15 minutos");
    expect(surface.textContent).toContain("Este projeto não está neste dispositivo");
    expect(
      surface
        .querySelector("[data-project-route-state='missing'] a[href='/']")
        ?.classList.contains("cs-btn--primary"),
    ).toBe(true);
    expect(surface.querySelector<HTMLDetailsElement>("[data-quiz-support-tip]")?.open).toBe(false);
  });

  it("keeps project loading and recovery copy human while diagnostics stay on demand", () => {
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <div style={{ height: "720px" }}>
              <ProjectRouteState locale="en" state="loading" />
              <ProjectRouteState locale="en" state="empty" />
              <ProjectRouteState
                locale="en"
                state="crash"
                error={new Error("receiver failed")}
                onRetry={() => undefined}
              />
            </div>
          )}
        />
      </Router>
    ));

    const loading = rendered.container.querySelector("[data-project-route-state='loading']");
    expect(loading?.textContent).toContain("Your circuit will open in a moment.");
    expect(loading?.textContent).not.toMatch(/layout shift|reserved|editor and simulator/i);

    const empty = rendered.container.querySelector("[data-project-route-state='empty']");
    expect(empty?.textContent).toContain("There is no circuit to open");
    expect(empty?.textContent).toContain("Choose another project");

    const state = rendered.container.querySelector("[data-project-route-state='crash']");
    expect(state?.getAttribute("role")).toBe("alert");
    expect(state?.textContent).toContain("Try again");
    expect(state?.textContent).toContain("use Recovery to download or restore a backup");
    expect(state?.textContent).not.toMatch(/stored locally|reset action/i);
    expect(state?.querySelector<HTMLDetailsElement>(".cs-project-state-details")?.open).toBe(false);
    expect(state?.querySelector("[data-project-crash-support-faq]")).not.toBeNull();
  });

  it("gives the same concise project-state guidance in Portuguese", () => {
    rendered = renderSolid(() => (
      <Router>
        <Route
          path="/"
          component={() => (
            <>
              <ProjectRouteState locale="pt-BR" state="loading" />
              <ProjectRouteState locale="pt-BR" state="empty" />
              <ProjectRouteState locale="pt-BR" state="crash" onRetry={() => undefined} />
            </>
          )}
        />
      </Router>
    ));

    const surface = rendered.container;
    expect(surface.textContent).toContain("Seu circuito vai abrir em instantes.");
    expect(surface.textContent).toContain("Não há um circuito para abrir");
    expect(surface.textContent).toContain("use a Recuperação para baixar ou restaurar um backup");
    expect(surface.textContent).not.toMatch(/saltos na tela|espaço da placa|reservad|reinício/i);
  });
});
