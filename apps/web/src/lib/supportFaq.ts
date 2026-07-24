/** In-app Support FAQ — top Steam review-killer answers (calm, short). */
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

export type SupportFaqItem = {
  id: SupportFaqId;
  q: string;
  a: string;
};

const EN: SupportFaqItem[] = [
  {
    id: "factory",
    q: "What are Living Device, Demand Dial, and Make Chip?",
    a: "Living Device shows your board lamps as a display fabric. Demand Dial is optional pressure (empty sockets can look starved — invitation to scale, not a FOMO timer). Make Chip seals a working region into a reusable chip and arms stamp when you want width. After stamp, Wire connects ports so lamps light; double-click / Open chip guts edits the black box; Up returns to the parent fabric. Law: seal once, stamp width — do not redraw every column. Four-state lamps (0/1/X/Z) stay honest after stamp.",
  },
  {
    id: "hierarchy",
    q: "Hierarchy or flat-gate wall on Living Device?",
    a: "That is MIT abstraction pressure, not a fail timer. Select a working slice → Make Chip → stamp instances when you want width; place sealed chips on the board if the flat gate wall is the pain. Double-click / Open chip guts edits the black box; Up returns to the parent Living Device fabric. Support FAQ → Test structure if sealed pins fail after stamp. Hierarchy is how MIT scales laws without redrawing every gate. Law: seal once, stamp width. X/Z on sealed pins still mean fight or silence.",
  },
  {
    id: "softlock",
    q: "Board empty or mission stuck on Living Device?",
    a: "Watch Living Device first — dark fabric usually means sim off or missing wires. Use the MIT lab beat coach (one-click textbook/CODE) or Restore seed from Mission. Softlock reset is last resort and can clear progress rows — export a Settings backup first. Support FAQ → Test structure if fails name a pin law you have not sealed yet. Three identical fails open the stuck kicker with the same rescue path. Law: rescue before rage — coach, seed, path, then reset.",
  },
  {
    id: "testStructure",
    q: "Stuck on Test structure on Living Device?",
    a: "Predict first — lock the first row, then Test structure. Fail toasts name the MIT coach (majority CODE, one-hot SAFE, ripple add, forwarding…). Fix that pin or law on Living Device lamps, then re-test the same row. Why probes explain drivers after a fail. Over-budget fails are physics, not FOMO — trim gates or Make Chip a reusable slice. Four-state honesty: 0/1 driven, X=fight, Z=silence. Support FAQ → softlock if the board looks empty. Law: one failing row is enough.",
  },
  {
    id: "progress",
    q: "Progress disappeared on Living Device?",
    a: "Download backup from Settings before OS wipes. Desktop stores files offline; web uses this browser profile only. Living Device spine, sealed chips, and mission clears ride that store — another browser or private window looks empty. After restore, reopen Support FAQ if seals look missing; softlock reset is last resort. Prefer Restore seed from Mission before wiping a stuck board. Law: local-first progress — export before you switch machines. Import still needs Predict → Test.",
  },
  {
    id: "crash",
    q: "Studio crashed or froze on Living Device?",
    a: "Retry first — Living Device board state is often still local. Desktop writes userData/crashes.jsonl (share last lines only if filing a bug). Softlock reset is last resort and can clear mission rows — export a Settings backup before. After restart, reopen Support FAQ → Progress if seals look missing. Prefer Restore seed from Mission before wiping. If oscillation was thrashing, kill free clocks before retrying Test. Law: circuits often survive; export before hard reset.",
  },
  {
    id: "exam",
    q: "Exam failed on Living Device?",
    a: "It is a readiness badge, not a hard lock. Retry, practice weak domains, rebuild named Living Device labs from the fail map, or return Home — Living Device labs stay open. Transfer quizzes and delayed retrieval check depth later; this FAQ and Home Support stay available after a fail. Export a backup before long exam retries. Predict → Test habits still apply on every rebuild. Delayed mode waits on purpose — do not cram the coach first. Law: exam measures readiness, not a permanent wall.",
  },
  {
    id: "deck",
    q: "Steam Deck controls feel wrong on Living Device?",
    a: "Settings → Deck comfort (larger targets), Reduce motion, Mute clear chime. Living Device stays top-right; Demand Dial + Make Chip seal the factory loop. Map A=Test, B=Undo, Start=Pause in Steam Input. Keyboard: ? keymap; Esc closes panels. This FAQ lives in Settings too — open it from the controller hint bar anytime. Support FAQ → softlock if a lab feels stuck on Deck. Edge step and Test still use the same MIT loop. Law: Deck is layout chrome, not a different curriculum.",
  },
  {
    id: "mit",
    q: "Is this official MIT software on Living Device?",
    a: "No. Signal Foundry aligns with public 6.1910-style topics on Living Device labs — combinational laws, sequential timing, memory hierarchy ideas, and a small CPU path. Loop: Predict → Test structure → Why on nets → Make Chip when the law is reusable. Not MIT credit, endorsement, or partnership. Coaches lead with the law before the fix step. Edge step and budget coaches teach setup/hold and area as real physics. Four-state logic (0/1/X/Z) is part of the honesty contract.",
  },
  {
    id: "pathChoice",
    q: "What happens after the Gate-1 exam on Living Device?",
    a: "Pick an architecture path (or logic craft). It deepens Living Device labs — not a permanent lock. Path transfer quizzes and delayed retrieval check the new depth; Support FAQ on Home stays if the rail feels empty after Gate-1. You can switch paths later without wiping sealed chips. Keep Predict → Test habits on every new lab, and Make Chip when a law is reusable. Stamp inventory after seal when you want width without redraw. Law: path choice is depth, not a wall.",
  },
  {
    id: "achievements",
    q: "Do achievements need Steam online on Living Device?",
    a: "No. They unlock locally with Living Device progress and map for Steamworks when AppID is live. Grey rows mean labs still ahead — mastery, not loot. Softlock reset can clear progress rows; export a backup first. Toast links and Settings → Achievements open this FAQ when a row stays grey after a clear. Online Steam is optional for local unlocks. Mastery tracks sealed laws, not grind timers. Law: grey is curriculum remaining, not a paywall. Four-state and assert mastery still count offline.",
  },
  {
    id: "language",
    q: "How do I switch to Portuguese on Living Device?",
    a: "Home or Studio Settings → Language → Português (Brasil). Coaches, missions, Living Device chrome, exam copy, Deck tips, AI/Logisim import copy, and this FAQ follow the locale — switch anytime without wiping progress or sealed chips. Reopen Support FAQ after switching to reread answers in the new language. Mission progress stays on the same profile. Law-first coaches (Law:/Lei:) stay aligned across locales. Four-state and assert tips localize with the same MIT honesty.",
  },
  {
    id: "ai",
    q: "Is AI allowed on Living Device labs?",
    a: "AI assist is optional and off on hardline / exam paths. When enabled, the agent only uses typed tools on a sandbox proposal — never raw project JSON. Review the semantic diff, then Accept or Reject; apply is an explicit Living Device undoable transaction. Prefer Predict → Test → Why first so the law sticks. Support FAQ → Test structure if the agent draft confuses the board. Reject keeps the Living Device unchanged. Law: AI drafts; you still own the sealed law.",
  },
  {
    id: "logisim",
    q: "Can I import Logisim circuits onto Living Device?",
    a: "Yes — Share / Import Logisim (.circ/.xml). Parsing is sandboxed; every object is classified Exact / Equivalent / Approximated / Opaque / Unsupported — nothing silent. Read the import report, then Test on Living Device. Classic and evolution profiles differ; unknown attributes are preserved when possible. Export is best-effort, not a byte-identical round trip. Prefer Predict → Test after import so imported nets earn the same MIT loop. Law: classification honesty beats silent drops.",
  },
  {
    id: "emptyEndgame",
    q: "Spine done — now what on Living Device?",
    a: "Teaching spine done is not the end — electives, architecture, free play, and Make Chip stay open on Living Device. Empty endgame kills reviews; pick a path or elective when ready. Support FAQ → path choice if free-play feels blank. Export a backup before long free-play sessions, and keep Predict → Test habits so sealed chips stay honest. Factory pressure is optional scale, not a fail wall. Law: free play still has physics — First light remains the MIT loop entry.",
  },
];

