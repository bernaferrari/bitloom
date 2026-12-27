import type { Locale } from "../i18n";
import type { IsaAsmError } from "./assemble";
import type { BenchFailure } from "./bench";
import type { FieldKind, PresetId, SpecIssue } from "./spec";

/**
 * Words for the instruction set editor and the assembler, in the six Forge locales
 * (en, pt, fr, hi, zh-TW, zh-CN). French, Hindi and Chinese use English until translated.
 */
type Translations = readonly [string, string, string, string, string, string];
const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
/** English and Portuguese; the other four fall back to English for now. */
const t = (en: string, pt: string): Translations => [en, pt, en, en, en, en];
const at = (x: Translations, locale: Locale) => x[Math.max(0, locales.indexOf(locale))]!;
const fill = (text: string, vars?: Record<string, string | number>) => {
  if (vars) for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
  return text;
};

const ui = {
  navTitle: t("Instruction set", "Conjunto de instruções"),
  navSub: t("Design your own assembly", "Crie seu próprio assembly"),
  eyebrow: t("Instruction set", "Conjunto de instruções"),
  nameLabel: t("Name of your instruction set", "Nome do seu conjunto de instruções"),
  lead: t(
    "Your CPU only reads bits. Here you decide what they mean: which bits are which, and what each instruction is called. The assembler follows your rules.",
    "Sua CPU só lê bits. Aqui você decide o que eles significam: quais bits são o quê e como cada instrução se chama. O montador segue as suas regras.",
  ),
  forCpu: t("For", "Para"),
  cpuMiniBeta: t("Mini-Beta (your CPU from chapter 6)", "Mini-Beta (sua CPU do capítulo 6)"),
  startFrom: t("Start from", "Começar de"),
  startPick: t("A preset…", "Um modelo…"),
  switched: t("Started from {name}.", "Começou de {name}."),
  undo: t("Undo", "Desfazer"),
  basedOn: t("Based on {name}", "Baseado em {name}"),

  bits: t("Bits", "Bits"),
  bitsLead: t(
    "One instruction is a row of bits. Split it into fields: each field holds one thing.",
    "Uma instrução é uma fileira de bits. Divida-a em campos: cada campo guarda uma coisa.",
  ),
  width: t("Instruction width", "Largura da instrução"),
  widthN: t("{n} bits", "{n} bits"),
  byteAddr: t("Addresses count bytes", "Endereços contam bytes"),
  byteAddrHint: t(
    "Like LEG: each instruction takes {n} addresses, so labels jump by {n}.",
    "Como no LEG: cada instrução ocupa {n} endereços, então os rótulos pulam de {n} em {n}.",
  ),
  fieldName: t("Field", "Campo"),
  fieldKind: t("Holds", "Guarda"),
  fieldBits: t("Bits", "Bits"),
  fieldFrom: t("from bit", "do bit"),
  fieldTo: t("to bit", "até o bit"),
  addField: t("Add field", "Adicionar campo"),
  remove: t("Remove {name}", "Remover {name}"),
  unused: t("unused", "sem uso"),

  instructions: t("Instructions", "Instruções"),
  instructionsLead: t(
    "Each instruction fixes its opcode and fills the other fields from what you type after its name.",
    "Cada instrução fixa o seu opcode e preenche os outros campos com o que você digita depois do nome.",
  ),
  opName: t("Name", "Nome"),
  operands: t("Operands", "Operandos"),
  operandsHint: t(
    "Field names, in the order you type them. Write name=value to fix a field, like ra=R3.",
    "Nomes de campos, na ordem em que você os digita. Escreva nome=valor para fixar um campo, como ra=R3.",
  ),
  pattern: t("Its bits", "Seus bits"),
  does: t("What it does", "O que faz"),
  addOp: t("Add instruction", "Adicionar instrução"),
  noOps: t(
    "No instructions yet. Add one, give it a name, an opcode and its operands.",
    "Nenhuma instrução ainda. Adicione uma, dê um nome, um opcode e os operandos.",
  ),
  newOpNote: t("Describe it in a few words", "Descreva em poucas palavras"),

  registers: t("Registers", "Registradores"),
  registersHint: t(
    "Names separated by spaces. The first is number 0, the next is 1, and so on.",
    "Nomes separados por espaços. O primeiro é o número 0, o seguinte é 1, e assim por diante.",
  ),

  tryTitle: t("Try a line", "Teste uma linha"),
  tryHint: t("Type an instruction and watch its bits.", "Digite uma instrução e veja seus bits."),
  tryLabel: t("An instruction to encode", "Uma instrução para codificar"),

  program: t("Program", "Programa"),
  programLead: t(
    "Write a program in your language and run it on a CPU. It passes when the outputs match.",
    "Escreva um programa na sua linguagem e rode numa CPU. Ele passa quando as saídas batem.",
  ),
  inputs: t("Inputs", "Entradas"),
  expect: t("Expected outputs", "Saídas esperadas"),
  listing: t("Assembled", "Montado"),
  address: t("Addr", "End."),
  runOn: t("Run on {cpu}", "Rodar em {cpu}"),
  yourMiniBeta: t("your Mini-Beta", "seu Mini-Beta"),
  simulator: t("the Mini-Beta simulator", "o simulador do Mini-Beta"),
  passed: t("Wrote {list}. Exactly right.", "Escreveu {list}. Exatamente certo."),
  wrote: t("Wrote {list}", "Escreveu {list}"),
  nothing: t("nothing", "nada"),
  fixFirst: t("Fix the errors in the program first.", "Corrija os erros do programa primeiro."),
  cycles: t("{n} instructions run", "{n} instruções executadas"),
  needPins: t(
    "To run programs on a board of your own, give it INSTR, CLK and RST inputs and PC, OUT and OUTEN outputs (IN and INRD for input). Then pick it under For.",
    "Para rodar programas numa placa sua, dê a ela as entradas INSTR, CLK e RST e as saídas PC, OUT e OUTEN (IN e INRD para entrada). Depois escolha-a em Para.",
  ),
  problems: t("{n} things to fix", "{n} coisas para corrigir"),
  problemsOne: t("1 thing to fix", "1 coisa para corrigir"),

  // in the program lab
  language: t("Language", "Linguagem"),
  langBeta: t("Mini-Beta", "Mini-Beta"),
  langMine: t("Yours", "A sua"),
  editIsa: t("Edit instruction set", "Editar conjunto de instruções"),
  ownStrip: t("Written in {name}, the language you designed.", "Escrito em {name}, a linguagem que você criou."),
  ownPassed: t(
    "You just wrote a program in {name}, an assembly language you designed. The bits are the Mini-Beta's; the words are yours.",
    "Você acabou de escrever um programa em {name}, uma linguagem assembly criada por você. Os bits são do Mini-Beta; as palavras são suas.",
  ),
  needOwnTitle: t("It runs. Now make the words yours", "Funciona. Agora faça as palavras serem suas"),
  ownStripStock: t(
    "Written in the Mini-Beta's own words for now. Change them in the instruction set.",
    "Escrito com as palavras do próprio Mini-Beta por enquanto. Mude-as no conjunto de instruções.",
  ),
  widthMismatch: t(
    "{cpu} reads {have}-bit instructions, but this set makes {want}-bit ones. Pick a board with a {want}-bit INSTR under For, or switch back to {have} bits.",
    "{cpu} lê instruções de {have} bits, mas este conjunto gera instruções de {want} bits. Escolha em Para uma placa com INSTR de {want} bits, ou volte para {have} bits.",
  ),
  needOwn: t(
    "It works, but it's still the Mini-Beta's own language. Rename an instruction or change its operand order in the instruction set, then run it again.",
    "Funciona, mas ainda é a linguagem do próprio Mini-Beta. Renomeie uma instrução ou mude a ordem dos operandos no conjunto de instruções e rode de novo.",
  ),
  starter: t(
    "; Your language. Read with your IN, write with your OUT, stop with your HALT.\n\n",
    "; A sua linguagem. Leia com o seu IN, escreva com o seu OUT, pare com o seu HALT.\n\n",
  ),
  hex: t("hex", "hex"),
  where: t("Line {line}, column {col}", "Linha {line}, coluna {col}"),
} as const;

