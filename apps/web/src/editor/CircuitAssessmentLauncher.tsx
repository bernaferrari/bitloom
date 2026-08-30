import type { LocaleId } from "../lib/i18n";
import { assessmentById } from "../lib/learningEvidence";
import { instrumentAssessmentCoverage } from "../lib/learningInstruments";

function copy(locale: LocaleId) {
  return locale === "pt-BR"
    ? {
        title: "Avaliações práticas",
        body: "Escolha um objetivo, monte o circuito e envie quando estiver pronto.",
        launch: "Abrir avaliação",
      }
    : {
        title: "Build assessments",
        body: "Choose a goal, build the circuit, and submit when you are ready.",
        launch: "Open assessment",
      };
}

export function CircuitAssessmentLauncher(props: {
  locale: LocaleId;
  onLaunch: (assessmentId: string) => void;
}) {
  const labels = () => copy(props.locale);
  const assessments = instrumentAssessmentCoverage()
    .map((id) => assessmentById(id))
    .filter((assessment) => assessment !== null);
  return (
    <section class="space-y-3 p-3" data-circuit-assessment-launcher>
      <div>
        <h2 class="text-[15px] font-700 tracking-normal">{labels().title}</h2>
        <p class="mt-1 text-[12px] leading-snug text-muted-foreground">{labels().body}</p>
      </div>
      <div class="grid gap-2">
        {assessments.map((assessment) => (
          <article class="rounded-xl border border-border/70 bg-background/35 p-3">
            <div class="text-[12px] font-700">{assessment.objective}</div>
            <button
              type="button"
              class="cs-btn cs-btn--sm mt-2 w-full"
              data-circuit-assessment-launch={assessment.id}
              onClick={() => props.onLaunch(assessment.id)}
            >
              {labels().launch}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
