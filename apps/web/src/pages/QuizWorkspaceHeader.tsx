import { A } from "@solidjs/router";
import { For, Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { uiText as t } from "../lib/i18n";

export type QuizMode =
  | "exam"
  | "delayed"
  | "heldout"
  | "circuit"
  | "path"
  | "practice"
  | "classroom";

export type QuizWorkspaceHeaderProps = Readonly<{
  locale: LocaleId;
  mode: QuizMode;
  title: string;
  domains: readonly string[];
}>;

export function QuizWorkspaceHeader(props: QuizWorkspaceHeaderProps) {
  const copy = () => {
    const pt = props.locale === "pt-BR";
    const byMode: Record<
      QuizMode,
      Readonly<{ label: string; description: string; meta: string }>
    > = {
      practice: {
        label: pt ? "Prática" : "Practice",
        description: pt
          ? "Responda no seu ritmo e use cada explicação para ajustar o raciocínio."
          : "Work at your own pace and use each explanation to refine your reasoning.",
        meta: pt
          ? "Prática de 15 minutos · feedback imediato"
          : "15-minute practice · immediate feedback",
      },
      exam: {
        label: pt ? "Avaliação" : "Assessment",
        description: pt
          ? "Comprove o que aprendeu sem dicas durante a tentativa; revise o mapa de estudo ao final."
          : "Prove what you know without in-attempt hints; review the study map when you finish.",
        meta: pt ? "15 minutos · tentativa local" : "15 minutes · local attempt",
      },
      delayed: {
        label: pt ? "Revisão espaçada" : "Spaced review",
        description: pt
          ? "Recupere ideias importantes depois de um intervalo para fortalecer a memória."
          : "Recall important ideas after a study break to strengthen memory.",
        meta: pt ? "Revisão curta · sem material externo" : "Short review · no outside material",
      },
      heldout: {
        label: t("quiz.heldoutTitle", props.locale),
        description: pt
          ? "Aplique o conhecimento em perguntas que não apareceram na prática guiada."
          : "Apply your knowledge to questions that did not appear in guided practice.",
        meta: pt
          ? "Questões inéditas · feedback no final"
          : "Unseen questions · feedback at the end",
      },
      path: {
        label: pt ? "Verificação da trilha" : "Path check",
        description: pt
          ? "Confirme as ideias necessárias para seguir na trilha de arquitetura escolhida."
          : "Confirm the ideas needed for the architecture path you chose.",
        meta: pt ? "Foco na trilha · feedback no final" : "Path focused · feedback at the end",
      },
      circuit: {
        label: pt ? "Construção prática" : "Practical build",
        description: pt
          ? "Escolha uma tarefa e demonstre o conhecimento construindo e testando um circuito."
          : "Choose a task and demonstrate your knowledge by building and testing a circuit.",
        meta: pt ? "No estúdio · avaliado por comportamento" : "In the studio · behavior graded",
      },
      classroom: {
        label: pt ? "Sala de aula" : "Classroom",
        description: pt
          ? "Monte no mesmo projeto, execute os testes visíveis e envie evidências locais."
          : "Build in the same project, run the visible tests, and submit local evidence.",
        meta: pt ? "Construir · testar · enviar" : "Build · test · submit",
      },
    };
    return {
      ...byMode[props.mode],
      back: pt ? "Voltar ao aprendizado" : "Back to learning",
      details: pt ? "Regras, ajuda e integridade" : "Rules, help, and integrity",
      detailsHint: pt
        ? "Leia antes de começar se tiver dúvida sobre esta tentativa."
        : "Read before starting if you are unsure about this attempt.",
      focus: pt ? "Foco desta prática" : "Practice focus",
      support: pt ? "Abrir central de ajuda" : "Open help center",
    };
  };

  return (
    <header class="cs-quiz-header" data-quiz-mode-tip data-quiz-mode={props.mode}>
      <div class="cs-quiz-nav-row">
        <A href="/#learn" class="cs-route-back">
          <span aria-hidden="true">←</span> {copy().back}
        </A>
        <span class="cs-quiz-mode">{copy().label}</span>
      </div>
      <div class="cs-quiz-heading">
        <h1 id="quiz-page-title" data-quiz-title>
          {props.title}
        </h1>
        <p>{copy().description}</p>
        <span>{copy().meta}</span>
      </div>
      <Show when={props.domains.length > 0}>
        <div class="cs-quiz-domains" data-practice-domains>
          <strong>{copy().focus}</strong>
          <ul>
            <For each={props.domains}>{(domain) => <li>{domain}</li>}</For>
          </ul>
        </div>
      </Show>
      <details class="cs-quiz-guidance" data-quiz-support-tip>
        <summary>
          <span>{copy().details}</span>
          <small>{copy().detailsHint}</small>
        </summary>
        <div data-quiz-mode-tip-goal>
          {props.mode === "classroom"
            ? t("classroom.guidanceGoal", props.locale)
            : props.mode === "exam"
              ? t("quiz.modeExamGoal", props.locale)
              : props.mode === "delayed"
                ? t("quiz.modeDelayedGoal", props.locale)
                : props.mode === "path"
                  ? t("quiz.modePathGoal", props.locale)
                  : props.mode === "heldout"
                    ? t("quiz.modeHeldoutGoal", props.locale)
                    : t("quiz.modePracticeGoal", props.locale)}
        </div>
        <p data-quiz-mode-tip-blurb>
          {props.mode === "classroom"
            ? t("classroom.guidanceBlurb", props.locale)
            : props.mode === "exam"
              ? t("quiz.modeExamBlurb", props.locale)
              : props.mode === "delayed" || props.mode === "path"
                ? t("quiz.modeDelayedBlurb", props.locale)
                : t("quiz.modePracticeBlurb", props.locale)}
        </p>
        <p data-quiz-autograde-note>
          {props.mode === "classroom"
            ? t("classroom.integrityNote", props.locale)
            : props.mode === "practice"
              ? t("quiz.autogradeNote", props.locale)
              : t("quiz.autogradeNoteHeldout", props.locale)}
        </p>
        <Show when={props.mode === "path"}>
          <p data-quiz-gate2-path-tip>{t("mission.gate2PathTip", props.locale)}</p>
          <p data-quiz-gate2-coach-tip>{t("coach.gate2Transfer", props.locale)}</p>
        </Show>
        <p data-quiz-support-tip-goal>{t("quiz.supportTipGoal", props.locale)}</p>
        <p data-quiz-support-tip-blurb>{t("quiz.supportTipBlurb", props.locale)}</p>
        <A
          href="/#support"
          class="cs-btn cs-btn--secondary"
          data-quiz-mode-support-faq
          data-quiz-support-link
        >
          {copy().support}
        </A>
        <span class="sr-only">{t("quiz.disclaimer", props.locale)}</span>
      </details>
    </header>
  );
}