export type IsaUiKey = keyof typeof ui;
export function isaUi(locale: Locale, key: IsaUiKey, vars?: Record<string, string | number>) {
  return fill(at(ui[key], locale), vars);
}

const KIND: Record<FieldKind, Translations> = {
  opcode: t("Opcode · a fixed number", "Opcode · um número fixo"),
  reg: t("Register", "Registrador"),
  imm: t("Number or label", "Número ou rótulo"),
  rel: t("Jump distance to a label", "Distância até um rótulo"),
};
export const kindText = (locale: Locale, k: FieldKind) => at(KIND[k], locale);

const PRESET: Record<PresetId, { name: Translations; blurb: Translations }> = {
  minibeta: {
    name: t("Mini-Beta", "Mini-Beta"),
    blurb: t("16 bits, the CPU you built: ADD(R0, R1, R2).", "16 bits, a CPU que você construiu: ADD(R0, R1, R2)."),
  },
  overture: {
    name: t("Overture-style", "Estilo Overture"),
    blurb: t("8 bits like Turing Complete's OVERTURE: two mode bits, six registers.", "8 bits como o OVERTURE do Turing Complete: dois bits de modo, seis registradores."),
  },
  leg: {
    name: t("LEG-style", "Estilo LEG"),
    blurb: t("32 bits like LEG: opcode, A, B, result, one byte each.", "32 bits como o LEG: opcode, A, B, resultado, um byte cada."),
  },
  blank: {
    name: t("Blank", "Em branco"),
    blurb: t("A few fields and no instructions: build it from scratch.", "Alguns campos e nenhuma instrução: construa do zero."),
  },
};
export const presetName = (locale: Locale, id: PresetId) => at(PRESET[id].name, locale);
export const presetBlurb = (locale: Locale, id: PresetId) => at(PRESET[id].blurb, locale);

