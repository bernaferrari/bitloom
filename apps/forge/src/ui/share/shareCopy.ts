import { tx, type Locale, type Text } from "../../i18n";

/* fr, hi and the Chinese locales carry English for now; their translations are pending. */
const en = (text: string, pt: string): Text => ({ en: text, pt, fr: text, hi: text, "zh-TW": text, "zh-CN": text });

const COPY = {
  share: en("Share", "Compartilhar"),
  shareTitle: en("Share this circuit", "Compartilhar este circuito"),
  link: en("Link", "Link"),
  copy: en("Copy", "Copiar"),
  copied: en("Copied", "Copiado"),
  making: en("Making link…", "Criando link…"),
  linkHint: en("Anyone with the link sees it running and can remix a copy.", "Quem tiver o link vê o circuito funcionando e pode fazer uma cópia."),
  challengeLinkHint: en("Students open an empty board with the goal and build the inside themselves.", "Os alunos abrem uma placa vazia com o objetivo e constroem o interior."),
  send: en("Send…", "Enviar…"),
  sendText: en("A circuit I built in Logigood: {name}", "Um circuito que montei no Logigood: {name}"),
  file: en("Download file", "Baixar arquivo"),
  fileHint: en("A .forge.json file. Open it with More › Open file.", "Um arquivo .forge.json. Abra em Mais › Abrir arquivo."),
  tooBig: en("This circuit is too big for a link. Download it as a file and send that instead.", "Este circuito é grande demais para um link. Baixe como arquivo e envie o arquivo."),
  challenge: en("Start empty for students", "Começar vazio para os alunos"),
  challengeHint: en("Share as a challenge: the switches and lights stay, and the lights’ behaviour is the goal.", "Compartilhe como tarefa: as chaves e as luzes ficam, e o comportamento das luzes é o objetivo."),
  noSwitches: en("Add a switch to make a challenge.", "Adicione uma chave para criar uma tarefa."),
  noLights: en("Add a light to make a challenge.", "Adicione uma luz para criar uma tarefa."),
  clocked: en("Challenges work for circuits without a clock or memory.", "Tarefas funcionam com circuitos sem relógio nem memória."),
  tooWide: en("Challenges allow up to 8 switch bits.", "Tarefas aceitam até 8 bits de chaves."),
  unplugged: en("Connect every light to make a challenge.", "Ligue todas as luzes para criar uma tarefa."),
  sharedCircuit: en("Shared circuit", "Circuito compartilhado"),
  sharedSolution: en("Puzzle solution", "Solução de desafio"),
  sharedChallenge: en("Challenge", "Tarefa"),
  solvedByFriend: en("Solved by the sender", "Resolvido por quem enviou"),
  notSolved: en("Not solved yet", "Ainda não resolvido"),
  gate: en("1 gate", "1 porta"),
  gates: en("{n} gates", "{n} portas"),
  parts: en("{n} parts", "{n} peças"),
  rows: en("{n} rows", "{n} linhas"),
  remix: en("Remix", "Remixar"),
  home: en("Home", "Início"),
  tryPuzzle: en("Try this puzzle", "Tentar este desafio"),
  startChallenge: en("Start challenge", "Começar tarefa"),
  readOnly: en("Shared circuits are read-only. Remix it to make changes.", "Circuitos compartilhados são só para ver. Remixe para mudar."),
  readOnlyChallenge: en("Start the challenge to build.", "Comece a tarefa para construir."),
  remixed: en("Remixed. It’s yours now and saves on this device.", "Remixado. Agora é seu e fica salvo neste aparelho."),
  opening: en("Opening shared circuit…", "Abrindo circuito compartilhado…"),
  malformedTitle: en("This link doesn’t open", "Este link não abre"),
  malformed: en("Part of it is missing or changed. Ask for the link again, or for the .forge.json file.", "Falta uma parte ou ela mudou. Peça o link de novo, ou o arquivo .forge.json."),
  tooBigTitle: en("This link is too long", "Este link é longo demais"),
  tooBigNotice: en("Ask for the .forge.json file instead and open it with More › Open file.", "Peça o arquivo .forge.json e abra em Mais › Abrir arquivo."),
  newerTitle: en("Made with a newer Forge", "Feito com um Forge mais novo"),
  newer: en("Reload the page to update Forge, then open the link again.", "Recarregue a página para atualizar o Forge e abra o link de novo."),
  ok: en("OK", "OK"),
  goalTitle: en("Make the lights match", "Faça as luzes combinarem"),
  goalBody: en("Build the inside. Every switch combination must light the lights like the goal.", "Construa o interior. Cada combinação de chaves deve acender as luzes como no objetivo."),
  rowsRight: en("{n} of {total} right", "{n} de {total} certas"),
  solved: en("Solved", "Resolvido"),
  goal: en("Goal", "Objetivo"),
  showTable: en("Goal table", "Tabela do objetivo"),
  hideTable: en("Hide table", "Esconder tabela"),
} satisfies Record<string, Text>;

export type ShareCopyKey = keyof typeof COPY;

export function shareText(locale: Locale, key: ShareCopyKey, vars: Record<string, string | number> = {}) {
  return tx(COPY[key], locale).replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export const SHARE_COPY_KEYS = Object.keys(COPY) as ShareCopyKey[];
export const shareCopyEntry = (key: ShareCopyKey) => COPY[key];
