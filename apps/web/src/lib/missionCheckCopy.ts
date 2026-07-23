/** Display-time locale for checkMission structure messages (keep EN in checker for contracts). */
import type { LocaleId } from "./i18n";

const PT: Record<string, string> = {
  "Label A and Y, wire a NOT between them": "Rotule A e Y, ligue um NOT entre eles",
  "Place a NOT between A and LED Y (first light is yours to build)": "Coloque um NOT entre A e o LED Y (a primeira luz é você quem monta)",
  "Place at least one inverting gate (NOT/NAND/NOR)": "Coloque pelo menos uma porta inversora (NOT/NAND/NOR)",
  "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin": "Coloque AND em Portas (ou NAND+NOT), ligue A·B → Y pino a pino",
  "Half-adder needs XOR→Sum and AND→Carry (share A,B)": "Meio-somador precisa XOR→Soma e AND→Carry/vai-um (compartilhe A,B)",
  "Full-adder needs 2×XOR, 2×AND, and OR (Sum = A⊕B⊕Cin, Cout = majority)": "Somador completo precisa 2×XOR, 2×AND e OR (Soma = A⊕B⊕Cin, Cout = maioria)",
  "Equality needs XNOR (or XOR→NOT): Y=1 iff A==B": "Igualdade precisa XOR depois NOT (XNOR): Y=1 sse A==B",
  "Edit the Code block: y = a and b (both inputs), then re-test": "Edite o bloco de código: y = a and b (ambas entradas), depois reteste",
  "Blueprint Desk — answer the static prompt (no live sim required).": "Mesa de esqueleto — responda o prompt estático (sem simulação ao vivo).",
  "Could not resolve A/Y nodes for timed probe": "Não foi possível resolver nós A/Y para a sonda temporizada",
  "Label S, R inputs and Q output": "Rotule entradas S, R e saída Q",
  "Place two cross-coupled NOR (or NAND) gates for the latch": "Coloque dois NOR (ou NAND) cruzados para o latch",
  "SR latch needs two cross-coupled NORs (S/R in, Q out)": "Latch SR precisa de dois NORs cruzados (S/R entrada, Q saída)",
  "Place a Register and wire D, CLK → Q": "Coloque um Registrador e ligue D, CLK → Q",
  "Place a REGISTER and wire D/CLK → Q": "Coloque um REGISTRADOR e ligue D/CLK → Q",
  "Place a REGISTER and wire D/CLK → Q for setup/hold": "Coloque um REGISTRADOR e ligue D/CLK → Q para setup/hold",
  "Shift-reg needs two REGISTERs (D→r0→r1) on a shared CLK": "Deslocador precisa de dois REGISTRADORs (D→r0→r1) no mesmo CLK",
  "Toggle FF needs XOR (T⊕Q) feeding a REGISTER": "FF T precisa XOR (T⊕Q) alimentando um REGISTRADOR",
  "Edge detect needs REGISTER (delay A) + NOT + AND so Y = A ∧ ¬prev": "Detector de borda precisa REGISTRADOR (atrasa A) + NOT + AND para Y = A ∧ ¬prev",
  "2-bit counter needs 2×REGISTER + NOT + XOR (D0=¬Q0, D1=Q0⊕Q1)": "Contador 2 bits precisa 2×REGISTRADOR + NOT + XOR (D0=¬Q0, D1=Q0⊕Q1)",
  "4-bit counter needs 4×REGISTER + NOT/XOR (and AND for enable chain)": "Contador 4 bits precisa 4×REGISTRADOR + NOT/XOR (e AND na cadeia enable)",
  "ALU bit needs XOR + MUX2 (Y = OP ? B : A⊕B)": "Bit da ALU precisa XOR + MUX2 (Y = OP ? B : A⊕B)",
  "Branch PC needs MUX2 (NEXT = TAKEN ? TGT : PC4)": "Próx.-PC precisa MUX2 (NEXT = TAKEN ? TGT : PC4)",
  "Boss living half: place NAND (or AND+NOT) so Y = NOT(A AND B)": "Metade viva do chefe: coloque NAND (ou AND+NOT) para Y = NOT(A AND B)",
  "GT needs NOT+AND: Y = A AND NOT B": "Comparador GT precisa NOT+AND: Y = A AND NOT B",
  "Gray2 needs 2×REGISTER + NOT (D0=¬Q1, D1=Q0)": "Gray-2 precisa 2×REGISTRADOR + NOT (D0=¬Q1, D1=Q0)",
  "JK needs REGISTER + 2×NOT + 2×AND + OR for D=(J∧¬Q)∨(¬K∧Q)": "JK precisa REGISTRADOR + 2×NOT + 2×AND + OR para D=(J∧¬Q)∨(¬K∧Q)",
  "Label the four registers r0..r3 (width arc storage)": "Rotule os quatro registradores r0..r3 (armazenamento do arco de largura)",
  "Mem bit needs REGISTER + NOT + 2×AND + OR (write-enable mux into D)": "Bit de memória precisa REGISTRADOR + NOT + 2×AND + OR (mux de habilitação de escrita em D)",
  "Need labeled INPUT A and OUTPUT/LED Y for sheet probe": "Precisa de entrada A e saída/LED Y rotulados para a sonda da folha",
  "Place a Code ROM (or XOR) implementing Y = A ⊕ B": "Coloque uma ROM de código (ou XOR) implementando Y = A ⊕ B",
  "Place mux/ALU structure (MUX2 or gate network)": "Coloque estrutura mux/ALU (MUX2 ou rede de portas)",
  "Priority enc needs NOT+AND+OR (Y1=A, Y0=¬A∧B, V=A∨B)": "Codificador de prioridade precisa NOT+AND+OR (Y1=A, Y0=¬A∧B, V=A∨B)",
  "Reg-w4 needs 4×REGISTER + 3×MUX2 (2-bit select tree)": "Banco 4 slots precisa 4×REGISTRADOR + 3×MUX2 (árvore select 2 bits)",
  "Regfile2 needs 2×REGISTER + MUX2 + NOT + 2×AND (write decode + read)": "Banco de regs 2 slots precisa 2×REGISTRADOR + MUX2 + NOT + 2×AND (decode de escrita + leitura)",
  "Run Core lab · Sum 1..3 until x5=6 (Arch tab → Core lab)": "Rode Lab central · Soma 1..3 até x5=6 (aba Arq → Lab central)",
  "Seq-10 needs REGISTER + NOT + AND (Y when prev=1 and A=0)": "Seq-10 precisa REGISTRADOR + NOT + AND (Y quando prev=1 e A=0)",
  "Shift2 needs NOT + AND + MUX2 (Y = S ? {A0,0} : {A1,A0})": "Deslocador-2 precisa NOT + AND + MUX2 (Y = S ? {A0,0} : {A1,A0})",
  "Single-cycle RV datapath labeled + Core lab green": "Caminho de dados RV de ciclo único rotulado + Lab central verde",
  "Spine wired on Living Device — run Core lab · Sum 1..3 until x5=6 (assemble + run, not a paper core)": "Eixo ligado no Dispositivo Vivo — rode Lab central · Soma 1..3 até x5=6 (monte + rode, não é core no papel)",
  "Traffic decode needs 2×NOT + 2×AND (G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1)": "Decode de tráfego precisa 2×NOT + 2×AND (G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1)",
  "Wire A through to Y (BUF/CODE) so the sheet can probe the board": "Ligue A até Y (BUF/CODE) para a ficha sondar a placa",
  "Wire the RF: WE×SEL decode into each r*, hold path, MUX tree → Q (≥12 nets)": "Ligue o RF: decode WE×SEL em cada r*, caminho de hold, árvore MUX → Q (≥12 redes)",
  "2-to-4 decoder needs 2×NOT + 4×AND (one-hot Y0..Y3)": "Decodificador 2-para-4 precisa 2×NOT + 4×AND (one-hot Y0..Y3)",
  "Core program passed · structure holds": "Programa do Lab central passou · estrutura ok",
  "Double-click the NOT gate \\\\u2192 open CMOS depth (pMOS up, nMOS down)": "Clique duas vezes no NOT → abra a profundidade CMOS (pMOS em cima, nMOS embaixo)",
  "Prediction required before testing \u2014 MIT-style commit then verify": "Previsão obrigatória antes do teste — trave-e-verifique estilo MIT",
  "Place a Code block and wire A,B → block → Y": "Coloque um bloco de código e ligue A,B → bloco → Y",
};

