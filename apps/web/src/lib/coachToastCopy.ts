/** Locale overlays for coach/toast teaching strings embedded in the studio. */
import type { LocaleId } from "./i18n";

const PT: Record<string, string> = {
  "Full-adder lab — place XOR/AND/OR network for Sum & Cout LEDs, then lock prediction": "Lab somador completo — monte XOR/AND/OR para LEDs Sum e Cout, depois trave a previsão",
  "Half-adder lab — place XOR→Sum LED and AND→Carry LED, then lock prediction": "Lab meio-somador — coloque XOR→LED Sum e AND→LED Carry, depois trave a previsão",
  "Equality lab — place XNOR (or XOR→NOT), wire A·B → LED Y, lock prediction": "Lab igualdade — coloque XNOR (ou XOR→NOT), ligue A·B → LED Y, trave a previsão",
  "Mux lab — place 2:1 MUX, wire A/B/S → LED Y, then lock prediction": "Lab mux — coloque MUX 2:1, ligue A/B/S → LED Y, depois trave a previsão",
  "OR playground — place OR from Gates, wire A+B → LED Y": "Playground OR — coloque OR em Portas, ligue A+B → LED Y",
  "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction": "Lab AND — coloque AND em Portas, ligue A·B → LED Y, depois trave a previsão",
  " · predict before run": " · preveja antes de rodar",
  " · Why? disabled": " · Por quê? desativado",
  "4-bit ALU written — testing…": "ALU 4 bits escrita — testando…",
  "4-bit counter — place 4×REGISTER + NOT/XOR/AND chain on shared CLK": "Contador 4 bits — coloque 4×REGISTRADOR + cadeia NOT/XOR/AND no CLK compartilhado",
  "4-bit ripple written — testing…": "Ripple 4 bits escrito — testando…",
  "8-bit ALU written — testing…": "ALU 8 bits escrita — testando…",
  "A,B → XOR → NOT → Y. Equal bits light Y.": "A,B → XOR → NOT → Y. Bits iguais acendem Y.",
  "add-w4 — edit CODE stub to implement the width equation": "Soma 4 bits — edite o stub CODE para implementar a equação de largura",
  "Add2 — edit CODE (or gates): A1A0+B1B0 → S1S0, Cout": "Soma 2 bits — edite CODE (ou portas): A1A0+B1B0 → S1S0, Cout",
  "ALU bit — place XOR + MUX2: Y = OP? B : (A⊕B)": "Bit ALU — coloque XOR + MUX2: Y = OP? B : (A⊕B)",
  "ALU OR path — place XOR+OR+MUX2: Y = OP ? (A∨B) : (A⊕B)": "Caminho OR da ALU — coloque XOR+OR+MUX2: Y = OP ? (A∨B) : (A⊕B)",
  "alu-w4 — edit CODE stub to implement the width equation": "ALU 4 bits — edite o stub CODE para implementar a equação de largura",
  "alu-w8 — edit CODE stub to implement the width equation": "ALU 8 bits — edite o stub CODE para implementar a equação de largura",
  "AND is ready — wire the bridge": "Ponte AND pronta — ligue os fios",
  "AND lab — place AND from Gates, wire A·B → Y, then lock prediction": "Lab AND — coloque AND em Portas, ligue A·B → Y, depois trave a previsão",
  "Arch → Core lab: Run Sum 1..3 until x5=6 (one click runs it).": "Arq → Lab central: rode Soma 1..3 até x5=6 (um clique executa).",
  "Blank canvas": "Área de desenho em branco",
  "Unknown starter seed: {kind} — blank board": "Placa inicial desconhecida: {kind} — área em branco",
  "Boss living — NAND policy": "Chefe ao vivo — política NAND",
  "Boss static finale": "Final estático do chefe",
  "Branch PC — place MUX2: NEXT = TAKEN ? TGT : PC4": "Próx.-PC — coloque MUX2: NEXT = TAKEN ? TGT : PC4",
  "Build anything. When you want the MIT-style loop, start Gate-1 with First light.": "Monte o que quiser. Quando quiser o ciclo estilo MIT, comece Gate-1 com Primeira luz.",
  "Build full-adder · lock Sum=0 Cout=0": "Monte somador completo · trave Soma=0 Cout=0",
  "Build machines freely, open electives, or re-run any lab. Quest is optional now.": "Monte máquinas livremente, abra eletivas ou refaça qualquer lab. A Missão agora é opcional.",
  "Build register hold · lock Q=0": "Monte retenção de registrador · trave Q=0",
  "Build timed NOT · lock Y=1": "Monte NOT temporizado · trave Y=1",
  "Clear a beat, then Advance to the next capsule.": "Conclua um beat e avance para a próxima cápsula.",
  "CMOS depth open — pMOS up, nMOS down": "Profundidade CMOS aberta — pMOS em cima, nMOS embaixo",
  "CMOS inverter path ready — open Design for pMOS/nMOS": "Caminho do inversor CMOS pronto — abra Desenho para pMOS/nMOS",
  "CMOS lab — place NOT, wire A→Y, double-click NOT to open Devices/CMOS": "Lab CMOS — coloque NOT, ligue A→Y, clique duas vezes no NOT para abrir Dispositivos/CMOS",
  "Code AND — edit block to y = a and b, lock prediction, Test structure": "Código AND — edite o bloco para y = a and b, trave a previsão, Teste estrutura",
  "Code block stub — write the AND": "Bloco de código stub — escreva o AND",
  "Code body set to y = a and b": "Corpo do código definido como y = a and b",
  "Connect A and B into AND, AND out to Y — or one click below.": "Ligue A e B no AND, saída do AND em Y — ou um clique abaixo.",
  "Connect A→NOT→Y (pin to pin), or use Wire A→NOT→Y below.": "Ligue A→NOT→Y (pino a pino), ou use Ligar A→NOT→Y abaixo.",
  "Contract frame clear": "Moldura de contrato limpa",
  "Core lab · open Arch → Run Sum 1..3 until x5=6": "Lab central · abra Arq → rode Soma 1..3 até x5=6",
  "Core lab — run the sum": "Lab central — rode a soma",
  "Counter lab — place 2×REGISTER + NOT + XOR for binary up-count on CLK": "Lab contador — coloque 2×REGISTRADOR + NOT + XOR para contagem binária no CLK",
  "CPI defense pass — curriculum spine complete": "Defesa de CPI ok — eixo do currículo completo",
  "Crystallized": "Cristalizado",
  "D = T⊕Q into REGISTER, CLK on edge, Q out — or one click below.": "D = T⊕Q no REGISTRADOR, CLK na borda, Q na saída — ou um clique abaixo.",
  "D and CLK into REGISTER, Q out — holds between edges.": "D e CLK no REGISTRADOR, Q na saída — segura entre bordas.",
  "Decoder lab — place 2×NOT + 4×AND for Y0..Y3 one-hot": "Lab decodificador — coloque 2×NOT + 4×AND para Y0..Y3 one-hot",
  "Door needs state — transfer pass": "Porta precisa de estado — transferência ok",
  "Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)": "Clique duas vezes na porta NOT → abra a profundidade CMOS (pMOS em cima, nMOS embaixo)",
  "Edge detect — place REGISTER+NOT+AND so Y pulses only on 0→1 of A": "Detector de borda — coloque REGISTRADOR+NOT+AND para Y pulsar só no 0→1 de A",
  "Equality lab — place XNOR (or XOR→NOT), wire A·B → Y, lock prediction": "Lab igualdade — coloque XNOR (ou XOR→NOT), ligue A·B → Y e trave a predição",
  "Fan A/B into XOR→Sum and AND→Carry — or one click below.": "Espalhe A/B em XOR→Soma e AND→Carry/vai-um — ou um clique abaixo.",
  "Fill K-map notes · submit": "Preencha notas de K-map · enviar",
  "First light — place NOT between A and LED Y, then toggle A": "Primeira luz — coloque NOT entre A e Y, depois alterne A",
  "Focus Code block": "Focar bloco Code",
  "Full adder — assemble the netlist": "Somador completo — monte a netlist",
  "Full-adder lab — place XOR/AND/OR network for Sum & Cout, then lock prediction": "Lab somador completo — coloque rede XOR/AND/OR para Soma & Cout, depois trave a previsão",
  "Gate 1 boss living — place NAND (or AND+NOT), wire A·B → Y, lock prediction": "Chefe vivo Gate 1 — coloque NAND (ou AND+NOT), ligue A·B → Y, trave a previsão",
  "Gray2 — place 2×REGISTER + NOT: D0=¬Q1, D1=Q0 on CLK": "Código Gray 2 bits — coloque 2×REGISTRADOR + NOT: D0=¬Q1, D1=Q0 no CLK",
  "GT flag — place NOT+AND: Y = A AND NOT B": "Flag GT — coloque NOT+AND: Y = A AND NOT B",
  "Half-adder lab — place XOR→Sum and AND→Carry, then lock prediction": "Lab meio-somador — coloque XOR→Soma e AND→Carry/vai-um, depois trave a previsão",
  "Handshake transfer pass — structure stage clear": "Transferência handshake ok — estágio structure limpo",
  "Hazard notes pass — CPI next": "Notas de risco ok — CPI em seguida",
  "Hit Test structure — green rows mean the bridge holds.": "Aperte Testar estrutura — linhas verdes significam que a ponte segura.",
  "JK lab — place REGISTER + gates for D=(J∧¬Q)∨(¬K∧Q), wire CLK": "Lab JK — coloque REGISTRADOR + portas para D=(J∧¬Q)∨(¬K∧Q), ligue CLK",
  "Live values on": "Valores ao vivo ligados",
  "Lock Y=0 · assemble ALU": "Trave Y=0 · monte a ALU",
  "Locked by curriculum stage": "Travado pelo estágio do currículo",
  "Mem bit — place NOT+2×AND+OR+REGISTER: D=(WE∧Din)∨(¬WE∧Q)": "Bit de memória — coloque NOT+2×AND+OR+REGISTRADOR: D=(WE∧Din)∨(¬WE∧Q)",
  "MUX is ready — wire the lanes": "Pistas do MUX prontas — ligue os fios",
  "Mux lab — place 2:1 MUX, wire A/B/S → Y, then lock prediction": "Lab mux — coloque MUX 2:1, ligue A/B/S → Y, depois trave a previsão",
  "No live board — write the transfer answer in Quest (teaching notes available).": "Sem placa ao vivo — escreva a resposta de transferência na Missão (notas disponíveis).",
  "NOT is ready — wire the bridge": "Ponte NOT pronta — ligue os fios",
  "Offline desktop": "Desktop offline",
  "Open Quest · boss static finale": "Abra a Missão · final estático do chefe",
  "Open Quest · static answer": "Abra a Missão · resposta estática",
  "Open the silicon under NOT": "Abra o silício sob o NOT (profundidade CMOS)",
  "OR playground — place OR from Gates, wire A+B → Y": "Área OR — coloque OR em Portas, ligue A+B → Y",
  "Path synthesis pass": "Síntese de caminho ok",
  "PLA majority — edit CODE: Y = AB + AC + BC (or build gates)": "Maioria PLA — edite CODE: Y = AB + AC + BC (ou monte portas)",
  "Place parts or use the seed skeleton on the canvas.": "Coloque peças ou use o esqueleto da placa inicial na área de desenho.",
  "Place/wire NOT, then open CMOS depth (pMOS pull-up, nMOS pull-down).": "Coloque/ligue NOT, depois abra a profundidade CMOS (pMOS pull-up, nMOS pull-down).",
  "Prediction required before testing — MIT-style commit then verify": "Predição obrigatória antes de testar — estilo MIT: comprometa e depois verifique",
  "Priority enc — place NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B": "Cod. prioridade — coloque NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B",
  "Probes only — full bus values hidden": "Só sondas — valores completos do bus ocultos",
  "Properties or one click: set body to y = a and b (I/O already wired).": "Propriedades ou um clique: defina o corpo y = a and b (E/S já ligada).",
  "Quest holds your mission — predict Y before you test.": "A Missão guarda sua missão — preveja Y antes de testar.",
  "Reg-w4 — place 4×REGISTER + MUX tree: SEL1/SEL0 pick slot, WE+CLK write": "Banco 4 slots — coloque 4×REGISTRADOR + árvore MUX: SEL1/SEL0 escolhe slot, WE+CLK grava",
  "Regfile2 — place 2×REGISTER + decode/hold-mux: write SEL slot, read Q": "Banco de regs 2 — coloque 2×REGISTRADOR + decode/hold-mux: grave slot SEL, leia Q",
  "Register hold — place REGISTER, wire D/CLK → Q, lock prediction": "Hold de registrador — coloque REGISTRADOR, ligue D/CLK → Q, trave a previsão",
  "Register — capture and hold": "Registrador — capture e segure",
  "Restore failed": "Falha ao restaurar",
  "Review ghosts, then Accept or Reject — nothing hits the live board yet.": "Revise os fantasmas e depois Aceite ou Rejeite — nada vai para a placa ao vivo ainda.",
  "Ring3 — place 3×REGISTER, circulate one-hot Q0→Q1→Q2→Q0 on CLK": "Anel-3 — coloque 3×REGISTRADOR, circule one-hot Q0→Q1→Q2→Q0 no CLK",
  "ROM LUT — place XOR or CODE (y=a xor b), wire A·B → Y": "ROM/LUT — coloque XOR ou CODE (y=a xor b), ligue A·B → Y",
  "Run Core lab Sum 1..3": "Rode Lab central Soma 1..3",
  "RV decode — place XOR+OR+MUX2: Y = S ? (A∨B) : (A⊕B)": "Decode RV — coloque XOR+OR+MUX2: Y = S ? (A∨B) : (A⊕B)",
  "RV spine blocks placed — wire PC→…→WB_MUX and A→BUF→Y, then Core lab Sum 1..3": "Blocos do eixo RV colocados — ligue PC→…→WB_MUX e A→BUF→Y, depois Lab central Soma 1..3",
  "RV spine explained — Core lab next": "Eixo RV explicado — Lab central em seguida",
  "RV32I mini · ": "Mini RV32I · ",
  "Sandbox is open. First light teaches predict → build → test — start there before free-building machines.": "A área livre está aberta. Primeira luz ensina prever → montar → testar — comece por aí antes de montar máquinas livres.",
  "Select end pin": "Selecione o pino final",
  "Selection cleared": "Seleção limpa",
  "Seq-10 — place REGISTER+NOT+AND: Y when prev was 1 and A is 0": "Sequência 10 — coloque REGISTRADOR+NOT+AND: Y quando prev era 1 e A é 0",
  "Shift register — walk the bit": "Registrador de deslocamento — faça o bit caminhar",
  "Shift-reg lab — place two registers, wire D→r0→r1 with shared CLK": "Lab shift-reg — coloque dois registradores, ligue D→r0→r1 com CLK compartilhado",
  "Shift2 — place NOT+AND+MUX2: Y = S ? {A0,0} : {A1,A0}": "Deslocador 2 bits — coloque NOT+AND+MUX2: Y = S ? {A0,0} : {A1,A0}",
  "Sim frozen — multi-domain static review in Quest.": "Sim congelada — revisão estática multi-domínio na Missão.",
  "Simulation frozen (static / closed-tool)": "Simulação congelada (estático / ferramenta fechada)",
  "Single-cycle map pass — Next-PC next": "Mapa de ciclo único ok — Próx.-PC em seguida",
  "Spine cleared — sandbox open": "Eixo limpo — área livre aberta",
  "SR latch — place two NORs, cross-couple, wire S/R → Q": "Latch SR — coloque dois NORs, acoplamento cruzado, ligue S/R → Q",
  "SR spark — place two NORs cross-coupled (S/R in, Q/Qb out)": "Faísca SR — coloque dois NORs cruzados (S/R entrada, Q/Qb saída)",
  "Static design review": "Revisão de projeto estática",
  "Static OR hazard transfer pass": "Transferência de risco OR estático ok",
  "T-FF — XOR feedback into the register": "T-FF — feedback XOR no registrador",
  "Textbook full-adder assembled": "Somador completo clássico montado",
  "Timing lab — place NOT, wire A→Y, lock prediction, then Test (feel delay)": "Lab de timing — coloque NOT, ligue A→Y, trave a previsão, depois Teste (sinta o atraso)",
  "Toggle FF — place XOR+REGISTER so D=T⊕Q, wire CLK, lock prediction": "FF T — coloque XOR+REGISTRADOR com D=T⊕Q, ligue CLK, trave a previsão",
  "Traffic decode — place NOTs+ANDs: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1": "Decode de tráfego — coloque NOTs+ANDs: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1",
  "Transport delay is real": "Atraso de transporte é real",
  "Two half-adders + OR. Predict first, then assemble the textbook circuit.": "Dois meio-somadores + OR. Preveja primeiro, depois monte o circuito clássico.",
  "Two registers: D→r0→r1, shared CLK, probe Q0/Q1 — or one click below.": "Dois registradores: D→r0→r1, CLK compartilhado, sonda Q0/Q1 — ou um clique abaixo.",
  "Two-slot regfile assembled": "Banco de regs de dois slots montado",
  "UART shift chain assembled": "Cadeia de shift UART montada",
  "UART shift — place 3×REGISTER: SI→Q0→Q1→Q2 on shared CLK": "Deslocador UART — coloque 3×REGISTRADOR: SI→Q0→Q1→Q2 no CLK compartilhado",
  "Unknown starter seed": "Placa inicial desconhecida",
  "Voltage levels transfer pass": "Transferência de níveis de tensão ok",
  "Wire A, B, S into the mux and Y out — or one click below.": "Ligue A, B, S no mux e Y na saída — ou um clique abaixo.",
  "Wire A/B/S→MUX→Y": "Ligue A/B/S→MUX→Y",
  "Wire A·B→AND→Y": "Ligue A·B→AND→Y",
  "Wire A→NOT→Y": "Ligue A→NOT→Y",
  "Wire boss NAND": "Ligue NAND do chefe",
  "Wire half-adder (XOR+AND)": "Ligue meio-somador (XOR+AND)",
  "Wire NOT + open CMOS depth": "Ligue NOT + abra profundidade CMOS",
  "Wire NOT A→Y; Test measures delay before Y flips.": "Ligue NOT A→Y; o Teste mede o atraso antes de Y mudar.",
  "Wire shift chain (2×REG)": "Ligue cadeia de shift (2×REG)",
  "Wire T-FF (XOR+REG)": "Ligue T-FF (XOR+REG)",
  "Wire XNOR (XOR→NOT→Y)": "Ligue XNOR (XOR→NOT→Y)",
  "Wire: pin → pin": "Fio: pino → pino",
  "Write y = a and b": "Escreva y = a and b",
  "XNOR ready — wire equality": "XNOR pronto — ligue a igualdade",
  "XOR+AND ready — wire sum & carry": "XOR+AND prontos — ligue soma e carry/vai-um",
  "Y=NOT(A∧B): place/wire NAND, then static finale unlocks.": "Y=NOT(A∧B): coloque/ligue NAND; o final estático destrava.",
  "Mutex — edit CODE: SAFE iff exactly one of G/Y/R is hot": "Mutex — edite CODE: SAFE sse exatamente uma de G/Y/R está acesa",
  "Setup live — place REGISTER, wire D/CLK → Q, lock prediction": "Setup ao vivo — coloque REGISTRADOR, ligue D/CLK → Q, trave a previsão",
};

