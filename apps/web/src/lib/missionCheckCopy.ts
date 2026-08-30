/** Display-time locale for checkMission structure messages (keep EN in checker for contracts). */
import type { LocaleId } from "./i18n";
import { teachingCopy } from "./presentationCopy";

const PT: Record<string, string> = {
  "Stall tax needs OR (EXTRA = LU ∨ BR) · Living Device":
    "Imposto de stall precisa de OR (EXTRA = LU ∨ BR) · Dispositivo Vivo",
  "Writeback mux needs MUX2 (WD = MEMTOREG ? MEM : ALU) · Living Device":
    "Mux de writeback precisa de MUX2 (WD = MEMTOREG ? MEM : ALU) · Dispositivo Vivo",
  "OR cover needs OR (Y = A ∨ B) · Living Device":
    "Cobertura OR precisa de OR (Y = A ∨ B) · Dispositivo Vivo",
  "Two-flop sync needs two REGISTERs in series (ASYNC→S1→SYNC) · Living Device":
    "Sync de dois flops precisa de dois REGISTERs em série (ASYNC→S1→SYNC) · Dispositivo Vivo",
  "Cache tag hit needs AND (HIT = TAG_EQ ∧ VALID) · Living Device":
    "Hit de tag de cache precisa de AND (HIT = TAG_EQ ∧ VALID) · Dispositivo Vivo",
  "Cache tag hit needs AND (HIT = TAG_EQ ∧ VALID)":
    "Hit de tag de cache precisa de AND (HIT = TAG_EQ ∧ VALID) · Dispositivo Vivo",
  "Ready/valid needs AND (FIRE = VALID ∧ READY) · Living Device":
    "Ready/valid precisa de AND (FIRE = VALID ∧ READY) · Dispositivo Vivo",
  "Ready/valid needs AND (FIRE = VALID ∧ READY)":
    "Ready/valid precisa de AND (FIRE = VALID ∧ READY) · Dispositivo Vivo",
  "Load-use stall needs AND (BUBBLE = LOAD ∧ USE) · Living Device":
    "Stall load-use precisa de AND (BUBBLE = LOAD ∧ USE) · Dispositivo Vivo",
  "Load-use stall needs AND (BUBBLE = LOAD ∧ USE)":
    "Stall load-use precisa de AND (BUBBLE = LOAD ∧ USE) · Dispositivo Vivo",
  "Forward path needs MUX2 (Y = FWD ? EX : RF) · Living Device":
    "Caminho de forward precisa de MUX2 (Y = FWD ? EX : RF) · Dispositivo Vivo",
  "Forward path needs MUX2 (Y = FWD ? EX : RF)":
    "Caminho de forward precisa de MUX2 (Y = FWD ? EX : RF) · Dispositivo Vivo",
  "Label A and Y, wire a NOT between them · Living Device":
    "Rotule A e Y, ligue um NOT entre eles · Dispositivo Vivo",
  "Label A and Y, wire a NOT between them":
    "Rotule A e Y, ligue um NOT entre eles · Dispositivo Vivo",
  "Place a NOT between A and LED Y (first light is yours to build) · Living Device":
    "Coloque um NOT entre A e o LED Y (a primeira luz é você quem monta) · Dispositivo Vivo",
  "Place a NOT between A and LED Y (first light is yours to build)":
    "Coloque um NOT entre A e o LED Y (a primeira luz é você quem monta) · Dispositivo Vivo",
  "Place at least one inverting gate (NOT/NAND/NOR) · Living Device":
    "Coloque pelo menos uma porta inversora (NOT/NAND/NOR) · Dispositivo Vivo",
  "Place at least one inverting gate (NOT/NAND/NOR)":
    "Coloque pelo menos uma porta inversora (NOT/NAND/NOR) · Dispositivo Vivo",
  "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin · Living Device":
    "Coloque AND em Portas (ou NAND+NOT), ligue A·B → Y pino a pino · Dispositivo Vivo",
  "Place AND from Gates (or NAND+NOT), wire A·B → Y pin-to-pin":
    "Coloque AND em Portas (ou NAND+NOT), ligue A·B → Y pino a pino · Dispositivo Vivo",
  "Half-adder needs XOR→Sum and AND→Carry (share A,B) · Living Device":
    "Meio-somador precisa XOR→Soma e AND→Carry/vai-um (compartilhe A,B) · Dispositivo Vivo",
  "Half-adder needs XOR→Sum and AND→Carry (share A,B)":
    "Meio-somador precisa XOR→Soma e AND→Carry/vai-um (compartilhe A,B) · Dispositivo Vivo",
  "Half-adder needs C-HALFADD or XOR→Sum and AND→Carry · Living Device":
    "Meio-somador precisa C-HALFADD ou XOR→Soma e AND→Carry · Dispositivo Vivo",
  "Half-adder needs C-HALFADD or XOR→Sum and AND→Carry":
    "Meio-somador precisa C-HALFADD ou XOR→Soma e AND→Carry · Dispositivo Vivo",
  "Full-adder needs 2×XOR, 2×AND, and OR (Sum = A⊕B⊕Cin, Cout = majority) · Living Device":
    "Somador completo precisa 2×XOR, 2×AND e OR (Soma = A⊕B⊕Cin, Cout = maioria) · Dispositivo Vivo",
  "Full-adder needs 2×XOR, 2×AND, and OR (Sum = A⊕B⊕Cin, Cout = majority)":
    "Somador completo precisa 2×XOR, 2×AND e OR (Soma = A⊕B⊕Cin, Cout = maioria) · Dispositivo Vivo",
  "Equality needs XNOR (or XOR→NOT): Y=1 iff A==B · Living Device":
    "Igualdade precisa XOR depois NOT (XNOR): Y=1 sse A==B · Dispositivo Vivo",
  "Equality needs XNOR (or XOR→NOT): Y=1 iff A==B":
    "Igualdade precisa XOR depois NOT (XNOR): Y=1 sse A==B · Dispositivo Vivo",
  "Edit the Code block: y = a and b (both inputs), then re-test · Living Device":
    "Edite o bloco de código: y = a and b (ambas entradas), depois reteste · Dispositivo Vivo",
  "Edit the Code block: y = a and b (both inputs), then re-test":
    "Edite o bloco de código: y = a and b (ambas entradas), depois reteste · Dispositivo Vivo",
  "Blueprint Desk — answer the static prompt (no live sim required) on Living Device.":
    "Mesa de esqueleto — responda o prompt estático (sem simulação ao vivo) no Dispositivo Vivo.",
  "Blueprint Desk — answer the static prompt (no live sim required).":
    "Mesa de esqueleto — responda o prompt estático (sem simulação ao vivo) no Dispositivo Vivo.",
  "Could not resolve A/Y nodes for timed probe · Living Device":
    "Não foi possível resolver nós A/Y para a sonda temporizada · Dispositivo Vivo",
  "Could not resolve A/Y nodes for timed probe":
    "Não foi possível resolver nós A/Y para a sonda temporizada · Dispositivo Vivo",
  "Label S, R inputs and Q output · Living Device":
    "Rotule entradas S, R e saída Q · Dispositivo Vivo",
  "Label S, R inputs and Q output": "Rotule entradas S, R e saída Q · Dispositivo Vivo",
  "Place two cross-coupled NOR (or NAND) gates for the latch · Living Device":
    "Coloque dois NOR (ou NAND) cruzados para o latch · Dispositivo Vivo",
  "Place two cross-coupled NOR (or NAND) gates for the latch":
    "Coloque dois NOR (ou NAND) cruzados para o latch · Dispositivo Vivo",
  "SR latch needs two cross-coupled NORs (S/R in, Q out) · Living Device":
    "Latch SR precisa de dois NORs cruzados (S/R entrada, Q saída) · Dispositivo Vivo",
  "SR latch needs two cross-coupled NORs (S/R in, Q out)":
    "Latch SR precisa de dois NORs cruzados (S/R entrada, Q saída) · Dispositivo Vivo",
  "Place a Register and wire D, CLK → Q · Living Device":
    "Coloque um Registrador e ligue D, CLK → Q · Dispositivo Vivo",
  "Place a Register and wire D, CLK → Q":
    "Coloque um Registrador e ligue D, CLK → Q · Dispositivo Vivo",
  "Place a REGISTER and wire D/CLK → Q · Living Device":
    "Coloque um REGISTRADOR e ligue D/CLK → Q · Dispositivo Vivo",
  "Place a REGISTER and wire D/CLK → Q":
    "Coloque um REGISTRADOR e ligue D/CLK → Q · Dispositivo Vivo",
  "Place a REGISTER and wire D/CLK → Q for setup/hold · Living Device":
    "Coloque um REGISTRADOR e ligue D/CLK → Q para setup/hold · Dispositivo Vivo",
  "Place a REGISTER and wire D/CLK → Q for setup/hold":
    "Coloque um REGISTRADOR e ligue D/CLK → Q para setup/hold · Dispositivo Vivo",
  "Shift-reg needs two REGISTERs (D→r0→r1) on a shared CLK · Living Device":
    "Deslocador precisa de dois REGISTRADORs (D→r0→r1) no mesmo CLK · Dispositivo Vivo",
  "Shift-reg needs two REGISTERs (D→r0→r1) on a shared CLK":
    "Deslocador precisa de dois REGISTRADORs (D→r0→r1) no mesmo CLK · Dispositivo Vivo",
  "Toggle FF needs XOR (T⊕Q) feeding a REGISTER · Living Device":
    "FF T precisa XOR (T⊕Q) alimentando um REGISTRADOR · Dispositivo Vivo",
  "Toggle FF needs XOR (T⊕Q) feeding a REGISTER":
    "FF T precisa XOR (T⊕Q) alimentando um REGISTRADOR · Dispositivo Vivo",
  "Edge detect needs REGISTER (delay A) + NOT + AND so Y = A ∧ ¬prev · Living Device":
    "Detector de borda precisa REGISTRADOR (atrasa A) + NOT + AND para Y = A ∧ ¬prev · Dispositivo Vivo",
  "Edge detect needs REGISTER (delay A) + NOT + AND so Y = A ∧ ¬prev":
    "Detector de borda precisa REGISTRADOR (atrasa A) + NOT + AND para Y = A ∧ ¬prev · Dispositivo Vivo",
  "2-bit counter needs 2×REGISTER + NOT + XOR (D0=¬Q0, D1=Q0⊕Q1) · Living Device":
    "Contador 2 bits precisa 2×REGISTRADOR + NOT + XOR (D0=¬Q0, D1=Q0⊕Q1) · Dispositivo Vivo",
  "2-bit counter needs 2×REGISTER + NOT + XOR (D0=¬Q0, D1=Q0⊕Q1)":
    "Contador 2 bits precisa 2×REGISTRADOR + NOT + XOR (D0=¬Q0, D1=Q0⊕Q1) · Dispositivo Vivo",
  "4-bit counter needs 4×REGISTER + NOT/XOR (and AND for enable chain) · Living Device":
    "Contador 4 bits precisa 4×REGISTRADOR + NOT/XOR (e AND na cadeia enable) · Dispositivo Vivo",
  "4-bit counter needs 4×REGISTER + NOT/XOR (and AND for enable chain)":
    "Contador 4 bits precisa 4×REGISTRADOR + NOT/XOR (e AND na cadeia enable) · Dispositivo Vivo",
  "ALU bit needs XOR + MUX2 (Y = OP ? B : A⊕B) · Living Device":
    "Bit da ALU precisa XOR + MUX2 (Y = OP ? B : A⊕B) · Dispositivo Vivo",
  "ALU bit needs XOR + MUX2 (Y = OP ? B : A⊕B)":
    "Bit da ALU precisa XOR + MUX2 (Y = OP ? B : A⊕B) · Dispositivo Vivo",
  "Branch PC needs MUX2 (NEXT = TAKEN ? TGT : PC4) · Living Device":
    "Próx.-PC precisa MUX2 (NEXT = TAKEN ? TGT : PC4) · Dispositivo Vivo",
  "Branch PC needs MUX2 (NEXT = TAKEN ? TGT : PC4)":
    "Próx.-PC precisa MUX2 (NEXT = TAKEN ? TGT : PC4) · Dispositivo Vivo",
  "Boss living half: place NAND (or AND+NOT) so Y = NOT(A AND B) · Living Device":
    "Metade viva do chefe: coloque NAND (ou AND+NOT) para Y = NOT(A AND B) · Dispositivo Vivo",
  "Boss living half: place NAND (or AND+NOT) so Y = NOT(A AND B)":
    "Metade viva do chefe: coloque NAND (ou AND+NOT) para Y = NOT(A AND B) · Dispositivo Vivo",
  "GT needs NOT+AND: Y = A AND NOT B · Living Device":
    "Comparador GT precisa NOT+AND: Y = A AND NOT B · Dispositivo Vivo",
  "GT needs NOT+AND: Y = A AND NOT B":
    "Comparador GT precisa NOT+AND: Y = A AND NOT B · Dispositivo Vivo",
  "Gray2 needs 2×REGISTER + NOT (D0=¬Q1, D1=Q0) · Living Device":
    "Gray-2 precisa 2×REGISTRADOR + NOT (D0=¬Q1, D1=Q0) · Dispositivo Vivo",
  "Gray2 needs 2×REGISTER + NOT (D0=¬Q1, D1=Q0)":
    "Gray-2 precisa 2×REGISTRADOR + NOT (D0=¬Q1, D1=Q0) · Dispositivo Vivo",
  "JK needs REGISTER + 2×NOT + 2×AND + OR for D=(J∧¬Q)∨(¬K∧Q) · Living Device":
    "JK precisa REGISTRADOR + 2×NOT + 2×AND + OR para D=(J∧¬Q)∨(¬K∧Q) · Dispositivo Vivo",
  "JK needs REGISTER + 2×NOT + 2×AND + OR for D=(J∧¬Q)∨(¬K∧Q)":
    "JK precisa REGISTRADOR + 2×NOT + 2×AND + OR para D=(J∧¬Q)∨(¬K∧Q) · Dispositivo Vivo",
  "Label the four registers r0..r3 (width arc storage) · Living Device":
    "Rotule os quatro registradores r0..r3 (armazenamento do arco de largura) · Dispositivo Vivo",
  "Label the four registers r0..r3 (width arc storage)":
    "Rotule os quatro registradores r0..r3 (armazenamento do arco de largura) · Dispositivo Vivo",
  "Mem bit needs REGISTER + NOT + 2×AND + OR (write-enable mux into D) · Living Device":
    "Bit de memória precisa REGISTRADOR + NOT + 2×AND + OR (mux de habilitação de escrita em D) · Dispositivo Vivo",
  "Mem bit needs REGISTER + NOT + 2×AND + OR (write-enable mux into D)":
    "Bit de memória precisa REGISTRADOR + NOT + 2×AND + OR (mux de habilitação de escrita em D) · Dispositivo Vivo",
  "Need labeled INPUT A and OUTPUT/LED Y for sheet probe · Living Device":
    "Precisa de entrada A e saída/LED Y rotulados para a sonda da folha · Dispositivo Vivo",
  "Need labeled INPUT A and OUTPUT/LED Y for sheet probe":
    "Precisa de entrada A e saída/LED Y rotulados para a sonda da folha · Dispositivo Vivo",
  "Place a Code ROM (or XOR) implementing Y = A ⊕ B · Living Device":
    "Coloque uma ROM de código (ou XOR) implementando Y = A ⊕ B · Dispositivo Vivo",
  "Place a Code ROM (or XOR) implementing Y = A ⊕ B":
    "Coloque uma ROM de código (ou XOR) implementando Y = A ⊕ B · Dispositivo Vivo",
  "Place mux/ALU structure (MUX2 or gate network) · Living Device":
    "Coloque estrutura mux/ALU (MUX2 ou rede de portas) · Dispositivo Vivo",
  "Place mux/ALU structure (MUX2 or gate network)":
    "Coloque estrutura mux/ALU (MUX2 ou rede de portas) · Dispositivo Vivo",
  "Priority enc needs NOT+AND+OR (Y1=A, Y0=¬A∧B, V=A∨B) · Living Device":
    "Codificador de prioridade precisa NOT+AND+OR (Y1=A, Y0=¬A∧B, V=A∨B) · Dispositivo Vivo",
  "Priority enc needs NOT+AND+OR (Y1=A, Y0=¬A∧B, V=A∨B)":
    "Codificador de prioridade precisa NOT+AND+OR (Y1=A, Y0=¬A∧B, V=A∨B) · Dispositivo Vivo",
  "Reg-w4 needs 4×REGISTER + 3×MUX2 (2-bit select tree) · Living Device":
    "Banco 4 slots precisa 4×REGISTRADOR + 3×MUX2 (árvore select 2 bits) · Dispositivo Vivo",
  "Reg-w4 needs 4×REGISTER + 3×MUX2 (2-bit select tree)":
    "Banco 4 slots precisa 4×REGISTRADOR + 3×MUX2 (árvore select 2 bits) · Dispositivo Vivo",
  "Regfile2 needs 2×REGISTER + MUX2 + NOT + 2×AND (write decode + read) · Living Device":
    "Banco de regs 2 slots precisa 2×REGISTRADOR + MUX2 + NOT + 2×AND (decode de escrita + leitura) · Dispositivo Vivo",
  "Regfile2 needs 2×REGISTER + MUX2 + NOT + 2×AND (write decode + read)":
    "Banco de regs 2 slots precisa 2×REGISTRADOR + MUX2 + NOT + 2×AND (decode de escrita + leitura) · Dispositivo Vivo",
  "Run Core lab · Sum 1..3 until x5=6 (Arch tab → Core lab) · Living Device":
    "Rode Lab central · Soma 1..3 até x5=6 (aba Arq → Lab central) · Dispositivo Vivo",
  "Run Core lab · Sum 1..3 until x5=6 (Arch tab → Core lab)":
    "Rode Lab central · Soma 1..3 até x5=6 (aba Arq → Lab central) · Dispositivo Vivo",
  "Seq-10 needs REGISTER + NOT + AND (Y when prev=1 and A=0) · Living Device":
    "Seq-10 precisa REGISTRADOR + NOT + AND (Y quando prev=1 e A=0) · Dispositivo Vivo",
  "Seq-10 needs REGISTER + NOT + AND (Y when prev=1 and A=0)":
    "Seq-10 precisa REGISTRADOR + NOT + AND (Y quando prev=1 e A=0) · Dispositivo Vivo",
  "Shift2 needs NOT + AND + MUX2 (Y = S ? {A0,0} : {A1,A0}) · Living Device":
    "Deslocador-2 precisa NOT + AND + MUX2 (Y = S ? {A0,0} : {A1,A0}) · Dispositivo Vivo",
  "Shift2 needs NOT + AND + MUX2 (Y = S ? {A0,0} : {A1,A0})":
    "Deslocador-2 precisa NOT + AND + MUX2 (Y = S ? {A0,0} : {A1,A0}) · Dispositivo Vivo",
  "Single-cycle RV datapath labeled + Core lab green · Living Device":
    "Caminho de dados RV de ciclo único rotulado + Lab central verde · Dispositivo Vivo",
  "Single-cycle RV datapath labeled + Core lab green":
    "Caminho de dados RV de ciclo único rotulado + Lab central verde · Dispositivo Vivo",
  "Spine wired on Living Device — run Core lab · Sum 1..3 until x5=6 (assemble + run, not a paper core)":
    "Eixo ligado no Dispositivo Vivo — rode Lab central · Soma 1..3 até x5=6 (monte + rode, não é core no papel)",
  "Traffic decode needs 2×NOT + 2×AND (G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1) · Living Device":
    "Decode de tráfego precisa 2×NOT + 2×AND (G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1) · Dispositivo Vivo",
  "Traffic decode needs 2×NOT + 2×AND (G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1)":
    "Decode de tráfego precisa 2×NOT + 2×AND (G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1) · Dispositivo Vivo",
  "Wire A through to Y (BUF/CODE) so the sheet can probe the board · Living Device":
    "Ligue A até Y (BUF/CODE) para a ficha sondar a placa · Dispositivo Vivo",
  "Wire A through to Y (BUF/CODE) so the sheet can probe the board":
    "Ligue A até Y (BUF/CODE) para a ficha sondar a placa · Dispositivo Vivo",
  "Wire the RF: WE×SEL decode into each r*, hold path, MUX tree → Q (≥12 nets) · Living Device":
    "Ligue o RF: decode WE×SEL em cada r*, caminho de hold, árvore MUX → Q (≥12 redes) · Dispositivo Vivo",
  "Wire the RF: WE×SEL decode into each r*, hold path, MUX tree → Q (≥12 nets)":
    "Ligue o RF: decode WE×SEL em cada r*, caminho de hold, árvore MUX → Q (≥12 redes) · Dispositivo Vivo",
  "2-to-4 decoder needs 2×NOT + 4×AND (one-hot Y0..Y3) · Living Device":
    "Decodificador 2-para-4 precisa 2×NOT + 4×AND (one-hot Y0..Y3) · Dispositivo Vivo",
  "2-to-4 decoder needs 2×NOT + 4×AND (one-hot Y0..Y3)":
    "Decodificador 2-para-4 precisa 2×NOT + 4×AND (one-hot Y0..Y3) · Dispositivo Vivo",
  "Core program passed · structure holds · Living Device":
    "Programa do Lab central passou · estrutura ok · Dispositivo Vivo",
  "Core program passed · structure holds":
    "Programa do Lab central passou · estrutura ok · Dispositivo Vivo",
  "Double-click the NOT gate \\\\u2192 open CMOS depth (pMOS up, nMOS down) · Living Device":
    "Clique duas vezes no NOT → abra a profundidade CMOS (pMOS em cima, nMOS embaixo) · Dispositivo Vivo",
  "Double-click the NOT gate \\\\u2192 open CMOS depth (pMOS up, nMOS down)":
    "Clique duas vezes no NOT → abra a profundidade CMOS (pMOS em cima, nMOS embaixo) · Dispositivo Vivo",
  "Prediction required before testing \u2014 MIT-style commit then verify · Living Device":
    "Previsão obrigatória antes do teste — trave-e-verifique estilo MIT · Dispositivo Vivo",
  "Prediction required before testing \u2014 MIT-style commit then verify":
    "Previsão obrigatória antes do teste — trave-e-verifique estilo MIT · Dispositivo Vivo",
  "Place a Code block and wire A,B → block → Y · Living Device":
    "Coloque um bloco de código e ligue A,B → bloco → Y · Dispositivo Vivo",
  "Place a Code block and wire A,B → block → Y":
    "Coloque um bloco de código e ligue A,B → bloco → Y · Dispositivo Vivo",
};

