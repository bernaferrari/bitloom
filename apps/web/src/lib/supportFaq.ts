/** In-app Help Center answers: practical board, Classroom, Play, and Studio help. */
import type { LocaleId } from "./i18n";

export type SupportFaqId =
  | "softlock"
  | "testStructure"
  | "progress"
  | "crash"
  | "exam"
  | "deck"
  | "mit"
  | "emptyEndgame"
  | "pathChoice"
  | "achievements"
  | "language"
  | "factory"
  | "hierarchy"
  | "ai"
  | "logisim";

export type SupportFaqItem = { id: SupportFaqId; q: string; a: string };

const EN: SupportFaqItem[] = [
  {
    id: "softlock",
    q: "Board empty or stuck?",
    a: "Check that simulation is running and wires are connected. Restore the mission seed before resetting progress, and export a backup first.",
  },
  {
    id: "testStructure",
    q: "A structure test will not pass?",
    a: "Make one prediction, run the test, then inspect the first mismatched row. Use Why to trace the signal, fix the circuit, and test again.",
  },
  {
    id: "progress",
    q: "Progress disappeared?",
    a: "Progress is stored locally on this device and browser profile. Download a backup in Settings before changing browsers or machines.",
  },
  {
    id: "crash",
    q: "Studio crashed or froze?",
    a: "Try reopening the project first; drafts are saved locally. If it still will not open, use Recovery to download a backup before a hard reset.",
  },
  {
    id: "exam",
    q: "A Classroom assignment or test did not pass?",
    a: "Use the feedback as a study map: review the named weak areas, rebuild the assignment in Living Device, and submit again when your circuit is ready. Practice remains available.",
  },
  {
    id: "deck",
    q: "Steam Deck controls feel wrong?",
    a: "Enable Deck comfort in Settings for larger targets, then map Test, Undo, and Pause to familiar buttons. The same board checks work with a controller or keyboard.",
  },
  {
    id: "mit",
    q: "Is this affiliated with MIT?",
    a: "No. Signal Foundry is an independent project. It uses public digital-design ideas, but it is not MIT software, coursework, or an endorsement.",
  },
  {
    id: "emptyEndgame",
    q: "Finished with the current assignment or project?",
    a: "Choose another Classroom assignment, start a Play board, or open a blank Studio project. There is no required final stage.",
  },
  {
    id: "pathChoice",
    q: "How do I choose what to do next?",
    a: "Pick the experience that fits your goal: Classroom for a focused assignment or test, Play for open-ended circuit practice, and Studio for building and organizing projects.",
  },
  {
    id: "achievements",
    q: "Do achievements need Steam online?",
    a: "No. Achievements are recorded locally from your work; Steam is optional and does not gate your projects or practice.",
  },
  {
    id: "language",
    q: "How do I switch to Portuguese?",
    a: "Open Settings → Language → Português (Brasil). Your projects and local progress stay unchanged.",
  },
  {
    id: "factory",
    q: "What are the Factory tools?",
    a: "Factory tools help you inspect working outputs and reuse a tested region as a chip. They complement circuit tests; Test remains the source of truth.",
  },
  {
    id: "hierarchy",
    q: "How do I reuse a circuit as a chip?",
    a: "Select a tested region, choose Make Chip, and place instances where you need them. Open chip guts any time to inspect or edit the internals.",
  },
  {
    id: "ai",
    q: "Can I use AI assistance?",
    a: "Yes, when the current experience allows it. AI proposes isolated changes; review them, then Predict and Test before accepting anything.",
  },
  {
    id: "logisim",
    q: "Can I import a Logisim circuit?",
    a: "Yes. Import a .circ or .xml file, review the compatibility report, and verify approximated or unsupported parts before editing.",
  },
];

