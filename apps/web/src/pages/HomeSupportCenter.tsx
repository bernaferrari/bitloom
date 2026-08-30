import { For, Show, createMemo, createSignal } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import {
  gate2TransferCatalog,
  supportFaqItems,
  type SupportFaqId,
  type SupportFaqItem,
} from "../lib/supportFaq";

type SupportGroup = Readonly<{
  id: string;
  title: string;
  description: string;
  itemIds: readonly SupportFaqId[];
}>;

const GROUPS: Readonly<Record<LocaleId, readonly SupportGroup[]>> = {
  en: [
    {
      id: "stuck",
      title: "Get unstuck",
      description: "Recover a board, test, or app session without losing work.",
      itemIds: ["softlock", "testStructure", "crash", "emptyEndgame"],
    },
    {
      id: "learning",
      title: "Learning and assessment",
      description: "Understand paths, exams, achievements, and optional depth.",
      itemIds: ["exam", "pathChoice", "achievements", "mit", "factory", "hierarchy", "ai"],
    },
    {
      id: "projects",
      title: "Projects and data",
      description: "Keep progress safe and move circuits between tools.",
      itemIds: ["progress", "logisim"],
    },
    {
      id: "device",
      title: "Controls and language",
      description: "Tune the interface for your device and preferred language.",
      itemIds: ["deck", "language"],
    },
  ],
  "pt-BR": [
    {
      id: "stuck",
      title: "Sair de um bloqueio",
      description: "Recupere uma placa, teste ou sessão sem perder trabalho.",
      itemIds: ["softlock", "testStructure", "crash", "emptyEndgame"],
    },
    {
      id: "learning",
      title: "Aprendizado e avaliação",
      description: "Entenda trilhas, provas, conquistas e conteúdo opcional.",
      itemIds: ["exam", "pathChoice", "achievements", "mit", "factory", "hierarchy", "ai"],
    },
    {
      id: "projects",
      title: "Projetos e dados",
      description: "Proteja o progresso e mova circuitos entre ferramentas.",
      itemIds: ["progress", "logisim"],
    },
    {
      id: "device",
      title: "Controles e idioma",
      description: "Ajuste a interface ao seu dispositivo e idioma.",
      itemIds: ["deck", "language"],
    },
  ],
};

const SUMMARIES: Readonly<Record<LocaleId, Record<SupportFaqId, string>>> = {
  en: {
    softlock:
      "Check simulation and wires first; restore the mission seed before resetting progress.",
    testStructure: "Make one prediction, run the test, then inspect the first mismatched row.",
    progress:
      "Progress lives on this device. Export a backup before changing browsers or machines.",
    crash: "Try again first. If the studio still will not open, download a backup from Recovery.",
    exam: "A failed exam is a study map: practice the named weak areas and try again when ready.",
    deck: "Enable Deck comfort for larger targets and map Test, Undo, and Pause to familiar buttons.",
    mit: "Signal Foundry follows public digital-design topics; it is not MIT software or copied coursework.",
    emptyEndgame:
      "Choose a new learning stage, elective, or blank project when the current path is complete.",
    pathChoice:
      "After certification, choose a processor path or continue with open-ended logic practice.",
    achievements: "Achievements are earned locally from learning progress; Steam is optional.",
    language: "Change language in Settings; projects and progress stay unchanged.",
    factory:
      "Factory tools visualize working outputs and optional scale; they do not replace circuit tests.",
    hierarchy:
      "Turn a proven region into a reusable chip, then open it again whenever you need its internals.",
    ai: "AI assistance proposes isolated changes; you decide whether to accept them after testing.",
    logisim:
      "Import a .circ file, review the compatibility report, and verify approximated parts before editing.",
  },
  "pt-BR": {
    softlock: "Confira simulação e fios; restaure a semente da missão antes de zerar o progresso.",
    testStructure: "Faça uma previsão, execute o teste e examine a primeira linha divergente.",
    progress:
      "O progresso fica neste dispositivo. Exporte um backup antes de trocar de navegador ou máquina.",
    crash: "Tente novamente. Se o estúdio ainda não abrir, baixe um backup em Recuperação.",
    exam: "Uma prova reprovada vira mapa de estudo: pratique os pontos fracos e tente de novo quando quiser.",
    deck: "Ative o conforto no Deck para alvos maiores e mapeie Testar, Desfazer e Pausar.",
    mit: "O Signal Foundry segue tópicos públicos de design digital; não é software nem material copiado do MIT.",
    emptyEndgame:
      "Escolha uma nova etapa, eletiva ou projeto em branco quando concluir a trilha atual.",
    pathChoice:
      "Depois da certificação, escolha uma trilha de processador ou continue praticando lógica livremente.",
    achievements: "Conquistas vêm do progresso local; a Steam é opcional.",
    language: "Troque o idioma em Configurações; projetos e progresso não mudam.",
    factory:
      "As ferramentas de fábrica mostram saídas e escala opcional; elas não substituem os testes.",
    hierarchy:
      "Transforme uma região testada em chip reutilizável e reabra seu interior quando precisar.",
    ai: "A assistência de IA propõe mudanças isoladas; você decide se aceita depois de testar.",
    logisim:
      "Importe o arquivo .circ, revise a compatibilidade e confira peças aproximadas antes de editar.",
  },
};