const ERR: Record<IsaAsmError["code"], Translations> = {
  syntax: t("Write an instruction name first, like {example}.", "Escreva primeiro o nome de uma instrução, como {example}."),
  noOps: t("This instruction set has no instructions yet. Add one in the Instructions table.", "Este conjunto ainda não tem instruções. Adicione uma na tabela Instruções."),
  unknownOp: t('I don\'t know "{name}".', 'Não conheço "{name}".'),
  argCount: t("{name} takes {want} operands{list}, not {got}.", "{name} recebe {want} operandos{list}, não {got}."),
  badReg: t('"{text}" isn\'t a register. Use {regs}.', '"{text}" não é um registrador. Use {regs}.'),
  badNum: t('"{text}" isn\'t a number or a label.', '"{text}" não é um número nem um rótulo.'),
  unknownLabel: t('There\'s no label called "{text}".', 'Não existe rótulo chamado "{text}".'),
  range: t("{n} doesn't fit in {field}: {bits} bits hold {min} to {max}.", "{n} não cabe em {field}: {bits} bits guardam de {min} a {max}."),
  dupLabel: t('The label "{name}" is used twice.', 'O rótulo "{name}" aparece duas vezes.'),
  tooLong: t("Programs can be at most {n} instructions: PC has 8 bits.", "Programas têm no máximo {n} instruções: o PC tem 8 bits."),
  brokenOp: t("{name} uses a field called {field} that doesn't exist. Fix it in the instruction set.", "{name} usa um campo chamado {field} que não existe. Corrija no conjunto de instruções."),
};
const DID_YOU_MEAN = t(" Did you mean {hint}?", " Você quis dizer {hint}?");
const OR = t(" or ", " ou ");

/** Just the message ("I don't know …"). */
export function isaErrorMessage(locale: Locale, e: IsaAsmError): string {
  const vars: Record<string, string | number> = { ...e.vars };
  if (e.code === "argCount") {
    vars.want = String(vars.want).replaceAll(" / ", at(OR, locale));
    vars.list = vars.list ? ` (${vars.list})` : "";
  }
  if (e.code === "range") {
    vars.min = String(vars.min).replace("-", "−");
  }
  let text = fill(at(ERR[e.code], locale), vars);
  if (e.code === "unknownOp" && e.vars.hint) text += fill(at(DID_YOU_MEAN, locale), vars);
  return text;
}

/** "Line 3, column 5: …" */
export function isaError(locale: Locale, e: IsaAsmError): string {
  return `${isaUi(locale, "where", { line: e.line, col: e.col })}: ${isaErrorMessage(locale, e)}`;
}