/** Prefix patterns with ${} dynamic tails. */
const PT_PREFIX: { re: RegExp; to: (m: RegExpMatchArray) => string }[] = [
  {
    re: /^Place labeled spine blocks \(not a finished core\): missing (.+)$/,
    to: (m) => `Coloque blocos rotulados do eixo (não é um core pronto): faltando ${m[1]}`,
  },
  {
    re: /^Wire the datapath spine on Living Device \(near block bodies\): need (.+)$/,
    to: (m) => `Ligue o eixo do caminho de dados no Dispositivo Vivo (perto dos blocos): precisa ${m[1]}`,
  },
  {
    re: /^Holds, but over budget — (.+)$/,
    to: (m) => `Estrutura ok, mas acima do orçamento — ${m[1]}`,
  },
  {
    re: /^Structure works but over budget — (.+)\. Trim the bridge\.$/,
    to: (m) => `Estrutura funciona, mas acima do orçamento — ${m[1]}. Enxugue a ponte.`,
  },
  {
    re: /^(\d+)\/(\d+) DC vectors pass — fix the inverter first$/,
    to: (m) => `${m[1]}/${m[2]} vetores DC passam — conserte o inversor primeiro`,
  },
  {
    re: /^Timed probe failed — Y (.+)\/(.+) \(want 1\/0\) delay=(.+)\/(.+) ps$/,
    to: (m) => `Sonda temporizada falhou — Y ${m[1]}/${m[2]} (quer 1/0) atraso=${m[3]}/${m[4]} ps`,
  },
  {
    re: /^Delay felt · NOT settled in (.+) ps · structure holds$/,
    to: (m) => `Atraso sentido · NOT estabilizou em ${m[1]} ps · estrutura ok`,
  },
];