const TASK_LABELS: Readonly<Record<LocaleId, Record<SupportFaqId, string>>> = {
  en: {
    softlock: "Board is empty or stuck",
    testStructure: "A structure test will not pass",
    progress: "Progress is missing",
    crash: "Studio crashed or froze",
    exam: "An assessment did not pass",
    deck: "Deck controls feel wrong",
    mit: "Course alignment and attribution",
    emptyEndgame: "The learning path looks finished",
    pathChoice: "Choose what to learn after certification",
    achievements: "Achievements and offline progress",
    language: "Change the interface language",
    factory: "Understand Factory tools",
    hierarchy: "Reuse a circuit as a chip",
    ai: "Use AI assistance safely",
    logisim: "Import a Logisim circuit",
  },
  "pt-BR": {
    softlock: "A placa está vazia ou travada",
    testStructure: "Um teste de estrutura não passa",
    progress: "O progresso desapareceu",
    crash: "O estúdio travou ou fechou",
    exam: "Uma avaliação não foi aprovada",
    deck: "Os controles no Deck estão estranhos",
    mit: "Alinhamento e atribuição do curso",
    emptyEndgame: "A trilha de aprendizado parece concluída",
    pathChoice: "Escolher o que aprender após a certificação",
    achievements: "Conquistas e progresso offline",
    language: "Trocar o idioma da interface",
    factory: "Entender as ferramentas da fábrica",
    hierarchy: "Reutilizar um circuito como chip",
    ai: "Usar assistência de IA com segurança",
    logisim: "Importar um circuito do Logisim",
  },
};

function includesQuery(item: SupportFaqItem, summary: string, taskLabel: string, query: string) {
  if (!query) return true;
  return `${taskLabel} ${item.q} ${summary}`.toLocaleLowerCase().includes(query);
}

export function HomeSupportCenter(props: Readonly<{ locale: LocaleId; hidden: boolean }>) {
  const [query, setQuery] = createSignal("");
  const itemsById = createMemo(
    () => new Map(supportFaqItems(props.locale).map((item) => [item.id, item] as const)),
  );
  const groups = createMemo(() => {
    const normalized = query().trim().toLocaleLowerCase();
    return GROUPS[props.locale]
      .map((group) => ({
        ...group,
        items: group.itemIds
          .map((id) => itemsById().get(id))
          .filter((item): item is SupportFaqItem => Boolean(item))
          .filter((item) =>
            includesQuery(
              item,
              SUMMARIES[props.locale][item.id],
              TASK_LABELS[props.locale][item.id],
              normalized,
            ),
          ),
      }))
      .filter((group) => group.items.length > 0);
  });
  const copy = () =>
    props.locale === "pt-BR"
      ? {
          label: "Central de ajuda",
          title: "Como podemos ajudar?",
          description:
            "Procure uma tarefa ou escolha uma categoria. Respostas técnicas ficam disponíveis sob demanda.",
          searchLabel: "Buscar na ajuda",
          searchPlaceholder: "Ex.: placa travada, backup, Logisim",
          noResults: "Nenhuma resposta encontrada. Tente uma tarefa ou termo mais curto.",
          answer: "Resposta técnica completa",
          catalog: "Catálogo avançado de tópicos",
        }
      : {
          label: "Help center",
          title: "How can we help?",
          description:
            "Search for a task or browse a category. Technical detail stays available on demand.",
          searchLabel: "Search help",
          searchPlaceholder: "Try: stuck board, backup, Logisim",
          noResults: "No answers found. Try a task or a shorter term.",
          answer: "Full technical answer",
          catalog: "Advanced topic catalog",
        };

  return (
    <section
      class="cs-support-center"
      data-home-support
      data-home-destination-panel="support"
      id="support"
      hidden={props.hidden}
      aria-labelledby="home-support-title"
    >
      <div class="cs-secondary-hero">
        <p class="cs-learn-kicker">{copy().label}</p>
        <h2 id="home-support-title">{copy().title}</h2>
        <p>{copy().description}</p>
        <label class="cs-support-search">
          <span>{copy().searchLabel}</span>
          <input
            type="search"
            value={query()}
            placeholder={copy().searchPlaceholder}
            onInput={(event) => setQuery(event.currentTarget.value)}
          />
        </label>
      </div>

      <div class="cs-support-groups" data-home-support-list>
        <For each={groups()} fallback={<p class="cs-secondary-empty">{copy().noResults}</p>}>
          {(group) => (
            <section aria-labelledby={`support-group-${group.id}`}>
              <header>
                <h3 id={`support-group-${group.id}`}>{group.title}</h3>
                <p>{group.description}</p>
              </header>
              <ul>
                <For each={group.items}>
                  {(item) => (
                    <li data-home-support-faq={item.id} data-support-faq={item.id}>
                      <details class="cs-home-faq-item">
                        <summary data-home-support-q>{TASK_LABELS[props.locale][item.id]}</summary>
                        <p class="cs-support-answer-summary">{SUMMARIES[props.locale][item.id]}</p>
                        <details class="cs-support-technical">
                          <summary>{copy().answer}</summary>
                          <strong>{item.q}</strong>
                          <p data-home-support-a>{item.a}</p>
                          <Show when={item.id === "mit"}>
                            <details data-home-support-gate2-catalog>
                              <summary data-home-support-gate2-open>{copy().catalog}</summary>
                              <p data-home-support-gate2-blurb>{copy().description}</p>
                              <p data-home-support-gate2-body>
                                {gate2TransferCatalog(props.locale)}
                              </p>
                            </details>
                          </Show>
                        </details>
                      </details>
                    </li>
                  )}
                </For>
              </ul>
            </section>
          )}
        </For>
      </div>
    </section>
  );
}
