import { A } from "@solidjs/router";
import { For, Show, createSignal } from "solid-js";
import type { AnalyticsSummary, StoredEvent } from "../lib/analytics";
import type { LocaleId } from "../lib/i18n";

export type AnalyticsDashboardProps = Readonly<{
  locale: LocaleId;
  summary: AnalyticsSummary;
  playtime: string;
  missions: number;
  achievements: number;
  crashes: readonly Readonly<{ at: number; message: string }>[];
  onRefresh: () => void;
  onClear: () => void;
}>;

function eventLabel(event: StoredEvent, locale: LocaleId) {
  const pt = locale === "pt-BR";
  const labels: Record<StoredEvent["type"], string> = {
    project_create: pt ? "Projeto criado" : "Created a project",
    project_open: pt ? "Projeto aberto" : "Opened a project",
    sim_run: pt ? "Simulação executada" : "Ran a simulation",
    component_place: pt ? "Componente colocado" : "Placed a component",
    wire_add: pt ? "Fio conectado" : "Connected a wire",
    group_create: pt ? "Grupo criado" : "Created a group",
    comment_add: pt ? "Comentário adicionado" : "Added a comment",
    export: pt ? "Projeto exportado" : "Exported a project",
    debug_inspect: pt ? "Sinal inspecionado" : "Inspected a signal",
    session_start: pt ? "Sessão iniciada" : "Started a session",
    mission_complete: pt ? "Lição concluída" : "Completed a lesson",
    blueprint_save: pt ? "Blueprint salvo" : "Saved a blueprint",
    module_fold: pt ? "Módulo criado" : "Created a module",
    version_save: pt ? "Versão salva" : "Saved a version",
    version_restore: pt ? "Versão restaurada" : "Restored a version",
  };
  return labels[event.type];
}

function componentLabel(typeId: string) {
  return typeId.replace(/^C-/, "").replace(/[-_]/g, " ");
}

function eventTime(at: number, locale: LocaleId) {
  const date = new Date(at);
  return Number.isFinite(date.getTime())
    ? { text: date.toLocaleString(locale), iso: date.toISOString() }
    : { text: locale === "pt-BR" ? "Data indisponível" : "Date unavailable", iso: undefined };
}