/** Prefix patterns with ${} dynamic tails. */
const PT_PREFIX: { re: RegExp; to: (m: RegExpMatchArray) => string }[] = [
  {
    re: /^Place labeled spine blocks \(not a finished core\): missing (.+)$/,
    to: (m) => `Coloque blocos rotulados do eixo (não é um core pronto): faltando ${m[1]}`,
  },
  {
    re: /^Wire the datapath spine on Living Device \(near block bodies\): need (.+)$/,
    to: (m) =>
      `Ligue o eixo do caminho de dados no Dispositivo Vivo (perto dos blocos): precisa ${m[1]}`,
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
    /Blueprint Desk|static prompt|no live sim|Mesa de esqueleto|sem simulação|offline/i.test(
      message,
    );
  let out = message;
  if (closed) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(out))
        out = `${out.replace(/[.\s]+$/, "")} · Dispositivo Vivo apagado de propósito`;
    } else if (!/Living Device/i.test(out)) {
      out = `${out.replace(/[.\s]+$/, "")} · Living Device dark on purpose`;
    }
  } else {
    const looksBuild =
      /\b(Place|wire|Label|LED|Register|REGISTER|NOT|AND|OR|XOR|MUX|gate|pin|Test|re-test|build)\b/i.test(
        out,
      ) || /Coloque|ligue|Rotule|LED|Registrador|porta|pino|Teste|reteste/i.test(out);
    const looksLaw =
      /\b(needs|precisa|MUX|REGISTER|AND|OR|XOR|NOT|stall|forward|hazard|sync|READY|VALID|HIT|tag|ALU|CMOS|NAND)\b/i.test(
        out,
      );
    if (looksBuild || looksLaw) {
      if (locale === "pt-BR") {
        if (!/Dispositivo Vivo/i.test(out))
          out = `${out.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
      } else if (!/Living Device/i.test(out)) {
        out = `${out.replace(/[.\s]+$/, "")} · Living Device`;
      }
    }
  }
  // MIT stranger: structure-check fails lead with Law:/Lei: once.
  if (out.length >= 24 && !/^(Law:|Lei:)/.test(out.trim())) {
    const teach =
      /Living Device|Dispositivo Vivo|needs|precisa|MUX|REGISTER|hazard|stall|forward|sync|READY|VALID|HIT|ALU|CMOS|NAND|OR|AND|XOR|NOT|wire|Place|Test/i.test(
        out,
      );
    if (teach) out = locale === "pt-BR" ? `Lei: ${out}` : `Law: ${out}`;
  }
  return out;
}

export function missionCheckMessageCopy(
  message: string | null | undefined,
  locale: LocaleId,
): string {
  if (!message) return "";
  if (locale !== "pt-BR") return teachingCopy(withLivingDeviceCheck(message, locale));
  if (PT[message]) return teachingCopy(withLivingDeviceCheck(PT[message]!, locale));
  for (const p of PT_PREFIX) {
    const m = message.match(p.re);
    if (m) return teachingCopy(withLivingDeviceCheck(p.to(m), locale));
  }
  // Unmapped EN checker strings must not leak into pt-BR chrome — callers supply a calm fallback.
  return "";
}

export function missionCheckMessageCoverage(): string[] {
  return Object.keys(PT);
}
