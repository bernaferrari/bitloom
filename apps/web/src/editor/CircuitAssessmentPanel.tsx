import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import type { LearningAssessment } from "../lib/learningEvidence";
import type { CircuitAssessmentResult } from "../lib/learningAssessmentRoute";

function copy(locale: LocaleId) {
  return locale === "pt-BR"
    ? {
        eyebrow: "Avaliação prática",
        title: "Construa sem a tabela de respostas",
        body: "Monte o circuito a partir do objetivo abaixo. Envie quando estiver pronto para conferir.",
        submit: "Enviar circuito",
        retry: "Tentar de novo",
        pass: "Aprovado",
        fail: "Ainda não passou",
        attempts: "tentativa(s)",
      }
    : {
        eyebrow: "Build assessment",
        title: "Build without the answer table",
        body: "Build the circuit from the goal below. Submit when you are ready to check it.",
        submit: "Submit circuit",
        retry: "Try again",
        pass: "Passed",
        fail: "Not yet",
        attempts: "attempt(s)",
      };
}

export function CircuitAssessmentPanel(props: {
  locale: LocaleId;
  assessment: LearningAssessment;
  result: CircuitAssessmentResult | null;
  onSubmit: () => void;
  onRetry: () => void;
}) {
  const labels = () => copy(props.locale);
  return (
    <section
      class="cs-secondary-surface cs-assessment-card border-b border-border/70 p-3"
      data-circuit-assessment-panel
    >
      <div class="text-[12px] font-700 uppercase tracking-[0.08em] text-violet-200/90">
        {labels().eyebrow}
      </div>
      <h2 class="mt-1 text-[14px] font-700 tracking-normal">{labels().title}</h2>
      <p class="mt-1 text-[12px] leading-snug text-muted-foreground">{labels().body}</p>
      <p class="mt-2 text-[12px] font-650" data-circuit-assessment-objective>
        {props.assessment.objective}
      </p>
      <Show when={props.result} keyed>
        {(result) => (
          <div
            class="mt-3 rounded-lg border px-2.5 py-2 text-[12px]"
            classList={{
              "border-emerald-500/35 bg-emerald-500/10": result.ok,
              "border-amber-500/35 bg-amber-500/10": !result.ok,
            }}
            data-circuit-assessment-result={result.ok ? "pass" : "fail"}
          >
            <div class="font-700">{result.ok ? labels().pass : labels().fail}</div>
            <div class="mt-0.5">
              {result.passed}/{result.total} · {result.attempts} {labels().attempts}
            </div>
            <div class="mt-0.5 opacity-85">{result.message}</div>
          </div>
        )}
      </Show>
      <div class="mt-3 flex gap-2">
        <Show when={!props.result}>
          <button
            type="button"
            class="cs-btn cs-btn--sm flex-1"
            data-circuit-assessment-submit
            onClick={props.onSubmit}
          >
            {labels().submit}
          </button>
        </Show>
        <Show when={props.result}>
          <button
            type="button"
            class="cs-btn cs-btn--ghost cs-btn--sm"
            data-circuit-assessment-retry
            onClick={props.onRetry}
          >
            {labels().retry}
          </button>
        </Show>
      </div>
    </section>
  );
}