const ISSUE: Record<SpecIssue["code"], Translations> = {
  fieldName: t('Give "{field}" a short name: letters, digits and _.', 'Dê a "{field}" um nome curto: letras, dígitos e _.'),
  fieldDup: t("Two fields are called {field}.", "Dois campos se chamam {field}."),
  fieldRange: t("{field} must sit inside bits {max} to 0.", "{field} precisa ficar entre os bits {max} e 0."),
  regField: t("{field} has {bits} bits: room for {room} registers, but you named {n}.", "{field} tem {bits} bits: cabem {room} registradores, mas você nomeou {n}."),
  regsEmpty: t("Name at least one register.", "Dê nome a pelo menos um registrador."),
  opName: t('"{op}" isn\'t a usable name: letters and digits, like ADD.', '"{op}" não serve como nome: letras e dígitos, como ADD.'),
  opDup: t("There are two {op} instructions that take {n} operands.", "Há duas instruções {op} com {n} operandos."),
  opUnknownField: t('{op} uses "{field}", but no field has that name.', '{op} usa "{field}", mas nenhum campo tem esse nome.'),
  opOpcodeOperand: t("{field} is an opcode field: {op} fixes it to a number instead of reading it.", "{field} é um campo de opcode: {op} o fixa num número em vez de lê-lo."),
  opOverlap: t("In {op}, {a} and {b} share bits, so one would overwrite the other.", "Em {op}, {a} e {b} dividem bits, então um apagaria o outro."),
  opFixedRange: t("{value} doesn't fit in {field} ({bits} bits) in {op}.", "{value} não cabe em {field} ({bits} bits) em {op}."),
  opSame: t("{a} and {b} make the same bits, so your CPU can't tell them apart.", "{a} e {b} geram os mesmos bits, então sua CPU não consegue diferenciá-las."),
};
export const specIssueText = (locale: Locale, i: SpecIssue) => fill(at(ISSUE[i.code], locale), i.vars);

const BENCH: Record<BenchFailure["code"], Translations> = {
  noCircuit: t("There's no circuit to run.", "Não há circuito para rodar."),
  noPin: t("This board has no {pin}, so it can't run programs.", "Esta placa não tem {pin}, então não roda programas."),
  unstable: ["The signals repeat in a loop. Check for an output wired back to an input.", "Os sinais se repetem em um laço. Verifique se uma saída volta a uma entrada.", "Les signaux se répètent en boucle. Vérifie si une sortie revient vers une entrée.", "सिग्नल एक लूप में दोहराते हैं। जाँचें कि कोई आउटपुट वापस इनपुट से जुड़ा है या नहीं।", "訊號在迴路中重複。請檢查是否有輸出接回輸入。", "信号在回路中重复。请检查是否有输出接回输入。"],
  budget: ["Simulation stopped at its evaluation limit. The result is inconclusive.", "A simulação atingiu o limite de avaliações. O resultado é inconclusivo.", "La simulation a atteint sa limite de calcul. Le résultat reste indéterminé.", "सिमुलेशन गणना की सीमा पर रुक गया। परिणाम अनिर्णीत है।", "模擬已達計算次數上限，無法確定結果。", "模拟已达计算次数上限，无法确定结果。"],
  pcX: t("On cycle {n}, PC reads X (no value). Wire PC to your program counter.", "No ciclo {n}, o PC lê X (sem valor). Ligue o PC ao seu contador de programa."),
  outenX: t("On cycle {n} ({text}), OUTEN reads X. Wire it to the line that says \"this writes an output\".", "No ciclo {n} ({text}), OUTEN lê X. Ligue-o à linha que diz \"isto escreve uma saída\"."),
  outX: t("On cycle {n} ({text}), OUTEN is 1 but OUT has no value.", "No ciclo {n} ({text}), OUTEN é 1 mas OUT não tem valor."),
  wrongOut: t("On cycle {n} ({text} at address {pc}), output #{k} should be {want} but your CPU wrote {v}.", "No ciclo {n} ({text} no endereço {pc}), a saída nº {k} deveria ser {want}, mas sua CPU escreveu {v}."),
  extraOut: t("On cycle {n} ({text}), your CPU wrote {v}: one output more than expected.", "No ciclo {n} ({text}), sua CPU escreveu {v}: uma saída a mais que o esperado."),
  fewOut: t("Your CPU wrote {got} of the {want} outputs, then stopped.", "Sua CPU escreveu {got} das {want} saídas e parou."),
  timeout: t("It didn't stop within {n} instructions. End the program with a jump to itself.", "Não parou em {n} instruções. Termine o programa com um salto para si mesmo."),
  misaligned: t("PC is {pc}, which isn't the start of an instruction: each one is {unit} addresses long.", "O PC é {pc}, que não é o início de uma instrução: cada uma ocupa {unit} endereços."),
};
export const benchText = (locale: Locale, f: BenchFailure) => fill(at(BENCH[f.code], locale), f.vars);