function withLivingDeviceCheck(message: string, locale: LocaleId): string {
  const closed =
    /Blueprint Desk|static prompt|no live sim|Mesa de esqueleto|sem simulação|offline/i.test(message);
  if (closed) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(message))
        return `${message.replace(/[.\s]+$/, "")} · Dispositivo Vivo apagado de propósito`;
    } else if (!/Living Device/i.test(message)) {
      return `${message.replace(/[.\s]+$/, "")} · Living Device dark on purpose`;
    }
    return message;
  }
  const looksBuild =
    /\b(Place|wire|Label|LED|Register|REGISTER|NOT|AND|OR|XOR|MUX|gate|pin|Test|re-test|build)\b/i.test(
      message,
    ) || /Coloque|ligue|Rotule|LED|Registrador|porta|pino|Teste|reteste/i.test(message);
  if (!looksBuild) return message;
  if (locale === "pt-BR") {
    if (!/Dispositivo Vivo/i.test(message))
      return `${message.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
  } else if (!/Living Device/i.test(message)) {
    return `${message.replace(/[.\s]+$/, "")} · Living Device`;
  }
  return message;
}

export function missionCheckMessageCopy(message: string | null | undefined, locale: LocaleId): string {
  if (!message) return "";
  if (locale !== "pt-BR") return withLivingDeviceCheck(message, locale);
  if (PT[message]) return withLivingDeviceCheck(PT[message]!, locale);
  for (const p of PT_PREFIX) {
    const m = message.match(p.re);
    if (m) return withLivingDeviceCheck(p.to(m), locale);
  }
  // Unmapped EN checker strings must not leak into pt-BR chrome — callers supply a calm fallback.
  return "";
}

export function missionCheckMessageCoverage(): string[] {
  return Object.keys(PT);
}