const PT: Record<SupportFaqId, { q: string; a: string }> = {
  factory: {
    q: "O que são Dispositivo Vivo, demanda e Make Chip?",
    a: "O Dispositivo Vivo mostra as lâmpadas da placa como tecido de display. O seletor de demanda é pressão opcional (soquetes vazios podem parecer famintos — convite a escalar, não timer de FOMO). Make Chip sela uma região que funciona num chip reutilizável e arma carimbo quando você quer largura. Depois do carimbo, Fio liga portas para as lâmpadas acenderem; clique duplo / Abrir entranhas edita a caixa-preta; Up volta ao tecido pai. Lei: sele uma vez, carimbe largura — não redesenhe cada coluna. Lâmpadas de quatro estados (0/1/X/Z) continuam honestas após o carimbo.",
  },
  hierarchy: {
    q: "Hierarquia ou muro de portas planas no Dispositivo Vivo?",
    a: "Isso é pressão de abstração MIT, não timer de falha. Selecione um recorte que funciona → Make Chip → carimbe instâncias quando quiser largura; coloque chips selados na placa se a parede de portas planas for a dor. Clique duplo / Abrir entranhas edita a caixa-preta; Up volta ao tecido pai do Dispositivo Vivo. FAQ de Suporte → Estrutura de teste se pinos selados falharem após o carimbo. Hierarquia é como o MIT escala leis sem redesenhar cada porta. Lei: sele uma vez, carimbe largura. X/Z em pinos selados ainda significam briga ou silêncio.",
  },
  softlock: {
    q: "Placa vazia ou missão travada no Dispositivo Vivo?",
    a: "Olhe o Dispositivo Vivo primeiro — tecido apagado costuma ser sim desligada ou fios faltando. Use o coach do lab beat MIT (texto/CODE num clique) ou Restaurar semente / placa inicial na Missão. Reinício de trava/softlock é último recurso e pode limpar progresso — exporte backup em Ajustes antes. FAQ de Suporte → Estrutura de teste se as falhas nomearem uma lei de pino que você ainda não selou. Três falhas idênticas abrem o kicker de trava com o mesmo caminho de resgate. Lei: resgate antes da raiva — coach, placa inicial, caminho, depois reinício.",
  },
  testStructure: {
    q: "Travado em Testar estrutura no Dispositivo Vivo?",
    a: "Preveja primeiro — trave a primeira linha, depois Teste estrutura. Toasts de falha nomeiam o coach MIT (CODE de maioria, SAFE one-hot, soma ripple, encaminhamento…). Corrija esse pino ou lei nas lâmpadas do Dispositivo Vivo e re-teste a mesma linha. Por quê? explica drivers após falha. Falhas de orçamento são física, não FOMO — corte portas ou Make Chip numa fatia reutilizável. Honestidade de quatro estados: 0/1 dirigidos, X=briga, Z=silêncio. FAQ de Suporte → trava se a placa parecer vazia. Lei: uma linha que falha basta.",
  },
  progress: {
    q: "Progresso sumiu no Dispositivo Vivo?",
    a: "Baixe backup em Ajustes antes de limpeza do SO. Desktop guarda arquivos offline; web usa só este perfil do navegador. O eixo do Dispositivo Vivo, chips selados e clears de missão andam nesse store — outro navegador ou janela anônima parece vazio. Depois de restaurar, reabra o FAQ de Suporte se selos sumirem; reinício de trava/softlock é último recurso. Prefira Restaurar placa inicial na Missão antes de apagar uma placa travada. Lei: progresso local primeiro — exporte antes de trocar de máquina. Importação ainda precisa Prever → Testar.",
  },
  crash: {
    q: "Studio travou ou crashou no Dispositivo Vivo?",
    a: "Tente de novo primeiro — o estado do Dispositivo Vivo costuma continuar local. No desktop, userData/crashes.jsonl (compartilhe só as últimas linhas se for bug). Reinício de trava/softlock é último recurso e pode limpar missões — exporte backup em Ajustes antes. Depois de reiniciar, reabra FAQ → Progresso se selos sumirem. Prefira Restaurar placa inicial na Missão antes de apagar. Se oscilação estava em thrash, mate clocks livres antes de retentar o Teste. Lei: circuitos costumam sobreviver; exporte antes de reinício duro.",
  },
  exam: {
    q: "Exame reprovado no Dispositivo Vivo?",
    a: "É um selo de prontidão, não trava dura. Refaça, pratique domínios fracos, reconstrua labs nomeados do Dispositivo Vivo no mapa de falha, ou volte ao Início — labs do Dispositivo Vivo ficam abertos. Quizzes de transferência e recuperação espaçada checam profundidade depois; este FAQ e o Suporte do Início continuam após uma falha. Exporte backup antes de retentativas longas de exame. O hábito Prever → Testar ainda vale em cada reconstrução. O modo atrasado espera de propósito — não decore o coach primeiro. Lei: exame mede prontidão, não parede permanente.",
  },
  deck: {
    q: "Controles no Steam Deck estranhos no Dispositivo Vivo?",
    a: "Ajustes → conforto Deck (alvos maiores), Reduzir movimento, Silenciar sino de clear. O Dispositivo Vivo fica no canto superior direito; demanda + Make Chip selam o loop de fábrica. Mapeie A=Testar, B=Desfazer, Start=Pausar no Steam Input. Teclado: ? para o mapa; Esc fecha painéis. Este FAQ também fica em Ajustes — abra pela barra de dica do controle a qualquer hora. FAQ de Suporte → trava se um lab parecer preso no Deck. Passo de borda e Teste ainda usam o mesmo loop MIT. Lei: Deck é cromo de layout, não outro currículo.",
  },
  mit: {
    q: "Isto é software oficial do MIT no Dispositivo Vivo?",
    a: "Não. A Signal Foundry alinha tópicos no estilo público 6.1910 nos labs do Dispositivo Vivo — leis combinacionais, timing sequencial, ideias de hierarquia de memória e um caminho de CPU pequeno. Loop: Prever → Estrutura de teste → Por quê? nas redes → Make Chip quando a lei for reutilizável. Não é crédito, endosso ou parceria do MIT. Coaches começam pela lei antes do passo de correção. Passo de borda e coaches de orçamento ensinam setup/hold e área como física real. Lógica de quatro estados (0/1/X/Z) faz parte do contrato de honestidade.",
  },
  pathChoice: {
    q: "O que acontece depois do exame Gate-1 no Dispositivo Vivo?",
    a: "Escolha um caminho de arquitetura (ou ofício lógico). Aprofunda labs no Dispositivo Vivo — não é trava permanente. Quizzes de transferência e recuperação espaçada checam a nova profundidade; o FAQ de Suporte no Início continua se o trilho parecer vazio após Gate-1. Dá para trocar de caminho depois sem apagar chips selados. Mantenha Prever → Testar em cada lab novo, e Make Chip quando a lei for reutilizável. Carimbe do inventário depois de selar quando quiser largura sem redesenhar. Lei: escolha de caminho é profundidade, não parede.",
  },
  achievements: {
    q: "Conquistas precisam da Steam online no Dispositivo Vivo?",
    a: "Não. Elas desbloqueiam localmente com o progresso do Dispositivo Vivo e mapeiam para Steamworks quando o AppID estiver ao vivo. Linhas cinza = labs ainda pela frente — maestria, não loot. Reinício de trava/softlock pode limpar linhas; exporte backup antes. Toasts e Ajustes → Conquistas abrem este FAQ quando uma linha fica cinza depois de um clear. Steam online é opcional para desbloqueios locais. Maestria rastreia leis seladas, não timers de grind. Lei: cinza é currículo restante, não paywall. Maestria de quatro estados e assert ainda conta offline.",
  },
  language: {
    q: "Como mudar para português no Dispositivo Vivo?",
    a: "Início ou Ajustes do Studio → Idioma → Português (Brasil). Coaches, missões, cromo do Dispositivo Vivo, textos de exame, dicas Deck, textos de IA/importação Logisim e este FAQ seguem o idioma — troque a qualquer hora sem apagar progresso ou chips selados. Reabra o FAQ de Suporte depois de trocar para reler as respostas no novo idioma. O progresso da missão fica no mesmo perfil. Coaches Lei: (Law:) ficam alinhados entre idiomas. Dicas de quatro estados e assert localizam com a mesma honestidade MIT.",
  },
  ai: {
    q: "IA é permitida nos labs do Dispositivo Vivo?",
    a: "Assistente de IA é opcional e fica desligado em caminho rígido / exame. Quando ativo, o agente só usa ferramentas tipadas numa proposta isolada — nunca JSON bruto do projeto. Revise o diff semântico e Aceite ou Rejeite; aplicar é transação explícita e desfazível no Dispositivo Vivo. Prefira Prever → Testar → Por quê? primeiro para a lei grudar. FAQ de Suporte → Estrutura de teste se o rascunho da IA confundir a placa. Rejeitar mantém o Dispositivo Vivo inalterado. Lei: a IA rascunha; você ainda dona a lei selada.",
  },
  logisim: {
    q: "Posso importar circuitos Logisim no Dispositivo Vivo?",
    a: "Sim — Compartilhar / Importar Logisim (.circ/.xml). O parse é isolado; cada objeto é classificado Exato / Equivalente / Aproximado / Opaco / Sem suporte — nada some em silêncio. Leia o relatório e Teste no Dispositivo Vivo. Perfis classic e evolution diferem; atributos desconhecidos são preservados quando possível. Exportação é melhor esforço, não round-trip byte a byte. Prefira Prever → Testar após importar para as redes ganharem o mesmo loop MIT. Lei: honestidade de classificação vence sumiço silencioso.",
  },
  emptyEndgame: {
    q: "Trilha principal concluída — e agora no Dispositivo Vivo?",
    a: "Trilha de ensino concluída não é o fim — eletivas, arquitetura, jogo livre e Make Chip ficam abertos no Dispositivo Vivo. Fim vazio mata avaliações; escolha uma trilha ou eletiva quando quiser. FAQ de Suporte → escolha de trilha se o jogo livre parecer em branco. Exporte backup antes de sessões longas e mantenha Prever → Testar para chips selados ficarem honestos. Pressão de fábrica é escala opcional, não parede de falha. Lei: jogo livre ainda tem física — Primeira luz continua a entrada do loop MIT.",
  },
};


export function supportFaqItems(locale: LocaleId): SupportFaqItem[] {
  if (locale !== "pt-BR") return EN.map((x) => ({ ...x }));
  return EN.map((x) => {
    const o = PT[x.id];
    return { id: x.id, q: o.q, a: o.a };
  });
}

export function supportFaqCoverageIds(): SupportFaqId[] {
  return EN.map((x) => x.id);
}