export function coachToastCopy(message: string | null | undefined, locale: LocaleId): string {
  if (!message) return "";
  let out = message;
  if (locale === "pt-BR") {
    out = PT[message] ?? message;
  }
  // Stranger factory vocabulary: living labs name the lamp fabric.
  const looksLive =
    /\b(LED|lamp|predict|wire|place|Test|clock|Sum|Carry|register|MUX|ALU|Core lab|Living)\b/i.test(
      out,
    ) || /lâmpada|previsão|ligue|coloque|Teste|borda|Soma|Carry|registrador/i.test(out);
  const closed =
    /offline|static|Blueprint|closed-tool|no live|sem simulação|Mesa de esqueleto|offline/i.test(out);
  if (looksLive && !closed) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(out)) out = `${out.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
    } else if (!/Living Device/i.test(out)) {
      out = `${out.replace(/[.\s]+$/, "")} · Living Device`;
    }
  } else if (closed) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(out))
        out = `${out.replace(/[.\s]+$/, "")} · Dispositivo Vivo apagado de propósito`;
    } else if (!/Living Device/i.test(out)) {
      out = `${out.replace(/[.\s]+$/, "")} · Living Device dark on purpose`;
    }
  }
  return out;
}

export function coachToastCoverage(): string[] {
  return Object.keys(PT);
}

