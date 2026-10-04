import { A } from "@solidjs/router";
import { For, Show, createMemo, createSignal } from "solid-js";
import type { LocaleId } from "../lib/i18n";
import { supportFaqItems, type SupportFaqId, type SupportFaqItem } from "../lib/supportFaq";
import { playerBrand } from "../lib/brand";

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
      description: "Get help with Classroom assignments, tests, and choosing what to do next.",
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
      description: "Encontre ajuda para tarefas da Sala de aula, testes e próximos passos.",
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
    exam: "Use assignment feedback to review weak areas, then rebuild and submit when ready.",
    deck: "Enable Deck comfort for larger targets and map Test, Undo, and Pause to familiar buttons.",
    mit: `${playerBrand("en").name} is an independent project, not MIT software or coursework.`,
    emptyEndgame: "Choose another Classroom assignment, a Play board, or a blank Studio project.",
    pathChoice:
      "Choose Classroom for focused work, Play for open-ended practice, or Studio to build projects.",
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
    exam: "Use o feedback da tarefa para revisar pontos fracos, reconstruir e enviar quando estiver pronto.",
    deck: "Ative o conforto no Deck para alvos maiores e mapeie Testar, Desfazer e Pausar.",
    mit: `O ${playerBrand("pt-BR").name} é um projeto independente, não software nem material de curso do MIT.`,
    emptyEndgame:
      "Escolha outra tarefa da Sala de aula, uma placa em Jogar ou um projeto em branco no Studio.",
    pathChoice:
      "Escolha Sala de aula para foco, Jogar para prática livre ou Studio para criar projetos.",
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
    exam: "A Classroom assignment or test did not pass",
    deck: "Deck controls feel wrong",
    mit: "Project independence",
    emptyEndgame: "Choose another assignment or project",
    pathChoice: "Choose Classroom, Play, or Studio",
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
    exam: "Uma tarefa ou teste da Sala de aula não passou",
    deck: "Os controles no Deck estão estranhos",
    mit: "Independência do projeto",
    emptyEndgame: "Escolher outra tarefa ou projeto",
    pathChoice: "Escolher Sala de aula, Jogar ou Studio",
    achievements: "Conquistas e progresso offline",
    language: "Trocar o idioma da interface",
    factory: "Entender as ferramentas da fábrica",
    hierarchy: "Reutilizar um circuito como chip",
    ai: "Usar assistência de IA com segurança",
    logisim: "Importar um circuito do Logisim",
  },
};

function normalizeQuery(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();
}

function includesQuery(item: SupportFaqItem, summary: string, taskLabel: string, query: string) {
  if (!query) return true;
  return normalizeQuery(`${taskLabel} ${item.q} ${summary} ${item.a}`).includes(query);
}

export function HomeSupportCenter(props: Readonly<{ locale: LocaleId; hidden: boolean }>) {
  const [query, setQuery] = createSignal("");
  let searchInput: HTMLInputElement | undefined;
  const clearSearch = () => {
    setQuery("");
    searchInput?.focus();
  };
  const itemsById = createMemo(
    () => new Map(supportFaqItems(props.locale).map((item) => [item.id, item] as const)),
  );
  const groups = createMemo(() => {
    const normalized = normalizeQuery(query().trim());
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
          clear: "Limpar busca",
          results: "{count} respostas encontradas",
          oneResult: "1 resposta encontrada",
          recovery: "Abrir recuperação",
          learning: "Escolher um próximo passo",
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
          clear: "Clear search",
          results: "{count} answers found",
          oneResult: "1 answer found",
          recovery: "Open recovery",
          learning: "Choose a next step",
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
            ref={(element) => {
              searchInput = element;
            }}
            type="search"
            value={query()}
            placeholder={copy().searchPlaceholder}
            onInput={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape" && query()) {
                event.preventDefault();
                clearSearch();
              }
            }}
          />
        </label>
        <Show when={query() && groups().length > 0}>
          <button
            type="button"
            class="cs-btn cs-btn--secondary"
            onClick={clearSearch}
            data-support-clear
          >
            {copy().clear}
          </button>
        </Show>
        <p role="status" aria-live="polite" class="sr-only" data-support-results>
          {groups().reduce((count, group) => count + group.items.length, 0) === 1
            ? copy().oneResult
            : copy().results.replace(
                "{count}",
                String(groups().reduce((count, group) => count + group.items.length, 0)),
              )}
        </p>
      </div>

      <div class="cs-support-groups" data-home-support-list>
        <For
          each={groups()}
          fallback={
            <div class="cs-secondary-empty">
              <p>{copy().noResults}</p>
              <button type="button" class="cs-btn cs-btn--secondary" onClick={clearSearch}>
                {copy().clear}
              </button>
            </div>
          }
        >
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
                        <Show when={["softlock", "progress", "crash"].includes(item.id)}>
                          <A class="cs-btn cs-btn--secondary cs-btn--sm" href="/#recovery">
                            {copy().recovery}
                          </A>
                        </Show>
                        <Show when={["exam", "pathChoice", "emptyEndgame"].includes(item.id)}>
                          <A class="cs-btn cs-btn--secondary cs-btn--sm" href="/#learn">
                            {copy().learning}
                          </A>
                        </Show>
                        <details class="cs-support-technical">
                          <summary>{copy().answer}</summary>
                          <strong>{item.q}</strong>
                          <p data-home-support-a>{item.a}</p>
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
