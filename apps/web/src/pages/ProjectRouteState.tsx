import { A } from "@solidjs/router";
import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";

export type ProjectRouteStateProps = Readonly<{
  locale: LocaleId;
  state: "loading" | "missing" | "empty" | "crash";
  error?: unknown;
  onRetry?: () => void;
}>;

export function ProjectRouteState(props: ProjectRouteStateProps) {
  const copy = () => {
    const pt = props.locale === "pt-BR";
    const byState = {
      loading: {
        eyebrow: pt ? "Abrindo projeto" : "Opening project",
        title: pt ? "Preparando seu estúdio" : "Preparing your studio",
        body: pt ? "Seu circuito vai abrir em instantes." : "Your circuit will open in a moment.",
      },
      missing: {
        eyebrow: pt ? "Projeto indisponível" : "Project unavailable",
        title: pt
          ? "Este projeto não está neste dispositivo"
          : "This project is not on this device",
        body: pt
          ? "Ele pode estar em outro navegador ou dispositivo. Volte aos projetos ou restaure um backup."
          : "It may be in another browser or on another device. Go back to Projects or restore a backup.",
      },
      empty: {
        eyebrow: pt ? "Nenhum circuito encontrado" : "No circuit found",
        title: pt ? "Não há um circuito para abrir" : "There is no circuit to open",
        body: pt
          ? "Escolha outro projeto ou restaure um backup em Recuperação."
          : "Choose another project or restore a backup from Recovery.",
      },
      crash: {
        eyebrow: pt ? "O estúdio encontrou um problema" : "The studio hit a problem",
        title: pt ? "Não foi possível abrir o estúdio" : "The studio could not open",
        body: pt
          ? "Tente novamente. Se ainda não abrir, use a Recuperação para baixar ou restaurar um backup."
          : "Try again. If it still will not open, use Recovery to download or restore a backup.",
      },
    } as const;
    return {
      ...byState[props.state],
      retry: pt ? "Tentar novamente" : "Try again",
      projects: pt ? "Voltar aos projetos" : "Back to projects",
      recovery: pt ? "Abrir recuperação" : "Open recovery",
      details: pt ? "Detalhes técnicos" : "Technical details",
    };
  };

  return (
    <section
      class="cs-project-route-state"
      classList={{ "is-loading": props.state === "loading" }}
      data-project-route-state={props.state}
      data-studio-crash={props.state === "crash" ? "" : undefined}
      data-project-empty-tip={props.state === "empty" ? "" : undefined}
      role={props.state === "crash" ? "alert" : "status"}
      aria-live={props.state === "loading" ? "polite" : "off"}
    >
      <div class="cs-project-state-card">
        <span class="cs-project-state-icon" aria-hidden="true">
          {props.state === "loading" ? "···" : props.state === "crash" ? "!" : "◇"}
        </span>
        <p class="cs-learn-kicker">{copy().eyebrow}</p>
        <h1>{copy().title}</h1>
        <p data-studio-crash-tip={props.state === "crash" ? "" : undefined}>{copy().body}</p>

        <Show when={props.state === "loading"}>
          <div class="cs-project-loading-track" aria-hidden="true">
            <i />
          </div>
        </Show>

        <Show when={props.state !== "loading"}>
          <div class="cs-project-state-actions">
            <Show when={props.state === "crash" && props.onRetry}>
              <button
                type="button"
                class="cs-btn cs-btn--primary"
                data-project-crash-retry
                onClick={props.onRetry}
              >
                {copy().retry}
              </button>
            </Show>
            <A
              href="/"
              class={`cs-btn ${props.state === "crash" ? "cs-btn--secondary" : "cs-btn--primary"}`}
              data-project-support-home={props.state === "missing" ? "" : undefined}
            >
              {copy().projects}
            </A>
            <A
              href="/#recovery"
              class="cs-btn cs-btn--secondary"
              data-project-crash-support-faq={props.state === "crash" ? "" : undefined}
              data-project-empty-support-faq={props.state === "empty" ? "" : undefined}
            >
              {copy().recovery}
            </A>
          </div>
        </Show>

        <Show when={props.state === "crash" && props.error !== undefined}>
          <details class="cs-project-state-details">
            <summary>{copy().details}</summary>
            <pre>{String(props.error)}</pre>
          </details>
        </Show>
      </div>
    </section>
  );
}