const PT: Record<SupportFaqId, Pick<SupportFaqItem, "q" | "a">> = {
  softlock: {
    q: "A placa está vazia ou travada?",
    a: "Confira se a simulação está rodando e se os fios estão conectados. Restaure a semente da missão antes de zerar o progresso e exporte um backup primeiro.",
  },
  testStructure: {
    q: "Um teste de estrutura não passa?",
    a: "Faça uma previsão, execute o teste e examine a primeira linha divergente. Use Por quê para rastrear o sinal, corrija o circuito e teste novamente.",
  },
  progress: {
    q: "O progresso desapareceu?",
    a: "O progresso fica armazenado localmente neste dispositivo e perfil do navegador. Baixe um backup em Configurações antes de trocar de navegador ou máquina.",
  },
  crash: {
    q: "O Studio travou ou fechou?",
    a: "Tente reabrir o projeto; rascunhos são salvos localmente. Se ainda não abrir, use Recuperação para baixar um backup antes de um reset forçado.",
  },
  exam: {
    q: "Uma tarefa ou teste da Sala de aula não passou?",
    a: "Use o feedback como mapa de estudo: revise os pontos fracos indicados, reconstrua a tarefa no Dispositivo Vivo e envie novamente quando o circuito estiver pronto. A prática continua disponível.",
  },
  deck: {
    q: "Os controles no Steam Deck estão estranhos?",
    a: "Ative o conforto no Deck em Configurações para ter alvos maiores e mapeie Testar, Desfazer e Pausar. As mesmas verificações funcionam com controle ou teclado.",
  },
  mit: {
    q: "Este projeto tem vínculo com o MIT?",
    a: "Não. O Signal Foundry é um projeto independente. Ele usa ideias públicas de design digital, mas não é software, material de curso ou endosso do MIT.",
  },
  emptyEndgame: {
    q: "Terminou a tarefa ou o projeto atual?",
    a: "Escolha outra tarefa da Sala de aula, comece uma placa em Jogar ou abra um projeto em branco no Studio. Não existe uma etapa final obrigatória.",
  },
  pathChoice: {
    q: "Como escolho o que fazer agora?",
    a: "Escolha a experiência que combina com seu objetivo: Sala de aula para uma tarefa ou teste focado, Jogar para praticar circuitos livremente e Studio para criar e organizar projetos.",
  },
  achievements: {
    q: "As conquistas precisam da Steam online?",
    a: "Não. As conquistas são registradas localmente a partir do seu trabalho; a Steam é opcional e não bloqueia projetos nem prática.",
  },
  language: {
    q: "Como mudo para português?",
    a: "Abra Configurações → Idioma → Português (Brasil). Seus projetos e o progresso local não mudam.",
  },
  factory: {
    q: "O que são as ferramentas da Fábrica?",
    a: "As ferramentas da Fábrica ajudam a inspecionar saídas funcionando e reutilizar uma região testada como chip. Elas complementam os testes; Testar continua sendo a fonte de verdade.",
  },
  hierarchy: {
    q: "Como reutilizo um circuito como chip?",
    a: "Selecione uma região testada, escolha Criar chip e coloque instâncias onde precisar. Abra o interior do chip quando quiser inspecionar ou editar.",
  },
  ai: {
    q: "Posso usar assistência de IA?",
    a: "Sim, quando a experiência atual permitir. A IA propõe mudanças isoladas; revise-as e faça Prever e Testar antes de aceitar qualquer coisa.",
  },
  logisim: {
    q: "Posso importar um circuito do Logisim?",
    a: "Sim. Importe um arquivo .circ ou .xml, revise o relatório de compatibilidade e confira peças aproximadas ou não suportadas antes de editar.",
  },
};

/** Kept for the Studio settings disclosure; it points to optional practice. */
export function gate2TransferCatalog(locale: LocaleId = "en"): string {
  return locale === "pt-BR"
    ? "Prática avançada é opcional: escolha um projeto no Studio ou uma placa em Jogar quando quiser aprofundar."
    : "Advanced practice is optional: choose a Studio project or a Play board whenever you want to go deeper.";
}

export function supportFaqItems(locale: LocaleId): SupportFaqItem[] {
  if (locale !== "pt-BR") return EN.map((item) => ({ ...item }));
  return EN.map((item) => ({ id: item.id, ...PT[item.id] }));
}

export function supportFaqCoverageIds(): SupportFaqId[] {
  return EN.map((item) => item.id);
}