export function AnalyticsDashboard(props: AnalyticsDashboardProps) {
  const [notice, setNotice] = createSignal("");
  const copy = () =>
    props.locale === "pt-BR"
      ? {
          eyebrow: "Progresso local",
          title: "Seu trabalho no estúdio",
          description:
            "Veja ritmo de prática, construções e atividade recente. Estes dados ficam somente neste dispositivo.",
          local: "Somente neste dispositivo",
          home: "Voltar ao início",
          refresh: "Atualizar",
          studio: "Tempo no estúdio",
          missions: "Lições concluídas",
          achievements: "Conquistas",
          week: "Ações nos últimos 7 dias",
          practice: "Prática de circuitos",
          practiceBody: "Um resumo do que você construiu e testou.",
          simulations: "Simulações",
          components: "Componentes colocados",
          wires: "Fios conectados",
          exports: "Exportações",
          common: "Componentes mais usados",
          recent: "Atividade recente",
          none: "Ainda não há atividade local.",
          start: "Começar uma lição",
          diagnostics: "Diagnósticos e privacidade",
          diagnosticsHint:
            "Confira dados brutos, falhas locais ou apague somente o histórico de uso.",
          total: "Eventos locais",
          deltas: "Deltas médios por simulação",
          comments: "Comentários",
          crash: "Falhas registradas",
          noCrashes: "Nenhuma falha registrada.",
          raw: "Atividade bruta",
          clear: "Apagar histórico de uso…",
          clearConfirm:
            "Apagar o histórico local de uso? Projetos e progresso não serão removidos.",
          emptyComponents:
            "Seus componentes mais usados aparecerão depois que você colocar peças em um projeto.",
          emptyRecent: "Ainda não há ações recentes para mostrar.",
          refreshed: "Atividade atualizada.",
          cleared: "Histórico de uso apagado. Projetos e progresso foram mantidos.",
          help: "Abrir central de ajuda",
        }
      : {
          eyebrow: "Local progress",
          title: "Your studio activity",
          description:
            "See practice rhythm, builds, and recent activity. This data stays on this device.",
          local: "On this device only",
          home: "Back home",
          refresh: "Refresh",
          studio: "Studio time",
          missions: "Lessons complete",
          achievements: "Achievements",
          week: "Actions in the last 7 days",
          practice: "Circuit practice",
          practiceBody: "A readable summary of what you built and tested.",
          simulations: "Simulations",
          components: "Components placed",
          wires: "Wires connected",
          exports: "Exports",
          common: "Most-used components",
          recent: "Recent activity",
          none: "There is no local activity yet.",
          start: "Start a lesson",
          diagnostics: "Diagnostics and privacy",
          diagnosticsHint:
            "Inspect raw data, review local crashes, or clear only the usage history.",
          total: "Local events",
          deltas: "Average deltas per simulation",
          comments: "Comments",
          crash: "Recorded crashes",
          noCrashes: "No crashes recorded.",
          raw: "Raw activity",
          clear: "Clear usage history…",
          clearConfirm:
            "Clear local usage history? Projects and learning progress will stay intact.",
          emptyComponents:
            "Your most-used components will appear after you place parts in a project.",
          emptyRecent: "There are no recent actions to show yet.",
          refreshed: "Activity refreshed.",
          cleared: "Usage history cleared. Projects and learning progress are intact.",
          help: "Open help center",
        };

  const kpis = () =>
    [
      [copy().studio, props.playtime],
      [copy().missions, String(props.missions)],
      [copy().achievements, String(props.achievements)],
      [copy().week, String(props.summary.last7d)],
    ] as const;
  const practiceMetrics = () =>
    [
      [copy().simulations, props.summary.simRuns],
      [copy().components, props.summary.places],
      [copy().wires, props.summary.wires],
      [copy().exports, props.summary.exports],
    ] as const;

  return (
    <div class="cs-analytics-dashboard">
      <header class="cs-route-hero">
        <div>
          <p class="cs-learn-kicker">{copy().eyebrow}</p>
          <h1 id="analytics-page-title">{copy().title}</h1>
          <p>{copy().description}</p>
          <span class="cs-local-pill">{copy().local}</span>
        </div>
        <nav aria-label={props.locale === "pt-BR" ? "Ações de análises" : "Analytics actions"}>
          <A href="/" class="cs-btn cs-btn--secondary">
            {copy().home}
          </A>
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            data-analytics-refresh
            onClick={() => {
              props.onRefresh();
              setNotice(copy().refreshed);
            }}
          >
            {copy().refresh}
          </button>
        </nav>
      </header>
      <p class="cs-analytics-status" role="status" aria-live="polite" data-analytics-status>
        {notice()}
      </p>

      <section class="cs-analytics-kpis" data-analytics-kpis aria-label={copy().eyebrow}>
        <For each={kpis()}>
          {([label, value]) => (
            <article>
              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          )}
        </For>
      </section>

      <Show
        when={props.summary.total > 0}
        fallback={
          <section class="cs-route-empty" data-analytics-empty>
            <h2>{copy().none}</h2>
            <p>{copy().practiceBody}</p>
            <A href="/#learn" class="cs-btn cs-btn--primary">
              {copy().start}
            </A>
          </section>
        }
      >
        <section class="cs-analytics-practice" aria-labelledby="analytics-practice-title">
          <header>
            <h2 id="analytics-practice-title">{copy().practice}</h2>
            <p>{copy().practiceBody}</p>
          </header>
          <div class="cs-analytics-metrics">
            <For each={practiceMetrics()}>
              {([label, value]) => (
                <div>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              )}
            </For>
          </div>
        </section>

        <div class="cs-analytics-columns">
          <section data-analytics-places>
            <h2>{copy().common}</h2>
            <Show
              when={props.summary.topComponents.length > 0}
              fallback={<p class="cs-analytics-empty-note">{copy().emptyComponents}</p>}
            >
              <ol>
                <For each={props.summary.topComponents}>
                  {(row) => (
                    <li>
                      <span>{componentLabel(row.typeId)}</span>
                      <strong>{row.count}</strong>
                    </li>
                  )}
                </For>
              </ol>
            </Show>
          </section>
          <section data-analytics-recent>
            <h2>{copy().recent}</h2>
            <Show
              when={props.summary.recent.length > 0}
              fallback={<p class="cs-analytics-empty-note">{copy().emptyRecent}</p>}
            >
              <ol>
                <For each={props.summary.recent.slice(0, 6)}>
                  {(event) => (
                    <li>
                      <span>{eventLabel(event, props.locale)}</span>
                      <time datetime={eventTime(event.t, props.locale).iso}>
                        {eventTime(event.t, props.locale).text}
                      </time>
                    </li>
                  )}
                </For>
              </ol>
            </Show>
          </section>
        </div>
      </Show>

      <details class="cs-analytics-diagnostics" data-crash-log>
        <summary>
          <span>{copy().diagnostics}</span>
          <small>{copy().diagnosticsHint}</small>
        </summary>
        <div class="cs-analytics-diagnostic-grid">
          <dl data-analytics-sim>
            <div>
              <dt>{copy().total}</dt>
              <dd data-analytics-total>{props.summary.total}</dd>
            </div>
            <div>
              <dt>{copy().deltas}</dt>
              <dd>{props.summary.avgDeltas}</dd>
            </div>
            <div>
              <dt>{copy().comments}</dt>
              <dd>{props.summary.comments}</dd>
            </div>
          </dl>
          <section>
            <h3>{copy().crash}</h3>
            <Show when={props.crashes.length > 0} fallback={<p>{copy().noCrashes}</p>}>
              <ul>
                <For each={props.crashes}>
                  {(crash) => (
                    <li>
                      {eventTime(crash.at, props.locale).text} · {crash.message}
                    </li>
                  )}
                </For>
              </ul>
            </Show>
            <A href="/#support" data-crash-log-support-faq>
              {copy().help}
            </A>
          </section>
          <details>
            <summary>{copy().raw}</summary>
            <ul>
              <For each={props.summary.recent}>
                {(event) => (
                  <li>
                    {event.type} ·{" "}
                    {eventTime(event.t, props.locale).iso ?? eventTime(event.t, props.locale).text}
                  </li>
                )}
              </For>
            </ul>
          </details>
        </div>
        <button
          type="button"
          class="cs-btn cs-btn--danger"
          data-analytics-clear
          onClick={() => {
            if (window.confirm(copy().clearConfirm)) {
              props.onClear();
              setNotice(copy().cleared);
            }
          }}
        >
          {copy().clear}
        </button>
      </details>
    </div>
  );
}
