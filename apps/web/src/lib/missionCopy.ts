/** Locale overlays for mission teaching copy (full foundry spine). */
import type { LocaleId } from "./i18n";
import { teachingCopy } from "./presentationCopy";
import { scoreMachineStage } from "./playScoreMachine";

export type MissionCopy = {
  title: string;
  desire: string;
  goal: string;
  blurb: string;
  reward?: string;
};

function presentMissionCopy(copy: MissionCopy): MissionCopy {
  return {
    title: teachingCopy(copy.title),
    desire: teachingCopy(copy.desire),
    goal: teachingCopy(copy.goal),
    blurb: teachingCopy(copy.blurb),
    ...(copy.reward === undefined ? {} : { reward: teachingCopy(copy.reward) }),
  };
}

const PT: Record<string, MissionCopy> = {
  "sf.stall-tax": {
    title: "Lâmpada de imposto de stall",
    desire: "Cada hazard com bolha sobe o CPI — OR dos impostos no Dispositivo Vivo.",
    goal: "EXTRA = LU ∨ BR",
    blurb: "Imposto aditivo de hazard no Dispositivo Vivo.",
  },

  "sf.wb-mux": {
    title: "Mux de writeback",
    desire:
      "Depois de EX/MEM, um mux escolhe o que entra no banco — resultado da ALU ou dado da memória no Dispositivo Vivo.",
    goal: "WD = MEMTOREG ? MEM : ALU  (writeback single-cycle)",
    blurb: "Estágio WB como porta — MemToReg escolhe o dado de escrita no Dispositivo Vivo.",
  },

  "sf.or-cover": {
    title: "OR cobre três 1s",
    desire:
      "Três mintermos ON colapsam em um OR — sinta a cobertura simplificada no Dispositivo Vivo.",
    goal: "Y = A ∨ B  (cobre AB∈{01,10,11}; apagado só em 00)",
    blurb: "Payoff do K-map em portas — um OR no lugar de três mintermos no Dispositivo Vivo.",
  },

  "sf.two-ff": {
    title: "Sync de dois flops",
    desire:
      "Entrada assíncrona precisa de dois flops no mesmo clock antes de uso seguro — cadeia ASYNC→S1→SYNC no Dispositivo Vivo.",
    goal: "Sincronizador 2-flop: S1←ASYNC, SYNC←S1 no posedge CLK compartilhado",
    blurb: "Kit CDC — dois flops, um clock, amostra assíncrona mais segura no Dispositivo Vivo.",
  },

  "sf.tag-hit": {
    title: "Lâmpada de hit de tag",
    desire: "Linha de cache só serve se a tag casa e é válida — HIT no Dispositivo Vivo.",
    goal: "HIT = TAG_EQ ∧ VALID  (hit direct-mapped)",
    blurb: "Hit = match e presente — honestidade da hierarquia no Dispositivo Vivo.",
  },

  "sf.ready-valid": {
    title: "Fogo ready/valid",
    desire:
      "Dados só andam quando os dois lados concordam — VALID∧READY é o fogo no Dispositivo Vivo.",
    goal: "FIRE = VALID ∧ READY  (transferência handshake)",
    blurb: "Controle de fluxo sem FSM compartilhada — stalls estruturais no Dispositivo Vivo.",
  },

  "sf.blink": {
    title: "Primeira luz",
    desire: "Um botão deve fazer uma lâmpada fazer o oposto — olhe o Dispositivo Vivo.",
    goal: "Y = NOT A",
    blurb: "Ligue um inversor no LED. Sinta a causalidade no Dispositivo Vivo.",
  },
  "sf.and": {
    title: "Ambos devem concordar",
    desire:
      "A porta só abre quando as duas chaves giram — lâmpadas do Dispositivo Vivo impõem AND.",
    goal: "Y = A AND B",
    blurb: "Conjunção como regra que o Dispositivo Vivo sente.",
  },
  "sf.half-add": {
    title: "Some dois bits",
    desire: "O placar precisa de soma de 1 bit e vai-um — prove nos dois no Dispositivo Vivo.",
    goal: "Soma = A⊕B, Carry/vai-um = A∧B",
    blurb: "O átomo da ALU no Dispositivo Vivo.",
  },
  "sf.code-and": {
    title: "Código é estrutura",
    desire:
      "Pare de redesenhar a mesma regra — escreva a função uma vez; o Dispositivo Vivo ainda checa as lâmpadas.",
    goal: "Bloco C-CODE com y = a and b, totalmente ligado",
    blurb: "Portas seguem o texto; o Dispositivo Vivo é a honestidade.",
  },
  "sf.or-static": {
    title: "Esqueleto: qualquer caminho",
    desire:
      "Revisão de projeto — ferramentas offline. Aprove a política OR; o Dispositivo Vivo fica apagado de propósito.",
    goal: "Raciocínio estático: Y = A OR B",
    blurb: "Sem valores ao vivo. Prove que entendeu antes do estresse no Dispositivo Vivo.",
  },
  "sf.cmos-inv": {
    title: "Abra o inversor",
    desire:
      "O NOT é um chip selado — abra até a história do silício; Y no Dispositivo Vivo ainda é a lei.",
    goal: "Inspecione CMOS INV: 2 FETs, caminhos complementares",
    blurb: "Profundidade de dispositivo sob honestidade do Dispositivo Vivo.",
  },
  "sf.cmos-nand": {
    title: "Quatro transistores",
    desire:
      "NAND é o tijolo universal — nMOS em série e pMOS em paralelo; Y no Dispositivo Vivo só cai com ambas entradas 1.",
    goal: "Explique a rede NAND2; Y=0 só quando ambas entradas são 1",
    blurb: "CMOS universal sob o Dispositivo Vivo.",
  },
  "sf.voltage": {
    title: "Válido ou não",
    desire:
      "Sensores cospem tensões bagunçadas — quando um nível é 0/1 legal? O Dispositivo Vivo fica apagado nesta mesa fechada.",
    goal: "Classifique níveis e composição sem a placa ao vivo",
    blurb: "Digital é um contrato — depois o Dispositivo Vivo impõe ao vivo.",
  },
  "sf.fsm-door": {
    title: "Lembre da porta",
    desire:
      "A porta só abre depois do padrão secreto — história importa no estado do Dispositivo Vivo.",
    goal: "Explique por que lógica combinacional não lembra sequência",
    blurb: "Estado é o recurso que falta — o Dispositivo Vivo deve lembrar entre bordas.",
  },
  "sf.fsm-toggle": {
    title: "Toggle no clock",
    desire: "A cada enable de subida, o bit vira — estado é o Q anterior no Dispositivo Vivo.",
    goal: "Monte T flip-flop: na borda CLK, Q ← T XOR Q; segura entre bordas",
    blurb: "Menor FSM interessante nas bordas do Dispositivo Vivo.",
  },
  "sf.full-add": {
    title: "Somador completo",
    desire: "Três bits entram — soma e vai-um. A primeira fatia real da ALU no Dispositivo Vivo.",
    goal: "Somador completo: Soma = A⊕B⊕Cin, Cout maioria",
    blurb: "Aritmética viva nas lâmpadas do Dispositivo Vivo.",
  },
  "sf.cmp-eq": {
    title: "Bits iguais",
    desire: "EQ é 1 só quando A e B batem — confira Y no Dispositivo Vivo.",
    goal: "Y = 1 sse A == B (XNOR)",
    blurb: "Comparar aparece em todo branch — lâmpadas do Dispositivo Vivo.",
  },
  "sf.shift-reg": {
    title: "Ande o bit",
    desire: "A cada borda de subida o bit move D→Q0→Q1 — veja lâmpadas Q no Dispositivo Vivo.",
    goal: "Shift de 2 bits: Q0 captura D, Q1 captura Q0 na borda de subida",
    blurb: "Serial-in, base de SPI no Dispositivo Vivo.",
  },
  "sf.gate1-boss": {
    title: "Chefe Gate 1",
    desire:
      "NAND vivo primeiro (tabela-verdade no Dispositivo Vivo), depois final estático multi-hot offline na Mesa de esqueleto.",
    goal: "Vivo: Y=NOT(A∧B). Depois final estático.",
    blurb: "Vivo e depois estático no Chefe — MIT commit-then-verify no Dispositivo Vivo.",
  },
  "sf.mux21": {
    title: "Escolha a trilha",
    desire: "Duas pistas de dados, um seletor — leve o bit certo a Y no Dispositivo Vivo.",
    goal: "MUX 2:1: Y=A se S=0, Y=B se S=1",
    blurb: "O select é o coração do caminho de dados no Dispositivo Vivo.",
  },
  "sf.reg-hold": {
    title: "Segure um bit",
    desire:
      "Y deve lembrar D depois que CLK cai — combinacional sozinho esquece; Q no Dispositivo Vivo segura.",
    goal: "Registrador na subida: Q captura D na subida, segura o resto",
    blurb: "Memória é borda + hold no Dispositivo Vivo.",
  },
  "sf.timing-delay": {
    title: "Não é instantâneo",
    desire:
      "Um inversor de verdade demora — atraso de contaminação antes de Y mover no Dispositivo Vivo.",
    goal: "Monte Y = NOT A e passe a sonda de delay (Y ainda antigo no primeiro sample)",
    blurb: "Tempo faz parte da lei no Dispositivo Vivo.",
  },
  "sf.rv32i-sum": {
    title: "Rode: soma no Core",
    desire:
      "O computador de bolso precisa x5=1+2+3 — rode no core do Dispositivo Vivo, não no papel.",
    goal: "Rode Soma 1..3 no Lab central até x5=6 (fábrica RV32I ok)",
    blurb: "Lab central é execução real no Dispositivo Vivo.",
  },
  "sf.cpi-reflect": {
    title: "CPI depois da bolha",
    desire: "Você nomeou a pausa — agora ligue isso a ciclos por instrução.",
    goal: "Relacione pausas de load-use ao CPI e uma mitigação",
    blurb: "Desempenho honesto.",
  },
  "sf.rv-explain": {
    title: "Explique seu eixo RV",
    desire: "Você montou blocos — agora defenda o fluxo de dados em palavras.",
    goal: "Explique PC→IMEM→RF→ALU→DMEM→WB e quando o regfile escreve",
    blurb: "Explicação > screenshots.",
  },
  "sf.alu-w4": {
    title: "Fatia ALU de 4 bits",
    desire: "OP escolhe XOR vs OR num nibble — quatro bits, um controle.",
    goal: "Y de 4 bits = OP ? (A|B) : (A^B)",
    blurb: "Arco de largura: ALU 1-bit vira bus.",
  },
  "sf.add-w4": {
    title: "Soma ripple de 4 bits",
    desire: "Some dois nibbles — Sum e vai-um.",
    goal: "A[3:0]+B[3:0] → S[3:0], Cout",
    blurb: "Aritmética de largura — estenda o adder de 2 bits.",
  },
  "sf.reg-w4": {
    title: "Banco de regs de 4 slots",
    desire: "Dois bits de endereço escolhem qual de quatro células 1-bit ler/escrever.",
    goal: "RF 4×1-bit: SEL1,SEL0 escolhem slot; WE+CLK escreve; Q lê",
    blurb: "Banco de registradores em miniatura.",
  },
  "sf.alu-w8": {
    title: "ALU de 8 bits (CODE)",
    desire: "A mesma história de OP num byte — ainda um bit de controle.",
    goal: "Y de 8 bits = OP ? (A|B) : (A^B) via CODE/bus",
    blurb: "Cheque de transferência: largura é parâmetro.",
  },
  "sf.rv32i-build": {
    title: "Monte o caminho de dados RV (esqueleto)",
    desire:
      "Ligue o eixo PC→IMEM→RF→ALU→DMEM→WB no tecido do Dispositivo Vivo e depois Lab central Soma 1..3.",
    goal: "Esqueleto PC→IMEM→banco de regs→ALU→DMEM→WB + Lab central",
    blurb: "Datapath é máquina viva, não pôster.",
  },
  "sf.shift2": {
    title: "Shift esquerdo de 2 bits",
    desire: "S escolhe passar ou shift left (preenche zero).",
    goal: "Y = S ? {A0,0} : {A1,A0}",
    blurb: "Barrel minúsculo: mux em cada bit de saída.",
  },
  "sf.handshake": {
    title: "Ready encontra valid",
    desire: "Produtor e consumidor precisam de contrato — não só um fio.",
    goal: "Explique transferência ready/valid e contrapressão",
    blurb: "Estilo MIT de interfaces.",
  },
  "sf.gray2": {
    title: "Caminhada Gray",
    desire: "Conte 00→01→11→10→00 — um bit muda por borda.",
    goal: "Contador Gray de 2 bits na borda de subida",
    blurb: "Binário glitcha multi-bit; Gray é limpo.",
  },
  "sf.pla-sop": {
    title: "PLA cobre maioria",
    desire: "Três entradas — Y é 1 quando pelo menos duas são 1.",
    goal: "Maioria: Y = AB + AC + BC (PLA/SOP ou CODE)",
    blurb: "Pensamento ROM/PLA: enumere minterms.",
  },
  "sf.kmap2": {
    title: "K-map dos OR-de-ANDs",
    desire: "Quatro minterms querem menos portas — agrupe-os.",
    goal: "Explique um agrupamento K-map de 2 variáveis que dá Y = A + B",
    blurb: "MIT clássico de minimização.",
  },
  "sf.meta-sync": {
    title: "Por que dois flops?",
    desire: "Botão assíncrono num FF pode ficar metaestável — nomeie o conserto.",
    goal: "Explique metaestabilidade e a ideia do sincronizador de dois flops",
    blurb: "Domínios de clock honestos.",
  },
  "sf.fp-order": {
    title: "Por que float compara diferente",
    desire: "Ordem de magnitude inteira não é ordem IEEE — especialmente sinal e NaN.",
    goal: "Explique papéis de sinal/expoente/fração e ordem",
    blurb: "Honestidade de ponto flutuante.",
  },
  "sf.uart-shift": {
    title: "Shift de amostra UART",
    desire: "Cada amostra de baud empurra o próximo bit serial na cadeia.",
    goal: "Shift de 3 bits: Q0←SI, Q1←Q0, Q2←Q1 na borda de subida",
    blurb: "Transporte serial.",
  },
  "sf.regfile2": {
    title: "Banco de regs de dois slots",
    desire: "Escreva D no slot SEL; sempre leia o slot selecionado.",
    goal: "RF 2×1-bit: WE+SEL+CLK escreve; Q lê SEL",
    blurb: "Coração ID/WB de um core.",
  },
  "sf.mutex-light": {
    title: "Verifique one-hot de lâmpadas",
    desire: "Exatamente uma de G/Y/R pode estar acesa — marque SAFE.",
    goal: "SAFE=1 sse exatamente uma lâmpada acesa (one-hot / mutex)",
    blurb: "Monitor de segurança de FSM.",
  },
  "sf.datapath1": {
    title: "Mapa de ciclo único",
    desire: "Nomeie os estágios mesmo quando o clock é um longo ciclo.",
    goal: "Mapeie trabalhos IF/ID/EX/MEM/WB numa máquina ciclo único",
    blurb: "Antes do pipeline.",
  },
  "sf.branch-pc": {
    title: "Mux de Próx.-PC",
    desire: "Branch tomado manda PC ao alvo; senão queda contínua.",
    goal: "NEXT = TAKEN ? TGT : PC4  (raiz do risco de controle)",
    blurb: "O mux que todo core esconde.",
  },
  "sf.load-use-stall": {
    title: "Pause o load-use",
    desire: "Forward não salva load ainda em MEM — congele o pipe um ciclo no Dispositivo Vivo.",
    goal: "BUBBLE = LOAD ∧ USE  (interlock load-use)",
    blurb: "Quando forward não basta — a taxa de um ciclo no Dispositivo Vivo.",
  },
  "sf.forward-mux": {
    title: "Encaminhe o resultado",
    desire:
      "EX tem o valor novo antes do WB — encaminhe ou a próxima instrução lê estado velho no Dispositivo Vivo.",
    goal: "Y = FWD ? EX : RF  (mux de forward de risco de dados)",
    blurb:
      "Bypass antes do writeback — o conserto de data-hazard que você liga no Dispositivo Vivo.",
  },

  "sf.alu-or": {
    title: "ALU: XOR ou OR",
    desire:
      "Mesma lei OP em todo caminho — XOR vs OR sob select; Y no Dispositivo Vivo deve bater.",
    goal: "Y = (A XOR B) se OP=0, Y = (A OR B) se OP=1",
    blurb: "Honestidade de fatia ALU no Dispositivo Vivo.",
  },
  "sf.cache-hit": {
    title: "Hit ou miss?",
    desire: "A CPU pediu um endereço — a linha bateu?",
    goal: "Explique compare de tag, bit valid e o que um miss deve fazer",
    blurb: "Cache é memória com política.",
  },
  "sf.counter4": {
    title: "Construa o contador",
    desire: "Construa um contador que lembra sua contagem e pode ser reutilizado nas próximas etapas.",
    goal: "Conte de 0 a 15 e volte a 0, avançando uma vez por borda de subida do clock. Selecione o contador e use Make Chip (Criar chip da seleção) para torná-lo reutilizável.",
    blurb: "Cada bit alterna quando todos os bits inferiores eram 1 antes da borda de subida.",
    reward: "Uma máquina que lembra",
  },
  "sf.counter-display": {
    title: "Adicione um display",
    desire: "Dê um rosto ao contador: 0–9, depois A–F, e de volta a 0.",
    goal: "Conecte Q3–Q0 a D3–D0 do display Count. Veja 0–9, A–F e depois 0.",
    blurb: "Os mesmos quatro bits podem controlar lâmpadas, um número ou o endereço de uma animação.",
    reward: "Uma pontuação legível",
  },
  "sf.score-controls": {
    title: "Assuma o controle",
    desire: "Transforme o contador que você construiu em uma pontuação que pode pausar, retomar e zerar.",
    goal: "Adicione portas EN e RESET ao chip copiado do contador. EN pausa e retoma a pontuação. RESET zera na próxima borda de subida, mesmo em pausa.",
    blurb: "O clock marca o momento da mudança; EN escolhe se você avança, e RESET tem prioridade para zerar.",
    reward: "Sua Máquina de Pontuação funcionando",
  },
  "sf.add2": {
    title: "Soma ripple de 2 bits",
    desire: "Some dois números de 2 bits — Sum e vai-um.",
    goal: "A1A0 + B1B0 → S1S0, Cout (ripple)",
    blurb: "Eixo aritmética antes do CLA.",
  },
  "sf.mem-bit": {
    title: "Bit com habilitação de escrita",
    desire: "Guarde um bit quando WE=1; segure quando WE=0.",
    goal: "Load na borda de subida se WE=1: D=(WE∧D_in)∨(¬WE∧Q)",
    blurb: "Célula de regfile — a verdade do hold.",
  },
  "sf.path-synth": {
    title: "Revisão de síntese de caminho",
    desire: "Antes de sair do caminho — prove que liga os pontos.",
    goal: "Explique select da ALU, uma restrição de timing e um risco de pipeline",
    blurb: "Checagem de transferência do caminho.",
  },
  "sf.ring3": {
    title: "Anel de três",
    desire: "Um token aceso anda Q0→Q1→Q2→Q0 a cada borda.",
    goal: "Anel 3 bits: one-hot rotaciona na borda de subida (semente 100)",
    blurb: "Timing e sequência.",
  },
  "sf.cla-idea": {
    title: "Lookahead vs ripple",
    desire: "Carry ripple é simples — e lento. Nomeie a ideia mais rápida.",
    goal: "Explique generate/propagate e por que CLA encurta o caminho crítico",
    blurb: "Aritmética com pressa.",
  },
  "sf.jk-ff": {
    title: "Flip-flop JK",
    desire: "Uma célula que seta, reseta, segura ou alterna no clock.",
    goal: "Monte JK: D=(J∧¬Q)∨(¬K∧Q), captura na borda de subida",
    blurb: "O FF universal com borda.",
  },
  "sf.dec24": {
    title: "Decode 2-para-4",
    desire: "Endereço AB acende exatamente uma de quatro linhas.",
    goal: "Y0=¬A¬B, Y1=A¬B, Y2=¬A B, Y3=A B",
    blurb: "Chip select de memória começa num decoder.",
  },
  "sf.pri-enc": {
    title: "Encode de prioridade",
    desire: "Dois pedidos — A vence B. Reporte qual linha e se há pedido.",
    goal: "Y1=A, Y0=¬A∧B, V=A∨B (A tem prioridade)",
    blurb: "Interrupts em miniatura.",
  },
  "sf.sr-nor": {
    title: "Latch SR NOR",
    desire: "Set e reset de um bit com NORs cruzados — sem borda de clock.",
    goal: "SR NOR: S seta Q, R reseta Q, 00 segura (evite 11)",
    blurb: "A memória mais simples.",
  },
  "sf.cmp-gt": {
    title: "Maior que",
    desire: "GT é 1 só quando A é 1 e B é 0.",
    goal: "Y = A ∧ ¬B (1-bit A>B)",
    blurb: "Magnitude unsigned — primo da flag da ALU.",
  },
  "sf.setup-live": {
    title: "Janela de captura",
    desire: "Dados prontos antes da borda — depois Q segura mesmo se D mexer com CLK alto.",
    goal: "Captura na subida: Q segue D só na subida",
    blurb: "Setup/hold ao vivo.",
  },
  "sf.edge-rise": {
    title: "Borda de subida",
    desire: "Um pulso de um ciclo quando A sobe — não enquanto A fica alto.",
    goal: "Detector Mealy de subida: Y = A ∧ ¬Q onde Q é A atrasado uma borda de subida",
    blurb: "Borda ≠ nível.",
  },
  "sf.traffic": {
    title: "Fases do semáforo",
    desire: "Nunca dois verdes — decode one-hot do contador nas lâmpadas do Dispositivo Vivo.",
    goal: "De Q1Q0: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1 (lâmpadas one-hot)",
    blurb: "História mutex light no Dispositivo Vivo.",
  },
  "sf.seq-10": {
    title: "Pegue o 10",
    desire: "Destrave só depois dos bits 1 então 0 — história decide Y.",
    goal: "Detector Mealy: Y=1 quando A anterior era 1 e A atual é 0",
    blurb: "Menor reconhecedor de sequência.",
  },
  "sf.rom-lut": {
    title: "Lookup ROM",
    desire: "Uma tabelinha mapeia endereço AB em dado Y — memória de função pura.",
    goal: "CODE ROM: Y = A XOR B (lookup 01 e 10 são 1)",
    blurb: "Memória sem estado de escrita.",
  },
  "sf.counter2": {
    title: "Conte as bordas",
    desire: "Cada borda de subida avança uma contagem binária de 2 bits.",
    goal: "Up-counter 2 bits: 00→01→10→11→00 em bordas de subida sucessivas",
    blurb: "O heartbeat digital.",
  },
  "sf.alu-bit": {
    title: "Fatia de bit da ALU",
    desire: "Um bit da máquina: soma ou passa B, escolhido por OP.",
    goal: "Y = A XOR B se OP=0 (bit SOMA), Y = B se OP=1 (passa)",
    blurb: "Átomo do caminho de dados.",
  },
  "sf.setup-hold": {
    title: "Contrato setup & hold",
    desire:
      "Mesa de timing — período ≥ clk-q + lógica + setup; o Dispositivo Vivo fica apagado até sair da ferramenta fechada.",
    goal: "Explique setup/hold e um período legal sem a placa ao vivo",
    blurb: "Timing de ferramenta fechada, depois bordas no Dispositivo Vivo.",
  },
  "sf.pipe-hazard": {
    title: "Por que a bolha?",
    desire: "Pipe5 rodou load-use e o CPI subiu — nomeie a pausa no Dispositivo Vivo.",
    goal: "Explique o risco load-use e por que bolha/encaminhamento.",
    blurb: "Honestidade de pipeline: riscos custam tempo real no Dispositivo Vivo.",
  },
  "sf.rv-decode": {
    title: "Trilhas de opcode RV",
    desire: "Dois bits funct escolhem ops estilo ADD vs OR numa fatia toy.",
    goal: "Y = A XOR B se S=0, Y = A OR B se S=1",
    blurb: "Path RISC-V — decode vira mux.",
  },
  "sf.x86-micro": {
    title: "Mentalidade micro-op",
    desire: "x86 parece complexo — quebre CISC em ops simples.",
    goal: "Explique por que decode de comprimento variável precisa de mais estado que RV 32-bit fixo",
    blurb: "Contraste ISA honesto.",
  },
  "sf.tri-state": {
    title: "Blueprint: dirigido ou flutuante",
    desire:
      "Um barramento compartilhado precisa de disciplina de enable — nomeie Z vs briga no Dispositivo Vivo.",
    goal: "Lei: enable tri-state dirige 0/1; desligado flutua Z — dois drivers brigam como X no Dispositivo Vivo.",
    blurb: "Lei: tri-state e enable de barramento são contratos de composição no Dispositivo Vivo.",
    reward: "Disciplina tri-state cristaliza",
  },
  "sf.open-drain": {
    title: "Blueprint: wired-AND com pull-up",
    desire: "Open-drain multi-drop precisa de pull-up — nomeie idle e lows no Dispositivo Vivo.",
    goal: "Lei: open-drain afunda 0; idle precisa de pull-up em 1 — wired-AND no Dispositivo Vivo.",
    blurb: "Lei: open-drain + pull-up é composição de linha compartilhada no Dispositivo Vivo.",
    reward: "Pull-up open-drain cristaliza",
  },
  "sf.static-hazard": {
    title: "Blueprint: glitch static-1",
    desire:
      "Um 0 momentâneo enquanto a função deveria ficar 1 — nomeie o hazard static-1 no Dispositivo Vivo.",
    goal: "Lei: hazard static-1 é 0 momentâneo na troca de entrada enquanto F deveria ficar 1 — cubra consenso no Dispositivo Vivo.",
    blurb:
      "Lei: hazards static-1 e dinâmicos são reais no Dispositivo Vivo mesmo com tabela-verdade certa.",
    reward: "Hazard static-1 cristaliza",
  },
  "sf.noise-fanout": {
    title: "Blueprint: margens e fanout",
    desire:
      "Alto/baixo válido é contrato — nomeie margens de ruído e carga de fanout no Dispositivo Vivo.",
    goal: "Lei: margens de ruído (VOH−VIH, VIL−VOL) e fanout limitam composição legal no Dispositivo Vivo.",
    blurb: "Lei: margem de ruído e fanout decidem se módulos podem conectar no Dispositivo Vivo.",
    reward: "Margem de ruído + fanout cristalizam",
  },
  "sf.dynamic-hazard": {
    title: "Blueprint: hazard dinâmico",
    desire:
      "Um blip 0→1→0 enquanto F deveria ficar 0 — nomeie o hazard dinâmico no Dispositivo Vivo.",
    goal: "Lei: hazard dinâmico é pulso oposto momentâneo na troca multi-entrada enquanto F deveria ficar estável no Dispositivo Vivo.",
    blurb: "Lei: hazards dinâmicos vêm de corridas multi-caminho no Dispositivo Vivo.",
    reward: "Hazard dinâmico cristaliza",
  },
  "sf.mealy-moore": {
    title: "Blueprint: Mealy vs Moore",
    desire:
      "Saídas que dependem de entrada+estado vs só estado — nomeie Mealy vs Moore no Dispositivo Vivo.",
    goal: "Lei: Mealy Y=f(estado,entrada); Moore Y=f(estado) — tradeoffs de timing/glitch no Dispositivo Vivo.",
    blurb: "Lei: Mealy vs Moore é contrato de timing de saída em FSMs do Dispositivo Vivo.",
    reward: "Mealy/Moore cristaliza",
  },

  "sf.priority-encoder": {
    title: "Blueprint: priority encoder",
    desire: "Vários requests high — nomeie quem vence e o que valid significa no Dispositivo Vivo.",
    goal: "Lei: priority encoder reporta o maior índice ativo; valid é 0 só quando todos os inputs são 0 no Dispositivo Vivo.",
    blurb:
      "Lei: priority é profundidade de arbitragem, não um encoder binário simples no Dispositivo Vivo.",
    reward: "Priority encoder cristaliza",
  },
  "sf.mag-compare": {
    title: "Blueprint: compare de magnitude",
    desire: "A>B / A=B / A<B em cascata do MSB — nomeie compare de magnitude no Dispositivo Vivo.",
    goal: "Lei: compare de magnitude cascateia MSB-first; equality AND dos equals enquanto GT/LT congelam na primeira diferença no Dispositivo Vivo.",
    blurb:
      "Lei: cascata de comparador é profundidade aritmética sem subtrator completo no Dispositivo Vivo.",
    reward: "Compare de magnitude cristaliza",
  },
  "sf.johnson-ring": {
    title: "Blueprint: Johnson e ring",
    desire:
      "Walking ones vs códigos twisted-ring — nomeie contadores ring e Johnson no Dispositivo Vivo.",
    goal: "Lei: ring anda one-hot; Johnson twisted-ring anda ~2n estados com n flops — códigos ilegais ainda precisam de recovery no Dispositivo Vivo.",
    blurb:
      "Lei: ring/Johnson são códigos sequenciais com dever de estado ilegal no Dispositivo Vivo.",
    reward: "Johnson/ring cristaliza",
  },
  "sf.schmitt-pull": {
    title: "Blueprint: Schmitt e pulls",
    desire:
      "Bordas lentas e nets flutuantes — nomeie histerese e resistores de pull no Dispositivo Vivo.",
    goal: "Lei: histerese Schmitt limpa bordas lentas/ruídosas; pull-up/down define idle quando drivers vão a Z no Dispositivo Vivo.",
    blurb: "Lei: histerese + pulls são seguro de composição nos pinos do Dispositivo Vivo.",
    reward: "Schmitt/pull cristaliza",
  },
  "sf.async-fifo": {
    title: "Blueprint: ponteiros async FIFO",
    desire:
      "Cruzar domínios de clock sem corromper full/empty — nomeie ponteiros Gray no Dispositivo Vivo.",
    goal: "Lei: async FIFO cruza domínios com ponteiros Gray + sync multi-flop; full/empty ainda precisa de ponteiros sincronizados no Dispositivo Vivo.",
    blurb: "Lei: Gray + sync é profundidade CDC para buffers elásticos no Dispositivo Vivo.",
    reward: "Async FIFO cristaliza",
  },
  "sf.timing-diagram": {
    title: "Blueprint: diagrama de timing",
    desire:
      "Leia uma wave: setup antes da borda, hold depois — nomeie as janelas no Dispositivo Vivo.",
    goal: "Lei: setup é data estável antes da borda ativa; hold é data estável depois — ambos medidos em diagramas de timing do Dispositivo Vivo.",
    blurb: "Lei: diagramas de timing tornam janelas setup/hold legíveis no Dispositivo Vivo.",
    reward: "Diagrama de timing cristaliza",
  },
  "sf.endian-align": {
    title: "Blueprint: endian e align",
    desire:
      "Qual byte fica no endereço baixo, e quando um load é ilegal — nomeie endian/align no Dispositivo Vivo.",
    goal: "Lei: little-endian guarda o byte menos significativo no endereço mais baixo; alignment faults trap acessos unaligned que a ISA proíbe no Dispositivo Vivo.",
    blurb: "Lei: endianness e alignment são contratos de memory map no Dispositivo Vivo.",
    reward: "Endian/align cristaliza",
  },
  "sf.booth-float": {
    title: "Blueprint: Booth e float",
    desire:
      "Multiply mais rápido e números reais — nomeie recodificação Booth e campos IEEE-754 no Dispositivo Vivo.",
    goal: "Lei: Booth recoda runs de 0/1 no multiply; IEEE-754 empacota sign/exponent/mantissa com expoentes com bias no Dispositivo Vivo.",
    blurb:
      "Lei: Booth e IEEE-754 são profundidade de transferência aritmética no Dispositivo Vivo.",
    reward: "Booth/float cristaliza",
  },

  "sf.debounce-sync": {
    title: "Blueprint: debounce e sync",
    desire:
      "Botões com bounce e pinos async — nomeie debounce e two-flop sync no Dispositivo Vivo.",
    goal: "Lei: debounce filtra bounce mecânico no tempo; um sincronizador de dois flops ainda amostra inputs async antes do fanout no Dispositivo Vivo.",
    blurb:
      "Lei: bounce e metastability são modos de falha diferentes nos pinos do Dispositivo Vivo.",
    reward: "Debounce/sync cristaliza",
  },
  "sf.uart-pwm": {
    title: "Blueprint: UART e PWM",
    desire: "Bytes seriais e potência por duty — nomeie framing UART e PWM no Dispositivo Vivo.",
    goal: "Lei: UART emoldura start/data/stop num baud combinado; duty cycle de PWM define energia média nos pinos do Dispositivo Vivo.",
    blurb: "Lei: framing e duty cycle são contratos de I/O temporizado no Dispositivo Vivo.",
    reward: "UART/PWM cristaliza",
  },
  "sf.spi-i2c": {
    title: "Blueprint: SPI e I2C",
    desire:
      "Barramentos de placa além de UART — nomeie modos SPI e start/ACK I2C no Dispositivo Vivo.",
    goal: "Lei: SPI CPOL/CPHA escolhem bordas de sample e CS seleciona slaves; start I2C é SDA↓ com SCL high e ACK é o 9º bit no Dispositivo Vivo.",
    blurb: "Lei: SPI e I2C são contratos de composição multi-drop no Dispositivo Vivo.",
    reward: "SPI/I2C cristaliza",
  },
  "sf.lfsr-crc": {
    title: "Blueprint: LFSR e CRC",
    desire: "Bits pseudo-aleatórios e CRC serial — nomeie taps de LFSR no Dispositivo Vivo.",
    goal: "Lei: um LFSR faz XOR de taps numa cadeia de shift para PRBS; a mesma estrutura ainda dobra o remainder de um CRC serial no Dispositivo Vivo.",
    blurb: "Lei: feedback linear é compartilhado entre PRBS e CRC no Dispositivo Vivo.",
    reward: "LFSR/CRC cristaliza",
  },
  "sf.onehot-encode": {
    title: "Blueprint: encoding one-hot",
    desire:
      "Bits de estado vs simplicidade de next-state — nomeie one-hot vs binary no Dispositivo Vivo.",
    goal: "Lei: one-hot usa um flop por estado e next-state simples; binary empacota log2 estados mas decode mais denso — códigos ilegais ainda precisam de recovery no Dispositivo Vivo.",
    blurb: "Lei: encoding é trade de custo de FSM no Dispositivo Vivo, não almoço grátis.",
    reward: "One-hot cristaliza",
  },
  "sf.barrel-shifter": {
    title: "Blueprint: barrel shifter",
    desire:
      "Qualquer deslocamento num ciclo — nomeie barrel em profundidade log no Dispositivo Vivo.",
    goal: "Lei: barrel shifter é árvore de mux em profundidade log para shift/rotate; rotate reinsere bits que shift lógico descarta no Dispositivo Vivo.",
    blurb: "Lei: profundidade barrel é custo combinacional do datapath no Dispositivo Vivo.",
    reward: "Barrel shifter cristaliza",
  },
  "sf.mmio-trap": {
    title: "Blueprint: MMIO e traps",
    desire:
      "Devices no mapa de endereços — nomeie MMIO, IVT e traps de syscall no Dispositivo Vivo.",
    goal: "Lei: MMIO mapeia regs de controle no espaço load/store; IVT indexa handlers; syscall/trap ainda troca privilégio no Dispositivo Vivo.",
    blurb: "Lei: MMIO e traps são a borda visível ao SO do datapath no Dispositivo Vivo.",
    reward: "MMIO/trap cristaliza",
  },
  "sf.cache-write-tlb": {
    title: "Blueprint: write de cache e TLB",
    desire:
      "Stores e endereços virtuais — nomeie políticas de write e walks de TLB no Dispositivo Vivo.",
    goal: "Lei: write-through atualiza memória a cada store; write-back precisa de dirty bits; miss de TLB ainda faz walk de page tables antes do acesso aos dados no Dispositivo Vivo.",
    blurb:
      "Lei: política de write e tradução são custos de primeira ordem do memory system no Dispositivo Vivo.",
    reward: "Cache-write/TLB cristaliza",
  },
  "sf.microcode-stack": {
    title: "Blueprint: microcode e stack",
    desire:
      "Controle irregular e calls — nomeie sequenciamento microcode e bases de stack/ABI no Dispositivo Vivo.",
    goal: "Lei: microcode sequencia ops multi-cycle a partir de um microstore; stack frames ainda salvam return address e regs callee-saved por ABI no Dispositivo Vivo.",
    blurb:
      "Lei: microcode e calling convention são profundidade do plano de controle no Dispositivo Vivo.",
    reward: "Microcode/stack cristaliza",
  },

  "sf.vga-ps2": {
    title: "Blueprint: VGA e PS/2",
    desire: "Timing de display e teclados — nomeie sync VGA e frames PS/2 no Dispositivo Vivo.",
    goal: "Lei: VGA precisa de hsync/vsync no blanking porch; PS/2 open-drain clock/data emoldura scan codes e o host pode inibir segurando clock low no Dispositivo Vivo.",
    blurb:
      "Lei: frames de I/O temporizado são contratos sequenciais nos pinos do Dispositivo Vivo.",
    reward: "VGA/PS2 cristaliza",
  },
  "sf.reset-cdc": {
    title: "Blueprint: reset e CDC",
    desire: "Bring-up seguro entre clocks — nomeie reset sync e CDC no Dispositivo Vivo.",
    goal: "Lei: assert async / deassert sync precisa de sincronizador de reset; CDC ainda usa handshake, Gray ou FIFO dual-clock — nunca crossing multi-bit cru no Dispositivo Vivo.",
    blurb:
      "Lei: reset e clock-domain crossing são contratos de confiabilidade no Dispositivo Vivo.",
    reward: "Reset/CDC cristaliza",
  },
  "sf.sync-fifo-arb": {
    title: "Blueprint: sync FIFO e arbiter",
    desire:
      "Buffers elásticos e recursos compartilhados — nomeie sync FIFO e arbitragem no Dispositivo Vivo.",
    goal: "Lei: FIFO same-clock é wrap de ponteiros + full/empty; um arbiter concede um master com priority ou fairness — grants ainda respeitam ready/valid no Dispositivo Vivo.",
    blurb: "Lei: buffering e arbitragem são controle de interconnect no Dispositivo Vivo.",
    reward: "Sync-FIFO/arbiter cristaliza",
  },
  "sf.ecc-hamming": {
    title: "Blueprint: ECC Hamming",
    desire: "Soft errors em memória — nomeie SECDED Hamming no Dispositivo Vivo.",
    goal: "Lei: bits de paridade Hamming localizam erro de um bit; SECDED adiciona paridade overall para detectar erros duplos no Dispositivo Vivo.",
    blurb:
      "Lei: ECC é profundidade de confiabilidade de memória no Dispositivo Vivo, não decoração opcional.",
    reward: "ECC Hamming cristaliza",
  },
  "sf.hazard-forward": {
    title: "Blueprint: hazard e forward",
    desire:
      "Correção de pipeline sob dependência — nomeie detect, stall e forward no Dispositivo Vivo.",
    goal: "Lei: hazard detect compara nomes de registradores entre estágios; muxes de forwarding alimentam resultados EXE cedo; load-use ainda faz stall quando o dado não está pronto no Dispositivo Vivo.",
    blurb: "Lei: detect + forward + stall é a tríade de correção de pipeline no Dispositivo Vivo.",
    reward: "Hazard/forward cristaliza",
  },
  "sf.dma-bus": {
    title: "Blueprint: DMA e bus",
    desire:
      "Moves em bloco sem a CPU por word — nomeie DMA e papéis simples de bus no Dispositivo Vivo.",
    goal: "Lei: engines DMA masteram o bus para transfers em bloco enquanto a CPU continua; protocolos de bus ainda definem fases request/grant/address/data no Dispositivo Vivo.",
    blurb:
      "Lei: DMA é profundidade de throughput de sistema no Dispositivo Vivo, não um memcpy mágico.",
    reward: "DMA/bus cristaliza",
  },
  "sf.pll-adc": {
    title: "Blueprint: PLL e ADC",
    desire:
      "Clocks a partir de crystals e números a partir de volts — nomeie lock de PLL e sampling de ADC no Dispositivo Vivo.",
    goal: "Lei: um PLL trava fase/frequência com PFD+filter+VCO; um ADC amostra com resolução/taxa finitas e ainda precisa de filtro anti-alias no Dispositivo Vivo.",
    blurb: "Lei: geração de clock e conversão ficam sob a abstração digital no Dispositivo Vivo.",
    reward: "PLL/ADC cristaliza",
  },
  "sf.factory-crossroads": {
    title: "Encruzilhada da Fábrica",
    desire:
      "A fábrica precisa entregar largura, não uma amostra sortuda — estampe largo ou reúsa em profundidade; ambas as leis valem no Dispositivo Vivo.",
    goal: "Lei: entregue >=4 itens dentro da janela de 400 ps na sonda de throughput (estampa larga ou reúso profundo passam) no Dispositivo Vivo.",
    blurb:
      "Lei: duas arquiteturas cumprem este job — larga compra peças e caminhos curtos; profunda economiza peças e paga caminho crítico no Dispositivo Vivo.",
    reward: "Encruzilhada cristaliza",
  },

  "sf.scoreboard-csr": {
    title: "Blueprint: scoreboard e CSR",
    desire:
      "Ops in-flight e estado de máquina — nomeie tracking de scoreboard e CSRs no Dispositivo Vivo.",
    goal: "Lei: um scoreboard rastreia ops in-flight e faz stall de issue em hazards; CSRs guardam estado privilegiado que a ISA ainda expõe no Dispositivo Vivo.",
    blurb: "Lei: scoreboards e CSRs são profundidade de estado de controle no Dispositivo Vivo.",
    reward: "Scoreboard/CSR cristaliza",
  },

  "sf.jtag-scan": {
    title: "Blueprint: JTAG e scan",
    desire: "Acesso de teste da placa — nomeie portas JTAG e scan chains no Dispositivo Vivo.",
    goal: "Lei: JTAG TAP usa TCK/TMS/TDI/TDO; scan chains deslocam estado para ATPG — modo teste ainda não pode quebrar lâmpadas da missão no Dispositivo Vivo.",
    blurb:
      "Lei: DFT é profundidade de observabilidade/controlabilidade no Dispositivo Vivo, não decoração opcional.",
    reward: "JTAG/scan cristaliza",
  },
  "sf.clock-power-gate": {
    title: "Blueprint: clock e power gate",
    desire: "Pare toggles inúteis — nomeie clock gating e power gating no Dispositivo Vivo.",
    goal: "Lei: clock gates matam toggles espúrios em domínios idle; power gates cortam leakage com tradeoffs de retention/isolation — ambos ainda precisam de controle sem glitch no Dispositivo Vivo.",
    blurb: "Lei: gating é profundidade de energia sob a abstração digital no Dispositivo Vivo.",
    reward: "Clock/power gate cristaliza",
  },
  "sf.atomics-lrsc": {
    title: "Blueprint: atomics e LR/SC",
    desire: "Corridas de shared-memory — nomeie RMWs atômicos e LR/SC no Dispositivo Vivo.",
    goal: "Lei: ops RMW atômicas parecem indivisíveis aos observadores; LR/SC reserva uma linha e falha store-conditional em writes intervenientes — progresso ainda precisa de caminho justo no Dispositivo Vivo.",
    blurb: "Lei: atomics são profundidade de correção concorrente na memória do Dispositivo Vivo.",
    reward: "Atomics/LRSC cristaliza",
  },
  "sf.mesi-coherence": {
    title: "Blueprint: coerência MESI",
    desire: "Verdade multi-cache — nomeie estados MESI e upgrades de bus no Dispositivo Vivo.",
    goal: "Lei: MESI rastreia Modified/Exclusive/Shared/Invalid; stores fazem upgrade via txs de bus para só existir uma cópia Modified — hits stale silenciosos são proibidos no Dispositivo Vivo.",
    blurb: "Lei: coerência é verdade de memória multi-cache no Dispositivo Vivo.",
    reward: "Coerência MESI cristaliza",
  },
  "sf.noc-router": {
    title: "Blueprint: roteador NoC",
    desire: "Redes on-chip — nomeie rota, VC e fluxo de crédito no Dispositivo Vivo.",
    goal: "Lei: um roteador combina rota+VC+switch+crédito; backpressure não pode dropar flits — liberdade de deadlock ainda precisa de turn rules ou escape paths no Dispositivo Vivo.",
    blurb: "Lei: NoCs são interconnect escalado com flow control no Dispositivo Vivo.",
    reward: "Roteador NoC cristaliza",
  },
  "sf.timer-irq": {
    title: "Blueprint: timer e IRQ",
    desire: "Tempo e atenção — nomeie timers e controladores de interrupt no Dispositivo Vivo.",
    goal: "Lei: timers comparam contagens mtime/mtimecmp para subir IRQs; um controlador estilo PLIC/CLINT prioriza e faz claim de interrupts — handlers ainda limpam causes no Dispositivo Vivo.",
    blurb: "Lei: timers e IRQs são profundidade de atenção de sistema no Dispositivo Vivo.",
    reward: "Timer/IRQ cristaliza",
  },
  "sf.page-table-walk": {
    title: "Blueprint: walk de page table",
    desire: "VA para PA — nomeie walks multi-nível e permissões de folha no Dispositivo Vivo.",
    goal: "Lei: um PTW de hardware anda tabelas multi-nível no miss de TLB; permissões da PTE folha ainda fazem gate de R/W/X — faults sobem para software no Dispositivo Vivo.",
    blurb: "Lei: walks de página são profundidade de memória virtual no Dispositivo Vivo.",
    reward: "Walk de page table cristaliza",
  },
  "sf.muldiv-unit": {
    title: "Blueprint: unidade mul/div",
    desire:
      "Latência de multiply/divide inteiro — nomeie unidades iterativas vs array no Dispositivo Vivo.",
    goal: "Lei: mul pode ser array/Booth/pipelined; div costuma ser iterativo restoring/non-restoring — ambos ainda reportam caminhos busy/exception no Dispositivo Vivo.",
    blurb: "Lei: unidades mul/div são profundidade de ALU de longa latência no Dispositivo Vivo.",
    reward: "Unidade mul/div cristaliza",
  },

  "sf.i2s-audio": {
    title: "Blueprint: áudio I2S",
    desire: "Streams de áudio digital — nomeie clocks e framing I2S no Dispositivo Vivo.",
    goal: "Lei: I2S usa SCK/WS/SD com framing de word-select; slots de sample ainda alinham nas bordas de WS — underruns fazem o DAC passar fome no Dispositivo Vivo.",
    blurb: "Lei: I2S é composição de áudio serial temporizado no Dispositivo Vivo.",
    reward: "Áudio I2S cristaliza",
  },
  "sf.axi-lite": {
    title: "Blueprint: tecido AXI-lite",
    desire:
      "Tecido memory-mapped de SoC — nomeie canais e handshakes AXI-lite no Dispositivo Vivo.",
    goal: "Lei: AXI-lite separa AW/W/B e AR/R com VALID/READY; transações outstanding ainda precisam de regras de ordenação/resposta no Dispositivo Vivo.",
    blurb: "Lei: tecidos de bus on-chip são handshakes multi-canal no Dispositivo Vivo.",
    reward: "AXI-lite cristaliza",
  },
  "sf.qspi-flash": {
    title: "Blueprint: flash QSPI",
    desire: "Memória de boot e XIP — nomeie modos QSPI e fases de comando no Dispositivo Vivo.",
    goal: "Lei: QSPI alarga pinos de dados SPI para fases command/addr/data; XIP ainda mapeia flash no caminho de fetch no Dispositivo Vivo.",
    blurb: "Lei: flash QSPI é profundidade de interconnect de storage+boot no Dispositivo Vivo.",
    reward: "Flash QSPI cristaliza",
  },
  "sf.can-ctrl": {
    title: "Blueprint: controlador CAN",
    desire: "Barramento de campo robusto — nomeie arbitragem CAN e ACK no Dispositivo Vivo.",
    goal: "Lei: CAN arbitra IDs bit a bit num bus dominant/recessive; receivers fazem ACK e error frames ainda protegem integridade no Dispositivo Vivo.",
    blurb: "Lei: CAN é interconnect multi-drop real-time no Dispositivo Vivo.",
    reward: "Controlador CAN cristaliza",
  },
  "sf.delay-slot": {
    title: "Blueprint: branch delay slot",
    desire:
      "Exposição clássica de branch em pipeline — nomeie delay slots vs squash moderno no Dispositivo Vivo.",
    goal: "Lei: um branch delay slot executa a instrução fall-through arquiteturalmente; designs modernos preferem predict+squash — ambos ainda expõem custo de control-hazard no Dispositivo Vivo.",
    blurb: "Lei: delay slots são profundidade histórica de control-hazard no Dispositivo Vivo.",
    reward: "Delay slot cristaliza",
  },
  "sf.split-cache": {
    title: "Blueprint: cache I/D split",
    desire: "Harvard em L1 — nomeie caches I/D split e coerência com stores no Dispositivo Vivo.",
    goal: "Lei: L1 I/D split permite fetch/load em paralelo; coerência store-to-instruction ainda precisa de disciplina de fence/invalidate no Dispositivo Vivo.",
    blurb:
      "Lei: caches split são profundidade de bandwidth com dever de coerência no Dispositivo Vivo.",
    reward: "Cache I/D split cristaliza",
  },
  "sf.watchdog-por": {
    title: "Blueprint: watchdog e POR",
    desire: "Bring-up e firmware runaway — nomeie POR e watchdog no Dispositivo Vivo.",
    goal: "Lei: POR segura reset até os rails serem válidos; um watchdog reseta se não for kickado — ambos ainda precisam de filtro de glitch no Dispositivo Vivo.",
    blurb:
      "Lei: POR/watchdog são bordas de confiabilidade sob a abstração digital no Dispositivo Vivo.",
    reward: "Watchdog/POR cristaliza",
  },
  "sf.mipi-csi": {
    title: "Blueprint: MIPI CSI",
    desire: "Pacotes de câmera — nomeie lanes CSI e framing de pacotes no Dispositivo Vivo.",
    goal: "Lei: MIPI CSI envia pacotes em lanes high-speed com modos LP/HS; short packets de frame/line ainda limitam o timing da imagem no Dispositivo Vivo.",
    blurb: "Lei: CSI é interconnect de sensor high-speed no Dispositivo Vivo.",
    reward: "MIPI CSI cristaliza",
  },

  "sf.usb-device": {
    title: "Blueprint: dispositivo USB",
    desire:
      "Serial plug-and-play — nomeie pacotes USB, endpoints e enumeration no Dispositivo Vivo.",
    goal: "Lei: USB move tokens/data/handshakes em endpoints após enumeration do host; NAK/STALL ainda fazem backpressure no host no Dispositivo Vivo.",
    blurb: "Lei: USB é interconnect agendado pelo host com estado de endpoint no Dispositivo Vivo.",
    reward: "Dispositivo USB cristaliza",
  },
  "sf.pcie-link": {
    title: "Blueprint: link PCIe",
    desire: "Tecido high-speed de host — nomeie camadas PCIe e LTSSM no Dispositivo Vivo.",
    goal: "Lei: PCIe empilha camadas transaction/data-link/physical; LTSSM treina o link antes dos TLPs fluírem — credit/flow control ainda evita overrun no Dispositivo Vivo.",
    blurb: "Lei: PCIe é interconnect high-speed em camadas no Dispositivo Vivo.",
    reward: "Link PCIe cristaliza",
  },
  "sf.secure-boot": {
    title: "Blueprint: secure boot",
    desire:
      "Bring-up confiável — nomeie raiz de confiança em ROM e checks de assinatura no Dispositivo Vivo.",
    goal: "Lei: secure boot verifica imagens assinadas a partir de uma raiz ROM imutável antes do handoff; falha deve permanecer em reset/recovery seguro no Dispositivo Vivo.",
    blurb: "Lei: secure boot é profundidade de cadeia de confiança no reset do Dispositivo Vivo.",
    reward: "Secure boot cristaliza",
  },
  "sf.crypto-aes": {
    title: "Blueprint: crypto AES",
    desire:
      "Confidencialidade em bloco — nomeie rounds AES e modos em nível de bloco no Dispositivo Vivo.",
    goal: "Lei: AES aplica rounds SubBytes/ShiftRows/MixColumns/AddRoundKey; modos (ECB/CTR/GCM) ainda decidem como blocos se encadeiam no Dispositivo Vivo.",
    blurb:
      "Lei: engines AES são profundidade de crypto no datapath do Dispositivo Vivo — não segredo mágico.",
    reward: "Crypto AES cristaliza",
  },
  "sf.iommu-map": {
    title: "Blueprint: mapa IOMMU",
    desire: "Isolamento de DMA de device — nomeie tradução IOMMU e faulting no Dispositivo Vivo.",
    goal: "Lei: um IOMMU traduz endereços de DMA de device por page tables; faults ainda colocam masters ruins em quarentena para a memória da CPU ficar protegida no Dispositivo Vivo.",
    blurb: "Lei: IOMMU é profundidade de memória virtual de DMA no Dispositivo Vivo.",
    reward: "Mapa IOMMU cristaliza",
  },
  "sf.fpu-pipe": {
    title: "Blueprint: pipe FPU",
    desire:
      "Latência de datapath flutuante — nomeie estágios de pipe FPU e hazards no Dispositivo Vivo.",
    goal: "Lei: pipes de add/mul FP são multi-cycle com rounding; hazards ainda precisam de scoreboard/forward/stall como ops longas inteiras no Dispositivo Vivo.",
    blurb: "Lei: pipes FPU são profundidade numérica de longa latência no Dispositivo Vivo.",
    reward: "Pipe FPU cristaliza",
  },
  "sf.sd-emmc": {
    title: "Blueprint: SD/eMMC",
    desire: "Cartões de storage removível/embutido — nomeie CMD/DAT e init no Dispositivo Vivo.",
    goal: "Lei: SD/eMMC usam linhas CMD+DAT com init do card e transfers em bloco; CRC ainda protege payloads no Dispositivo Vivo.",
    blurb: "Lei: SD/eMMC é interconnect de storage em bloco no Dispositivo Vivo.",
    reward: "SD/eMMC cristaliza",
  },
  "sf.hdmi-link": {
    title: "Blueprint: link HDMI",
    desire: "Egress de display — nomeie lanes TMDS e timing de vídeo no Dispositivo Vivo.",
    goal: "Lei: links classe HDMI/DVI serializam RGB/controle em lanes TMDS travadas ao pixel clock; blanking ainda carrega control/data islands no Dispositivo Vivo.",
    blurb: "Lei: links de display são interconnect temporizado high-speed no Dispositivo Vivo.",
    reward: "Link HDMI cristaliza",
  },

  "sf.virtio-queue": {
    title: "Blueprint: fila virtio",
    desire: "I/O paravirtual — nomeie virtqueues, descriptors e notify no Dispositivo Vivo.",
    goal: "Lei: virtio usa anéis de descriptor compartilhados; o guest dá kick no host via notify e o host escreve used rings — ordenação ainda precisa de barreiras no Dispositivo Vivo.",
    blurb: "Lei: virtio é profundidade de I/O de device baseada em anéis no Dispositivo Vivo.",
    reward: "Fila virtio cristaliza",
  },
  "sf.sha-trng": {
    title: "Blueprint: SHA e TRNG",
    desire:
      "Integridade e entropia — nomeie compressão de hash e health de TRNG no Dispositivo Vivo.",
    goal: "Lei: hashes classe SHA comprimem blocos iterativamente num digest; um TRNG ainda precisa de testes de health de entropia antes de confiar em chaves no Dispositivo Vivo.",
    blurb: "Lei: engines hash/TRNG são profundidade de trust no datapath do Dispositivo Vivo.",
    reward: "SHA/TRNG cristaliza",
  },
  "sf.gpio-pinmux": {
    title: "Blueprint: GPIO e pinmux",
    desire: "Funções de pad — nomeie bancos GPIO e modos alternate de pinmux no Dispositivo Vivo.",
    goal: "Lei: pinmux seleciona GPIO vs periféricos alternate por pad; direção/pull/drive ainda precisam combinar com o net da placa no Dispositivo Vivo.",
    blurb: "Lei: pinmux é composição de pad sob a abstração digital no Dispositivo Vivo.",
    reward: "GPIO/pinmux cristaliza",
  },
  "sf.sg-dma": {
    title: "Blueprint: DMA scatter-gather",
    desire: "Buffers não contíguos — nomeie cadeias de descriptor DMA no Dispositivo Vivo.",
    goal: "Lei: SG-DMA anda listas de descriptor para buffers não contíguos; completion/IRQ ainda aposenta a cadeia sem cópias da CPU por word no Dispositivo Vivo.",
    blurb: "Lei: scatter-gather é profundidade de DMA por descriptor no Dispositivo Vivo.",
    reward: "SG-DMA cristaliza",
  },
  "sf.cxl-link": {
    title: "Blueprint: link CXL",
    desire: "Attach cache-coherent — nomeie papéis CXL.io/.cache/.mem no Dispositivo Vivo.",
    goal: "Lei: CXL constrói sobre links classe PCIe com protocolos .io/.cache/.mem; coerência ainda mantém caches de host e device verdadeiras no Dispositivo Vivo.",
    blurb: "Lei: CXL é profundidade de attach de memória coerente no Dispositivo Vivo.",
    reward: "Link CXL cristaliza",
  },
  "sf.hbm-stack": {
    title: "Blueprint: stack HBM",
    desire: "Bandwidth 3D — nomeie canais HBM, pseudo-channels e timing no Dispositivo Vivo.",
    goal: "Lei: HBM empilha dies DRAM sobre um base die largo com muitos canais; timing/refresh ainda limitam correção sob bandwidth no Dispositivo Vivo.",
    blurb: "Lei: HBM é profundidade de memória empilhada de alta bandwidth no Dispositivo Vivo.",
    reward: "Stack HBM cristaliza",
  },
  "sf.ucie-die": {
    title: "Blueprint: UCIe die-to-die",
    desire: "Links de chiplet — nomeie camadas die-to-die e retimers no Dispositivo Vivo.",
    goal: "Lei: links D2D classe UCIe carregam flits com treino sideband; packaging/alcance ainda forçam retimers ou advanced packaging no Dispositivo Vivo.",
    blurb: "Lei: I/O die-to-die é interconnect em escala de package no Dispositivo Vivo.",
    reward: "UCIe D2D cristaliza",
  },
  "sf.i3c-bus": {
    title: "Blueprint: barramento I3C",
    desire:
      "Barramento de sensor de nova geração — nomeie endereço dinâmico I3C e modos HDR no Dispositivo Vivo.",
    goal: "Lei: I3C melhora I2C com addressing dinâmico e taxas maiores; interrupts in-band ainda compartilham o bus de dois fios no Dispositivo Vivo.",
    blurb: "Lei: I3C é interconnect de sensor multi-drop evoluído no Dispositivo Vivo.",
    reward: "Barramento I3C cristaliza",
  },

  "sf.ethernet-mac": {
    title: "Blueprint: MAC Ethernet",
    desire: "Fio de pacotes — nomeie framing MAC, FCS e handoff ao PHY no Dispositivo Vivo.",
    goal: "Lei: um MAC Ethernet emoldura pacotes com preamble/SFD/FCS e entrega octetos a um PHY; CRC ainda guarda integridade no Dispositivo Vivo.",
    blurb: "Lei: MAC Ethernet é profundidade de interconnect de pacotes no Dispositivo Vivo.",
    reward: "MAC Ethernet cristaliza",
  },
  "sf.dram-ctrl": {
    title: "Blueprint: controlador DRAM",
    desire: "Protocolo DRAM off-chip — nomeie activate/precharge/refresh no Dispositivo Vivo.",
    goal: "Lei: um controlador DRAM emite ACT/RD/WR/PRE com timing tRCD/tRP/tRAS e refresh; banks ainda escondem latência no Dispositivo Vivo.",
    blurb: "Lei: controle DRAM é profundidade de memória off-chip temporizada no Dispositivo Vivo.",
    reward: "Controlador DRAM cristaliza",
  },
  "sf.serdes-cdr": {
    title: "Blueprint: SerDes CDR",
    desire:
      "Lanes multi-gigabit — nomeie serialize/deserialize e clock recovery no Dispositivo Vivo.",
    goal: "Lei: SerDes converte words paralelas em lanes seriais; CDR recupera clock das bordas dos dados — lock ainda precede payload válido no Dispositivo Vivo.",
    blurb: "Lei: SerDes/CDR é profundidade de interconnect na camada física no Dispositivo Vivo.",
    reward: "SerDes/CDR cristaliza",
  },
  "sf.tpm-puf": {
    title: "Blueprint: TPM e PUF",
    desire:
      "Segredos raiz em hardware — nomeie PCRs de TPM e unicidade de PUF no Dispositivo Vivo.",
    goal: "Lei: um TPM estende measured boot em PCRs; um PUF deriva segredos únicos do device a partir de variação de fabricação — ambos ainda precisam de disciplina de enrollment/attestation no Dispositivo Vivo.",
    blurb: "Lei: TPM/PUF são âncoras de confiança em hardware no Dispositivo Vivo.",
    reward: "TPM/PUF cristaliza",
  },
  "sf.nvme-queue": {
    title: "Blueprint: filas NVMe",
    desire: "Protocolo host de SSD flash — nomeie doorbells SQ/CQ no Dispositivo Vivo.",
    goal: "Lei: NVMe usa filas pareadas de submission/completion com doorbells; interrupts/MSI ainda aposentam comandos sem polling da CPU por word no Dispositivo Vivo.",
    blurb:
      "Lei: NVMe é profundidade de protocolo de storage em pares de filas no Dispositivo Vivo.",
    reward: "Filas NVMe cristalizam",
  },
  "sf.linker-elf": {
    title: "Blueprint: linker e ELF",
    desire: "De objetos à imagem — nomeie seções, relocations e entry no Dispositivo Vivo.",
    goal: "Lei: um linker resolve symbols/relocations no layout VMA/LMA; ELF ainda registra entry e seções em que o loader confia no Dispositivo Vivo.",
    blurb: "Lei: link/ELF é profundidade de composição da imagem de programa no Dispositivo Vivo.",
    reward: "Linker/ELF cristaliza",
  },
  "sf.hypervisor-vm": {
    title: "Blueprint: VM hypervisor",
    desire:
      "Máquinas sobre máquinas — nomeie traps para o host e translate em dois estágios no Dispositivo Vivo.",
    goal: "Lei: um hypervisor intercepta ops sensíveis e roda guests sob translate stage-2; VM exits ainda devolvem controle ao host no Dispositivo Vivo.",
    blurb: "Lei: virtualização é profundidade aninhada de controle/memória no Dispositivo Vivo.",
    reward: "VM hypervisor cristaliza",
  },
  "sf.frac-pll": {
    title: "Blueprint: PLL fracionário",
    desire: "Clocks não inteiros — nomeie síntese frac-N e jitter no Dispositivo Vivo.",
    goal: "Lei: um PLL fracionário modula a razão do divider para passos finos de frequência; quantização ainda troca jitter por resolução no Dispositivo Vivo.",
    blurb:
      "Lei: PLL frac-N é profundidade de clock de precisão sob a abstração digital no Dispositivo Vivo.",
    reward: "PLL fracionário cristaliza",
  },

  "sf.formal-bmc": {
    title: "Blueprint: BMC formal",
    desire: "Prova, não só testes — nomeie bounded model checking nas leis do Dispositivo Vivo.",
    goal: "Lei: BMC desenrola um sistema de transição por k passos e checa propriedades com SAT; um counterexample ainda vira waveform de debug no Dispositivo Vivo.",
    blurb: "Lei: BMC formal é profundidade de verificação exaustiva limitada no Dispositivo Vivo.",
    reward: "BMC formal cristaliza",
  },
  "sf.openroad-flow": {
    title: "Blueprint: fluxo OpenROAD",
    desire:
      "RTL a fluxo aberto classe GDS — nomeie estágios synth/place/route na intenção do Dispositivo Vivo.",
    goal: "Lei: fluxos classe OpenROAD rodam synth→floorplan→place→CTS→route com feedback de timing/DRC; leis do Dispositivo Vivo ainda decidem a verdade funcional antes das métricas de tapeout.",
    blurb:
      "Lei: fluxo ASIC aberto é profundidade de realização física após prova no Dispositivo Vivo.",
    reward: "Fluxo OpenROAD cristaliza",
  },
  "sf.dvfs-island": {
    title: "Blueprint: ilha DVFS",
    desire:
      "Energia vs velocidade — nomeie ilhas de tensão/frequência e level shifters no Dispositivo Vivo.",
    goal: "Lei: DVFS escala V/f por ilha; level shifters e isolation ainda protegem cruzamento de domínios no Dispositivo Vivo.",
    blurb: "Lei: DVFS é profundidade de gestão de energia sob composição CMOS no Dispositivo Vivo.",
    reward: "Ilha DVFS cristaliza",
  },
  "sf.sar-dac": {
    title: "Blueprint: SAR ADC e DAC",
    desire: "Números analógicos — nomeie binary search SAR e reconstrução DAC no Dispositivo Vivo.",
    goal: "Lei: um SAR ADC faz binary search de uma referência DAC contra a entrada; sampling ainda precisa de aperture de hold estável no Dispositivo Vivo.",
    blurb: "Lei: SAR/DAC é profundidade de conversão sob a abstração digital no Dispositivo Vivo.",
    reward: "SAR/DAC cristaliza",
  },
  "sf.rtos-task": {
    title: "Blueprint: tasks RTOS",
    desire:
      "Concorrência de firmware — nomeie tasks, prioridades e defer de ISR em MCUs do Dispositivo Vivo.",
    goal: "Lei: um RTOS agenda tasks por prioridade/tempo; ISRs devem ser curtas e deferir trabalho — dados compartilhados ainda precisam de critical sections no Dispositivo Vivo.",
    blurb:
      "Lei: RTOS é profundidade de firmware concorrente acima do bare metal do Dispositivo Vivo.",
    reward: "Tasks RTOS cristalizam",
  },
  "sf.yosys-fpga": {
    title: "Blueprint: fluxo Yosys FPGA",
    desire:
      "Compile FPGA aberto — nomeie synth/map/pnr e reports de timing no RTL do Dispositivo Vivo.",
    goal: "Lei: fluxos classe Yosys+nextpnr fazem synth para LUTs e depois place/route; reports de timing ainda gateiam o bitstream enquanto o Dispositivo Vivo prova a função primeiro.",
    blurb: "Lei: fluxo FPGA aberto é profundidade de implementação após prova no Dispositivo Vivo.",
    reward: "Yosys FPGA cristaliza",
  },
  "sf.canfd-lin": {
    title: "Blueprint: CAN-FD e LIN",
    desire:
      "Barramentos automotivos — nomeie data flexível CAN-FD e master/slave LIN no Dispositivo Vivo.",
    goal: "Lei: CAN-FD acelera payload após arbitragem; LIN é single-wire agendado por master — ambos ainda precisam de tratamento de erro nas redes do Dispositivo Vivo.",
    blurb: "Lei: CAN-FD/LIN são profundidade de interconnect veicular no Dispositivo Vivo.",
    reward: "CAN-FD/LIN cristaliza",
  },
  "sf.gpio-irq": {
    title: "Blueprint: IRQ GPIO",
    desire: "Eventos de pino para a CPU — nomeie edge detect, mask e clear no Dispositivo Vivo.",
    goal: "Lei: IRQs GPIO fazem latch de bordas com mask/enable/clear; pinos async com debounce ainda precisam de sincronizadores antes dos cores do Dispositivo Vivo amostrarem.",
    blurb: "Lei: IRQ GPIO é profundidade de atenção a eventos de pad no Dispositivo Vivo.",
    reward: "IRQ GPIO cristaliza",
  },

  "sf.equiv-lec": {
    title: "Blueprint: LEC de equivalência",
    desire:
      "Verdade RTL vs netlist — nomeie logic equivalence checking nas leis do Dispositivo Vivo.",
    goal: "Lei: LEC prova que dois netlists implementam a mesma função Boolean; um ponto non-equivalent ainda mapeia para um cone de counterexample no Dispositivo Vivo.",
    blurb:
      "Lei: equivalence checking é profundidade de fidelidade de implementação após prova no Dispositivo Vivo.",
    reward: "LEC de equivalência cristaliza",
  },
  "sf.sta-signoff": {
    title: "Blueprint: signoff STA",
    desire:
      "Fechamento de timing — nomeie reports setup/hold e derates OCV em paths do Dispositivo Vivo.",
    goal: "Lei: STA checa setup/hold com derates/OCV em corners; um path falho ainda força redesign enquanto o Dispositivo Vivo mantém lâmpadas funcionais honestas.",
    blurb:
      "Lei: signoff STA é profundidade de timing multi-corner após função no Dispositivo Vivo.",
    reward: "Signoff STA cristaliza",
  },
  "sf.k-induction": {
    title: "Blueprint: k-induction",
    desire:
      "Provas com cara de unbounded — nomeie casos base e passo de k-induction no Dispositivo Vivo.",
    goal: "Lei: k-induction prova uma propriedade para todo tempo se base 0..k e passo valem; falha ainda gera um prefixo de counterexample voltado ao Dispositivo Vivo.",
    blurb:
      "Lei: k-induction é profundidade de prova mais forte que BMC nas specs do Dispositivo Vivo.",
    reward: "k-induction cristaliza",
  },
  "sf.em-ir-drop": {
    title: "Blueprint: EM e IR drop",
    desire:
      "Integridade de power — nomeie electromigration e IR drop nos rails do Dispositivo Vivo.",
    goal: "Lei: IR drop reduz VDD local sob corrente; EM desgasta fios de alta corrente ao longo da vida — ambos ainda limitam operação confiável do Dispositivo Vivo em silício.",
    blurb:
      "Lei: EM/IR é profundidade de confiabilidade da power grid sob CMOS no Dispositivo Vivo.",
    reward: "EM/IR cristaliza",
  },
  "sf.devicetree-zephyr": {
    title: "Blueprint: devicetree Zephyr",
    desire:
      "Descrição de board para RTOS — nomeie nodes, compatibles e reg/interrupts no bring-up do Dispositivo Vivo.",
    goal: "Lei: devicetree descreve MMIO, IRQs e clocks para kernels classe Zephyr; compatible errado ainda faz bind do driver errado no hardware do Dispositivo Vivo.",
    blurb: "Lei: devicetree é profundidade de contrato board/firmware em SoCs do Dispositivo Vivo.",
    reward: "Devicetree/Zephyr cristaliza",
  },
  "sf.rust-embedded-rt": {
    title: "Blueprint: RT embutida Rust",
    desire:
      "Runtime de firmware seguro — nomeie no_std, critical sections e ownership em MCUs do Dispositivo Vivo.",
    goal: "Lei: runtimes embutidos Rust usam no_std + ownership para impedir data races; unsafe ainda aparece nas fronteiras de MMIO no Dispositivo Vivo.",
    blurb:
      "Lei: RT Rust é profundidade de firmware memory-safe acima do bare metal do Dispositivo Vivo.",
    reward: "RT embutida Rust cristaliza",
  },
  "sf.atpg-patterns": {
    title: "Blueprint: padrões ATPG",
    desire:
      "Teste de manufatura — nomeie modelos de fault e geração de padrões no scan do Dispositivo Vivo.",
    goal: "Lei: ATPG monta padrões para faults stuck-at/transition em scan chains; coverage ainda reporta o que o teste de silício vai pegar após o design no Dispositivo Vivo.",
    blurb:
      "Lei: ATPG é profundidade de teste de manufatura em designs scan-ready do Dispositivo Vivo.",
    reward: "Padrões ATPG cristalizam",
  },
  "sf.advanced-packaging": {
    title: "Blueprint: packaging avançado",
    desire:
      "Chiplets num package — nomeie interposers, bumps e reach vs UCIe em sistemas do Dispositivo Vivo.",
    goal: "Lei: packaging avançado coloca dies em interposers/bridges com micro-bumps; reach e térmica ainda limitam links multi-die do Dispositivo Vivo.",
    blurb:
      "Lei: packaging avançado é profundidade de integração multi-die em produtos do Dispositivo Vivo.",
    reward: "Packaging avançado cristaliza",
  },

  "sf.riscv-pmp": {
    title: "Blueprint: PMP RISC-V",
    desire:
      "Proteção de memória física — nomeie entradas PMP, TOR/NAPOT e traps de privilégio no Dispositivo Vivo.",
    goal: "Lei: PMP filtra endereços físicos antes da RAM; uma entrada matching ainda nega load/store/execute por privilégio em cores do Dispositivo Vivo.",
    blurb: "Lei: PMP é profundidade de privilégio do lado físico no RISC-V do Dispositivo Vivo.",
    reward: "PMP RISC-V cristaliza",
  },
  "sf.sv39-walk": {
    title: "Blueprint: walk Sv39",
    desire:
      "Memória virtual — nomeie níveis de VPN, flags de PTE e faults no Sv39 do Dispositivo Vivo.",
    goal: "Lei: Sv39 faz walk de três níveis de PTE a partir de satp; V ausente ou privilégio errado ainda gera fault antes do acesso à RAM do Dispositivo Vivo.",
    blurb: "Lei: Sv39 é profundidade de memória virtual sob cores do Dispositivo Vivo.",
    reward: "Walk Sv39 cristaliza",
  },
  "sf.rvv-vector": {
    title: "Blueprint: vetores RVV",
    desire:
      "Lanes vetoriais — nomeie VL, SEW/LMUL e política de tail/mask no RVV do Dispositivo Vivo.",
    goal: "Lei: RVV configura VL e SEW/LMUL para que uma instrução ainda dirija muitas lanes do Dispositivo Vivo sob regras de mask/tail.",
    blurb: "Lei: RVV é profundidade data-parallel em cores do Dispositivo Vivo.",
    reward: "Vetores RVV cristalizam",
  },
  "sf.debug-module": {
    title: "Blueprint: módulo de debug",
    desire:
      "Halt e examine — nomeie DMI, comandos abstratos e park de harts no debug do Dispositivo Vivo.",
    goal: "Lei: o módulo de debug estaciona harts e roda acesso abstrato a memória/GPR sobre DMI sem reescrever código de aplicação do Dispositivo Vivo.",
    blurb:
      "Lei: módulo de debug é profundidade de observabilidade de silício em SoCs do Dispositivo Vivo.",
    reward: "Módulo de debug cristaliza",
  },
  "sf.chisel-hdl": {
    title: "Blueprint: geração HDL Chisel",
    desire:
      "HDL gerador — nomeie lowers FIRRTL e elaborates antes de existirem gates no Dispositivo Vivo.",
    goal: "Lei: Chisel elabora generators Scala em FIRRTL e depois Verilog; parâmetros ainda expandem antes dos netlists do Dispositivo Vivo ficarem fixos.",
    blurb: "Lei: Chisel é profundidade de HDL generativo acima do RTL do Dispositivo Vivo.",
    reward: "Geração HDL Chisel cristaliza",
  },
  "sf.raid-levels": {
    title: "Blueprint: níveis RAID",
    desire:
      "Redundância de storage — nomeie striping, mirroring e parity em volumes do Dispositivo Vivo.",
    goal: "Lei: RAID0 faz stripe, RAID1 espelha, RAID5/6 usam parity — ainda trocam capacidade por tolerância de rebuild sob faults de storage do Dispositivo Vivo.",
    blurb:
      "Lei: RAID é profundidade de confiabilidade multi-disco sob paths de dados do Dispositivo Vivo.",
    reward: "Níveis RAID cristalizam",
  },
  "sf.sbom-supply": {
    title: "Blueprint: supply chain SBOM",
    desire:
      "Saiba o que envia — nomeie SBOMs, proveniência e superfícies de update em produtos do Dispositivo Vivo.",
    goal: "Lei: um SBOM lista componentes e versões para que CVEs ainda mapeiem para binários e bitstreams FPGA que você de fato envia no Dispositivo Vivo.",
    blurb:
      "Lei: SBOM é profundidade de supply-chain de software/firmware em releases do Dispositivo Vivo.",
    reward: "Supply chain SBOM cristaliza",
  },
  "sf.wifi-ble-mac": {
    title: "Blueprint: MAC Wi-Fi/BLE",
    desire:
      "MAC wireless básico — nomeie CSMA/CA, advertising e retries em rádios do Dispositivo Vivo.",
    goal: "Lei: CSMA/CA de Wi-Fi e advertising/connect de BLE ainda agendam acesso a espectro compartilhado sob link budgets do Dispositivo Vivo.",
    blurb:
      "Lei: MAC Wi-Fi/BLE é profundidade de medium-access wireless em devices do Dispositivo Vivo.",
    reward: "MAC Wi-Fi/BLE cristaliza",
  },

  "sf.spectre-fence": {
    title: "Blueprint: fences Spectre",
    desire:
      "Side channels especulativos — nomeie exec transitória e mitigações fence/barrier em cores do Dispositivo Vivo.",
    goal: "Lei: ataques classe Spectre treinam predictors para que loads transitórios ainda deixem resíduo microarquitetural; fences/controles classe IBRS encolhem janelas de especulação no Dispositivo Vivo.",
    blurb:
      "Lei: profundidade de side-channel é honestidade microarquitetural além das specs de ISA do Dispositivo Vivo.",
    reward: "Fences Spectre cristalizam",
  },
  "sf.rowhammer-trr": {
    title: "Blueprint: Rowhammer TRR",
    desire:
      "Disturbance de DRAM — nomeie row hammer, refresh de vítima e TRR na memória do Dispositivo Vivo.",
    goal: "Lei: activate repetido em row adjacente pode flipar bits vítimas; TRR/targeted refresh ainda mitiga disturbance de DRAM do Dispositivo Vivo.",
    blurb:
      "Lei: Rowhammer é profundidade de integridade de memória física sob DRAM do Dispositivo Vivo.",
    reward: "Rowhammer TRR cristaliza",
  },
  "sf.btb-ras": {
    title: "Blueprint: BTB e RAS",
    desire:
      "Predição de next-fetch — nomeie alvos de BTB e links de return-stack no front-end do Dispositivo Vivo.",
    goal: "Lei: BTB prevê alvos de branch; RAS empurra call sites e faz pop de returns para o fetch do Dispositivo Vivo ficar à frente do resolve.",
    blurb:
      "Lei: BTB/RAS é profundidade de predição de control-flow em pipelines do Dispositivo Vivo.",
    reward: "BTB e RAS cristalizam",
  },
  "sf.cdc-reconverge": {
    title: "Blueprint: reconvergência CDC",
    desire:
      "Hazards de CDC multi-bit — nomeie reconvergência após sync por bit no Dispositivo Vivo.",
    goal: "Lei: bits sincronizados separadamente podem reconvergir em combos ilegais; Gray ou handshake ainda mantém CDC multi-bit seguro no Dispositivo Vivo.",
    blurb:
      "Lei: reconvergência é profundidade de CDC multi-bit além do sync single-flop no Dispositivo Vivo.",
    reward: "Reconvergência CDC cristaliza",
  },
  "sf.mbist-patterns": {
    title: "Blueprint: padrões MBIST",
    desire:
      "Teste de memória on-chip — nomeie padrões classe MARCH e hooks de repair em SRAMs do Dispositivo Vivo.",
    goal: "Lei: MBIST roda sequências read/write estilo MARCH para pegar faults stuck/transition; BIRA/repair ainda mapeia rows/cols ruins do Dispositivo Vivo quando existem.",
    blurb:
      "Lei: MBIST é profundidade de manufatura de memória embutida em SoCs do Dispositivo Vivo.",
    reward: "Padrões MBIST cristalizam",
  },
  "sf.boundary-scan": {
    title: "Blueprint: boundary scan",
    desire:
      "Teste de interconnect de board — nomeie EXTEST, SAMPLE/PRELOAD e estados TAP em PCBs do Dispositivo Vivo.",
    goal: "Lei: cells de boundary-scan serializam estado de pin para EXTEST ainda testar nets de board sem sondar cada pad do Dispositivo Vivo.",
    blurb:
      "Lei: boundary scan é profundidade de DFT em board ao redor de packages do Dispositivo Vivo.",
    reward: "Boundary scan cristaliza",
  },
  "sf.ic3-pdr": {
    title: "Blueprint: IC3/PDR",
    desire:
      "Provas de safety incrementais — nomeie frames, cláusulas e generalização nas specs do Dispositivo Vivo.",
    goal: "Lei: IC3/PDR cresce indutividade relativa frame a frame; um cube bloqueado ainda generaliza rumo a um invariante indutivo do Dispositivo Vivo — ou gera um CEX.",
    blurb:
      "Lei: IC3/PDR é profundidade moderna de model-checking além de BMC nas propriedades do Dispositivo Vivo.",
    reward: "IC3/PDR cristaliza",
  },
  "sf.cxl-mem": {
    title: "Blueprint: CXL.mem",
    desire:
      "Links de memory expander — nomeie CXL.mem vs .cache/.io e coerência gerida pelo host no Dispositivo Vivo.",
    goal: "Lei: CXL.mem expõe device memory alcançável por load/store; modos .cache/.io ainda diferem em quem é dono da coerência em plataformas do Dispositivo Vivo.",
    blurb: "Lei: CXL.mem é profundidade de device-memory cacheável em servers do Dispositivo Vivo.",
    reward: "CXL.mem cristaliza",
  },

  "sf.tlb-shootdown": {
    title: "Blueprint: TLB shootdown",
    desire:
      "Traducoes stale — nomeie entradas TLB, ASID e shootdown cross-CPU no Dispositivo Vivo.",
    goal: "Lei: apos editar page table, TLB shootdown invalida entradas VA→PA stale em todo hart do Dispositivo Vivo que possa cachea-las.",
    blurb:
      "Lei: TLB shootdown e profundidade de coerencia de memoria virtual multi-core no Dispositivo Vivo.",
    reward: "TLB shootdown cristaliza",
  },
  "sf.lsq-store-fwd": {
    title: "Blueprint: LSQ store-forward",
    desire:
      "Ordenacao de memoria no pipe — nomeie load-store queues e forwarding store-to-load no Dispositivo Vivo.",
    goal: "Lei: LSQ rastreia ops de memoria in-flight; um load mais jovem pode fazer forward de um store mais velho matching antes do fill de cache no Dispositivo Vivo.",
    blurb:
      "Lei: LSQ/forwarding e profundidade de pipeline de memoria em cores do Dispositivo Vivo.",
    reward: "LSQ store-forward cristaliza",
  },
  "sf.iommu-translate": {
    title: "Blueprint: translate IOMMU",
    desire:
      "Seguranca de DMA de device — nomeie enderecos virtuais de I/O e isolamento de device no Dispositivo Vivo.",
    goal: "Lei: um IOMMU traduz enderecos DMA de device e ainda bloqueia devices nao confiaveis de memoria fisica arbitraria do Dispositivo Vivo.",
    blurb: "Lei: IOMMU e profundidade de isolamento de DMA em SoCs do Dispositivo Vivo.",
    reward: "Translate IOMMU cristaliza",
  },
  "sf.tee-enclave": {
    title: "Blueprint: enclave TEE",
    desire:
      "Execucao confiavel — nomeie measurement, memoria sealed e world switches no Dispositivo Vivo.",
    goal: "Lei: um TEE/enclave isola segredos via measured boot e pages sealed para que um OS comprometido ainda nao leia memoria de enclave do Dispositivo Vivo.",
    blurb:
      "Lei: TEE e profundidade de confianca com base em hardware em plataformas do Dispositivo Vivo.",
    reward: "Enclave TEE cristaliza",
  },
  "sf.amba-chi": {
    title: "Blueprint: AMBA CHI",
    desire:
      "Mesh de coerencia escalavel — nomeie canais CHI, snoops e home nodes no Dispositivo Vivo.",
    goal: "Lei: AMBA CHI separa canais request/response/snoop/data para que um home node ainda complete coerencia de cache lines do Dispositivo Vivo em escala.",
    blurb:
      "Lei: CHI e profundidade de protocolo de coerencia classe servidor nos interconnects do Dispositivo Vivo.",
    reward: "AMBA CHI cristaliza",
  },
  "sf.microcode-seq": {
    title: "Blueprint: sequenciador de microcode",
    desire:
      "Decomposicao de op complexa — nomeie micro-ops, sequencing e traps para helpers no Dispositivo Vivo.",
    goal: "Lei: um sequenciador de microcode expande ops ISA complexas em micro-ops ordenados enquanto excecoes do Dispositivo Vivo ainda reiniciam num PC preciso.",
    blurb: "Lei: microcode e profundidade CISC/helper sob pipelines simples do Dispositivo Vivo.",
    reward: "Sequenciador de microcode cristaliza",
  },
  "sf.chipkill-ecc": {
    title: "Blueprint: ECC chipkill",
    desire:
      "Sobrevivencia DRAM em nivel de device — nomeie ECC de simbolo e recuperacao de falha de lane no Dispositivo Vivo.",
    goal: "Lei: ECC classe chipkill corrige falha de um device/simbolo DRAM inteiro para servers do Dispositivo Vivo sobreviverem a die-out de lane num rank.",
    blurb:
      "Lei: chipkill e profundidade de falha de device multi-bit alem de SECDED na memoria do Dispositivo Vivo.",
    reward: "ECC chipkill cristaliza",
  },
  "sf.retention-ff": {
    title: "Blueprint: flops de retention",
    desire:
      "Power-gate sem amnesia — nomeie registradores de retention e clamps de isolate no Dispositivo Vivo.",
    goal: "Lei: flops de retention mantem estado num rail vivo enquanto a island de logica faz power-gate; clamps ainda impedem sneak paths no Dispositivo Vivo.",
    blurb:
      "Lei: retention e profundidade de estado de power-domain sob islands CMOS do Dispositivo Vivo.",
    reward: "Flops de retention cristalizam",
  },

  "sf.mesi-protocol": {
    title: "Blueprint: protocolo MESI",
    desire: "Dono da cache line — nomeie Modified/Exclusive/Shared/Invalid no Dispositivo Vivo.",
    goal: "Lei: MESI rastreia quais caches do Dispositivo Vivo podem escrever ou compartilhar uma line; Invalid ainda forca um caminho de miss antes do uso.",
    blurb:
      "Lei: MESI e profundidade classica de coerencia snooping em multiprocessadores do Dispositivo Vivo.",
    reward: "Protocolo MESI cristaliza",
  },
  "sf.directory-coher": {
    title: "Blueprint: coerencia directory",
    desire:
      "Escalar alem de broadcast — nomeie conjuntos de sharers e home nodes no Dispositivo Vivo.",
    goal: "Lei: um directory registra sharers para que mensagens de coerencia do Dispositivo Vivo mirem owners em vez de broadcast full-chip.",
    blurb:
      "Lei: coerencia directory e profundidade de sharing escalavel alem de buses snoopy do Dispositivo Vivo.",
    reward: "Coerencia directory cristaliza",
  },
  "sf.noc-qos": {
    title: "Blueprint: QoS de NoC",
    desire:
      "Trafego on-chip justo — nomeie virtual channels, prioridades e anti-starvation em NoCs do Dispositivo Vivo.",
    goal: "Lei: classes de QoS e virtual channels de NoC ainda impedem que trafego low-priority do Dispositivo Vivo starve flows latency-critical.",
    blurb:
      "Lei: QoS de NoC e profundidade de scheduling de fabric compartilhada em SoCs do Dispositivo Vivo.",
    reward: "QoS de NoC cristaliza",
  },
  "sf.tilelink-uh": {
    title: "Blueprint: TileLink UH",
    desire: "Fabric SoC RISC-V — nomeie canais TL-UL/UH e cached vs uncached no Dispositivo Vivo.",
    goal: "Lei: TileLink UH carrega ops cached e uncached com bursts multi-beat enquanto managers/clients do Dispositivo Vivo ainda completam transacoes com canais explicitos.",
    blurb:
      "Lei: TileLink e profundidade de interconnect RISC-V aberto em SoCs do Dispositivo Vivo.",
    reward: "TileLink UH cristaliza",
  },
  "sf.serdes-eq": {
    title: "Blueprint: equalizacao SerDes",
    desire:
      "Abrir um eye fechado — nomeie CTLE/DFE e adaptacao em links high-speed do Dispositivo Vivo.",
    goal: "Lei: EQ de SerDes (CTLE/DFE) restaura abertura de eye do Dispositivo Vivo apos perda de canal; adaptacao ainda acompanha drift de temperatura e tensao.",
    blurb:
      "Lei: equalizacao SerDes e profundidade de link fisico sob protocolos do Dispositivo Vivo.",
    reward: "Equalizacao SerDes cristaliza",
  },
  "sf.link-retry": {
    title: "Blueprint: buffer de link retry",
    desire:
      "Recuperar flits corruptos — nomeie ACK/NAK, sequence numbers e replay em links do Dispositivo Vivo.",
    goal: "Lei: um buffer de link retry segura flits ate ACK para receivers do Dispositivo Vivo poderem NAK e forcar replay sem envolver app end-to-end.",
    blurb:
      "Lei: link retry e profundidade de transporte confiavel sob fabrics do Dispositivo Vivo.",
    reward: "Buffer de link retry cristaliza",
  },
  "sf.axi-stream": {
    title: "Blueprint: AXI-Stream",
    desire: "Dataflow sem enderecos — nomeie beats TVALID/TREADY/TLAST no Dispositivo Vivo.",
    goal: "Lei: AXI-Stream move beats ordenados com ready/valid e fins de packet TLAST para pipelines do Dispositivo Vivo ainda fazerem backpressure sem address phases.",
    blurb:
      "Lei: AXI-Stream e profundidade de dataflow sem endereco em aceleradores do Dispositivo Vivo.",
    reward: "AXI-Stream cristaliza",
  },
  "sf.dll-deskew": {
    title: "Blueprint: DLL deskew",
    desire:
      "Alinhar chegada multi-bit — nomeie delay-locked loops e deskew por lane no Dispositivo Vivo.",
    goal: "Lei: um DLL atrasa um path de clock/data para travar fase para links multi-lane do Dispositivo Vivo ainda amostrarem bits alinhados.",
    blurb:
      "Lei: DLL deskew e profundidade de alinhamento de timing sob I/O high-speed do Dispositivo Vivo.",
    reward: "DLL deskew cristaliza",
  },

  "sf.apb-bridge": {
    title: "Blueprint: ponte APB",
    desire:
      "Perifericos lentos — nomeie fases PSEL/PENABLE de APB sob uma ponte AHB/AXI no Dispositivo Vivo.",
    goal: "Lei: APB completa com fases setup depois access para perifericos low-speed do Dispositivo Vivo ainda se acoplarem sob uma ponte sem a complexidade total de AXI.",
    blurb: "Lei: APB e profundidade de bus de periferico sob fabrics SoC do Dispositivo Vivo.",
    reward: "Ponte APB cristaliza",
  },
  "sf.wishbone-classic": {
    title: "Blueprint: Wishbone classic",
    desire: "Bus SoC aberto — nomeie CYC/STB/ACK e single-read classic no Dispositivo Vivo.",
    goal: "Lei: masters Wishbone classic afirmam CYC+STB ate ACK para IP do Dispositivo Vivo ainda compartilhar um bus sincrono simples.",
    blurb: "Lei: Wishbone e profundidade de bus open-core em SoCs FPGA do Dispositivo Vivo.",
    reward: "Wishbone classic cristaliza",
  },
  "sf.flash-ftl": {
    title: "Blueprint: FTL de flash",
    desire:
      "Esconder blocos de erase — nomeie remap de LBA, wear level e GC no flash do Dispositivo Vivo.",
    goal: "Lei: um FTL mapeia LBAs para pages fisicas para hosts do Dispositivo Vivo ainda verem um disco plano enquanto flash apaga blocos inteiros por baixo.",
    blurb: "Lei: FTL e profundidade de abstracao NAND sob storage do Dispositivo Vivo.",
    reward: "FTL de flash cristaliza",
  },
  "sf.rpmb-auth": {
    title: "Blueprint: auth RPMB",
    desire:
      "Storage com protecao de replay — nomeie MAC, write counter e reads autenticados no Dispositivo Vivo.",
    goal: "Lei: RPMB autentica writes com um counter crescente para segredos do Dispositivo Vivo ainda rejeitarem imagens de flash rebobinadas.",
    blurb:
      "Lei: RPMB e profundidade de storage a prova de adulteracao em produtos seguros do Dispositivo Vivo.",
    reward: "Auth RPMB cristaliza",
  },
  "sf.store-buffer": {
    title: "Blueprint: store buffer",
    desire:
      "Desacoplar retire da DRAM — nomeie drain do store buffer e forwarding de load no Dispositivo Vivo.",
    goal: "Lei: um store buffer segura stores retired ate cache/memoria aceitar para pipes do Dispositivo Vivo ainda progredirem; loads mais jovens podem fazer forward dele.",
    blurb:
      "Lei: store buffer e profundidade de plumbing de memory-consistency em cores do Dispositivo Vivo.",
    reward: "Store buffer cristaliza",
  },
  "sf.fault-inject": {
    title: "Blueprint: injecao de fault",
    desire:
      "Glitch na fronteira de confianca — nomeie glitch de tensao/clock e deteccao no Dispositivo Vivo.",
    goal: "Lei: injecao de fault perturba timing ou rails do Dispositivo Vivo para pular checks; detectores e redundancia ainda sobem o custo do ataque.",
    blurb:
      "Lei: injecao de fault e profundidade de ataque fisico contra secure boots do Dispositivo Vivo.",
    reward: "Injecao de fault cristaliza",
  },
  "sf.ddr5-train": {
    title: "Blueprint: treino DDR5",
    desire:
      "Subir eyes de DRAM — nomeie treino de read/write e CS training no DDR5 do Dispositivo Vivo.",
    goal: "Lei: treino DDR5 acha delays/Vref para controllers do Dispositivo Vivo ainda capturarem eyes de dados antes do trafego normal.",
    blurb:
      "Lei: treino DDR5 e profundidade de bring-up de DRAM high-speed em plataformas do Dispositivo Vivo.",
    reward: "Treino DDR5 cristaliza",
  },
  "sf.ucie-retimer": {
    title: "Blueprint: retimer UCIe",
    desire:
      "Reach die-to-die maior — nomeie papeis de retimer versus PHY pura no packaging avancado do Dispositivo Vivo.",
    goal: "Lei: um retimer UCIe recupera e retransmite para links chiplet do Dispositivo Vivo ainda cumprirem reach alem de um pass-through simples de PHY.",
    blurb:
      "Lei: retimer UCIe e profundidade de reach die-to-die em sistemas multi-die do Dispositivo Vivo.",
    reward: "Retimer UCIe cristaliza",
  },

  "sf.t-ff": {
    title: "T flip-flop",
    desire:
      "Um pino alterna o estado a cada borda de subida — contadores sao feitos disso no Dispositivo Vivo.",
    goal: "Lei: T FF: Q⁺ = T⊕Q no posedge CLK (hold com T=0, toggle com T=1) no Dispositivo Vivo.",
    blurb: "Lei: celula de toggle — o atomo de contador no Dispositivo Vivo.",
    reward: "T flip-flop acende o Dispositivo Vivo",
  },
  "sf.d-latch": {
    title: "Latch D com enable",
    desire:
      "Memoria level-sensitive: segue D enquanto EN esta alto, segura quando EN cai no Dispositivo Vivo.",
    goal: "Lei: latch D com enable: Q segue D com EN=1; Q segura com EN=0 no Dispositivo Vivo.",
    blurb: "Lei: transparente quando enabled — latch antes do flip-flop no Dispositivo Vivo.",
    reward: "Latch D acende o Dispositivo Vivo",
  },
  "sf.parity3": {
    title: "Arvore de paridade impar",
    desire:
      "Detectar bits flipados — P e 1 quando um numero impar de entradas e 1 no Dispositivo Vivo.",
    goal: "Lei: paridade impar P = A⊕B⊕C nas lampadas do Dispositivo Vivo.",
    blurb: "Lei: paridade e o primeiro codigo de confiabilidade nos fios do Dispositivo Vivo.",
    reward: "Paridade acende o Dispositivo Vivo",
  },
  "sf.majority3": {
    title: "Maioria de 3 entradas",
    desire:
      "Voto de tres — Y e 1 quando pelo menos duas entradas concordam em 1 no Dispositivo Vivo.",
    goal: "Lei: maioria Y = AB∨AC∨BC no Dispositivo Vivo (mesma cover do Cout do full-adder).",
    blurb:
      "Lei: logica de voto — confiabilidade e carry compartilham uma cover no Dispositivo Vivo.",
    reward: "Maioria acende o Dispositivo Vivo",
  },

  "sf.xor2": {
    title: "Bit de diferenca",
    desire: "Y acende so quando as duas chaves discordam no Dispositivo Vivo.",
    goal: "Lei: Y = A XOR B no Dispositivo Vivo.",
    blurb: "Lei: exclusive-or — a lampada de desacordo no Dispositivo Vivo.",
    reward: "XOR acende o Dispositivo Vivo",
  },
  "sf.nand2": {
    title: "NAND universal",
    desire: "O tijolo universal — Y e 0 so quando ambas entradas sao 1 no Dispositivo Vivo.",
    goal: "Lei: Y = NOT(A AND B) no Dispositivo Vivo.",
    blurb: "Lei: completeza NAND — uma familia de gates no Dispositivo Vivo.",
    reward: "NAND acende o Dispositivo Vivo",
  },
  "sf.nor2": {
    title: "NOR universal",
    desire: "Y e 1 so quando ambas entradas sao 0 — o outro tijolo universal no Dispositivo Vivo.",
    goal: "Lei: Y = NOT(A OR B) no Dispositivo Vivo.",
    blurb: "Lei: completeza NOR — latches e duais no Dispositivo Vivo.",
    reward: "NOR acende o Dispositivo Vivo",
  },
  "sf.valid-stall": {
    title: "Stall de valid",
    desire:
      "Sender tem dados mas receiver nao esta pronto — nomeie a lampada de stall no Dispositivo Vivo.",
    goal: "Lei: STALL = VALID ∧ ¬READY no Dispositivo Vivo (backpressure sem dropar VALID).",
    blurb: "Lei: stall e a outra metade de ready/valid no Dispositivo Vivo.",
    reward: "Lampada de stall acende o Dispositivo Vivo",
  },
  "sf.sel-oe-drive": {
    title: "Drive SEL e OE",
    desire:
      "Um pino de bus so deve dirigir quando selecionado e output-enabled no Dispositivo Vivo.",
    goal: "Lei: DRIVE = SEL ∧ OE no Dispositivo Vivo (enable antes da briga no pino).",
    blurb: "Lei: disciplina de enable — sem brigas silenciosas de bus no Dispositivo Vivo.",
    reward: "Lampada de drive acende o Dispositivo Vivo",
  },

  "sf.sipo2": {
    title: "SIPO serial→paralelo",
    desire:
      "Bits seriais caminham para uma palavra paralela — receptores SPI e UART no Dispositivo Vivo.",
    goal: "Lei: SIPO de 2 bits: no posedge, Q1←DIN e Q0←Q1 no Dispositivo Vivo.",
    blurb: "Lei: serial-in parallel-out — alargue o fio no Dispositivo Vivo.",
    reward: "SIPO acende o Dispositivo Vivo",
  },
  "sf.piso2": {
    title: "PISO paralelo→serial",
    desire: "Palavra paralela sai um bit por vez — masters SPI no Dispositivo Vivo.",
    goal: "Lei: PISO com LOAD: LOAD=1 captura A; LOAD=0 faz shift rumo a SOUT no Dispositivo Vivo.",
    blurb: "Lei: parallel-in serial-out — estreite a palavra no Dispositivo Vivo.",
    reward: "PISO acende o Dispositivo Vivo",
  },
  "sf.demux12": {
    title: "Demux 1:2",
    desire: "Um bit de dados roteia para exatamente um de dois destinos por S no Dispositivo Vivo.",
    goal: "Lei: demux 1:2 — Y0=D∧¬S, Y1=D∧S no Dispositivo Vivo.",
    blurb: "Lei: demux desvia um fio para muitos no Dispositivo Vivo.",
    reward: "Demux acende o Dispositivo Vivo",
  },
  "sf.arbiter2": {
    title: "Arbiter prioridade 2 vias",
    desire:
      "Dois requesters, um grant — prioridade maior vence sem ambos grants altos no Dispositivo Vivo.",
    goal: "Lei: prioridade fixa — G0=R0, G1=R1∧¬R0 no Dispositivo Vivo (nunca ambos grants).",
    blurb: "Lei: arbiter de prioridade — recurso compartilhado sem brigas no Dispositivo Vivo.",
    reward: "Arbiter acende o Dispositivo Vivo",
  },
  "sf.glitch-filter": {
    title: "Filtro de glitch 2 amostras",
    desire:
      "Ignore spikes de um ciclo — Y sobe so quando A fica alto em duas amostras no Dispositivo Vivo.",
    goal: "Lei: Y = S1 ∧ S0 onde S0,S1 sao amostras sucessivas de A no posedge CLK no Dispositivo Vivo.",
    blurb: "Lei: concorde duas vezes — mate spikes antes da logica no Dispositivo Vivo.",
    reward: "Filtro de glitch acende o Dispositivo Vivo",
  },

  "sf.pc-inc": {
    title: "PC mais um",
    desire: "Busque a proxima instrucao — um PC de 2 bits tem que virar PC+1 no Dispositivo Vivo.",
    goal: "Lei: incrementador de 2 bits — N0=¬PC0, N1=PC0⊕PC1 no Dispositivo Vivo.",
    blurb: "Lei: next-PC — atomo de fetch sequencial no Dispositivo Vivo.",
    reward: "PC+1 acende o Dispositivo Vivo",
  },
  "sf.zero-detect": {
    title: "Flag zero da ALU",
    desire: "Branches precisam saber se o resultado e tudo zero no Dispositivo Vivo.",
    goal: "Lei: Z = ¬(B1 ∨ B0) (detect zero de 2 bits) no Dispositivo Vivo.",
    blurb: "Lei: detect zero — atomo de condicao de branch no Dispositivo Vivo.",
    reward: "Flag zero acende o Dispositivo Vivo",
  },
  "sf.imm-mux": {
    title: "Mux imm srcB",
    desire: "ALU B vem de registrador ou immediate — a historia tipo I no Dispositivo Vivo.",
    goal: "Lei: B = USEI ? IMM : REG no Dispositivo Vivo (mux imm srcB).",
    blurb: "Lei: imm vs reg — srcB do datapath no Dispositivo Vivo.",
    reward: "Mux imm acende o Dispositivo Vivo",
  },
  "sf.bin2gray": {
    title: "Binario para Gray",
    desire: "Cruze dominios de clock com ponteiros que mudam um bit por vez no Dispositivo Vivo.",
    goal: "Lei: bin→Gray de 2 bits — G1=B1, G0=B1⊕B0 no Dispositivo Vivo.",
    blurb: "Lei: codigo Gray — ponteiros CDC multi-bit seguros no Dispositivo Vivo.",
    reward: "Bin→Gray acende o Dispositivo Vivo",
  },
  "sf.byte-we": {
    title: "WE de byte",
    desire: "Um store so deve acertar a lane de byte selecionada no Dispositivo Vivo.",
    goal: "Lei: WEout = WE ∧ SEL (write enable qualificado por lane) no Dispositivo Vivo.",
    blurb: "Lei: WE de lane — stores parciais sem pisar vizinhos no Dispositivo Vivo.",
    reward: "WE de byte acende o Dispositivo Vivo",
  },

  "sf.aoi21": {
    title: "Porta complexa AOI21",
    desire: "Um estagio CMOS estatico pode AND depois NOR — densidade AOI no Dispositivo Vivo.",
    goal: "Lei: AOI21 — Y = ¬(A ∨ (B ∧ C)) no Dispositivo Vivo.",
    blurb: "Lei: CMOS complexa — menos estagios nos paths do Dispositivo Vivo.",
    reward: "AOI21 acende o Dispositivo Vivo",
  },
  "sf.cmos-nor": {
    title: "NOR CMOS dual",
    desire: "NOR e o dual de NAND — historia de pull-down paralelo no Dispositivo Vivo.",
    goal: "Lei: Y = ¬(A ∨ B) no Dispositivo Vivo (rede NOR CMOS).",
    blurb: "Lei: dual NOR — complete o par CMOS no Dispositivo Vivo.",
    reward: "NOR CMOS acende o Dispositivo Vivo",
  },
  "sf.push-pull": {
    title: "Buffer push-pull",
    desire: "Restaure niveis apos um pass fraco — duas inversoes no Dispositivo Vivo.",
    goal: "Lei: buffer push-pull Y = A via dois NOTs no Dispositivo Vivo.",
    blurb: "Lei: restore nao-inversor — forca de drive no Dispositivo Vivo.",
    reward: "Buffer acende o Dispositivo Vivo",
  },
  "sf.lfsr3": {
    title: "LFSR 3 bits",
    desire: "Bits pseudo-aleatorios de um shift pequenino — BIST e scrambles no Dispositivo Vivo.",
    goal: "Lei: LFSR 3 bits — shift Q2←Q1←Q0←(Q1⊕Q0) no posedge (evite lock em 000) no Dispositivo Vivo.",
    blurb: "Lei: feedback linear — aleatoriedade barata no Dispositivo Vivo.",
    reward: "LFSR acende o Dispositivo Vivo",
  },
  "sf.slt-bit": {
    title: "Bit set-less-than",
    desire: "RISC-V slt escreve 1 quando rs1 < rs2 — compare de um bit no Dispositivo Vivo.",
    goal: "Lei: SLT unsigned 1 bit — LT = ¬A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: SLT — compare para um bit de GPR no Dispositivo Vivo.",
    reward: "SLT acende o Dispositivo Vivo",
  },
  "sf.cdc-pulse": {
    title: "Pulso em outro clock",
    desire:
      "Um pulso de um ciclo no clock A tem que virar pulso limpo no clock B no Dispositivo Vivo.",
    goal: "Lei: pulse CDC toggle-sync — toggle em P_A, sync em B, P_B = borda do toggle sincronizado no Dispositivo Vivo.",
    blurb: "Lei: handshake de pulso entre clocks no Dispositivo Vivo.",
    reward: "Pulso CDC acende o Dispositivo Vivo",
  },
  "sf.pwm2": {
    title: "PWM 2 bits",
    desire:
      "Duty cycle de um contador pequenino — dimming de LED e chops de motor no Dispositivo Vivo.",
    goal: "Lei: PWM high enquanto count free-running < duty D1D0 no Dispositivo Vivo.",
    blurb: "Lei: PWM — analogico por media temporal a partir de bits no Dispositivo Vivo.",
    reward: "PWM acende o Dispositivo Vivo",
  },

  "sf.od-and": {
    title: "AND open-drain wired",
    desire:
      "Linhas compartilhadas puxam para baixo — wired-AND de drivers open-drain no Dispositivo Vivo.",
    goal: "Lei: wired-AND open-drain — Y = A ∧ B quando drivers so afundam (pull-up assumido) no Dispositivo Vivo.",
    blurb: "Lei: wired-AND — verdade open-drain compartilhada no Dispositivo Vivo.",
    reward: "AND open-drain acende o Dispositivo Vivo",
  },
  "sf.sign-ext": {
    title: "Sign-extend 1→2",
    desire: "Alargue um bit com sinal sem mudar o valor — immediates tipo I no Dispositivo Vivo.",
    goal: "Lei: sign-extend 1→2 — E1=E0=S no Dispositivo Vivo.",
    blurb: "Lei: sign-extend — preserve valor com sinal ao alargar no Dispositivo Vivo.",
    reward: "Sign-extend acende o Dispositivo Vivo",
  },
  "sf.rca2": {
    title: "Somador ripple 2 bits",
    desire: "Encadeie full-adders — Cout ripple no proximo Cin no Dispositivo Vivo.",
    goal: "Lei: RCA 2 bits — FA0 depois FA1 com Cin1=Cout0 no Dispositivo Vivo.",
    blurb: "Lei: carry ripple — largura simples no Dispositivo Vivo.",
    reward: "RCA2 acende o Dispositivo Vivo",
  },
  "sf.rr-arb": {
    title: "Arbiter round-robin",
    desire: "Grants justos — ultimo vencedor cede prioridade na proxima no Dispositivo Vivo.",
    goal: "Lei: RR 2 vias — estado lembra ultimo grant; prefira o outro requester quando ambos pedem no Dispositivo Vivo.",
    blurb: "Lei: round-robin — fairness com memoria no Dispositivo Vivo.",
    reward: "Arbiter RR acende o Dispositivo Vivo",
  },
  "sf.hazard-or": {
    title: "OR de hazards",
    desire: "Qualquer classe de hazard pode pedir stall — OR no Dispositivo Vivo.",
    goal: "Lei: HZ = RAW ∨ WAW ∨ WAR (qualquer hazard sobe pedido de stall) no Dispositivo Vivo.",
    blurb: "Lei: uniao de hazards — uma linha de stall no Dispositivo Vivo.",
    reward: "OR de hazards acende o Dispositivo Vivo",
  },
  "sf.edge-both": {
    title: "Pulso dual-edge",
    desire: "Pulso na subida ou descida — trabalho de borda estilo DDR no Dispositivo Vivo.",
    goal: "Lei: detect both-edge — Y = A ⊕ prev(A) com amostra posedge no Dispositivo Vivo.",
    blurb: "Lei: qualquer transicao — consciencia dual-edge no Dispositivo Vivo.",
    reward: "Dual-edge acende o Dispositivo Vivo",
  },
  "sf.moore-out": {
    title: "Decode de saida Moore",
    desire: "Saidas so do estado — maquinas Moore no Dispositivo Vivo.",
    goal: "Lei: decode Moore — OUT = f(so estado), ex. OUT = S1 ∧ ¬S0 no Dispositivo Vivo.",
    blurb: "Lei: saidas Moore — o estado pinta os pinos no Dispositivo Vivo.",
    reward: "Decode Moore acende o Dispositivo Vivo",
  },

  "sf.xnor2": {
    title: "Bit de igualdade",
    desire: "Y acende quando as duas chaves batem no Dispositivo Vivo.",
    goal: "Lei: Y = A XNOR B (igualdade) no Dispositivo Vivo.",
    blurb: "Lei: igualdade — a lampada de acordo no Dispositivo Vivo.",
    reward: "XNOR acende o Dispositivo Vivo",
  },
  "sf.parity-even": {
    title: "Paridade par",
    desire: "P e 1 quando o numero de uns e par — dual da paridade impar no Dispositivo Vivo.",
    goal: "Lei: paridade par P = ¬(A⊕B⊕C) no Dispositivo Vivo.",
    blurb: "Lei: paridade par — a outra polaridade de confiabilidade no Dispositivo Vivo.",
    reward: "Paridade par acende o Dispositivo Vivo",
  },
  "sf.mealy-out": {
    title: "Saida Mealy",
    desire: "Saidas dependem de estado e entrada — velocidade Mealy no Dispositivo Vivo.",
    goal: "Lei: Mealy Z = f(estado, entrada), ex. Z = S ∧ X no Dispositivo Vivo.",
    blurb: "Lei: saidas Mealy — entrada pinta com o estado no Dispositivo Vivo.",
    reward: "Saida Mealy acende o Dispositivo Vivo",
  },
  "sf.onehot-ok": {
    title: "Legalidade one-hot",
    desire:
      "Estados multi-hot ilegais tem que levantar falha — seguranca mutex no Dispositivo Vivo.",
    goal: "Lei: one-hot OK — exatamente um de A,B,C e 1 no Dispositivo Vivo.",
    blurb: "Lei: policia one-hot — estados ilegais brilham no Dispositivo Vivo.",
    reward: "One-hot OK acende o Dispositivo Vivo",
  },
  "sf.gray-inc": {
    title: "Gray +1",
    desire: "Avance um ponteiro Gray em um sem saltos multi-bit no Dispositivo Vivo.",
    goal: "Lei: sucessor Gray de 2 bits — N1N0 e o proximo Gray apos G1G0 no Dispositivo Vivo.",
    blurb: "Lei: passo Gray — caminhada segura de ponteiro no Dispositivo Vivo.",
    reward: "Gray +1 acende o Dispositivo Vivo",
  },
  "sf.byp-mux": {
    title: "Mux de bypass",
    desire: "Pegue o resultado EX em vez de RF stale — bypass no Dispositivo Vivo.",
    goal: "Lei: mux de bypass — Y = FWD ? EX : RF no Dispositivo Vivo.",
    blurb: "Lei: bypass — roube o valor recem-feito no Dispositivo Vivo.",
    reward: "Mux bypass acende o Dispositivo Vivo",
  },
  "sf.gp-bit": {
    title: "G/P de CLA",
    desire: "CLA precisa de G e P por bit antes dos carries paralelos no Dispositivo Vivo.",
    goal: "Lei: generate G=A∧B e propagate P=A⊕B no Dispositivo Vivo.",
    blurb: "Lei: G e P — vocabulario da CLA no Dispositivo Vivo.",
    reward: "G/P acende o Dispositivo Vivo",
  },

  "sf.tag-valid": {
    title: "Valid qualifica tag hit",
    desire: "Um tag matching e inutil se a linha e invalid no Dispositivo Vivo.",
    goal: "Lei: HIT = EQ ∧ V (bit valid qualifica match de tag) no Dispositivo Vivo.",
    blurb: "Lei: bit valid — linhas frias nao dao hit no Dispositivo Vivo.",
    reward: "Tag+valid acende o Dispositivo Vivo",
  },
  "sf.dirty-bit": {
    title: "Dirty bit de cache",
    desire: "Writebacks so se a linha mudou — tracking dirty no Dispositivo Vivo.",
    goal: "Lei: dirty seta em store hit (WE∧HIT) e segura ate replace no Dispositivo Vivo.",
    blurb: "Lei: dirty — so linhas modificadas fazem writeback no Dispositivo Vivo.",
    reward: "Dirty bit acende o Dispositivo Vivo",
  },
  "sf.wbuf-fire": {
    title: "Stall de write-buffer cheio",
    desire: "Stores esperam se o write buffer esta cheio no Dispositivo Vivo.",
    goal: "Lei: STALL = ST ∧ FULL (store bloqueado por write buffer cheio) no Dispositivo Vivo.",
    blurb: "Lei: WBuf cheio — backpressure em stores no Dispositivo Vivo.",
    reward: "Stall WBuf acende o Dispositivo Vivo",
  },
  "sf.stack-ptr": {
    title: "Passo do stack pointer",
    desire: "PUSH e POP movem SP — frames de call no Dispositivo Vivo.",
    goal: "Lei: SP toy 2 bits — PUSH seleciona path SP-1, senao SP+1 no Dispositivo Vivo.",
    blurb: "Lei: passo do SP — frames sobem ou descem no Dispositivo Vivo.",
    reward: "Stack ptr acende o Dispositivo Vivo",
  },
  "sf.branch-eq": {
    title: "Gate TAKE de BEQ",
    desire: "So branches taken redirecionam PC — BEQ∧EQ no Dispositivo Vivo.",
    goal: "Lei: TAKE = BEQ ∧ EQ (compare equal habilita branch) no Dispositivo Vivo.",
    blurb: "Lei: gate BEQ — compare encontra controle no Dispositivo Vivo.",
    reward: "TAKE BEQ acende o Dispositivo Vivo",
  },
  "sf.mux41": {
    title: "Arvore mux 4:1",
    desire:
      "Quatro lanes de dados, dois bits de select — monte largura com arvores de mux no Dispositivo Vivo.",
    goal: "Lei: mux 4:1 via arvore 2:1 — S1S0 seleciona D0..D3 no Dispositivo Vivo.",
    blurb: "Lei: arvore de mux — select cresce logaritmicamente no Dispositivo Vivo.",
    reward: "MUX4 acende o Dispositivo Vivo",
  },
  "sf.nand3": {
    title: "NAND de 3 entradas",
    desire:
      "Gates largas aparecem em decoders — Y cai so quando todas entradas sao 1 no Dispositivo Vivo.",
    goal: "Lei: Y = ¬(A ∧ B ∧ C) no Dispositivo Vivo.",
    blurb: "Lei: NAND larga — mais entradas, stacks mais altas no Dispositivo Vivo.",
    reward: "NAND3 acende o Dispositivo Vivo",
  },

  "sf.comp2": {
    title: "Comparador 1 bit",
    desire: "Ordem e igualdade — lampadas GT e EQ a partir de A,B no Dispositivo Vivo.",
    goal: "Lei: GT = A ∧ ¬B, EQ = ¬(A ⊕ B) no Dispositivo Vivo.",
    blurb: "Lei: flags de compare — ordem e igualdade no Dispositivo Vivo.",
    reward: "Comparador acende o Dispositivo Vivo",
  },
  "sf.nor3": {
    title: "NOR de 3 entradas",
    desire: "NOR larga — Y e high so quando toda entrada e 0 no Dispositivo Vivo.",
    goal: "Lei: Y = ¬(A ∨ B ∨ C) no Dispositivo Vivo.",
    blurb: "Lei: NOR larga — prima do detect all-zero no Dispositivo Vivo.",
    reward: "NOR3 acende o Dispositivo Vivo",
  },
  "sf.pop2": {
    title: "Popcount de 2 bits",
    desire: "Conte uns — half-adder e popcount de dois bits no Dispositivo Vivo.",
    goal: "Lei: {S1,S0} = popcount(A,B) — S0=A⊕B, S1=A∧B no Dispositivo Vivo.",
    blurb: "Lei: popcount — uns viram peso binario no Dispositivo Vivo.",
    reward: "Popcount acende o Dispositivo Vivo",
  },
  "sf.skid": {
    title: "Skid buffer ready",
    desire: "Buffer elastico — aceite upstream enquanto downstream stall no Dispositivo Vivo.",
    goal: "Lei: R_I = ¬FULL; V_O = FULL ∨ V_I (skid 1 slot) no Dispositivo Vivo.",
    blurb: "Lei: skid — elasticidade de um slot no Dispositivo Vivo.",
    reward: "Skid buffer acende o Dispositivo Vivo",
  },
  "sf.credit": {
    title: "GO baseado em credito",
    desire: "Flow control de NoC — envie so enquanto houver creditos no Dispositivo Vivo.",
    goal: "Lei: GO = REQ ∧ NZ (contador de credito nao-zero) no Dispositivo Vivo.",
    blurb: "Lei: creditos — tokens de permissao no Dispositivo Vivo.",
    reward: "Credit go acende o Dispositivo Vivo",
  },
  "sf.gray-sync": {
    title: "Sync de ponteiro Gray",
    desire:
      "Cruze ponteiro Gray de FIFO com seguranca — amostre com multi-FF sync no Dispositivo Vivo.",
    goal: "Lei: sincronize bits Gray com 2-FF; binario multi-bit ainda corre no Dispositivo Vivo.",
    blurb: "Lei: Gray CDC — mudancas de 1 bit cruzam dominios no Dispositivo Vivo.",
    reward: "Gray sync acende o Dispositivo Vivo",
  },
  "sf.prio3": {
    title: "Arbiter prioridade 3 vias",
    desire: "Tres requesters, um grant — cascata de prioridade fixa no Dispositivo Vivo.",
    goal: "Lei: G0=R0; G1=R1∧¬R0; G2=R2∧¬R0∧¬R1 (grants one-hot) no Dispositivo Vivo.",
    blurb: "Lei: cascata de prio fixa — indice alto cede no Dispositivo Vivo.",
    reward: "Prio3 acende o Dispositivo Vivo",
  },

  "sf.store-fwd": {
    title: "Forward de store-buffer",
    desire: "Loads mais novos podem ler store antigo matching antes do cache no Dispositivo Vivo.",
    goal: "Lei: FWD = ST_V ∧ TAG_EQ (CAM hit no store-buffer) no Dispositivo Vivo.",
    blurb: "Lei: store-forward — loads mais novos espiam o buffer no Dispositivo Vivo.",
    reward: "Store-forward acende o Dispositivo Vivo",
  },
  "sf.fifo-flag": {
    title: "EMPTY/FULL de FIFO",
    desire: "Produtores e consumidores precisam EMPTY/FULL antes de push/pop no Dispositivo Vivo.",
    goal: "Lei: toy 1-deep — EMPTY=¬CNT0, FULL=CNT0 no Dispositivo Vivo.",
    blurb: "Lei: flags de FIFO — nao faca push cheio nem pop vazio no Dispositivo Vivo.",
    reward: "Flags de FIFO acendem o Dispositivo Vivo",
  },
  "sf.jal-link": {
    title: "Endereco link de JAL",
    desire: "Calls salvam o PC de retorno — link = PC+1 quando JAL no Dispositivo Vivo.",
    goal: "Lei: quando JAL, L = PC+1 (toy 2 bits); senao L=0 no Dispositivo Vivo.",
    blurb: "Lei: registrador de link — calls lembram onde retomar no Dispositivo Vivo.",
    reward: "Link JAL acende o Dispositivo Vivo",
  },
  "sf.rotate2": {
    title: "Rotate left 2 bits",
    desire: "Rotate guarda bits — wrap do MSB no LSB no Dispositivo Vivo.",
    goal: "Lei: R=0 → Y=A; R=1 → Y={A0,A1} (rotate left) no Dispositivo Vivo.",
    blurb: "Lei: rotate — bits recirculam no Dispositivo Vivo.",
    reward: "Rotate acende o Dispositivo Vivo",
  },
  "sf.mesi-m": {
    title: "MESI entra Modified",
    desire: "Linha vira Modified so a partir de Exclusive em write local no Dispositivo Vivo.",
    goal: "Lei: M = E ∧ W (write exclusive faz upgrade E→M) no Dispositivo Vivo.",
    blurb: "Lei: MESI M — ownership sujo no Dispositivo Vivo.",
    reward: "MESI M acende o Dispositivo Vivo",
  },
  "sf.cla-cout": {
    title: "Carry-out CLA",
    desire: "Carry paralelo — Cout de G, P, Cin sem ripple pelo full adder no Dispositivo Vivo.",
    goal: "Lei: Cout = G ∨ (P ∧ Cin) no Dispositivo Vivo.",
    blurb: "Lei: CLA Cout — carry sem a cadeia ripple no Dispositivo Vivo.",
    reward: "CLA Cout acende o Dispositivo Vivo",
  },
  "sf.rob-ready": {
    title: "Gate de issue scoreboard",
    desire: "Issue so quando fontes ready e destino nao esta busy no Dispositivo Vivo.",
    goal: "Lei: ISSUE = SRC_RDY ∧ ¬BUSY (gate scoreboard/ROB) no Dispositivo Vivo.",
    blurb: "Lei: gate de issue — nao sobrescreva dest busy no Dispositivo Vivo.",
    reward: "Gate de issue acende o Dispositivo Vivo",
  },

  "sf.tri-read": {
    title: "Leitura de barramento tri-state",
    desire:
      "Pino so dirige quando OE e high — senao o bus pode flutuar ou ser lido no Dispositivo Vivo.",
    goal: "Lei: DRV = OE; Y = D ∧ OE (path de drive habilitado) no Dispositivo Vivo.",
    blurb: "Lei: tri-state — habilite antes de reivindicar o fio no Dispositivo Vivo.",
    reward: "Leitura tri-state acende o Dispositivo Vivo",
  },
  "sf.maj3": {
    title: "Majority de 3 entradas",
    desire: "Voto contra ruido — Y segue a maioria de tres sensores no Dispositivo Vivo.",
    goal: "Lei: Y = AB ∨ BC ∨ CA (majority de A,B,C) no Dispositivo Vivo.",
    blurb: "Lei: majority — sensores redundantes votam no Dispositivo Vivo.",
    reward: "Majority acende o Dispositivo Vivo",
  },
  "sf.wired-or": {
    title: "Rede wired-OR",
    desire: "Qualquer driver assertando vence a rede — wired-OR no Dispositivo Vivo.",
    goal: "Lei: wired-OR Y = A ∨ B (qualquer assert acende a rede) no Dispositivo Vivo.",
    blurb: "Lei: wired-OR — qualquer lado pode assertar a rede no Dispositivo Vivo.",
    reward: "Wired-OR acende o Dispositivo Vivo",
  },
  "sf.debounce2": {
    title: "Debounce de 2 amostras",
    desire:
      "Botoes bounceiam — aceite press so apos duas amostras high estaveis no Dispositivo Vivo.",
    goal: "Lei: Y = S1 ∧ S0 com amostras sucessivas de A no CLK no Dispositivo Vivo.",
    blurb: "Lei: debounce — estavel duas vezes antes de confiar no press no Dispositivo Vivo.",
    reward: "Debounce acende o Dispositivo Vivo",
  },
  "sf.jk-tog": {
    title: "Modo toggle JK",
    desire: "J=K=1 transforma JK em T flip-flop — toggle a cada clock no Dispositivo Vivo.",
    goal: "Lei: com J=K=1, Q ← ¬Q no rising CLK; J=K=0 segura no Dispositivo Vivo.",
    blurb: "Lei: JK 11 — toggle deliberado no Dispositivo Vivo.",
    reward: "Toggle JK acende o Dispositivo Vivo",
  },
  "sf.sr-hold": {
    title: "Hold de latch SR",
    desire: "NORs cruzados lembram — S seta, R reseta, 00 segura no Dispositivo Vivo.",
    goal: "Lei: NOR SR — S=1⇒Q=1, R=1⇒Q=0, S=R=0 segura; proiba S=R=1 no Dispositivo Vivo.",
    blurb: "Lei: hold SR — o primeiro bit de memoria no Dispositivo Vivo.",
    reward: "Latch SR acende o Dispositivo Vivo",
  },
  "sf.uart-bit": {
    title: "Bit serial UART",
    desire: "Um bit por vez — SHIFT avanca o shift register UART no Dispositivo Vivo.",
    goal: "Lei: em SHIFT∧CLK, SOUT recebe o proximo bit DIN da cadeia no Dispositivo Vivo.",
    blurb: "Lei: bit UART — tempo serial e um shift register no Dispositivo Vivo.",
    reward: "Bit UART acende o Dispositivo Vivo",
  },

  "sf.beat-two": {
    title: "Par de batida handshake",
    desire: "Nomeie a batida de transfer e o bus quieto — FIRE e IDLE no Dispositivo Vivo.",
    goal: "Lei: FIRE = V ∧ R; IDLE = ¬(V ∨ R) no Dispositivo Vivo.",
    blurb: "Lei: par de batida — transfer vs bus quieto no Dispositivo Vivo.",
    reward: "Par de batida acende o Dispositivo Vivo",
  },
  "sf.async-rst": {
    title: "Flop com reset async",
    desire: "Power-on e falhas precisam de clear async que bate o clock no Dispositivo Vivo.",
    goal: "Lei: RSTn=0 ⇒ Q=0; senao Q←D no rising CLK no Dispositivo Vivo.",
    blurb: "Lei: reset async — limpe agora, sincronize o release no Dispositivo Vivo.",
    reward: "Reset async acende o Dispositivo Vivo",
  },
  "sf.por-sync": {
    title: "Sync de release POR",
    desire: "Nao rode logica ate o reset ter sido sincronizado high no Dispositivo Vivo.",
    goal: "Lei: RUN segue PORn por cadeia 2-FF no CLK no Dispositivo Vivo.",
    blurb: "Lei: sync POR — boot so apos release limpo no Dispositivo Vivo.",
    reward: "Sync POR acende o Dispositivo Vivo",
  },
  "sf.oai21": {
    title: "Porta complexa OAI21",
    desire: "OR depois AND-invert em um estagio — densidade OAI dual de AOI no Dispositivo Vivo.",
    goal: "Lei: OAI21 — Y = ¬((A ∨ B) ∧ C) no Dispositivo Vivo.",
    blurb: "Lei: OAI21 — densidade OR-AND-invert no Dispositivo Vivo.",
    reward: "OAI21 acende o Dispositivo Vivo",
  },
  "sf.tg-en": {
    title: "Enable de transmission gate",
    desire: "Pass transistors precisam de enable — modele Y = D ∧ EN no Dispositivo Vivo.",
    goal: "Lei: path pass habilitado Y = D ∧ EN no Dispositivo Vivo (TG completa precisa EN e ¬EN).",
    blurb: "Lei: enable TG — passe so quando habilitado no Dispositivo Vivo.",
    reward: "Enable TG acende o Dispositivo Vivo",
  },
  "sf.demux14": {
    title: "Demux 1:4",
    desire: "Um bit de dado vai para exatamente um de quatro destinos no Dispositivo Vivo.",
    goal: "Lei: demux 1:4 — Yi = D ∧ one-hot(S1S0=i) no Dispositivo Vivo.",
    blurb: "Lei: arvore demux — uma fonte, muitas lanes gated no Dispositivo Vivo.",
    reward: "DEMUX14 acende o Dispositivo Vivo",
  },
  "sf.irq-mask": {
    title: "Mascara de enable IRQ",
    desire: "Interrupts disparam so quando o bit enable permite no Dispositivo Vivo.",
    goal: "Lei: TAKE = IRQ ∧ IE (request de interrupt mascarado) no Dispositivo Vivo.",
    blurb: "Lei: mascara IRQ — software porta requests de hardware no Dispositivo Vivo.",
    reward: "Mascara IRQ acende o Dispositivo Vivo",
  },

  "sf.sub-bin": {
    title: "Subtracao 1 bit",
    desire: "Subtracao e soma com borrow — diferenca e borrow out no Dispositivo Vivo.",
    goal: "Lei: D = A ⊕ B, BO = ¬A ∧ B (half-subtract 1 bit) no Dispositivo Vivo.",
    blurb: "Lei: subtracao — diferenca encontra borrow no Dispositivo Vivo.",
    reward: "Subtracao acende o Dispositivo Vivo",
  },
  "sf.eq-w2": {
    title: "Igualdade 2 bits",
    desire: "BEQ largo precisa de cada bit igual — AND de XNORs no Dispositivo Vivo.",
    goal: "Lei: EQ = (A0 ⊙ B0) ∧ (A1 ⊙ B1) no Dispositivo Vivo.",
    blurb: "Lei: EQ larga — todos os bits concordam no Dispositivo Vivo.",
    reward: "EQ larga acende o Dispositivo Vivo",
  },
  "sf.jalr-base": {
    title: "Alvo base JALR",
    desire:
      "Calls indiretos saltam para base em registrador — porte o alvo com JALR no Dispositivo Vivo.",
    goal: "Lei: quando JALR, T = base; senao T = 0 (toy, imm=0) no Dispositivo Vivo.",
    blurb: "Lei: JALR — PC vira um registrador no Dispositivo Vivo.",
    reward: "Alvo JALR acende o Dispositivo Vivo",
  },
  "sf.lui-hi": {
    title: "Place high de LUI",
    desire: "LUI escreve immediate na metade high e zera a low no Dispositivo Vivo.",
    goal: "Lei: quando LUI, HI = IMM e LO = 0 no Dispositivo Vivo.",
    blurb: "Lei: LUI — coloque o immediate superior no Dispositivo Vivo.",
    reward: "Place LUI acende o Dispositivo Vivo",
  },
  "sf.load-al": {
    title: "Check de alinhamento de load",
    desire: "Loads word trapam em enderecos impares — gate de align no Dispositivo Vivo.",
    goal: "Lei: OK = ¬(WORD ∧ A0) (acesso word precisa endereco par) no Dispositivo Vivo.",
    blurb: "Lei: align — largura encontra LSBs do endereco no Dispositivo Vivo.",
    reward: "Check de align acende o Dispositivo Vivo",
  },
  "sf.cache-repl": {
    title: "Necessidade de vitima de cache",
    desire: "Miss em set cheio precisa de vitima — enable de replace no Dispositivo Vivo.",
    goal: "Lei: VICT = MISS ∧ ¬FREE (precisa evict quando nao ha linha livre) no Dispositivo Vivo.",
    blurb: "Lei: vitima — sets cheios expulsam no miss no Dispositivo Vivo.",
    reward: "Necessidade de vitima acende o Dispositivo Vivo",
  },
  "sf.fwd-ab": {
    title: "Enables de forward dual-port",
    desire:
      "rs1 e rs2 podem ambos precisar do dado EX — enables de forward independentes no Dispositivo Vivo.",
    goal: "Lei: FA=HA, FB=HB, ANY=HA∨HB (hazard por porta → forward) no Dispositivo Vivo.",
    blurb: "Lei: forward dual — cada porta fonte decide no Dispositivo Vivo.",
    reward: "Forward dual acende o Dispositivo Vivo",
  },

  "sf.barrel2": {
    title: "Estagio barrel 2 bits",
    desire:
      "Amount de shift variavel — camadas de mux implementam um barrel miniatura no Dispositivo Vivo.",
    goal: "Lei: barrel 2 bits — S seleciona passa vs estagio left/right no Dispositivo Vivo.",
    blurb: "Lei: barrel — estagios mux log deslocam pelo amount no Dispositivo Vivo.",
    reward: "Estagio barrel acende o Dispositivo Vivo",
  },
  "sf.auipc": {
    title: "Bit de soma AUIPC",
    desire: "AUIPC forma enderecos PC-relativos — some upper imm ao PC no Dispositivo Vivo.",
    goal: "Lei: bit toy AUIPC — quando AU, Y = PC ⊕ IMM (bit de soma sem carry) no Dispositivo Vivo.",
    blurb: "Lei: AUIPC — PC mais immediate superior no Dispositivo Vivo.",
    reward: "AUIPC acende o Dispositivo Vivo",
  },
  "sf.kill-f": {
    title: "Kill de fetch no take",
    desire: "Branch taken tem que squash a instrucao wrong-path em F no Dispositivo Vivo.",
    goal: "Lei: KILL = TAKE ∧ F_V (invalide fetch ao redirecionar) no Dispositivo Vivo.",
    blurb: "Lei: kill F — fetch do wrong-path morre no Dispositivo Vivo.",
    reward: "Kill F acende o Dispositivo Vivo",
  },
  "sf.haz-raw": {
    title: "Dependencia verdadeira RAW",
    desire:
      "Read-after-write e dependencia verdadeira — read novo precisa de write velho no Dispositivo Vivo.",
    goal: "Lei: RAW = MATCH ∧ OLDER_WR no Dispositivo Vivo.",
    blurb: "Lei: RAW — leitura precisa de write mais velho no Dispositivo Vivo.",
    reward: "Lampada RAW acende o Dispositivo Vivo",
  },
  "sf.haz-waw": {
    title: "Dependencia de saida WAW",
    desire: "Dois writes no mesmo rd correm — WAW e dependencia de saida no Dispositivo Vivo.",
    goal: "Lei: WAW = SAME_RD ∧ BOTH_WR no Dispositivo Vivo.",
    blurb: "Lei: WAW — dois writers, um nome arquitetural no Dispositivo Vivo.",
    reward: "Lampada WAW acende o Dispositivo Vivo",
  },
  "sf.br-flush": {
    title: "Flush de mispredict de branch",
    desire: "Mispredict limpa ops wrong-path mais novas ainda no pipe no Dispositivo Vivo.",
    goal: "Lei: FLUSH = MISP ∧ IN_PIPE no Dispositivo Vivo.",
    blurb: "Lei: flush — apague o wrong path no Dispositivo Vivo.",
    reward: "Flush de branch acende o Dispositivo Vivo",
  },
  "sf.clk-en": {
    title: "Clock enable de registrador",
    desire: "Segure estado sem gated clock tree — EN faz mux D vs Q no Dispositivo Vivo.",
    goal: "Lei: no CLK, Q ← EN ? D : Q (clock enable) no Dispositivo Vivo.",
    blurb: "Lei: clock enable — segure sem cortar CLK no Dispositivo Vivo.",
    reward: "Clock enable acende o Dispositivo Vivo",
  },
  "sf.store-sz": {
    title: "Enables de byte por tamanho de store",
    desire: "sb/sh/sw acendem lanes diferentes — size decodifica enables no Dispositivo Vivo.",
    goal: "Lei: com WE, SB→B0; SH→B0 e B1 (half toy) no Dispositivo Vivo.",
    blurb: "Lei: tamanho de store — largura vira byte enables no Dispositivo Vivo.",
    reward: "Tamanho de store acende o Dispositivo Vivo",
  },

  "sf.axi-fire": {
    title: "Fire de batida addr AXI",
    desire:
      "Batidas de endereco AXI ainda usam ready/valid — FIRE quando ambos assertam no Dispositivo Vivo.",
    goal: "Lei: FIRE = AV ∧ AR (batida addr AXI VALID∧READY) no Dispositivo Vivo.",
    blurb: "Lei: batida AXI — mesmo handshake, canais nomeados no Dispositivo Vivo.",
    reward: "Fire AXI acende o Dispositivo Vivo",
  },
  "sf.credit-ret": {
    title: "Pulso de retorno de credito",
    desire: "Downstream libera um slot — devolva um token de credito no Dispositivo Vivo.",
    goal: "Lei: INC = RET (credit++ no retorno; NZ e status nao-zero) no Dispositivo Vivo.",
    blurb: "Lei: retorno de credito — reabasteca o orcamento de envio no Dispositivo Vivo.",
    reward: "Retorno de credito acende o Dispositivo Vivo",
  },
  "sf.skid-full": {
    title: "Ocupacao FULL de skid",
    desire:
      "Slot elastico ocupado e nao drenando — FULL faz backpressure upstream no Dispositivo Vivo.",
    goal: "Lei: FULL = HOLD ∧ ¬DRAIN no Dispositivo Vivo.",
    blurb: "Lei: skid FULL — slot elastico ocupado no Dispositivo Vivo.",
    reward: "Skid FULL acende o Dispositivo Vivo",
  },
  "sf.mesi-s": {
    title: "MESI entra Shared",
    desire: "Read remoto de Exclusive compartilha a linha — E rebaixa para S no Dispositivo Vivo.",
    goal: "Lei: S = E ∧ RREM (read remoto em Exclusive → Shared) no Dispositivo Vivo.",
    blurb: "Lei: MESI S — compartilhamento limpo apos read remoto no Dispositivo Vivo.",
    reward: "MESI S acende o Dispositivo Vivo",
  },
  "sf.tlb-hit": {
    title: "Hit de traducao TLB",
    desire: "Match de VPN e inutil se a entrada TLB e invalid no Dispositivo Vivo.",
    goal: "Lei: HIT = VPN_EQ ∧ V (entrada TLB valida) no Dispositivo Vivo.",
    blurb: "Lei: hit TLB — match VPN valido no Dispositivo Vivo.",
    reward: "Hit TLB acende o Dispositivo Vivo",
  },
  "sf.mmio-sel": {
    title: "Select de device MMIO",
    desire: "Stores na janela de device nao podem ir para DRAM — decode MMIO no Dispositivo Vivo.",
    goal: "Lei: DEV = A_HI ∧ ST (endereco high + store → select de device) no Dispositivo Vivo.",
    blurb: "Lei: select MMIO — janela de endereco encontra store no Dispositivo Vivo.",
    reward: "Select MMIO acende o Dispositivo Vivo",
  },
  "sf.fanout2": {
    title: "Orcamento de fanout OK",
    desire:
      "Driver sobrecarregado viola niveis — OK so dentro do orcamento de fanout no Dispositivo Vivo.",
    goal: "Lei: OK = DRV ∧ ¬OVER (dirigindo e nao acima do orcamento) no Dispositivo Vivo.",
    blurb: "Lei: fanout — dirija so o que o orcamento permite no Dispositivo Vivo.",
    reward: "Fanout OK acende o Dispositivo Vivo",
  },

  "sf.gray-bin": {
    title: "Gray para binario",
    desire: "Decode um ponteiro Gray de volta para contagem binaria no Dispositivo Vivo.",
    goal: "Lei: Gray→bin 2 bits — B1=G1, B0=G1⊕G0 no Dispositivo Vivo.",
    blurb: "Lei: decode Gray — recupere a contagem no Dispositivo Vivo.",
    reward: "Decode Gray acende o Dispositivo Vivo",
  },
  "sf.sll2": {
    title: "Shift left logico",
    desire: "SLL multiplica por dois em binario — zero preenche o LSB no Dispositivo Vivo.",
    goal: "Lei: SH=1 → Y={A0,0}; SH=0 → Y=A no Dispositivo Vivo.",
    blurb: "Lei: SLL — deslize left, zero entra no Dispositivo Vivo.",
    reward: "SLL acende o Dispositivo Vivo",
  },
  "sf.srl2": {
    title: "Shift right logico",
    desire: "SRL divide unsigned — zero preenche o MSB no Dispositivo Vivo.",
    goal: "Lei: SH=1 → Y={0,A1}; SH=0 → Y=A no Dispositivo Vivo.",
    blurb: "Lei: SRL — deslize right, zero entra no Dispositivo Vivo.",
    reward: "SRL acende o Dispositivo Vivo",
  },
  "sf.wb-sel3": {
    title: "Select de writeback 3 vias",
    desire: "ALU, MEM ou link PC+4 podem escrever o regfile no Dispositivo Vivo.",
    goal: "Lei: mux WD entre ALU/MEM/PC+4 por S1S0 no Dispositivo Vivo.",
    blurb: "Lei: select WB — tres fontes, um rd no Dispositivo Vivo.",
    reward: "WB sel3 acende o Dispositivo Vivo",
  },
  "sf.pred-t": {
    title: "Gate de predicao taken",
    desire: "Branch prediz taken so se historico e decode concordam no Dispositivo Vivo.",
    goal: "Lei: PRED = BR ∧ HIST (enable predict-taken) no Dispositivo Vivo.",
    blurb: "Lei: pred T — historico vota taken no Dispositivo Vivo.",
    reward: "Pred T acende o Dispositivo Vivo",
  },
  "sf.btb-hit": {
    title: "Hit de alvo BTB",
    desire: "BTB entrega alvo so em match de tag valid no Dispositivo Vivo.",
    goal: "Lei: HIT = TAG_EQ ∧ V (entrada BTB usavel) no Dispositivo Vivo.",
    blurb: "Lei: hit BTB — alvo em cache quando valid no Dispositivo Vivo.",
    reward: "Hit BTB acende o Dispositivo Vivo",
  },
  "sf.ecc-par": {
    title: "Check ECC de paridade",
    desire:
      "Paridade armazenada tem que bater com o dado — XOR pega flip simples no Dispositivo Vivo.",
    goal: "Lei: ERR = D ⊕ P (mismatch de paridade) no Dispositivo Vivo.",
    blurb: "Lei: check de paridade — mismatch significa corrupcao no Dispositivo Vivo.",
    reward: "ECC de paridade acende o Dispositivo Vivo",
  },
  "sf.pte-v": {
    title: "PTE valid legivel",
    desire: "PTE leaf tem que ser valid e legivel antes da traducao no Dispositivo Vivo.",
    goal: "Lei: OK = V ∧ R (pagina valid legivel) no Dispositivo Vivo.",
    blurb: "Lei: gate PTE — valid e legivel antes de usar no Dispositivo Vivo.",
    reward: "Gate PTE acende o Dispositivo Vivo",
  },

  "sf.noc-route": {
    title: "Match de destino NoC",
    desire: "Flit so vira quando destino bate e valid e high no Dispositivo Vivo.",
    goal: "Lei: GO = MATCH ∧ V (hit de rota com flit valid) no Dispositivo Vivo.",
    blurb: "Lei: rota NoC — faça match antes de virar no Dispositivo Vivo.",
    reward: "Rota NoC acende o Dispositivo Vivo",
  },
  "sf.spi-fire": {
    title: "Shift SPI selecionado",
    desire: "SPI so faz shift com chip selecionado — ¬CSn qualifica SCK no Dispositivo Vivo.",
    goal: "Lei: SHIFT = ¬CSn ∧ SCK no Dispositivo Vivo.",
    blurb: "Lei: shift SPI — so clocks selecionados no Dispositivo Vivo.",
    reward: "Fire SPI acende o Dispositivo Vivo",
  },
  "sf.johnson3": {
    title: "Passo de anel Johnson",
    desire: "Contadores twisted ring andam codigo denso no Dispositivo Vivo.",
    goal: "Lei: Johnson 2-FF next — N0=¬Q1, N1=Q0 no Dispositivo Vivo.",
    blurb: "Lei: Johnson — inverta o ultimo estagio no primeiro no Dispositivo Vivo.",
    reward: "Anel Johnson acende o Dispositivo Vivo",
  },
  "sf.series-n": {
    title: "Pull-down series nMOS",
    desire: "Pull-down de NAND e series nMOS — ambos gates high para conduzir no Dispositivo Vivo.",
    goal: "Lei: PD = A ∧ B (path series nMOS conduz) no Dispositivo Vivo.",
    blurb: "Lei: series n — ambos on para sink no Dispositivo Vivo.",
    reward: "Series nMOS acende o Dispositivo Vivo",
  },
  "sf.clk-gate": {
    title: "Clock gate AND",
    desire:
      "Gating da arvore de clock poupa energia — mas glitch dói; modele GCLK=CLK∧EN no Dispositivo Vivo.",
    goal: "Lei: GCLK = CLK ∧ EN (AND; cells integradas preferem latch EN) no Dispositivo Vivo.",
    blurb: "Lei: clock gate — pare a arvore quando idle no Dispositivo Vivo.",
    reward: "Clock gate acende o Dispositivo Vivo",
  },
  "sf.retain-en": {
    title: "Enable de hold de retention",
    desire:
      "Sleep mantem estado no rail de retention — HOLD com save e Vret vivos no Dispositivo Vivo.",
    goal: "Lei: HOLD = SAVE ∧ VRET no Dispositivo Vivo.",
    blurb: "Lei: retention — guarde bits enquanto logica dorme no Dispositivo Vivo.",
    reward: "Retention acende o Dispositivo Vivo",
  },
  "sf.schmitt-t": {
    title: "Limpeza de limiar Schmitt",
    desire:
      "Bordas ruidosas precisam de histerese — OUT so apos limiar high limpo no Dispositivo Vivo.",
    goal: "Lei: OUT = IN ∧ HI (toy: assert so quando passa limiar high) no Dispositivo Vivo.",
    blurb: "Lei: Schmitt — histerese limpa a borda no Dispositivo Vivo.",
    reward: "Schmitt limpo acende o Dispositivo Vivo",
  },
  "sf.csr-we": {
    title: "Enable de write CSR",
    desire: "CSRs so atualizam em op explicita de write CSR no Dispositivo Vivo.",
    goal: "Lei: WOK = CSR ∧ WE (opcode e write enable) no Dispositivo Vivo.",
    blurb: "Lei: write CSR — decode encontra enable no Dispositivo Vivo.",
    reward: "Write CSR acende o Dispositivo Vivo",
  },

  "sf.mret-pc": {
    title: "Restore PC de MRET",
    desire: "Return de trap — MRET carrega MEPC no next PC no Dispositivo Vivo.",
    goal: "Lei: quando MRET, next PC = MEPC (toy 2 bits); senao 0 no Dispositivo Vivo.",
    blurb: "Lei: MRET — volte pelo MEPC no Dispositivo Vivo.",
    reward: "PC MRET acende o Dispositivo Vivo",
  },
  "sf.mie-bit": {
    title: "Gate global MIE",
    desire: "Mesmo IRQs pendentes esperam mstatus.MIE — enable global no Dispositivo Vivo.",
    goal: "Lei: TAKE = MIE ∧ IRQ (enable global de interrupt) no Dispositivo Vivo.",
    blurb: "Lei: MIE — chave mestre de interrupt no Dispositivo Vivo.",
    reward: "Gate MIE acende o Dispositivo Vivo",
  },
  "sf.mepc-sv": {
    title: "Captura MEPC",
    desire: "Na entrada do trap, snapshot do PC com fault em MEPC no Dispositivo Vivo.",
    goal: "Lei: quando TRAP, EPC captura PC (toy 1 bit) no Dispositivo Vivo.",
    blurb: "Lei: MEPC — lembre onde retomar no Dispositivo Vivo.",
    reward: "Captura MEPC acende o Dispositivo Vivo",
  },
  "sf.i2c-ack": {
    title: "ACK de slave I2C",
    desire: "Slaves enderecados puxam SDA low para ACK no Dispositivo Vivo.",
    goal: "Lei: ACK = ADDR ∧ SLV (slave matched reconhece) no Dispositivo Vivo.",
    blurb: "Lei: ACK I2C — slave matched puxa SDA no Dispositivo Vivo.",
    reward: "ACK I2C acende o Dispositivo Vivo",
  },
  "sf.apb-psel": {
    title: "Fase de acesso APB",
    desire: "APB completa quando select e enable estao high no Dispositivo Vivo.",
    goal: "Lei: XFER = PSEL ∧ PENABLE (SETUP depois ACCESS) no Dispositivo Vivo.",
    blurb: "Lei: xfer APB — select depois enable no Dispositivo Vivo.",
    reward: "Xfer APB acende o Dispositivo Vivo",
  },
  "sf.uart-st": {
    title: "Detect start UART",
    desire: "Borda de queda a partir de idle marca o start bit no Dispositivo Vivo.",
    goal: "Lei: START = IDLE ∧ ¬RX (linha cai enquanto idle) no Dispositivo Vivo.",
    blurb: "Lei: start UART — linha idle cai no frame no Dispositivo Vivo.",
    reward: "Start UART acende o Dispositivo Vivo",
  },
  "sf.sra2": {
    title: "Shift right aritmetico",
    desire: "SRA guarda o sinal — MSB copia ao shift right no Dispositivo Vivo.",
    goal: "Lei: SH=1 → Y={A1,A1}; SH=0 → Y=A no Dispositivo Vivo.",
    blurb: "Lei: SRA — deslize right, sinal entra no Dispositivo Vivo.",
    reward: "SRA acende o Dispositivo Vivo",
  },
  "sf.mesi-e": {
    title: "MESI entra Exclusive",
    desire: "Fill limpo e unico instala Exclusive — sozinho e nao dirty no Dispositivo Vivo.",
    goal: "Lei: E = FILL ∧ UNIQ (install limpo unico) no Dispositivo Vivo.",
    blurb: "Lei: MESI E — ownership limpo e unico no Dispositivo Vivo.",
    reward: "MESI E acende o Dispositivo Vivo",
  },

  "sf.ahb-rdy": {
    title: "Done de transferencia AHB",
    desire: "AHB completa um beat quando o slave esta selected e ready no Dispositivo Vivo.",
    goal: "Lei: DONE = HSEL ∧ HREADY no Dispositivo Vivo.",
    blurb: "Lei: done AHB — select encontra ready no Dispositivo Vivo.",
    reward: "Done AHB acende o Dispositivo Vivo",
  },

  "sf.qspi-cs": {
    title: "CS ativo QSPI",
    desire: "Comandos de flash so com CSn low e comando em voo no Dispositivo Vivo.",
    goal: "Lei: ACTIVE = ¬CSn ∧ CMD no Dispositivo Vivo.",
    blurb: "Lei: CS QSPI — janela de comando selecionada no Dispositivo Vivo.",
    reward: "CS QSPI acende o Dispositivo Vivo",
  },

  "sf.tag-way": {
    title: "OR de way set-assoc",
    desire: "Hit set-associative e true se qualquer way bate no Dispositivo Vivo.",
    goal: "Lei: HIT = W0 ∨ W1 (qualquer way tag+valid) no Dispositivo Vivo.",
    blurb: "Lei: hit de way — qualquer way matching ganha no Dispositivo Vivo.",
    reward: "Hit de way acende o Dispositivo Vivo",
  },

  "sf.mshr-a": {
    title: "Alloc MSHR em miss",
    desire: "Miss de cache precisa MSHR livre antes do fill sair no Dispositivo Vivo.",
    goal: "Lei: ALLOC = MISS ∧ FREE (slot de miss outstanding disponivel) no Dispositivo Vivo.",
    blurb: "Lei: alloc MSHR — rastreie misses em voo no Dispositivo Vivo.",
    reward: "Alloc MSHR acende o Dispositivo Vivo",
  },

  "sf.bank-cf": {
    title: "Conflito de bank DRAM",
    desire: "Dois requests concurrentes no mesmo bank serializam no Dispositivo Vivo.",
    goal: "Lei: CONF = A ∧ B (ambos pedem o mesmo bank) no Dispositivo Vivo.",
    blurb: "Lei: conflito de bank — mesmo bank, turnos no Dispositivo Vivo.",
    reward: "Conflito de bank acende o Dispositivo Vivo",
  },

  "sf.por": {
    title: "Release de power-on reset",
    desire: "Reset fica assertado ate rails boas e delay POR terminar no Dispositivo Vivo.",
    goal: "Lei: RST_N = VOK ∧ DLY (release active-low) no Dispositivo Vivo.",
    blurb: "Lei: POR — espere energia limpa antes de rodar no Dispositivo Vivo.",
    reward: "POR acende o Dispositivo Vivo",
  },

  "sf.nmi": {
    title: "Trap armado de NMI",
    desire:
      "Interrupt non-maskable ainda precisa do path NMI armado antes de vetorar no Dispositivo Vivo.",
    goal: "Lei: TRAP = NMI ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: NMI — interrupt mais alto, ainda precisa do fio vivo no Dispositivo Vivo.",
    reward: "NMI acende o Dispositivo Vivo",
  },

  "sf.aoi22": {
    title: "Gate complexa AOI22",
    desire:
      "AOI22 dobra dois pares AND num NOR — complex gate densa de standard-cell no Dispositivo Vivo.",
    goal: "Lei: Y = ¬((A ∧ B) ∨ (C ∧ D)) no Dispositivo Vivo.",
    blurb: "Lei: AOI22 — AND-OR-INVERT numa cell no Dispositivo Vivo.",
    reward: "AOI22 acende o Dispositivo Vivo",
  },

  "sf.lvds": {
    title: "Enable de par LVDS",
    desire:
      "Transmissor LVDS so swinga o par quando enabled e o path do par esta selected no Dispositivo Vivo.",
    goal: "Lei: DIFF = EN ∧ PAIR no Dispositivo Vivo.",
    blurb: "Lei: LVDS — dirija o par so quando armado no Dispositivo Vivo.",
    reward: "LVDS acende o Dispositivo Vivo",
  },

  "sf.pmp-en": {
    title: "Hit de regiao PMP",
    desire:
      "Regra PMP so restringe acesso quando a regiao bate e a entry esta enabled no Dispositivo Vivo.",
    goal: "Lei: HIT = MATCH ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: PMP — so regioes armadas policiam o bus no Dispositivo Vivo.",
    reward: "PMP acende o Dispositivo Vivo",
  },

  "sf.ham-sy": {
    title: "Syndrome Hamming any",
    desire:
      "Qualquer bit de syndrome Hamming nao-zero significa que a word nao checa limpa no Dispositivo Vivo.",
    goal: "Lei: ERR = S0 ∨ S1 (OR-reduce do syndrome) no Dispositivo Vivo.",
    blurb: "Lei: syndrome any — nao-zero significa algo quebrou no Dispositivo Vivo.",
    reward: "Syndrome Hamming acende o Dispositivo Vivo",
  },

  "sf.meip": {
    title: "MEIP external machine",
    desire:
      "External interrupts machine do PLIC so entram quando MEIP esta pending e MIE desmascara no Dispositivo Vivo.",
    goal: "Lei: IRQ = MEIP ∧ MIE no Dispositivo Vivo.",
    blurb: "Lei: MEIP — external machine pending, ainda precisa MIE no Dispositivo Vivo.",
    reward: "MEIP acende o Dispositivo Vivo",
  },

  "sf.gray-f": {
    title: "Flag full Gray FIFO",
    desire:
      "Async FIFO full e quando ponteiros gray write/read batem exceto o par MSB que marca wrap no Dispositivo Vivo.",
    goal: "Lei: FULL = WEQ ∧ MSB no Dispositivo Vivo.",
    blurb: "Lei: gray full — iguais depois que bits de wrap flipam no Dispositivo Vivo.",
    reward: "Gray full acende o Dispositivo Vivo",
  },

  "sf.bus-h": {
    title: "Bus-hold em float",
    desire: "Keeper de bus-hold so luta leakage enquanto o net esta undriven no Dispositivo Vivo.",
    goal: "Lei: HOLD = KE ∧ Z no Dispositivo Vivo.",
    blurb: "Lei: bus hold — lembre o ultimo nivel so enquanto floating no Dispositivo Vivo.",
    reward: "Bus hold acende o Dispositivo Vivo",
  },

  "sf.ld-use": {
    title: "Fire de stall load-use",
    desire:
      "Load seguido de consumidor imediato tem que stall um ciclo quando forwarding nao cobre EX no Dispositivo Vivo.",
    goal: "Lei: STALL = LOAD ∧ USE no Dispositivo Vivo.",
    blurb: "Lei: load-use — a proxima instr ainda nao pode comer o load no Dispositivo Vivo.",
    reward: "Load-use acende o Dispositivo Vivo",
  },

  "sf.pwm-f": {
    title: "Fire de saida PWM",
    desire:
      "PWM fica high enquanto o contador esta sob o setpoint de duty e o canal esta enabled no Dispositivo Vivo.",
    goal: "Lei: PWM = LT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: fire PWM — high sob o duty, so quando armado no Dispositivo Vivo.",
    reward: "Fire PWM acende o Dispositivo Vivo",
  },

  "sf.w-last": {
    title: "Fim de beat AXI WLAST",
    desire:
      "O ultimo beat de write data so e aceito quando WVALID e WLAST estao true no Dispositivo Vivo.",
    goal: "Lei: END = WVALID ∧ WLAST no Dispositivo Vivo.",
    blurb: "Lei: WLAST — marque o ultimo beat de write data no Dispositivo Vivo.",
    reward: "WLAST acende o Dispositivo Vivo",
  },

  "sf.aw-fire": {
    title: "Fire de endereco AXI AW",
    desire:
      "Transfer de endereco de write dispara quando AWVALID encontra AWREADY no Dispositivo Vivo.",
    goal: "Lei: AW = AWVALID ∧ AWREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI AW — passe o endereco de write no Dispositivo Vivo.",
    reward: "AW fire acende o Dispositivo Vivo",
  },

  "sf.wstrb": {
    title: "Enable de byte AXI WSTRB",
    desire:
      "Strobes de write so importam em beat W vivo — BE arma quando WSTRB e WVALID concordam no Dispositivo Vivo.",
    goal: "Lei: BE = WSTRB ∧ WVALID no Dispositivo Vivo.",
    blurb: "Lei: WSTRB — so beats vivos carregam byte enables no Dispositivo Vivo.",
    reward: "WSTRB acende o Dispositivo Vivo",
  },

  "sf.bimod": {
    title: "Predicao taken bimodal",
    desire:
      "Preditor bimodal toma o branch quando o contador saturante esta alto e o fetch e branch no Dispositivo Vivo.",
    goal: "Lei: TK = SAT ∧ BR no Dispositivo Vivo.",
    blurb: "Lei: bimodal — contadores saturantes votam taken no Dispositivo Vivo.",
    reward: "Bimodal acende o Dispositivo Vivo",
  },

  "sf.vih": {
    title: "Limiar alto VIH atingido",
    desire: "Input le como high solido so quando VIN esta em ou acima de VIH no Dispositivo Vivo.",
    goal: "Lei: HI = VIN ∧ VIH no Dispositivo Vivo.",
    blurb: "Lei: VIH — input high so e legal acima do limiar no Dispositivo Vivo.",
    reward: "VIH acende o Dispositivo Vivo",
  },

  "sf.mesi-i": {
    title: "MESI entra Invalid",
    desire: "Invalidate de coerencia joga linha presente para Invalid no Dispositivo Vivo.",
    goal: "Lei: I = INV ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: MESI-I — invalide um hit e a linha some no Dispositivo Vivo.",
    reward: "MESI-I acende o Dispositivo Vivo",
  },

  "sf.awlen": {
    title: "Latch de AXI AWLEN",
    desire:
      "Comprimento de burst e capturado quando AW dispara com AWLEN nonzero no Dispositivo Vivo.",
    goal: "Lei: N = LEN ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: AWLEN — comprimento so trava em AW vivo no Dispositivo Vivo.",
    reward: "AWLEN acende o Dispositivo Vivo",
  },

  "sf.illegal": {
    title: "Trap de instrucao ilegal",
    desire:
      "Opcode indecodificavel ou proibido sobe illegal-instruction quando o decoder marca BAD no Dispositivo Vivo.",
    goal: "Lei: ILL = BAD ∧ DEC no Dispositivo Vivo.",
    blurb: "Lei: ilegal — decode ruim significa trap, nao skip silencioso no Dispositivo Vivo.",
    reward: "Illegal acende o Dispositivo Vivo",
  },

  "sf.tl-d": {
    title: "Fire do canal TileLink D",
    desire: "Response TileLink D transfere quando DVALID encontra DREADY no Dispositivo Vivo.",
    goal: "Lei: D = DVALID ∧ DREADY no Dispositivo Vivo.",
    blurb: "Lei: TileLink D — canal de response dispara em valid/ready no Dispositivo Vivo.",
    reward: "TileLink D acende o Dispositivo Vivo",
  },

  "sf.tage": {
    title: "Predicao tagged TAGE",
    desire:
      "TAGE prediz taken quando tabela tagged de historia geometrica da hit em branch no Dispositivo Vivo.",
    goal: "Lei: TK = TAG ∧ BR no Dispositivo Vivo.",
    blurb: "Lei: TAGE — historia longa tagged vota taken no Dispositivo Vivo.",
    reward: "TAGE acende o Dispositivo Vivo",
  },

  "sf.prio": {
    title: "Primeiro hit de case priority",
    desire:
      "Case priority seleciona o primeiro arm matching so quando aquele hit esta habilitado no Dispositivo Vivo.",
    goal: "Lei: SEL = HIT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: priority — primeiro hit habilitado vence o case no Dispositivo Vivo.",
    reward: "Priority acende o Dispositivo Vivo",
  },

  "sf.ratio": {
    title: "Briga de logica ratioed",
    desire:
      "Logica ratioed so chega em low valido quando o pull-down vence o pull-up fraco no Dispositivo Vivo.",
    goal: "Lei: OK = PD ∧ PU no Dispositivo Vivo.",
    blurb: "Lei: ratioed — o caminho forte tem que bater a carga fraca no Dispositivo Vivo.",
    reward: "Ratioed acende o Dispositivo Vivo",
  },

  "sf.safe-f": {
    title: "Recovery de FSM safe",
    desire:
      "FSM safe forca recovery quando encoding ilegal e detectado e safety esta ligada no Dispositivo Vivo.",
    goal: "Lei: SAFE = BAD ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: FSM safe — ilegal mais enable recupera no Dispositivo Vivo.",
    reward: "Safe FSM acende o Dispositivo Vivo",
  },

  "sf.minp": {
    title: "Periodo minimo de clock",
    desire:
      "Periodo minimo e definido quando clock-to-Q e logica combo consomem tempo no Dispositivo Vivo.",
    goal: "Lei: TMIN = TCO ∧ LOGIC no Dispositivo Vivo.",
    blurb: "Lei: periodo minimo — Tco mais logica definem o piso no Dispositivo Vivo.",
    reward: "Min period acende o Dispositivo Vivo",
  },

  "sf.moesi-o": {
    title: "MOESI entra Owned",
    desire:
      "Owned segura linha dirty que tambem e shared — DIRTY e SHARE juntos no Dispositivo Vivo.",
    goal: "Lei: O = DIRTY ∧ SHARE no Dispositivo Vivo.",
    blurb: "Lei: MOESI-O — dirty e shared e Owned no Dispositivo Vivo.",
    reward: "MOESI-O acende o Dispositivo Vivo",
  },

  "sf.priv-s": {
    title: "Gate de privilegio modo S",
    desire: "CSR ou op nivel-S so e permitido quando privilegio atual e S no Dispositivo Vivo.",
    goal: "Lei: OK = NEED ∧ S no Dispositivo Vivo.",
    blurb: "Lei: priv-S — ops de supervisor precisam de modo S no Dispositivo Vivo.",
    reward: "Priv-S acende o Dispositivo Vivo",
  },

  "sf.elmore": {
    title: "Delay RC Elmore",
    desire:
      "Delay do fio cresce quando resistencia e capacitancia estao presentes no Dispositivo Vivo.",
    goal: "Lei: D = R ∧ C no Dispositivo Vivo.",
    blurb: "Lei: Elmore — delay cresce com R e C no Dispositivo Vivo.",
    reward: "Elmore acende o Dispositivo Vivo",
  },

  "sf.axi-b": {
    title: "Fire de response AXI B",
    desire: "Write response transfere quando BVALID encontra BREADY no Dispositivo Vivo.",
    goal: "Lei: B = BVALID ∧ BREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI B — write response dispara em valid e ready no Dispositivo Vivo.",
    reward: "AXI B acende o Dispositivo Vivo",
  },

  "sf.rob-f": {
    title: "Stall de ROB cheio",
    desire: "Dispatch stall quando uop novo precisa de slot e ROB esta cheio no Dispositivo Vivo.",
    goal: "Lei: STALL = DISP ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: ROB cheio — dispatch stall quando ROB esta cheio no Dispositivo Vivo.",
    reward: "ROB cheio acende o Dispositivo Vivo",
  },

  "sf.consen": {
    title: "Termo do teorema do consensus",
    desire: "De XY e X'Y o teorema do consensus gera o termo Y no Dispositivo Vivo.",
    goal: "Lei: Y = XY ∧ X'Y → Y no Dispositivo Vivo.",
    blurb: "Lei: consensus — XY e X'Y concordam em Y no Dispositivo Vivo.",
    reward: "Consensus acende o Dispositivo Vivo",
  },

  "sf.casex": {
    title: "Match casex com wildcard X",
    desire: "Arm casex acerta quando o pattern bate e bits X sao wildcards no Dispositivo Vivo.",
    goal: "Lei: HIT = PAT ∧ X no Dispositivo Vivo.",
    blurb: "Lei: casex — bits X fazem wild-match no pattern no Dispositivo Vivo.",
    reward: "Casex acende o Dispositivo Vivo",
  },

  "sf.axi-w": {
    title: "Fire de data AXI W",
    desire: "Beat de write data transfere quando WVALID encontra WREADY no Dispositivo Vivo.",
    goal: "Lei: W = WVALID ∧ WREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI W — write data dispara em valid e ready no Dispositivo Vivo.",
    reward: "AXI W acende o Dispositivo Vivo",
  },
  "sf.axi-aw": {
    title: "Fire de address AXI AW",
    desire: "Write address transfere quando AWVALID encontra AWREADY no Dispositivo Vivo.",
    goal: "Lei: AW = AWVALID ∧ AWREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI AW — write address dispara em valid e ready no Dispositivo Vivo.",
    reward: "AXI AW acende o Dispositivo Vivo",
  },
  "sf.tl-b": {
    title: "Fire do canal B TileLink",
    desire: "Probe TileLink B transfere quando BVALID encontra BREADY no Dispositivo Vivo.",
    goal: "Lei: B = BVALID ∧ BREADY no Dispositivo Vivo.",
    blurb: "Lei: TileLink B — probe dispara em valid e ready no Dispositivo Vivo.",
    reward: "TileLink B acende o Dispositivo Vivo",
  },
  "sf.tl-e": {
    title: "Fire de grant-ack TileLink E",
    desire: "Grant-ack TileLink E transfere quando EVALID encontra EREADY no Dispositivo Vivo.",
    goal: "Lei: E = EVALID ∧ EREADY no Dispositivo Vivo.",
    blurb: "Lei: TileLink E — grant-ack dispara em valid e ready no Dispositivo Vivo.",
    reward: "TileLink E acende o Dispositivo Vivo",
  },
  "sf.chi-dat": {
    title: "CHI DAT com credit",
    desire: "Flit de data CHI so avanca quando o receiver tem credit de data no Dispositivo Vivo.",
    goal: "Lei: GO = DAT ∧ CRED no Dispositivo Vivo.",
    blurb: "Lei: CHI DAT — data mais credit avanca no Dispositivo Vivo.",
    reward: "CHI DAT acende o Dispositivo Vivo",
  },
  "sf.chi-rsp": {
    title: "CHI RSP com credit",
    desire:
      "Flit de response CHI so avanca quando o receiver tem credit de response no Dispositivo Vivo.",
    goal: "Lei: GO = RSP ∧ CRED no Dispositivo Vivo.",
    blurb: "Lei: CHI RSP — response mais credit avanca no Dispositivo Vivo.",
    reward: "CHI RSP acende o Dispositivo Vivo",
  },
  "sf.wlast": {
    title: "WLAST termina burst",
    desire: "Burst de write completa quando beat W com WLAST dispara no Dispositivo Vivo.",
    goal: "Lei: DONE = W ∧ LAST no Dispositivo Vivo.",
    blurb: "Lei: WLAST — ultimo beat de write termina o burst no Dispositivo Vivo.",
    reward: "WLAST acende o Dispositivo Vivo",
  },
  "sf.rlast": {
    title: "RLAST termina burst",
    desire: "Burst de read completa quando beat R com RLAST dispara no Dispositivo Vivo.",
    goal: "Lei: DONE = R ∧ LAST no Dispositivo Vivo.",
    blurb: "Lei: RLAST — ultimo beat de read termina o burst no Dispositivo Vivo.",
    reward: "RLAST acende o Dispositivo Vivo",
  },
  "sf.uif": {
    title: "Conflito de unique if",
    desire:
      "Unique if e violado quando duas branches podem ser true ao mesmo tempo no Dispositivo Vivo.",
    goal: "Lei: BAD = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: unique if — duas branches true conflitam no Dispositivo Vivo.",
    reward: "Unique if acende o Dispositivo Vivo",
  },
  "sf.pif": {
    title: "Priority if first hit",
    desire: "Priority if pega a primeira branch true quando enable esta on no Dispositivo Vivo.",
    goal: "Lei: HIT = FIRST ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: priority if — primeira branch true vence no Dispositivo Vivo.",
    reward: "Priority if acende o Dispositivo Vivo",
  },
  "sf.infl": {
    title: "Latch inferido de if",
    desire: "If incompleto em combo infere latch quando um path falta no Dispositivo Vivo.",
    goal: "Lei: LAT = IF ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: latch inferido — if incompleto segura valor previo no Dispositivo Vivo.",
    reward: "Latch inferido acende o Dispositivo Vivo",
  },
  "sf.block": {
    title: "Assign blocking agora",
    desire: "Assign blocking = atualiza na hora no mesmo bloco sequencial no Dispositivo Vivo.",
    goal: "Lei: NOW = SEQ ∧ SAME no Dispositivo Vivo.",
    blurb: "Lei: blocking — = atualiza na hora no bloco no Dispositivo Vivo.",
    reward: "Blocking acende o Dispositivo Vivo",
  },
  "sf.nba": {
    title: "Assign nonblocking depois",
    desire: "Assign nonblocking <= agenda update depois da regiao ativa no Dispositivo Vivo.",
    goal: "Lei: Q = CLK ∧ D no Dispositivo Vivo.",
    blurb: "Lei: NBA — <= atualiza depois da regiao ativa no Dispositivo Vivo.",
    reward: "NBA acende o Dispositivo Vivo",
  },
  "sf.alwc": {
    title: "always_comb completo",
    desire:
      "always_comb fica limpo quando sensitivity e automatica e todo path assigna no Dispositivo Vivo.",
    goal: "Lei: OK = SENS ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: always_comb — combo completo com sensitivity auto no Dispositivo Vivo.",
    reward: "always_comb acende o Dispositivo Vivo",
  },
  "sf.genv": {
    title: "Loop generate com genvar",
    desire: "Generate for-loop elabora N instancias quando genvar itera no Dispositivo Vivo.",
    goal: "Lei: OK = GEN ∧ N no Dispositivo Vivo.",
    blurb: "Lei: genvar — loop generate elabora N copias no Dispositivo Vivo.",
    reward: "genvar acende o Dispositivo Vivo",
  },
  "sf.shannon": {
    title: "Cofator da expansao de Shannon",
    desire: "F expande como X·F(X=1) quando o cofator positivo e selecionado no Dispositivo Vivo.",
    goal: "Lei: F = X ∧ F(X=1) no Dispositivo Vivo.",
    blurb: "Lei: Shannon — expanda F no cofator da variavel no Dispositivo Vivo.",
    reward: "Shannon acende o Dispositivo Vivo",
  },
  "sf.quine": {
    title: "Implicant primo de Quine",
    desire:
      "Dois minterms adjacentes viram implicant primo quando ambos estao ON no Dispositivo Vivo.",
    goal: "Lei: PI = M1 ∧ M2 no Dispositivo Vivo.",
    blurb: "Lei: Quine — minterms ON adjacentes viram primo no Dispositivo Vivo.",
    reward: "Quine acende o Dispositivo Vivo",
  },
  "sf.absorb": {
    title: "Lei de absorption",
    desire: "A ∨ AB colapsa para A quando absorption aplica no Dispositivo Vivo.",
    goal: "Lei: Y = A ∨ AB → A no Dispositivo Vivo.",
    blurb: "Lei: absorb — A ou AB e so A no Dispositivo Vivo.",
    reward: "Absorb acende o Dispositivo Vivo",
  },
  "sf.distrib": {
    title: "Fator distributivo",
    desire: "A fatora sobre um OR quando A∧(B∨C) e montado no Dispositivo Vivo.",
    goal: "Lei: Y = A ∧ (B ∨ C) no Dispositivo Vivo.",
    blurb: "Lei: distribute — AND fatora sobre OR no Dispositivo Vivo.",
    reward: "Distribute acende o Dispositivo Vivo",
  },
  "sf.dmorg": {
    title: "Forma NAND de DeMorgan",
    desire: "(A∨B)' e igual a A-bar∧B' quando DeMorgan empurra a barra no Dispositivo Vivo.",
    goal: "Lei: Y = A-bar ∧ B' no Dispositivo Vivo.",
    blurb: "Lei: DeMorgan — OR sob barra vira AND de barras no Dispositivo Vivo.",
    reward: "DeMorgan acende o Dispositivo Vivo",
  },
  "sf.dual": {
    title: "Dual booleano",
    desire:
      "O dual de uma expressao AND e uma forma OR quando 0/1 e ∧/∨ trocam no Dispositivo Vivo.",
    goal: "Lei: OR = AND ∧ SWAP no Dispositivo Vivo.",
    blurb: "Lei: dual — troca AND/OR e constantes no Dispositivo Vivo.",
    reward: "Dual acende o Dispositivo Vivo",
  },
  "sf.unate": {
    title: "Funcao unate monotona",
    desire:
      "F e unate numa variavel quando e monotona (positiva ou negativa) nela no Dispositivo Vivo.",
    goal: "Lei: U = F ∧ MONO no Dispositivo Vivo.",
    blurb: "Lei: unate — monotona na variavel no Dispositivo Vivo.",
    reward: "Unate acende o Dispositivo Vivo",
  },
  "sf.iq-e": {
    title: "Idle de IQ vazio",
    desire: "Scheduler nao emite quando procura trabalho e IQ esta vazio no Dispositivo Vivo.",
    goal: "Lei: IDLE = SCHED ∧ EMPTY no Dispositivo Vivo.",
    blurb: "Lei: IQ vazio — scheduler fica idle quando IQ esta vazio no Dispositivo Vivo.",
    reward: "IQ vazio acende o Dispositivo Vivo",
  },
  "sf.lsq-f": {
    title: "Stall de LSQ cheio",
    desire:
      "Mem dispatch stall quando load/store precisa de entrada e LSQ esta cheio no Dispositivo Vivo.",
    goal: "Lei: STALL = MEM ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: LSQ cheio — mem dispatch stall quando LSQ esta cheio no Dispositivo Vivo.",
    reward: "LSQ cheio acende o Dispositivo Vivo",
  },
  "sf.st-fwd": {
    title: "Forward store-to-load",
    desire:
      "Load pega data de store mais novo quando address bate store mais velho no LSQ no Dispositivo Vivo.",
    goal: "Lei: FWD = LD ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: store forward — load mais match de address faz forward no Dispositivo Vivo.",
    reward: "Store forward acende o Dispositivo Vivo",
  },
  "sf.ld-kill": {
    title: "Kill de load por violacao de ordem",
    desire:
      "Load especulativo e morto quando store mais velho descoberto viola ordem no Dispositivo Vivo.",
    goal: "Lei: KILL = LD ∧ VIOL no Dispositivo Vivo.",
    blurb: "Lei: load kill — load mais violacao de ordem mata no Dispositivo Vivo.",
    reward: "Load kill acende o Dispositivo Vivo",
  },
  "sf.tage-a": {
    title: "Allocate de entrada TAGE",
    desire:
      "TAGE aloca entrada tagged nova quando tabela de historia mais longa miss e alloc e permitido no Dispositivo Vivo.",
    goal: "Lei: NEW = MISS ∧ ALLOC no Dispositivo Vivo.",
    blurb: "Lei: TAGE alloc — miss mais alloc cria entrada tagged no Dispositivo Vivo.",
    reward: "TAGE alloc acende o Dispositivo Vivo",
  },
  "sf.btb-f": {
    title: "Eviction de BTB cheio",
    desire: "Branch taken novo evicta way do BTB quando o set esta cheio no Dispositivo Vivo.",
    goal: "Lei: EVICT = BR ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: BTB cheio — branch mais set cheio evicta way no Dispositivo Vivo.",
    reward: "BTB cheio acende o Dispositivo Vivo",
  },
  "sf.ras-f": {
    title: "Drop de RAS cheio",
    desire: "Call dropa return address quando RAS esta cheio no Dispositivo Vivo.",
    goal: "Lei: DROP = CALL ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: RAS cheio — call mais stack cheio dropa o push no Dispositivo Vivo.",
    reward: "RAS cheio acende o Dispositivo Vivo",
  },
  "sf.axi-r": {
    title: "Fire de data AXI R",
    desire: "Read data beat transfere quando RVALID encontra RREADY no Dispositivo Vivo.",
    goal: "Lei: R = RVALID ∧ RREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI R — read data dispara em valid e ready no Dispositivo Vivo.",
    reward: "AXI R acende o Dispositivo Vivo",
  },
  "sf.axi-ex": {
    title: "Monitor exclusive AXI OK",
    desire:
      "Store exclusive so sucede quando o monitor ainda bate o load exclusive no Dispositivo Vivo.",
    goal: "Lei: OK = EXCL ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: AXI exclusive — exclusive mais match gera OK no Dispositivo Vivo.",
    reward: "AXI exclusive acende o Dispositivo Vivo",
  },
  "sf.tl-c": {
    title: "Fire do canal C TileLink",
    desire: "Probe-ack TileLink C transfere quando CVALID encontra CREADY no Dispositivo Vivo.",
    goal: "Lei: C = CVALID ∧ CREADY no Dispositivo Vivo.",
    blurb: "Lei: TileLink C — probe-ack dispara em valid e ready no Dispositivo Vivo.",
    reward: "TileLink C acende o Dispositivo Vivo",
  },
  "sf.chi-snp": {
    title: "Snoop CHI com credit",
    desire: "Flit de snoop CHI so avanca quando o target tem credit de snoop no Dispositivo Vivo.",
    goal: "Lei: GO = SNP ∧ CRED no Dispositivo Vivo.",
    blurb: "Lei: CHI snoop — snoop mais credit avanca no Dispositivo Vivo.",
    reward: "CHI snoop acende o Dispositivo Vivo",
  },
  "sf.noc-vc": {
    title: "Admit de virtual channel NoC",
    desire:
      "Flit so entra no router quando o virtual channel tem buffer livre no Dispositivo Vivo.",
    goal: "Lei: GO = FLIT ∧ VC no Dispositivo Vivo.",
    blurb: "Lei: NoC VC — flit mais VC livre admite no Dispositivo Vivo.",
    reward: "NoC VC acende o Dispositivo Vivo",
  },
  "sf.id-cam": {
    title: "Hit de CAM de ID de response",
    desire: "Response so e steer quando o ID bate tag de request outstanding no Dispositivo Vivo.",
    goal: "Lei: HIT = ID ∧ TAG no Dispositivo Vivo.",
    blurb: "Lei: ID CAM — ID de response tem que bater tag outstanding no Dispositivo Vivo.",
    reward: "ID CAM acende o Dispositivo Vivo",
  },
  "sf.wrap-b": {
    title: "Bound de burst WRAP AXI",
    desire:
      "Burst WRAP so e legal quando o address wrapa dentro do boundary alinhado no Dispositivo Vivo.",
    goal: "Lei: OK = WRAP ∧ BOUND no Dispositivo Vivo.",
    blurb: "Lei: WRAP — wrap mais boundary mantem burst legal no Dispositivo Vivo.",
    reward: "WRAP burst acende o Dispositivo Vivo",
  },
  "sf.miller-c": {
    title: "Capacitancia Miller",
    desire:
      "Capacitancia de entrada infla quando Cgd e multiplicada pelo gain de tensao no Dispositivo Vivo.",
    goal: "Lei: CM = CGD ∧ GAIN no Dispositivo Vivo.",
    blurb: "Lei: Miller — gain multiplica Cgd na entrada no Dispositivo Vivo.",
    reward: "Miller acende o Dispositivo Vivo",
  },
  "sf.trip-p": {
    title: "Trip point do inversor",
    desire: "O inversor comuta quando Vin cruza o midpoint projetado no Dispositivo Vivo.",
    goal: "Lei: SW = VIN ∧ MID no Dispositivo Vivo.",
    blurb: "Lei: trip — comuta quando Vin bate no midpoint no Dispositivo Vivo.",
    reward: "Trip acende o Dispositivo Vivo",
  },
  "sf.fo4": {
    title: "Delay unitario FO4",
    desire:
      "FO4 e o delay de referencia de um gate dirigindo quatro copias identicas no Dispositivo Vivo.",
    goal: "Lei: OK = DRV ∧ FO4 no Dispositivo Vivo.",
    blurb: "Lei: FO4 — fanout-of-4 e o delay unitario no Dispositivo Vivo.",
    reward: "FO4 acende o Dispositivo Vivo",
  },
  "sf.nbud": {
    title: "Budget de ruido dos dois lados",
    desire: "Canal so e robusto quando NMH e NML ficam positivos no Dispositivo Vivo.",
    goal: "Lei: OK = NMH ∧ NML no Dispositivo Vivo.",
    blurb: "Lei: budget de ruido — margens high e low tem que segurar no Dispositivo Vivo.",
    reward: "Budget de ruido acende o Dispositivo Vivo",
  },
  "sf.vil-n": {
    title: "VIL com ruido acoplado",
    desire:
      "Low dirigido so fica legal quando ruido ainda deixa abaixo de VIL no Dispositivo Vivo.",
    goal: "Lei: OK = LOW ∧ NOISE no Dispositivo Vivo.",
    blurb: "Lei: VIL noise — low mais margem restante fica legal no Dispositivo Vivo.",
    reward: "VIL noise acende o Dispositivo Vivo",
  },
  "sf.vih-n": {
    title: "VIH com ruido acoplado",
    desire:
      "High dirigido so fica legal quando ruido ainda deixa acima de VIH no Dispositivo Vivo.",
    goal: "Lei: OK = HIGH ∧ NOISE no Dispositivo Vivo.",
    blurb: "Lei: VIH noise — high mais margem restante fica legal no Dispositivo Vivo.",
    reward: "VIH noise acende o Dispositivo Vivo",
  },
  "sf.vsat": {
    title: "Saturacao de rail de saida",
    desire:
      "Driver forte so alcanca rail VOH/VOL quando esta totalmente saturado no Dispositivo Vivo.",
    goal: "Lei: RAIL = DRIVE ∧ SAT no Dispositivo Vivo.",
    blurb: "Lei: rail sat — drive mais sat alcanca o rail no Dispositivo Vivo.",
    reward: "Rail sat acende o Dispositivo Vivo",
  },
  "sf.priv-u": {
    title: "Gate de privilegio modo U",
    desire: "Caminho so-U so e tomado quando privilegio atual e U no Dispositivo Vivo.",
    goal: "Lei: OK = NEED ∧ U no Dispositivo Vivo.",
    blurb: "Lei: priv-U — ops de user ficam em modo U no Dispositivo Vivo.",
    reward: "Priv-U acende o Dispositivo Vivo",
  },
  "sf.pmp-r": {
    title: "Allow de read PMP",
    desire: "Load so e PMP-legal quando a regiao matching concede R no Dispositivo Vivo.",
    goal: "Lei: OK = HIT ∧ R no Dispositivo Vivo.",
    blurb: "Lei: PMP R — hit mais R permite o load no Dispositivo Vivo.",
    reward: "PMP R acende o Dispositivo Vivo",
  },
  "sf.pmp-w": {
    title: "Allow de write PMP",
    desire: "Store so e PMP-legal quando a regiao matching concede W no Dispositivo Vivo.",
    goal: "Lei: OK = HIT ∧ W no Dispositivo Vivo.",
    blurb: "Lei: PMP W — hit mais W permite o store no Dispositivo Vivo.",
    reward: "PMP W acende o Dispositivo Vivo",
  },
  "sf.pmp-x": {
    title: "Allow de execute PMP",
    desire: "Fetch so e PMP-legal quando a regiao matching concede X no Dispositivo Vivo.",
    goal: "Lei: OK = HIT ∧ X no Dispositivo Vivo.",
    blurb: "Lei: PMP X — hit mais X permite o fetch no Dispositivo Vivo.",
    reward: "PMP X acende o Dispositivo Vivo",
  },
  "sf.satp-m": {
    title: "Enable de modo SATP",
    desire:
      "Memoria virtual e armada quando SATP.MODE e nonzero e translation esta enable no Dispositivo Vivo.",
    goal: "Lei: VM = MODE ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: SATP — mode mais enable arma memoria virtual no Dispositivo Vivo.",
    reward: "SATP acende o Dispositivo Vivo",
  },
  "sf.epc-a": {
    title: "Return alinhado de EPC",
    desire:
      "mepc/sepc so segura PC de return legal quando o PC capturado e alinhado no Dispositivo Vivo.",
    goal: "Lei: OK = PC ∧ ALIGN no Dispositivo Vivo.",
    blurb: "Lei: EPC align — PCs de return tem que ser alinhados no Dispositivo Vivo.",
    reward: "EPC align acende o Dispositivo Vivo",
  },
  "sf.mtval-z": {
    title: "Clear de MTVAL quando nenhum",
    desire:
      "mtval e limpo quando trap nao tem bad address ou instrucao associada no Dispositivo Vivo.",
    goal: "Lei: Z = TRAP ∧ NONE no Dispositivo Vivo.",
    blurb: "Lei: MTVAL zero — sem bad value significa clear no Dispositivo Vivo.",
    reward: "MTVAL zero acende o Dispositivo Vivo",
  },
  "sf.dir-o": {
    title: "Track de owner de directory",
    desire: "Directory registra o owner quando o home node ve um request no Dispositivo Vivo.",
    goal: "Lei: OWN = HOME ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: directory — home mais request rastreia o owner no Dispositivo Vivo.",
    reward: "Directory acende o Dispositivo Vivo",
  },
  "sf.stlb-m": {
    title: "Hit de TLB de segundo nivel",
    desire:
      "Apos miss de L1 TLB, o STLB ainda pode dar hit e evitar page walk no Dispositivo Vivo.",
    goal: "Lei: HIT = L1M ∧ ST no Dispositivo Vivo.",
    blurb: "Lei: STLB — miss de L1 ainda pode acertar o segundo nivel no Dispositivo Vivo.",
    reward: "STLB acende o Dispositivo Vivo",
  },
  "sf.g-bit": {
    title: "G-bit global de PTE",
    desire: "Mapping global e valid across ASIDs quando G e V estao set no Dispositivo Vivo.",
    goal: "Lei: GLOB = G ∧ V no Dispositivo Vivo.",
    blurb: "Lei: G-bit — PTEs valid globais pulam match de ASID no Dispositivo Vivo.",
    reward: "G-bit acende o Dispositivo Vivo",
  },
  "sf.pte-u": {
    title: "Acesso user de PTE",
    desire: "Acesso user-mode so e legal quando PTE e valid e U esta set no Dispositivo Vivo.",
    goal: "Lei: OK = V ∧ U no Dispositivo Vivo.",
    blurb: "Lei: PTE U — valid e user antes de acesso U-mode no Dispositivo Vivo.",
    reward: "PTE U acende o Dispositivo Vivo",
  },
  "sf.pte-a": {
    title: "Update de accessed de PTE",
    desire: "Bit accessed e set quando uma page valid e realmente tocada no Dispositivo Vivo.",
    goal: "Lei: SET = ACC ∧ V no Dispositivo Vivo.",
    blurb: "Lei: PTE A — toque uma page valid e A e set no Dispositivo Vivo.",
    reward: "PTE A acende o Dispositivo Vivo",
  },
  "sf.pte-d": {
    title: "Dirty de PTE em store",
    desire: "Bit dirty e set quando store acerta mapping valid gravavel no Dispositivo Vivo.",
    goal: "Lei: DIRTY = WR ∧ V no Dispositivo Vivo.",
    blurb: "Lei: PTE D — primeiro store em page valid suja ela no Dispositivo Vivo.",
    reward: "PTE D acende o Dispositivo Vivo",
  },
  "sf.mshr-f": {
    title: "Stall de MSHR cheio",
    desire: "Novo miss trava quando todo MSHR esta cheio no Dispositivo Vivo.",
    goal: "Lei: STALL = FULL ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: MSHR cheio — sem slot de miss livre significa stall no Dispositivo Vivo.",
    reward: "MSHR full acende o Dispositivo Vivo",
  },
  "sf.jit": {
    title: "Jitter de borda de clock",
    desire: "Jitter aparece quando uma borda nominal e perturbada por ruido no Dispositivo Vivo.",
    goal: "Lei: JIT = EDGE ∧ NOISE no Dispositivo Vivo.",
    blurb: "Lei: jitter — ruido na borda move o tempo no Dispositivo Vivo.",
    reward: "Jitter acende o Dispositivo Vivo",
  },
  "sf.mcyc": {
    title: "Permit path multi-cycle",
    desire:
      "Excecao multi-cycle vale quando um path lento e marcado e N>1 e concedido no Dispositivo Vivo.",
    goal: "Lei: OK = PATH ∧ N no Dispositivo Vivo.",
    blurb: "Lei: multi-cycle — path lento mais N ciclos e legal no Dispositivo Vivo.",
    reward: "Multi-cycle acende o Dispositivo Vivo",
  },
  "sf.fpath": {
    title: "Excecao de false path",
    desire:
      "False path e tirado do STA quando e exceptado e de outra forma seria timed no Dispositivo Vivo.",
    goal: "Lei: FP = EXC ∧ TIMED no Dispositivo Vivo.",
    blurb: "Lei: false path — paths timed exceptados saem do STA no Dispositivo Vivo.",
    reward: "False path acende o Dispositivo Vivo",
  },
  "sf.slack": {
    title: "Slack de timing positivo",
    desire: "Slack e positivo quando required time ainda bate arrival no Dispositivo Vivo.",
    goal: "Lei: POS = REQ ∧ ARR no Dispositivo Vivo.",
    blurb: "Lei: slack — required ainda a frente de arrival e positivo no Dispositivo Vivo.",
    reward: "Slack acende o Dispositivo Vivo",
  },
  "sf.unc": {
    title: "Budget de uncertainty de clock",
    desire: "Uncertainty orca margens de jitter e skew no Dispositivo Vivo.",
    goal: "Lei: UNC = JIT ∧ SKEW no Dispositivo Vivo.",
    blurb: "Lei: uncertainty — jitter mais skew comem a margem no Dispositivo Vivo.",
    reward: "Uncertainty acende o Dispositivo Vivo",
  },
  "sf.duty": {
    title: "Duty cycle nos dois meios",
    desire: "Duty cycle limpo precisa de larguras de pulso high e low em spec no Dispositivo Vivo.",
    goal: "Lei: OK = HI ∧ LO no Dispositivo Vivo.",
    blurb: "Lei: duty — os dois meios-ciclos tem que ser largos o bastante no Dispositivo Vivo.",
    reward: "Duty cycle acende o Dispositivo Vivo",
  },
  "sf.reconv": {
    title: "CRPR de clock reconvergente",
    desire:
      "CRPR remove pessimismo de common-path quando launch e capture compartilham segmento de clock no Dispositivo Vivo.",
    goal: "Lei: CRPR = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: CRPR — segmentos de clock compartilhados devolvem margem no Dispositivo Vivo.",
    reward: "CRPR acende o Dispositivo Vivo",
  },
  "sf.illeg": {
    title: "Estado multi-hot ilegal",
    desire:
      "Encoding multi-hot e ilegal quando dois bits de estado estao altos juntos no Dispositivo Vivo.",
    goal: "Lei: ILL = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: ilegal — dois bits de estado altos e multi-hot no Dispositivo Vivo.",
    reward: "Illegal state acende o Dispositivo Vivo",
  },
  "sf.vend": {
    title: "Fire de dispense de vending",
    desire:
      "Maquina de vending so dispensa quando credito de coin e selection estao ambos true no Dispositivo Vivo.",
    goal: "Lei: DISP = COIN ∧ SEL no Dispositivo Vivo.",
    blurb: "Lei: vending — pago mais select dispensa no Dispositivo Vivo.",
    reward: "Vending acende o Dispositivo Vivo",
  },
  "sf.ufsm": {
    title: "UART RX sai de idle",
    desire: "Receptor UART sai de idle quando start bit chega em idle no Dispositivo Vivo.",
    goal: "Lei: RX = START ∧ IDLE no Dispositivo Vivo.",
    blurb: "Lei: FSM UART — start em idle comeca o frame no Dispositivo Vivo.",
    reward: "UART FSM acende o Dispositivo Vivo",
  },
  "sf.hamp": {
    title: "Par de bits de distancia Hamming",
    desire:
      "Dois encodings diferem em um par de bits quando ambas flags de diff estao set no Dispositivo Vivo.",
    goal: "Lei: HD = D0 ∧ D1 no Dispositivo Vivo.",
    blurb: "Lei: Hamming — duas diffs de bit sobem a distancia no Dispositivo Vivo.",
    reward: "Hamming acende o Dispositivo Vivo",
  },
  "sf.rst-s": {
    title: "Reset para estado inicial",
    desire:
      "Maquina entra no estado inicial quando reset asserta e o caminho go/release esta armado no Dispositivo Vivo.",
    goal: "Lei: INIT = RST ∧ GO no Dispositivo Vivo.",
    blurb: "Lei: estado de reset — reset mais arm forca INIT no Dispositivo Vivo.",
    reward: "Reset state acende o Dispositivo Vivo",
  },
  "sf.genc": {
    title: "Encode binario para Gray",
    desire:
      "Bit de encode Gray se forma quando o bit binario e o vizinho shifted concordam no Dispositivo Vivo.",
    goal: "Lei: G = B ∧ SH no Dispositivo Vivo.",
    blurb:
      "Lei: encode Gray — bits binarios emparelhados montam o codigo Gray no Dispositivo Vivo.",
    reward: "Gray enc acende o Dispositivo Vivo",
  },
  "sf.ovlap": {
    title: "Fire Mealy com overlap",
    desire:
      "Saida Mealy com overlap dispara quando o input chega no estado que reconhece no Dispositivo Vivo.",
    goal: "Lei: MEALY = IN ∧ ST no Dispositivo Vivo.",
    blurb: "Lei: Mealy overlap — input no estado dispara neste ciclo no Dispositivo Vivo.",
    reward: "Overlap Mealy acende o Dispositivo Vivo",
  },
  "sf.pseudo": {
    title: "Briga de pull pseudo-nMOS",
    desire:
      "Pseudo-nMOS dirige low quando a rede nMOS conduz contra o device de load no Dispositivo Vivo.",
    goal: "Lei: LO = N ∧ LOAD no Dispositivo Vivo.",
    blurb: "Lei: pseudo-nMOS — nMOS luta com o load para fazer low no Dispositivo Vivo.",
    reward: "Pseudo-nMOS acende o Dispositivo Vivo",
  },
  "sf.domino": {
    title: "Discharge de evaluate domino",
    desire:
      "Logica domino so descarrega o no dinamico em evaluate quando a rede pull-down conduz no Dispositivo Vivo.",
    goal: "Lei: DYN = EVAL ∧ PD no Dispositivo Vivo.",
    blurb: "Lei: domino — evaluate mais pull-down descarrega o no dinamico no Dispositivo Vivo.",
    reward: "Domino acende o Dispositivo Vivo",
  },
  "sf.chrg": {
    title: "Droop de charge sharing",
    desire:
      "No dinamico flutuante cai quando charge share entra em capacitancia conectada no Dispositivo Vivo.",
    goal: "Lei: DROP = SHARE ∧ FLOAT no Dispositivo Vivo.",
    blurb: "Lei: charge share — float mais caminho de share derruba o no no Dispositivo Vivo.",
    reward: "Charge share acende o Dispositivo Vivo",
  },
  "sf.leak": {
    title: "Leak de stack subthreshold",
    desire:
      "Devices off ainda vazam, e offs empilhados ainda passam corrente residual no Dispositivo Vivo.",
    goal: "Lei: I = OFF ∧ STACK no Dispositivo Vivo.",
    blurb: "Lei: leak — stacks off ainda conduzem um sussurro de corrente no Dispositivo Vivo.",
    reward: "Leak acende o Dispositivo Vivo",
  },
  "sf.stackp": {
    title: "Pull-up pMOS em serie",
    desire:
      "Pull-up de NOR e pMOS em serie — ambos gates ativos para carregar no Dispositivo Vivo.",
    goal: "Lei: PU = A ∧ B no Dispositivo Vivo.",
    blurb:
      "Lei: stack pMOS — pMOS em serie tem que conduzir os dois para puxar up no Dispositivo Vivo.",
    reward: "Stack pMOS acende o Dispositivo Vivo",
  },
  "sf.passp": {
    title: "Pass pMOS strong 1",
    desire:
      "Transistor pass pMOS entrega 1 forte quando habilitado com input high no Dispositivo Vivo.",
    goal: "Lei: OUT = EN ∧ IN no Dispositivo Vivo.",
    blurb: "Lei: pass pMOS — uns fortes quando habilitado no Dispositivo Vivo.",
    reward: "pMOS pass acende o Dispositivo Vivo",
  },
  "sf.foot": {
    title: "Enable de footer domino",
    desire:
      "Stack domino com footer so conduz quando footer de clock e pull-down habilitam no Dispositivo Vivo.",
    goal: "Lei: FOOT = CLK ∧ PD no Dispositivo Vivo.",
    blurb: "Lei: footer — clock e pull-down tem que habilitar o stack no Dispositivo Vivo.",
    reward: "Footer acende o Dispositivo Vivo",
  },
  "sf.uniq": {
    title: "Conflito de unique-case",
    desire: "Unique-case e violado quando dois arms batem ao mesmo tempo no Dispositivo Vivo.",
    goal: "Lei: BAD = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: unique — dois matches ao mesmo tempo e ilegal no Dispositivo Vivo.",
    reward: "Unique case acende o Dispositivo Vivo",
  },
  "sf.fullc": {
    title: "Cobertura de full-case",
    desire:
      "Full-case e satisfeito quando todo bin esta coberto e o check esta habilitado no Dispositivo Vivo.",
    goal: "Lei: OK = COV ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: full-case — todo bin coberto sob o check no Dispositivo Vivo.",
    reward: "Full case acende o Dispositivo Vivo",
  },
  "sf.dcx": {
    title: "Assign livre dont-care",
    desire:
      "Saida dont-care so pode ser otimizada quando DC esta marcado e o caminho e usado no Dispositivo Vivo.",
    goal: "Lei: OPT = DC ∧ USE no Dispositivo Vivo.",
    blurb: "Lei: dont-care — so DC marcado em caminho usado e livre no Dispositivo Vivo.",
    reward: "Dont-care acende o Dispositivo Vivo",
  },
  "sf.xprop": {
    title: "X propaga em caminho sensivel",
    desire: "X em input so envenena a saida ao longo de caminho sensivel no Dispositivo Vivo.",
    goal: "Lei: XOUT = XIN ∧ SENS no Dispositivo Vivo.",
    blurb: "Lei: X-prop — X so anda em caminhos sensiveis no Dispositivo Vivo.",
    reward: "X-prop acende o Dispositivo Vivo",
  },
  "sf.cloop": {
    title: "Flag de loop combinacional",
    desire:
      "Loop combinacional e marcado quando ha feedback e checks de loop estao ligados no Dispositivo Vivo.",
    goal: "Lei: LOOP = FB ∧ EN no Dispositivo Vivo.",
    blurb:
      "Lei: comb-loop — feedback com checks ligados significa quebre o ciclo no Dispositivo Vivo.",
    reward: "Comb loop acende o Dispositivo Vivo",
  },
  "sf.synth": {
    title: "Regra de RTL sintetizavel",
    desire:
      "Construto RTL so e synth-clean quando e RTL de verdade e passa o check de regra no Dispositivo Vivo.",
    goal: "Lei: OK = RTL ∧ RULE no Dispositivo Vivo.",
    blurb: "Lei: synth-OK — RTL real mais check de regra no Dispositivo Vivo.",
    reward: "Synth-OK acende o Dispositivo Vivo",
  },
  "sf.casez": {
    title: "Match wildcard casez",
    desire:
      "Arm casez da hit quando o padrao bate e bits Z sao tratados como wildcards no Dispositivo Vivo.",
    goal: "Lei: HIT = PAT ∧ Z no Dispositivo Vivo.",
    blurb: "Lei: casez — bits Z fazem wildcard no match do padrao no Dispositivo Vivo.",
    reward: "Casez acende o Dispositivo Vivo",
  },
  "sf.btb-u": {
    title: "Update de alvo BTB",
    desire:
      "Apos miss de BTB ou alvo errado, o alvo correto e instalado quando o branch resolve no Dispositivo Vivo.",
    goal: "Lei: UP = MIS ∧ BR no Dispositivo Vivo.",
    blurb: "Lei: update BTB — miss mais resolve instala o alvo no Dispositivo Vivo.",
    reward: "BTB update acende o Dispositivo Vivo",
  },
  "sf.iss-p": {
    title: "Claim de porta de issue",
    desire: "Instrucao ready so faz issue quando ha porta livre matching no Dispositivo Vivo.",
    goal: "Lei: ISS = RDY ∧ PORT no Dispositivo Vivo.",
    blurb: "Lei: porta de issue — ops ready ainda precisam de porta livre no Dispositivo Vivo.",
    reward: "Issue port acende o Dispositivo Vivo",
  },
  "sf.alu-i": {
    title: "Issue de ALU quando ready",
    desire:
      "Op ALU sai da IQ quando e classificada ALU e ambas sources estao ready no Dispositivo Vivo.",
    goal: "Lei: GO = ALU ∧ RDY no Dispositivo Vivo.",
    blurb: "Lei: issue ALU — classe mais ready dispara a porta ALU no Dispositivo Vivo.",
    reward: "ALU issue acende o Dispositivo Vivo",
  },
  "sf.mem-i": {
    title: "Issue de mem quando ready",
    desire:
      "Load/store faz issue quando e op mem e operandos de endereco estao ready no Dispositivo Vivo.",
    goal: "Lei: GO = MEM ∧ RDY no Dispositivo Vivo.",
    blurb: "Lei: issue mem — classe mem mais ready dispara a porta mem no Dispositivo Vivo.",
    reward: "MEM issue acende o Dispositivo Vivo",
  },
  "sf.lsq-l": {
    title: "Allocate de load LSQ",
    desire:
      "Load aloca entrada LSQ quando o load faz dispatch com slot de endereco conhecido no Dispositivo Vivo.",
    goal: "Lei: Q = LD ∧ ADDR no Dispositivo Vivo.",
    blurb: "Lei: load LSQ — loads precisam de slot de endereco na fila no Dispositivo Vivo.",
    reward: "LSQ load acende o Dispositivo Vivo",
  },
  "sf.lsq-s": {
    title: "Allocate de store LSQ",
    desire:
      "Store aloca entrada LSQ quando o store faz dispatch com data disponivel para buffer no Dispositivo Vivo.",
    goal: "Lei: Q = ST ∧ DATA no Dispositivo Vivo.",
    blurb: "Lei: store LSQ — stores estacionam data na fila no Dispositivo Vivo.",
    reward: "LSQ store acende o Dispositivo Vivo",
  },
  "sf.ras-m": {
    title: "Reparo de mispredict RAS",
    desire: "Mispredict de return repara o RAS quando um ret resolve errado no Dispositivo Vivo.",
    goal: "Lei: FIX = RET ∧ MIS no Dispositivo Vivo.",
    blurb: "Lei: RAS mis — returns errados forcam reparo da pilha no Dispositivo Vivo.",
    reward: "RAS mis acende o Dispositivo Vivo",
  },
  "sf.chi-r": {
    title: "Request CHI com credito",
    desire: "Flit de request CHI so avanca quando o requester tem credito no Dispositivo Vivo.",
    goal: "Lei: GO = REQ ∧ CRED no Dispositivo Vivo.",
    blurb: "Lei: CHI req — sem credito, sem flit no Dispositivo Vivo.",
    reward: "CHI req acende o Dispositivo Vivo",
  },
  "sf.axc": {
    title: "Latch de attrs AxCACHE",
    desire:
      "Atributos de cacheability sao capturados quando AxCACHE esta set em AW vivo no Dispositivo Vivo.",
    goal: "Lei: OK = CACHE ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: AxCACHE — attrs de cache so travam em fire de endereco vivo no Dispositivo Vivo.",
    reward: "AxCACHE acende o Dispositivo Vivo",
  },
  "sf.axp": {
    title: "Attrs de privilegio AxPROT",
    desire:
      "Attrs de privilegio/secure/instruction viajam com o endereco so em AW vivo no Dispositivo Vivo.",
    goal: "Lei: OK = PROT ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: AxPROT — attrs de protecao so contam em AW vivo no Dispositivo Vivo.",
    reward: "AxPROT acende o Dispositivo Vivo",
  },
  "sf.region": {
    title: "Decode de regiao de endereco",
    desire:
      "Regiao de slave e selecionada quando o endereco acerta o range em AW vivo no Dispositivo Vivo.",
    goal: "Lei: SEL = HIT ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: regiao — hit mais fire de AW seleciona o slave no Dispositivo Vivo.",
    reward: "Region acende o Dispositivo Vivo",
  },
  "sf.upsz": {
    title: "Gather narrow do upsizer",
    desire: "Upsizer emite beat wide so quando beats narrow encheram o packer no Dispositivo Vivo.",
    goal: "Lei: UP = NARR ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: upsizer — junte beats narrow ate a word wide encher no Dispositivo Vivo.",
    reward: "Upsizer acende o Dispositivo Vivo",
  },
  "sf.dnsz": {
    title: "Split wide do downsizer",
    desire:
      "Downsizer parte beat wide em beats narrow quando o downstream precisa de slice no Dispositivo Vivo.",
    goal: "Lei: DOWN = WIDE ∧ NEED no Dispositivo Vivo.",
    blurb: "Lei: downsizer — parta o beat wide quando o lado narrow precisa no Dispositivo Vivo.",
    reward: "Downsizer acende o Dispositivo Vivo",
  },
  "sf.awc": {
    title: "AWCACHE bufferable",
    desire:
      "Attr de write bufferable e reconhecido quando BUF esta set em AW vivo no Dispositivo Vivo.",
    goal: "Lei: OK = BUF ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: AWCACHE bufferable — BUF so conta em AW vivo no Dispositivo Vivo.",
    reward: "AWCACHE acende o Dispositivo Vivo",
  },
  "sf.ebreak": {
    title: "Trap de debug EBREAK",
    desire:
      "EBREAK entra em trap de breakpoint quando a op de breakpoint se aposenta em contexto M no Dispositivo Vivo.",
    goal: "Lei: TRAP = BRK ∧ M no Dispositivo Vivo.",
    blurb: "Lei: EBREAK — trap deliberado de breakpoint no Dispositivo Vivo.",
    reward: "EBREAK acende o Dispositivo Vivo",
  },
  "sf.mtval": {
    title: "Captura de fault MTVAL",
    desire: "Em trap com endereco ou instrucao ruim, MTVAL salva esse valor no Dispositivo Vivo.",
    goal: "Lei: SAVE = TRAP ∧ BAD no Dispositivo Vivo.",
    blurb: "Lei: MTVAL — trap mais valor ruim captura a evidencia no Dispositivo Vivo.",
    reward: "MTVAL acende o Dispositivo Vivo",
  },
  "sf.priv-m": {
    title: "Gate de privilegio modo M",
    desire: "CSR ou op so-M so e permitido quando o privilegio atual e M no Dispositivo Vivo.",
    goal: "Lei: OK = NEED ∧ M no Dispositivo Vivo.",
    blurb: "Lei: priv-M — ops de machine precisam de modo machine no Dispositivo Vivo.",
    reward: "Priv-M acende o Dispositivo Vivo",
  },
  "sf.trap-e": {
    title: "Entrada de trap de excecao",
    desire:
      "Excecao sincrona e tomada quando o evento dispara e traps estao habilitados naquele caminho no Dispositivo Vivo.",
    goal: "Lei: TAKE = EXC ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: entrada de trap — excecao mais enable vetora o core no Dispositivo Vivo.",
    reward: "Trap entry acende o Dispositivo Vivo",
  },
  "sf.irq-t": {
    title: "Take de interrupt com MIE",
    desire: "Interrupt pending so e tomado quando MIE global esta set no Dispositivo Vivo.",
    goal: "Lei: TAKE = PEND ∧ MIE no Dispositivo Vivo.",
    blurb: "Lei: take de IRQ — pending e MIE ambos obrigatorios no Dispositivo Vivo.",
    reward: "IRQ take acende o Dispositivo Vivo",
  },
  "sf.cause-x": {
    title: "Escrita de cause de excecao",
    desire:
      "Na entrada de excecao o codigo de cause e escrito quando SAVE esta armado no Dispositivo Vivo.",
    goal: "Lei: CODE = EXC ∧ SAVE no Dispositivo Vivo.",
    blurb: "Lei: cause — excecoes escrevem o codigo na entrada no Dispositivo Vivo.",
    reward: "Cause exc acende o Dispositivo Vivo",
  },
  "sf.vect": {
    title: "Offset vetorado de MTVEC",
    desire:
      "Em modo vetorado o alvo de interrupt e base + cause·4 quando MODE e IRQ concordam no Dispositivo Vivo.",
    goal: "Lei: VEC = MODE ∧ IRQ no Dispositivo Vivo.",
    blurb: "Lei: vetorado — IRQs somam cause·4 na base MTVEC no Dispositivo Vivo.",
    reward: "Vectored acende o Dispositivo Vivo",
  },
  "sf.awbrst": {
    title: "Accept de burst INCR AXI",
    desire: "Burst incremental e aceito quando AWBURST=INCR e AW dispara no Dispositivo Vivo.",
    goal: "Lei: OK = INCR ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: AWBURST INCR — enderecamento incremental no fire de AW no Dispositivo Vivo.",
    reward: "AWBURST acende o Dispositivo Vivo",
  },
  "sf.axsize": {
    title: "Largura legal AXI SIZE",
    desire:
      "Largura de beat so e legal quando AxSIZE esta no range e o canal de endereco dispara no Dispositivo Vivo.",
    goal: "Lei: OK = SIZE ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: AxSIZE — largura de beat legal so em fire de endereco vivo no Dispositivo Vivo.",
    reward: "AxSIZE acende o Dispositivo Vivo",
  },
  "sf.qos": {
    title: "Vitoria de prioridade QoS",
    desire:
      "Pedido high-QoS vence arbitragem quando e high-priority e esta pedindo no Dispositivo Vivo.",
    goal: "Lei: WIN = HI ∧ REQ no Dispositivo Vivo.",
    blurb:
      "Lei: QoS — alta prioridade so vence quando esta pedindo de verdade no Dispositivo Vivo.",
    reward: "QoS acende o Dispositivo Vivo",
  },
  "sf.narrow": {
    title: "Pack de beat narrow",
    desire:
      "Transfer narrow empacota na lane correta so em beat W vivo marcado narrow no Dispositivo Vivo.",
    goal: "Lei: PACK = NARR ∧ W no Dispositivo Vivo.",
    blurb: "Lei: narrow — empacote o beat fino na lane no Dispositivo Vivo.",
    reward: "Narrow acende o Dispositivo Vivo",
  },
  "sf.wb-c": {
    title: "Wishbone CYC e STB",
    desire:
      "Acesso Wishbone classic so fica vivo quando CYC e STB estao assertados no Dispositivo Vivo.",
    goal: "Lei: BUS = CYC ∧ STB no Dispositivo Vivo.",
    blurb: "Lei: Wishbone — CYC e STB juntos donos do bus no Dispositivo Vivo.",
    reward: "Wishbone acende o Dispositivo Vivo",
  },
  "sf.tl-a": {
    title: "Fire do canal TileLink A",
    desire: "Request TileLink A transfere quando AVALID encontra AREADY no Dispositivo Vivo.",
    goal: "Lei: A = AVALID ∧ AREADY no Dispositivo Vivo.",
    blurb: "Lei: TileLink A — canal de request dispara em valid/ready no Dispositivo Vivo.",
    reward: "TileLink A acende o Dispositivo Vivo",
  },
  "sf.lock-ax": {
    title: "Inicio de sequencia AXI LOCK",
    desire:
      "Sequencia locked so comeca quando LOCK esta set em AW que dispara no Dispositivo Vivo.",
    goal: "Lei: EX = LOCK ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: AXI LOCK — sequencias locked comecam no AW com LOCK no Dispositivo Vivo.",
    reward: "AXI LOCK acende o Dispositivo Vivo",
  },
  "sf.l2-h": {
    title: "Hit de cache L2",
    desire:
      "Miss de L1 e satisfeito em L2 quando tag inclusiva bate linha valid no Dispositivo Vivo.",
    goal: "Lei: HIT = TAG ∧ V no Dispositivo Vivo.",
    blurb: "Lei: L2 hit — o proximo nivel ainda tem sua linha no Dispositivo Vivo.",
    reward: "L2 hit acende o Dispositivo Vivo",
  },
  "sf.l2-m": {
    title: "Miss de L2 para memoria",
    desire: "So quando L1 e L2 missam o pedido sai para memoria principal no Dispositivo Vivo.",
    goal: "Lei: MEM = MISS1 ∧ MISS2 no Dispositivo Vivo.",
    blurb: "Lei: L2 miss — os dois niveis missam antes da memoria ver no Dispositivo Vivo.",
    reward: "L2 miss acende o Dispositivo Vivo",
  },
  "sf.line-f": {
    title: "Install de fill de linha",
    desire:
      "Miss instala data retornada como linha preenchida quando DATA chega no Dispositivo Vivo.",
    goal: "Lei: FILL = MISS ∧ DATA no Dispositivo Vivo.",
    blurb: "Lei: line fill — miss mais data instala a linha no Dispositivo Vivo.",
    reward: "Line fill acende o Dispositivo Vivo",
  },
  "sf.crit-w": {
    title: "Critical word primeiro",
    desire:
      "Beat pedido volta primeiro para o pipeline desbloquear antes da linha inteira no Dispositivo Vivo.",
    goal: "Lei: CW = FIRST ∧ NEED no Dispositivo Vivo.",
    blurb: "Lei: critical word — o beat necessario desbloqueia primeiro no Dispositivo Vivo.",
    reward: "Critical word acende o Dispositivo Vivo",
  },
  "sf.pte-w": {
    title: "PTE valid gravavel",
    desire: "Store so e leaf-legal quando PTE e valid e gravavel no Dispositivo Vivo.",
    goal: "Lei: OK = V ∧ W no Dispositivo Vivo.",
    blurb: "Lei: PTE W — valid e gravavel antes do store no Dispositivo Vivo.",
    reward: "PTE W acende o Dispositivo Vivo",
  },
  "sf.pte-x": {
    title: "PTE valid executavel",
    desire: "Fetch so e leaf-legal quando PTE e valid e executavel no Dispositivo Vivo.",
    goal: "Lei: OK = V ∧ X no Dispositivo Vivo.",
    blurb: "Lei: PTE X — valid e executavel antes do fetch no Dispositivo Vivo.",
    reward: "PTE X acende o Dispositivo Vivo",
  },
  "sf.i-hit": {
    title: "Hit de fetch I-cache",
    desire: "Fetch de instrucao da hit quando tag de I-cache bate linha valid no Dispositivo Vivo.",
    goal: "Lei: HIT = TAG ∧ V no Dispositivo Vivo.",
    blurb: "Lei: I-cache hit — fetch acha linha valid matching no Dispositivo Vivo.",
    reward: "I-cache hit acende o Dispositivo Vivo",
  },
  "sf.vil": {
    title: "Limiar baixo VIL atingido",
    desire: "Input le como low solido so quando VIN esta em ou abaixo de VIL no Dispositivo Vivo.",
    goal: "Lei: LO = VIN ∧ VIL no Dispositivo Vivo.",
    blurb: "Lei: VIL — input low so e legal abaixo do limiar no Dispositivo Vivo.",
    reward: "VIL acende o Dispositivo Vivo",
  },
  "sf.voh": {
    title: "Minimo de saida alta VOH",
    desire:
      "High dirigido so e legal para o proximo gate quando a saida atinge o minimo VOH no Dispositivo Vivo.",
    goal: "Lei: OK = OUT1 ∧ VOH no Dispositivo Vivo.",
    blurb: "Lei: VOH — highs dirigidos tem que passar o piso VOH no Dispositivo Vivo.",
    reward: "VOH acende o Dispositivo Vivo",
  },
  "sf.vol": {
    title: "Maximo de saida baixa VOL",
    desire:
      "Low dirigido so e legal para o proximo gate quando a saida fica em ou sob o maximo VOL no Dispositivo Vivo.",
    goal: "Lei: OK = OUT0 ∧ VOL no Dispositivo Vivo.",
    blurb: "Lei: VOL — lows dirigidos tem que ficar sob o teto VOL no Dispositivo Vivo.",
    reward: "VOL acende o Dispositivo Vivo",
  },
  "sf.fan-i": {
    title: "Orcamento de fan-in OK",
    desire:
      "Gate fica em spec so quando a contagem de inputs cabe no orcamento de fan-in no Dispositivo Vivo.",
    goal: "Lei: OK = LOADS ∧ BUDGET no Dispositivo Vivo.",
    blurb: "Lei: fan-in — inputs demais estouram o orcamento do gate no Dispositivo Vivo.",
    reward: "Fan-in acende o Dispositivo Vivo",
  },
  "sf.cont-x": {
    title: "Contencao X no bus",
    desire:
      "Quando dois drivers afirmam no mesmo net, o bus vira X de contencao no Dispositivo Vivo.",
    goal: "Lei: X = D0 ∧ D1 no Dispositivo Vivo.",
    blurb: "Lei: contencao X — dois drivers no mesmo net geram X no Dispositivo Vivo.",
    reward: "Contencao X acende o Dispositivo Vivo",
  },
  "sf.wire-o": {
    title: "Release alto wired-OR",
    desire:
      "Bus wired-OR / open-collector so sobe quando todo driver solta (ninguem puxa) no Dispositivo Vivo.",
    goal: "Lei: BUS = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: wire-OR — o bus so fica high quando todo driver solta no Dispositivo Vivo.",
    reward: "Wire-OR acende o Dispositivo Vivo",
  },
  "sf.pd-en": {
    title: "Pull-down segura float baixo",
    desire:
      "Net flutuante so e segurado em low quando o pull-down fraco esta habilitado no Dispositivo Vivo.",
    goal: "Lei: LO = FLOAT ∧ PD no Dispositivo Vivo.",
    blurb:
      "Lei: pull-down — ative o caminho fraco para estacionar float em low no Dispositivo Vivo.",
    reward: "Pull-down acende o Dispositivo Vivo",
  },
  "sf.gshare": {
    title: "Indice de historia gshare",
    desire:
      "Gshare prediz taken quando o indice historia⊕PC acerta entrada taken no PHT em branch no Dispositivo Vivo.",
    goal: "Lei: TK = IDX ∧ BR no Dispositivo Vivo.",
    blurb: "Lei: gshare — historia XOR PC indexa o PHT no Dispositivo Vivo.",
    reward: "Gshare acende o Dispositivo Vivo",
  },
  "sf.rename": {
    title: "Allocate phys de rename",
    desire:
      "Rename mapeia destino arch para registrador fisico livre quando DST e FREE sao verdade no Dispositivo Vivo.",
    goal: "Lei: MAP = DST ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: rename — dst arch ganha phys reg livre no Dispositivo Vivo.",
    reward: "Rename acende o Dispositivo Vivo",
  },
  "sf.flist": {
    title: "Stall de free-list vazia",
    desire:
      "Rename trava quando destino precisa de phys mas free-list esta vazia no Dispositivo Vivo.",
    goal: "Lei: STALL = EMPTY ∧ NEED no Dispositivo Vivo.",
    blurb: "Lei: free-list vazia — sem phys livre, rename trava no Dispositivo Vivo.",
    reward: "Free-list acende o Dispositivo Vivo",
  },
  "sf.rat-m": {
    title: "Lookup de source RAT",
    desire:
      "Source renomeada e lida do RAT so quando source arch e valida e presente no Dispositivo Vivo.",
    goal: "Lei: PHYS = SRC ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: mapa RAT — sources arch leem pela tabela de rename no Dispositivo Vivo.",
    reward: "RAT map acende o Dispositivo Vivo",
  },
  "sf.snap": {
    title: "Snapshot RAT de branch",
    desire:
      "Alocacao de branch faz checkpoint do RAT para recovery de mispredict restaurar rename no Dispositivo Vivo.",
    goal: "Lei: SAVE = BR ∧ ALLOC no Dispositivo Vivo.",
    blurb: "Lei: snapshot — branches fazem checkpoint do RAT no Dispositivo Vivo.",
    reward: "Snapshot acende o Dispositivo Vivo",
  },
  "sf.nuke": {
    title: "Squash younger em mispredict",
    desire:
      "Apos mispredict, toda instrucao younger em ordem de programa e morta no Dispositivo Vivo.",
    goal: "Lei: KILL = MIS ∧ YOUNG no Dispositivo Vivo.",
    blurb: "Lei: nuke — mispredict mata tudo younger no Dispositivo Vivo.",
    reward: "Nuke acende o Dispositivo Vivo",
  },
  "sf.replay": {
    title: "Replay de issue em NACK",
    desire:
      "Op issued e replayed quando o scheduler da NACK apos wake falho ou dependencia de load no Dispositivo Vivo.",
    goal: "Lei: RE = NACK ∧ ISS no Dispositivo Vivo.",
    blurb: "Lei: replay — ops issued voltam quando o pipe da NACK no Dispositivo Vivo.",
    reward: "Replay acende o Dispositivo Vivo",
  },
  "sf.bid-m": {
    title: "Match de resposta AXI BID",
    desire:
      "Resposta de write aposenta o outstanding ID certo so quando BID bate e BVALID esta alto no Dispositivo Vivo.",
    goal: "Lei: HIT = EQ ∧ BVALID no Dispositivo Vivo.",
    blurb: "Lei: BID match — so o write ID matching se aposenta no Dispositivo Vivo.",
    reward: "BID match acende o Dispositivo Vivo",
  },
  "sf.rid-m": {
    title: "Match de leitura AXI RID",
    desire:
      "Read data e aceita para o AR outstanding certo so quando RID bate e RVALID esta alto no Dispositivo Vivo.",
    goal: "Lei: HIT = EQ ∧ RVALID no Dispositivo Vivo.",
    blurb: "Lei: RID match — so o read ID matching entrega data no Dispositivo Vivo.",
    reward: "RID match acende o Dispositivo Vivo",
  },
  "sf.excl-ok": {
    title: "Pass do monitor exclusive AXI",
    desire:
      "Store exclusive so sucede quando o monitor ainda segura a reserva e OK volta no Dispositivo Vivo.",
    goal: "Lei: PASS = EXCL ∧ OK no Dispositivo Vivo.",
    blurb: "Lei: exclusive OK — reserva mais OK significa que o atomic passou no Dispositivo Vivo.",
    reward: "Exclusive OK acende o Dispositivo Vivo",
  },
  "sf.resp-s": {
    title: "Resposta AXI SLVERR",
    desire:
      "Erro de slave so fica visivel quando o encoding SLVERR chega em beat B valido no Dispositivo Vivo.",
    goal: "Lei: ERR = SLV ∧ BVALID no Dispositivo Vivo.",
    blurb: "Lei: SLVERR — um beat B valido pode carregar falha de slave no Dispositivo Vivo.",
    reward: "SLVERR acende o Dispositivo Vivo",
  },
  "sf.resp-d": {
    title: "Resposta AXI DECERR",
    desire:
      "Erro de decode so fica visivel quando o encoding DECERR chega em beat B valido no Dispositivo Vivo.",
    goal: "Lei: ERR = DEC ∧ BVALID no Dispositivo Vivo.",
    blurb:
      "Lei: DECERR — ninguem decodificou aquele endereco em beat B valido no Dispositivo Vivo.",
    reward: "DECERR acende o Dispositivo Vivo",
  },
  "sf.apb-e": {
    title: "Fase de acesso enable APB",
    desire:
      "APB completa o transfer so na fase access quando PSEL e PENABLE estao altos no Dispositivo Vivo.",
    goal: "Lei: ACC = PSEL ∧ PENABLE no Dispositivo Vivo.",
    blurb: "Lei: APB enable — SETUP depois ACCESS com PSEL∧PENABLE no Dispositivo Vivo.",
    reward: "APB enable acende o Dispositivo Vivo",
  },
  "sf.ahb-t": {
    title: "Accept nonseq AHB",
    desire:
      "Transfer AHB NONSEQ e aceito quando HTRANS diz nonseq e HREADY esta alto no Dispositivo Vivo.",
    goal: "Lei: GO = NSEQ ∧ HREADY no Dispositivo Vivo.",
    blurb: "Lei: AHB HTRANS — NONSEQ so aceita com HREADY no Dispositivo Vivo.",
    reward: "AHB HTRANS acende o Dispositivo Vivo",
  },
  "sf.w-fire": {
    title: "Fire de data AXI W",
    desire: "Beat de write data transfere quando WVALID encontra WREADY no Dispositivo Vivo.",
    goal: "Lei: W = WVALID ∧ WREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI W — empurre write data quando ambos concordam no Dispositivo Vivo.",
    reward: "W fire acende o Dispositivo Vivo",
  },
  "sf.r-fire": {
    title: "Fire de data AXI R",
    desire: "Beat de read data transfere quando RVALID encontra RREADY no Dispositivo Vivo.",
    goal: "Lei: R = RVALID ∧ RREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI R — aceite read data quando ambos concordam no Dispositivo Vivo.",
    reward: "R fire acende o Dispositivo Vivo",
  },
  "sf.c-wb": {
    title: "Writeback dirty de cache",
    desire: "Evict de linha dirty forca writeback antes de reusar a way no Dispositivo Vivo.",
    goal: "Lei: WB = DIRTY ∧ EVICT no Dispositivo Vivo.",
    blurb: "Lei: cache WB — linhas dirty tem que voltar antes de reuse no Dispositivo Vivo.",
    reward: "Cache WB acende o Dispositivo Vivo",
  },
  "sf.c-inv": {
    title: "Invalidate hit de cache",
    desire: "Invalidate de coerencia so dropa linha quando hit neste cache no Dispositivo Vivo.",
    goal: "Lei: DROP = HIT ∧ INV no Dispositivo Vivo.",
    blurb: "Lei: cache inv — se voce tem, drope no Dispositivo Vivo.",
    reward: "Cache inv acende o Dispositivo Vivo",
  },
  "sf.way-l": {
    title: "Victim LRU em miss",
    desire: "Em miss, a way least-recently-used e escolhida como victim no Dispositivo Vivo.",
    goal: "Lei: VICT = OLD ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: way LRU — miss chuta a way mais antiga no Dispositivo Vivo.",
    reward: "Way LRU acende o Dispositivo Vivo",
  },
  "sf.pte-r": {
    title: "PTE valid legivel",
    desire: "PTE leaf so e load-legal quando V e R estao set no Dispositivo Vivo.",
    goal: "Lei: OK = V ∧ R no Dispositivo Vivo.",
    blurb: "Lei: PTE R — valid e legivel antes do load no Dispositivo Vivo.",
    reward: "PTE R acende o Dispositivo Vivo",
  },
  "sf.pref": {
    title: "Fire de prefetch de stride",
    desire:
      "Prefetcher de hardware emite a proxima linha quando miss bate stride aprendido no Dispositivo Vivo.",
    goal: "Lei: PF = MISS ∧ STRIDE no Dispositivo Vivo.",
    blurb: "Lei: prefetch — miss com stride busca a frente no Dispositivo Vivo.",
    reward: "Prefetch acende o Dispositivo Vivo",
  },
  "sf.b-fire": {
    title: "Fire de resposta AXI B",
    desire: "Resposta de write completa quando BVALID encontra BREADY no Dispositivo Vivo.",
    goal: "Lei: B = BVALID ∧ BREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI B — complete o write com handshake de resposta no Dispositivo Vivo.",
    reward: "B fire acende o Dispositivo Vivo",
  },
  "sf.ar-fire": {
    title: "Fire de endereco AXI AR",
    desire:
      "Transfer de endereco de read dispara quando ARVALID encontra ARREADY no Dispositivo Vivo.",
    goal: "Lei: AR = ARVALID ∧ ARREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI AR — passe o endereco de read no Dispositivo Vivo.",
    reward: "AR fire acende o Dispositivo Vivo",
  },
  "sf.r-last": {
    title: "Fim de beat AXI RLAST",
    desire: "O ultimo beat de read data e o com RVALID e RLAST juntos no Dispositivo Vivo.",
    goal: "Lei: END = RVALID ∧ RLAST no Dispositivo Vivo.",
    blurb: "Lei: RLAST — marque o ultimo beat de read data no Dispositivo Vivo.",
    reward: "RLAST acende o Dispositivo Vivo",
  },
  "sf.pull-u": {
    title: "Pull-up em open-drain",
    desire:
      "Net open-drain so chega high limpo quando pull-up esta presente e o driver liberou no Dispositivo Vivo.",
    goal: "Lei: HI = PU ∧ OD no Dispositivo Vivo.",
    blurb: "Lei: pull-up — solte, depois o resistor ergue o fio no Dispositivo Vivo.",
    reward: "Pull-up acende o Dispositivo Vivo",
  },
  "sf.drv-ok": {
    title: "Drive strength atende load",
    desire:
      "Pino e drive-OK so quando a classe de strength cobre o fanout load no Dispositivo Vivo.",
    goal: "Lei: OK = STR ∧ LOAD no Dispositivo Vivo.",
    blurb: "Lei: drive OK — strength tem que cobrir o load no Dispositivo Vivo.",
    reward: "Drive OK acende o Dispositivo Vivo",
  },
  "sf.od-w": {
    title: "Par wired-AND open-drain",
    desire:
      "Dois drivers open-drain juntos implementam AND — o net e high so se ambos liberam no Dispositivo Vivo.",
    goal: "Lei: Y = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: OD wired-AND — qualquer um puxa low; todos liberam high no Dispositivo Vivo.",
    reward: "OD wired-AND acende o Dispositivo Vivo",
  },
  "sf.bnce": {
    title: "Debounce estavel duas amostras",
    desire:
      "Press debounced so e estavel quando duas amostras sucessivas batem no Dispositivo Vivo.",
    goal: "Lei: STB = S0 ∧ S1 no Dispositivo Vivo.",
    blurb: "Lei: debounce — acredite no botao so quando amostras batem no Dispositivo Vivo.",
    reward: "Debounce estavel acende o Dispositivo Vivo",
  },
  "sf.amo-an": {
    title: "Go de lock AMO.AND",
    desire: "Atomic AND precisa ownership exclusive antes do RMW commitar no Dispositivo Vivo.",
    goal: "Lei: GO = AMO ∧ LOCK no Dispositivo Vivo.",
    blurb: "Lei: AMO.AND — RMW AND so com a linha locked no Dispositivo Vivo.",
    reward: "AMO.AND acende o Dispositivo Vivo",
  },
  "sf.div0": {
    title: "Trap de divide-por-zero",
    desire: "Divide inteiro sobe trap quando o divisor e zero no Dispositivo Vivo.",
    goal: "Lei: TRAP = DIV ∧ B0 no Dispositivo Vivo.",
    blurb: "Lei: div0 — nunca divida por nada no Dispositivo Vivo.",
    reward: "Div0 acende o Dispositivo Vivo",
  },
  "sf.mul-s": {
    title: "XOR de sign do produto",
    desire:
      "Sign do produto de multiply signed e o XOR dos signs dos operandos no Dispositivo Vivo.",
    goal: "Lei: PS = SA ⊕ SB no Dispositivo Vivo.",
    blurb: "Lei: sign mul — sinais opostos fazem produto negativo no Dispositivo Vivo.",
    reward: "Sign mul acende o Dispositivo Vivo",
  },
  "sf.cdc-h": {
    title: "Busy CDC req/ack",
    desire:
      "Handshake CDC 4-phase fica busy enquanto REQ esta high e ACK ainda nao voltou no Dispositivo Vivo.",
    goal: "Lei: BUSY = REQ ∧ NACK no Dispositivo Vivo.",
    blurb: "Lei: handshake CDC — espere ate o outro dominio acusar no Dispositivo Vivo.",
    reward: "CDC HS acende o Dispositivo Vivo",
  },
  "sf.stk-pu": {
    title: "Push de stack com room",
    desire: "Push so atualiza SP/memoria quando a stack ainda tem room no Dispositivo Vivo.",
    goal: "Lei: OK = PUSH ∧ ROOM no Dispositivo Vivo.",
    blurb: "Lei: push de stack — so push quando ainda ha espaco no Dispositivo Vivo.",
    reward: "Push de stack acende o Dispositivo Vivo",
  },
  "sf.norm-l": {
    title: "Shift de normalize FP",
    desire:
      "Normalize faz left-shift enquanto o leading bit e zero e a mantissa e nonzero no Dispositivo Vivo.",
    goal: "Lei: SHL = LEAD0 ∧ NZ no Dispositivo Vivo.",
    blurb: "Lei: norm FP — shift ate o one escondido aparecer no Dispositivo Vivo.",
    reward: "Norm FP acende o Dispositivo Vivo",
  },
  "sf.rnd-s": {
    title: "Guard sticky de round-up",
    desire:
      "Round-to-nearest ties precisa do guard bit mais sticky para decidir round-up no Dispositivo Vivo.",
    goal: "Lei: UP = G ∧ S no Dispositivo Vivo.",
    blurb: "Lei: round sticky — guard com lixo abaixo significa round up no Dispositivo Vivo.",
    reward: "Round sticky acende o Dispositivo Vivo",
  },
  "sf.fwd-m": {
    title: "Forward de MEM/WB",
    desire:
      "Bypass de MEM/WB quando a instr produtora bate e vai escrever back no Dispositivo Vivo.",
    goal: "Lei: FWD = MATCH ∧ M_WB no Dispositivo Vivo.",
    blurb: "Lei: fwd MEM — roube o valor antes de retire no Dispositivo Vivo.",
    reward: "Fwd MEM acende o Dispositivo Vivo",
  },
  "sf.br-mis": {
    title: "XOR de mispredict de branch",
    desire: "Mispredict e quando a direcao prevista discorda do outcome real no Dispositivo Vivo.",
    goal: "Lei: MIS = PRED ⊕ ACT no Dispositivo Vivo.",
    blurb: "Lei: branch mis — predicao e realidade discordam no Dispositivo Vivo.",
    reward: "Branch mis acende o Dispositivo Vivo",
  },
  "sf.btb-ms": {
    title: "Miss de BTB em branch",
    desire:
      "Branch known/taken sem hit de BTB tem que calcular o alvo do jeito lento no Dispositivo Vivo.",
    goal: "Lei: MISS = BR ∧ NH (branch e no-hit) no Dispositivo Vivo.",
    blurb: "Lei: BTB miss — sem alvo lembrado para este branch no Dispositivo Vivo.",
    reward: "BTB miss acende o Dispositivo Vivo",
  },
  "sf.rob-rt": {
    title: "Retire de head ROB",
    desire:
      "Retire in-order so dispara quando o head do ROB esta done e e a instr mais antiga no Dispositivo Vivo.",
    goal: "Lei: RET = HEAD ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: ROB retire — o mais antigo pronto sai da janela no Dispositivo Vivo.",
    reward: "ROB retire acende o Dispositivo Vivo",
  },
  "sf.iq-fl": {
    title: "Issue queue full",
    desire: "Dispatch bloqueia quando a issue queue nao aceita outro uop no Dispositivo Vivo.",
    goal: "Lei: BLOCK = DISP ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: IQ full — sem lugar para o proximo uop no Dispositivo Vivo.",
    reward: "IQ full acende o Dispositivo Vivo",
  },
  "sf.lsq-o": {
    title: "Wait de ordem de idade LSQ",
    desire:
      "Load mais jovem tem que esperar quando store mais velho unresolved pode alias no Dispositivo Vivo.",
    goal: "Lei: WAIT = YOUNG ∧ OLDER no Dispositivo Vivo.",
    blurb: "Lei: LSQ order — trafego jovem respeita stores mais velhos no Dispositivo Vivo.",
    reward: "LSQ order acende o Dispositivo Vivo",
  },
  "sf.d-en": {
    title: "Next-state D com enable",
    desire:
      "Clock-enable em D-FF so admite dados novos quando EN esta assertado no Dispositivo Vivo.",
    goal: "Lei: Qnext = EN ∧ D (senao hold Q fora deste gate) no Dispositivo Vivo.",
    blurb: "Lei: D enable — so carregue quando o enable mandar no Dispositivo Vivo.",
    reward: "D enable acende o Dispositivo Vivo",
  },
  "sf.noise-l": {
    title: "OK de noise margin low",
    desire: "Low so e legal quando o pino esta sob VIL com margem para ruido no Dispositivo Vivo.",
    goal: "Lei: OK = VIN ∧ VIL (input atende threshold low) no Dispositivo Vivo.",
    blurb: "Lei: noise low — fique solido abaixo do teto low no Dispositivo Vivo.",
    reward: "Noise low acende o Dispositivo Vivo",
  },
  "sf.uart-tx": {
    title: "Drive de bit UART TX",
    desire:
      "Transmitter so drive TX com o bit atual do shift enquanto o enable de frame esta on no Dispositivo Vivo.",
    goal: "Lei: TX = EN ∧ BIT no Dispositivo Vivo.",
    blurb: "Lei: UART TX — dirija o bit enquadrado no fio no Dispositivo Vivo.",
    reward: "UART TX acende o Dispositivo Vivo",
  },
  "sf.i2c-sp": {
    title: "Condicao stop I2C",
    desire:
      "STOP e SDA subindo enquanto SCL esta high — o master libera o bus no Dispositivo Vivo.",
    goal: "Lei: STOP = SCL ∧ SDAR no Dispositivo Vivo.",
    blurb: "Lei: I2C stop — SDA sobe com SCL high no Dispositivo Vivo.",
    reward: "I2C stop acende o Dispositivo Vivo",
  },
  "sf.spi-mi": {
    title: "Bit in SPI MISO",
    desire:
      "MISO captura o bit do slave na janela SCK ativa no shift register do master no Dispositivo Vivo.",
    goal: "Lei: MISO = SCK ∧ BIT no Dispositivo Vivo.",
    blurb: "Lei: SPI MISO — sample o bit do slave na janela clocked no Dispositivo Vivo.",
    reward: "SPI MISO acende o Dispositivo Vivo",
  },
  "sf.ge2": {
    title: "Greater-or-equal de um bit",
    desire: "Unsigned 1-bit A≥B so falha quando A e 0 e B e 1 no Dispositivo Vivo.",
    goal: "Lei: GE = A ∨ ¬B no Dispositivo Vivo.",
    blurb: "Lei: GE — nao estritamente menor no Dispositivo Vivo.",
    reward: "GE acende o Dispositivo Vivo",
  },
  "sf.pass-n": {
    title: "Enable de pass nMOS",
    desire:
      "Pass transistor nMOS so conduz path strong-0 / weak-1 enquanto EN esta high no Dispositivo Vivo.",
    goal: "Lei: Y = EN ∧ D (pass enabled de data) no Dispositivo Vivo.",
    blurb: "Lei: pass nMOS — enable o path, cuide do high fraco no Dispositivo Vivo.",
    reward: "Pass nMOS acende o Dispositivo Vivo",
  },
  "sf.weak-0": {
    title: "Pull-down weak-0 em float",
    desire: "Pull-down fraco so define low enquanto o net esta undriven (Z) no Dispositivo Vivo.",
    goal: "Lei: L = PD ∧ Z no Dispositivo Vivo.",
    blurb: "Lei: weak-0 — pull-down so enquanto floating no Dispositivo Vivo.",
    reward: "Weak-0 acende o Dispositivo Vivo",
  },
  "sf.gray-e": {
    title: "Flag empty Gray FIFO",
    desire:
      "Empty e quando o write pointer sincronizado equals o read pointer local no Dispositivo Vivo.",
    goal: "Lei: EMPTY = EQ ∧ SYNC no Dispositivo Vivo.",
    blurb: "Lei: gray empty — ponteiros concordam apos sync no Dispositivo Vivo.",
    reward: "Gray empty acende o Dispositivo Vivo",
  },
  "sf.uart-rx": {
    title: "Sample mid UART RX",
    desire:
      "Receiver so sampleia RX no tick de centro de baud apos start valido no Dispositivo Vivo.",
    goal: "Lei: SAMP = MID ∧ RX no Dispositivo Vivo.",
    blurb: "Lei: UART RX — sample o fio no centro do bit no Dispositivo Vivo.",
    reward: "UART RX acende o Dispositivo Vivo",
  },
  "sf.spi-mo": {
    title: "Bit out SPI MOSI",
    desire:
      "MOSI apresenta o proximo bit do shift register so no enable SCK ativo no Dispositivo Vivo.",
    goal: "Lei: MOSI = SCK ∧ BIT no Dispositivo Vivo.",
    blurb: "Lei: SPI MOSI — dirija o bit no enable clocked no Dispositivo Vivo.",
    reward: "SPI MOSI acende o Dispositivo Vivo",
  },
  "sf.i2c-st": {
    title: "Condicao start I2C",
    desire:
      "START e SDA caindo enquanto SCL esta high — o bus reclama nova transferencia no Dispositivo Vivo.",
    goal: "Lei: START = SCL ∧ SDAF no Dispositivo Vivo.",
    blurb: "Lei: I2C start — SDA cai com SCL high no Dispositivo Vivo.",
    reward: "I2C start acende o Dispositivo Vivo",
  },
  "sf.ctz-b": {
    title: "CTZ ambas metades zero",
    desire:
      "Count-trailing-zeros e total so quando metades low e high sao ambas all zeros no Dispositivo Vivo.",
    goal: "Lei: Z = LO0 ∧ HI0 no Dispositivo Vivo.",
    blurb: "Lei: CTZ — vazio trailing da word inteira no Dispositivo Vivo.",
    reward: "CTZ acende o Dispositivo Vivo",
  },
  "sf.lt2": {
    title: "Less-than de um bit",
    desire: "Unsigned 1-bit A<B e true so quando A e 0 e B e 1 no Dispositivo Vivo.",
    goal: "Lei: LT = ¬A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: LT — menor so quando low encontra high no Dispositivo Vivo.",
    reward: "LT acende o Dispositivo Vivo",
  },
  "sf.sret": {
    title: "Enable de modo SRET",
    desire:
      "SRET restaura sepc/sstatus so quando executado em S-mode (ou M com TSR clear) no Dispositivo Vivo.",
    goal: "Lei: RET = SRET ∧ S no Dispositivo Vivo.",
    blurb: "Lei: SRET — return de trap supervisor so quando permitido no Dispositivo Vivo.",
    reward: "SRET acende o Dispositivo Vivo",
  },
  "sf.mtip": {
    title: "MTIP timer machine",
    desire:
      "Timer interrupts machine assertam quando MTIP esta pending e machine IE permite no Dispositivo Vivo.",
    goal: "Lei: IRQ = MTIP ∧ MIE no Dispositivo Vivo.",
    blurb: "Lei: MTIP — timer machine pending, ainda precisa MIE no Dispositivo Vivo.",
    reward: "MTIP acende o Dispositivo Vivo",
  },
  "sf.seip": {
    title: "SEIP external supervisor",
    desire:
      "External interrupts supervisor so disparam quando SEIP esta pending e SIE desmascara no Dispositivo Vivo.",
    goal: "Lei: IRQ = SEIP ∧ SIE no Dispositivo Vivo.",
    blurb: "Lei: SEIP — external supervisor pending, ainda precisa SIE no Dispositivo Vivo.",
    reward: "SEIP acende o Dispositivo Vivo",
  },
  "sf.mret-e": {
    title: "Enable de modo MRET",
    desire: "MRET so restaura mepc/mstatus quando executado em M-mode no Dispositivo Vivo.",
    goal: "Lei: RET = MRET ∧ M no Dispositivo Vivo.",
    blurb: "Lei: MRET — return de trap so em M-mode no Dispositivo Vivo.",
    reward: "MRET acende o Dispositivo Vivo",
  },
  "sf.clz-b": {
    title: "CLZ ambas metades zero",
    desire:
      "Count-leading-zeros em word larga e zero-only quando ambas metades sao all zeros no Dispositivo Vivo.",
    goal: "Lei: Z = HI0 ∧ LO0 no Dispositivo Vivo.",
    blurb: "Lei: CLZ — ambas metades vazias significa word zero no Dispositivo Vivo.",
    reward: "CLZ acende o Dispositivo Vivo",
  },
  "sf.csa": {
    title: "Compress carry-save 3:2",
    desire:
      "CSA Wallace transforma tres bits em sum+carry sem ripple — compressao 3:2 no Dispositivo Vivo.",
    goal: "Lei: S = A ⊕ B ⊕ C; CO = maj(A,B,C) no Dispositivo Vivo.",
    blurb: "Lei: CSA — comprima 3 fios em 2 sem esperar no Dispositivo Vivo.",
    reward: "CSA acende o Dispositivo Vivo",
  },
  "sf.fclass": {
    title: "FP class zero",
    desire:
      "IEEE fclass marca ±0 quando campos exponent e fraction sao ambos all zeros no Dispositivo Vivo.",
    goal: "Lei: ZERO = EXP0 ∧ FRAC0 no Dispositivo Vivo.",
    blurb: "Lei: FClass zero — exp e frac vazios significam zero no Dispositivo Vivo.",
    reward: "FClass acende o Dispositivo Vivo",
  },
  "sf.afifo-f": {
    title: "Drop full de async FIFO",
    desire:
      "Write em async FIFO full e drop de protocolo — FULL bloqueia o beat no Dispositivo Vivo.",
    goal: "Lei: DROP = WR ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: async FIFO full — nao escreva o lado full no Dispositivo Vivo.",
    reward: "Async FIFO full acende o Dispositivo Vivo",
  },
  "sf.secded": {
    title: "Detect double SECDED",
    desire:
      "SECDED marca double error uncorrectable quando syndrome e nao-zero mas overall parity ainda parece clean no Dispositivo Vivo.",
    goal: "Lei: DED = SYN ∧ PZ (hit de syndrome com padrao parity-zero) no Dispositivo Vivo.",
    blurb: "Lei: SECDED — pegue dois flips que nao pode corrigir em silencio no Dispositivo Vivo.",
    reward: "SECDED acende o Dispositivo Vivo",
  },
  "sf.raid-p": {
    title: "Rebuild de paridade RAID",
    desire:
      "Paridade XOR entre discos rebuilda stripe faltante a partir dos sobreviventes no Dispositivo Vivo.",
    goal: "Lei: P = D0 ⊕ D1 (paridade / rebuild de disco faltante) no Dispositivo Vivo.",
    blurb: "Lei: paridade RAID — XOR dos sobreviventes para rebuild no Dispositivo Vivo.",
    reward: "Paridade RAID acende o Dispositivo Vivo",
  },
  "sf.setup-x": {
    title: "Path de launch setup-fix",
    desire:
      "Setup fecha quando dados de launch tem margem suficiente antes da borda de capture no Dispositivo Vivo.",
    goal: "Lei: OK = MARGIN ∧ LAUNCH no Dispositivo Vivo.",
    blurb: "Lei: setup fix — dados tem que bater a borda do clock no Dispositivo Vivo.",
    reward: "Setup fix acende o Dispositivo Vivo",
  },
  "sf.eq-fd": {
    title: "Fold AND de equality",
    desire:
      "Equality larga e o AND de equals por slice — ambas metades tem que bater no Dispositivo Vivo.",
    goal: "Lei: EQ = E0 ∧ E1 no Dispositivo Vivo.",
    blurb: "Lei: eq fold — todo slice equal, entao a word e equal no Dispositivo Vivo.",
    reward: "Eq fold acende o Dispositivo Vivo",
  },
  "sf.ssip": {
    title: "IPI supervisor SSIP",
    desire:
      "Software interrupts supervisor so disparam quando SSIP esta pending e SIE desmascara no Dispositivo Vivo.",
    goal: "Lei: IRQ = SSIP ∧ SIE no Dispositivo Vivo.",
    blurb: "Lei: SSIP — IPI software supervisor, ainda precisa SIE no Dispositivo Vivo.",
    reward: "SSIP acende o Dispositivo Vivo",
  },
  "sf.stip": {
    title: "Timer supervisor STIP",
    desire:
      "Timer interrupts supervisor assertam quando STIP esta pending e supervisor IE permite no Dispositivo Vivo.",
    goal: "Lei: IRQ = STIP ∧ SIE no Dispositivo Vivo.",
    blurb: "Lei: STIP — timer supervisor pending, ainda precisa SIE no Dispositivo Vivo.",
    reward: "STIP acende o Dispositivo Vivo",
  },
  "sf.mirror": {
    title: "Write mirror em ambos",
    desire:
      "Storage mirrored so commit quando o write bate e ambas copias acusam no Dispositivo Vivo.",
    goal: "Lei: OK = WR ∧ BOTH no Dispositivo Vivo.",
    blurb: "Lei: write mirror — ambas copias ou nao aconteceu no Dispositivo Vivo.",
    reward: "Write mirror acende o Dispositivo Vivo",
  },
  "sf.asid-t": {
    title: "Hit de tag ASID TLB",
    desire: "Entry TLB so hit quando tag VPN e ASID batem com o walk no Dispositivo Vivo.",
    goal: "Lei: HIT = TAG ∧ ASID no Dispositivo Vivo.",
    blurb: "Lei: tag ASID — mesmo VPN, address space certo no Dispositivo Vivo.",
    reward: "Tag ASID acende o Dispositivo Vivo",
  },
  "sf.way-pr": {
    title: "Way predictor valido",
    desire:
      "Way predictor so pode steer fetch cedo quando a predicao esta marcada valid no Dispositivo Vivo.",
    goal: "Lei: WAY = PRED ∧ V no Dispositivo Vivo.",
    blurb: "Lei: way pred — confie no chute so se valido no Dispositivo Vivo.",
    reward: "Way pred acende o Dispositivo Vivo",
  },
  "sf.dir-ow": {
    title: "Grant de owner directory",
    desire:
      "Directory da ownership exclusive so quando requestor pede e nenhum outro owner bloqueia no Dispositivo Vivo.",
    goal: "Lei: OWN = REQ ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: dir own — exclusive so quando a linha esta free no Dispositivo Vivo.",
    reward: "Dir own acende o Dispositivo Vivo",
  },
  "sf.mtcmp": {
    title: "Fire de mtimecmp",
    desire:
      "Timer interrupt RISC-V asserta quando mtime ≥ mtimecmp e o path de timer esta enabled no Dispositivo Vivo.",
    goal: "Lei: IRQ = GE ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: mtimecmp — dispare quando o tempo pega o deadline no Dispositivo Vivo.",
    reward: "mtimecmp acende o Dispositivo Vivo",
  },
  "sf.msip": {
    title: "IRQ software MSIP",
    desire:
      "Software interrupt machine so e visivel quando MSIP esta set e machine IE desmascara no Dispositivo Vivo.",
    goal: "Lei: IRQ = MSIP ∧ MIE no Dispositivo Vivo.",
    blurb: "Lei: MSIP — bit IPI software, ainda precisa MIE no Dispositivo Vivo.",
    reward: "MSIP acende o Dispositivo Vivo",
  },
  "sf.plic-c": {
    title: "Enable de claim PLIC",
    desire:
      "Claim PLIC devolve interrupt so quando esta pending e enabled para o context no Dispositivo Vivo.",
    goal: "Lei: CLAIM = PEND ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: claim PLIC — pegue o pending enabled mais alto no Dispositivo Vivo.",
    reward: "Claim PLIC acende o Dispositivo Vivo",
  },
  "sf.sat-ad": {
    title: "Flag de add saturante",
    desire:
      "Aritmetica saturante clampa quando ve carry unsigned ou overflow signed no Dispositivo Vivo.",
    goal: "Lei: SAT = COUT ∨ SIGN (path de overflow pede clamp) no Dispositivo Vivo.",
    blurb: "Lei: sat add — clamp em vez de wrap no Dispositivo Vivo.",
    reward: "Sat add acende o Dispositivo Vivo",
  },
  "sf.diff-rx": {
    title: "Compare de receptor diff",
    desire:
      "Receptor diferencial recupera dados de qual perna e higher — XOR modela o compare no Dispositivo Vivo.",
    goal: "Lei: OUT = P ⊕ N (pernas diferem → borda logica) no Dispositivo Vivo.",
    blurb: "Lei: RX diff — compare as pernas, rejeite o lixo compartilhado no Dispositivo Vivo.",
    reward: "RX diff acende o Dispositivo Vivo",
  },
  "sf.xor-rd": {
    title: "Paridade XOR-reduction",
    desire:
      "Paridade de um vetor e a XOR-reduction — dois bits ja mostram o fold no Dispositivo Vivo.",
    goal: "Lei: P = A ⊕ B (paridade / folha de arvore XOR) no Dispositivo Vivo.",
    blurb: "Lei: XOR-reduce — dobre bits em paridade no Dispositivo Vivo.",
    reward: "XOR-reduce acende o Dispositivo Vivo",
  },
  "sf.therm": {
    title: "Thermometer sem buraco",
    desire:
      "Codes thermometer nunca setam bit high acima de um zero — sem buracos na stack no Dispositivo Vivo.",
    goal: "Lei: OK = ¬T1 ∨ T0 (se T1 set, T0 tem que estar set) no Dispositivo Vivo.",
    blurb: "Lei: thermometer — encha de baixo, sem buracos no Dispositivo Vivo.",
    reward: "Thermometer acende o Dispositivo Vivo",
  },
  "sf.s0-cov": {
    title: "Cover de hazard static-0",
    desire:
      "Sum terms com overlap mantem F=0 estavel durante mudanca single-input que glitcharia high no Dispositivo Vivo.",
    goal: "Lei: F = T1 ∧ T2 (termo consensus ANDed para cover 0-hazard) no Dispositivo Vivo.",
    blurb: "Lei: cover static-0 — overlap para F nunca spike no Dispositivo Vivo.",
    reward: "Cover static-0 acende o Dispositivo Vivo",
  },
  "sf.crc-n": {
    title: "Nibble de feedback CRC",
    desire:
      "Feedback CRC/LFSR faz XOR do bit incoming com o tap do poly selected no Dispositivo Vivo.",
    goal: "Lei: FB = DIN ⊕ TAP no Dispositivo Vivo.",
    blurb: "Lei: feedback CRC — XOR dados nos taps do poly no Dispositivo Vivo.",
    reward: "CRC nibble acende o Dispositivo Vivo",
  },
  "sf.lfsr-t": {
    title: "Tap Fibonacci LFSR",
    desire:
      "LFSR Fibonacci faz XOR de taps escolhidos para alimentar o proximo shift-in no Dispositivo Vivo.",
    goal: "Lei: TAP = Q0 ⊕ Q2 no Dispositivo Vivo.",
    blurb: "Lei: tap LFSR — XOR as posicoes do poly no Dispositivo Vivo.",
    reward: "Tap LFSR acende o Dispositivo Vivo",
  },
  "sf.hold-x": {
    title: "Path de delay hold-fix",
    desire:
      "Hold fecha quando margem de delay intencional esta presente no flop de capture no Dispositivo Vivo.",
    goal: "Lei: OK = MARGIN ∧ CAP no Dispositivo Vivo.",
    blurb: "Lei: hold fix — some delay ate capture seguro no Dispositivo Vivo.",
    reward: "Hold fix acende o Dispositivo Vivo",
  },
  "sf.oai22": {
    title: "Gate complexa OAI22",
    desire: "OAI22 e o dual de AOI22 — pares OR em AND depois invert no Dispositivo Vivo.",
    goal: "Lei: Y = ¬((A ∨ B) ∧ (C ∨ D)) no Dispositivo Vivo.",
    blurb: "Lei: OAI22 — cell dual OR-AND-INVERT no Dispositivo Vivo.",
    reward: "OAI22 acende o Dispositivo Vivo",
  },
  "sf.tg-ps": {
    title: "Pass complementar TG",
    desire:
      "Transmission gate full so conduz quando EN e ENB sao complementary-true no Dispositivo Vivo.",
    goal: "Lei: PASS = EN ∧ ENB (ambos enables assertados para n e p) no Dispositivo Vivo.",
    blurb: "Lei: pass TG — ambos enables de device on no Dispositivo Vivo.",
    reward: "Pass TG acende o Dispositivo Vivo",
  },
  "sf.weak-1": {
    title: "Pull-up weak-1 em float",
    desire: "Pull-up fraco so define high enquanto o net esta undriven (Z) no Dispositivo Vivo.",
    goal: "Lei: H = PU ∧ Z (pull-up enabled e bus floating) no Dispositivo Vivo.",
    blurb: "Lei: weak-1 — pull-up so enquanto floating no Dispositivo Vivo.",
    reward: "Weak-1 acende o Dispositivo Vivo",
  },
  "sf.gray-n": {
    title: "Bit Gray a partir de binary",
    desire:
      "Bit low binary-to-Gray e XOR de bits binary adjacentes para vizinhos diferirem por um no Dispositivo Vivo.",
    goal: "Lei: G0 = B0 ⊕ B1 no Dispositivo Vivo.",
    blurb: "Lei: bit Gray — XOR vizinhos para passos de um bit no Dispositivo Vivo.",
    reward: "Bit Gray acende o Dispositivo Vivo",
  },
  "sf.bin-oh": {
    title: "Binary para one-hot Y3",
    desire:
      "Codigo binary 2-bit acende exatamente uma linha hot — Y3 so para 11 no Dispositivo Vivo.",
    goal: "Lei: Y3 = A ∧ B (decode code 3) no Dispositivo Vivo.",
    blurb: "Lei: bin→OH — cada code acende um fio no Dispositivo Vivo.",
    reward: "Bin→OH acende o Dispositivo Vivo",
  },
  "sf.bcd-cy": {
    title: "Carry out de digito BCD",
    desire:
      "Adicao BCD corrige passado 9 — carry out quando soma ≥10 ou carry de input forca no Dispositivo Vivo.",
    goal: "Lei: COUT = GE10 ∨ CIN (path de overflow de digito decimal) no Dispositivo Vivo.",
    blurb: "Lei: carry BCD — saia da faixa de digito 0–9 no Dispositivo Vivo.",
    reward: "Carry BCD acende o Dispositivo Vivo",
  },
  "sf.hyst": {
    title: "Banda de arm de histerese",
    desire:
      "Histerese estilo Schmitt so arma dentro da banda acima do low e no path high no Dispositivo Vivo.",
    goal: "Lei: ARM = HI ∧ LO (acima do piso low e path high qualificado) no Dispositivo Vivo.",
    blurb: "Lei: histerese — dois thresholds matam chatter no Dispositivo Vivo.",
    reward: "Histerese acende o Dispositivo Vivo",
  },
  "sf.div2": {
    title: "Enable de clock divide",
    desire: "Toggle flop so ve bordas enquanto o enable de divide esta on no Dispositivo Vivo.",
    goal: "Lei: PULSE = CLK ∧ EN (bordas enabled alimentam o toggle) no Dispositivo Vivo.",
    blurb: "Lei: ÷2 — toggle em bordas enabled no Dispositivo Vivo.",
    reward: "Clock div acende o Dispositivo Vivo",
  },
  "sf.bist-g": {
    title: "Start BIST quando idle",
    desire:
      "Self-test built-in so comeca quando software inicia e o array esta idle no Dispositivo Vivo.",
    goal: "Lei: GO = START ∧ IDLE no Dispositivo Vivo.",
    blurb: "Lei: BIST go — teste so quando o array esta livre no Dispositivo Vivo.",
    reward: "BIST go acende o Dispositivo Vivo",
  },
  "sf.bscan-c": {
    title: "Capture de boundary-scan",
    desire:
      "Capture JTAG carrega valores de pino na chain so em capture com scan selected no Dispositivo Vivo.",
    goal: "Lei: SNAP = CAP ∧ SE no Dispositivo Vivo.",
    blurb: "Lei: capture boundary — snapshot dos pinos na chain no Dispositivo Vivo.",
    reward: "Capture boundary acende o Dispositivo Vivo",
  },
  "sf.pop-2": {
    title: "Popcount ambos uns",
    desire: "Bit high de popcount 2-bit e o AND — ambos uns significa count=2 no Dispositivo Vivo.",
    goal: "Lei: TWO = A ∧ B (popcount ≥ 2 / carry de adder 1-bit) no Dispositivo Vivo.",
    blurb: "Lei: popcount 2 — ambos uns sobem o tally high no Dispositivo Vivo.",
    reward: "Popcount acende o Dispositivo Vivo",
  },
  "sf.prio-t": {
    title: "Low de prioridade pega free",
    desire:
      "Request de prioridade baixa so e granted quando fontes altas deixam o grant free no Dispositivo Vivo.",
    goal: "Lei: TAKE = LO ∧ FREE (FREE significa sem request higher) no Dispositivo Vivo.",
    blurb: "Lei: take de prioridade — low ganha so se high deixou free no Dispositivo Vivo.",
    reward: "Priority take acende o Dispositivo Vivo",
  },
  "sf.s1-cov": {
    title: "Cover de hazard static-1",
    desire:
      "Product terms com overlap mantem F=1 durante mudanca single-input que glitcharia low no Dispositivo Vivo.",
    goal: "Lei: F = T1 ∨ T2 (termo consensus/cover no OR) no Dispositivo Vivo.",
    blurb: "Lei: cover static-1 — overlap para F nunca cair no Dispositivo Vivo.",
    reward: "Cover static-1 acende o Dispositivo Vivo",
  },
  "sf.skew": {
    title: "Janela de risco de clock skew",
    desire:
      "Risco hold/setup aparece quando a mesma borda e early no launch e late no capture no Dispositivo Vivo.",
    goal: "Lei: RISK = EARLY ∧ LATE no Dispositivo Vivo.",
    blurb: "Lei: risco de skew — mesma borda, chegada desigual no Dispositivo Vivo.",
    reward: "Risco de skew acende o Dispositivo Vivo",
  },
  "sf.bod": {
    title: "Trip de detector brownout",
    desire: "Quando supply cai sob o piso com BOD armado, trip protege estado no Dispositivo Vivo.",
    goal: "Lei: TRIP = VLOW ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: brownout — pegue rails colapsando no Dispositivo Vivo.",
    reward: "Brownout acende o Dispositivo Vivo",
  },
  "sf.sync-r": {
    title: "Release de reset sincronizado",
    desire:
      "Assert async e ok; release tem que ser sincronizado para flops verem borda limpa no Dispositivo Vivo.",
    goal: "Lei: SYNC = ASYNC ∧ CLK (release pelo sincronizador clocked) no Dispositivo Vivo.",
    blurb: "Lei: reset sync — assert async, release limpo no Dispositivo Vivo.",
    reward: "Reset sync acende o Dispositivo Vivo",
  },
  "sf.pll-lk": {
    title: "Lock PLL antes de usar",
    desire:
      "Clock derivado so e seguro depois que PLL reporta lock com enable no Dispositivo Vivo.",
    goal: "Lei: USE = LOCK ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: lock PLL — nao rode clock unlocked no Dispositivo Vivo.",
    reward: "Lock PLL acende o Dispositivo Vivo",
  },
  "sf.scan-e": {
    title: "Enable de scan-chain",
    desire:
      "Modo scan DFT costura flops em shift chain so quando SE e SHIFT true no Dispositivo Vivo.",
    goal: "Lei: CHAIN = SE ∧ SHIFT no Dispositivo Vivo.",
    blurb: "Lei: scan enable — flops viram shift register no Dispositivo Vivo.",
    reward: "Scan enable acende o Dispositivo Vivo",
  },
  "sf.jtag-t": {
    title: "Advance JTAG TMS",
    desire:
      "TAP sampleia TMS nas bordas de TCK para andar a state machine JTAG no Dispositivo Vivo.",
    goal: "Lei: ADV = TMS ∧ CLK (TMS examinado no test clock) no Dispositivo Vivo.",
    blurb: "Lei: JTAG TMS — dirija o TAP a cada TCK no Dispositivo Vivo.",
    reward: "JTAG TMS acende o Dispositivo Vivo",
  },
  "sf.noise-m": {
    title: "OK de noise margin high",
    desire:
      "High so e legal quando o pino esta acima de VIH com margem para ruido no Dispositivo Vivo.",
    goal: "Lei: OK = VIN ∧ VIH (input atende threshold high) no Dispositivo Vivo.",
    blurb: "Lei: noise margin — fique fora da banda proibida no Dispositivo Vivo.",
    reward: "Noise margin acende o Dispositivo Vivo",
  },
  "sf.term": {
    title: "Match de terminacao de linha",
    desire:
      "Linhas high-speed precisam terminacao enabled para casar Z0 e matar reflexoes no Dispositivo Vivo.",
    goal: "Lei: MATCH = EN ∧ LINE no Dispositivo Vivo.",
    blurb: "Lei: terminacao — case a linha, mate ecos no Dispositivo Vivo.",
    reward: "Terminacao acende o Dispositivo Vivo",
  },
  "sf.row-hit": {
    title: "Hit de row-buffer",
    desire: "Acesso DRAM e rapido so quando a row alvo ja esta aberta no Dispositivo Vivo.",
    goal: "Lei: HIT = OPEN ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: hit de row — reuse a page aberta no Dispositivo Vivo.",
    reward: "Hit de row acende o Dispositivo Vivo",
  },
  "sf.refresh": {
    title: "Janela de refresh DRAM",
    desire:
      "Carga DRAM vaza — refresh roda quando o timer expira e o bank pode pausar no Dispositivo Vivo.",
    goal: "Lei: REF = TMO ∧ IDLE no Dispositivo Vivo.",
    blurb: "Lei: refresh — recarregue capacitores que vazam no Dispositivo Vivo.",
    reward: "Refresh acende o Dispositivo Vivo",
  },
  "sf.ecc-cor": {
    title: "Fix ECC single-bit",
    desire:
      "SECDED corrige erro single-bit em silencio quando syndrome marca single no Dispositivo Vivo.",
    goal: "Lei: FIX = ERR ∧ SGL (erro presente e single-bit) no Dispositivo Vivo.",
    blurb: "Lei: fix ECC — cure um bit flipado no Dispositivo Vivo.",
    reward: "Fix ECC acende o Dispositivo Vivo",
  },
  "sf.amo-add": {
    title: "Lock AMO add",
    desire:
      "Ops atomicas de memoria precisam ownership exclusive antes do RMW no Dispositivo Vivo.",
    goal: "Lei: GO = AMO ∧ LOCK no Dispositivo Vivo.",
    blurb: "Lei: AMO — RMW so com a linha locked no Dispositivo Vivo.",
    reward: "AMO add acende o Dispositivo Vivo",
  },
  "sf.ipi": {
    title: "IRQ inter-processor",
    desire:
      "Um hart interrompe outro so quando send esta armado e o target bate no Dispositivo Vivo.",
    goal: "Lei: IRQ = SEND ∧ TGT no Dispositivo Vivo.",
    blurb: "Lei: IPI — cutuque outro hart no Dispositivo Vivo.",
    reward: "IPI acende o Dispositivo Vivo",
  },
  "sf.tlb-sh": {
    title: "IPI de shootdown TLB",
    desire:
      "Apos SFENCE local, harts remotos ainda precisam de IPI para dropar TLB velho no Dispositivo Vivo.",
    goal: "Lei: IPI = SF ∧ REMOTE no Dispositivo Vivo.",
    blurb: "Lei: shootdown TLB — harts remotos dropam mapas velhos no Dispositivo Vivo.",
    reward: "Shootdown TLB acende o Dispositivo Vivo",
  },
  "sf.wdt": {
    title: "Reset bite de watchdog",
    desire:
      "Core travado que para de petar o watchdog e force-reset quando o timer expira armado no Dispositivo Vivo.",
    goal: "Lei: RST = TMO ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: watchdog — morde software travado no Dispositivo Vivo.",
    reward: "Watchdog acende o Dispositivo Vivo",
  },
  "sf.victim": {
    title: "Writeback de victim dirty",
    desire: "Evict de linha dirty forca writeback antes do fill novo no Dispositivo Vivo.",
    goal: "Lei: WB = EVICT ∧ DIRTY no Dispositivo Vivo.",
    blurb: "Lei: WB de victim — linhas dirty tem que voltar no Dispositivo Vivo.",
    reward: "WB de victim acende o Dispositivo Vivo",
  },
  "sf.snoop-h": {
    title: "Resposta de snoop hit",
    desire: "Probe de bus que bate neste cache tem que responder no Dispositivo Vivo.",
    goal: "Lei: HITM = SNP ∧ HIT (resposta estilo snoop hit / hit-modified) no Dispositivo Vivo.",
    blurb: "Lei: snoop hit — responda o probe do bus no Dispositivo Vivo.",
    reward: "Snoop hit acende o Dispositivo Vivo",
  },
  "sf.inv-ack": {
    title: "Coleta de ack invalidate",
    desire: "Upgrade de directory espera ate todo sharer acusar invalidate no Dispositivo Vivo.",
    goal: "Lei: ACK = INV ∧ DONE (invalidate emitido e todos acks coletados) no Dispositivo Vivo.",
    blurb: "Lei: ack inv — junte drops de sharer antes de exclusive no Dispositivo Vivo.",
    reward: "Ack inv acende o Dispositivo Vivo",
  },
  "sf.lr-sc": {
    title: "OK de reserva LR/SC",
    desire:
      "Store-conditional so sucede enquanto a reserva load-reserved segura no Dispositivo Vivo.",
    goal: "Lei: OK = SC ∧ RES no Dispositivo Vivo.",
    blurb: "Lei: LR/SC — atomico so enquanto reservado no Dispositivo Vivo.",
    reward: "LR/SC acende o Dispositivo Vivo",
  },
  "sf.st-buf": {
    title: "Drain de store buffer",
    desire: "Store pendente so sai do buffer quando drain e permitido no Dispositivo Vivo.",
    goal: "Lei: FIRE = ST ∧ DRAIN no Dispositivo Vivo.",
    blurb: "Lei: store buffer — segure stores ate seguro disparar no Dispositivo Vivo.",
    reward: "Store buffer acende o Dispositivo Vivo",
  },
  "sf.sfence": {
    title: "Inv TLB SFENCE.VMA",
    desire:
      "Apos editar page tables, SFENCE.VMA invalida traducoes TLB velhas no Dispositivo Vivo.",
    goal: "Lei: INV = SF ∧ ASID (fence com escopo de address-space) no Dispositivo Vivo.",
    blurb: "Lei: SFENCE.VMA — descarte traducoes velhas no Dispositivo Vivo.",
    reward: "SFENCE acende o Dispositivo Vivo",
  },
  "sf.gfree": {
    title: "Mux de clock glitch-free",
    desire: "Muxes de clock nao podem glitch quando SEL muda no Dispositivo Vivo.",
    goal: "Lei: CLK = SEL ? A : B (mux ideal; celulas reais adicionam enables glitch-free) no Dispositivo Vivo.",
    blurb: "Lei: mux glitch-free — nunca spike a arvore de clock no Dispositivo Vivo.",
    reward: "Mux glitch-free acende o Dispositivo Vivo",
  },
  "sf.tlb-ms": {
    title: "Walk de miss TLB",
    desire: "Miss de TLB inicia page-table walk quando traducao e exigida no Dispositivo Vivo.",
    goal: "Lei: MISS = ¬HIT ∧ WALK no Dispositivo Vivo.",
    blurb: "Lei: miss TLB — walk quando precisa traduzir e nao ha hit no Dispositivo Vivo.",
    reward: "Miss TLB acende o Dispositivo Vivo",
  },
  "sf.pfault": {
    title: "Page-fault em invalid",
    desire: "Acessar PTE invalid sobe page fault no Dispositivo Vivo.",
    goal: "Lei: PF = ACC ∧ ¬V no Dispositivo Vivo.",
    blurb: "Lei: page fault — toque memoria invalid no Dispositivo Vivo.",
    reward: "Page fault acende o Dispositivo Vivo",
  },
  "sf.ras-pu": {
    title: "Push RAS em call",
    desire: "Calls empurram o link address na return-address stack no Dispositivo Vivo.",
    goal: "Lei: PUSH = CALL ∧ LINK no Dispositivo Vivo.",
    blurb: "Lei: push RAS — lembre alvos de return no Dispositivo Vivo.",
    reward: "Push RAS acende o Dispositivo Vivo",
  },
  "sf.ras-po": {
    title: "Pop RAS em return",
    desire: "Returns popam alvo previsto so se RAS nao esta vazia no Dispositivo Vivo.",
    goal: "Lei: POP = RET ∧ NZ no Dispositivo Vivo.",
    blurb: "Lei: pop RAS — reuse returns empilhados no Dispositivo Vivo.",
    reward: "Pop RAS acende o Dispositivo Vivo",
  },
  "sf.fence-i": {
    title: "Flush FENCE.I de fetch",
    desire: "Fences de instrucao forcam fetch a ver codigo recem escrito no Dispositivo Vivo.",
    goal: "Lei: FLUSH = FENCE ∧ I (fence de instrucao) no Dispositivo Vivo.",
    blurb: "Lei: FENCE.I — faca stores visiveis ao fetch no Dispositivo Vivo.",
    reward: "FENCE.I acende o Dispositivo Vivo",
  },
  "sf.z-det": {
    title: "Detect Z de bus",
    desire: "Pino flutua quando ninguem habilita drive no Dispositivo Vivo.",
    goal: "Lei: Z = ¬OE ∨ ¬DRV (nao output-enabled ou nao dirigindo) no Dispositivo Vivo.",
    blurb: "Lei: detect Z — ninguem reivindica o fio no Dispositivo Vivo.",
    reward: "Detect Z acende o Dispositivo Vivo",
  },
  "sf.keeper": {
    title: "Hold de keeper fraco",
    desire: "Nos dinamicos precisam hold fraco quando o driver forte solta no Dispositivo Vivo.",
    goal: "Lei: Q = DRV ? DRV : HOLD (override forte, senao retém) no Dispositivo Vivo.",
    blurb: "Lei: keeper — lembre quando drivers soltam no Dispositivo Vivo.",
    reward: "Keeper acende o Dispositivo Vivo",
  },
  "sf.i2s-lr": {
    title: "Strobe left/right I2S",
    desire: "Amostras de audio viram left ou right por LRCK enquanto valid no Dispositivo Vivo.",
    goal: "Lei: L = ¬LRCK ∧ V; R = LRCK ∧ V no Dispositivo Vivo.",
    blurb: "Lei: LR I2S — strobes de canal a partir de LRCK no Dispositivo Vivo.",
    reward: "LR I2S acende o Dispositivo Vivo",
  },
  "sf.uart-sp": {
    title: "Check stop UART",
    desire: "Erro de framing se stop nao e high apos o ultimo data bit no Dispositivo Vivo.",
    goal: "Lei: STOP = LAST ∧ RX (linha tem que ser high no stop) no Dispositivo Vivo.",
    blurb: "Lei: stop UART — fim high ou frame error no Dispositivo Vivo.",
    reward: "Stop UART acende o Dispositivo Vivo",
  },
  "sf.wfi-wt": {
    title: "Wake WFI no IRQ",
    desire: "Wait-for-interrupt dorme ate um IRQ habilitado chegar no Dispositivo Vivo.",
    goal: "Lei: WAKE = WFI ∧ IRQ no Dispositivo Vivo.",
    blurb: "Lei: WFI — durma ate IRQ no Dispositivo Vivo.",
    reward: "Wake WFI acende o Dispositivo Vivo",
  },
  "sf.cause-c": {
    title: "Bit interrupt de cause",
    desire: "mcause.Interrupt seta so para traps de interrupt, nao exceptions no Dispositivo Vivo.",
    goal: "Lei: INT = IRQ ∧ TRAP (cause classe interrupt) no Dispositivo Vivo.",
    blurb: "Lei: cause INT — classe interrupt vs exception no Dispositivo Vivo.",
    reward: "Cause INT acende o Dispositivo Vivo",
  },
  "sf.mip-bit": {
    title: "Enable de pending MIP",
    desire: "Interrupt pending so dispara quando o bit enable esta set no Dispositivo Vivo.",
    goal: "Lei: FIRE = PEND ∧ EN (mip encontra bit mie) no Dispositivo Vivo.",
    blurb: "Lei: fire MIP — pending encontra enable no Dispositivo Vivo.",
    reward: "Fire MIP acende o Dispositivo Vivo",
  },
  "sf.and-red": {
    title: "AND-reducao all",
    desire: "Colapse um bus a um bit — ALL e high so se toda lane e high no Dispositivo Vivo.",
    goal: "Lei: ALL = A0 ∧ A1 (AND-reduce) no Dispositivo Vivo.",
    blurb: "Lei: AND-reduce — toda lane tem que concordar high no Dispositivo Vivo.",
    reward: "AND-reduce acende o Dispositivo Vivo",
  },
  "sf.pwm-dy": {
    title: "Compare de duty PWM",
    desire: "Saida fica high enquanto o contador ainda esta abaixo do duty no Dispositivo Vivo.",
    goal: "Lei: toy 1 bit — HI = DUTY ∧ ¬CNT no Dispositivo Vivo.",
    blurb: "Lei: duty PWM — high ate a contagem alcancar duty no Dispositivo Vivo.",
    reward: "Duty PWM acende o Dispositivo Vivo",
  },
  "sf.can-arb": {
    title: "Arbitragem de bit CAN",
    desire: "Vencedores CAN batem a amostra do bus — dominant vence recessive no Dispositivo Vivo.",
    goal: "Lei: WIN = ¬(TX ⊕ BUS) (ainda batendo o bit amostrado) no Dispositivo Vivo.",
    blurb: "Lei: arb CAN — combine com o fio ou perca no Dispositivo Vivo.",
    reward: "Arb CAN acende o Dispositivo Vivo",
  },
  "sf.dma-req": {
    title: "Run de grant DMA",
    desire: "Motor DMA so move enquanto requested e granted no Dispositivo Vivo.",
    goal: "Lei: RUN = REQ ∧ GRANT no Dispositivo Vivo.",
    blurb: "Lei: run DMA — request encontra grant no Dispositivo Vivo.",
    reward: "Run DMA acende o Dispositivo Vivo",
  },
  "sf.tim-irq": {
    title: "IRQ de compare de timer",
    desire: "Compare de timer so interrompe quando enable esta set no Dispositivo Vivo.",
    goal: "Lei: IRQ = MATCH ∧ IE no Dispositivo Vivo.",
    blurb: "Lei: IRQ de timer — match encontra enable no Dispositivo Vivo.",
    reward: "IRQ de timer acende o Dispositivo Vivo",
  },
  "sf.ecall": {
    title: "Raise de trap ECALL",
    desire: "Environment calls de U-mode sobem trap sincrono no Dispositivo Vivo.",
    goal: "Lei: TRAP = OP ∧ U (opcode ecall em user mode) no Dispositivo Vivo.",
    blurb: "Lei: ECALL — trap deliberado no kernel no Dispositivo Vivo.",
    reward: "ECALL acende o Dispositivo Vivo",
  },
  "sf.mtvec-b": {
    title: "Select de base MTVEC",
    desire: "No trap, fetch salta para a base mtvec no Dispositivo Vivo.",
    goal: "Lei: TVEC = BASE ∧ TRAP (apresente base ao trapar) no Dispositivo Vivo.",
    blurb: "Lei: MTVEC — onde traps pousam no Dispositivo Vivo.",
    reward: "MTVEC acende o Dispositivo Vivo",
  },

  "sf.mesi-f": {
    title: "Hit de forwarder MESI",
    desire:
      "Cache entrega linha shared como forwarder quando FWD esta armado e tag bate no Dispositivo Vivo.",
    goal: "Lei: F = FWD ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: MESI-F — hit de forwarder entrega a linha shared no Dispositivo Vivo.",
    reward: "MESI-F acende o Dispositivo Vivo",
  },

  "sf.rob-ret": {
    title: "Retire commit do ROB",
    desire:
      "ROB retira quando o uop head esta complete e ainda e o mais velho no Dispositivo Vivo.",
    goal: "Lei: RET = HEAD ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: ROB retire — uop completed mais velho commit no Dispositivo Vivo.",
    reward: "ROB retire acende o Dispositivo Vivo",
  },

  "sf.eye-m": {
    title: "Pass de mascara de eye",
    desire:
      "Eye serial so e legal quando fica aberto e limpa a mascara de compliance no Dispositivo Vivo.",
    goal: "Lei: OK = OPEN ∧ MASK no Dispositivo Vivo.",
    blurb: "Lei: eye mask — eye aberto tem que limpar a mascara no Dispositivo Vivo.",
    reward: "Eye mask acende o Dispositivo Vivo",
  },

  "sf.axi-ar": {
    title: "Fire de address AXI AR",
    desire: "Read address transfere quando ARVALID encontra ARREADY no Dispositivo Vivo.",
    goal: "Lei: AR = ARVALID ∧ ARREADY no Dispositivo Vivo.",
    blurb: "Lei: AXI AR — read address dispara em valid e ready no Dispositivo Vivo.",
    reward: "AXI AR acende o Dispositivo Vivo",
  },

  "sf.spie": {
    title: "SPIE salva SIE previo",
    desire:
      "Na entrada de trap modo S SPIE captura o valor previo de SIE quando trap e SIE estao presentes no Dispositivo Vivo.",
    goal: "Lei: SAVE = TRAP ∧ SIE no Dispositivo Vivo.",
    blurb: "Lei: SPIE — trap salva SIE previo no Dispositivo Vivo.",
    reward: "SPIE acende o Dispositivo Vivo",
  },

  "sf.nmos2": {
    title: "nMOS pull-down ligado",
    desire: "Gate high with enable turns nMOS pull-down no Dispositivo Vivo.",
    goal: "Lei: PD = G ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: nMOS on — gate with enable pulls down on Dispositivo Vivo.",
    reward: "nMOS on acende o Dispositivo Vivo",
  },
  "sf.pmos2": {
    title: "pMOS pull-up ligado",
    desire: "Active-low gate with enable turns pMOS pull-up no Dispositivo Vivo.",
    goal: "Lei: PU = G ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: pMOS on — active gate with enable pulls up on Dispositivo Vivo.",
    reward: "pMOS on acende o Dispositivo Vivo",
  },
  "sf.pass2": {
    title: "Enable de pass transistor",
    desire: "Enabled pass conducts data no Dispositivo Vivo.",
    goal: "Lei: Y = EN ∧ D no Dispositivo Vivo.",
    blurb: "Lei: Pass enable — enable with data conducts on Dispositivo Vivo.",
    reward: "Pass enable acende o Dispositivo Vivo",
  },
  "sf.ratio2": {
    title: "Vitoria de luta ratioed",
    desire: "Pull-down beating weak pull-up wins ratioed low no Dispositivo Vivo.",
    goal: "Lei: OK = PD ∧ PU no Dispositivo Vivo.",
    blurb: "Lei: Ratioed win — PD with PU load reaches valid low on Dispositivo Vivo.",
    reward: "Ratioed win acende o Dispositivo Vivo",
  },
  "sf.aoi2": {
    title: "Enable de AOI complexo",
    desire: "AND branch with OR path enables AOI density no Dispositivo Vivo.",
    goal: "Lei: Y = AND ∧ OR no Dispositivo Vivo.",
    blurb: "Lei: AOI enable — AND with OR path densifies on Dispositivo Vivo.",
    reward: "AOI enable acende o Dispositivo Vivo",
  },
  "sf.oai2": {
    title: "Enable de OAI complexo",
    desire: "OR branch with AND path enables OAI density no Dispositivo Vivo.",
    goal: "Lei: Y = OR ∧ AND no Dispositivo Vivo.",
    blurb: "Lei: OAI enable — OR with AND path densifies on Dispositivo Vivo.",
    reward: "OAI enable acende o Dispositivo Vivo",
  },
  "sf.tg2": {
    title: "Pass de transmission gate",
    desire: "Enabled TG passes full levels no Dispositivo Vivo.",
    goal: "Lei: Y = EN ∧ D no Dispositivo Vivo.",
    blurb: "Lei: TG pass — enable with data passes full levels on Dispositivo Vivo.",
    reward: "TG pass acende o Dispositivo Vivo",
  },
  "sf.keeper2": {
    title: "Hold de keeper fraco",
    desire: "Strong drive with weak retain holds the node no Dispositivo Vivo.",
    goal: "Lei: HOLD = DRV ∧ WEAK no Dispositivo Vivo.",
    blurb: "Lei: Keeper hold — drive with weak retain holds node on Dispositivo Vivo.",
    reward: "Keeper hold acende o Dispositivo Vivo",
  },
  "sf.token4": {
    title: "Pass de grant por token",
    desire: "Token with request passes the grant no Dispositivo Vivo.",
    goal: "Lei: PASS = TOKEN ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: Token pass — token with request grants pass on Dispositivo Vivo.",
    reward: "Token pass acende o Dispositivo Vivo",
  },
  "sf.route4": {
    title: "Hit de match de rota",
    desire: "Destination match hits the route no Dispositivo Vivo.",
    goal: "Lei: HIT = DST ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: Route hit — dest match hits route on Dispositivo Vivo.",
    reward: "Route hit acende o Dispositivo Vivo",
  },
  "sf.hop4": {
    title: "Avanco de contagem de hop",
    desire: "Enabled hop advances the count no Dispositivo Vivo.",
    goal: "Lei: ADV = HOP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Hop advance — enabled hop advances count on Dispositivo Vivo.",
    reward: "Hop advance acende o Dispositivo Vivo",
  },
  "sf.turn4": {
    title: "Allow de modelo de curva",
    desire: "Legal turn is allowed no Dispositivo Vivo.",
    goal: "Lei: ALLOW = TURN ∧ LEGAL no Dispositivo Vivo.",
    blurb: "Lei: Turn allow — legal turn is allowed on Dispositivo Vivo.",
    reward: "Turn allow acende o Dispositivo Vivo",
  },
  "sf.nack4": {
    title: "Disparo de retry NACK",
    desire: "Enabled NACK fires a retry no Dispositivo Vivo.",
    goal: "Lei: RETRY = NACK ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: NACK retry — enabled NACK retries on Dispositivo Vivo.",
    reward: "NACK retry acende o Dispositivo Vivo",
  },
  "sf.ack4": {
    title: "Complete de beat por ACK",
    desire: "ACK on last beat completes the transfer no Dispositivo Vivo.",
    goal: "Lei: DONE = ACK ∧ LAST no Dispositivo Vivo.",
    blurb: "Lei: ACK done — ACK with last completes on Dispositivo Vivo.",
    reward: "ACK done acende o Dispositivo Vivo",
  },
  "sf.skid5": {
    title: "Stall de buffer skid",
    desire: "Full with valid stalls input no Dispositivo Vivo.",
    goal: "Lei: STALL = FULL ∧ IN_V no Dispositivo Vivo.",
    blurb: "Lei: Skid stall — full with valid stalls input on Dispositivo Vivo.",
    reward: "Skid stall acende o Dispositivo Vivo",
  },
  "sf.flit5": {
    title: "Flit de fim de pacote",
    desire: "Valid tail ends the packet no Dispositivo Vivo.",
    goal: "Lei: EOP = TAIL ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: EOP — valid tail ends packet on Dispositivo Vivo.",
    reward: "EOP acende o Dispositivo Vivo",
  },
  "sf.tag4": {
    title: "Match tag-indice",
    desire: "Tag and index together match the line no Dispositivo Vivo.",
    goal: "Lei: MATCH = TAG ∧ IDX no Dispositivo Vivo.",
    blurb: "Lei: Tag match — tag with index matches line on Dispositivo Vivo.",
    reward: "Tag match acende o Dispositivo Vivo",
  },
  "sf.way5": {
    title: "Hit de way valido",
    desire: "A valid selected way lights HIT no Dispositivo Vivo.",
    goal: "Lei: HIT = WAY ∧ V no Dispositivo Vivo.",
    blurb: "Lei: Way hit — valid way select hits on Dispositivo Vivo.",
    reward: "Way hit acende o Dispositivo Vivo",
  },
  "sf.set4": {
    title: "Select de set habilitado",
    desire: "Enabled index selects the set no Dispositivo Vivo.",
    goal: "Lei: SEL = IDX ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Set select — enabled index selects set on Dispositivo Vivo.",
    reward: "Set select acende o Dispositivo Vivo",
  },
  "sf.lru4": {
    title: "Escolha de vitima LRU",
    desire: "A replace need picks the LRU way no Dispositivo Vivo.",
    goal: "Lei: PICK = LRU ∧ NEED no Dispositivo Vivo.",
    blurb: "Lei: LRU pick — need picks LRU victim on Dispositivo Vivo.",
    reward: "LRU pick acende o Dispositivo Vivo",
  },
  "sf.mesi5": {
    title: "Probe MESI shared",
    desire: "A probe that hits enters Shared no Dispositivo Vivo.",
    goal: "Lei: S = PROBE ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: MESI shared — probe hit enters S on Dispositivo Vivo.",
    reward: "MESI shared acende o Dispositivo Vivo",
  },
  "sf.inv5": {
    title: "Invalidate de snoop",
    desire: "A snoop that hits invalidates the line no Dispositivo Vivo.",
    goal: "Lei: INV = SNOOP ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: Snoop inval — snoop hit invalidates on Dispositivo Vivo.",
    reward: "Snoop inval acende o Dispositivo Vivo",
  },
  "sf.wb5": {
    title: "Disparo de writeback sujo",
    desire: "Evicting a dirty line fires writeback no Dispositivo Vivo.",
    goal: "Lei: WB = DIRTY ∧ EVICT no Dispositivo Vivo.",
    blurb: "Lei: Writeback fire — dirty evict writes back on Dispositivo Vivo.",
    reward: "Writeback fire acende o Dispositivo Vivo",
  },
  "sf.fill4": {
    title: "Pedido de fill em miss",
    desire: "An enabled miss issues a fill request no Dispositivo Vivo.",
    goal: "Lei: REQ = MISS ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Fill request — enabled miss requests fill on Dispositivo Vivo.",
    reward: "Fill request acende o Dispositivo Vivo",
  },
  "sf.noise3": {
    title: "Noise margin seguro",
    desire: "Input inside margin stays safe no Dispositivo Vivo.",
    goal: "Lei: SAFE = VIN ∧ MARGIN no Dispositivo Vivo.",
    blurb: "Lei: Noise safe — input with margin stays valid on Dispositivo Vivo.",
    reward: "Noise safe acende o Dispositivo Vivo",
  },
  "sf.glitch4": {
    title: "Glitch de hazard estatico",
    desire: "Hazard during transition glitches no Dispositivo Vivo.",
    goal: "Lei: GLITCH = HAZ ∧ TRANS no Dispositivo Vivo.",
    blurb: "Lei: Hazard glitch — hazard with transition glitches on Dispositivo Vivo.",
    reward: "Hazard glitch acende o Dispositivo Vivo",
  },
  "sf.tri3": {
    title: "Drive tri-state",
    desire: "Enabled data drives the bus no Dispositivo Vivo.",
    goal: "Lei: BUS = EN ∧ D no Dispositivo Vivo.",
    blurb: "Lei: Tri-state drive — enable with data drives bus on Dispositivo Vivo.",
    reward: "Tri-state drive acende o Dispositivo Vivo",
  },
  "sf.od3": {
    title: "Fio open-drain",
    desire: "Pull-up with idle floats high no Dispositivo Vivo.",
    goal: "Lei: WIRE = PULL ∧ IDLE no Dispositivo Vivo.",
    blurb: "Lei: Open-drain — pull-up with idle floats high on Dispositivo Vivo.",
    reward: "Open-drain acende o Dispositivo Vivo",
  },
  "sf.hyst3": {
    title: "Banda de histerese",
    desire: "Input past band switches with hysteresis no Dispositivo Vivo.",
    goal: "Lei: OUT = IN ∧ BAND no Dispositivo Vivo.",
    blurb: "Lei: Hysteresis — input with band switches cleanly on Dispositivo Vivo.",
    reward: "Hysteresis acende o Dispositivo Vivo",
  },
  "sf.zdet3": {
    title: "Detect de Z flutuante",
    desire: "Floating sense detects Z no Dispositivo Vivo.",
    goal: "Lei: Z = FLOAT ∧ SENSE no Dispositivo Vivo.",
    blurb: "Lei: Z detect — floating sense detects Z on Dispositivo Vivo.",
    reward: "Z detect acende o Dispositivo Vivo",
  },
  "sf.maj4": {
    title: "Voto de maioria",
    desire: "Two of three agreeing pair votes majority no Dispositivo Vivo.",
    goal: "Lei: MAJ = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: Majority — agreeing pair votes majority on Dispositivo Vivo.",
    reward: "Majority acende o Dispositivo Vivo",
  },
  "sf.schmitt3": {
    title: "Limpeza Schmitt",
    desire: "Enabled slow edge cleans through Schmitt no Dispositivo Vivo.",
    goal: "Lei: CLEAN = SLOW ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Schmitt clean — enabled slow edge cleans on Dispositivo Vivo.",
    reward: "Schmitt clean acende o Dispositivo Vivo",
  },
  "sf.setup3": {
    title: "Setup slack ok",
    desire: "Stable data before clock meets setup no Dispositivo Vivo.",
    goal: "Lei: OK = DATA ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: Setup OK — data with clock edge meets setup on Dispositivo Vivo.",
    reward: "Setup OK acende o Dispositivo Vivo",
  },
  "sf.hold3": {
    title: "Hold apos borda",
    desire: "Data held past the edge meets hold no Dispositivo Vivo.",
    goal: "Lei: HOLD = DATA ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: Hold OK — data after edge meets hold on Dispositivo Vivo.",
    reward: "Hold OK acende o Dispositivo Vivo",
  },
  "sf.skew3": {
    title: "Budget de skew de clock",
    desire: "Skew within slack keeps the budget no Dispositivo Vivo.",
    goal: "Lei: BUDGET = SKEW ∧ SLACK no Dispositivo Vivo.",
    blurb: "Lei: Skew budget — skew with slack stays in budget on Dispositivo Vivo.",
    reward: "Skew budget acende o Dispositivo Vivo",
  },
  "sf.meta3": {
    title: "Resolve de metaestabilidade",
    desire: "Waiting through metastability resolves the sample no Dispositivo Vivo.",
    goal: "Lei: RES = META ∧ WAIT no Dispositivo Vivo.",
    blurb: "Lei: Meta resolve — wait through metastability resolves on Dispositivo Vivo.",
    reward: "Meta resolve acende o Dispositivo Vivo",
  },
  "sf.sync3": {
    title: "Lock de sync two-flop",
    desire: "Synced data on local clock locks the domain no Dispositivo Vivo.",
    goal: "Lei: LOCK = D ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: Sync lock — data on local clock locks domain on Dispositivo Vivo.",
    reward: "Sync lock acende o Dispositivo Vivo",
  },
  "sf.async3": {
    title: "Captura de assert async",
    desire: "Enabled async assert is caught for sync no Dispositivo Vivo.",
    goal: "Lei: CATCH = ASYNC ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Async catch — enabled async assert is caught on Dispositivo Vivo.",
    reward: "Async catch acende o Dispositivo Vivo",
  },
  "sf.edge3": {
    title: "Pulso de borda de subida",
    desire: "Rise detect with previous low makes a one-cycle pulse no Dispositivo Vivo.",
    goal: "Lei: PULSE = D ∧ PREV no Dispositivo Vivo.",
    blurb: "Lei: Rise pulse — D with PREV low pattern pulses on Dispositivo Vivo.",
    reward: "Rise pulse acende o Dispositivo Vivo",
  },
  "sf.latch3": {
    title: "Latch de nivel aberto",
    desire: "Open gate passes D to Q no Dispositivo Vivo.",
    goal: "Lei: Q = D ∧ G no Dispositivo Vivo.",
    blurb: "Lei: Latch open — gate high passes D to Q on Dispositivo Vivo.",
    reward: "Latch open acende o Dispositivo Vivo",
  },
  "sf.pc3": {
    title: "PC mais quatro",
    desire: "Enabled PC advances to next sequential fetch no Dispositivo Vivo.",
    goal: "Lei: NPC = PC ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: PC+4 — enabled PC advances next fetch on Dispositivo Vivo.",
    reward: "PC+4 acende o Dispositivo Vivo",
  },
  "sf.imm3": {
    title: "Pick de mux de immediate",
    desire: "Select with raw field forms the immediate no Dispositivo Vivo.",
    goal: "Lei: IMM = SEL ∧ RAW no Dispositivo Vivo.",
    blurb: "Lei: Imm mux — select with raw forms immediate on Dispositivo Vivo.",
    reward: "Imm mux acende o Dispositivo Vivo",
  },
  "sf.alu4": {
    title: "Enable de op da ALU",
    desire: "Enabled op drives the ALU result no Dispositivo Vivo.",
    goal: "Lei: Y = OP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: ALU enable — enabled op drives result on Dispositivo Vivo.",
    reward: "ALU enable acende o Dispositivo Vivo",
  },
  "sf.beq3": {
    title: "Take de branch equal",
    desire: "Enabled equal comparison takes the branch no Dispositivo Vivo.",
    goal: "Lei: TAKE = EQ ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: BEQ take — enabled equal takes branch on Dispositivo Vivo.",
    reward: "BEQ take acende o Dispositivo Vivo",
  },
  "sf.lw3": {
    title: "Disparo de load word",
    desire: "Enabled memory access fires load word no Dispositivo Vivo.",
    goal: "Lei: LOAD = MEM ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: LW fire — enabled mem access loads word on Dispositivo Vivo.",
    reward: "LW fire acende o Dispositivo Vivo",
  },
  "sf.sw4": {
    title: "Disparo de store word",
    desire: "Enabled memory access fires store word no Dispositivo Vivo.",
    goal: "Lei: STORE = MEM ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: SW fire — enabled mem access stores word on Dispositivo Vivo.",
    reward: "SW fire acende o Dispositivo Vivo",
  },
  "sf.csr3": {
    title: "Enable de leitura CSR",
    desire: "Enabled CSR access returns read data no Dispositivo Vivo.",
    goal: "Lei: RDATA = CSR ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: CSR read — enabled CSR returns data on Dispositivo Vivo.",
    reward: "CSR read acende o Dispositivo Vivo",
  },
  "sf.trap3": {
    title: "Take de vetor de trap",
    desire: "Enabled exception takes the trap vector no Dispositivo Vivo.",
    goal: "Lei: VEC = EXC ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Trap vector — enabled exception vectors on Dispositivo Vivo.",
    reward: "Trap vector acende o Dispositivo Vivo",
  },
  "sf.pred2": {
    title: "Take de predicao de branch",
    desire: "Valid prediction takes the branch no Dispositivo Vivo.",
    goal: "Lei: TAKE = PRED ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Predict take — valid prediction takes branch on Dispositivo Vivo.",
    reward: "Predict take acende o Dispositivo Vivo",
  },
  "sf.btb4": {
    title: "Hit de target BTB",
    desire: "Valid tag match hits the BTB no Dispositivo Vivo.",
    goal: "Lei: HIT = TAG ∧ V no Dispositivo Vivo.",
    blurb: "Lei: BTB hit — valid tag match hits BTB on Dispositivo Vivo.",
    reward: "BTB hit acende o Dispositivo Vivo",
  },
  "sf.flush2": {
    title: "Flush de pipe por mispredict",
    desire: "Enabled mispredict flushes the pipe no Dispositivo Vivo.",
    goal: "Lei: FLUSH = MISP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Pipe flush — enabled mispredict flushes on Dispositivo Vivo.",
    reward: "Pipe flush acende o Dispositivo Vivo",
  },
  "sf.stall2": {
    title: "Stall load-use",
    desire: "Load followed by use stalls the pipe no Dispositivo Vivo.",
    goal: "Lei: STALL = LOAD ∧ USE no Dispositivo Vivo.",
    blurb: "Lei: Load-use stall — load with use stalls on Dispositivo Vivo.",
    reward: "Load-use stall acende o Dispositivo Vivo",
  },
  "sf.haz2": {
    title: "Detect de hazard de dados",
    desire: "Either WAW or RAW asserts a data hazard no Dispositivo Vivo.",
    goal: "Lei: HAZ = WAW ∨ RAW no Dispositivo Vivo.",
    blurb: "Lei: Data hazard — WAW or RAW asserts hazard on Dispositivo Vivo.",
    reward: "Data hazard acende o Dispositivo Vivo",
  },
  "sf.fwd4": {
    title: "Select de forward EX/MEM",
    desire: "Enabled match selects EX/MEM forward no Dispositivo Vivo.",
    goal: "Lei: FWD = MATCH ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Forward select — enabled match forwards on Dispositivo Vivo.",
    reward: "Forward select acende o Dispositivo Vivo",
  },
  "sf.kill4": {
    title: "Kill de op younger",
    desire: "Flush of a younger op kills it no Dispositivo Vivo.",
    goal: "Lei: KILL = FLUSH ∧ YOUNG no Dispositivo Vivo.",
    blurb: "Lei: Younger kill — flush kills younger ops on Dispositivo Vivo.",
    reward: "Younger kill acende o Dispositivo Vivo",
  },
  "sf.wb4": {
    title: "Grant de porta writeback",
    desire: "Ready writeback with request grants the port no Dispositivo Vivo.",
    goal: "Lei: GNT = READY ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: WB grant — ready request grants writeback on Dispositivo Vivo.",
    reward: "WB grant acende o Dispositivo Vivo",
  },
  "sf.beat4": {
    title: "Disparo de beat ready-valid",
    desire: "Valid and ready together fire one beat no Dispositivo Vivo.",
    goal: "Lei: FIRE = VALID ∧ READY no Dispositivo Vivo.",
    blurb: "Lei: Beat fire — valid with ready transfers one beat on Dispositivo Vivo.",
    reward: "Beat fire acende o Dispositivo Vivo",
  },
  "sf.burst4": {
    title: "Inicio de burst por comprimento",
    desire: "Nonzero length with go starts a burst no Dispositivo Vivo.",
    goal: "Lei: START = LEN ∧ GO no Dispositivo Vivo.",
    blurb: "Lei: Burst start — length with go starts burst on Dispositivo Vivo.",
    reward: "Burst start acende o Dispositivo Vivo",
  },
  "sf.id4": {
    title: "Complete por match de mesmo ID",
    desire: "Matching ID with valid completes the transaction no Dispositivo Vivo.",
    goal: "Lei: DONE = SAME ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: ID match — same ID with valid completes on Dispositivo Vivo.",
    reward: "ID match acende o Dispositivo Vivo",
  },
  "sf.cred4": {
    title: "Permissao de send por credito",
    desire: "Nonzero credit with request allows send no Dispositivo Vivo.",
    goal: "Lei: SEND = CNT ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: Credit send — credit with request allows send on Dispositivo Vivo.",
    reward: "Credit send acende o Dispositivo Vivo",
  },
  "sf.vc4": {
    title: "Avanco de credito de classe VC",
    desire: "Classed credit advances the virtual channel no Dispositivo Vivo.",
    goal: "Lei: ADV = CLASS ∧ CRED no Dispositivo Vivo.",
    blurb: "Lei: VC advance — classed credit advances VC on Dispositivo Vivo.",
    reward: "VC advance acende o Dispositivo Vivo",
  },
  "sf.lock4": {
    title: "Hold de bus lock",
    desire: "Owner with lock keeps the bus held no Dispositivo Vivo.",
    goal: "Lei: HOLD = OWN ∧ LOCK no Dispositivo Vivo.",
    blurb: "Lei: Bus lock — owner with lock holds bus on Dispositivo Vivo.",
    reward: "Bus lock acende o Dispositivo Vivo",
  },
  "sf.split4": {
    title: "Enable de split de lanes",
    desire: "Enabled wide bus splits into lanes no Dispositivo Vivo.",
    goal: "Lei: SPLIT = WIDE ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Lane split — enabled wide splits lanes on Dispositivo Vivo.",
    reward: "Lane split acende o Dispositivo Vivo",
  },
  "sf.rdy2": {
    title: "Ready por espaco ativo",
    desire: "Active link with free space is ready no Dispositivo Vivo.",
    goal: "Lei: READY = SPACE ∧ ACTIVE no Dispositivo Vivo.",
    blurb: "Lei: Active ready — active with space is ready on Dispositivo Vivo.",
    reward: "Active ready acende o Dispositivo Vivo",
  },
  "sf.moore2": {
    title: "Lampada Moore de estado",
    desire: "Both state bits high light the Moore output no Dispositivo Vivo.",
    goal: "Lei: OUT = S1 ∧ S0 no Dispositivo Vivo.",
    blurb: "Lei: Moore lamp — state-only output when both bits high on Dispositivo Vivo.",
    reward: "Moore lamp acende o Dispositivo Vivo",
  },
  "sf.mealy2": {
    title: "Gate Mealy de input",
    desire: "State and input together fire the Mealy output no Dispositivo Vivo.",
    goal: "Lei: Z = S ∧ X no Dispositivo Vivo.",
    blurb: "Lei: Mealy gate — state and input fire output on Dispositivo Vivo.",
    reward: "Mealy gate acende o Dispositivo Vivo",
  },
  "sf.onehot2": {
    title: "Check legal one-hot",
    desire: "Exactly one hot bit keeps encoding legal no Dispositivo Vivo.",
    goal: "Lei: OK = W0 ⊕ W1 no Dispositivo Vivo.",
    blurb: "Lei: One-hot OK — exclusive single hot is legal on Dispositivo Vivo.",
    reward: "One-hot OK acende o Dispositivo Vivo",
  },
  "sf.jk2": {
    title: "Arm de toggle JK",
    desire: "J and K both high arm toggle no Dispositivo Vivo.",
    goal: "Lei: T = J ∧ K no Dispositivo Vivo.",
    blurb: "Lei: JK toggle — both high arms toggle on Dispositivo Vivo.",
    reward: "JK toggle acende o Dispositivo Vivo",
  },
  "sf.sr2": {
    title: "Detect de SR proibido",
    desire: "Set and reset both high mark forbidden no Dispositivo Vivo.",
    goal: "Lei: BAD = S ∧ R no Dispositivo Vivo.",
    blurb: "Lei: SR forbidden — both high is illegal on Dispositivo Vivo.",
    reward: "SR forbidden acende o Dispositivo Vivo",
  },
  "sf.toggle2": {
    title: "Gate de enable T",
    desire: "T high on clock edge enables toggle no Dispositivo Vivo.",
    goal: "Lei: EN = T ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: T enable — T with clock enables toggle on Dispositivo Vivo.",
    reward: "T enable acende o Dispositivo Vivo",
  },
  "sf.traffic2": {
    title: "Grant de walk no semaforo",
    desire: "Button during green grants walk no Dispositivo Vivo.",
    goal: "Lei: WALK = BTN ∧ GREEN no Dispositivo Vivo.",
    blurb: "Lei: Traffic walk — button on green grants walk on Dispositivo Vivo.",
    reward: "Traffic walk acende o Dispositivo Vivo",
  },
  "sf.mutex2": {
    title: "Grant unico de mutex",
    desire: "Request while free grants the mutex no Dispositivo Vivo.",
    goal: "Lei: GNT = REQ ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: Mutex grant — request while free grants on Dispositivo Vivo.",
    reward: "Mutex grant acende o Dispositivo Vivo",
  },
  "sf.tag3": {
    title: "Match tag-indice",
    desire: "Tag and index together match the line no Dispositivo Vivo.",
    goal: "Lei: MATCH = TAG ∧ IDX no Dispositivo Vivo.",
    blurb: "Lei: Tag match — tag with index matches line on Dispositivo Vivo.",
    reward: "Tag match acende o Dispositivo Vivo",
  },
  "sf.way4": {
    title: "Hit de way valido",
    desire: "A valid selected way lights HIT no Dispositivo Vivo.",
    goal: "Lei: HIT = WAY ∧ V no Dispositivo Vivo.",
    blurb: "Lei: Way hit — valid way select hits on Dispositivo Vivo.",
    reward: "Way hit acende o Dispositivo Vivo",
  },
  "sf.set3": {
    title: "Select de set habilitado",
    desire: "Enabled index selects the set no Dispositivo Vivo.",
    goal: "Lei: SEL = IDX ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Set select — enabled index selects set on Dispositivo Vivo.",
    reward: "Set select acende o Dispositivo Vivo",
  },
  "sf.lru3": {
    title: "Escolha de vitima LRU",
    desire: "A replace need picks the LRU way no Dispositivo Vivo.",
    goal: "Lei: PICK = LRU ∧ NEED no Dispositivo Vivo.",
    blurb: "Lei: LRU pick — need picks LRU victim on Dispositivo Vivo.",
    reward: "LRU pick acende o Dispositivo Vivo",
  },
  "sf.mesi4": {
    title: "Probe MESI shared",
    desire: "A probe that hits enters Shared no Dispositivo Vivo.",
    goal: "Lei: S = PROBE ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: MESI shared — probe hit enters S on Dispositivo Vivo.",
    reward: "MESI shared acende o Dispositivo Vivo",
  },
  "sf.inv4": {
    title: "Invalidate de snoop",
    desire: "A snoop that hits invalidates the line no Dispositivo Vivo.",
    goal: "Lei: INV = SNOOP ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: Snoop inval — snoop hit invalidates on Dispositivo Vivo.",
    reward: "Snoop inval acende o Dispositivo Vivo",
  },
  "sf.wb3": {
    title: "Disparo de writeback sujo",
    desire: "Evicting a dirty line fires writeback no Dispositivo Vivo.",
    goal: "Lei: WB = DIRTY ∧ EVICT no Dispositivo Vivo.",
    blurb: "Lei: Writeback fire — dirty evict writes back on Dispositivo Vivo.",
    reward: "Writeback fire acende o Dispositivo Vivo",
  },
  "sf.fill3": {
    title: "Pedido de fill em miss",
    desire: "An enabled miss issues a fill request no Dispositivo Vivo.",
    goal: "Lei: REQ = MISS ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Fill request — enabled miss requests fill on Dispositivo Vivo.",
    reward: "Fill request acende o Dispositivo Vivo",
  },
  "sf.sop2": {
    title: "Cobertura SOP de qualquer termo",
    desire: "Qualquer termo produto cobrindo acende COVER no Dispositivo Vivo.",
    goal: "Lei: COVER = TERM0 ∨ TERM1 no Dispositivo Vivo.",
    blurb: "Lei: SOP cover — qualquer termo produto cobre no Dispositivo Vivo.",
    reward: "SOP cover acende o Dispositivo Vivo",
  },
  "sf.pos2": {
    title: "Hold POS de todas as clausulas",
    desire: "Todas as clausulas soma segurando acendem HOLD no Dispositivo Vivo.",
    goal: "Lei: HOLD = CLAUSE0 ∧ CLAUSE1 no Dispositivo Vivo.",
    blurb: "Lei: POS hold — toda clausula soma deve segurar no Dispositivo Vivo.",
    reward: "POS hold acende o Dispositivo Vivo",
  },
  "sf.prime2": {
    title: "Primo essencial unico",
    desire: "Um primo que cobre sozinho acende ESS no Dispositivo Vivo.",
    goal: "Lei: ESS = PRIME ∧ UNIQUE no Dispositivo Vivo.",
    blurb: "Lei: Essential prime — primo unico e essencial no Dispositivo Vivo.",
    reward: "Essential prime acende o Dispositivo Vivo",
  },
  "sf.cov3": {
    title: "Cobertura total do on-set",
    desire: "On-set inteiro coberto acende FULL no Dispositivo Vivo.",
    goal: "Lei: FULL = ON ∧ COVERED no Dispositivo Vivo.",
    blurb: "Lei: Full cover — on-set inteiro coberto no Dispositivo Vivo.",
    reward: "Full cover acende o Dispositivo Vivo",
  },
  "sf.nand4": {
    title: "NAND dos dois inputs",
    desire: "NAND dos dois inputs dirige Y no Dispositivo Vivo.",
    goal: "Lei: Y = ¬(A ∧ B) no Dispositivo Vivo.",
    blurb: "Lei: NAND both — baixo so quando ambos altos no Dispositivo Vivo.",
    reward: "NAND both acende o Dispositivo Vivo",
  },
  "sf.nor4": {
    title: "NOR de qualquer input",
    desire: "NOR de qualquer input dirige Y no Dispositivo Vivo.",
    goal: "Lei: Y = ¬(A ∨ B) no Dispositivo Vivo.",
    blurb: "Lei: NOR either — alto so quando ambos baixos no Dispositivo Vivo.",
    reward: "NOR either acende o Dispositivo Vivo",
  },
  "sf.dist3": {
    title: "Distribuicao AND-sobre-OR",
    desire: "AND distribuido sobre OR acende EXP no Dispositivo Vivo.",
    goal: "Lei: EXP testemunha A ∧ (B ∨ C) no Dispositivo Vivo.",
    blurb: "Lei: Distribute expand — AND distribui sobre OR no Dispositivo Vivo.",
    reward: "Distribute expand acende o Dispositivo Vivo",
  },
  "sf.compl3": {
    title: "Push de complemento DeMorgan",
    desire: "Complemento empurrado pelo AND acende PUSH no Dispositivo Vivo.",
    goal: "Lei: PUSH = ¬A ∨ ¬B no Dispositivo Vivo.",
    blurb: "Lei: Complement push — NOT pelo AND vira OR no Dispositivo Vivo.",
    reward: "Complement push acende o Dispositivo Vivo",
  },
  "sf.div3": {
    title: "Enable de op divide",
    desire: "Um opcode divide habilitado dirige o divisor no Dispositivo Vivo.",
    goal: "Lei: DIV = OP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Div enable — op div habilitada divide no Dispositivo Vivo.",
    reward: "Div enable acende o Dispositivo Vivo",
  },
  "sf.rem2": {
    title: "Enable de op remainder",
    desire: "Um opcode remainder habilitado dirige a unidade de remainder no Dispositivo Vivo.",
    goal: "Lei: REM = OP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Rem enable — op rem habilitada faz remainder no Dispositivo Vivo.",
    reward: "Rem enable acende o Dispositivo Vivo",
  },
  "sf.fence3": {
    title: "Fence de memoria pred-succ",
    desire: "Conjuntos pred e succ juntos ordenam memoria no Dispositivo Vivo.",
    goal: "Lei: FENCE = PRED ∧ SUCC no Dispositivo Vivo.",
    blurb: "Lei: Memory fence — pred-succ ordena memoria no Dispositivo Vivo.",
    reward: "Memory fence acende o Dispositivo Vivo",
  },
  "sf.ecall2": {
    title: "Trap de system-call",
    desire: "Um system call habilitado toma trap no Dispositivo Vivo.",
    goal: "Lei: TRAP = SYS ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: ECALL trap — system call habilitada toma trap no Dispositivo Vivo.",
    reward: "ECALL trap acende o Dispositivo Vivo",
  },
  "sf.mux2": {
    title: "Select que dirige data1",
    desire: "Um select high dirige data1 pelo mux de datapath no Dispositivo Vivo.",
    goal: "Lei: Y = SEL ∧ D1 no Dispositivo Vivo.",
    blurb: "Lei: Datapath mux — select dirige data1 no Dispositivo Vivo.",
    reward: "Datapath mux acende o Dispositivo Vivo",
  },
  "sf.isa2": {
    title: "Hit de opcode casado",
    desire: "Um opcode casado da hit no decoder ISA no Dispositivo Vivo.",
    goal: "Lei: HIT = OPC ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: ISA opcode hit — opcode casado da hit na ISA no Dispositivo Vivo.",
    reward: "ISA opcode hit acende o Dispositivo Vivo",
  },
  "sf.sub2": {
    title: "Enable de op subtract",
    desire: "Um opcode subtract habilitado dirige o path de sub da ALU no Dispositivo Vivo.",
    goal: "Lei: SUB = OP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Sub enable — op sub habilitada subtrai no Dispositivo Vivo.",
    reward: "Sub enable acende o Dispositivo Vivo",
  },
  "sf.add3": {
    title: "Enable de op add",
    desire: "Um opcode add habilitado dirige o path de add da ALU no Dispositivo Vivo.",
    goal: "Lei: ADD = OP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Add enable — op add habilitada soma no Dispositivo Vivo.",
    reward: "Add enable acende o Dispositivo Vivo",
  },
  "sf.merge3": {
    title: "Merge wide de dual-lane",
    desire: "Ambas lanes narrow presentes fazem merge em beat wide no Dispositivo Vivo.",
    goal: "Lei: WIDE = L0 ∧ L1 no Dispositivo Vivo.",
    blurb: "Lei: Lane merge — ambas lanes fazem merge wide no Dispositivo Vivo.",
    reward: "Lane merge acende o Dispositivo Vivo",
  },
  "sf.wide2": {
    title: "Pack narrow para wide",
    desire: "Beats narrow empacotados formam transfer wide no Dispositivo Vivo.",
    goal: "Lei: WIDE = NARROW ∧ PACK no Dispositivo Vivo.",
    blurb: "Lei: Width pack — narrow empacotado vira wide no Dispositivo Vivo.",
    reward: "Width pack acende o Dispositivo Vivo",
  },
  "sf.req3": {
    title: "Request de address valid",
    desire: "Um address valid emite request de bus no Dispositivo Vivo.",
    goal: "Lei: REQ = ADDR ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Address request — address valid emite request no Dispositivo Vivo.",
    reward: "Address request acende o Dispositivo Vivo",
  },
  "sf.resp3": {
    title: "Done de response last-data",
    desire: "Last data beat completa a response no Dispositivo Vivo.",
    goal: "Lei: DONE = DATA ∧ LAST no Dispositivo Vivo.",
    blurb: "Lei: Response done — last data completa response no Dispositivo Vivo.",
    reward: "Response done acende o Dispositivo Vivo",
  },
  "sf.arb3": {
    title: "Busy de arbiter any-request",
    desire: "Qualquer request outstanding mantem o arbiter busy no Dispositivo Vivo.",
    goal: "Lei: BUSY = REQA ∨ REQB no Dispositivo Vivo.",
    blurb: "Lei: Arbiter busy — qualquer request mantem arbiter busy no Dispositivo Vivo.",
    reward: "Arbiter busy acende o Dispositivo Vivo",
  },
  "sf.skid4": {
    title: "Stall skid full-valid",
    desire: "Um skid buffer full com valid entrante stall o input no Dispositivo Vivo.",
    goal: "Lei: STALL = FULL ∧ IN_V no Dispositivo Vivo.",
    blurb: "Lei: Skid stall — full com valid stall o input no Dispositivo Vivo.",
    reward: "Skid stall acende o Dispositivo Vivo",
  },
  "sf.flit4": {
    title: "End-of-packet de tail valid",
    desire: "Um tail flit valid marca end-of-packet no Dispositivo Vivo.",
    goal: "Lei: EOP = TAIL ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: End-of-packet — tail valid termina packet no Dispositivo Vivo.",
    reward: "End-of-packet acende o Dispositivo Vivo",
  },
  "sf.qos4": {
    title: "Win weighted eligible",
    desire: "Um flow eligible com weight vence arbitragem QoS no Dispositivo Vivo.",
    goal: "Lei: WIN = WEIGHT ∧ ELIG no Dispositivo Vivo.",
    blurb: "Lei: QoS weight win — eligible com weight vence no Dispositivo Vivo.",
    reward: "QoS weight win acende o Dispositivo Vivo",
  },
  "sf.lsq2": {
    title: "Allocate de load no LSQ",
    desire: "Um load com address conhecido entra na load-store queue no Dispositivo Vivo.",
    goal: "Lei: ENT = LD ∧ ADDR no Dispositivo Vivo.",
    blurb: "Lei: LSQ allocate — load com address entra no LSQ no Dispositivo Vivo.",
    reward: "LSQ allocate acende o Dispositivo Vivo",
  },
  "sf.stq2": {
    title: "Enqueue de store no STQ",
    desire: "Um store com data entra na store queue no Dispositivo Vivo.",
    goal: "Lei: Q = ST ∧ DATA no Dispositivo Vivo.",
    blurb: "Lei: STQ enqueue — store com data entra na fila no Dispositivo Vivo.",
    reward: "STQ enqueue acende o Dispositivo Vivo",
  },
  "sf.byp3": {
    title: "Bypass producer-need",
    desire:
      "Um result producer que um dependente precisa faz bypass do regfile no Dispositivo Vivo.",
    goal: "Lei: BYP = PROD ∧ NEED no Dispositivo Vivo.",
    blurb: "Lei: Bypass forward — producer que atende need faz bypass no Dispositivo Vivo.",
    reward: "Bypass forward acende o Dispositivo Vivo",
  },
  "sf.raw3": {
    title: "Hazard RAW write-read",
    desire: "Um write seguido de read do mesmo registrador e hazard RAW no Dispositivo Vivo.",
    goal: "Lei: HAZ = WR ∧ RD no Dispositivo Vivo.",
    blurb: "Lei: RAW hazard — write-read do mesmo reg e hazard no Dispositivo Vivo.",
    reward: "RAW hazard acende o Dispositivo Vivo",
  },
  "sf.fwd2": {
    title: "Source forward EX-or-MEM",
    desire: "Stage EX ou MEM pode fornecer source de forward no Dispositivo Vivo.",
    goal: "Lei: SEL = EX ∨ MEM no Dispositivo Vivo.",
    blurb: "Lei: Forward select — stage EX ou MEM pode fazer forward no Dispositivo Vivo.",
    reward: "Forward select acende o Dispositivo Vivo",
  },
  "sf.rob2": {
    title: "Allocate de slot do ROB",
    desire: "Um pedido de alloc com space livre toma um slot do ROB no Dispositivo Vivo.",
    goal: "Lei: SLOT = ALLOC ∧ SPACE no Dispositivo Vivo.",
    blurb: "Lei: ROB allocate — alloc com space toma slot no Dispositivo Vivo.",
    reward: "ROB allocate acende o Dispositivo Vivo",
  },
  "sf.iq2": {
    title: "Enter de dispatch na IQ",
    desire: "Um dispatch com room livre na IQ entra na issue queue no Dispositivo Vivo.",
    goal: "Lei: IQ = DISP ∧ ROOM no Dispositivo Vivo.",
    blurb: "Lei: IQ dispatch — dispatch com room entra na IQ no Dispositivo Vivo.",
    reward: "IQ dispatch acende o Dispositivo Vivo",
  },
  "sf.wake4": {
    title: "Wake de waiter por done",
    desire: "Um result completo acorda um dependente em wait no Dispositivo Vivo.",
    goal: "Lei: WAKE = DONE ∧ WAIT no Dispositivo Vivo.",
    blurb: "Lei: Wake waiting — result done acorda waiter no Dispositivo Vivo.",
    reward: "Wake waiting acende o Dispositivo Vivo",
  },
  "sf.cla3": {
    title: "CLA generate-or-propagate",
    desire: "Generate ou propagate arma o arm de carry CLA no Dispositivo Vivo.",
    goal: "Lei: C = G ∨ P no Dispositivo Vivo.",
    blurb: "Lei: CLA carry arm — generate ou propagate arma carry no Dispositivo Vivo.",
    reward: "CLA carry arm acende o Dispositivo Vivo",
  },
  "sf.rot2": {
    title: "Rotate com shift amount",
    desire: "Um input com shift amount nonzero rotaciona no Dispositivo Vivo.",
    goal: "Lei: OUT = IN ∧ SH no Dispositivo Vivo.",
    blurb: "Lei: Rotate enable — input com shift rotaciona no Dispositivo Vivo.",
    reward: "Rotate enable acende o Dispositivo Vivo",
  },
  "sf.pop3": {
    title: "Bit enabled de popcount",
    desire: "Um one-bit enabled contribui para population count no Dispositivo Vivo.",
    goal: "Lei: CNT = BIT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Popcount bit — one-bits enabled contam no Dispositivo Vivo.",
    reward: "Popcount bit acende o Dispositivo Vivo",
  },
  "sf.bcd2": {
    title: "Enable de binary-to-BCD",
    desire: "Binary input enabled converte para BCD no Dispositivo Vivo.",
    goal: "Lei: BCD = BIN ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: BCD convert — binary enabled vira BCD no Dispositivo Vivo.",
    reward: "BCD convert acende o Dispositivo Vivo",
  },
  "sf.crc2": {
    title: "Step CRC poly-data",
    desire: "Data com polinomio ativo atualiza o CRC no Dispositivo Vivo.",
    goal: "Lei: CRC = DATA ∧ POLY no Dispositivo Vivo.",
    blurb: "Lei: CRC step — data com poly atualiza CRC no Dispositivo Vivo.",
    reward: "CRC step acende o Dispositivo Vivo",
  },
  "sf.lut2": {
    title: "Read de address LUT enabled",
    desire: "Um address enabled le a lookup table no Dispositivo Vivo.",
    goal: "Lei: DOUT = ADDR ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: LUT read — address enabled le LUT no Dispositivo Vivo.",
    reward: "LUT read acende o Dispositivo Vivo",
  },
  "sf.cmp3": {
    title: "Greater-than enabled",
    desire: "Um compare greater-than enabled afirma no Dispositivo Vivo.",
    goal: "Lei: GT = AGT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Compare GT — greater-than enabled afirma no Dispositivo Vivo.",
    reward: "Compare GT acende o Dispositivo Vivo",
  },
  "sf.shl2": {
    title: "Shift left logico",
    desire: "Um input com amount nonzero faz shift left no Dispositivo Vivo.",
    goal: "Lei: OUT = IN ∧ SH no Dispositivo Vivo.",
    blurb: "Lei: Shift left — input com amount faz shift left no Dispositivo Vivo.",
    reward: "Shift left acende o Dispositivo Vivo",
  },
  "sf.beat3": {
    title: "Fire de beat ready-valid",
    desire: "Valid e ready ambos high disparam um beat de transfer no Dispositivo Vivo.",
    goal: "Lei: FIRE = VALID ∧ READY no Dispositivo Vivo.",
    blurb: "Lei: Ready-valid beat — ambos high disparam beat no Dispositivo Vivo.",
    reward: "Ready-valid beat acende o Dispositivo Vivo",
  },
  "sf.burst3": {
    title: "Open de burst length-start",
    desire: "Um length nonzero com start abre um burst multi-beat no Dispositivo Vivo.",
    goal: "Lei: BURST = LEN ∧ START no Dispositivo Vivo.",
    blurb: "Lei: Burst start — length com start abre burst no Dispositivo Vivo.",
    reward: "Burst start acende o Dispositivo Vivo",
  },
  "sf.id3": {
    title: "Match de response same-id",
    desire: "Um id request/response same valid completa a transacao no Dispositivo Vivo.",
    goal: "Lei: MATCH = SAME ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: ID match — ids same valid completam txn no Dispositivo Vivo.",
    reward: "ID match acende o Dispositivo Vivo",
  },
  "sf.cred3": {
    title: "Send com credit nonzero",
    desire: "Um contador de credit nonzero permite send no Dispositivo Vivo.",
    goal: "Lei: OK = CNT ∧ SEND no Dispositivo Vivo.",
    blurb: "Lei: Credit check — credit nonzero permite send no Dispositivo Vivo.",
    reward: "Credit check acende o Dispositivo Vivo",
  },
  "sf.vc3": {
    title: "Go de credit VC classed",
    desire: "Um canal virtual classed com credit avanca no Dispositivo Vivo.",
    goal: "Lei: GO = CLASS ∧ CRED no Dispositivo Vivo.",
    blurb: "Lei: VC credit go — credit classed avanca VC no Dispositivo Vivo.",
    reward: "VC credit go acende o Dispositivo Vivo",
  },
  "sf.lock3": {
    title: "Hold de bus lock do owner",
    desire: "Um owner que faz hold mantem bus lock exclusivo no Dispositivo Vivo.",
    goal: "Lei: LOCK = OWN ∧ HOLD no Dispositivo Vivo.",
    blurb: "Lei: Bus lock hold — hold do owner mantem lock no Dispositivo Vivo.",
    reward: "Bus lock hold acende o Dispositivo Vivo",
  },
  "sf.split3": {
    title: "Split de lane de beat wide",
    desire: "Um beat wide habilitado faz split em lanes narrow no Dispositivo Vivo.",
    goal: "Lei: LANE = WIDE ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Lane split — wide habilitado faz split de lanes no Dispositivo Vivo.",
    reward: "Lane split acende o Dispositivo Vivo",
  },
  "sf.rdy3": {
    title: "Ready de space active",
    desire: "Um sink active com space livre afirma ready no Dispositivo Vivo.",
    goal: "Lei: READY = SPACE ∧ ACTIVE no Dispositivo Vivo.",
    blurb: "Lei: Downstream ready — active com space e ready no Dispositivo Vivo.",
    reward: "Downstream ready acende o Dispositivo Vivo",
  },
  "sf.noise2": {
    title: "Banda safe de noise-margin",
    desire: "Um input dentro da noise margin fica digitalmente safe no Dispositivo Vivo.",
    goal: "Lei: SAFE = VIN ∧ MARGIN no Dispositivo Vivo.",
    blurb: "Lei: Noise margin safe — input dentro da margin fica safe no Dispositivo Vivo.",
    reward: "Noise margin safe acende o Dispositivo Vivo",
  },
  "sf.glitch3": {
    title: "Glitch de transition com hazard",
    desire: "Um hazard durante uma transition produz glitch no Dispositivo Vivo.",
    goal: "Lei: GLITCH = HAZ ∧ TRANS no Dispositivo Vivo.",
    blurb: "Lei: Static hazard glitch — hazard em transition gera glitch no Dispositivo Vivo.",
    reward: "Hazard transition glitch acende o Dispositivo Vivo",
  },
  "sf.tri2": {
    title: "Drive de bus tri-state",
    desire: "Data habilitada dirige o bus compartilhado no Dispositivo Vivo.",
    goal: "Lei: BUS = EN ∧ D no Dispositivo Vivo.",
    blurb: "Lei: Tri-state drive — data habilitada dirige o bus no Dispositivo Vivo.",
    reward: "Tri-state drive acende o Dispositivo Vivo",
  },
  "sf.od2": {
    title: "Pull idle open-drain",
    desire: "Um pull-up com open-drain idle flutua o fio high no Dispositivo Vivo.",
    goal: "Lei: WIRE = PULL ∧ IDLE no Dispositivo Vivo.",
    blurb: "Lei: Open-drain wire — pull-up com idle flutua high no Dispositivo Vivo.",
    reward: "Open-drain wire acende o Dispositivo Vivo",
  },
  "sf.hyst2": {
    title: "Switch de banda de hysteresis",
    desire: "Um input alem da banda de hysteresis comuta limpo no Dispositivo Vivo.",
    goal: "Lei: OUT = IN ∧ BAND no Dispositivo Vivo.",
    blurb: "Lei: Hysteresis band — input alem da banda comuta no Dispositivo Vivo.",
    reward: "Hysteresis band acende o Dispositivo Vivo",
  },
  "sf.zdet2": {
    title: "Detect de Z flutuante",
    desire: "Uma net flutuante com sense habilitado detecta high-Z no Dispositivo Vivo.",
    goal: "Lei: Z = FLOAT ∧ SENSE no Dispositivo Vivo.",
    blurb: "Lei: Z detect — sense em float detecta Z no Dispositivo Vivo.",
    reward: "Z detect acende o Dispositivo Vivo",
  },
  "sf.maj2": {
    title: "Par majority de duas entradas",
    desire: "Um par majority two-of-three vota true no Dispositivo Vivo.",
    goal: "Lei: MAJ = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: Majority vote — par two-of-three vota no Dispositivo Vivo.",
    reward: "Majority vote acende o Dispositivo Vivo",
  },
  "sf.schmitt2": {
    title: "Clean Schmitt de edge lento",
    desire: "Um edge lento habilitado e limpo por comutacao Schmitt no Dispositivo Vivo.",
    goal: "Lei: CLEAN = SLOW ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Schmitt clean — edge lento habilitado limpa no Dispositivo Vivo.",
    reward: "Schmitt clean acende o Dispositivo Vivo",
  },
  "sf.reg2": {
    title: "Enable de write do regfile",
    desire: "Data de write habilitada faz commit no register file no Dispositivo Vivo.",
    goal: "Lei: WR = WE ∧ DATA no Dispositivo Vivo.",
    blurb: "Lei: Regfile write — data habilitada escreve registrador no Dispositivo Vivo.",
    reward: "Regfile write acende o Dispositivo Vivo",
  },
  "sf.dec2": {
    title: "Decode de opcode valid",
    desire: "Um opcode valid dirige sinais de controle decodificados no Dispositivo Vivo.",
    goal: "Lei: CTRL = OPC ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Decode enable — opcode valid dirige controles no Dispositivo Vivo.",
    reward: "Decode enable acende o Dispositivo Vivo",
  },
  "sf.auipc2": {
    title: "Base PC-imm do AUIPC",
    desire: "PC e upper immediate presentes formam o path de base AUIPC no Dispositivo Vivo.",
    goal: "Lei: SUM = PC ∧ IMM no Dispositivo Vivo.",
    blurb: "Lei: AUIPC sum — PC mais upper imm forma base no Dispositivo Vivo.",
    reward: "AUIPC sum acende o Dispositivo Vivo",
  },
  "sf.jal2": {
    title: "Commit de jump-and-link",
    desire: "Um write de link com target taken faz jump-and-link no Dispositivo Vivo.",
    goal: "Lei: JAL = LINK ∧ TGT no Dispositivo Vivo.",
    blurb: "Lei: JAL link — link e target fazem jump-and-link no Dispositivo Vivo.",
    reward: "JAL link acende o Dispositivo Vivo",
  },
  "sf.bne3": {
    title: "Take de branch not-equal",
    desire: "Um compare unequal em branch toma o branch no Dispositivo Vivo.",
    goal: "Lei: TAKE = NE ∧ BR no Dispositivo Vivo.",
    blurb: "Lei: Branch not-equal — branch unequal toma no Dispositivo Vivo.",
    reward: "Branch not-equal acende o Dispositivo Vivo",
  },
  "sf.slt2": {
    title: "Enable de set-less-than",
    desire: "Um compare less-than habilitado seta o bit de resultado no Dispositivo Vivo.",
    goal: "Lei: SET = LT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Set-less-than — less-than habilitado seta bit no Dispositivo Vivo.",
    reward: "Set-less-than acende o Dispositivo Vivo",
  },
  "sf.mul2": {
    title: "Enable de op multiply",
    desire: "Um opcode multiply habilitado dirige o multiplicador no Dispositivo Vivo.",
    goal: "Lei: MUL = OP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Mul enable — op mul habilitada multiplica no Dispositivo Vivo.",
    reward: "Mul enable acende o Dispositivo Vivo",
  },
  "sf.abi2": {
    title: "Frame de call stack",
    desire: "Um call com stack pointer vivo monta um frame ABI no Dispositivo Vivo.",
    goal: "Lei: FRAME = CALL ∧ SP no Dispositivo Vivo.",
    blurb: "Lei: ABI frame — call com SP monta frame no Dispositivo Vivo.",
    reward: "ABI frame acende o Dispositivo Vivo",
  },
  "sf.mshr3": {
    title: "Allocate de miss do MSHR",
    desire: "Um miss com entry free de MSHR aloca estado de tracking no Dispositivo Vivo.",
    goal: "Lei: ALLOC = MISS ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: MSHR allocate — miss com entry free aloca no Dispositivo Vivo.",
    reward: "MSHR allocate acende o Dispositivo Vivo",
  },
  "sf.tlb3": {
    title: "Hit de VPN valid do TLB",
    desire: "Uma VPN valid casada da hit no TLB no Dispositivo Vivo.",
    goal: "Lei: HIT = VPN ∧ V no Dispositivo Vivo.",
    blurb: "Lei: TLB hit — VPN valid casado da hit no Dispositivo Vivo.",
    reward: "TLB hit acende o Dispositivo Vivo",
  },
  "sf.pref3": {
    title: "Prefetch de stride confiante",
    desire: "Um padrao de stride confiante emite prefetch no Dispositivo Vivo.",
    goal: "Lei: PREF = STRIDE ∧ CONF no Dispositivo Vivo.",
    blurb: "Lei: Prefetch issue — stride confiante faz prefetch no Dispositivo Vivo.",
    reward: "Prefetch issue acende o Dispositivo Vivo",
  },
  "sf.snoop3": {
    title: "Hit de tag de probe de bus",
    desire: "Um probe de bus que casa tag local da hit no Dispositivo Vivo.",
    goal: "Lei: HIT = BUS ∧ TAG no Dispositivo Vivo.",
    blurb: "Lei: Snoop tag hit — probe de bus com tag da hit no Dispositivo Vivo.",
    reward: "Snoop tag hit acende o Dispositivo Vivo",
  },
  "sf.dirty2": {
    title: "Set dirty de write-hit",
    desire: "Um write que da hit seta o bit dirty no Dispositivo Vivo.",
    goal: "Lei: DIRTY = WR ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: Dirty set — write hit seta dirty no Dispositivo Vivo.",
    reward: "Dirty set acende o Dispositivo Vivo",
  },
  "sf.victim2": {
    title: "Evict de victim em set cheio",
    desire: "Uma need em set cheio forca eviction de victim no Dispositivo Vivo.",
    goal: "Lei: EVICT = NEED ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: Victim evict — need em set cheio faz evict no Dispositivo Vivo.",
    reward: "Victim evict acende o Dispositivo Vivo",
  },
  "sf.line2": {
    title: "Install valid de fill de line",
    desire: "Um fill completo marca a line de cache valid no Dispositivo Vivo.",
    goal: "Lei: INST = FILL ∧ V no Dispositivo Vivo.",
    blurb: "Lei: Line install — fill marca line valid no Dispositivo Vivo.",
    reward: "Line install acende o Dispositivo Vivo",
  },
  "sf.excl2": {
    title: "Exclusive clean owner MESI",
    desire: "Um unico owner clean entra no estado Exclusive no Dispositivo Vivo.",
    goal: "Lei: E = OWN ∧ CLEAN no Dispositivo Vivo.",
    blurb: "Lei: MESI exclusive — unico owner clean e E no Dispositivo Vivo.",
    reward: "MESI exclusive acende o Dispositivo Vivo",
  },
  "sf.hold2": {
    title: "Janela de hold-time",
    desire: "Data segura atraves do edge de clock capturante satisfaz hold no Dispositivo Vivo.",
    goal: "Lei: HOLD = D ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: Hold window — data segura atraves do edge de clock no Dispositivo Vivo.",
    reward: "Hold window acende o Dispositivo Vivo",
  },
  "sf.setup2": {
    title: "Janela de setup-time",
    desire: "Data estavel antes do edge de clock capturante satisfaz setup no Dispositivo Vivo.",
    goal: "Lei: SETUP = D ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: Setup window — data estavel antes do clock no Dispositivo Vivo.",
    reward: "Setup window acende o Dispositivo Vivo",
  },
  "sf.jitter2": {
    title: "Jitter de edge de clock",
    desire: "Um edge de clock incerto contribui jitter de periodo no Dispositivo Vivo.",
    goal: "Lei: JIT = EDGE ∧ UNC no Dispositivo Vivo.",
    blurb: "Lei: Clock jitter — edge incerto adiciona jitter no Dispositivo Vivo.",
    reward: "Clock jitter acende o Dispositivo Vivo",
  },
  "sf.cdc2": {
    title: "Crossing de clock-domain",
    desire: "Um sinal cruzando clocks de source e dest e um path CDC no Dispositivo Vivo.",
    goal: "Lei: XING = SRC ∧ DST no Dispositivo Vivo.",
    blurb: "Lei: CDC crossing — dominios async cruzam no Dispositivo Vivo.",
    reward: "CDC crossing acende o Dispositivo Vivo",
  },
  "sf.meta2": {
    title: "Metastability de clock async",
    desire: "Um input async amostrado por clock arrisca metastability no Dispositivo Vivo.",
    goal: "Lei: META = ASYNC ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: Metastability risk — async no clock arrisca meta no Dispositivo Vivo.",
    reward: "Metastability risk acende o Dispositivo Vivo",
  },
  "sf.async2": {
    title: "Clear de reset async habilitado",
    desire: "Um reset assincrono habilitado limpa estado sequencial no Dispositivo Vivo.",
    goal: "Lei: CLR = RST ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Async clear — reset async habilitado limpa no Dispositivo Vivo.",
    reward: "Async clear acende o Dispositivo Vivo",
  },
  "sf.pulse2": {
    title: "Stretch de pulse largo",
    desire: "Um pulse de input largo e esticado no dominio destino no Dispositivo Vivo.",
    goal: "Lei: PULSE = IN ∧ WIDE no Dispositivo Vivo.",
    blurb: "Lei: Pulse stretch — input largo estica pulse no Dispositivo Vivo.",
    reward: "Pulse stretch acende o Dispositivo Vivo",
  },
  "sf.edge2": {
    title: "Detect de rise prior-low",
    desire: "Um par prior-low current-high detecta rising edge no Dispositivo Vivo.",
    goal: "Lei: RISE = WAS0 ∧ NOW1 no Dispositivo Vivo.",
    blurb: "Lei: Rise detect — prior-low current-high sobe no Dispositivo Vivo.",
    reward: "Rise detect acende o Dispositivo Vivo",
  },
  "sf.flit3": {
    title: "Packet de flit head-or-body",
    desire: "Um flit head ou body contribui para um packet em voo no Dispositivo Vivo.",
    goal: "Lei: PKT = HEAD ∨ BODY no Dispositivo Vivo.",
    blurb: "Lei: Flit packet — head ou body forma packet no Dispositivo Vivo.",
    reward: "Flit packet acende o Dispositivo Vivo",
  },
  "sf.qos3": {
    title: "Pass de QoS high-class",
    desire: "Um request ready high-class passa o gate de QoS no Dispositivo Vivo.",
    goal: "Lei: PASS = HI ∧ RDY no Dispositivo Vivo.",
    blurb: "Lei: QoS pass — ready high-class passa no Dispositivo Vivo.",
    reward: "QoS pass acende o Dispositivo Vivo",
  },
  "sf.token3": {
    title: "Grant de token holder",
    desire: "Um holder de token concede um request em espera no Dispositivo Vivo.",
    goal: "Lei: GNT = HOLD ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: Token grant — holder de token concede request no Dispositivo Vivo.",
    reward: "Token grant acende o Dispositivo Vivo",
  },
  "sf.route3": {
    title: "Route de port dest valid",
    desire: "Um destino valid seleciona a port de saida no Dispositivo Vivo.",
    goal: "Lei: PORT = DEST ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Route port — dest valid seleciona port no Dispositivo Vivo.",
    reward: "Route port acende o Dispositivo Vivo",
  },
  "sf.hop3": {
    title: "Drop de hop over-max",
    desire: "Um flit valid acima do limite de hop e dropado no Dispositivo Vivo.",
    goal: "Lei: DROP = OVER ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Hop drop — valid over-max e dropado no Dispositivo Vivo.",
    reward: "Hop drop acende o Dispositivo Vivo",
  },
  "sf.turn3": {
    title: "Par de turn permitido",
    desire: "Um par de turn input-output permitido passa no Dispositivo Vivo.",
    goal: "Lei: OK = IN ∧ OUT no Dispositivo Vivo.",
    blurb: "Lei: Turn allow — par de turn permitido passa no Dispositivo Vivo.",
    reward: "Turn allow acende o Dispositivo Vivo",
  },
  "sf.nack3": {
    title: "Nack de request em buffer cheio",
    desire: "Um buffer cheio faz nack de um request entrante no Dispositivo Vivo.",
    goal: "Lei: NACK = FULL ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: Full nack — buffer cheio faz nack do request no Dispositivo Vivo.",
    reward: "Full nack acende o Dispositivo Vivo",
  },
  "sf.ack3": {
    title: "Ack de last-beat casado",
    desire: "Um last beat casado completa o ack da transacao no Dispositivo Vivo.",
    goal: "Lei: ACK = MATCH ∧ LAST no Dispositivo Vivo.",
    blurb: "Lei: Match ack — last beat casado faz ack no Dispositivo Vivo.",
    reward: "Match ack acende o Dispositivo Vivo",
  },
  "sf.ras2": {
    title: "Pop de return do RAS",
    desire: "Um return com depth nao vazio faz pop do RAS no Dispositivo Vivo.",
    goal: "Lei: POP = RET ∧ DEPTH no Dispositivo Vivo.",
    blurb: "Lei: RAS return pop — ret com depth faz pop no Dispositivo Vivo.",
    reward: "RAS return pop acende o Dispositivo Vivo",
  },
  "sf.btb3": {
    title: "Target de hit-predict do BTB",
    desire: "Um hit de BTB com predict taken fornece o target de fetch no Dispositivo Vivo.",
    goal: "Lei: TGT = HIT ∧ PRED no Dispositivo Vivo.",
    blurb: "Lei: BTB target — hit predict fornece target no Dispositivo Vivo.",
    reward: "BTB target acende o Dispositivo Vivo",
  },
  "sf.ren3": {
    title: "Map de allocate de rename",
    desire: "Um dest architectural aloca um registrador fisico no Dispositivo Vivo.",
    goal: "Lei: PHYS = ARCH ∧ ALLOC no Dispositivo Vivo.",
    blurb: "Lei: Rename map — dest arch aloca phys no Dispositivo Vivo.",
    reward: "Rename map acende o Dispositivo Vivo",
  },
  "sf.free3": {
    title: "Release de retire do freelist",
    desire: "Um retire libera o mapeamento fisico anterior no Dispositivo Vivo.",
    goal: "Lei: FREE = RETIRE ∧ OLD no Dispositivo Vivo.",
    blurb: "Lei: Freelist release — retire libera phys antigo no Dispositivo Vivo.",
    reward: "Freelist release acende o Dispositivo Vivo",
  },
  "sf.iss3": {
    title: "Issue de port ready",
    desire: "Uma op ready com port livre emite no Dispositivo Vivo.",
    goal: "Lei: ISS = RDY ∧ PORT no Dispositivo Vivo.",
    blurb: "Lei: Issue port — port ready emite op no Dispositivo Vivo.",
    reward: "Issue port acende o Dispositivo Vivo",
  },
  "sf.kill3": {
    title: "Kill de younger em mispredict",
    desire: "Um mispredict mata instrucoes younger no Dispositivo Vivo.",
    goal: "Lei: KILL = MISP ∧ YOUNG no Dispositivo Vivo.",
    blurb: "Lei: Kill younger — mispredict mata younger no Dispositivo Vivo.",
    reward: "Kill younger acende o Dispositivo Vivo",
  },
  "sf.cmmt3": {
    title: "Commit de head do ROB",
    desire: "Um head do ROB completo faz commit architectural no Dispositivo Vivo.",
    goal: "Lei: CMT = HEAD ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: ROB commit — head done faz commit no Dispositivo Vivo.",
    reward: "ROB commit acende o Dispositivo Vivo",
  },
  "sf.sqsh3": {
    title: "Squash de tail em trap",
    desire: "Um trap no head faz squash das ops younger do tail no Dispositivo Vivo.",
    goal: "Lei: SQSH = TRAP ∧ TAIL no Dispositivo Vivo.",
    blurb: "Lei: Squash tail — trap faz squash do tail no Dispositivo Vivo.",
    reward: "Squash tail acende o Dispositivo Vivo",
  },
  "sf.pc2": {
    title: "Enable de incremento de PC",
    desire: "Um incremento habilitado avanca o program counter no Dispositivo Vivo.",
    goal: "Lei: NPC = INC ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: PC next — incremento habilitado avanca PC no Dispositivo Vivo.",
    reward: "PC next acende o Dispositivo Vivo",
  },
  "sf.imm2": {
    title: "Mux de select de immediate",
    desire: "Um campo immediate selecionado e tirado da instruction no Dispositivo Vivo.",
    goal: "Lei: IMM = ISEL ∧ IR no Dispositivo Vivo.",
    blurb: "Lei: Imm mux — immediate selecionado vem do IR no Dispositivo Vivo.",
    reward: "Imm mux acende o Dispositivo Vivo",
  },
  "sf.alu3": {
    title: "Enable de op de ALU",
    desire: "Uma op decodificada habilitada dirige a ALU no Dispositivo Vivo.",
    goal: "Lei: ALU = OP ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: ALU enable — op habilitada dirige ALU no Dispositivo Vivo.",
    reward: "ALU enable acende o Dispositivo Vivo",
  },
  "sf.beq2": {
    title: "Take de branch-equal",
    desire: "Um compare equal em branch toma o branch no Dispositivo Vivo.",
    goal: "Lei: TAKE = EQ ∧ BR no Dispositivo Vivo.",
    blurb: "Lei: Branch equal take — branch equal toma no Dispositivo Vivo.",
    reward: "Branch equal take acende o Dispositivo Vivo",
  },
  "sf.lw2": {
    title: "Writeback de load data",
    desire: "Um load com data retornada faz writeback no register file no Dispositivo Vivo.",
    goal: "Lei: WB = LOAD ∧ DATA no Dispositivo Vivo.",
    blurb: "Lei: Load writeback — data de load faz writeback no Dispositivo Vivo.",
    reward: "Load writeback acende o Dispositivo Vivo",
  },
  "sf.sw3": {
    title: "Write de store byte-enable",
    desire: "Um store com byte-enable afirma write enable de memoria no Dispositivo Vivo.",
    goal: "Lei: WE = STORE ∧ BE no Dispositivo Vivo.",
    blurb: "Lei: Store byte-enable — store com BE escreve no Dispositivo Vivo.",
    reward: "Store byte-enable acende o Dispositivo Vivo",
  },
  "sf.csr2": {
    title: "Enable de CSR read",
    desire: "Um CSR read habilitado retorna data do registrador no Dispositivo Vivo.",
    goal: "Lei: RDATA = CSR ∧ REN no Dispositivo Vivo.",
    blurb: "Lei: CSR read — CSR read habilitado retorna no Dispositivo Vivo.",
    reward: "CSR read acende o Dispositivo Vivo",
  },
  "sf.trap2": {
    title: "Gate de trap de exception",
    desire: "Uma exception habilitada toma trap no Dispositivo Vivo.",
    goal: "Lei: TRAP = EXC ∧ IE no Dispositivo Vivo.",
    blurb: "Lei: Trap gate — exception habilitada toma trap no Dispositivo Vivo.",
    reward: "Trap gate acende o Dispositivo Vivo",
  },
  "sf.tag2": {
    title: "Hit de tag valid",
    desire: "Uma tag valid casada afirma hit de cache no Dispositivo Vivo.",
    goal: "Lei: HIT = TAG ∧ V no Dispositivo Vivo.",
    blurb: "Lei: Tag valid hit — tag valid casado da hit no Dispositivo Vivo.",
    reward: "Tag valid hit acende o Dispositivo Vivo",
  },
  "sf.way3": {
    title: "OR de hit de way",
    desire: "Um hit em qualquer way afirma o hit do set no Dispositivo Vivo.",
    goal: "Lei: WAY = HIT0 ∨ HIT1 no Dispositivo Vivo.",
    blurb: "Lei: Way OR hit — hit em qualquer way afirma no Dispositivo Vivo.",
    reward: "Way OR hit acende o Dispositivo Vivo",
  },
  "sf.set2": {
    title: "Enable de set-index",
    desire: "Um index habilitado seleciona o set de cache no Dispositivo Vivo.",
    goal: "Lei: SET = IDX ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Set index enable — index habilitado seleciona set no Dispositivo Vivo.",
    reward: "Set index enable acende o Dispositivo Vivo",
  },
  "sf.lru2": {
    title: "Victim LRU",
    desire: "Um pick de way cold vira o victim de replacement no Dispositivo Vivo.",
    goal: "Lei: VICT = COLD ∧ PICK no Dispositivo Vivo.",
    blurb: "Lei: LRU victim — pick de way cold e victim no Dispositivo Vivo.",
    reward: "LRU victim acende o Dispositivo Vivo",
  },
  "sf.mesi3": {
    title: "MESI Modified de owner-write",
    desire: "Um write de owner entra no estado Modified no Dispositivo Vivo.",
    goal: "Lei: M = OWN ∧ WR no Dispositivo Vivo.",
    blurb: "Lei: MESI modified — write de owner entra em M no Dispositivo Vivo.",
    reward: "MESI modified acende o Dispositivo Vivo",
  },
  "sf.inv3": {
    title: "Invalidate de snoop-hit",
    desire: "Um snoop que da hit invalida a line local no Dispositivo Vivo.",
    goal: "Lei: INV = SNOOP ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: Snoop invalidate — snoop hit invalida line no Dispositivo Vivo.",
    reward: "Snoop invalidate acende o Dispositivo Vivo",
  },
  "sf.wb2": {
    title: "Writeback de eviction dirty",
    desire: "Uma eviction dirty escreve a line de volta no Dispositivo Vivo.",
    goal: "Lei: WB = DIRTY ∧ EVICT no Dispositivo Vivo.",
    blurb: "Lei: Dirty writeback — eviction dirty faz writeback no Dispositivo Vivo.",
    reward: "Dirty writeback acende o Dispositivo Vivo",
  },
  "sf.fill2": {
    title: "Fill de miss com data",
    desire: "Um miss com data retornada preenche a line de cache no Dispositivo Vivo.",
    goal: "Lei: FILL = MISS ∧ DATA no Dispositivo Vivo.",
    blurb: "Lei: Miss fill — miss com data preenche line no Dispositivo Vivo.",
    reward: "Miss fill acende o Dispositivo Vivo",
  },
  "sf.cred2": {
    title: "Release de credit return",
    desire: "Um credit free retornado habilita o proximo send no Dispositivo Vivo.",
    goal: "Lei: GO = RET ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: Credit return — credit free retornado habilita send no Dispositivo Vivo.",
    reward: "Credit return acende o Dispositivo Vivo",
  },
  "sf.vc2": {
    title: "Pick de classe de VC",
    desire: "Um request classificado reivindica seu canal virtual no Dispositivo Vivo.",
    goal: "Lei: VC = CLS ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: VC class pick — request classificado reivindica VC no Dispositivo Vivo.",
    reward: "VC class pick acende o Dispositivo Vivo",
  },
  "sf.rtry2": {
    title: "Retry de nack pendente",
    desire: "Um nack em transacao pendente gera retry no Dispositivo Vivo.",
    goal: "Lei: RETRY = NACK ∧ PEND no Dispositivo Vivo.",
    blurb: "Lei: Nack retry — nack em pendente gera retry no Dispositivo Vivo.",
    reward: "Nack retry acende o Dispositivo Vivo",
  },
  "sf.tmo2": {
    title: "Timeout de espera de txn",
    desire: "Um request em espera cuja timer expira dispara timeout no Dispositivo Vivo.",
    goal: "Lei: TMO = WAIT ∧ EXP no Dispositivo Vivo.",
    blurb: "Lei: Txn timeout — expiracao em espera dispara timeout no Dispositivo Vivo.",
    reward: "Txn timeout acende o Dispositivo Vivo",
  },
  "sf.bpres2": {
    title: "Backpressure de buffer cheio",
    desire: "Um buffer cheio com dado valid segura o beat no Dispositivo Vivo.",
    goal: "Lei: HOLD = FULL ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Backpressure hold — valid em cheio segura beat no Dispositivo Vivo.",
    reward: "Backpressure hold acende o Dispositivo Vivo",
  },
  "sf.adec2": {
    title: "Hit de decode de address",
    desire: "Um hit select habilita o device decodificado no Dispositivo Vivo.",
    goal: "Lei: DEV = HIT ∧ SEL no Dispositivo Vivo.",
    blurb: "Lei: Addr decode — hit select habilita device no Dispositivo Vivo.",
    reward: "Addr decode acende o Dispositivo Vivo",
  },
  "sf.arb2": {
    title: "Grant de request mascarado",
    desire: "Um request mascarado vence o grant do arbiter no Dispositivo Vivo.",
    goal: "Lei: GNT = REQA ∧ MASK no Dispositivo Vivo.",
    blurb: "Lei: Masked arbiter — request mascarado vence grant no Dispositivo Vivo.",
    reward: "Masked arbiter acende o Dispositivo Vivo",
  },
  "sf.skid3": {
    title: "Capture de skid em stall",
    desire: "Um input valid em stall captura no skid buffer no Dispositivo Vivo.",
    goal: "Lei: CAP = IN_V ∧ STALL no Dispositivo Vivo.",
    blurb: "Lei: Skid capture — valid em stall captura skid no Dispositivo Vivo.",
    reward: "Skid capture acende o Dispositivo Vivo",
  },
  "sf.age3": {
    title: "Pick de issue oldest-ready",
    desire: "A instrucao ready mais antiga vence o select de issue no Dispositivo Vivo.",
    goal: "Lei: PICK = OLD ∧ RDY no Dispositivo Vivo.",
    blurb: "Lei: Age order pick — oldest ready vence issue no Dispositivo Vivo.",
    reward: "Age order pick acende o Dispositivo Vivo",
  },
  "sf.wake3": {
    title: "Wake de broadcast de tag",
    desire: "Um broadcast de tag que completa acorda dependentes casados no Dispositivo Vivo.",
    goal: "Lei: WAKE = TAG ∧ BROAD no Dispositivo Vivo.",
    blurb: "Lei: Wake broadcast — broadcast de tag acorda match no Dispositivo Vivo.",
    reward: "Wake broadcast acende o Dispositivo Vivo",
  },
  "sf.rob3": {
    title: "Exception de head do ROB",
    desire: "Uma exception no head do ROB toma trap preciso no Dispositivo Vivo.",
    goal: "Lei: TRAP = HEAD ∧ EXC no Dispositivo Vivo.",
    blurb: "Lei: ROB exception — exception no head toma trap no Dispositivo Vivo.",
    reward: "ROB exception acende o Dispositivo Vivo",
  },
  "sf.iq3": {
    title: "Select oldest-ready da IQ",
    desire: "A entrada ready mais antiga sai da issue queue no Dispositivo Vivo.",
    goal: "Lei: SEL = RDY ∧ OLD no Dispositivo Vivo.",
    blurb: "Lei: IQ select — oldest ready sai da IQ no Dispositivo Vivo.",
    reward: "IQ select acende o Dispositivo Vivo",
  },
  "sf.fwd3": {
    title: "Forward de result casado",
    desire: "Um result valid casado faz forward para um operando dependente no Dispositivo Vivo.",
    goal: "Lei: FWD = MATCH ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Forward mux — result valid casado faz forward no Dispositivo Vivo.",
    reward: "Forward mux acende o Dispositivo Vivo",
  },
  "sf.stall3": {
    title: "Interlock load-use",
    desire: "Um load seguido de use imediato forca stall de pipeline no Dispositivo Vivo.",
    goal: "Lei: STALL = LOAD ∧ USE no Dispositivo Vivo.",
    blurb: "Lei: Load-use stall — load-use forca stall no Dispositivo Vivo.",
    reward: "Load-use stall acende o Dispositivo Vivo",
  },
  "sf.flush3": {
    title: "Flush de branch wrong-path",
    desire: "Um branch taken no wrong path faz flush do fetch younger no Dispositivo Vivo.",
    goal: "Lei: FLUSH = TAKE ∧ WRONG no Dispositivo Vivo.",
    blurb: "Lei: Branch flush — take wrong-path faz flush no Dispositivo Vivo.",
    reward: "Branch flush acende o Dispositivo Vivo",
  },
  "sf.pred3": {
    title: "Predict history-bias",
    desire: "History de branch e um bit de bias combinam para predizer take no Dispositivo Vivo.",
    goal: "Lei: TAKE = HIST ∧ BIAS no Dispositivo Vivo.",
    blurb: "Lei: Branch predict — history e bias predizem take no Dispositivo Vivo.",
    reward: "Branch predict acende o Dispositivo Vivo",
  },
  "sf.nm2": {
    title: "Margem de ruido high",
    desire: "Output high ainda limpa o VIH do receptor para NMH positivo no Dispositivo Vivo.",
    goal: "Lei: NMH = VOH ∧ VIH no Dispositivo Vivo.",
    blurb: "Lei: Noise margin high — rail high limpa VIH no Dispositivo Vivo.",
    reward: "Noise margin acende o Dispositivo Vivo",
  },
  "sf.vil2": {
    title: "VIL valid low",
    desire: "Um input sob VIL e reconhecido como low solido no Dispositivo Vivo.",
    goal: "Lei: LOW = VIN ∧ LIM no Dispositivo Vivo.",
    blurb: "Lei: VIL valid low — input sob VIL le low no Dispositivo Vivo.",
    reward: "VIL valid low acende o Dispositivo Vivo",
  },
  "sf.vih2": {
    title: "VIH valid high",
    desire: "Um input sobre VIH e reconhecido como high solido no Dispositivo Vivo.",
    goal: "Lei: HIGH = VIN ∧ LIM no Dispositivo Vivo.",
    blurb: "Lei: VIH valid high — input sobre VIH le high no Dispositivo Vivo.",
    reward: "VIH valid high acende o Dispositivo Vivo",
  },
  "sf.vol2": {
    title: "VOL sob carga",
    desire: "Um low dirigido fica sob VOL enquanto carregado no Dispositivo Vivo.",
    goal: "Lei: VOL = OUT ∧ LOAD no Dispositivo Vivo.",
    blurb: "Lei: VOL under load — out low segura sob carga no Dispositivo Vivo.",
    reward: "VOL under load acende o Dispositivo Vivo",
  },
  "sf.voh2": {
    title: "VOH sob carga",
    desire: "Um high dirigido fica acima de VOH enquanto carregado no Dispositivo Vivo.",
    goal: "Lei: VOH = OUT ∧ LOAD no Dispositivo Vivo.",
    blurb: "Lei: VOH under load — out high segura sob carga no Dispositivo Vivo.",
    reward: "VOH under load acende o Dispositivo Vivo",
  },
  "sf.fan3": {
    title: "Orcamento de fanout",
    desire: "Um driver atende seu fanout N de cargas no Dispositivo Vivo.",
    goal: "Lei: OK = DRV ∧ N no Dispositivo Vivo.",
    blurb: "Lei: Fanout budget — drive atende N cargas no Dispositivo Vivo.",
    reward: "Fanout budget acende o Dispositivo Vivo",
  },
  "sf.tau2": {
    title: "Produto de delay RC",
    desire: "Resistencia e capacitancia definem a constante de tempo RC no Dispositivo Vivo.",
    goal: "Lei: TAU = R ∧ C no Dispositivo Vivo.",
    blurb: "Lei: RC delay tau — R e C definem tau no Dispositivo Vivo.",
    reward: "RC delay tau acende o Dispositivo Vivo",
  },
  "sf.slew2": {
    title: "Orcamento de slew de edge",
    desire: "Uma transicao atende a taxa de slew permitida no Dispositivo Vivo.",
    goal: "Lei: OK = EDGE ∧ FAST no Dispositivo Vivo.",
    blurb: "Lei: Slew rate OK — edge atende orcamento de slew no Dispositivo Vivo.",
    reward: "Slew rate OK acende o Dispositivo Vivo",
  },
  "sf.sat2": {
    title: "Clip de saturar overflow",
    desire: "Um overflow aritmetico clipa o resultado no rail no Dispositivo Vivo.",
    goal: "Lei: SAT = OVF ∧ SIGN no Dispositivo Vivo.",
    blurb: "Lei: Saturate clip — overflow clipa no rail no Dispositivo Vivo.",
    reward: "Saturate clip acende o Dispositivo Vivo",
  },
  "sf.cmp2": {
    title: "Greater-than enabled",
    desire: "Um comparador enabled afirma greater-than no Dispositivo Vivo.",
    goal: "Lei: GT = A_GT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Compare GT — greater-than enabled afirma no Dispositivo Vivo.",
    reward: "Compare GT acende o Dispositivo Vivo",
  },
  "sf.eq2": {
    title: "Equality bitwise",
    desire: "Operandos iguais afirmam EQ no Dispositivo Vivo.",
    goal: "Lei: EQ = A ⊙ B no Dispositivo Vivo.",
    blurb: "Lei: Equality — bits iguais casam no Dispositivo Vivo.",
    reward: "Equality acende o Dispositivo Vivo",
  },
  "sf.neq2": {
    title: "Inequality bitwise",
    desire: "Operandos desiguais afirmam NE no Dispositivo Vivo.",
    goal: "Lei: NE = A ⊕ B no Dispositivo Vivo.",
    blurb: "Lei: Inequality — bits desiguais diferem no Dispositivo Vivo.",
    reward: "Inequality acende o Dispositivo Vivo",
  },
  "sf.min2": {
    title: "Select de path min",
    desire: "Um resultado less-than seleciona o path do minimo no Dispositivo Vivo.",
    goal: "Lei: MIN = A_LT ∧ SEL no Dispositivo Vivo.",
    blurb: "Lei: Min select — less-than escolhe path min no Dispositivo Vivo.",
    reward: "Min select acende o Dispositivo Vivo",
  },
  "sf.max2": {
    title: "Select de path max",
    desire: "Um resultado greater-than seleciona o path do maximo no Dispositivo Vivo.",
    goal: "Lei: MAX = A_GT ∧ SEL no Dispositivo Vivo.",
    blurb: "Lei: Max select — greater-than escolhe path max no Dispositivo Vivo.",
    reward: "Max select acende o Dispositivo Vivo",
  },
  "sf.clz2": {
    title: "Arm de count leading-zero",
    desire: "Um detector de leading-zero arma quando o MSB esta clear no Dispositivo Vivo.",
    goal: "Lei: CLZ = MSB0 ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Count leading zeros — count leading-zero arma no Dispositivo Vivo.",
    reward: "CLZ arm acende o Dispositivo Vivo",
  },
  "sf.rev2": {
    title: "Enable de bit-reverse",
    desire: "Um reverse enabled espelha a ordem dos bits no Dispositivo Vivo.",
    goal: "Lei: REV = IN ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Bit reverse — reverse enabled espelha bits no Dispositivo Vivo.",
    reward: "Bit reverse acende o Dispositivo Vivo",
  },
  "sf.dmorg2": {
    title: "Dual NAND De Morgan",
    desire: "NOT de AND equals OR de NOTs no Dispositivo Vivo.",
    goal: "Lei: Y = A_N ∨ B_N no Dispositivo Vivo.",
    blurb: "Lei: De Morgan — NOT(A∧B) equals A-bar OR B-bar no Dispositivo Vivo.",
    reward: "De Morgan acende o Dispositivo Vivo",
  },
  "sf.absorp2": {
    title: "Colapso de absorption",
    desire: "A ∨ (A ∧ B) colapsa para A no Dispositivo Vivo.",
    goal: "Lei: Y = A no Dispositivo Vivo.",
    blurb: "Lei: Absorption — A∨(A∧B) colapsa para A no Dispositivo Vivo.",
    reward: "Absorption acende o Dispositivo Vivo",
  },
  "sf.idem2": {
    title: "AND idempotent",
    desire: "A ∧ A equals A no Dispositivo Vivo.",
    goal: "Lei: Y = A ∧ A2 no Dispositivo Vivo.",
    blurb: "Lei: Idempotent — A∧A equals A no Dispositivo Vivo.",
    reward: "Idempotent acende o Dispositivo Vivo",
  },
  "sf.ident2": {
    title: "Identity AND one",
    desire: "A ∧ 1 equals A no Dispositivo Vivo.",
    goal: "Lei: Y = A ∧ ONE no Dispositivo Vivo.",
    blurb: "Lei: Identity — A∧1 equals A no Dispositivo Vivo.",
    reward: "Identity acende o Dispositivo Vivo",
  },
  "sf.annul2": {
    title: "Annihilator AND zero",
    desire: "A ∧ 0 equals 0 no Dispositivo Vivo.",
    goal: "Lei: Y = A ∧ ZERO no Dispositivo Vivo.",
    blurb: "Lei: Annihilator — A∧0 equals 0 no Dispositivo Vivo.",
    reward: "Annihilator acende o Dispositivo Vivo",
  },
  "sf.dist2": {
    title: "Fator distributivo",
    desire: "Um fator compartilhado distribui sobre OR no Dispositivo Vivo.",
    goal: "Lei: Y = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: Distributive — forma fator compartilha A no Dispositivo Vivo.",
    reward: "Distributive acende o Dispositivo Vivo",
  },
  "sf.compl2": {
    title: "Complemento para one",
    desire: "A ∨ A-bar equals 1 no Dispositivo Vivo.",
    goal: "Lei: ONE = A ∨ A_N no Dispositivo Vivo.",
    blurb: "Lei: Complement — A∨A-bar equals 1 no Dispositivo Vivo.",
    reward: "Complement acende o Dispositivo Vivo",
  },
  "sf.xorid2": {
    title: "Identity XOR zero",
    desire: "A ⊕ 0 equals A no Dispositivo Vivo.",
    goal: "Lei: Y = A ⊕ ZERO no Dispositivo Vivo.",
    blurb: "Lei: XOR identity — A⊕0 equals A no Dispositivo Vivo.",
    reward: "XOR identity acende o Dispositivo Vivo",
  },
  "sf.xori2": {
    title: "Flip immediate XORI",
    desire: "Um XOR immediate flipa bits selecionados de rs1 no Dispositivo Vivo.",
    goal: "Lei: XOR = RS1 ⊕ IMM no Dispositivo Vivo.",
    blurb: "Lei: XORI flip — XOR immediate flipa bits no Dispositivo Vivo.",
    reward: "XORI flip acende o Dispositivo Vivo",
  },
  "sf.slli2": {
    title: "Shift left imm SLLI",
    desire: "Um shift left logico por immediate move bits de rs1 no Dispositivo Vivo.",
    goal: "Lei: OUT = RS1 ∧ SH no Dispositivo Vivo.",
    blurb: "Lei: SLLI shift — shift left por immediate no Dispositivo Vivo.",
    reward: "SLLI shift acende o Dispositivo Vivo",
  },
  "sf.srli2": {
    title: "Shift right imm SRLI",
    desire: "Um shift right logico por immediate move bits de rs1 no Dispositivo Vivo.",
    goal: "Lei: OUT = RS1 ∧ SH no Dispositivo Vivo.",
    blurb: "Lei: SRLI shift — shift right logico por imm no Dispositivo Vivo.",
    reward: "SRLI shift acende o Dispositivo Vivo",
  },
  "sf.lui2": {
    title: "Upper immediate LUI",
    desire: "LUI coloca o upper immediate na metade high de rd no Dispositivo Vivo.",
    goal: "Lei: HI = IMM ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: LUI place — upper immediate coloca high no Dispositivo Vivo.",
    reward: "LUI place acende o Dispositivo Vivo",
  },
  "sf.jalr2": {
    title: "Base-plus-imm JALR",
    desire: "JALR forma o target de jump a partir de base mais immediate no Dispositivo Vivo.",
    goal: "Lei: TGT = BASE ∧ IMM no Dispositivo Vivo.",
    blurb: "Lei: JALR target — base+imm forma target de jump no Dispositivo Vivo.",
    reward: "JALR target acende o Dispositivo Vivo",
  },
  "sf.lb2": {
    title: "Enable de load byte LB",
    desire: "Um load enabled toma o low byte da memoria no Dispositivo Vivo.",
    goal: "Lei: BYTE = MEM ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: LB load — load enabled toma low byte no Dispositivo Vivo.",
    reward: "LB load acende o Dispositivo Vivo",
  },
  "sf.sw2": {
    title: "Enable de store word SW",
    desire: "Um write-enable armazena uma word completa na memoria no Dispositivo Vivo.",
    goal: "Lei: STORE = DATA ∧ WE no Dispositivo Vivo.",
    blurb: "Lei: SW store — write-enable armazena word no Dispositivo Vivo.",
    reward: "SW store acende o Dispositivo Vivo",
  },
  "sf.ebreak2": {
    title: "Trap breakpoint EBREAK",
    desire: "Um opcode breakpoint toma trap de environment quando enabled no Dispositivo Vivo.",
    goal: "Lei: TRAP = OPC ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: EBREAK trap — opcode breakpoint toma trap no Dispositivo Vivo.",
    reward: "EBREAK trap acende o Dispositivo Vivo",
  },
  "sf.burst2": {
    title: "Start de burst multi-beat",
    desire: "Um campo length mais go inicia um burst multi-beat no Dispositivo Vivo.",
    goal: "Lei: BURST = LEN ∧ GO no Dispositivo Vivo.",
    blurb: "Lei: Burst fire — length+go inicia multi-beat no Dispositivo Vivo.",
    reward: "Burst fire acende o Dispositivo Vivo",
  },
  "sf.id2": {
    title: "Match de ID request-response",
    desire: "Um ID de response deve casar com o ID do request outstanding no Dispositivo Vivo.",
    goal: "Lei: MATCH = REQ_ID ∧ RSP_ID no Dispositivo Vivo.",
    blurb: "Lei: ID match — response marca request no Dispositivo Vivo.",
    reward: "ID match acende o Dispositivo Vivo",
  },
  "sf.req2": {
    title: "Request de address valid",
    desire: "Um address valid emite um request de bus no Dispositivo Vivo.",
    goal: "Lei: REQ = VALID ∧ ADDR no Dispositivo Vivo.",
    blurb: "Lei: Addr request — address valid emite request no Dispositivo Vivo.",
    reward: "Addr request acende o Dispositivo Vivo",
  },
  "sf.resp2": {
    title: "Done de response last-data",
    desire: "O ultimo beat de data completa uma response no Dispositivo Vivo.",
    goal: "Lei: DONE = DATA ∧ LAST no Dispositivo Vivo.",
    blurb: "Lei: Resp done — ultimo beat de data completa no Dispositivo Vivo.",
    reward: "Resp done acende o Dispositivo Vivo",
  },
  "sf.lock2": {
    title: "Hold de lock exclusive no bus",
    desire: "Um owner de lock segura acesso exclusive ao bus no Dispositivo Vivo.",
    goal: "Lei: HOLD = LOCK ∧ OWN no Dispositivo Vivo.",
    blurb: "Lei: Bus lock — owner do lock segura o bus no Dispositivo Vivo.",
    reward: "Bus lock acende o Dispositivo Vivo",
  },
  "sf.split2": {
    title: "Split de lane de beat wide",
    desire: "Um beat wide split em lanes mais estreitas quando enabled no Dispositivo Vivo.",
    goal: "Lei: PART = WIDE ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Width split — beat wide split em lanes no Dispositivo Vivo.",
    reward: "Width split acende o Dispositivo Vivo",
  },
  "sf.merge2": {
    title: "Merge lane-to-wide",
    desire: "Duas lanes valid merge em um beat wide no Dispositivo Vivo.",
    goal: "Lei: WIDE = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: Lane merge — duas lanes formam beat wide no Dispositivo Vivo.",
    reward: "Lane merge acende o Dispositivo Vivo",
  },
  "sf.fan2": {
    title: "Enable de fanout de source",
    desire: "Uma source enabled faz fan do sinal para multiplos sinks no Dispositivo Vivo.",
    goal: "Lei: FAN = SRC ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Fanout enable — source faz fan quando enabled no Dispositivo Vivo.",
    reward: "Fanout enable acende o Dispositivo Vivo",
  },
  "sf.slack2": {
    title: "Slack de timing positivo",
    desire: "Required time ainda excede arrival para slack positivo no Dispositivo Vivo.",
    goal: "Lei: OK = REQ ∧ ARR no Dispositivo Vivo.",
    blurb: "Lei: Timing slack — required encontra arrival no Dispositivo Vivo.",
    reward: "Timing slack acende o Dispositivo Vivo",
  },
  "sf.skew2": {
    title: "Skew de edge de clock",
    desire: "Duas edges de clock relacionadas chegam em tempos diferentes no Dispositivo Vivo.",
    goal: "Lei: SKEW = CLKA ∧ CLKB no Dispositivo Vivo.",
    blurb: "Lei: Clock skew — duas edges diferem no tempo no Dispositivo Vivo.",
    reward: "Clock skew acende o Dispositivo Vivo",
  },
  "sf.mtbf2": {
    title: "Resolve de metastabilidade",
    desire: "Uma amostra metastavel resolve antes da proxima captura no Dispositivo Vivo.",
    goal: "Lei: SAFE = META ∧ RES no Dispositivo Vivo.",
    blurb: "Lei: MTBF resolve — metastabilidade resolve a tempo no Dispositivo Vivo.",
    reward: "MTBF resolve acende o Dispositivo Vivo",
  },
  "sf.sync2": {
    title: "Sample async-to-clock",
    desire: "Uma entrada assincrona e amostrada no dominio de clock local no Dispositivo Vivo.",
    goal: "Lei: SYNC = ASYNC ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: Domain sync — async amostra no clock no Dispositivo Vivo.",
    reward: "Domain sync acende o Dispositivo Vivo",
  },
  "sf.latch2": {
    title: "Latch level-sensitive",
    desire: "Um latch level-sensitive fica transparente com enable high no Dispositivo Vivo.",
    goal: "Lei: Q = D ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Level latch — transparente com enable high no Dispositivo Vivo.",
    reward: "Level latch acende o Dispositivo Vivo",
  },
  "sf.recov2": {
    title: "Recovery de clear async",
    desire:
      "Um clear assincrono libera com recovery time antes do proximo clock no Dispositivo Vivo.",
    goal: "Lei: OK = CLR ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: Recovery time — clear async encontra recovery no Dispositivo Vivo.",
    reward: "Recovery time acende o Dispositivo Vivo",
  },
  "sf.duty2": {
    title: "Balance de duty de clock",
    desire:
      "Fases high e low do clock ficam equilibradas para paths de latch/half-cycle no Dispositivo Vivo.",
    goal: "Lei: BAL = HI ∧ LO no Dispositivo Vivo.",
    blurb: "Lei: Duty balance — fases high e low equilibram no Dispositivo Vivo.",
    reward: "Duty balance acende o Dispositivo Vivo",
  },
  "sf.glitch2": {
    title: "Pass de glitch wide-pulse",
    desire: "Um pulse mais largo que a janela do filtro passa no Dispositivo Vivo.",
    goal: "Lei: PASS = PULSE ∧ WIDE no Dispositivo Vivo.",
    blurb: "Lei: Glitch filter — pulse largo sobrevive ao filtro no Dispositivo Vivo.",
    reward: "Glitch filter acende o Dispositivo Vivo",
  },
  "sf.waw2": {
    title: "Order WAW same-addr",
    desire: "Dois writes no mesmo endereco devem manter ordem de programa no Dispositivo Vivo.",
    goal: "Lei: HAZ = W1 ∧ W2 no Dispositivo Vivo.",
    blurb: "Lei: WAW hazard — dois writes same-addr ordenam no Dispositivo Vivo.",
    reward: "WAW hazard acende o Dispositivo Vivo",
  },
  "sf.war2": {
    title: "WAR read-before-write",
    desire:
      "Um read deve completar antes de um write posterior no mesmo endereco no Dispositivo Vivo.",
    goal: "Lei: HAZ = RD ∧ WR no Dispositivo Vivo.",
    blurb: "Lei: WAR hazard — read completa antes do write no Dispositivo Vivo.",
    reward: "WAR hazard acende o Dispositivo Vivo",
  },
  "sf.snoop2": {
    title: "Response de snoop hit",
    desire: "Um snoop que hit em line local dirige response no bus no Dispositivo Vivo.",
    goal: "Lei: RESP = BUS ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: Snoop resp — snoop hit dirige response no bus no Dispositivo Vivo.",
    reward: "Snoop resp acende o Dispositivo Vivo",
  },
  "sf.incl3": {
    title: "Inclusive L1-in-L2",
    desire: "Uma line hit em L1 tambem deve estar presente no L2 inclusive no Dispositivo Vivo.",
    goal: "Lei: OK = L1 ∧ L2 no Dispositivo Vivo.",
    blurb: "Lei: Inclusive hold — hit L1 exige L2 presente no Dispositivo Vivo.",
    reward: "Inclusive hold acende o Dispositivo Vivo",
  },
  "sf.owner2": {
    title: "Owner dirty MOESI",
    desire: "Um sharer dirty vira owner MOESI no Dispositivo Vivo.",
    goal: "Lei: OWN = DIRTY ∧ SHARE no Dispositivo Vivo.",
    blurb: "Lei: MOESI owner — sharer dirty e owner no Dispositivo Vivo.",
    reward: "MOESI owner acende o Dispositivo Vivo",
  },
  "sf.way2": {
    title: "Alloc de way livre no miss",
    desire: "Um miss aloca em uma way livre de cache no Dispositivo Vivo.",
    goal: "Lei: ALLOC = MISS ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: Way alloc — miss preenche way livre no Dispositivo Vivo.",
    reward: "Way alloc acende o Dispositivo Vivo",
  },
  "sf.inv2": {
    title: "Invalidate de line hit",
    desire: "Um comando invalidate limpa uma line hit de cache no Dispositivo Vivo.",
    goal: "Lei: INV = CMD ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: Line invalidate — cmd invalidate limpa line hit no Dispositivo Vivo.",
    reward: "Line invalidate acende o Dispositivo Vivo",
  },
  "sf.clean2": {
    title: "Drop de victim clean",
    desire: "Um victim clean e dropado sem writeback no Dispositivo Vivo.",
    goal: "Lei: DROP = EVICT ∧ CLEAN no Dispositivo Vivo.",
    blurb: "Lei: Clean drop — victim clean dropa sem WB no Dispositivo Vivo.",
    reward: "Clean drop acende o Dispositivo Vivo",
  },
  "sf.retry2": {
    title: "Retry de pending no nack",
    desire: "Um nack reemite um flit ainda pending no Dispositivo Vivo.",
    goal: "Lei: RETRY = NACK ∧ PEND no Dispositivo Vivo.",
    blurb: "Lei: Link retry — nack reemite flit pending no Dispositivo Vivo.",
    reward: "Link retry acende o Dispositivo Vivo",
  },
  "sf.nack2": {
    title: "Nack de buffer cheio",
    desire: "Um buffer downstream cheio faz nack de um novo request no Dispositivo Vivo.",
    goal: "Lei: NACK = FULL ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: Buffer nack — buffer cheio faz nack do request no Dispositivo Vivo.",
    reward: "Buffer nack acende o Dispositivo Vivo",
  },
  "sf.ack2": {
    title: "Ack de response casado",
    desire: "Uma response completa faz ack do request outstanding casado no Dispositivo Vivo.",
    goal: "Lei: ACK = DONE ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: Resp ack — beat completo faz ack do match no Dispositivo Vivo.",
    reward: "Resp ack acende o Dispositivo Vivo",
  },
  "sf.tail2": {
    title: "Flit tail de last-beat",
    desire: "O ultimo beat valid de um packet e marcado tail no Dispositivo Vivo.",
    goal: "Lei: TAIL = LAST ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Tail flit — ultimo beat valid e tail no Dispositivo Vivo.",
    reward: "Tail flit acende o Dispositivo Vivo",
  },
  "sf.route2": {
    title: "Route de porta dest",
    desire: "Um endereco de destino seleciona a porta de saida casada no Dispositivo Vivo.",
    goal: "Lei: SEL = DEST ∧ PORT no Dispositivo Vivo.",
    blurb: "Lei: Route select — dest casa com porta de saida no Dispositivo Vivo.",
    reward: "Route select acende o Dispositivo Vivo",
  },
  "sf.hop2": {
    title: "Drop de max-hop",
    desire: "Um packet que atinge max hop count e dropado no Dispositivo Vivo.",
    goal: "Lei: DROP = HOP ∧ MAX no Dispositivo Vivo.",
    blurb: "Lei: Hop drop — hop count no max faz drop no Dispositivo Vivo.",
    reward: "Hop drop acende o Dispositivo Vivo",
  },
  "sf.turn2": {
    title: "Par de turn permitido",
    desire: "Um par de turn input/output permitido pode passar no Dispositivo Vivo.",
    goal: "Lei: OK = IN ∧ OUT no Dispositivo Vivo.",
    blurb: "Lei: Turn legal — par de turn permitido passa no Dispositivo Vivo.",
    reward: "Turn legal acende o Dispositivo Vivo",
  },
  "sf.token2": {
    title: "Grant do holder de token",
    desire: "O holder do token concede um request em espera no Dispositivo Vivo.",
    goal: "Lei: GRANT = TOKEN ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: Token grant — holder do token concede request no Dispositivo Vivo.",
    reward: "Token grant acende o Dispositivo Vivo",
  },
  "sf.bge2": {
    title: "Gate de take BGE",
    desire: "Um compare greater-or-equal toma o branch quando habilitado no Dispositivo Vivo.",
    goal: "Lei: TAKE = GE ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: BGE take — branch greater-or-equal dispara no Dispositivo Vivo.",
    reward: "BGE take acende o Dispositivo Vivo",
  },
  "sf.bltu2": {
    title: "Gate de take BLTU",
    desire: "Um compare unsigned less-than toma o branch quando habilitado no Dispositivo Vivo.",
    goal: "Lei: TAKE = LTU ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: BLTU take — branch unsigned less-than dispara no Dispositivo Vivo.",
    reward: "BLTU take acende o Dispositivo Vivo",
  },
  "sf.slti2": {
    title: "Set-immediate SLTI",
    desire: "Um compare-immediate seta o bit de destino quando less-than vale no Dispositivo Vivo.",
    goal: "Lei: SET = LT ∧ IMM no Dispositivo Vivo.",
    blurb: "Lei: SLTI set — compare-immediate seta bit no Dispositivo Vivo.",
    reward: "SLTI set acende o Dispositivo Vivo",
  },
  "sf.andi2": {
    title: "Mask immediate ANDI",
    desire: "Um AND immediate mascara bits selecionados de rs1 no Dispositivo Vivo.",
    goal: "Lei: AND = RS1 ∧ IMM no Dispositivo Vivo.",
    blurb: "Lei: ANDI mask — AND immediate mascara bits no Dispositivo Vivo.",
    reward: "ANDI mask acende o Dispositivo Vivo",
  },
  "sf.ori2": {
    title: "Set immediate ORI",
    desire: "Um OR immediate seta bits selecionados de rs1 no Dispositivo Vivo.",
    goal: "Lei: OR = RS1 ∨ IMM no Dispositivo Vivo.",
    blurb: "Lei: ORI set — OR immediate seta bits no Dispositivo Vivo.",
    reward: "ORI set acende o Dispositivo Vivo",
  },
  "sf.csrr2": {
    title: "Enable de CSR read",
    desire: "Um CSR read retorna o valor do CSR selecionado quando habilitado no Dispositivo Vivo.",
    goal: "Lei: RD = CSR ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: CSR read — CSR read retorna valor no Dispositivo Vivo.",
    reward: "CSR read acende o Dispositivo Vivo",
  },
  "sf.csrw2": {
    title: "Update de CSR write",
    desire: "Um CSR write atualiza o campo selecionado quando habilitado no Dispositivo Vivo.",
    goal: "Lei: UPD = WR ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: CSR write — CSR write atualiza campo no Dispositivo Vivo.",
    reward: "CSR write acende o Dispositivo Vivo",
  },
  "sf.fence2": {
    title: "Order de fence de memoria",
    desire:
      "Um fence ordena ops de memoria predecessoras antes das sucessoras no Dispositivo Vivo.",
    goal: "Lei: ORDER = PRED ∧ SUCC no Dispositivo Vivo.",
    blurb: "Lei: Fence order — fence ordena pred antes de succ no Dispositivo Vivo.",
    reward: "Fence order acende o Dispositivo Vivo",
  },
  "sf.wake2": {
    title: "Wake match de ready-tag",
    desire: "Uma tag de producer ready acorda dependentes casados no Dispositivo Vivo.",
    goal: "Lei: WAKE = RDY ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: Wake match — tag ready acorda dependentes no Dispositivo Vivo.",
    reward: "Wake match acende o Dispositivo Vivo",
  },
  "sf.ren2": {
    title: "Map rename free-phys",
    desire: "Um registrador fisico livre mapeia um destino architectural no Dispositivo Vivo.",
    goal: "Lei: MAP = ARCH ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: Rename map — phys livre mapeia reg arch no Dispositivo Vivo.",
    reward: "Rename map acende o Dispositivo Vivo",
  },
  "sf.free2": {
    title: "Return freelist no retire",
    desire: "Retirar uma instrucao devolve o phys antigo a freelist no Dispositivo Vivo.",
    goal: "Lei: FREE = RETIRE ∧ OLD no Dispositivo Vivo.",
    blurb: "Lei: Freelist return — retire libera phys antigo no Dispositivo Vivo.",
    reward: "Freelist return acende o Dispositivo Vivo",
  },
  "sf.iss2": {
    title: "Issue de porta ready",
    desire: "Uma operacao ready faz issue quando ha porta de execucao livre no Dispositivo Vivo.",
    goal: "Lei: ISSUE = RDY ∧ PORT no Dispositivo Vivo.",
    blurb: "Lei: Issue select — op ready toma porta livre no Dispositivo Vivo.",
    reward: "Issue select acende o Dispositivo Vivo",
  },
  "sf.cmmt2": {
    title: "Commit de head do ROB",
    desire: "O head do ROB faz commit quando a instrucao esta done no Dispositivo Vivo.",
    goal: "Lei: COMMIT = HEAD ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: ROB commit — head do ROB faz commit quando done no Dispositivo Vivo.",
    reward: "ROB commit acende o Dispositivo Vivo",
  },
  "sf.sqsh2": {
    title: "Squash de mais jovens no mispredict",
    desire: "Um mispredict faz squash de instrucoes mais jovens ainda em voo no Dispositivo Vivo.",
    goal: "Lei: SQUASH = MISP ∧ YOUNG no Dispositivo Vivo.",
    blurb: "Lei: Squash younger — mispredict faz squash de mais jovens no Dispositivo Vivo.",
    reward: "Squash younger acende o Dispositivo Vivo",
  },
  "sf.raw2": {
    title: "Hazard RAW de producer",
    desire: "Um consumidor que usa producer ainda nao ready ve hazard RAW no Dispositivo Vivo.",
    goal: "Lei: HAZ = USE ∧ PROD no Dispositivo Vivo.",
    blurb: "Lei: RAW hazard — consumidor precisa de producer previo no Dispositivo Vivo.",
    reward: "RAW hazard acende o Dispositivo Vivo",
  },
  "sf.btb2": {
    title: "Target de hit BTB",
    desire: "Um hit BTB fornece o target previsto de branch no Dispositivo Vivo.",
    goal: "Lei: TGT = PC ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: BTB hit target — hit BTB fornece target no Dispositivo Vivo.",
    reward: "BTB hit target acende o Dispositivo Vivo",
  },
  "sf.skid2": {
    title: "Hold de skid buffer",
    desire: "Um skid buffer segura um beat aceito quando o downstream trava no Dispositivo Vivo.",
    goal: "Lei: HOLD = VALID ∧ STALL no Dispositivo Vivo.",
    blurb: "Lei: Skid hold — skid segura beat aceito no Dispositivo Vivo.",
    reward: "Skid hold acende o Dispositivo Vivo",
  },
  "sf.crd2": {
    title: "Go de credit forward",
    desire: "Um token de credit permite que um request avance no Dispositivo Vivo.",
    goal: "Lei: GO = CRED ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: Credit go — credit permite forward no Dispositivo Vivo.",
    reward: "Credit go acende o Dispositivo Vivo",
  },
  "sf.rr2": {
    title: "Grant de turn round-robin",
    desire: "Um arbiter round-robin concede a um requester no seu turn no Dispositivo Vivo.",
    goal: "Lei: GRANT = A ∧ TURN no Dispositivo Vivo.",
    blurb: "Lei: RR grant — round-robin concede no turn no Dispositivo Vivo.",
    reward: "RR grant acende o Dispositivo Vivo",
  },
  "sf.prio2": {
    title: "Win de grant high-priority",
    desire: "Um request de alta prioridade vence o grant do arbiter no Dispositivo Vivo.",
    goal: "Lei: WIN = HI ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: Prio win — alta prioridade vence grant no Dispositivo Vivo.",
    reward: "Prio win acende o Dispositivo Vivo",
  },
  "sf.beat2": {
    title: "Fire de beat ready-valid",
    desire: "Um handshake ready/valid transfere um beat no Dispositivo Vivo.",
    goal: "Lei: BEAT = VALID ∧ READY no Dispositivo Vivo.",
    blurb: "Lei: Beat fire — handshake transfere beat no Dispositivo Vivo.",
    reward: "Beat fire acende o Dispositivo Vivo",
  },
  "sf.stallv": {
    title: "Stall de valid not-ready",
    desire: "Uma fonte valid trava quando o sink nao esta ready no Dispositivo Vivo.",
    goal: "Lei: STALL = VALID ∧ RDY_N no Dispositivo Vivo.",
    blurb: "Lei: Valid stall — valid espera quando not ready no Dispositivo Vivo.",
    reward: "Valid stall acende o Dispositivo Vivo",
  },
  "sf.flit2": {
    title: "Packet flit head-body",
    desire: "Um flit head mais um flit body compoem um packet no Dispositivo Vivo.",
    goal: "Lei: PKT = HEAD ∧ BODY no Dispositivo Vivo.",
    blurb: "Lei: Flit packet — head+body formam packet no Dispositivo Vivo.",
    reward: "Flit packet acende o Dispositivo Vivo",
  },
  "sf.qos2": {
    title: "Pass QoS ready",
    desire: "Um request de alto QoS passa quando o canal esta ready no Dispositivo Vivo.",
    goal: "Lei: PASS = QOS ∧ READY no Dispositivo Vivo.",
    blurb: "Lei: QoS pass — alto QoS passa primeiro no Dispositivo Vivo.",
    reward: "QoS pass acende o Dispositivo Vivo",
  },
  "sf.wbfill": {
    title: "Fill livre do write-buffer",
    desire: "Um store entra em um slot livre do write-buffer no Dispositivo Vivo.",
    goal: "Lei: ENQ = ST ∧ SLOT no Dispositivo Vivo.",
    blurb: "Lei: WBUF fill — store entra em slot livre do write-buffer no Dispositivo Vivo.",
    reward: "WBUF fill acende o Dispositivo Vivo",
  },
  "sf.vicb": {
    title: "Writeback de victim dirty",
    desire: "Um victim dirty de cache exige writeback no Dispositivo Vivo.",
    goal: "Lei: WB = EVICT ∧ DIRTY no Dispositivo Vivo.",
    blurb: "Lei: Victim buffer — victim dirty precisa de writeback no Dispositivo Vivo.",
    reward: "Victim writeback acende o Dispositivo Vivo",
  },
  "sf.dirinv": {
    title: "Invalidate de sharer no directory",
    desire: "Um GetM invalida sharers do directory no Dispositivo Vivo.",
    goal: "Lei: INV = GETM ∧ SHARER no Dispositivo Vivo.",
    blurb: "Lei: Directory invalidate — GetM invalida sharers no Dispositivo Vivo.",
    reward: "Directory invalidate acende o Dispositivo Vivo",
  },
  "sf.mesi2": {
    title: "MESI snoop mantendo Shared",
    desire: "Um snoop hit mantem a linha Shared no Dispositivo Vivo.",
    goal: "Lei: SHARE = HIT ∧ SNOOP no Dispositivo Vivo.",
    blurb: "Lei: MESI share — snoop hit mantem Shared no Dispositivo Vivo.",
    reward: "MESI share acende o Dispositivo Vivo",
  },
  "sf.plru2": {
    title: "Victim PLRU em set cheio",
    desire: "Um miss em set cheio seleciona victim PLRU no Dispositivo Vivo.",
    goal: "Lei: VICTIM = MISS ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: PLRU victim — set cheio escolhe victim PLRU no Dispositivo Vivo.",
    reward: "PLRU victim acende o Dispositivo Vivo",
  },
  "sf.mshr2": {
    title: "Merge same-line no MSHR",
    desire: "Um miss para linha ja outstanding faz merge no MSHR no Dispositivo Vivo.",
    goal: "Lei: MERGE = MISS ∧ SAME no Dispositivo Vivo.",
    blurb: "Lei: MSHR merge — miss same-line faz merge no MSHR no Dispositivo Vivo.",
    reward: "MSHR merge acende o Dispositivo Vivo",
  },
  "sf.pref2": {
    title: "Issue de prefetch stride",
    desire: "Um prefetcher stride treinado emite prefetch no Dispositivo Vivo.",
    goal: "Lei: ISSUE = STRIDE ∧ TRAIN no Dispositivo Vivo.",
    blurb: "Lei: Prefetch issue — stride treinado emite prefetch no Dispositivo Vivo.",
    reward: "Prefetch issue acende o Dispositivo Vivo",
  },
  "sf.tlb2": {
    title: "Page walk no TLB miss",
    desire: "Um TLB miss inicia page-table walk em hardware no Dispositivo Vivo.",
    goal: "Lei: WALK = LOOKUP ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: TLB miss walk — TLB miss inicia page walk no Dispositivo Vivo.",
    reward: "TLB miss walk acende o Dispositivo Vivo",
  },
  "sf.odor": {
    title: "Wired-OR open-drain",
    desire: "Qualquer driver open-drain pode puxar o bus compartilhado no Dispositivo Vivo.",
    goal: "Lei: BUS = A_OD ∨ B_OD no Dispositivo Vivo.",
    blurb: "Lei: Open-drain OR — qualquer OD puxa o bus no Dispositivo Vivo.",
    reward: "Open-drain OR acende o Dispositivo Vivo",
  },
  "sf.wand": {
    title: "Net wired-AND",
    desire: "Uma net wired-AND so fica high quando todo driver esta high no Dispositivo Vivo.",
    goal: "Lei: NET = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: Wired-AND — net wired precisa dos dois em high no Dispositivo Vivo.",
    reward: "Wired-AND acende o Dispositivo Vivo",
  },
  "sf.pup": {
    title: "Pull-up elevando float",
    desire: "Um pull-up eleva uma net flutuante para high valido no Dispositivo Vivo.",
    goal: "Lei: HI = FLOAT ∧ PU no Dispositivo Vivo.",
    blurb: "Lei: Pull-up — pull-up eleva net flutuante no Dispositivo Vivo.",
    reward: "Pull-up acende o Dispositivo Vivo",
  },
  "sf.pdn": {
    title: "Pull-down afundando float",
    desire: "Um pull-down afunda uma net flutuante para low valido no Dispositivo Vivo.",
    goal: "Lei: LO = FLOAT ∧ PD no Dispositivo Vivo.",
    blurb: "Lei: Pull-down — pull-down afunda net flutuante no Dispositivo Vivo.",
    reward: "Pull-down acende o Dispositivo Vivo",
  },
  "sf.hiz2": {
    title: "Disable Hi-Z do driver",
    desire: "Um driver desabilitado deixa o bus flutuando (Hi-Z) no Dispositivo Vivo.",
    goal: "Lei: Z = EN_N ∧ DRV no Dispositivo Vivo.",
    blurb: "Lei: Hi-Z disable — driver desabilitado flutua no Dispositivo Vivo.",
    reward: "Hi-Z disable acende o Dispositivo Vivo",
  },
  "sf.str0": {
    title: "Strong-0 sobre weak-1",
    desire: "Um drive strong-0 vence um weak-1 no Dispositivo Vivo.",
    goal: "Lei: WIN = S0 ∧ W1 no Dispositivo Vivo.",
    blurb: "Lei: Strong-0 win — strong-0 vence weak-1 no Dispositivo Vivo.",
    reward: "Strong-0 win acende o Dispositivo Vivo",
  },
  "sf.xdet": {
    title: "Detect de X por contencao",
    desire: "Drives strong opostos produzem X (desconhecido) no Dispositivo Vivo.",
    goal: "Lei: X = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: X detect — drives opostos geram X no Dispositivo Vivo.",
    reward: "X detect acende o Dispositivo Vivo",
  },
  "sf.keep2": {
    title: "Hold de bus keeper",
    desire:
      "Um bus keeper segura o ultimo nivel valido enquanto o bus nao e dirigido no Dispositivo Vivo.",
    goal: "Lei: KEEP = BUS ∧ HOLD no Dispositivo Vivo.",
    blurb: "Lei: Bus keeper — keeper segura ultimo nivel no Dispositivo Vivo.",
    reward: "Bus keeper acende o Dispositivo Vivo",
  },
  "sf.bne2": {
    title: "Gate de take BNE",
    desire: "Um compare not-equal toma o branch quando habilitado no Dispositivo Vivo.",
    goal: "Lei: TAKE = EQ_N ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: BNE take — branch not-equal dispara no Dispositivo Vivo.",
    reward: "BNE take acende o Dispositivo Vivo",
  },
  "sf.blt2": {
    title: "Gate de take BLT",
    desire: "Um compare less-than toma o branch quando habilitado no Dispositivo Vivo.",
    goal: "Lei: TAKE = LT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: BLT take — branch less-than dispara no Dispositivo Vivo.",
    reward: "BLT take acende o Dispositivo Vivo",
  },
  "sf.aluctl": {
    title: "Controle de funct da ALU",
    desire: "Um campo funct decodificado seleciona a operacao da ALU no Dispositivo Vivo.",
    goal: "Lei: OP = F3 ∧ DEC no Dispositivo Vivo.",
    blurb: "Lei: ALU control — funct seleciona op da ALU no Dispositivo Vivo.",
    reward: "ALU control acende o Dispositivo Vivo",
  },
  "sf.jtar": {
    title: "Select de target de jump",
    desire: "Uma instrucao de jump seleciona o target relativo a base no Dispositivo Vivo.",
    goal: "Lei: TGT = J ∧ BASE no Dispositivo Vivo.",
    blurb: "Lei: Jump target — jump usa target de base no Dispositivo Vivo.",
    reward: "Jump target acende o Dispositivo Vivo",
  },
  "sf.ldsext": {
    title: "Enable de sign-extend no load",
    desire: "Um load signed habilita sign-extension do dado retornado no Dispositivo Vivo.",
    goal: "Lei: SEXT = LD ∧ SIGN no Dispositivo Vivo.",
    blurb: "Lei: Load sext — load signed estende no Dispositivo Vivo.",
    reward: "Load sext acende o Dispositivo Vivo",
  },
  "sf.stbe": {
    title: "Byte-enable de store",
    desire: "Um store habilita a lane de byte selecionada no Dispositivo Vivo.",
    goal: "Lei: BE = ST ∧ MASK no Dispositivo Vivo.",
    blurb: "Lei: Store BE — store habilita lane de byte no Dispositivo Vivo.",
    reward: "Store BE acende o Dispositivo Vivo",
  },
  "sf.pchk": {
    title: "Check de privilegio",
    desire: "Um acesso privilegiado so e permitido com privilegio suficiente no Dispositivo Vivo.",
    goal: "Lei: OK = PRIV ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: Priv check — privilegio permite acesso no Dispositivo Vivo.",
    reward: "Priv check acende o Dispositivo Vivo",
  },
  "sf.trapg": {
    title: "Gate de trap de exception",
    desire:
      "Uma exception toma trap quando interrupts/exceptions estao habilitados no Dispositivo Vivo.",
    goal: "Lei: TRAP = EXC ∧ IE no Dispositivo Vivo.",
    blurb: "Lei: Trap gate — exception toma quando habilitada no Dispositivo Vivo.",
    reward: "Trap gate acende o Dispositivo Vivo",
  },
  "sf.lsq": {
    title: "Enqueue de slot livre LSQ",
    desire: "Um load entra em um slot livre da load-queue no Dispositivo Vivo.",
    goal: "Lei: ENQ = LD ∧ SLOT no Dispositivo Vivo.",
    blurb: "Lei: LSQ enqueue — load entra em slot livre da LSQ no Dispositivo Vivo.",
    reward: "LSQ enqueue acende o Dispositivo Vivo",
  },
  "sf.stq": {
    title: "Enqueue de slot livre STQ",
    desire: "Um store entra em um slot livre da store-queue no Dispositivo Vivo.",
    goal: "Lei: ENQ = ST ∧ SLOT no Dispositivo Vivo.",
    blurb: "Lei: STQ enqueue — store entra em slot livre da STQ no Dispositivo Vivo.",
    reward: "STQ enqueue acende o Dispositivo Vivo",
  },
  "sf.iqf": {
    title: "Stall de dispatch com IQ cheia",
    desire: "Uma issue queue cheia trava dispatch adicional no Dispositivo Vivo.",
    goal: "Lei: STALL = DISP ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: IQ full — IQ cheia trava dispatch no Dispositivo Vivo.",
    reward: "IQ full acende o Dispositivo Vivo",
  },
  "sf.robn": {
    title: "Stall de dispatch com ROB cheio",
    desire: "Um ROB cheio trava dispatch adicional no Dispositivo Vivo.",
    goal: "Lei: STALL = DISP ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: ROB full — ROB cheio trava dispatch no Dispositivo Vivo.",
    reward: "ROB full acende o Dispositivo Vivo",
  },
  "sf.byp2": {
    title: "Feed de producer no bypass",
    desire:
      "Um resultado de producer faz bypass para um consumidor necessitado no Dispositivo Vivo.",
    goal: "Lei: FWD = PROD ∧ NEED no Dispositivo Vivo.",
    blurb: "Lei: Bypass — producer alimenta consumidor necessitado no Dispositivo Vivo.",
    reward: "Bypass acende o Dispositivo Vivo",
  },
  "sf.kill2": {
    title: "Kill de mais jovens no bad",
    desire: "Um evento bad mata instrucoes mais jovens ainda em voo no Dispositivo Vivo.",
    goal: "Lei: KILL = BAD ∧ YOUNG no Dispositivo Vivo.",
    blurb: "Lei: Kill younger — evento bad mata mais jovens no Dispositivo Vivo.",
    reward: "Kill younger acende o Dispositivo Vivo",
  },
  "sf.stal2": {
    title: "Stall de pipe por hazard",
    desire: "Um hazard trava o pipeline no Dispositivo Vivo.",
    goal: "Lei: STALL = HAZ ∧ PIPE no Dispositivo Vivo.",
    blurb: "Lei: Pipe stall — hazard trava o pipe no Dispositivo Vivo.",
    reward: "Pipe stall acende o Dispositivo Vivo",
  },
  "sf.flsh2": {
    title: "Flush de pipe no mispredict",
    desire: "Um mispredict faz flush do estado mais jovem do pipeline no Dispositivo Vivo.",
    goal: "Lei: FLUSH = MISP ∧ PIPE no Dispositivo Vivo.",
    blurb: "Lei: Pipe flush — mispredict faz flush do pipe no Dispositivo Vivo.",
    reward: "Pipe flush acende o Dispositivo Vivo",
  },
  "sf.ha": {
    title: "Bit de soma half-adder",
    desire: "Um half adder forma o bit de soma como A XOR B no Dispositivo Vivo.",
    goal: "Lei: S = A ⊕ B no Dispositivo Vivo.",
    blurb: "Lei: Half adder — bit de soma de A e B no Dispositivo Vivo.",
    reward: "Half adder acende o Dispositivo Vivo",
  },
  "sf.fa2": {
    title: "Carry out full-adder",
    desire: "Um full adder sobe Cout quando A e Cin estao altos no Dispositivo Vivo.",
    goal: "Lei: Cout = A ∧ Cin no Dispositivo Vivo.",
    blurb: "Lei: Full adder — carry quando A e Cin no Dispositivo Vivo.",
    reward: "Full adder acende o Dispositivo Vivo",
  },
  "sf.rca": {
    title: "Estagio ripple-carry",
    desire:
      "Um estagio ripple-carry passa carry quando Cin e generate estao altos no Dispositivo Vivo.",
    goal: "Lei: Co = Ci ∧ Gi no Dispositivo Vivo.",
    blurb: "Lei: Ripple carry — carry de estagio propaga no Dispositivo Vivo.",
    reward: "Ripple carry acende o Dispositivo Vivo",
  },
  "sf.cla2": {
    title: "Forma de carry look-ahead",
    desire: "Look-ahead forma carry a partir de generate ou propagate no Dispositivo Vivo.",
    goal: "Lei: C = G ∨ P no Dispositivo Vivo.",
    blurb: "Lei: CLA carry — carry look-ahead de G ou P no Dispositivo Vivo.",
    reward: "CLA carry acende o Dispositivo Vivo",
  },
  "sf.mux4": {
    title: "Data selecionada 4:1",
    desire: "Um mux 4:1 passa a data selecionada quando SEL esta ativo no Dispositivo Vivo.",
    goal: "Lei: Y = D ∧ SEL no Dispositivo Vivo.",
    blurb: "Lei: Mux4 — data selecionada passa no Dispositivo Vivo.",
    reward: "Mux4 acende o Dispositivo Vivo",
  },
  "sf.dec3": {
    title: "Linha de decode habilitada",
    desire: "Um decoder dispara a linha endereçada so quando habilitado no Dispositivo Vivo.",
    goal: "Lei: Y = EN ∧ A no Dispositivo Vivo.",
    blurb: "Lei: Decoder — linha de endereco habilitada dispara no Dispositivo Vivo.",
    reward: "Decoder acende o Dispositivo Vivo",
  },
  "sf.enc4": {
    title: "Encode de prioridade do mais alto",
    desire: "Um priority encoder codifica a entrada ativa mais alta no Dispositivo Vivo.",
    goal: "Lei: A = I ∧ HI no Dispositivo Vivo.",
    blurb: "Lei: Encoder — entrada ativa mais alta codifica no Dispositivo Vivo.",
    reward: "Encoder acende o Dispositivo Vivo",
  },
  "sf.absv": {
    title: "Negate de valor absoluto",
    desire: "Valor absoluto nega a magnitude quando o sinal esta setado no Dispositivo Vivo.",
    goal: "Lei: ABS = NEG ∧ X no Dispositivo Vivo.",
    blurb: "Lei: Abs value — nega quando o sinal esta setado no Dispositivo Vivo.",
    reward: "Abs value acende o Dispositivo Vivo",
  },
  "sf.sth": {
    title: "Pick south por dy negativo",
    desire: "Uma rota com dy negativo pega a porta south no Dispositivo Vivo.",
    goal: "Lei: S = DYNEG ∧ ROUTE no Dispositivo Vivo.",
    blurb: "Lei: South turn — dy negativo escolhe south no Dispositivo Vivo.",
    reward: "South turn acende o Dispositivo Vivo",
  },
  "sf.est": {
    title: "Pick east por dx positivo",
    desire: "Uma rota com dx positivo pega a porta east no Dispositivo Vivo.",
    goal: "Lei: E = DXPOS ∧ ROUTE no Dispositivo Vivo.",
    blurb: "Lei: East turn — dx positivo escolhe east no Dispositivo Vivo.",
    reward: "East turn acende o Dispositivo Vivo",
  },
  "sf.vcz": {
    title: "Pedido de classe VC0",
    desire: "Um pedido de classe-0 aloca VC0 no Dispositivo Vivo.",
    goal: "Lei: VC0 = REQ ∧ CLASS0 no Dispositivo Vivo.",
    blurb: "Lei: VC0 class — pedido classe-0 pega VC0 no Dispositivo Vivo.",
    reward: "VC0 class acende o Dispositivo Vivo",
  },
  "sf.vco": {
    title: "Pedido de classe VC1",
    desire: "Um pedido de classe-1 aloca VC1 no Dispositivo Vivo.",
    goal: "Lei: VC1 = REQ ∧ CLASS1 no Dispositivo Vivo.",
    blurb: "Lei: VC1 class — pedido classe-1 pega VC1 no Dispositivo Vivo.",
    reward: "VC1 class acende o Dispositivo Vivo",
  },
  "sf.cthru": {
    title: "Forward de head cut-through",
    desire: "Cut-through avanca o head antes do tail chegar por completo no Dispositivo Vivo.",
    goal: "Lei: FWD = HEAD ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: Cut-through — head avanca antes do tail no Dispositivo Vivo.",
    reward: "Cut-through acende o Dispositivo Vivo",
  },
  "sf.ageq": {
    title: "Frente do pacote mais antigo",
    desire: "Uma fila por idade promove o pacote mais antigo a frente no Dispositivo Vivo.",
    goal: "Lei: FRONT = PKT ∧ OLD no Dispositivo Vivo.",
    blurb: "Lei: Age queue — pacote mais antigo vai a frente no Dispositivo Vivo.",
    reward: "Age queue acende o Dispositivo Vivo",
  },
  "sf.priq": {
    title: "Vitoria de high-prio ready",
    desire: "Um pacote high-prio ready vence a fila de prioridade no Dispositivo Vivo.",
    goal: "Lei: WIN = HI ∧ READY no Dispositivo Vivo.",
    blurb: "Lei: Prio queue — high-prio ready vence no Dispositivo Vivo.",
    reward: "Prio queue acende o Dispositivo Vivo",
  },
  "sf.wh": {
    title: "Pipeline de flit wormhole",
    desire: "Wormhole pipelina flits enquanto o caminho permanece segurado no Dispositivo Vivo.",
    goal: "Lei: PIPE = FLIT ∧ HOLD no Dispositivo Vivo.",
    blurb: "Lei: Wormhole — flits pipelinam com caminho segurado no Dispositivo Vivo.",
    reward: "Wormhole acende o Dispositivo Vivo",
  },
  "sf.tsu": {
    title: "Setup com D cedo",
    desire:
      "D precisa estar estavel cedo o bastante antes da borda do clock para cumprir setup no Dispositivo Vivo.",
    goal: "Lei: OK = D ∧ EARLY no Dispositivo Vivo.",
    blurb: "Lei: Setup time — D estavel cedo cumpre setup no Dispositivo Vivo.",
    reward: "Setup time acende o Dispositivo Vivo",
  },
  "sf.thld": {
    title: "Hold com D tarde",
    desire:
      "D precisa segurar tempo suficiente apos a borda do clock para cumprir hold no Dispositivo Vivo.",
    goal: "Lei: OK = D ∧ LATE no Dispositivo Vivo.",
    blurb: "Lei: Hold time — D segura tarde apos a borda no Dispositivo Vivo.",
    reward: "Hold time acende o Dispositivo Vivo",
  },
  "sf.tcq": {
    title: "Atraso clock-to-Q",
    desire: "Q so atualiza apos o atraso clk-to-Q da borda no Dispositivo Vivo.",
    goal: "Lei: CQ = CLK ∧ Q no Dispositivo Vivo.",
    blurb: "Lei: Clk-to-Q — Q atualiza apos clk-to-Q no Dispositivo Vivo.",
    reward: "Clk-to-Q acende o Dispositivo Vivo",
  },
  "sf.jitt": {
    title: "Jitter de ruido na borda",
    desire: "Ruido em uma borda de clock vira jitter de timing no Dispositivo Vivo.",
    goal: "Lei: JIT = EDGE ∧ NOISE no Dispositivo Vivo.",
    blurb: "Lei: Jitter — ruido move a borda em jitter no Dispositivo Vivo.",
    reward: "Jitter acende o Dispositivo Vivo",
  },
  "sf.cdc": {
    title: "Necessidade de sync cross-domain",
    desire: "Um sinal cruzando dominios de clock precisa de sincronizacao no Dispositivo Vivo.",
    goal: "Lei: SYNC = SRC ∧ DST no Dispositivo Vivo.",
    blurb: "Lei: CDC sync — cruzar dominios precisa de sync no Dispositivo Vivo.",
    reward: "CDC sync acende o Dispositivo Vivo",
  },
  "sf.pw": {
    title: "Largura minima de pulso",
    desire: "Um pulso de clock ou reset precisa cumprir largura minima no Dispositivo Vivo.",
    goal: "Lei: OK = PULSE ∧ WIDE no Dispositivo Vivo.",
    blurb: "Lei: Pulse width — pulso cumpre largura minima no Dispositivo Vivo.",
    reward: "Pulse width acende o Dispositivo Vivo",
  },
  "sf.asyn": {
    title: "Filtro limpo de entrada async",
    desire: "Um filtro limpa uma entrada assincrona antes dos flops no Dispositivo Vivo.",
    goal: "Lei: CLEAN = ASYNC ∧ FILT no Dispositivo Vivo.",
    blurb: "Lei: Async filter — filtro limpa async no Dispositivo Vivo.",
    reward: "Async filter acende o Dispositivo Vivo",
  },
  "sf.retim": {
    title: "Retiming que equilibra caminho",
    desire: "Mover registradores pela logica equilibra o atraso do caminho no Dispositivo Vivo.",
    goal: "Lei: BAL = LOGIC ∧ MOVE no Dispositivo Vivo.",
    blurb: "Lei: Retiming — mover regs equilibra o caminho no Dispositivo Vivo.",
    reward: "Retiming acende o Dispositivo Vivo",
  },
  "sf.cons": {
    title: "Termo de consenso",
    desire:
      "Consenso forma um novo termo de duas clausulas que discordam em uma var no Dispositivo Vivo.",
    goal: "Lei: C = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: Consensus — termo de consenso de A e B no Dispositivo Vivo.",
    reward: "Consensus acende o Dispositivo Vivo",
  },
  "sf.prim": {
    title: "Implicant maximal primo",
    desire: "Um implicant maximal que nao cresce mais e primo no Dispositivo Vivo.",
    goal: "Lei: PRIME = IMP ∧ MAX no Dispositivo Vivo.",
    blurb: "Lei: Prime imp — implicant maximal e primo no Dispositivo Vivo.",
    reward: "Prime imp acende o Dispositivo Vivo",
  },
  "sf.ess": {
    title: "Cover de primo essencial",
    desire: "Um primo que sozinho cobre um mintermo e essencial no Dispositivo Vivo.",
    goal: "Lei: ESS = PRIME ∧ ONLY no Dispositivo Vivo.",
    blurb: "Lei: Essential — unico cover torna essencial no Dispositivo Vivo.",
    reward: "Essential acende o Dispositivo Vivo",
  },
  "sf.petr": {
    title: "Produto-de-somas Petrick",
    desire:
      "Petrick multiplica somas de colunas em um produto que codifica covers no Dispositivo Vivo.",
    goal: "Lei: PROD = COL ∧ ROW no Dispositivo Vivo.",
    blurb: "Lei: Petrick — produto de somas Petrick no Dispositivo Vivo.",
    reward: "Petrick acende o Dispositivo Vivo",
  },
  "sf.cov2": {
    title: "Cover minimo do ON-set",
    desire: "Um cover minimo acerta todo mintermo do ON-set no Dispositivo Vivo.",
    goal: "Lei: COVER = ON ∧ MIN no Dispositivo Vivo.",
    blurb: "Lei: Cover min — cover minimo cobre o ON-set no Dispositivo Vivo.",
    reward: "Cover min acende o Dispositivo Vivo",
  },
  "sf.impl": {
    title: "Cube que implica a funcao",
    desire: "Um cube e implicant quando implica a funcao no Dispositivo Vivo.",
    goal: "Lei: IMP = CUBE ∧ F no Dispositivo Vivo.",
    blurb: "Lei: Implicant — cube implica F no Dispositivo Vivo.",
    reward: "Implicant acende o Dispositivo Vivo",
  },
  "sf.qexp": {
    title: "Combine adjacente Quine",
    desire: "Mintermos adjacentes combinam ao dropar um bit diferente no Dispositivo Vivo.",
    goal: "Lei: COMB = M1 ∧ M2 no Dispositivo Vivo.",
    blurb: "Lei: Quine expand — mintermos adjacentes combinam no Dispositivo Vivo.",
    reward: "Quine expand acende o Dispositivo Vivo",
  },
  "sf.ucov": {
    title: "Cover unate valido",
    desire: "Um cover unate e valido quando todo mintermo exigido e coberto no Dispositivo Vivo.",
    goal: "Lei: OK = UNATE ∧ COVER no Dispositivo Vivo.",
    blurb: "Lei: Unate cover — cover unate e valido no Dispositivo Vivo.",
    reward: "Unate cover acende o Dispositivo Vivo",
  },
  "sf.llsc": {
    title: "Par de reserva LL/SC",
    desire: "Um load ligado emparelha com um store-conditional posterior no Dispositivo Vivo.",
    goal: "Lei: PAIR = LR ∧ SC no Dispositivo Vivo.",
    blurb: "Lei: LL/SC pair — load ligado emparelha com SC no Dispositivo Vivo.",
    reward: "LL/SC pair acende o Dispositivo Vivo",
  },
  "sf.scfl": {
    title: "Falha de SC com reserva perdida",
    desire: "SC falha quando a reserva exclusiva foi perdida no Dispositivo Vivo.",
    goal: "Lei: FAIL = SC ∧ LOST no Dispositivo Vivo.",
    blurb: "Lei: SC fail — SC falha quando reserva se perde no Dispositivo Vivo.",
    reward: "SC fail acende o Dispositivo Vivo",
  },
  "sf.amoa": {
    title: "Update atomico AMO add",
    desire: "Um AMO add atualiza a memoria atomicamente com uma soma no Dispositivo Vivo.",
    goal: "Lei: SUM = AMO ∧ ADD no Dispositivo Vivo.",
    blurb: "Lei: AMO add — add atomico atualiza memoria no Dispositivo Vivo.",
    reward: "AMO add acende o Dispositivo Vivo",
  },
  "sf.amos": {
    title: "Old atomico AMO swap",
    desire: "Um AMO swap devolve o valor antigo enquanto grava o novo no Dispositivo Vivo.",
    goal: "Lei: OLD = AMO ∧ SWAP no Dispositivo Vivo.",
    blurb: "Lei: AMO swap — swap atomico devolve o old no Dispositivo Vivo.",
    reward: "AMO swap acende o Dispositivo Vivo",
  },
  "sf.excl": {
    title: "Arm de monitor exclusivo LR",
    desire: "Um LR arma o monitor exclusivo no endereco no Dispositivo Vivo.",
    goal: "Lei: MON = LR ∧ ADDR no Dispositivo Vivo.",
    blurb: "Lei: Exclusive mon — LR arma monitor exclusivo no Dispositivo Vivo.",
    reward: "Exclusive mon acende o Dispositivo Vivo",
  },
  "sf.rawr": {
    title: "Hazard read-after-write",
    desire: "Uma leitura apos escrita previa no mesmo local e hazard RAW no Dispositivo Vivo.",
    goal: "Lei: HAZ = WRITE ∧ READ no Dispositivo Vivo.",
    blurb: "Lei: RAW hazard — read-after-write e hazard no Dispositivo Vivo.",
    reward: "RAW hazard acende o Dispositivo Vivo",
  },
  "sf.warw": {
    title: "Hazard write-after-read",
    desire: "Uma escrita apos leitura previa no mesmo local e hazard WAR no Dispositivo Vivo.",
    goal: "Lei: HAZ = READ ∧ WRITE no Dispositivo Vivo.",
    blurb: "Lei: WAR hazard — write-after-read e hazard no Dispositivo Vivo.",
    reward: "WAR hazard acende o Dispositivo Vivo",
  },
  "sf.waww": {
    title: "Hazard write-after-write",
    desire: "Duas escritas no mesmo local em ordem de programa sao hazard WAW no Dispositivo Vivo.",
    goal: "Lei: HAZ = W1 ∧ W2 no Dispositivo Vivo.",
    blurb: "Lei: WAW hazard — write-after-write e hazard no Dispositivo Vivo.",
    reward: "WAW hazard acende o Dispositivo Vivo",
  },
  "sf.wfi": {
    title: "Wake de IRQ no WFI idle",
    desire: "WFI fica idle ate um interrupt pendente acordar o hart no Dispositivo Vivo.",
    goal: "Lei: WAKE = IDLE ∧ IRQ no Dispositivo Vivo.",
    blurb: "Lei: WFI wake — idle espera ate IRQ acordar no Dispositivo Vivo.",
    reward: "WFI wake acende o Dispositivo Vivo",
  },
  "sf.vmf": {
    title: "Sync de traducao no fence VM",
    desire: "Um fence VM sincroniza o estado de traducao no Dispositivo Vivo.",
    goal: "Lei: SYNC = FENCE ∧ VM no Dispositivo Vivo.",
    blurb: "Lei: VM fence — fence sincroniza traducoes VM no Dispositivo Vivo.",
    reward: "VM fence acende o Dispositivo Vivo",
  },
  "sf.pmpx": {
    title: "Check de allow de execute PMP",
    desire: "Um fetch so sucede quando PMP permite execute no Dispositivo Vivo.",
    goal: "Lei: OK = FETCH ∧ XOK no Dispositivo Vivo.",
    blurb: "Lei: PMP exec — PMP permite execute no Dispositivo Vivo.",
    reward: "PMP exec acende o Dispositivo Vivo",
  },
  "sf.pmpc": {
    title: "Hold de lock CFG PMP",
    desire: "Uma entrada CFG PMP travada segura e nao pode ser reescrita no Dispositivo Vivo.",
    goal: "Lei: HOLD = CFG ∧ LOCK no Dispositivo Vivo.",
    blurb: "Lei: PMP cfg lock — CFG travado segura no Dispositivo Vivo.",
    reward: "PMP cfg lock acende o Dispositivo Vivo",
  },
  "sf.henvc": {
    title: "Apply de HENVCFG em V-mode",
    desire: "Campos HENVCFG aplicam quando se roda em V-mode no Dispositivo Vivo.",
    goal: "Lei: APPLY = HENV ∧ V no Dispositivo Vivo.",
    blurb: "Lei: HENVCFG — HENVCFG aplica em V-mode no Dispositivo Vivo.",
    reward: "HENVCFG acende o Dispositivo Vivo",
  },
  "sf.mtimeh": {
    title: "Carry da palavra alta mtime",
    desire: "Um wrap do mtime low carrega na palavra high no Dispositivo Vivo.",
    goal: "Lei: HIGH = LOW ∧ CARRY no Dispositivo Vivo.",
    blurb: "Lei: mtimeh — wrap do low avanca high no Dispositivo Vivo.",
    reward: "mtimeh acende o Dispositivo Vivo",
  },
  "sf.mstat": {
    title: "Take de pending com MIE MSTATUS",
    desire: "MIE global permite tomar um interrupt pendente no Dispositivo Vivo.",
    goal: "Lei: TAKE = MIE ∧ PEND no Dispositivo Vivo.",
    blurb: "Lei: MSTATUS MIE — MIE global toma pending no Dispositivo Vivo.",
    reward: "MSTATUS MIE acende o Dispositivo Vivo",
  },
  "sf.mepcr": {
    title: "Save de PC no MEPC em trap",
    desire: "Um trap salva o PC atual em mepc no Dispositivo Vivo.",
    goal: "Lei: SAVE = TRAP ∧ PC no Dispositivo Vivo.",
    blurb: "Lei: MEPC save — trap salva PC em mepc no Dispositivo Vivo.",
    reward: "MEPC save acende o Dispositivo Vivo",
  },
  "sf.minr": {
    title: "Pick de caminho mais curto ao dest",
    desire: "O roteamento escolhe o hop mais curto rumo ao destino no Dispositivo Vivo.",
    goal: "Lei: PICK = DST ∧ SHORT no Dispositivo Vivo.",
    blurb: "Lei: Min route — caminho mais curto rumo ao dest no Dispositivo Vivo.",
    reward: "Min route acende o Dispositivo Vivo",
  },
  "sf.holb": {
    title: "Stall de tail por head-of-line",
    desire: "Um pacote head-of-line bloqueado trava o tail atras dele no Dispositivo Vivo.",
    goal: "Lei: STALL = HEAD ∧ BLOCK no Dispositivo Vivo.",
    blurb: "Lei: HOL block — head-of-line bloqueia o tail no Dispositivo Vivo.",
    reward: "HOL block acende o Dispositivo Vivo",
  },
  "sf.west": {
    title: "Pick west por dx negativo",
    desire: "Uma rota com dx negativo pega a porta west no Dispositivo Vivo.",
    goal: "Lei: W = DXNEG ∧ ROUTE no Dispositivo Vivo.",
    blurb: "Lei: West turn — dx negativo escolhe west no Dispositivo Vivo.",
    reward: "West turn acende o Dispositivo Vivo",
  },
  "sf.nrth": {
    title: "Pick north por dy positivo",
    desire: "Uma rota com dy positivo pega a porta north no Dispositivo Vivo.",
    goal: "Lei: N = DYPOS ∧ ROUTE no Dispositivo Vivo.",
    blurb: "Lei: North turn — dy positivo escolhe north no Dispositivo Vivo.",
    reward: "North turn acende o Dispositivo Vivo",
  },
  "sf.adpt": {
    title: "Desvio adaptativo por congestao",
    desire: "Congestao desvia um pacote para um caminho produtivo alternativo no Dispositivo Vivo.",
    goal: "Lei: DET = CONG ∧ ALT no Dispositivo Vivo.",
    blurb: "Lei: Adaptive route — congestao desvia no alt no Dispositivo Vivo.",
    reward: "Adaptive route acende o Dispositivo Vivo",
  },
  "sf.vali": {
    title: "Intermediario aleatorio Valiant",
    desire:
      "Roteamento Valiant vai primeiro a um intermediario aleatorio e depois ao dest no Dispositivo Vivo.",
    goal: "Lei: VIA = RAND ∧ DST no Dispositivo Vivo.",
    blurb: "Lei: Valiant route — intermediario aleatorio depois dest no Dispositivo Vivo.",
    reward: "Valiant route acende o Dispositivo Vivo",
  },
  "sf.hopc": {
    title: "Drop por hop-count max",
    desire: "Um pacote no hop-count max e descartado no Dispositivo Vivo.",
    goal: "Lei: DROP = HOP ∧ MAX no Dispositivo Vivo.",
    blurb: "Lei: Hop count — hop-count no max descarta no Dispositivo Vivo.",
    reward: "Hop count acende o Dispositivo Vivo",
  },
  "sf.turnc": {
    title: "Pass de par de virada permitido",
    desire: "So um par de virada from→to permitido pode passar no Dispositivo Vivo.",
    goal: "Lei: OK = FROM ∧ TO no Dispositivo Vivo.",
    blurb: "Lei: Turn model — par de virada permitido passa no Dispositivo Vivo.",
    reward: "Turn model acende o Dispositivo Vivo",
  },
  "sf.lsu2": {
    title: "Issue de porta livre LSU",
    desire: "Um uop de memoria emite quando uma porta LSU esta livre no Dispositivo Vivo.",
    goal: "Lei: ISS = MEM ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: LSU port — uop de mem emite para LSU livre no Dispositivo Vivo.",
    reward: "LSU port acende o Dispositivo Vivo",
  },
  "sf.brp": {
    title: "Issue de porta livre de branch",
    desire: "Um branch emite quando uma porta de unidade BR esta livre no Dispositivo Vivo.",
    goal: "Lei: ISS = BR ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: BR port — branch emite para unidade BR livre no Dispositivo Vivo.",
    reward: "BR port acende o Dispositivo Vivo",
  },
  "sf.dcp": {
    title: "Porta dcache com tag hit",
    desire: "Um pedido dcache acerta quando a tag casa no Dispositivo Vivo.",
    goal: "Lei: HIT = REQ ∧ TAG no Dispositivo Vivo.",
    blurb: "Lei: D$ port — pedido dcache com tag hit no Dispositivo Vivo.",
    reward: "D$ port acende o Dispositivo Vivo",
  },
  "sf.icp": {
    title: "Linha icache com fetch hit",
    desire: "Um fetch hit icache devolve a linha de instrucao no Dispositivo Vivo.",
    goal: "Lei: LINE = FETCH ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: I$ port — fetch hit icache devolve linha no Dispositivo Vivo.",
    reward: "I$ port acende o Dispositivo Vivo",
  },
  "sf.fpup": {
    title: "Issue de porta livre FPU",
    desire: "Um uop FP emite quando uma porta FPU esta livre no Dispositivo Vivo.",
    goal: "Lei: ISS = FP ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: FPU port — uop FP emite para FPU livre no Dispositivo Vivo.",
    reward: "FPU port acende o Dispositivo Vivo",
  },
  "sf.ldf": {
    title: "Forward de load com store casado",
    desire: "Um load faz forward de dados de um store mais antigo casado no Dispositivo Vivo.",
    goal: "Lei: FWD = LOAD ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: Load forward — load faz forward de store casado no Dispositivo Vivo.",
    reward: "Load forward acende o Dispositivo Vivo",
  },
  "sf.pfq": {
    title: "Enqueue de fila de prefetch no miss",
    desire: "Um miss enfileira em um slot livre da fila de prefetch no Dispositivo Vivo.",
    goal: "Lei: ENQ = MISS ∧ SLOT no Dispositivo Vivo.",
    blurb: "Lei: Prefetch queue — miss enfileira slot livre de prefetch no Dispositivo Vivo.",
    reward: "Prefetch queue acende o Dispositivo Vivo",
  },
  "sf.stl2": {
    title: "Hit STLF de mesmo endereco",
    desire: "Um store-to-load forward acerta no mesmo endereco no Dispositivo Vivo.",
    goal: "Lei: HIT = STORE ∧ SAME no Dispositivo Vivo.",
    blurb: "Lei: STLF hit — store-to-load forward no mesmo endereco no Dispositivo Vivo.",
    reward: "STLF hit acende o Dispositivo Vivo",
  },
  "sf.xyr": {
    title: "Virada de ordem dimensional XY",
    desire: "Apos o progresso em X, o roteamento XY vira em Y no Dispositivo Vivo.",
    goal: "Lei: Y = DX ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: XY route — virada Y apos X pronto no Dispositivo Vivo.",
    reward: "XY route acende o Dispositivo Vivo",
  },
  "sf.yxr": {
    title: "Virada de ordem dimensional YX",
    desire: "Apos o progresso em Y, o roteamento YX vira em X no Dispositivo Vivo.",
    goal: "Lei: X = DY ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: YX route — virada X apos Y pronto no Dispositivo Vivo.",
    reward: "YX route acende o Dispositivo Vivo",
  },
  "sf.escp": {
    title: "VC de escape em fluxo bloqueado",
    desire: "Um fluxo bloqueado usa um canal virtual de escape no Dispositivo Vivo.",
    goal: "Lei: USE = BLOCK ∧ ESC no Dispositivo Vivo.",
    blurb: "Lei: Escape VC — fluxo bloqueado usa escape no Dispositivo Vivo.",
    reward: "Escape VC acende o Dispositivo Vivo",
  },
  "sf.date": {
    title: "Forca VC1 de dateline em anel",
    desire: "Cruzar um dateline de anel forca VC1 no Dispositivo Vivo.",
    goal: "Lei: VC1 = CROSS ∧ RING no Dispositivo Vivo.",
    blurb: "Lei: Dateline — dateline de anel forca VC1 no Dispositivo Vivo.",
    reward: "Dateline acende o Dispositivo Vivo",
  },
  "sf.ucast": {
    title: "Entrega unicast por dest casado",
    desire: "Um pacote unicast so entrega no match de dest unico no Dispositivo Vivo.",
    goal: "Lei: ONE = DST ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: Unicast — match de dest unico entrega no Dispositivo Vivo.",
    reward: "Unicast acende o Dispositivo Vivo",
  },
  "sf.barack": {
    title: "Ack de barreira com todos chegando",
    desire: "Uma barreira so ack quando todos os participantes chegaram no Dispositivo Vivo.",
    goal: "Lei: ACK = ARRIVE ∧ ALL no Dispositivo Vivo.",
    blurb: "Lei: Barrier ack — todos chegando ackam a barreira no Dispositivo Vivo.",
    reward: "Barrier ack acende o Dispositivo Vivo",
  },
  "sf.wrap": {
    title: "Wrap-around de borda torus",
    desire: "Uma borda torus faz wrap para o lado oposto no Dispositivo Vivo.",
    goal: "Lei: WRAP = EDGE ∧ TORUS no Dispositivo Vivo.",
    blurb: "Lei: Wrap-around — borda torus faz wrap no Dispositivo Vivo.",
    reward: "Wrap-around acende o Dispositivo Vivo",
  },
  "sf.pktg": {
    title: "Prio de pacote aged starving",
    desire: "Um pacote aged starving ganha prioridade no Dispositivo Vivo.",
    goal: "Lei: PRIO = AGE ∧ STARVE no Dispositivo Vivo.",
    blurb: "Lei: Packet age — pacote aged starving ganha prio no Dispositivo Vivo.",
    reward: "Packet age acende o Dispositivo Vivo",
  },
  "sf.glitchf": {
    title: "Filtro de glitch de pulso largo",
    desire: "So um pulso mais largo que a janela do filtro passa no Dispositivo Vivo.",
    goal: "Lei: PASS = PULSE ∧ WIDE no Dispositivo Vivo.",
    blurb: "Lei: Glitch filter — so pulso largo passa no Dispositivo Vivo.",
    reward: "Glitch filter acende o Dispositivo Vivo",
  },
  "sf.metas": {
    title: "Metastabilidade async-edge",
    desire:
      "Uma entrada async perto da borda do clock pode entrar em metastabilidade no Dispositivo Vivo.",
    goal: "Lei: META = ASYNC ∧ EDGE no Dispositivo Vivo.",
    blurb: "Lei: Metastabilidade — async perto da borda pode metastabilizar no Dispositivo Vivo.",
    reward: "Metastabilidade acende o Dispositivo Vivo",
  },
  "sf.drives": {
    title: "Drive forte sobre fraco",
    desire: "Um driver forte vence um driver fraco no Dispositivo Vivo.",
    goal: "Lei: WIN = STRONG ∧ WEAK no Dispositivo Vivo.",
    blurb: "Lei: Drive strength — drive forte vence fraco no Dispositivo Vivo.",
    reward: "Drive strength acende o Dispositivo Vivo",
  },
  "sf.floatz": {
    title: "Float Z de driver desligado",
    desire: "Um driver desligado flutua o net para Z no Dispositivo Vivo.",
    goal: "Lei: Z = EN ∧ OFF no Dispositivo Vivo.",
    blurb: "Lei: Float Z — driver desligado flutua Z no Dispositivo Vivo.",
    reward: "Float Z acende o Dispositivo Vivo",
  },
  "sf.pullw": {
    title: "Pull definindo barramento flutuante",
    desire: "Um pull fraco define o nivel de um barramento flutuante no Dispositivo Vivo.",
    goal: "Lei: LEVEL = ZBUS ∧ PULL no Dispositivo Vivo.",
    blurb: "Lei: Pull weak — pull define nivel do barramento flutuante no Dispositivo Vivo.",
    reward: "Pull weak acende o Dispositivo Vivo",
  },
  "sf.zprop": {
    title: "Z propagando pelo pass",
    desire: "Uma entrada Z propaga por um pass gate no Dispositivo Vivo.",
    goal: "Lei: OUTZ = INZ ∧ PASS no Dispositivo Vivo.",
    blurb: "Lei: Z propagate — Z propaga pelo pass no Dispositivo Vivo.",
    reward: "Z propagate acende o Dispositivo Vivo",
  },
  "sf.contn": {
    title: "Contencao de drives opostos em X",
    desire: "Drives opostos de strength igual contende para X no Dispositivo Vivo.",
    goal: "Lei: X = D0 ∧ D1 no Dispositivo Vivo.",
    blurb: "Lei: Contention — drives opostos contende para X no Dispositivo Vivo.",
    reward: "Contention acende o Dispositivo Vivo",
  },
  "sf.stren": {
    title: "Resolucao por strength superior",
    desire: "Strength superior resolve um net multi-driver no Dispositivo Vivo.",
    goal: "Lei: RES = SUP ∧ INF no Dispositivo Vivo.",
    blurb: "Lei: Strength resolve — strength superior resolve no Dispositivo Vivo.",
    reward: "Strength resolve acende o Dispositivo Vivo",
  },
  "sf.asidf": {
    title: "Flush de TLB com ASID casado",
    desire: "Um ASID casado faz flush de entradas da TLB no Dispositivo Vivo.",
    goal: "Lei: FLUSH = ASID ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: ASID flush — ASID casado faz flush da TLB no Dispositivo Vivo.",
    reward: "ASID flush acende o Dispositivo Vivo",
  },
  "sf.tlbsf": {
    title: "Invalidate local de TLB por SFENCE",
    desire: "Um SFENCE local invalida entradas da TLB no Dispositivo Vivo.",
    goal: "Lei: INV = SFENCE ∧ LOCAL no Dispositivo Vivo.",
    blurb: "Lei: TLB SFENCE — SFENCE local invalida TLB no Dispositivo Vivo.",
    reward: "TLB SFENCE acende o Dispositivo Vivo",
  },
  "sf.ecalu": {
    title: "Trap de ecall de usuario para S",
    desire: "Um ecall em modo usuario trapa para supervisor no Dispositivo Vivo.",
    goal: "Lei: TRAP = ECALL ∧ UMODE no Dispositivo Vivo.",
    blurb: "Lei: ECALL U — ecall de usuario trapa para S no Dispositivo Vivo.",
    reward: "ECALL U acende o Dispositivo Vivo",
  },
  "sf.mretr": {
    title: "Restore de modo previo no MRET",
    desire: "Um mret em M-mode restaura o privilegio previo no Dispositivo Vivo.",
    goal: "Lei: REST = MRET ∧ MMODE no Dispositivo Vivo.",
    blurb: "Lei: MRET restore — mret restaura modo previo no Dispositivo Vivo.",
    reward: "MRET restore acende o Dispositivo Vivo",
  },
  "sf.sretr": {
    title: "Restore de modo previo no SRET",
    desire: "Um sret em S-mode restaura o privilegio previo no Dispositivo Vivo.",
    goal: "Lei: REST = SRET ∧ SMODE no Dispositivo Vivo.",
    blurb: "Lei: SRET restore — sret restaura modo previo no Dispositivo Vivo.",
    reward: "SRET restore acende o Dispositivo Vivo",
  },
  "sf.pmpr": {
    title: "Check de allow de load PMP",
    desire: "Um load so sucede quando PMP permite a regiao no Dispositivo Vivo.",
    goal: "Lei: OK = LOAD ∧ ALLOW no Dispositivo Vivo.",
    blurb: "Lei: PMP read — PMP permite o load no Dispositivo Vivo.",
    reward: "PMP read acende o Dispositivo Vivo",
  },
  "sf.pmpw": {
    title: "Check de allow de store PMP",
    desire: "Um store so sucede quando PMP permite a regiao no Dispositivo Vivo.",
    goal: "Lei: OK = STORE ∧ ALLOW no Dispositivo Vivo.",
    blurb: "Lei: PMP write — PMP permite o store no Dispositivo Vivo.",
    reward: "PMP write acende o Dispositivo Vivo",
  },
  "sf.satpm": {
    title: "Enable de modo valido SATP",
    desire: "Um modo SATP valido habilita memoria virtual no Dispositivo Vivo.",
    goal: "Lei: VM = MODE ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: SATP mode — modo valido habilita VM no Dispositivo Vivo.",
    reward: "SATP mode acende o Dispositivo Vivo",
  },
  "sf.snpd": {
    title: "Supply de data do owner no snoop",
    desire: "Um hit de owner fornece data de resposta de snoop no Dispositivo Vivo.",
    goal: "Lei: DATA = HIT ∧ OWNER no Dispositivo Vivo.",
    blurb: "Lei: Snoop data — owner fornece data de snoop no Dispositivo Vivo.",
    reward: "Snoop data acende o Dispositivo Vivo",
  },
  "sf.invk": {
    title: "Ack local de invalidate",
    desire: "Uma linha local em cache confirma um pedido de invalidate no Dispositivo Vivo.",
    goal: "Lei: ACK = INV ∧ LOCAL no Dispositivo Vivo.",
    blurb: "Lei: Inv ack — linha local confirma invalidate no Dispositivo Vivo.",
    reward: "Inv ack acende o Dispositivo Vivo",
  },
  "sf.wbd": {
    title: "Writeback de eviction dirty",
    desire: "Uma eviction dirty escreve a linha de volta no Dispositivo Vivo.",
    goal: "Lei: WB = DIRTY ∧ EVICT no Dispositivo Vivo.",
    blurb: "Lei: WB data — eviction dirty escreve de volta no Dispositivo Vivo.",
    reward: "WB data acende o Dispositivo Vivo",
  },
  "sf.filq": {
    title: "Enqueue de fill-queue no miss",
    desire: "Um miss enfileira em um slot livre de fill-buffer no Dispositivo Vivo.",
    goal: "Lei: ENQ = MISS ∧ SLOT no Dispositivo Vivo.",
    blurb: "Lei: Fill queue — miss enfileira slot livre de fill no Dispositivo Vivo.",
    reward: "Fill queue acende o Dispositivo Vivo",
  },
  "sf.l2h": {
    title: "Hit de tag valido L2",
    desire: "Uma tag valida casada acerta em L2 no Dispositivo Vivo.",
    goal: "Lei: HIT = TAG ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: L2 hit — tag valido casado acerta L2 no Dispositivo Vivo.",
    reward: "L2 hit acende o Dispositivo Vivo",
  },
  "sf.l2m": {
    title: "Miss de pedido L2",
    desire: "Um pedido sem hit em L2 e um miss no Dispositivo Vivo.",
    goal: "Lei: MISS = REQ ∧ NOHIT no Dispositivo Vivo.",
    blurb: "Lei: L2 miss — pedido sem hit e miss no Dispositivo Vivo.",
    reward: "L2 miss acende o Dispositivo Vivo",
  },
  "sf.msha": {
    title: "Alloc de entrada livre MSHR",
    desire: "Um miss aloca uma entrada livre de MSHR no Dispositivo Vivo.",
    goal: "Lei: ALLOC = MISS ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: MSHR alloc — miss pega MSHR livre no Dispositivo Vivo.",
    reward: "MSHR alloc acende o Dispositivo Vivo",
  },
  "sf.mfull": {
    title: "Stall de miss com MSHR cheio",
    desire: "Uma tabela MSHR cheia trava um miss novo no Dispositivo Vivo.",
    goal: "Lei: STALL = MISS ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: MSHR full — MSHR cheio trava miss novo no Dispositivo Vivo.",
    reward: "MSHR full acende o Dispositivo Vivo",
  },
  "sf.vca": {
    title: "Alocacao de VC livre",
    desire: "Um pedido vence um canal virtual livre no Dispositivo Vivo.",
    goal: "Lei: VC = REQ ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: VC alloc — pedido vence VC livre no Dispositivo Vivo.",
    reward: "VC alloc acende o Dispositivo Vivo",
  },
  "sf.swa": {
    title: "Grant de outport do switch",
    desire: "Alocacao de switch concede um outport livre a um vencedor no Dispositivo Vivo.",
    goal: "Lei: GRANT = WIN ∧ OUTFREE no Dispositivo Vivo.",
    blurb: "Lei: SW alloc — vencedor pega outport livre no Dispositivo Vivo.",
    reward: "SW alloc acende o Dispositivo Vivo",
  },
  "sf.xbac": {
    title: "Xfer casado do crossbar",
    desire: "Uma entrada casada transfere pelo crossbar no Dispositivo Vivo.",
    goal: "Lei: XFER = IN ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: Xbar connect — entrada casada cruza no Dispositivo Vivo.",
    reward: "Xbar connect acende o Dispositivo Vivo",
  },
  "sf.headh": {
    title: "Start de rota do head flit",
    desire: "Um head flit valido inicia o calculo de rota no Dispositivo Vivo.",
    goal: "Lei: ROUTE = HEAD ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: Head flit — head flit inicia rota no Dispositivo Vivo.",
    reward: "Head flit acende o Dispositivo Vivo",
  },
  "sf.bodyh": {
    title: "Path segurado do body flit",
    desire: "Um body flit segue um caminho segurado desde o head no Dispositivo Vivo.",
    goal: "Lei: PASS = BODY ∧ HOLD no Dispositivo Vivo.",
    blurb: "Lei: Body flit — body segue caminho segurado no Dispositivo Vivo.",
    reward: "Body flit acende o Dispositivo Vivo",
  },
  "sf.tailh": {
    title: "Free de recurso do tail flit",
    desire: "Um tail flit concluido libera recursos do roteador no Dispositivo Vivo.",
    goal: "Lei: FREE = TAIL ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: Tail flit — tail libera recursos no Dispositivo Vivo.",
    reward: "Tail flit acende o Dispositivo Vivo",
  },
  "sf.credr": {
    title: "Retorno de credito de slot vazio",
    desire: "Um slot de buffer vazio devolve credito a montante no Dispositivo Vivo.",
    goal: "Lei: CRED = SLOT ∧ EMPTY no Dispositivo Vivo.",
    blurb: "Lei: Credit return — slot vazio devolve credito no Dispositivo Vivo.",
    reward: "Credit return acende o Dispositivo Vivo",
  },
  "sf.vcstl": {
    title: "Steal de VC idle por starve",
    desire: "Um fluxo starving rouba um canal virtual idle no Dispositivo Vivo.",
    goal: "Lei: STEAL = STARVE ∧ IDLE no Dispositivo Vivo.",
    blurb: "Lei: VC steal — fluxo starving rouba VC idle no Dispositivo Vivo.",
    reward: "VC steal acende o Dispositivo Vivo",
  },
  "sf.sqsh": {
    title: "Kill de mais jovens no squash",
    desire: "Um mispredict mata uops mais jovens ainda em voo no Dispositivo Vivo.",
    goal: "Lei: KILL = MISP ∧ YOUNG no Dispositivo Vivo.",
    blurb: "Lei: Squash — uops mais jovens morrem no mispredict no Dispositivo Vivo.",
    reward: "Squash acende o Dispositivo Vivo",
  },
  "sf.renm": {
    title: "Mapa arch-para-phys de rename",
    desire:
      "Rename mapeia um destino arquitetural para um registrador fisico livre no Dispositivo Vivo.",
    goal: "Lei: PHYS = ARCH ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: Rename — arch mapeia para phys livre no Dispositivo Vivo.",
    reward: "Rename map acende o Dispositivo Vivo",
  },
  "sf.robc": {
    title: "Retire de head seguro do ROB",
    desire: "ROB se aposenta quando o head e conhecido seguro no Dispositivo Vivo.",
    goal: "Lei: RET = HEAD ∧ SAFE no Dispositivo Vivo.",
    blurb: "Lei: ROB commit — head seguro se aposenta no Dispositivo Vivo.",
    reward: "ROB commit acende o Dispositivo Vivo",
  },
  "sf.iqs": {
    title: "Pick oldest-ready da IQ",
    desire: "A fila de issue escolhe o uop ready mais antigo no Dispositivo Vivo.",
    goal: "Lei: PICK = RDY ∧ OLDEST no Dispositivo Vivo.",
    blurb: "Lei: IQ select — oldest ready vence no Dispositivo Vivo.",
    reward: "IQ select acende o Dispositivo Vivo",
  },
  "sf.alu2": {
    title: "Overflow da segunda ALU",
    desire: "Uma segunda porta ALU pega trabalho quando a porta1 esta ocupada no Dispositivo Vivo.",
    goal: "Lei: P2 = UOP ∧ P1BUSY no Dispositivo Vivo.",
    blurb: "Lei: ALU port2 — segunda ALU pega overflow no Dispositivo Vivo.",
    reward: "ALU port2 acende o Dispositivo Vivo",
  },
  "sf.mulp": {
    title: "Issue de pipe livre MUL",
    desire: "Um multiply emite quando o pipe mul esta livre no Dispositivo Vivo.",
    goal: "Lei: ISS = MUL ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: MUL port — mul emite para pipe livre no Dispositivo Vivo.",
    reward: "MUL port acende o Dispositivo Vivo",
  },
  "sf.divp": {
    title: "Start idle de DIV",
    desire: "Um divide comeca so quando a unidade div esta idle no Dispositivo Vivo.",
    goal: "Lei: GO = DIV ∧ IDLE no Dispositivo Vivo.",
    blurb: "Lei: DIV port — div comeca com unidade idle no Dispositivo Vivo.",
    reward: "DIV port acende o Dispositivo Vivo",
  },
  "sf.agen": {
    title: "EA base+offset de AGEN",
    desire: "AGEN forma um endereco efetivo a partir de base e offset no Dispositivo Vivo.",
    goal: "Lei: EA = BASE ∧ OFF no Dispositivo Vivo.",
    blurb: "Lei: AGEN — base mais offset forma EA no Dispositivo Vivo.",
    reward: "AGEN acende o Dispositivo Vivo",
  },
  "sf.wall": {
    title: "Reducao PP da arvore Wallace",
    desire: "Arvore Wallace reduz produtos parciais por estagios CSA no Dispositivo Vivo.",
    goal: "Lei: RED = PP ∧ CSA no Dispositivo Vivo.",
    blurb: "Lei: Wallace — produtos parciais reduzem na arvore no Dispositivo Vivo.",
    reward: "Wallace acende o Dispositivo Vivo",
  },
  "sf.dadd": {
    title: "Thin de altura de dots Dadda",
    desire: "Thinning Dadda mantem dots da coluna no maximo da agenda no Dispositivo Vivo.",
    goal: "Lei: THIN = DOT ∧ MAX no Dispositivo Vivo.",
    blurb: "Lei: Dadda — dots afinam ate a altura max no Dispositivo Vivo.",
    reward: "Dadda acende o Dispositivo Vivo",
  },
  "sf.hc": {
    title: "Prefixo hibrido Han-Carlson",
    desire: "No Han-Carlson, carry nasce de generate ou propagate armado no Dispositivo Vivo.",
    goal: "Lei: C = G ∨ P no Dispositivo Vivo.",
    blurb: "Lei: Han-Carlson — prefixo hibrido forma carry no Dispositivo Vivo.",
    reward: "Han-Carlson acende o Dispositivo Vivo",
  },
  "sf.csa42": {
    title: "Compressor carry-save 4:2",
    desire:
      "Compressor 4:2 reduz quatro bits em direcao a soma e carry sem cadeia full-add no Dispositivo Vivo.",
    goal: "Lei: S = A ⊕ B ⊕ Cin; Cout comprime no Dispositivo Vivo.",
    blurb: "Lei: CSA 4:2 — quatro bits comprimem para dois no Dispositivo Vivo.",
    reward: "CSA 4:2 acende o Dispositivo Vivo",
  },
  "sf.booth4": {
    title: "Select de digito Booth radix-4",
    desire:
      "Booth radix-4 seleciona digito nao-zero quando bits sobrepostos do multiplicador diferem no Dispositivo Vivo.",
    goal: "Lei: SEL = Y ⊕ Y2 no Dispositivo Vivo.",
    blurb: "Lei: Booth radix-4 — bits sobrepostos selecionam digito no Dispositivo Vivo.",
    reward: "Booth radix-4 acende o Dispositivo Vivo",
  },
  "sf.arrm": {
    title: "Produto de bit array-mul",
    desire: "Multiplicador array forma bit de produto parcial de Ai e Bj no Dispositivo Vivo.",
    goal: "Lei: PP = AI ∧ BJ no Dispositivo Vivo.",
    blurb: "Lei: array mul — produto de bit forma PP no Dispositivo Vivo.",
    reward: "Array mul acende o Dispositivo Vivo",
  },
  "sf.rest": {
    title: "Quociente trial de restoring-div",
    desire:
      "Divisao restoring define bit de quociente quando o resto trial suporta o divisor no Dispositivo Vivo.",
    goal: "Lei: Q = R ∧ D no Dispositivo Vivo.",
    blurb: "Lei: restoring div — trial subtract define quociente no Dispositivo Vivo.",
    reward: "Restoring div acende o Dispositivo Vivo",
  },
  "sf.tzc": {
    title: "Braco de contagem trailing-zero",
    desire:
      "Contagem de trailing-zero continua enquanto LSB esta limpo e bits altos restam no Dispositivo Vivo.",
    goal: "Lei: Z = LSB0 ∧ REST no Dispositivo Vivo.",
    blurb: "Lei: trailing zero — contagem arma enquanto LSB esta em 0 no Dispositivo Vivo.",
    reward: "Trailing zero acende o Dispositivo Vivo",
  },
  "sf.cyc": {
    title: "Tick do contador CYCLE",
    desire: "Contador cycle incrementa quando habilitado em borda de clock no Dispositivo Vivo.",
    goal: "Lei: INC = EN ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: CYCLE — contador cycle habilitado ticka no Dispositivo Vivo.",
    reward: "CYCLE acende o Dispositivo Vivo",
  },
  "sf.instr": {
    title: "Contagem INSTRET de retire",
    desire: "INSTRET incrementa quando uma instrucao retired e contada no Dispositivo Vivo.",
    goal: "Lei: INC = RET ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: INSTRET — insn retired incrementa no Dispositivo Vivo.",
    reward: "INSTRET acende o Dispositivo Vivo",
  },
  "sf.timr": {
    title: "Leitura TIME CSR de mtime",
    desire: "Leitura do CSR TIME devolve mtime quando mtime e read qualificam no Dispositivo Vivo.",
    goal: "Lei: VAL = MTIME ∧ RD no Dispositivo Vivo.",
    blurb: "Lei: TIME — leitura CSR devolve mtime no Dispositivo Vivo.",
    reward: "TIME acende o Dispositivo Vivo",
  },
  "sf.hpme": {
    title: "Contagem de evento HPM",
    desire:
      "Contador HPM conta quando o evento selecionado dispara com enable no Dispositivo Vivo.",
    goal: "Lei: CNT = EVT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: HPM — evento com enable conta no Dispositivo Vivo.",
    reward: "HPM acende o Dispositivo Vivo",
  },
  "sf.mhpme": {
    title: "Config de select MHPMEVENT",
    desire: "MHPMEVENT configura qual evento de hardware um HPM conta no Dispositivo Vivo.",
    goal: "Lei: CFG = SEL ∧ EVT no Dispositivo Vivo.",
    blurb: "Lei: MHPMEVENT — select de evento configura HPM no Dispositivo Vivo.",
    reward: "MHPMEVENT acende o Dispositivo Vivo",
  },
  "sf.sscof": {
    title: "IRQ de overflow SSCOFPMF",
    desire:
      "SSCOFPMF gera IRQ de overflow de contador quando overflow encontra IE no Dispositivo Vivo.",
    goal: "Lei: IRQ = OF ∧ IE no Dispositivo Vivo.",
    blurb: "Lei: SSCOFPMF — overflow com IE gera IRQ no Dispositivo Vivo.",
    reward: "SSCOFPMF acende o Dispositivo Vivo",
  },
  "sf.stcmp": {
    title: "Compare de timer STIMECMP",
    desire:
      "STIMECMP dispara timer de supervisor quando time encontra o compare no Dispositivo Vivo.",
    goal: "Lei: FIRE = TIME ∧ CMP no Dispositivo Vivo.",
    blurb: "Lei: STIMECMP — time encontra compare e dispara no Dispositivo Vivo.",
    reward: "STIMECMP acende o Dispositivo Vivo",
  },
  "sf.mtime": {
    title: "Avanco free-running de mtime",
    desire: "mtime da plataforma avanca a cada tick enquanto roda no Dispositivo Vivo.",
    goal: "Lei: ADV = TICK ∧ RUN no Dispositivo Vivo.",
    blurb: "Lei: mtime — timer free-running avanca no Dispositivo Vivo.",
    reward: "mtime acende o Dispositivo Vivo",
  },
  "sf.mesio": {
    title: "Store MESI de shared para owned",
    desire: "Store em linha shared promove ownership no Dispositivo Vivo.",
    goal: "Lei: OWN = SHARED ∧ STORE no Dispositivo Vivo.",
    blurb: "Lei: MESI Owned — store promove shared para owned no Dispositivo Vivo.",
    reward: "MESI Owned acende o Dispositivo Vivo",
  },
  "sf.moesif": {
    title: "Resp snoop do forwarder MOESI",
    desire: "Forwarder MOESI responde snoop com dados no Dispositivo Vivo.",
    goal: "Lei: RESP = FWD ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: MOESI Forward — forwarder responde o snoop no Dispositivo Vivo.",
    reward: "MOESI Forward acende o Dispositivo Vivo",
  },
  "sf.setd": {
    title: "Pick de politica set-dueling",
    desire:
      "Set dueling escolhe politica vencedora quando qualquer set amostra reporta no Dispositivo Vivo.",
    goal: "Lei: WIN = A ∨ B no Dispositivo Vivo.",
    blurb: "Lei: set duel — politicas em duelo escolhem vencedor no Dispositivo Vivo.",
    reward: "Set duel acende o Dispositivo Vivo",
  },
  "sf.hitum": {
    title: "Progresso hit-under-miss",
    desire: "Hit pode avancar enquanto um miss esta outstanding no Dispositivo Vivo.",
    goal: "Lei: PROG = HIT ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: hit-under-miss — hit avanca sob miss no Dispositivo Vivo.",
    reward: "Hit-under-miss acende o Dispositivo Vivo",
  },
  "sf.filld": {
    title: "Fill done no last beat",
    desire: "Fill de linha completa quando o ultimo beat de dados chega no Dispositivo Vivo.",
    goal: "Lei: DONE = DATA ∧ LAST no Dispositivo Vivo.",
    blurb: "Lei: fill done — ultimo beat completa o fill no Dispositivo Vivo.",
    reward: "Fill done acende o Dispositivo Vivo",
  },
  "sf.dinv": {
    title: "Ack de invalidate do directory",
    desire:
      "Invalidate de directory e acknowledge quando dir e inv qualificam no Dispositivo Vivo.",
    goal: "Lei: ACK = DIR ∧ INV no Dispositivo Vivo.",
    blurb: "Lei: dir invalidate — invalidate e acknowledge no Dispositivo Vivo.",
    reward: "Dir invalidate acende o Dispositivo Vivo",
  },
  "sf.prefn": {
    title: "Prefetch next com confianca",
    desire: "Prefetch next-line emite quando a confianca e alta no Dispositivo Vivo.",
    goal: "Lei: ISS = NEXT ∧ CONF no Dispositivo Vivo.",
    blurb: "Lei: prefetch next — next confiante emite no Dispositivo Vivo.",
    reward: "Prefetch next acende o Dispositivo Vivo",
  },
  "sf.vicw": {
    title: "Writeback de victim dirty",
    desire: "Victim dirty e escrito de volta na eviction no Dispositivo Vivo.",
    goal: "Lei: WB = DIRTY ∧ EVICT no Dispositivo Vivo.",
    blurb: "Lei: victim writeback — victim dirty faz writeback no Dispositivo Vivo.",
    reward: "Victim writeback acende o Dispositivo Vivo",
  },
  "sf.flitq": {
    title: "Enqueue de fila de flit",
    desire: "Flit enfileira quando ha espaco livre na fila no Dispositivo Vivo.",
    goal: "Lei: ENQ = FLIT ∧ SPACE no Dispositivo Vivo.",
    blurb: "Lei: flit queue — slot livre enfileira o flit no Dispositivo Vivo.",
    reward: "Flit queue acende o Dispositivo Vivo",
  },
  "sf.sah": {
    title: "Hold de SA pelo body",
    desire:
      "Switch allocation e segurada enquanto flits de body continuam apos o grant no Dispositivo Vivo.",
    goal: "Lei: HOLD = GNT ∧ BODY no Dispositivo Vivo.",
    blurb: "Lei: SA hold — grant segurado pelos flits de body no Dispositivo Vivo.",
    reward: "SA hold acende o Dispositivo Vivo",
  },
  "sf.vah": {
    title: "Hold de VA enquanto keep",
    desire:
      "Alocacao de virtual channel e segurada enquanto keep esta assertado no Dispositivo Vivo.",
    goal: "Lei: HOLD = ALLOC ∧ KEEP no Dispositivo Vivo.",
    blurb: "Lei: VA hold — VC alocada segura enquanto keep no Dispositivo Vivo.",
    reward: "VA hold acende o Dispositivo Vivo",
  },
  "sf.xbarg": {
    title: "Match de portas do crossbar",
    desire: "Crossbar conecta quando portas de entrada e saida recebem grant no Dispositivo Vivo.",
    goal: "Lei: XBAR = IN ∧ OUT no Dispositivo Vivo.",
    blurb: "Lei: crossbar — portas casadas conectam no Dispositivo Vivo.",
    reward: "Crossbar acende o Dispositivo Vivo",
  },
  "sf.routet": {
    title: "Hit de porta na route table",
    desire: "Hit na route table seleciona a porta de saida para um destino no Dispositivo Vivo.",
    goal: "Lei: PORT = DST ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: route table — hit escolhe a porta de saida no Dispositivo Vivo.",
    reward: "Route table acende o Dispositivo Vivo",
  },
  "sf.inj": {
    title: "Inject de rede quando ready",
    desire: "Interface de rede injeta um pacote quando o fabric esta ready no Dispositivo Vivo.",
    goal: "Lei: INJ = PKT ∧ READY no Dispositivo Vivo.",
    blurb: "Lei: inject — NI injeta quando ready no Dispositivo Vivo.",
    reward: "Inject acende o Dispositivo Vivo",
  },
  "sf.ej": {
    title: "Eject de tail local",
    desire: "Pacote ejeta no no local quando o tail chega no Dispositivo Vivo.",
    goal: "Lei: EJECT = LOCAL ∧ TAIL no Dispositivo Vivo.",
    blurb: "Lei: eject — tail local ejeta o pacote no Dispositivo Vivo.",
    reward: "Eject acende o Dispositivo Vivo",
  },
  "sf.ordr": {
    title: "Release do reorder buffer",
    desire:
      "Reorder buffer libera quando a sequencia esperada esta bufferizada no Dispositivo Vivo.",
    goal: "Lei: REL = SEQ ∧ BUF no Dispositivo Vivo.",
    blurb: "Lei: reorder — seq em ordem libera o buffer no Dispositivo Vivo.",
    reward: "Reorder acende o Dispositivo Vivo",
  },
  "sf.esp": {
    title: "Cover ON/DC Espresso",
    desire: "Espresso cobre cubos do ON-set e pode absorver don't-cares no Dispositivo Vivo.",
    goal: "Lei: COV = ON ∨ DC no Dispositivo Vivo.",
    blurb: "Lei: Espresso — cover usa ON e don't-cares no Dispositivo Vivo.",
    reward: "Espresso acende o Dispositivo Vivo",
  },
  "sf.bdd": {
    title: "No BDD de var ordenada",
    desire: "No BDD e montado quando uma variavel aparece sob ordem fixa no Dispositivo Vivo.",
    goal: "Lei: NODE = VAR ∧ ORD no Dispositivo Vivo.",
    blurb: "Lei: BDD — var ordenada monta um no no Dispositivo Vivo.",
    reward: "BDD acende o Dispositivo Vivo",
  },
  "sf.sop": {
    title: "OR de soma de produtos",
    desire: "Forma sum-of-products faz OR de termos produto no Dispositivo Vivo.",
    goal: "Lei: F = T1 ∨ T2 no Dispositivo Vivo.",
    blurb: "Lei: SOP — soma de produtos no Dispositivo Vivo.",
    reward: "SOP acende o Dispositivo Vivo",
  },
  "sf.pos": {
    title: "AND de produto de somas",
    desire: "Forma product-of-sums faz AND de clausulas soma no Dispositivo Vivo.",
    goal: "Lei: F = C1 ∧ C2 no Dispositivo Vivo.",
    blurb: "Lei: POS — produto de somas no Dispositivo Vivo.",
    reward: "POS acende o Dispositivo Vivo",
  },
  "sf.dmx": {
    title: "Caminho selecionado do demux",
    desire: "Demux direciona o dado para o caminho selecionado no Dispositivo Vivo.",
    goal: "Lei: Y = D ∧ SEL no Dispositivo Vivo.",
    blurb: "Lei: demux — caminho selecionado recebe o dado no Dispositivo Vivo.",
    reward: "Demux acende o Dispositivo Vivo",
  },
  "sf.oh": {
    title: "Check exclusive one-hot",
    desire:
      "Codificacao one-hot e valida quando exatamente uma de duas linhas esta em 1 no Dispositivo Vivo.",
    goal: "Lei: OK = A ⊕ B no Dispositivo Vivo.",
    blurb: "Lei: one-hot — exatamente um hot no Dispositivo Vivo.",
    reward: "One-hot acende o Dispositivo Vivo",
  },
  "sf.gry": {
    title: "Codigo Gray de bits adjacentes",
    desire:
      "Codigo Gray faz XOR de bits binarios adjacentes para vizinhos diferirem em um no Dispositivo Vivo.",
    goal: "Lei: G = B0 ⊕ B1 no Dispositivo Vivo.",
    blurb: "Lei: Gray — codigos adjacentes diferem em um no Dispositivo Vivo.",
    reward: "Gray acende o Dispositivo Vivo",
  },
  "sf.ham": {
    title: "Check de paridade Hamming",
    desire: "Bit de paridade Hamming checa o dado por XOR no Dispositivo Vivo.",
    goal: "Lei: CHK = P ⊕ D no Dispositivo Vivo.",
    blurb: "Lei: Hamming — paridade checa o dado no Dispositivo Vivo.",
    reward: "Hamming acende o Dispositivo Vivo",
  },
  "sf.mill": {
    title: "Cgd multiplicado de Miller",
    desire:
      "Miller multiplica a capacitancia gate-drain pelo ganho quando CGD e GAIN estao presentes no Dispositivo Vivo.",
    goal: "Lei: CM = CGD ∧ GAIN no Dispositivo Vivo.",
    blurb: "Lei: Miller — ganho multiplica Cgd no Dispositivo Vivo.",
    reward: "Miller acende o Dispositivo Vivo",
  },
  "sf.slew": {
    title: "Slew rate I sobre C",
    desire:
      "Slew rate e definido quando ha corrente de drive na capacitancia de carga no Dispositivo Vivo.",
    goal: "Lei: SR = I ∧ C no Dispositivo Vivo.",
    blurb: "Lei: slew — corrente em C define o slew no Dispositivo Vivo.",
    reward: "Slew rate acende o Dispositivo Vivo",
  },
  "sf.ctle": {
    title: "Equalize high-freq CTLE",
    desire:
      "CTLE equaliza um canal com perda quando o boost high-freq encontra o canal no Dispositivo Vivo.",
    goal: "Lei: EQ = HF ∧ CH no Dispositivo Vivo.",
    blurb: "Lei: CTLE — boost high-freq equaliza o canal no Dispositivo Vivo.",
    reward: "CTLE acende o Dispositivo Vivo",
  },
  "sf.ffe": {
    title: "Shape TX pre-cursor FFE",
    desire: "FFE molda a borda de TX quando um tap pre-cursor e aplicado no Dispositivo Vivo.",
    goal: "Lei: TX = TAP ∧ PRE no Dispositivo Vivo.",
    blurb: "Lei: FFE — tap pre-cursor molda o TX no Dispositivo Vivo.",
    reward: "FFE acende o Dispositivo Vivo",
  },
  "sf.dfe": {
    title: "Subtract de bit previo DFE",
    desire: "DFE subtrai um bit previo com peso da amostra recebida no Dispositivo Vivo.",
    goal: "Lei: SUB = PREV ∧ W no Dispositivo Vivo.",
    blurb: "Lei: DFE — bit previo com peso e subtraido no Dispositivo Vivo.",
    reward: "DFE acende o Dispositivo Vivo",
  },
  "sf.cdr": {
    title: "Lock phase-detect CDR",
    desire:
      "CDR trava o clock recuperado quando edges alimentam o phase detector no Dispositivo Vivo.",
    goal: "Lei: LOCK = EDGE ∧ PD no Dispositivo Vivo.",
    blurb: "Lei: CDR — phase detect trava o clock no Dispositivo Vivo.",
    reward: "CDR lock acende o Dispositivo Vivo",
  },
  "sf.termz": {
    title: "Match de terminacao Z0",
    desire:
      "Terminacao casa com a impedancia caracteristica quando Z0 e RT concordam no Dispositivo Vivo.",
    goal: "Lei: MATCH = Z0 ∧ RT no Dispositivo Vivo.",
    blurb: "Lei: term Z — terminacao casa com Z0 no Dispositivo Vivo.",
    reward: "Term Z acende o Dispositivo Vivo",
  },
  "sf.rcd": {
    title: "Produto tau de atraso RC",
    desire:
      "Atraso RC e definido pelo produto R·C quando resistencia e capacitancia estao presentes no Dispositivo Vivo.",
    goal: "Lei: TAU = R ∧ C no Dispositivo Vivo.",
    blurb: "Lei: RC delay — produto R·C define o atraso no Dispositivo Vivo.",
    reward: "RC delay acende o Dispositivo Vivo",
  },
  "sf.meta": {
    title: "Seletor de tabela do meta-predictor",
    desire:
      "Meta-predictor escolhe local ou global quando qualquer tabela pode fornecer o pick no Dispositivo Vivo.",
    goal: "Lei: PICK = LOC ∨ GLB no Dispositivo Vivo.",
    blurb: "Lei: meta predictor — chooser escolhe uma tabela no Dispositivo Vivo.",
    reward: "Meta predictor acende o Dispositivo Vivo",
  },
  "sf.conf": {
    title: "Uso de predict com alta confianca",
    desire: "Predict so e usado quando a confianca e alta no Dispositivo Vivo.",
    goal: "Lei: USE = PRED ∧ HI no Dispositivo Vivo.",
    blurb: "Lei: confidence — alta confianca usa o predict no Dispositivo Vivo.",
    reward: "Confidence acende o Dispositivo Vivo",
  },
  "sf.nlu": {
    title: "Contagem NLU de uop decodificado",
    desire:
      "NLU conta um micro-op decodificado quando uop e decode qualificam no Dispositivo Vivo.",
    goal: "Lei: N = UOP ∧ DEC no Dispositivo Vivo.",
    blurb: "Lei: NLU — uops decodificados sao contados no Dispositivo Vivo.",
    reward: "NLU count acende o Dispositivo Vivo",
  },
  "sf.awake": {
    title: "Match de tag de wakeup broadcast",
    desire: "Instrucao em espera fica ready quando a tag broadcast casa no Dispositivo Vivo.",
    goal: "Lei: RDY = TAG ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: wakeup — match de tag broadcast deixa ready no Dispositivo Vivo.",
    reward: "Wakeup match acende o Dispositivo Vivo",
  },
  "sf.selq": {
    title: "Issue ready da select-queue",
    desire: "Select emite instrucao ready quando ha porta de execucao livre no Dispositivo Vivo.",
    goal: "Lei: ISS = RDY ∧ PORT no Dispositivo Vivo.",
    blurb: "Lei: select — ready mais porta livre emite no Dispositivo Vivo.",
    reward: "Select queue acende o Dispositivo Vivo",
  },
  "sf.tageu": {
    title: "Keep do useful-bit TAGE",
    desire: "Entrada TAGE e mantida quando o useful bit esta set em hit no Dispositivo Vivo.",
    goal: "Lei: KEEP = U ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: TAGE useful — useful bit mantem a entrada no Dispositivo Vivo.",
    reward: "TAGE useful acende o Dispositivo Vivo",
  },
  "sf.btba": {
    title: "Allocate de BTB em miss taken",
    desire: "Branch taken que missa o BTB aloca nova entrada no Dispositivo Vivo.",
    goal: "Lei: ALLOC = MISS ∧ TAKEN no Dispositivo Vivo.",
    blurb: "Lei: BTB allocate — miss taken aloca no Dispositivo Vivo.",
    reward: "BTB allocate acende o Dispositivo Vivo",
  },
  "sf.cmw": {
    title: "Commit width com head done",
    desire:
      "Commit avanca quando o head do ROB esta done dentro da commit width no Dispositivo Vivo.",
    goal: "Lei: COM = HEAD ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: commit width — head done faz commit no Dispositivo Vivo.",
    reward: "Commit width acende o Dispositivo Vivo",
  },
  "sf.mxrb": {
    title: "Leitura MXR de pagina executavel",
    desire:
      "MXR deixa loads lerem paginas execute-only quando MXR e X-only qualificam no Dispositivo Vivo.",
    goal: "Lei: READ = MXR ∧ XONLY no Dispositivo Vivo.",
    blurb: "Lei: MXR — paginas executaveis ficam legiveis no Dispositivo Vivo.",
    reward: "MXR acende o Dispositivo Vivo",
  },
  "sf.twb": {
    title: "Trap TW de WFI de menor privilegio",
    desire: "TW causa trap quando WFI de menor privilegio executa no Dispositivo Vivo.",
    goal: "Lei: TRAP = TW ∧ WFI no Dispositivo Vivo.",
    blurb: "Lei: TW — WFI de menor privilegio trapam no Dispositivo Vivo.",
    reward: "TW trap acende o Dispositivo Vivo",
  },
  "sf.ube": {
    title: "UBE big-endian de usuario",
    desire:
      "UBE seleciona big-endian para loads de usuario quando UBE e ULOAD qualificam no Dispositivo Vivo.",
    goal: "Lei: BE = UBE ∧ ULOAD no Dispositivo Vivo.",
    blurb: "Lei: UBE — loads de usuario big-endian no Dispositivo Vivo.",
    reward: "UBE acende o Dispositivo Vivo",
  },
  "sf.menvc": {
    title: "Apply FIOM de MENVCFG",
    desire:
      "MENVCFG aplica fence-of-I/O mode quando FIOM e APPLY estao setados no Dispositivo Vivo.",
    goal: "Lei: ENV = FIOM ∧ APPLY no Dispositivo Vivo.",
    blurb: "Lei: MENVCFG — envcfg de maquina aplica no Dispositivo Vivo.",
    reward: "MENVCFG acende o Dispositivo Vivo",
  },
  "sf.senvc": {
    title: "Apply CBZE de SENVCFG",
    desire:
      "SENVCFG aplica cache-block zero enable quando CBZE e APPLY estao setados no Dispositivo Vivo.",
    goal: "Lei: ENV = CBZE ∧ APPLY no Dispositivo Vivo.",
    blurb: "Lei: SENVCFG — envcfg de supervisor aplica no Dispositivo Vivo.",
    reward: "SENVCFG acende o Dispositivo Vivo",
  },
  "sf.scount": {
    title: "Allow U-mode de SCOUNTEREN",
    desire:
      "SCOUNTEREN permite leitura de counter em U-mode quando enable e U-mode qualificam no Dispositivo Vivo.",
    goal: "Lei: OK = EN ∧ UMODE no Dispositivo Vivo.",
    blurb: "Lei: SCOUNTEREN — leitura de counter em U-mode permitida no Dispositivo Vivo.",
    reward: "SCOUNTEREN acende o Dispositivo Vivo",
  },
  "sf.mcounth": {
    title: "Allow S-mode de MCOUNTEREN",
    desire:
      "MCOUNTEREN permite leitura de counter em S-mode quando enable e S-mode qualificam no Dispositivo Vivo.",
    goal: "Lei: OK = EN ∧ SMODE no Dispositivo Vivo.",
    blurb: "Lei: MCOUNTEREN — leitura de counter em S-mode permitida no Dispositivo Vivo.",
    reward: "MCOUNTEREN acende o Dispositivo Vivo",
  },
  "sf.minh": {
    title: "Freeze de MCOUNTINHIBIT",
    desire:
      "MCOUNTINHIBIT congela tick do counter quando inhibit e tick estao assertados no Dispositivo Vivo.",
    goal: "Lei: HOLD = INH ∧ TICK no Dispositivo Vivo.",
    blurb: "Lei: MCOUNTINHIBIT — inhibit congela o counter no Dispositivo Vivo.",
    reward: "MCOUNTINHIBIT acende o Dispositivo Vivo",
  },
  "sf.qosw": {
    title: "Grant de classe QoS com peso",
    desire:
      "Classe QoS com peso ganha fatia quando peso e request estao setados no Dispositivo Vivo.",
    goal: "Lei: GNT = WGT ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: QoS weight — classe com peso ganha sua fatia no Dispositivo Vivo.",
    reward: "QoS weight acende o Dispositivo Vivo",
  },
  "sf.pinv": {
    title: "Bloqueio de inversao de prioridade",
    desire:
      "Holder de baixa prioridade bloqueia pedido mais alto enquanto segura o recurso no Dispositivo Vivo.",
    goal: "Lei: BLOCK = LOW ∧ HOLD no Dispositivo Vivo.",
    blurb: "Lei: priority invert — holder low bloqueia high no Dispositivo Vivo.",
    reward: "Priority invert acende o Dispositivo Vivo",
  },
  "sf.dimo": {
    title: "Ordem dimensional X-depois-Y",
    desire: "Roteamento dimension-order so vira para Y depois que X termina no Dispositivo Vivo.",
    goal: "Lei: TURN = XDONE ∧ YNEED no Dispositivo Vivo.",
    blurb: "Lei: dim-order — termina X antes da virada Y no Dispositivo Vivo.",
    reward: "Dim-order acende o Dispositivo Vivo",
  },
  "sf.xyyx": {
    title: "Classes DOR dual XY-YX",
    desire:
      "Classes DOR dual permitem XY ou YX para manter a rede livre de deadlock no Dispositivo Vivo.",
    goal: "Lei: OK = XY ∨ YX no Dispositivo Vivo.",
    blurb: "Lei: XY-YX — classes DOR dual evitam deadlock no Dispositivo Vivo.",
    reward: "XY-YX acende o Dispositivo Vivo",
  },
  "sf.looka": {
    title: "Look-ahead do proximo hop",
    desire:
      "Look-ahead ja conhece o proximo hop enquanto o head ainda esta presente no Dispositivo Vivo.",
    goal: "Lei: LA = NEXT ∧ HEAD no Dispositivo Vivo.",
    blurb: "Lei: look-ahead — proximo hop ja conhecido no head no Dispositivo Vivo.",
    reward: "Look-ahead acende o Dispositivo Vivo",
  },
  "sf.specsa": {
    title: "SA especulativo com VA",
    desire:
      "Switch allocation especulativo corre adiante quando VA tambem avanca no Dispositivo Vivo.",
    goal: "Lei: SA = SPEC ∧ VA no Dispositivo Vivo.",
    blurb: "Lei: spec SA — SA especulativo corre com VA no Dispositivo Vivo.",
    reward: "Spec SA acende o Dispositivo Vivo",
  },
  "sf.tokb": {
    title: "Admit de pacote token-bucket",
    desire: "Token bucket so admite pacote quando ha token disponivel no Dispositivo Vivo.",
    goal: "Lei: SEND = TOKEN ∧ PKT no Dispositivo Vivo.",
    blurb: "Lei: token bucket — token admite o pacote no Dispositivo Vivo.",
    reward: "Token bucket acende o Dispositivo Vivo",
  },
  "sf.mcast": {
    title: "Fanout multicast na raiz",
    desire: "Raiz multicast espalha o pacote para os destinos da mask no Dispositivo Vivo.",
    goal: "Lei: FAN = ROOT ∧ MASK no Dispositivo Vivo.",
    blurb: "Lei: multicast — raiz espalha para o conjunto mask no Dispositivo Vivo.",
    reward: "Multicast acende o Dispositivo Vivo",
  },
  "sf.strp": {
    title: "Prefetch de stride da proxima linha",
    desire: "Hit com stride estavel dispara prefetch da proxima linha no Dispositivo Vivo.",
    goal: "Lei: PREF = STRIDE ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: stride pref — stride estavel prefetche a proxima no Dispositivo Vivo.",
    reward: "Stride pref acende o Dispositivo Vivo",
  },
  "sf.sbuf": {
    title: "Fill sequencial de stream buffer",
    desire: "Miss sequencial aloca fill de stream buffer no Dispositivo Vivo.",
    goal: "Lei: FILL = SEQ ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: stream buffer — miss sequencial preenche o stream no Dispositivo Vivo.",
    reward: "Stream buffer acende o Dispositivo Vivo",
  },
  "sf.plru": {
    title: "Escolha de victim PLRU por arvore",
    desire: "Bits da arvore PLRU escolhem a way victim em miss no Dispositivo Vivo.",
    goal: "Lei: VICT = TREE ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: PLRU — bits da arvore escolhem o victim no Dispositivo Vivo.",
    reward: "PLRU victim acende o Dispositivo Vivo",
  },
  "sf.srrip": {
    title: "Victim SRRIP de RRPV max",
    desire: "SRRIP seleciona victim quando RRPV chega ao maximo no Dispositivo Vivo.",
    goal: "Lei: VICT = RRPV ∧ MAX no Dispositivo Vivo.",
    blurb: "Lei: SRRIP — RRPV max e o victim no Dispositivo Vivo.",
    reward: "SRRIP victim acende o Dispositivo Vivo",
  },
  "sf.waya": {
    title: "Hit de tag do way predictor",
    desire: "Way predictor acerta quando a tag da way prevista casa no Dispositivo Vivo.",
    goal: "Lei: HIT = PRED ∧ TAG no Dispositivo Vivo.",
    blurb: "Lei: way predict — tag da way prevista acerta no Dispositivo Vivo.",
    reward: "Way predict acende o Dispositivo Vivo",
  },
  "sf.fb": {
    title: "Hold de linha no fill buffer",
    desire: "Miss segura a linha que chega no fill buffer no Dispositivo Vivo.",
    goal: "Lei: HOLD = MISS ∧ LINE no Dispositivo Vivo.",
    blurb: "Lei: fill buffer — miss segura a linha de fill no Dispositivo Vivo.",
    reward: "Fill buffer acende o Dispositivo Vivo",
  },
  "sf.mshrc": {
    title: "Coalesce MSHR da mesma linha",
    desire: "Segundo miss na mesma linha outstanding entra no MSHR existente no Dispositivo Vivo.",
    goal: "Lei: JOIN = MISS ∧ SAME no Dispositivo Vivo.",
    blurb: "Lei: MSHR coalesce — miss da mesma linha entra no MSHR no Dispositivo Vivo.",
    reward: "MSHR coalesce acende o Dispositivo Vivo",
  },
  "sf.dirf": {
    title: "Forward de dados do owner no directory",
    desire: "Pedido de directory e atendido pelo owner encaminhando dados no Dispositivo Vivo.",
    goal: "Lei: FWD = REQ ∧ OWNER no Dispositivo Vivo.",
    blurb: "Lei: directory forward — owner encaminha os dados no Dispositivo Vivo.",
    reward: "Directory forward acende o Dispositivo Vivo",
  },
  "sf.agea": {
    title: "Grant de arbitro por idade",
    desire:
      "Arbitro por idade concede quando o requester mais antigo esta pronto no Dispositivo Vivo.",
    goal: "Lei: GNT = OLD ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: age arbiter — mais antigo pronto vence o grant no Dispositivo Vivo.",
    reward: "Age arbiter acende o Dispositivo Vivo",
  },
  "sf.marb": {
    title: "Grant de celula de arbitro matrix",
    desire:
      "Celula de arbitro matrix concede quando prioridades de row e column permitem no Dispositivo Vivo.",
    goal: "Lei: GNT = ROW ∧ COL no Dispositivo Vivo.",
    blurb: "Lei: matrix arbiter — celula row e column concede no Dispositivo Vivo.",
    reward: "Matrix arbiter acende o Dispositivo Vivo",
  },
  "sf.arbl": {
    title: "Grant de arbitro LRU",
    desire:
      "Arbitro LRU concede a um requester pronto que e o menos recentemente usado no Dispositivo Vivo.",
    goal: "Lei: GNT = MRU ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: LRU arbiter — menos recente pronto vence no Dispositivo Vivo.",
    reward: "LRU arbiter acende o Dispositivo Vivo",
  },
  "sf.credb": {
    title: "Bolha de credito no send",
    desire: "Send sem credito disponivel insere bolha no Dispositivo Vivo.",
    goal: "Lei: BUB = SEND ∧ CRED no Dispositivo Vivo.",
    blurb: "Lei: credit bubble — send sem credito gera bolha no Dispositivo Vivo.",
    reward: "Credit bubble acende o Dispositivo Vivo",
  },
  "sf.vcg": {
    title: "Hold de grant de VC",
    desire: "Grant de VC e segurado enquanto o vencedor ainda possui o canal no Dispositivo Vivo.",
    goal: "Lei: GNT = WIN ∧ HOLD no Dispositivo Vivo.",
    blurb: "Lei: VC grant — vencedor segura o grant do canal no Dispositivo Vivo.",
    reward: "VC grant hold acende o Dispositivo Vivo",
  },
  "sf.stg": {
    title: "Grant de switch traversal",
    desire: "Switch traversal so avanca depois que VA e SA concederam no Dispositivo Vivo.",
    goal: "Lei: ST = VA ∧ SA no Dispositivo Vivo.",
    blurb: "Lei: ST grant — VA e SA liberam traversal no Dispositivo Vivo.",
    reward: "ST grant acende o Dispositivo Vivo",
  },
  "sf.rcg": {
    title: "Route compute no head",
    desire: "Route compute roda quando um head flit apresenta pedido de rota no Dispositivo Vivo.",
    goal: "Lei: RC = HEAD ∧ ROUTE no Dispositivo Vivo.",
    blurb: "Lei: RC grant — head flit calcula a rota no Dispositivo Vivo.",
    reward: "RC grant acende o Dispositivo Vivo",
  },
  "sf.cutt": {
    title: "Follow cut-through do body",
    desire:
      "Cut-through deixa o body seguir o head sem store-and-forward completo no Dispositivo Vivo.",
    goal: "Lei: CUT = HEAD ∧ BODY no Dispositivo Vivo.",
    blurb: "Lei: cut-through — body segue head sem store no Dispositivo Vivo.",
    reward: "Cut-through acende o Dispositivo Vivo",
  },
  "sf.mmie": {
    title: "Gate global MIE de MSTATUS",
    desire:
      "MSTATUS.MIE arma o enable global de interrupt so quando MIE e o caminho global estao setados no Dispositivo Vivo.",
    goal: "Lei: EN = MIE ∧ GIE no Dispositivo Vivo.",
    blurb: "Lei: MSTATUS.MIE — enable global de interrupt arma no Dispositivo Vivo.",
    reward: "MSTATUS.MIE acende o Dispositivo Vivo",
  },
  "sf.mieg": {
    title: "Disparo de IRQ pendente via MIE",
    desire: "Interrupt pendente so dispara quando MIE tambem habilita no Dispositivo Vivo.",
    goal: "Lei: FIRE = PEND ∧ MIE no Dispositivo Vivo.",
    blurb: "Lei: MIE gate — pendente e enable disparam o IRQ no Dispositivo Vivo.",
    reward: "MIE gate acende o Dispositivo Vivo",
  },
  "sf.mepcw": {
    title: "Save de PC de trap em MEPC",
    desire: "Trap salva o PC atual em MEPC quando TRAP e PC sao validos no Dispositivo Vivo.",
    goal: "Lei: SAVE = TRAP ∧ PC no Dispositivo Vivo.",
    blurb: "Lei: MEPC — trap salva o PC no Dispositivo Vivo.",
    reward: "MEPC write acende o Dispositivo Vivo",
  },
  "sf.mtvalc": {
    title: "Captura de endereco de fault em MTVAL",
    desire:
      "Fault captura o endereco ruim em MTVAL quando FAULT e ADDR estao assertados no Dispositivo Vivo.",
    goal: "Lei: CAP = FAULT ∧ ADDR no Dispositivo Vivo.",
    blurb: "Lei: MTVAL — fault captura o endereco ruim no Dispositivo Vivo.",
    reward: "MTVAL capture acende o Dispositivo Vivo",
  },
  "sf.wfiw": {
    title: "Espera WFI ate IRQ",
    desire: "WFI acorda do idle so quando um interrupt chega no Dispositivo Vivo.",
    goal: "Lei: WAKE = IDLE ∧ IRQ no Dispositivo Vivo.",
    blurb: "Lei: WFI — IRQ acorda a espera idle no Dispositivo Vivo.",
    reward: "WFI wait acende o Dispositivo Vivo",
  },
  "sf.srete": {
    title: "Retorno de privilegio SRET",
    desire:
      "SRET retorna ao modo anterior restaurando SIE quando SRET e o caminho SIE estao prontos no Dispositivo Vivo.",
    goal: "Lei: RET = SRET ∧ SIE no Dispositivo Vivo.",
    blurb: "Lei: SRET — retorno restaura SIE no Dispositivo Vivo.",
    reward: "SRET enable acende o Dispositivo Vivo",
  },
  "sf.sfencv": {
    title: "Invalidate de TLB SFENCE.VMA",
    desire:
      "SFENCE.VMA invalida entradas de TLB do ASID nomeado quando fence e ASID qualificam no Dispositivo Vivo.",
    goal: "Lei: INV = FENCE ∧ ASID no Dispositivo Vivo.",
    blurb: "Lei: SFENCE.VMA — fence invalida TLB por ASID no Dispositivo Vivo.",
    reward: "SFENCE.VMA acende o Dispositivo Vivo",
  },
  "sf.sv39v": {
    title: "Walk de page-table SV39",
    desire: "Walk SV39 devolve uma PTE quando o endereco virtual e valido no Dispositivo Vivo.",
    goal: "Lei: PTE = VA ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: SV39 — VA valido faz walk ate PTE no Dispositivo Vivo.",
    reward: "SV39 walk acende o Dispositivo Vivo",
  },
  "sf.free-l": {
    title: "Release de freelist no retire",
    desire:
      "Retirar uma instrucao libera o physical register anterior na freelist no Dispositivo Vivo.",
    goal: "Lei: FREE = RETIRE ∧ OLD no Dispositivo Vivo.",
    blurb: "Lei: freelist — retire libera o phys reg antigo no Dispositivo Vivo.",
    reward: "Freelist release acende o Dispositivo Vivo",
  },
  "sf.btb-m": {
    title: "Fallthrough not-taken de BTB miss",
    desire: "BTB miss em branch faz fallthrough como not-taken no Dispositivo Vivo.",
    goal: "Lei: NT = BR ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: BTB miss — branch faz fallthrough not-taken no Dispositivo Vivo.",
    reward: "BTB miss acende o Dispositivo Vivo",
  },
  "sf.ras-u": {
    title: "Push de RAS no call",
    desire: "Call com link address empurra o return link na RAS no Dispositivo Vivo.",
    goal: "Lei: PUSH = CALL ∧ LINK no Dispositivo Vivo.",
    blurb: "Lei: RAS push — call empurra o return link no Dispositivo Vivo.",
    reward: "RAS push acende o Dispositivo Vivo",
  },
  "sf.ras-d": {
    title: "Pop de RAS no return",
    desire: "Return com hit de RAS faz pop do target de retorno previsto no Dispositivo Vivo.",
    goal: "Lei: POP = RET ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: RAS pop — return faz pop do target previsto no Dispositivo Vivo.",
    reward: "RAS pop acende o Dispositivo Vivo",
  },
  "sf.ret-s": {
    title: "Target do topo da return-stack",
    desire: "Return usa a entrada do topo da stack como target previsto no Dispositivo Vivo.",
    goal: "Lei: TGT = RET ∧ TOP no Dispositivo Vivo.",
    blurb: "Lei: return stack — topo da stack e o return target no Dispositivo Vivo.",
    reward: "Return stack acende o Dispositivo Vivo",
  },
  "sf.ibr": {
    title: "Target BTB de branch indireto",
    desire: "Branch indireto toma o target de um hit de BTB no Dispositivo Vivo.",
    goal: "Lei: TGT = IND ∧ BTB no Dispositivo Vivo.",
    blurb: "Lei: indirect branch — BTB fornece o target no Dispositivo Vivo.",
    reward: "Indirect branch acende o Dispositivo Vivo",
  },
  "sf.loop-t": {
    title: "Termino de contador de loop",
    desire: "Predictor de loop sai quando o contador de trip chega a zero no Dispositivo Vivo.",
    goal: "Lei: EXIT = CNT ∧ ZERO no Dispositivo Vivo.",
    blurb: "Lei: loop terminate — contador em zero sai do loop no Dispositivo Vivo.",
    reward: "Loop terminate acende o Dispositivo Vivo",
  },
  "sf.itt": {
    title: "Hit de historico tagged ITTAGE",
    desire:
      "ITTAGE acerta quando o historico geometrico tagged casa com o branch no Dispositivo Vivo.",
    goal: "Lei: HIT = HIST ∧ TAG no Dispositivo Vivo.",
    blurb: "Lei: ITTAGE — match de historico tagged e hit no Dispositivo Vivo.",
    reward: "ITTAGE hit acende o Dispositivo Vivo",
  },
  "sf.tori": {
    title: "Hop wraparound de torus",
    desire:
      "Borda de torus faz wrap para o outro lado quando EDGE e WRAP sao verdade no Dispositivo Vivo.",
    goal: "Lei: HOP = EDGE ∧ WRAP no Dispositivo Vivo.",
    blurb: "Lei: torus wrap — borda faz wrap para o outro lado no Dispositivo Vivo.",
    reward: "Torus wrap acende o Dispositivo Vivo",
  },
  "sf.dline": {
    title: "VC de escape dateline",
    desire: "Cruzar dateline de anel so e seguro com VC de escape no Dispositivo Vivo.",
    goal: "Lei: OK = CROSS ∧ VC1 no Dispositivo Vivo.",
    blurb: "Lei: dateline — VC de escape torna cruzamento de anel seguro no Dispositivo Vivo.",
    reward: "Dateline acende o Dispositivo Vivo",
  },
  "sf.obliv": {
    title: "Caminho fixo oblivious",
    desire:
      "Roteamento oblivious forma caminho fixo de source a destination ignorando carga no Dispositivo Vivo.",
    goal: "Lei: PATH = SRC ∧ DST no Dispositivo Vivo.",
    blurb: "Lei: oblivious — caminho fixo ignora carga no Dispositivo Vivo.",
    reward: "Oblivious route acende o Dispositivo Vivo",
  },
  "sf.bpres": {
    title: "Stall de backpressure",
    desire: "Buffer downstream cheio trava novo request via backpressure no Dispositivo Vivo.",
    goal: "Lei: STALL = FULL ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: backpressure — downstream cheio trava o request no Dispositivo Vivo.",
    reward: "Backpressure acende o Dispositivo Vivo",
  },
  "sf.arbr": {
    title: "Grant de arbitro round-robin",
    desire: "Arbitro round-robin concede quando qualquer requester esta ativo no Dispositivo Vivo.",
    goal: "Lei: GNT = R0 ∨ R1 no Dispositivo Vivo.",
    blurb: "Lei: RR arbiter — qualquer requester pode ganhar grant no Dispositivo Vivo.",
    reward: "RR arbiter acende o Dispositivo Vivo",
  },
  "sf.arbf": {
    title: "Arbitro de prioridade fixa",
    desire:
      "Arbitro de prioridade fixa concede quando high ou low pedem, com high preferido no Dispositivo Vivo.",
    goal: "Lei: GNT = HI ∨ LO no Dispositivo Vivo.",
    blurb: "Lei: fixed arbiter — high ou low podem grant; high preferido no Dispositivo Vivo.",
    reward: "Fixed arbiter acende o Dispositivo Vivo",
  },
  "sf.vchan": {
    title: "Grant de alocacao de VC",
    desire:
      "Alocacao de virtual channel sucede quando VC livre encontra request no Dispositivo Vivo.",
    goal: "Lei: ALLOC = FREE ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: VC allocate — VC livre concede o request no Dispositivo Vivo.",
    reward: "VC allocate acende o Dispositivo Vivo",
  },
  "sf.sa-g": {
    title: "Grant de switch allocation",
    desire:
      "Switch allocation vence quando VA esta pronta e a porta de saida esta livre no Dispositivo Vivo.",
    goal: "Lei: SA = VA ∧ PORT no Dispositivo Vivo.",
    blurb: "Lei: switch alloc — VA mais porta livre vence SA no Dispositivo Vivo.",
    reward: "Switch alloc acende o Dispositivo Vivo",
  },
  "sf.ks": {
    title: "Carry prefix Kogge-Stone",
    desire: "No Kogge-Stone, generate e propagate combinam no proximo carry no Dispositivo Vivo.",
    goal: "Lei: C = G ∨ (P ∧ Cin) no Dispositivo Vivo.",
    blurb: "Lei: Kogge-Stone — prefix combine forma o proximo carry no Dispositivo Vivo.",
    reward: "Kogge-Stone acende o Dispositivo Vivo",
  },
  "sf.bk": {
    title: "Prefixo esparso Brent-Kung",
    desire:
      "No Brent-Kung esparso, carry ainda nasce de generate ou propagate armado no Dispositivo Vivo.",
    goal: "Lei: C = G ∨ (P ∧ Cin) no Dispositivo Vivo.",
    blurb: "Lei: Brent-Kung — prefixo esparso ainda forma carry no Dispositivo Vivo.",
    reward: "Brent-Kung acende o Dispositivo Vivo",
  },
  "sf.csa32": {
    title: "Compressor carry-save 3:2",
    desire:
      "Compressor carry-save 3:2 reduz tres bits a soma e carry sem cadeia full-add no Dispositivo Vivo.",
    goal: "Lei: S = A ⊕ B ⊕ Cin; Cout = majority(A,B,Cin) no Dispositivo Vivo.",
    blurb: "Lei: CSA 3:2 — tres bits viram soma e carry no Dispositivo Vivo.",
    reward: "CSA 3:2 acende o Dispositivo Vivo",
  },
  "sf.be": {
    title: "Encode Booth radix-2",
    desire:
      "Bits sobrepostos de Booth codificam digito nao-zero quando bits adjacentes diferem no Dispositivo Vivo.",
    goal: "Lei: SEL = Y0 ⊕ Y1 no Dispositivo Vivo.",
    blurb: "Lei: Booth encode — bits diferentes selecionam digito nao-zero no Dispositivo Vivo.",
    reward: "Booth encode acende o Dispositivo Vivo",
  },
  "sf.popc": {
    title: "Contribuicao de ones no popcount",
    desire:
      "Arvores de popcount acumulam sempre que qualquer bit contribui um one no Dispositivo Vivo.",
    goal: "Lei: N = A ∨ B no Dispositivo Vivo.",
    blurb: "Lei: popcount — ones contribuem na arvore de contagem no Dispositivo Vivo.",
    reward: "Popcount acende o Dispositivo Vivo",
  },
  "sf.lzc": {
    title: "Braco de contagem leading-zero",
    desire:
      "Contagem de leading-zero continua so enquanto MSB esta limpo e bits baixos restam no Dispositivo Vivo.",
    goal: "Lei: Z = ¬MSB ∧ REST no Dispositivo Vivo.",
    blurb: "Lei: leading zero — contagem arma enquanto MSB esta em 0 no Dispositivo Vivo.",
    reward: "Leading zero acende o Dispositivo Vivo",
  },
  "sf.satadd": {
    title: "Clamp de soma saturante",
    desire:
      "Soma saturante gruda o resultado sempre que soma ou overflow pede o trilho no Dispositivo Vivo.",
    goal: "Lei: SAT = SUM ∨ OV no Dispositivo Vivo.",
    blurb: "Lei: saturate add — overflow gruda no trilho no Dispositivo Vivo.",
    reward: "Saturate add acende o Dispositivo Vivo",
  },
  "sf.ohmux": {
    title: "Select de mux one-hot",
    desire: "Mux one-hot passa o dado so na lane de select quente no Dispositivo Vivo.",
    goal: "Lei: Y = OH ∧ D no Dispositivo Vivo.",
    blurb: "Lei: one-hot mux — select quente porta o dado no Dispositivo Vivo.",
    reward: "One-hot mux acende o Dispositivo Vivo",
  },
  "sf.snp-f": {
    title: "Pass de snoop filter",
    desire: "Snoop filter passa trafego quando SNOOP casa com entrada FILTER no Dispositivo Vivo.",
    goal: "Lei: PASS = SNOOP ∧ FILTER no Dispositivo Vivo.",
    blurb: "Lei: snoop filter — filter com match passa o snoop no Dispositivo Vivo.",
    reward: "Snoop filter acende o Dispositivo Vivo",
  },
  "sf.incl-l2": {
    title: "L2 inclusive segurando L1",
    desire: "L2 inclusive deve segurar uma linha sempre que L1 a segura no Dispositivo Vivo.",
    goal: "Lei: HOLD = L1 ∧ L2 no Dispositivo Vivo.",
    blurb: "Lei: inclusive L2 — L2 segura toda linha de L1 no Dispositivo Vivo.",
    reward: "Inclusive L2 acende o Dispositivo Vivo",
  },
  "sf.excl-l2": {
    title: "Move de linha L2 exclusive",
    desire:
      "Hierarquia exclusive move uma linha entre L1 e L2 em vez de duplicar no Dispositivo Vivo.",
    goal: "Lei: MOVE = L1 ∧ L2 no Dispositivo Vivo.",
    blurb: "Lei: exclusive L2 — linha move entre niveis no Dispositivo Vivo.",
    reward: "Exclusive L2 acende o Dispositivo Vivo",
  },
  "sf.wna": {
    title: "Bypass write-no-allocate",
    desire: "Write-no-allocate bypassa fill de cache em store miss no Dispositivo Vivo.",
    goal: "Lei: BYPASS = MISS ∧ STORE no Dispositivo Vivo.",
    blurb: "Lei: write-no-allocate — store miss bypassa o fill no Dispositivo Vivo.",
    reward: "Write-no-allocate acende o Dispositivo Vivo",
  },
  "sf.vic-c": {
    title: "Hold de victim cache",
    desire:
      "Victim cache segura por pouco tempo uma eviction dirty antes do writeback no Dispositivo Vivo.",
    goal: "Lei: HOLD = EVICT ∧ DIRTY no Dispositivo Vivo.",
    blurb: "Lei: victim cache — eviction dirty e segura por pouco tempo no Dispositivo Vivo.",
    reward: "Victim cache acende o Dispositivo Vivo",
  },
  "sf.page-w": {
    title: "Walk de page-table ate PTE",
    desire: "Page-table walk devolve uma PTE quando um TLB miss inicia o walk no Dispositivo Vivo.",
    goal: "Lei: PTE = MISS ∧ WALK no Dispositivo Vivo.",
    blurb: "Lei: page walk — walk de miss devolve uma PTE no Dispositivo Vivo.",
    reward: "Page walk acende o Dispositivo Vivo",
  },
  "sf.tlb-w": {
    title: "Fill de TLB apos walk",
    desire: "Fill de walk completo transforma TLB miss em hit futuro no Dispositivo Vivo.",
    goal: "Lei: HIT = MISS ∧ FILL no Dispositivo Vivo.",
    blurb: "Lei: TLB walk fill — miss mais fill vira hit no Dispositivo Vivo.",
    reward: "TLB walk fill acende o Dispositivo Vivo",
  },
  "sf.sf-m": {
    title: "Miss de snoop filter no directory",
    desire: "Snoop e descartado quando o directory indica miss de filter no Dispositivo Vivo.",
    goal: "Lei: DROP = DIR ∧ SNOOP no Dispositivo Vivo.",
    blurb: "Lei: filter miss — miss de directory descarta o snoop no Dispositivo Vivo.",
    reward: "Snoop filter miss acende o Dispositivo Vivo",
  },
  "sf.sstatus": {
    title: "SSTATUS legivel",
    desire:
      "SSTATUS expoe estado de enable S-mode quando SIE esta presente e READ no Dispositivo Vivo.",
    goal: "Lei: VIEW = SIE ∧ READ no Dispositivo Vivo.",
    blurb: "Lei: SSTATUS — status S-mode e legivel no Dispositivo Vivo.",
    reward: "SSTATUS acende o Dispositivo Vivo",
  },
  "sf.sie-g": {
    title: "SIE habilitando IRQ pending",
    desire: "Interrupt S-mode pending e tomado so quando SIE esta set no Dispositivo Vivo.",
    goal: "Lei: TAKE = SIE ∧ PEND no Dispositivo Vivo.",
    blurb: "Lei: SIE — enable mais pending toma o IRQ no Dispositivo Vivo.",
    reward: "SIE gate acende o Dispositivo Vivo",
  },
  "sf.sip-p": {
    title: "Latch de SIP pending",
    desire:
      "SIP latcha interrupt pending quando IRQ chega e o bit esta enabled no Dispositivo Vivo.",
    goal: "Lei: PEND = IRQ ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: SIP — IRQ habilitado latcha pending no Dispositivo Vivo.",
    reward: "SIP pending acende o Dispositivo Vivo",
  },
  "sf.sedeleg": {
    title: "Delegacao de exception para S",
    desire: "Exception e delegada para S-mode quando EXC casa com bit DELEG no Dispositivo Vivo.",
    goal: "Lei: TO_S = EXC ∧ DELEG no Dispositivo Vivo.",
    blurb: "Lei: SEDELEG — exceptions delegadas vao para S no Dispositivo Vivo.",
    reward: "SEDELEG acende o Dispositivo Vivo",
  },
  "sf.sideleg": {
    title: "Delegacao de interrupt para S",
    desire: "Interrupt e delegado para S-mode quando IRQ casa com bit DELEG no Dispositivo Vivo.",
    goal: "Lei: TO_S = IRQ ∧ DELEG no Dispositivo Vivo.",
    blurb: "Lei: SIDELEG — interrupts delegados vao para S no Dispositivo Vivo.",
    reward: "SIDELEG acende o Dispositivo Vivo",
  },
  "sf.sepc-w": {
    title: "SEPC salvando PC do trap",
    desire: "SEPC captura o PC de retorno quando um trap e tomado no Dispositivo Vivo.",
    goal: "Lei: SAVE = TRAP ∧ PC no Dispositivo Vivo.",
    blurb: "Lei: SEPC — trap salva o PC de retorno no Dispositivo Vivo.",
    reward: "SEPC write acende o Dispositivo Vivo",
  },
  "sf.stval-c": {
    title: "STVAL com endereco de fault",
    desire: "STVAL captura o endereco com fault quando FAULT fornece ADDR no Dispositivo Vivo.",
    goal: "Lei: BAD = FAULT ∧ ADDR no Dispositivo Vivo.",
    blurb: "Lei: STVAL — endereco de fault e capturado no Dispositivo Vivo.",
    reward: "STVAL capture acende o Dispositivo Vivo",
  },
  "sf.pmpcfg": {
    title: "Arm de regiao PMPCFG",
    desire: "Regiao PMP e armada quando CFG e escrito e politica LOCK aplica no Dispositivo Vivo.",
    goal: "Lei: ARM = CFG ∧ LOCK no Dispositivo Vivo.",
    blurb: "Lei: PMPCFG — config mais lock arma a regiao no Dispositivo Vivo.",
    reward: "PMPCFG acende o Dispositivo Vivo",
  },
  "sf.nmh": {
    title: "Margem de ruido alta NMH",
    desire:
      "Margem alta de ruido existe quando VOH excede VIH o bastante para um 1 solido no Dispositivo Vivo.",
    goal: "Lei: NMH = VOH ∧ VIH no Dispositivo Vivo.",
    blurb: "Lei: NMH — VOH e VIH definem margem alta de ruido no Dispositivo Vivo.",
    reward: "NMH acende o Dispositivo Vivo",
  },
  "sf.nml": {
    title: "Margem de ruido baixa NML",
    desire:
      "Margem baixa de ruido existe quando VIL excede VOL o bastante para um 0 solido no Dispositivo Vivo.",
    goal: "Lei: NML = VIL ∧ VOL no Dispositivo Vivo.",
    blurb: "Lei: NML — VIL e VOL definem margem baixa de ruido no Dispositivo Vivo.",
    reward: "NML acende o Dispositivo Vivo",
  },
  "sf.restore": {
    title: "Restore de nivel para rail",
    desire:
      "Gate restaurador puxa nivel degradado de volta ao rail quando DEG encontra GATE no Dispositivo Vivo.",
    goal: "Lei: RAIL = DEG ∧ GATE no Dispositivo Vivo.",
    blurb: "Lei: restore — gate restaura nivel degradado para o rail no Dispositivo Vivo.",
    reward: "Restore acende o Dispositivo Vivo",
  },
  "sf.regen": {
    title: "Ganho regenerando niveis",
    desire:
      "Regeneracao afia niveis quando entrada esta na regiao de transicao e GAIN esta high no Dispositivo Vivo.",
    goal: "Lei: SHARP = IN ∧ GAIN no Dispositivo Vivo.",
    blurb: "Lei: regenerate — alto ganho afia niveis no Dispositivo Vivo.",
    reward: "Regenerate acende o Dispositivo Vivo",
  },
  "sf.vth-sw": {
    title: "Cruzamento de switching threshold",
    desire:
      "Switching threshold e cruzado quando VIN atinge a regiao do ponto medio no Dispositivo Vivo.",
    goal: "Lei: SWITCH = VIN ∧ MID no Dispositivo Vivo.",
    blurb: "Lei: switching threshold — Vin cruza o ponto medio no Dispositivo Vivo.",
    reward: "Switching threshold acende o Dispositivo Vivo",
  },
  "sf.vtc": {
    title: "Curva de transferencia VTC",
    desire: "VTC do inversor mapeia Vin para Vout quando inversao esta ativa no Dispositivo Vivo.",
    goal: "Lei: VOUT = VIN ∧ INV no Dispositivo Vivo.",
    blurb: "Lei: VTC — inversor mapeia Vin para Vout no Dispositivo Vivo.",
    reward: "VTC acende o Dispositivo Vivo",
  },
  "sf.unity": {
    title: "Bounds de unity-gain para ruido",
    desire:
      "Pontos de unity-gain limitam margens validas de ruido quando a slope chega a -1 no Dispositivo Vivo.",
    goal: "Lei: UG = SLOPE ∧ NEG1 no Dispositivo Vivo.",
    blurb: "Lei: unity gain — slope -1 limita margens de ruido no Dispositivo Vivo.",
    reward: "Unity gain acende o Dispositivo Vivo",
  },
  "sf.low-sw": {
    title: "Low-swing sensoriado valido",
    desire:
      "Sinal low-swing e valido quando o SWING reduzido ainda e sensoriado corretamente no Dispositivo Vivo.",
    goal: "Lei: OK = SWING ∧ SENSE no Dispositivo Vivo.",
    blurb: "Lei: low swing — swing reduzido sensoriado permanece valido no Dispositivo Vivo.",
    reward: "Low swing acende o Dispositivo Vivo",
  },
  "sf.iq-f": {
    title: "Stall de IQ cheia",
    desire: "Dispatch estola ao alocar em issue queue cheia no Dispositivo Vivo.",
    goal: "Lei: STALL = ALLOC ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: IQ full — allocate contra IQ cheia estola no Dispositivo Vivo.",
    reward: "IQ full acende o Dispositivo Vivo",
  },
  "sf.stq-f": {
    title: "Stall de STQ cheia",
    desire: "Store estola quando a store queue esta cheia no Dispositivo Vivo.",
    goal: "Lei: STALL = STORE ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: STQ full — store contra STQ cheia estola no Dispositivo Vivo.",
    reward: "STQ full acende o Dispositivo Vivo",
  },
  "sf.poison": {
    title: "Squash de valor poisoned",
    desire:
      "Usar valor poisoned faz squash do uop consumidor quando BAD encontra USE no Dispositivo Vivo.",
    goal: "Lei: SQUASH = BAD ∧ USE no Dispositivo Vivo.",
    blurb: "Lei: poison — usar valor ruim faz squash no Dispositivo Vivo.",
    reward: "Poison acende o Dispositivo Vivo",
  },
  "sf.disp-w": {
    title: "Limite de largura de dispatch",
    desire:
      "Dispatch dispara so quando ops estao READY e SLOTS livres restam dentro da largura no Dispositivo Vivo.",
    goal: "Lei: DISP = READY ∧ SLOTS no Dispositivo Vivo.",
    blurb: "Lei: dispatch width — ops ready precisam de slots livres no Dispositivo Vivo.",
    reward: "Dispatch width acende o Dispositivo Vivo",
  },
  "sf.iss-w": {
    title: "Limite de largura de issue",
    desire: "Issue seleciona ops ready so ate PORTS de execucao disponiveis no Dispositivo Vivo.",
    goal: "Lei: ISSUE = READY ∧ PORTS no Dispositivo Vivo.",
    blurb: "Lei: issue width — ops ready precisam de ports livres no Dispositivo Vivo.",
    reward: "Issue width acende o Dispositivo Vivo",
  },
  "sf.bypass": {
    title: "Forward de bypass de resultado",
    desire:
      "Resultado do produtor faz bypass para consumidor quando PROD e CONS alinham no Dispositivo Vivo.",
    goal: "Lei: FWD = PROD ∧ CONS no Dispositivo Vivo.",
    blurb: "Lei: bypass — produtor encontra consumidor na rede de forward no Dispositivo Vivo.",
    reward: "Bypass acende o Dispositivo Vivo",
  },
  "sf.stset": {
    title: "Wait de dependencia store-set",
    desire:
      "Load espera quando o predictor store-set marca dependencia e o LOAD esta ready no Dispositivo Vivo.",
    goal: "Lei: WAIT = PRED ∧ LOAD no Dispositivo Vivo.",
    blurb: "Lei: store set — dependencia prevista faz o load esperar no Dispositivo Vivo.",
    reward: "Store set acende o Dispositivo Vivo",
  },
  "sf.ras-ov": {
    title: "Drop de overflow da RAS",
    desire:
      "Push na return-address stack e descartado quando PUSH encontra FULL no Dispositivo Vivo.",
    goal: "Lei: DROP = PUSH ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: RAS overflow — push contra stack cheia descarta no Dispositivo Vivo.",
    reward: "RAS overflow acende o Dispositivo Vivo",
  },
  "sf.mesh": {
    title: "Hop vizinho em mesh",
    desire:
      "Hop de mesh avanca quando condicoes de vizinho X e Y permitem passo de grade no Dispositivo Vivo.",
    goal: "Lei: HOP = X ∧ Y no Dispositivo Vivo.",
    blurb: "Lei: mesh — hop vizinho em X e Y no Dispositivo Vivo.",
    reward: "Mesh hop acende o Dispositivo Vivo",
  },
  "sf.adapt": {
    title: "Reroute adaptativo por congestion",
    desire:
      "Roteamento adaptativo reroteia quando congestion e vista e alternate esta livre no Dispositivo Vivo.",
    goal: "Lei: REROUTE = CONG ∧ ALT no Dispositivo Vivo.",
    blurb: "Lei: adaptive — congestion mais alternate reroteia no Dispositivo Vivo.",
    reward: "Adaptive route acende o Dispositivo Vivo",
  },
  "sf.esc-vc": {
    title: "Escape VC quebrando deadlock",
    desire:
      "Virtual channel de escape libera progresso quando deadlock e detectado e ESC esta disponivel no Dispositivo Vivo.",
    goal: "Lei: FREE = DEAD ∧ ESC no Dispositivo Vivo.",
    blurb: "Lei: escape VC — deadlock mais escape libera progresso no Dispositivo Vivo.",
    reward: "Escape VC acende o Dispositivo Vivo",
  },
  "sf.turn-m": {
    title: "Allow do turn model",
    desire:
      "Rota de turn-model segue quando o TURN pedido esta no conjunto ALLOW no Dispositivo Vivo.",
    goal: "Lei: OK = TURN ∧ ALLOW no Dispositivo Vivo.",
    blurb: "Lei: turn model — so turns permitidos seguem no Dispositivo Vivo.",
    reward: "Turn model acende o Dispositivo Vivo",
  },
  "sf.hotsp": {
    title: "Hotspot de carga no centro",
    desire:
      "Hotspot se forma quando LOAD pesado se concentra no CENTER da rede no Dispositivo Vivo.",
    goal: "Lei: HOT = LOAD ∧ CENTER no Dispositivo Vivo.",
    blurb: "Lei: hotspot — carga no centro concentra trafego no Dispositivo Vivo.",
    reward: "Hotspot acende o Dispositivo Vivo",
  },
  "sf.valiant": {
    title: "Valiant com intermediario aleatorio",
    desire:
      "Roteamento Valiant usa intermediario aleatorio e depois o destino quando fases RAND e DEST rodam no Dispositivo Vivo.",
    goal: "Lei: TWO = RAND ∧ DEST no Dispositivo Vivo.",
    blurb: "Lei: Valiant — intermediario aleatorio depois dest no Dispositivo Vivo.",
    reward: "Valiant acende o Dispositivo Vivo",
  },
  "sf.wfirst": {
    title: "Ordem west-first de turns",
    desire:
      "Roteamento west-first faz hops west necessarios antes de outros turns no Dispositivo Vivo.",
    goal: "Lei: FIRST = WEST ∧ NEED no Dispositivo Vivo.",
    blurb: "Lei: west-first — hops west necessarios vao primeiro no Dispositivo Vivo.",
    reward: "West-first acende o Dispositivo Vivo",
  },
  "sf.nlast": {
    title: "Ordem north-last de turns",
    desire:
      "Roteamento north-last faz north so depois que outras direcoes necessarias estao done no Dispositivo Vivo.",
    goal: "Lei: LAST = NORTH ∧ DONE no Dispositivo Vivo.",
    blurb: "Lei: north-last — north so depois dos outros no Dispositivo Vivo.",
    reward: "North-last acende o Dispositivo Vivo",
  },
  "sf.cskew": {
    title: "Skew de clock launch-capture",
    desire: "Clock skew e a diferenca entre bordas de launch e capture no Dispositivo Vivo.",
    goal: "Lei: SKEW = LAUNCH ∧ CAPTURE no Dispositivo Vivo.",
    blurb: "Lei: clock skew — diferenca de borda launch versus capture no Dispositivo Vivo.",
    reward: "Clock skew acende o Dispositivo Vivo",
  },
  "sf.uskew": {
    title: "Useful skew ajudando setup",
    desire:
      "Useful skew ajuda setup quando capture e intencionalmente tarde em relacao a um caminho apertado no Dispositivo Vivo.",
    goal: "Lei: HELP = LATE ∧ SETUP no Dispositivo Vivo.",
    blurb: "Lei: useful skew — capture tarde pode ajudar setup no Dispositivo Vivo.",
    reward: "Useful skew acende o Dispositivo Vivo",
  },
  "sf.borrow": {
    title: "Time borrow de latch",
    desire:
      "Latch transparente empresta tempo quando TRANSP esta aberto e SLACK a jusante resta no Dispositivo Vivo.",
    goal: "Lei: LOAN = TRANSP ∧ SLACK no Dispositivo Vivo.",
    blurb: "Lei: time borrow — latch aberto empresta slack no Dispositivo Vivo.",
    reward: "Time borrow acende o Dispositivo Vivo",
  },
  "sf.platch": {
    title: "Sample de pulse latch",
    desire: "Pulse latch amostra D enquanto a janela PULSE esta high no Dispositivo Vivo.",
    goal: "Lei: Q = PULSE ∧ D no Dispositivo Vivo.",
    blurb: "Lei: pulse latch — janela de pulso amostra D no Dispositivo Vivo.",
    reward: "Pulse latch acende o Dispositivo Vivo",
  },
  "sf.scen": {
    title: "Shift de scan enable",
    desire: "Scan shift e armado quando SE esta high e CLK borda a chain no Dispositivo Vivo.",
    goal: "Lei: SHIFT = SE ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: scan enable — SE mais clock arma o shift no Dispositivo Vivo.",
    reward: "Scan enable acende o Dispositivo Vivo",
  },
  "sf.tck": {
    title: "TCK JTAG avancando TAP",
    desire: "TAP JTAG avanca quando TCK pulsa e TMS dirige o estado no Dispositivo Vivo.",
    goal: "Lei: TAP = TCK ∧ TMS no Dispositivo Vivo.",
    blurb: "Lei: JTAG TCK — clock mais TMS avanca o TAP no Dispositivo Vivo.",
    reward: "JTAG TCK acende o Dispositivo Vivo",
  },
  "sf.tdi": {
    title: "TDI JTAG entrando na chain",
    desire: "Dados TDI entram na scan chain quando SHIFT esta ativo no Dispositivo Vivo.",
    goal: "Lei: CHAIN = TDI ∧ SHIFT no Dispositivo Vivo.",
    blurb: "Lei: JTAG TDI — dados entram na chain em shift no Dispositivo Vivo.",
    reward: "JTAG TDI acende o Dispositivo Vivo",
  },
  "sf.mpw": {
    title: "Largura minima de pulso",
    desire:
      "Largura minima de pulso e cumprida quando fases HIGH e LOW sao longas o bastante no Dispositivo Vivo.",
    goal: "Lei: OK = HIGH ∧ LOW no Dispositivo Vivo.",
    blurb: "Lei: pulso minimo — ambas fases precisam cumprir largura no Dispositivo Vivo.",
    reward: "Min pulse acende o Dispositivo Vivo",
  },
  "sf.leff": {
    title: "Esforco logico G",
    desire:
      "Esforco logico G captura complexidade de topologia quando caps de entrada e saida do gate sao consideradas no Dispositivo Vivo.",
    goal: "Lei: G = CIN ∧ COUT no Dispositivo Vivo.",
    blurb: "Lei: esforco logico — topologia molda G no Dispositivo Vivo.",
    reward: "Esforco logico acende o Dispositivo Vivo",
  },
  "sf.geff": {
    title: "Esforco eletrico H",
    desire:
      "Esforco eletrico H e a carga externa de fanout relativa ao size do gate no Dispositivo Vivo.",
    goal: "Lei: H = FANOUT ∧ SIZE no Dispositivo Vivo.",
    blurb: "Lei: esforco eletrico — fanout sobre size e H no Dispositivo Vivo.",
    reward: "Esforco eletrico acende o Dispositivo Vivo",
  },
  "sf.beff": {
    title: "Esforco de branching B",
    desire:
      "Esforco de branching B conta capacitancia off-path que rouba drive no Dispositivo Vivo.",
    goal: "Lei: B = BRANCH ∧ OFF no Dispositivo Vivo.",
    blurb: "Lei: esforco de branching — branch off-path multiplica B no Dispositivo Vivo.",
    reward: "Esforco de branching acende o Dispositivo Vivo",
  },
  "sf.peff": {
    title: "Esforco de caminho F",
    desire:
      "Esforco de caminho F multiplica esforcos logico e eletrico ao longo do caminho critico no Dispositivo Vivo.",
    goal: "Lei: F = G ∧ H no Dispositivo Vivo.",
    blurb: "Lei: esforco de caminho — G vezes H e F no Dispositivo Vivo.",
    reward: "Esforco de caminho acende o Dispositivo Vivo",
  },
  "sf.seff": {
    title: "Share de esforco de stage",
    desire:
      "Cada stage compartilha esforco de caminho quando F e dividido em N stages no Dispositivo Vivo.",
    goal: "Lei: FHAT = F ∧ N no Dispositivo Vivo.",
    blurb: "Lei: esforco de stage — esforco de caminho dividido por N stages no Dispositivo Vivo.",
    reward: "Esforco de stage acende o Dispositivo Vivo",
  },
  "sf.tau": {
    title: "Unidade tau de processo",
    desire:
      "Tau e a unidade basica de tempo RC do processo usada para normalizar atraso de gate no Dispositivo Vivo.",
    goal: "Lei: TAU = RC ∧ UNIT no Dispositivo Vivo.",
    blurb: "Lei: tau — tempo unitario RC do processo no Dispositivo Vivo.",
    reward: "Tau acende o Dispositivo Vivo",
  },
  "sf.dibl": {
    title: "DIBL baixando barreira",
    desire:
      "DIBL baixa a barreira de source em devices curtos quando VDS esta high no Dispositivo Vivo.",
    goal: "Lei: LEAK = SHORT ∧ VDS no Dispositivo Vivo.",
    blurb: "Lei: DIBL — canal curto mais VDS aumenta leak no Dispositivo Vivo.",
    reward: "DIBL acende o Dispositivo Vivo",
  },
  "sf.np-d": {
    title: "Domino NP dual-rail",
    desire: "NP domino avalia dual-rail quando EVAL segue PRECHARGE no Dispositivo Vivo.",
    goal: "Lei: DUAL = EVAL ∧ PRE no Dispositivo Vivo.",
    blurb: "Lei: NP domino — evaluate apos precharge e dual-rail no Dispositivo Vivo.",
    reward: "NP domino acende o Dispositivo Vivo",
  },
  "sf.misa-a": {
    title: "Advertise de extensao MISA",
    desire:
      "MISA anuncia extensao quando EXT esta implementada e EN permite discovery no Dispositivo Vivo.",
    goal: "Lei: AVAIL = EXT ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: MISA — extensoes enabled sao anunciadas no Dispositivo Vivo.",
    reward: "MISA acende o Dispositivo Vivo",
  },
  "sf.mhart": {
    title: "MHARTID legivel",
    desire:
      "MHARTID devolve identidade do hart quando HART esta selecionado e READ e feito no Dispositivo Vivo.",
    goal: "Lei: ID = HART ∧ READ no Dispositivo Vivo.",
    blurb: "Lei: MHARTID — id do hart e legivel no Dispositivo Vivo.",
    reward: "MHARTID acende o Dispositivo Vivo",
  },
  "sf.satp-p": {
    title: "PPN raiz do SATP",
    desire:
      "SATP instala PPN da page-table raiz quando MODE esta on e PPN e escrito no Dispositivo Vivo.",
    goal: "Lei: ROOT = MODE ∧ PPN no Dispositivo Vivo.",
    blurb: "Lei: SATP PPN — mode mais PPN define a raiz no Dispositivo Vivo.",
    reward: "SATP PPN acende o Dispositivo Vivo",
  },
  "sf.stimec": {
    title: "Fire do timer STIMECMP",
    desire: "Timer interrupt supervisor dispara quando TIME atinge CMP no Dispositivo Vivo.",
    goal: "Lei: IRQ = TIME ∧ CMP no Dispositivo Vivo.",
    blurb: "Lei: STIMECMP — time igual compare dispara IRQ no Dispositivo Vivo.",
    reward: "STIMECMP acende o Dispositivo Vivo",
  },
  "sf.senv": {
    title: "Apply de SENVCFG",
    desire: "Bits de ambiente SENVCFG aplicam quando CFG e escrito em S-mode no Dispositivo Vivo.",
    goal: "Lei: ENV = CFG ∧ S no Dispositivo Vivo.",
    blurb: "Lei: SENVCFG — config S-mode aplica controles de env no Dispositivo Vivo.",
    reward: "SENVCFG acende o Dispositivo Vivo",
  },
  "sf.misa-m": {
    title: "Width MXL do MISA",
    desire: "MISA.MXL reporta XLEN quando campo MXL esta presente e READ no Dispositivo Vivo.",
    goal: "Lei: WIDTH = MXL ∧ READ no Dispositivo Vivo.",
    blurb: "Lei: MISA MXL — width XLEN legivel no Dispositivo Vivo.",
    reward: "MISA MXL acende o Dispositivo Vivo",
  },
  "sf.scause-i": {
    title: "Bit interrupt SCAUSE",
    desire: "Bit interrupt SCAUSE e setado quando IRQ e tomado em S-mode no Dispositivo Vivo.",
    goal: "Lei: INT = IRQ ∧ STRAP no Dispositivo Vivo.",
    blurb: "Lei: SCAUSE INT — trap IRQ S-mode seta bit interrupt no Dispositivo Vivo.",
    reward: "SCAUSE INT acende o Dispositivo Vivo",
  },
  "sf.stvec-v": {
    title: "Offset vetorado STVEC",
    desire:
      "Modo vetorado STVEC adiciona offset de cause quando VECT esta on e SIRQ e tomado no Dispositivo Vivo.",
    goal: "Lei: OFF = VECT ∧ SIRQ no Dispositivo Vivo.",
    blurb: "Lei: STVEC vectored — S-IRQ adiciona offset no Dispositivo Vivo.",
    reward: "STVEC vectored acende o Dispositivo Vivo",
  },
  "sf.chi-rq": {
    title: "Request CHI com credit",
    desire:
      "Request CHI e enviado quando REQ esta pending e CREDIT esta disponivel no Dispositivo Vivo.",
    goal: "Lei: SEND = REQ ∧ CREDIT no Dispositivo Vivo.",
    blurb: "Lei: CHI req — request precisa de credit para enviar no Dispositivo Vivo.",
    reward: "CHI req acende o Dispositivo Vivo",
  },
  "sf.flit": {
    title: "Advance de flit no link",
    desire: "Flit avanca no link quando VALID e READY fazem handshake no Dispositivo Vivo.",
    goal: "Lei: MOVE = VALID ∧ READY no Dispositivo Vivo.",
    blurb: "Lei: flit — valid/ready avanca o flit no Dispositivo Vivo.",
    reward: "Flit move acende o Dispositivo Vivo",
  },
  "sf.hflit": {
    title: "Setup de rota do head flit",
    desire: "Head flit monta a rota quando HEAD chega e ROUTE e computado no Dispositivo Vivo.",
    goal: "Lei: SETUP = HEAD ∧ ROUTE no Dispositivo Vivo.",
    blurb: "Lei: head flit — head mais rota monta o path no Dispositivo Vivo.",
    reward: "Head flit acende o Dispositivo Vivo",
  },
  "sf.tflit": {
    title: "Free de path do tail flit",
    desire: "Tail flit libera o path quando TAIL chega em rota OPEN no Dispositivo Vivo.",
    goal: "Lei: FREE = TAIL ∧ OPEN no Dispositivo Vivo.",
    blurb: "Lei: tail flit — tail libera o path aberto no Dispositivo Vivo.",
    reward: "Tail flit acende o Dispositivo Vivo",
  },
  "sf.worm": {
    title: "Hold de body wormhole",
    desire:
      "Wormhole switching segura o path enquanto flits BODY atravessam rota LOCKED no Dispositivo Vivo.",
    goal: "Lei: HOLD = BODY ∧ LOCK no Dispositivo Vivo.",
    blurb: "Lei: wormhole — body segura o path locked no Dispositivo Vivo.",
    reward: "Wormhole acende o Dispositivo Vivo",
  },
  "sf.vc-cr": {
    title: "Credit de virtual channel",
    desire:
      "Virtual channel pode enviar quando VC esta selecionado e CREDIT resta no Dispositivo Vivo.",
    goal: "Lei: GO = VC ∧ CREDIT no Dispositivo Vivo.",
    blurb: "Lei: VC credit — VC selecionado com credit pode ir no Dispositivo Vivo.",
    reward: "VC credit acende o Dispositivo Vivo",
  },
  "sf.barr": {
    title: "Release de barrier all-arrive",
    desire: "Barrier libera quando este agent ARRIVE e ALL peers chegaram no Dispositivo Vivo.",
    goal: "Lei: RELEASE = ARRIVE ∧ ALL no Dispositivo Vivo.",
    blurb: "Lei: barrier — arrive mais all libera no Dispositivo Vivo.",
    reward: "Barrier acende o Dispositivo Vivo",
  },
  "sf.xy-rt": {
    title: "Turn XY dimension-order",
    desire:
      "Roteamento dimension-order vira quando DX e DY permanecem nonzero no Dispositivo Vivo.",
    goal: "Lei: TURN = DX ∧ DY no Dispositivo Vivo.",
    blurb: "Lei: XY route — ambos deltas forcam decisao de turn no Dispositivo Vivo.",
    reward: "XY route acende o Dispositivo Vivo",
  },
  "sf.huge-p": {
    title: "Cover de PTE huge page",
    desire:
      "Huge page cobre muitas pages virtuais quando HUGE esta set e TLB HIT e true no Dispositivo Vivo.",
    goal: "Lei: COVER = HUGE ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: huge page — uma PTE cobre muitas pages no Dispositivo Vivo.",
    reward: "Huge page acende o Dispositivo Vivo",
  },
  "sf.pref-st": {
    title: "Prefetch stream next",
    desire:
      "Prefetcher de stream emite a proxima line quando miss de padrao STREAM e visto no Dispositivo Vivo.",
    goal: "Lei: PREF = STREAM ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: stream pref — miss de stream prefetcha a proxima line no Dispositivo Vivo.",
    reward: "Stream pref acende o Dispositivo Vivo",
  },
  "sf.wcomb": {
    title: "Merge de write-combine",
    desire:
      "Write combining mergeia stores quando STORE hit em entry mergeavel do buffer no Dispositivo Vivo.",
    goal: "Lei: COMB = STORE ∧ MERGE no Dispositivo Vivo.",
    blurb: "Lei: write combine — stores mergeaveis combinam no Dispositivo Vivo.",
    reward: "Write combine acende o Dispositivo Vivo",
  },
  "sf.nc-r": {
    title: "Bypass noncacheable",
    desire:
      "Regiao noncacheable bypassa a cache quando NC esta set e ACCESS e feito no Dispositivo Vivo.",
    goal: "Lei: BYPASS = NC ∧ ACCESS no Dispositivo Vivo.",
    blurb: "Lei: NC region — access noncacheable bypassa cache no Dispositivo Vivo.",
    reward: "NC region acende o Dispositivo Vivo",
  },
  "sf.dir-sh": {
    title: "Set de sharer no directory",
    desire:
      "Directory registra sharer quando estado SHARE encontra request READ no Dispositivo Vivo.",
    goal: "Lei: S = SHARE ∧ READ no Dispositivo Vivo.",
    blurb: "Lei: dir share — read em share registra sharer no Dispositivo Vivo.",
    reward: "Dir share acende o Dispositivo Vivo",
  },
  "sf.dir-own": {
    title: "Grant de owner no directory",
    desire:
      "Directory concede ownership exclusive quando OWN e pedido em WRITE no Dispositivo Vivo.",
    goal: "Lei: M = OWN ∧ WRITE no Dispositivo Vivo.",
    blurb: "Lei: dir owner — ownership de write e concedida no Dispositivo Vivo.",
    reward: "Dir owner acende o Dispositivo Vivo",
  },
  "sf.tlb-f": {
    title: "Fill de TLB a partir do walk",
    desire:
      "Walk de page-table completo preenche TLB quando WALK termina com PTE valida no Dispositivo Vivo.",
    goal: "Lei: FILL = WALK ∧ PTE no Dispositivo Vivo.",
    blurb: "Lei: TLB fill — walk mais PTE instala a entry no Dispositivo Vivo.",
    reward: "TLB fill acende o Dispositivo Vivo",
  },
  "sf.sect": {
    title: "Hit de linha sectored",
    desire:
      "Cache sectored hit quando SECTOR endereçado e VALID dentro da line no Dispositivo Vivo.",
    goal: "Lei: HIT = SECTOR ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: sectored — sector valid hit dentro da line no Dispositivo Vivo.",
    reward: "Sectored line acende o Dispositivo Vivo",
  },
  "sf.tok-b": {
    title: "Admit de token bucket",
    desire:
      "Token bucket admite request quando TOKEN esta disponivel e REQ esta high no Dispositivo Vivo.",
    goal: "Lei: GO = TOKEN ∧ REQ no Dispositivo Vivo.",
    blurb: "Lei: token bucket — token mais request admite no Dispositivo Vivo.",
    reward: "Token bucket acende o Dispositivo Vivo",
  },
  "sf.bw-cap": {
    title: "Bandwidth over budget",
    desire:
      "Limitacao de bandwidth engaja quando RATE medido esta over budget no Dispositivo Vivo.",
    goal: "Lei: LIMIT = RATE ∧ OVER no Dispositivo Vivo.",
    blurb: "Lei: BW cap — rate over budget e limitada no Dispositivo Vivo.",
    reward: "BW cap acende o Dispositivo Vivo",
  },
  "sf.id-haz": {
    title: "Hazard de ordem same-ID",
    desire:
      "Hazard same-ID existe quando beats SAME ID podem completar OUT of order no Dispositivo Vivo.",
    goal: "Lei: HAZ = SAME ∧ OUT no Dispositivo Vivo.",
    blurb: "Lei: ID hazard — mesmo ID out-of-order e hazard no Dispositivo Vivo.",
    reward: "ID hazard acende o Dispositivo Vivo",
  },
  "sf.reord": {
    title: "Hold de reorder buffer",
    desire:
      "Reorder buffer segura beat early quando EARLY chega enquanto ainda WAIT em older no Dispositivo Vivo.",
    goal: "Lei: HOLD = EARLY ∧ WAIT no Dispositivo Vivo.",
    blurb: "Lei: reorder — beat early espera older no Dispositivo Vivo.",
    reward: "Reorder hold acende o Dispositivo Vivo",
  },
  "sf.aw-w": {
    title: "Couple AW e W",
    desire: "Write pode issue quando canais AW e W estao prontos no Dispositivo Vivo.",
    goal: "Lei: ISSUE = AW ∧ W no Dispositivo Vivo.",
    blurb: "Lei: AW-W — address e data prontos para issue no Dispositivo Vivo.",
    reward: "AW-W couple acende o Dispositivo Vivo",
  },
  "sf.b-hs": {
    title: "Handshake de response B",
    desire:
      "Response de write completa quando BVALID e BREADY fazem handshake no Dispositivo Vivo.",
    goal: "Lei: DONE = BVALID ∧ BREADY no Dispositivo Vivo.",
    blurb: "Lei: B fire — valid/ready completa response de write no Dispositivo Vivo.",
    reward: "B fire acende o Dispositivo Vivo",
  },
  "sf.ar-rdy": {
    title: "Accept de endereco AR",
    desire:
      "Endereco de read e aceito quando ARVALID e ARREADY fazem handshake no Dispositivo Vivo.",
    goal: "Lei: ACCEPT = ARVALID ∧ ARREADY no Dispositivo Vivo.",
    blurb: "Lei: AR ready — valid/ready aceita endereco de read no Dispositivo Vivo.",
    reward: "AR ready acende o Dispositivo Vivo",
  },
  "sf.afifo": {
    title: "Async FIFO nos dois lados",
    desire:
      "Level de async FIFO depende de atividade WR do write-side e RD do read-side no Dispositivo Vivo.",
    goal: "Lei: LEVEL = WR ∧ RD no Dispositivo Vivo.",
    blurb: "Lei: async FIFO — ambos lados de clock atualizam level no Dispositivo Vivo.",
    reward: "Async FIFO acende o Dispositivo Vivo",
  },
  "sf.mcause": {
    title: "Latch de MCAUSE no trap",
    desire:
      "MCAUSE latcha o codigo de exception quando trap e tomado e CODE e apresentado no Dispositivo Vivo.",
    goal: "Lei: CAUSE = TRAP ∧ CODE no Dispositivo Vivo.",
    blurb: "Lei: MCAUSE — trap latcha o codigo de cause no Dispositivo Vivo.",
    reward: "MCAUSE acende o Dispositivo Vivo",
  },
  "sf.mcause-i": {
    title: "Bit de interrupt MCAUSE",
    desire: "Bit de interrupt MCAUSE e setado quando trap de IRQ e tomado no Dispositivo Vivo.",
    goal: "Lei: INT = IRQ ∧ TRAP no Dispositivo Vivo.",
    blurb: "Lei: MCAUSE INT — trap de IRQ seta o bit interrupt no Dispositivo Vivo.",
    reward: "MCAUSE INT acende o Dispositivo Vivo",
  },
  "sf.mscratch": {
    title: "Temp de handler MSCRATCH",
    desire:
      "MSCRATCH segura temporario quando handler troca VAL no CSR scratch no Dispositivo Vivo.",
    goal: "Lei: HOLD = SWAP ∧ VAL no Dispositivo Vivo.",
    blurb: "Lei: MSCRATCH — swap segura o temporario do handler no Dispositivo Vivo.",
    reward: "MSCRATCH acende o Dispositivo Vivo",
  },
  "sf.sscratch": {
    title: "Temp S-mode SSCRATCH",
    desire: "SSCRATCH segura temporario S-mode quando handler troca VAL no Dispositivo Vivo.",
    goal: "Lei: HOLD = SWAP ∧ VAL no Dispositivo Vivo.",
    blurb: "Lei: SSCRATCH — swap S-mode segura o temporario no Dispositivo Vivo.",
    reward: "SSCRATCH acende o Dispositivo Vivo",
  },
  "sf.mip-p": {
    title: "Take de MIP pending",
    desire:
      "Interrupt pending e tomado quando PEND esta set e enable EN esta high no Dispositivo Vivo.",
    goal: "Lei: TAKE = PEND ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: MIP — IRQ pending e enabled e tomada no Dispositivo Vivo.",
    reward: "MIP pending acende o Dispositivo Vivo",
  },
  "sf.pmp-l": {
    title: "Lock PMP bloqueia write",
    desire:
      "Entrada PMP locked bloqueia writes de config quando LOCK esta set e WRITE e tentado no Dispositivo Vivo.",
    goal: "Lei: BLOCK = LOCK ∧ WRITE no Dispositivo Vivo.",
    blurb: "Lei: PMP L — entrada locked bloqueia writes no Dispositivo Vivo.",
    reward: "PMP lock acende o Dispositivo Vivo",
  },
  "sf.pmp-a": {
    title: "Match de modo endereco PMP",
    desire:
      "Match de endereco PMP dispara quando modo A esta ativo e HIT da regiao e true no Dispositivo Vivo.",
    goal: "Lei: MATCH = MODE ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: PMP A — modo ativo mais hit casa no Dispositivo Vivo.",
    reward: "PMP A acende o Dispositivo Vivo",
  },
  "sf.vect-t": {
    title: "Offset de trap vetorado",
    desire:
      "Entrega vetorada adiciona offset de cause quando modo VECT esta on e trap e IRQ no Dispositivo Vivo.",
    goal: "Lei: OFFSET = VECT ∧ IRQ no Dispositivo Vivo.",
    blurb: "Lei: vectored — IRQ em modo vetorado adiciona offset no Dispositivo Vivo.",
    reward: "Vectored trap acende o Dispositivo Vivo",
  },
  "sf.ex-ok": {
    title: "Sucesso de store exclusive",
    desire:
      "Store exclusive sucede quando EXCL esta set e a reservation ainda bate no Dispositivo Vivo.",
    goal: "Lei: OK = EXCL ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: exclusive OK — reservation com match sucede no Dispositivo Vivo.",
    reward: "Exclusive OK acende o Dispositivo Vivo",
  },
  "sf.ex-fail": {
    title: "Falha de reservation exclusive",
    desire:
      "Store exclusive falha quando EXCL esta set e a reservation foi perdida no Dispositivo Vivo.",
    goal: "Lei: FAIL = EXCL ∧ LOST no Dispositivo Vivo.",
    blurb: "Lei: exclusive fail — reservation perdida falha o store no Dispositivo Vivo.",
    reward: "Exclusive fail acende o Dispositivo Vivo",
  },
  "sf.axuser": {
    title: "Pass de sideband AxUSER",
    desire:
      "Sideband USER passa com o beat quando USER esta presente e VALID esta high no Dispositivo Vivo.",
    goal: "Lei: PASS = USER ∧ VALID no Dispositivo Vivo.",
    blurb: "Lei: AxUSER — sideband anda no beat valid no Dispositivo Vivo.",
    reward: "AxUSER acende o Dispositivo Vivo",
  },
  "sf.beat-g": {
    title: "Bubble de gap em beat",
    desire:
      "Bubble aparece dentro do burst quando GAP e true enquanto BURST ainda aberto no Dispositivo Vivo.",
    goal: "Lei: BUBBLE = GAP ∧ BURST no Dispositivo Vivo.",
    blurb: "Lei: beat gap — beat idle dentro de burst aberto no Dispositivo Vivo.",
    reward: "Beat gap acende o Dispositivo Vivo",
  },
  "sf.atop": {
    title: "Write atomico AXI ATOP",
    desire: "Write atomico e sinalizado quando ATOP esta set em beat AW no Dispositivo Vivo.",
    goal: "Lei: ATOMIC = ATOP ∧ AW no Dispositivo Vivo.",
    blurb: "Lei: ATOP — op atomica anda no beat AW no Dispositivo Vivo.",
    reward: "ATOP acende o Dispositivo Vivo",
  },
  "sf.rr-g": {
    title: "Grant fair round-robin",
    desire: "Round-robin concede quando requester esta ativo no seu turno no Dispositivo Vivo.",
    goal: "Lei: GRANT = REQ ∧ TURN no Dispositivo Vivo.",
    blurb: "Lei: round-robin — request no turno ganha grant no Dispositivo Vivo.",
    reward: "Round-robin acende o Dispositivo Vivo",
  },
  "sf.wrr": {
    title: "Grant weighted round-robin",
    desire:
      "Weighted round-robin concede quando requester ainda segura credito de weight no Dispositivo Vivo.",
    goal: "Lei: GRANT = REQ ∧ WEIGHT no Dispositivo Vivo.",
    blurb: "Lei: weighted RR — request com weight ganha o slot no Dispositivo Vivo.",
    reward: "Weighted RR acende o Dispositivo Vivo",
  },
  "sf.pri-age": {
    title: "Win de priority com age",
    desire:
      "Request de alta prioridade envelhecida ganha quando PRI e AGE estao assertados no Dispositivo Vivo.",
    goal: "Lei: WIN = PRI ∧ AGE no Dispositivo Vivo.",
    blurb: "Lei: priority age — priority envelhecida ganha arbitragem no Dispositivo Vivo.",
    reward: "Priority age acende o Dispositivo Vivo",
  },
  "sf.bht-t": {
    title: "Predicao taken da BHT",
    desire:
      "Tabela de historia de branch prediz taken quando a entrada indexada esta treinada taken no Dispositivo Vivo.",
    goal: "Lei: PRED = IDX ∧ TAKEN no Dispositivo Vivo.",
    blurb: "Lei: BHT — entrada taken indexada prediz taken no Dispositivo Vivo.",
    reward: "BHT taken acende o Dispositivo Vivo",
  },
  "sf.misp-r": {
    title: "Flush de resolve de mispred",
    desire:
      "Flush de mispred dispara quando o branch resolve e a predicao estava errada no Dispositivo Vivo.",
    goal: "Lei: FLUSH = RESOLVE ∧ WRONG no Dispositivo Vivo.",
    blurb: "Lei: mispred resolve — resolucao errada flush younger no Dispositivo Vivo.",
    reward: "Mispred resolve acende o Dispositivo Vivo",
  },
  "sf.stlf": {
    title: "Forward store-to-load",
    desire:
      "Forward store-to-load entrega dados quando enderecos batem e o store e older no Dispositivo Vivo.",
    goal: "Lei: FWD = ADDR ∧ OLDER no Dispositivo Vivo.",
    blurb: "Lei: STLF — store older com match faz forward no Dispositivo Vivo.",
    reward: "STLF acende o Dispositivo Vivo",
  },
  "sf.pfwd": {
    title: "Stall de forward parcial",
    desire:
      "Overlap parcial estola o load quando bytes sobrepoem mas o forward esta incompleto no Dispositivo Vivo.",
    goal: "Lei: STALL = OVERLAP ∧ PARTIAL no Dispositivo Vivo.",
    blurb: "Lei: partial fwd — overlap incompleto estola o load no Dispositivo Vivo.",
    reward: "Partial fwd acende o Dispositivo Vivo",
  },
  "sf.memdep": {
    title: "Hold de dependencia de memoria",
    desire:
      "Dependencia ambigua de memoria segura um load quando load younger pode colidir com store older no Dispositivo Vivo.",
    goal: "Lei: DEP = LOAD ∧ STORE no Dispositivo Vivo.",
    blurb: "Lei: mem dep — load espera possivel store older no Dispositivo Vivo.",
    reward: "Mem dep acende o Dispositivo Vivo",
  },
  "sf.ldq-f": {
    title: "Stall de LDQ cheia",
    desire:
      "Dispatch estola quando load precisa de entrada LDQ e a fila esta cheia no Dispositivo Vivo.",
    goal: "Lei: STALL = ALLOC ∧ FULL no Dispositivo Vivo.",
    blurb: "Lei: LDQ full — allocate contra fila cheia estola no Dispositivo Vivo.",
    reward: "LDQ full acende o Dispositivo Vivo",
  },
  "sf.preg": {
    title: "Allocate de dest fisico",
    desire:
      "Rename aloca destino fisico quando renomeia write e existe registrador livre no Dispositivo Vivo.",
    goal: "Lei: PDEST = RENAME ∧ FREE no Dispositivo Vivo.",
    blurb: "Lei: phys reg — rename mais reg livre aloca PDEST no Dispositivo Vivo.",
    reward: "Phys reg acende o Dispositivo Vivo",
  },
  "sf.fl-rec": {
    title: "Recycle da freelist",
    desire:
      "Freelist recicla o registrador fisico anterior quando uop retira e ainda segura mapeamento old no Dispositivo Vivo.",
    goal: "Lei: FREE = RETIRE ∧ OLD no Dispositivo Vivo.",
    blurb: "Lei: freelist — retire libera o fisico old no Dispositivo Vivo.",
    reward: "Freelist acende o Dispositivo Vivo",
  },
  "sf.vipt-a": {
    title: "Alias synonym VIPT",
    desire:
      "Cache VIPT pode alias quando tags virtuais colidem no mesmo index em paginas fisicas diferentes no Dispositivo Vivo.",
    goal: "Lei: ALIAS = VTAG ∧ PTAG no Dispositivo Vivo.",
    blurb: "Lei: VIPT alias — mesmo index, pagina diferente colide no Dispositivo Vivo.",
    reward: "VIPT alias acende o Dispositivo Vivo",
  },
  "sf.tlb-m": {
    title: "TLB miss inicia walk",
    desire: "TLB miss inicia page-table walk quando lookup erra no Dispositivo Vivo.",
    goal: "Lei: WALK = LOOKUP ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: TLB miss — lookup miss inicia o walk no Dispositivo Vivo.",
    reward: "TLB miss acende o Dispositivo Vivo",
  },
  "sf.pg-flt": {
    title: "Page fault em PTE ruim",
    desire: "Page fault trap quando walk acha PTE invalida ou proibida no Dispositivo Vivo.",
    goal: "Lei: FAULT = WALK ∧ BAD no Dispositivo Vivo.",
    blurb: "Lei: page fault — walk encontra PTE ruim no Dispositivo Vivo.",
    reward: "Page fault acende o Dispositivo Vivo",
  },
  "sf.fshare": {
    title: "Bounce de false sharing",
    desire:
      "False sharing bounceia linha de cache quando dois cores tocam words diferentes da mesma linha no Dispositivo Vivo.",
    goal: "Lei: BOUNCE = LINE ∧ CORE no Dispositivo Vivo.",
    blurb: "Lei: false share — mesma linha, words diferentes bounce no Dispositivo Vivo.",
    reward: "False share acende o Dispositivo Vivo",
  },
  "sf.fillb": {
    title: "Allocate de fill buffer",
    desire:
      "Miss aloca slot de fill-buffer quando MISS e true e SLOT livre existe no Dispositivo Vivo.",
    goal: "Lei: FILL = MISS ∧ SLOT no Dispositivo Vivo.",
    blurb: "Lei: fill buffer — miss mais slot livre aloca no Dispositivo Vivo.",
    reward: "Fill buffer acende o Dispositivo Vivo",
  },
  "sf.walloc": {
    title: "Write-allocate em miss",
    desire:
      "Write-allocate traz linha em store miss quando STORE e MISS sao true no Dispositivo Vivo.",
    goal: "Lei: ALLOC = STORE ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: write-allocate — store miss aloca a linha no Dispositivo Vivo.",
    reward: "Write-allocate acende o Dispositivo Vivo",
  },
  "sf.pte-g": {
    title: "PTE global sobrevive flush",
    desire:
      "Mapeamento PTE global sobrevive SFENCE com escopo ASID quando GLOBAL esta set no Dispositivo Vivo.",
    goal: "Lei: KEEP = GLOBAL ∧ SFENCE no Dispositivo Vivo.",
    blurb: "Lei: PTE G — mapeamentos globais sobrevivem flush ASID no Dispositivo Vivo.",
    reward: "PTE G acende o Dispositivo Vivo",
  },
  "sf.excl-c": {
    title: "Linha exclusiva L1/L2",
    desire:
      "Hierarquia exclusive mantem linha em L1 ou L2 mas nao em ambos quando exclusividade e forçada no Dispositivo Vivo.",
    goal: "Lei: EXCL = L1 ∧ L2 no Dispositivo Vivo.",
    blurb: "Lei: exclusive — detecta quando ambos niveis reclamam a linha no Dispositivo Vivo.",
    reward: "Exclusive cache acende o Dispositivo Vivo",
  },
  "sf.unreach": {
    title: "Encoding de estado unreachable",
    desire:
      "Encoding e unreachable quando existe no espaco de codigo mas nenhum path alcanca no Dispositivo Vivo.",
    goal: "Lei: BAD = ENC ∧ NREACH no Dispositivo Vivo.",
    blurb: "Lei: unreach — codificado mas nunca entrado e ruim no Dispositivo Vivo.",
    reward: "Unreach acende o Dispositivo Vivo",
  },
  "sf.dead-st": {
    title: "Dead state sem saida",
    desire: "Dead state tem input mas nenhuma transicao de saida quando stuck no Dispositivo Vivo.",
    goal: "Lei: DEAD = IN ∧ STUCK no Dispositivo Vivo.",
    blurb: "Lei: dead state — stuck com input e sem saida no Dispositivo Vivo.",
    reward: "Dead state acende o Dispositivo Vivo",
  },
  "sf.lock-in": {
    title: "Hold de fault lock-in",
    desire:
      "Fault lock-in segura o estado de erro ate reset quando ERR e HOLD sao true no Dispositivo Vivo.",
    goal: "Lei: LOCK = ERR ∧ HOLD no Dispositivo Vivo.",
    blurb: "Lei: lock-in — fault segura ate reset no Dispositivo Vivo.",
    reward: "Lock-in acende o Dispositivo Vivo",
  },
  "sf.cov-arc": {
    title: "Coverage de arco de transicao",
    desire: "Arco de transicao e coberto quando FROM e TO disparam na aresta no Dispositivo Vivo.",
    goal: "Lei: HIT = FROM ∧ TO no Dispositivo Vivo.",
    blurb: "Lei: cov arc — FROM e TO juntos cobrem a aresta no Dispositivo Vivo.",
    reward: "Cov arc acende o Dispositivo Vivo",
  },
  "sf.oh-dec": {
    title: "Decode binary para one-hot",
    desire:
      "Indice de estado binary decodifica para one-hot quando BIN e valido e EN esta high no Dispositivo Vivo.",
    goal: "Lei: OH = BIN ∧ EN no Dispositivo Vivo.",
    blurb: "Lei: onehot decode — binary habilitado vira one-hot no Dispositivo Vivo.",
    reward: "Onehot decode acende o Dispositivo Vivo",
  },
  "sf.def-x": {
    title: "Default unknown para safe",
    desire:
      "Encodings unknown mapeiam para estado safe quando UNK e visto e SAFE esta armado no Dispositivo Vivo.",
    goal: "Lei: GO = UNK ∧ SAFE no Dispositivo Vivo.",
    blurb: "Lei: default X — unknown mapeia para safe quando armado no Dispositivo Vivo.",
    reward: "Default X acende o Dispositivo Vivo",
  },
  "sf.min-h": {
    title: "Hamming minimo em codigos adjacentes",
    desire:
      "Encodings estilo Gray mantem estados adjacentes a distancia Hamming um quando A e B sao vizinhos no Dispositivo Vivo.",
    goal: "Lei: D1 = A ∧ B no Dispositivo Vivo.",
    blurb: "Lei: min Hamming — codigos adjacentes diferem por um no Dispositivo Vivo.",
    reward: "Min Hamming acende o Dispositivo Vivo",
  },
  "sf.sync-rel": {
    title: "Release sync de reset async",
    desire:
      "Async assert / sync deassert libera reset so quando caminho ASYNC e CLK amostram no Dispositivo Vivo.",
    goal: "Lei: SYNC = ASYNC ∧ CLK no Dispositivo Vivo.",
    blurb: "Lei: sync release — reset libera no clock no Dispositivo Vivo.",
    reward: "Sync release acende o Dispositivo Vivo",
  },
  "sf.mpie": {
    title: "MPIE salva MIE previo",
    desire:
      "Na entrada de trap modo M MPIE captura o valor previo de MIE quando trap e MIE estao presentes no Dispositivo Vivo.",
    goal: "Lei: SAVE = TRAP ∧ MIE no Dispositivo Vivo.",
    blurb: "Lei: MPIE — trap salva MIE previo no Dispositivo Vivo.",
    reward: "MPIE acende o Dispositivo Vivo",
  },
  "sf.spp": {
    title: "SPP privilegio previo",
    desire:
      "Na entrada de trap modo S SPP registra o privilegio previo quando trap e PREV sao validos no Dispositivo Vivo.",
    goal: "Lei: SPP = TRAP ∧ PREV no Dispositivo Vivo.",
    blurb: "Lei: SPP — trap salva privilegio previo no Dispositivo Vivo.",
    reward: "SPP acende o Dispositivo Vivo",
  },
  "sf.mpp": {
    title: "MPP modo previo para MRET",
    desire:
      "Na entrada de trap modo M MPP registra o modo previo quando trap e PREV sao validos no Dispositivo Vivo.",
    goal: "Lei: MPP = TRAP ∧ PREV no Dispositivo Vivo.",
    blurb: "Lei: MPP — trap salva modo previo para MRET no Dispositivo Vivo.",
    reward: "MPP acende o Dispositivo Vivo",
  },
  "sf.mprv": {
    title: "MPRV load usa MPP",
    desire: "Quando MPRV esta set, loads/stores traduzem com privilegio MPP no Dispositivo Vivo.",
    goal: "Lei: MPP = MPRV ∧ LOAD no Dispositivo Vivo.",
    blurb: "Lei: MPRV — loads usam privilegio MPP quando set no Dispositivo Vivo.",
    reward: "MPRV acende o Dispositivo Vivo",
  },
  "sf.sum": {
    title: "SUM supervisor em memoria user",
    desire:
      "Supervisor so pode acessar paginas user quando SUM esta set e a pagina e user no Dispositivo Vivo.",
    goal: "Lei: OK = SUM ∧ U no Dispositivo Vivo.",
    blurb: "Lei: SUM — S pode tocar paginas user quando set no Dispositivo Vivo.",
    reward: "SUM acende o Dispositivo Vivo",
  },
  "sf.tvm": {
    title: "TVM trapa acesso SATP",
    desire: "Quando TVM esta set, read/write SATP modo S trapa para M no Dispositivo Vivo.",
    goal: "Lei: TRAP = TVM ∧ SATP no Dispositivo Vivo.",
    blurb: "Lei: TVM — acesso SATP modo S trapa quando set no Dispositivo Vivo.",
    reward: "TVM acende o Dispositivo Vivo",
  },
  "sf.tsr": {
    title: "TSR trapa SRET",
    desire: "Quando TSR esta set, SRET em modo S trapa para M no Dispositivo Vivo.",
    goal: "Lei: TRAP = TSR ∧ SRET no Dispositivo Vivo.",
    blurb: "Lei: TSR — SRET trapa quando TSR esta set no Dispositivo Vivo.",
    reward: "TSR acende o Dispositivo Vivo",
  },
  "sf.arlen": {
    title: "Latch de ARLEN AXI",
    desire:
      "Comprimento de burst de read e capturado quando AR dispara com campo LEN no Dispositivo Vivo.",
    goal: "Lei: HOLD = AR ∧ LEN no Dispositivo Vivo.",
    blurb: "Lei: ARLEN — comprimento de burst de read latcha com AR no Dispositivo Vivo.",
    reward: "ARLEN acende o Dispositivo Vivo",
  },
  "sf.awid": {
    title: "Tag AWID AXI",
    desire: "Transacao de write e marcada quando AW dispara com ID no Dispositivo Vivo.",
    goal: "Lei: TAG = AW ∧ ID no Dispositivo Vivo.",
    blurb: "Lei: AWID — ID de write marca o write outstanding no Dispositivo Vivo.",
    reward: "AWID acende o Dispositivo Vivo",
  },
  "sf.arid": {
    title: "Tag ARID AXI",
    desire: "Transacao de read e marcada quando AR dispara com ID no Dispositivo Vivo.",
    goal: "Lei: TAG = AR ∧ ID no Dispositivo Vivo.",
    blurb: "Lei: ARID — ID de read marca o read outstanding no Dispositivo Vivo.",
    reward: "ARID acende o Dispositivo Vivo",
  },
  "sf.axbrst": {
    title: "Accept de tipo AxBURST",
    desire:
      "Tipo de burst e aceito quando o canal de address dispara com TYPE legal no Dispositivo Vivo.",
    goal: "Lei: OK = AX ∧ TYPE no Dispositivo Vivo.",
    blurb: "Lei: AxBURST — tipo de burst legal e aceito com AX no Dispositivo Vivo.",
    reward: "AxBURST acende o Dispositivo Vivo",
  },
  "sf.fixed-b": {
    title: "Burst FIXED AXI mesmo addr",
    desire:
      "Burst FIXED mantem o mesmo address entre beats quando FIXED esta set e beat dispara no Dispositivo Vivo.",
    goal: "Lei: SAME = FIXED ∧ BEAT no Dispositivo Vivo.",
    blurb: "Lei: FIXED — address fica parado entre beats no Dispositivo Vivo.",
    reward: "FIXED burst acende o Dispositivo Vivo",
  },
  "sf.axlock": {
    title: "Attr exclusive AxLOCK",
    desire:
      "Acesso exclusive e marcado quando o canal de address dispara com LOCK set no Dispositivo Vivo.",
    goal: "Lei: EX = AX ∧ LOCK no Dispositivo Vivo.",
    blurb: "Lei: AxLOCK — atributo exclusive arma com AX no Dispositivo Vivo.",
    reward: "AxLOCK acende o Dispositivo Vivo",
  },
  "sf.qos-n": {
    title: "QoS high ganha narrow",
    desire:
      "Em porta narrow contida o pedido de QoS mais alto ganha quando HI e WIN concordam no Dispositivo Vivo.",
    goal: "Lei: GO = HI ∧ WIN no Dispositivo Vivo.",
    blurb: "Lei: QoS narrow — QoS alto ganha a porta contida no Dispositivo Vivo.",
    reward: "QoS narrow acende o Dispositivo Vivo",
  },
  "sf.isi": {
    title: "Interferencia inter-simbolo",
    desire:
      "ISI aparece quando residuo do simbolo previo ainda sobrepoe o sample atual no Dispositivo Vivo.",
    goal: "Lei: ISI = PREV ∧ CUR no Dispositivo Vivo.",
    blurb: "Lei: ISI — simbolos previos derramam no bit atual no Dispositivo Vivo.",
    reward: "ISI acende o Dispositivo Vivo",
  },
  "sf.ring": {
    title: "Ringing LC na borda",
    desire:
      "Borda ringa quando transicao rapida encontra parasiticos LC subamortecidos no Dispositivo Vivo.",
    goal: "Lei: RING = EDGE ∧ LC no Dispositivo Vivo.",
    blurb: "Lei: ringing — bordas excitam parasiticos LC no Dispositivo Vivo.",
    reward: "Ringing acende o Dispositivo Vivo",
  },
  "sf.over": {
    title: "Overshoot de borda no rail",
    desire:
      "Overshoot acontece quando borda rapida encontra impedancia mismatch no Dispositivo Vivo.",
    goal: "Lei: OS = FAST ∧ Z no Dispositivo Vivo.",
    blurb: "Lei: overshoot — bordas rapidas em Z mismatch disparam o rail no Dispositivo Vivo.",
    reward: "Overshoot acende o Dispositivo Vivo",
  },
  "sf.ber": {
    title: "Budget de bit-error rate",
    desire: "Link so atende BER quando SNR e abertura de eye limpam o budget no Dispositivo Vivo.",
    goal: "Lei: OK = SNR ∧ EYE no Dispositivo Vivo.",
    blurb: "Lei: BER — SNR e eye tem que limpar o budget no Dispositivo Vivo.",
    reward: "BER acende o Dispositivo Vivo",
  },
  "sf.pjit": {
    title: "Jitter dependente de padrao",
    desire:
      "Jitter de padrao aparece quando conteudo de data move o timing da borda no Dispositivo Vivo.",
    goal: "Lei: PJ = DATA ∧ EDGE no Dispositivo Vivo.",
    blurb: "Lei: PJIT — padroes de data movem timing da borda no Dispositivo Vivo.",
    reward: "PJIT acende o Dispositivo Vivo",
  },
  "sf.xtalk": {
    title: "Crosstalk de aggressor",
    desire:
      "Crosstalk atinge a victim quando aggressor comuta e coupling esta presente no Dispositivo Vivo.",
    goal: "Lei: XT = AGG ∧ COUP no Dispositivo Vivo.",
    blurb: "Lei: xtalk — aggressor mais coupling perturba a victim no Dispositivo Vivo.",
    reward: "Xtalk acende o Dispositivo Vivo",
  },
  "sf.sso": {
    title: "Bounce de switching simultaneo",
    desire:
      "Ground bounce sobe quando muitas saidas comutam na indutancia de package no Dispositivo Vivo.",
    goal: "Lei: BOUNCE = N ∧ L no Dispositivo Vivo.",
    blurb: "Lei: SSO — muitos drivers mais indutancia bounceiam o rail no Dispositivo Vivo.",
    reward: "SSO acende o Dispositivo Vivo",
  },
  "sf.iq-w": {
    title: "Wake de source no IQ",
    desire:
      "Entrada do IQ fica ready quando tag de source bate wake e source estava esperando no Dispositivo Vivo.",
    goal: "Lei: RDY = SRC ∧ WAKE no Dispositivo Vivo.",
    blurb: "Lei: IQ wake — wake matching marca source ready no Dispositivo Vivo.",
    reward: "IQ wake acende o Dispositivo Vivo",
  },
  "sf.ldq-ord": {
    title: "Check de ordem da load queue",
    desire:
      "Load so pode completar quando nenhum store mais velho unresolved bloqueia no Dispositivo Vivo.",
    goal: "Lei: OK = LD ∧ OLDER no Dispositivo Vivo.",
    blurb: "Lei: LDQ order — loads respeitam stores mais velhos no Dispositivo Vivo.",
    reward: "LDQ order acende o Dispositivo Vivo",
  },
  "sf.st-age": {
    title: "Store matching mais velho",
    desire:
      "Store-to-load forwarding escolhe o store matching mais velho quando address bate no Dispositivo Vivo.",
    goal: "Lei: PICK = MATCH ∧ OLD no Dispositivo Vivo.",
    blurb: "Lei: store age — store matching mais velho e selecionado no Dispositivo Vivo.",
    reward: "Store age acende o Dispositivo Vivo",
  },
  "sf.wake-b": {
    title: "Broadcast de wake no complete",
    desire:
      "Resultado completing faz broadcast de wake quando dest tag e valida no Dispositivo Vivo.",
    goal: "Lei: WAKE = TAG ∧ COMP no Dispositivo Vivo.",
    blurb: "Lei: wake bus — tags completing fazem broadcast de wake no Dispositivo Vivo.",
    reward: "Wake bus acende o Dispositivo Vivo",
  },
  "sf.sel-age": {
    title: "Select de issue oldest-ready",
    desire: "Issuer pega instrucao ready e mais velha entre peers ready no Dispositivo Vivo.",
    goal: "Lei: ISS = RDY ∧ OLD no Dispositivo Vivo.",
    blurb: "Lei: age select — uop ready mais velho emite no Dispositivo Vivo.",
    reward: "Age select acende o Dispositivo Vivo",
  },
  "sf.br-free": {
    title: "Restore de freelist no mispredict",
    desire:
      "Mispredict de branch restaura freelist do snapshot tirado no branch no Dispositivo Vivo.",
    goal: "Lei: FREE = MISP ∧ SNAP no Dispositivo Vivo.",
    blurb: "Lei: br free — mispredict restaura snapshot da freelist no Dispositivo Vivo.",
    reward: "Br free acende o Dispositivo Vivo",
  },
  "sf.alu-p1": {
    title: "Issue na segunda porta ALU",
    desire:
      "Uop ALU ready pode emitir na segunda porta de execucao quando P1 esta livre no Dispositivo Vivo.",
    goal: "Lei: ISS = RDY ∧ P1 no Dispositivo Vivo.",
    blurb: "Lei: ALU p1 — uops ready emitem na segunda porta ALU no Dispositivo Vivo.",
    reward: "ALU p1 acende o Dispositivo Vivo",
  },
  "sf.tlb-sd": {
    title: "Drop de match de TLB shootdown",
    desire: "TLB shootdown dropa entradas cujo ASID/VPN batem o invalidate no Dispositivo Vivo.",
    goal: "Lei: DROP = SHOOT ∧ MATCH no Dispositivo Vivo.",
    blurb: "Lei: TLB shoot — entradas matching caem no shootdown no Dispositivo Vivo.",
    reward: "TLB shoot acende o Dispositivo Vivo",
  },
  "sf.dir-inv": {
    title: "Invalidate de sharers no directory",
    desire:
      "Directory invalida sharers rastreados quando DIR dona a linha e INV e pedido no Dispositivo Vivo.",
    goal: "Lei: ACK = DIR ∧ INV no Dispositivo Vivo.",
    blurb: "Lei: dir inv — directory invalida sharers no pedido no Dispositivo Vivo.",
    reward: "Dir inv acende o Dispositivo Vivo",
  },

  "sf.way-p": {
    title: "Hit de way predictor",
    desire:
      "Way predictor economiza energia quando a way prevista realmente bate no Dispositivo Vivo.",
    goal: "Lei: OK = PRED ∧ HIT no Dispositivo Vivo.",
    blurb: "Lei: way pred — way prevista tem que bater no Dispositivo Vivo.",
    reward: "Way pred acende o Dispositivo Vivo",
  },
  "sf.nru": {
    title: "Vitima NRU",
    desire:
      "NRU evicta linha not-recently-used quando ref bit esta clear e vitima e necessaria no Dispositivo Vivo.",
    goal: "Lei: EVICT = REF ∧ VICT no Dispositivo Vivo.",
    blurb: "Lei: NRU — vitima not-recently-used e escolhida no Dispositivo Vivo.",
    reward: "NRU acende o Dispositivo Vivo",
  },
  "sf.rrpv": {
    title: "Vitima RRPV max",
    desire: "RRIP evicta linha com RRPV no max quando miss precisa de vitima no Dispositivo Vivo.",
    goal: "Lei: EVICT = MAX ∧ MISS no Dispositivo Vivo.",
    blurb: "Lei: RRPV — max re-reference interval e a vitima no Dispositivo Vivo.",
    reward: "RRPV acende o Dispositivo Vivo",
  },
  "sf.incl2": {
    title: "L2 inclusivo segura L1",
    desire:
      "L2 inclusivo tem que segurar toda linha L1 para back-invalidate snoopar L1 no Dispositivo Vivo.",
    goal: "Lei: OK = L1 ∧ L2 no Dispositivo Vivo.",
    blurb: "Lei: incl L2 — linhas L1 ficam no L2 inclusivo no Dispositivo Vivo.",
    reward: "Incl L2 acende o Dispositivo Vivo",
  },
  "sf.mshr-m": {
    title: "Merge de miss MSHR",
    desire:
      "Segundo miss na mesma linha mergeia no MSHR outstanding quando addresses batem no Dispositivo Vivo.",
    goal: "Lei: MERGE = MISS ∧ SAME no Dispositivo Vivo.",
    blurb: "Lei: MSHR merge — misses same-line compartilham um MSHR no Dispositivo Vivo.",
    reward: "MSHR merge acende o Dispositivo Vivo",
  },

  "sf.medeleg": {
    title: "MEDELEG para modo S",
    desire:
      "Exception so e tratada em modo S quando o bit de cause esta set em medeleg no Dispositivo Vivo.",
    goal: "Lei: S = EXC ∧ DELEG no Dispositivo Vivo.",
    blurb: "Lei: MEDELEG — exceptions delegadas entram em modo S no Dispositivo Vivo.",
    reward: "MEDELEG acende o Dispositivo Vivo",
  },
  "sf.mideleg": {
    title: "MIDELEG para modo S",
    desire:
      "Interrupt so e tratado em modo S quando o bit de cause esta set em mideleg no Dispositivo Vivo.",
    goal: "Lei: S = IRQ ∧ DELEG no Dispositivo Vivo.",
    blurb: "Lei: MIDELEG — interrupts delegados entram em modo S no Dispositivo Vivo.",
    reward: "MIDELEG acende o Dispositivo Vivo",
  },
  "sf.stvec": {
    title: "Vetor STVEC modo S",
    desire: "Trap modo S salta por stvec.BASE quando S esta handling no Dispositivo Vivo.",
    goal: "Lei: PC = BASE ∧ S no Dispositivo Vivo.",
    blurb: "Lei: STVEC — traps modo S saltam para base stvec no Dispositivo Vivo.",
    reward: "STVEC acende o Dispositivo Vivo",
  },
  "sf.sepc": {
    title: "Save de return PC em SEPC",
    desire:
      "Na entrada de trap modo S sepc captura o return PC quando trap e PC sao validos no Dispositivo Vivo.",
    goal: "Lei: SAVE = TRAP ∧ PC no Dispositivo Vivo.",
    blurb: "Lei: SEPC — trap modo S salva o return PC no Dispositivo Vivo.",
    reward: "SEPC acende o Dispositivo Vivo",
  },
  "sf.scause": {
    title: "Write de cause em SCAUSE",
    desire:
      "Na entrada de trap modo S scause e escrito quando trap e cause code estao prontos no Dispositivo Vivo.",
    goal: "Lei: W = TRAP ∧ CODE no Dispositivo Vivo.",
    blurb: "Lei: SCAUSE — trap modo S escreve o cause code no Dispositivo Vivo.",
    reward: "SCAUSE acende o Dispositivo Vivo",
  },
  "sf.sie": {
    title: "Enable de interrupt SIE",
    desire: "Interrupt modo S so e tomado quando pending e SIE estao set no Dispositivo Vivo.",
    goal: "Lei: TAKE = PEND ∧ SIE no Dispositivo Vivo.",
    blurb: "Lei: SIE — interrupts modo S precisam pending e enable no Dispositivo Vivo.",
    reward: "SIE acende o Dispositivo Vivo",
  },
  "sf.stval": {
    title: "Capture de badaddr em STVAL",
    desire:
      "Em trap faulting modo S stval captura bad address quando trap e badaddr estao presentes no Dispositivo Vivo.",
    goal: "Lei: V = TRAP ∧ BAD no Dispositivo Vivo.",
    blurb: "Lei: STVAL — trap modo S captura badaddr no Dispositivo Vivo.",
    reward: "STVAL acende o Dispositivo Vivo",
  },
  "sf.or-red": {
    title: "OR-reducao any",
    desire: "Colapse um bus a um bit — ANY e high se qualquer lane e high no Dispositivo Vivo.",
    goal: "Lei: ANY = A0 ∨ A1 (OR-reduce) no Dispositivo Vivo.",
    blurb: "Lei: OR-reduce — qualquer lane acende ANY no Dispositivo Vivo.",
    reward: "OR-reduce acende o Dispositivo Vivo",
  },
  "sf.full-sub": {
    title: "Full subtractor",
    desire: "Subtraia com borrow in — diferenca e borrow out no Dispositivo Vivo.",
    goal: "Lei: D = A ⊕ B ⊕ Bin; Bout da majority de borrows no Dispositivo Vivo.",
    blurb: "Lei: full sub — borrow encadeia como carry no Dispositivo Vivo.",
    reward: "Full sub acende o Dispositivo Vivo",
  },
  "sf.static-0-hazard": {
    title: "Blueprint: glitch static-0",
    desire:
      "Um 1 momentâneo enquanto a função deveria ficar 0 — nomeie o hazard static-0 no Dispositivo Vivo.",
    goal: "Lei: hazard static-0 é 1 momentâneo na troca de entrada enquanto F deveria ficar 0 — dual do static-1 no Dispositivo Vivo.",
    blurb: "Lei: hazards static-0 são o problema dual de cobertura no Dispositivo Vivo.",
    reward: "Hazard static-0 cristaliza",
  },
  "sf.branch-predict": {
    title: "Blueprint: preditor de desvio",
    desire:
      "Mispredicts custam bolhas — nomeie por que preditores atacam hazard de controle no Dispositivo Vivo.",
    goal: "Lei: preditores de desvio cortam CPI de hazard de controle; mispredict ainda paga bolha no Dispositivo Vivo.",
    blurb:
      "Lei: predição é profundidade de hazard de controle, não IPC mágico no Dispositivo Vivo.",
    reward: "Preditor de desvio cristaliza",
  },
};

const REWARD_PT: Record<string, string> = {
  "sf.stall-tax": "Lâmpada de imposto de stall desbloqueada",
  "sf.add-w4": "Soma de 4 bits desbloqueada",
  "sf.add2": "Somador ripple desbloqueado",
  "sf.alu-bit": "Fatia de ALU desbloqueada",
  "sf.alu-or": "Mux da ALU desbloqueado",
  "sf.alu-w4": "ALU de 4 bits desbloqueada",
  "sf.alu-w8": "ALU de 8 bits desbloqueada",
  "sf.and": "Porta AND cristaliza",
  "sf.blink": "Inversor cristaliza",
  "sf.branch-pc": "Próx.-PC de branch desbloqueado",
  "sf.cache-hit": "Intuição de cache desbloqueada",
  "sf.cla-idea": "Intuição de CLA desbloqueada",
  "sf.cmos-inv": "Inversor CMOS aberto",
  "sf.cmos-nand": "Célula NAND compreendida",
  "sf.cmp-eq": "Comparador desbloqueado",
  "sf.cmp-gt": "Flag GT desbloqueada",
  "sf.code-and": "Blocos de função desbloqueados",
  "sf.counter2": "Contador desbloqueado",
  "sf.counter4": "Contador de 4 bits desbloqueado",
  "sf.cpi-reflect": "Intuição de CPI desbloqueada",
  "sf.datapath1": "Mapa de ciclo único desbloqueado",
  "sf.dec24": "Decodificador desbloqueado",
  "sf.edge-rise": "Detector de borda desbloqueado",
  "sf.fp-order": "Intuição de compare float desbloqueada",
  "sf.fsm-door": "Estado é necessário",
  "sf.fsm-toggle": "Pulso de FSM desbloqueado",
  "sf.full-add": "Somador completo cristaliza",
  "sf.gate1-boss": "Chefe Gate-1 concluído",
  "sf.gray2": "Contador Gray desbloqueado",
  "sf.half-add": "Meio-somador cristaliza",
  "sf.handshake": "Handshake desbloqueado",
  "sf.jk-ff": "JK desbloqueado",
  "sf.kmap2": "Mapa-K desbloqueado",
  "sf.mem-bit": "Célula de memória desbloqueada",
  "sf.meta-sync": "Intuição de sincronizador desbloqueada",
  "sf.mutex-light": "Monitor de mutex desbloqueado",
  "sf.mux21": "Seletor de caminho de dados desbloqueado",
  "sf.or-static": "OR estático certificado",
  "sf.path-synth": "Síntese de caminho concluída",
  "sf.pipe-hazard": "Alfabetização de riscos desbloqueada",
  "sf.pla-sop": "Cobertura PLA desbloqueada",
  "sf.pri-enc": "Prioridade desbloqueada",
  "sf.reg-hold": "Estado cristaliza",
  "sf.reg-w4": "Banco de regs de 4 slots desbloqueado",
  "sf.regfile2": "Banco de regs desbloqueado",
  "sf.ring3": "Contador em anel desbloqueado",
  "sf.rom-lut": "Letramento de ROM desbloqueado",
  "sf.rv-decode": "Faixa de decode RV",
  "sf.rv-explain": "Eixo RV explicado",
  "sf.rv32i-build": "Construtor RV32I desbloqueado",
  "sf.rv32i-sum": "Degrau do core cristaliza",
  "sf.seq-10": "Detector de sequência desbloqueado",
  "sf.setup-hold": "Contrato de timing certificado",
  "sf.setup-live": "Janela de captura sentida",
  "sf.shift-reg": "Cadeia de deslocamento desbloqueada",
  "sf.shift2": "Mux de shift desbloqueado",
  "sf.sr-nor": "Latch SR desbloqueado",
  "sf.timing-delay": "Intuição de atraso desbloqueada",
  "sf.traffic": "Codificador de semáforo desbloqueado",
  "sf.uart-shift": "Shift UART desbloqueado",
  "sf.voltage": "Abstração certificada",
  "sf.x86-micro": "Humildade do decode x86",
};

const EN: Record<string, Partial<MissionCopy>> = {
  "sf.add-w4": {
    desire: "Add two nibbles — Sum and carry out — on the Living Device.",
    blurb: "Width arc arithmetic — extend the 2-bit adder on the Living Device.",
  },
  "sf.add2": {
    desire: "Add two 2-bit numbers — Sum and carry out — on the Living Device.",
    blurb: "Arithmetic spine before CLA on the Living Device.",
  },
  "sf.alu-bit": {
    desire: "One bit of the machine: add or pass B, selected by OP — on the Living Device.",
    blurb: "Datapath heart — XOR + mux under budget on the Living Device.",
  },
  "sf.alu-or": {
    desire: "OP chooses the function — the ALU mux story — on the Living Device.",
    blurb: "Two function units + 2:1 mux — classic 1-bit ALU slice on the Living Device.",
  },
  "sf.alu-w4": {
    desire: "OP picks XOR vs OR on a nibble — four bits, one control — on the Living Device.",
    blurb: "Width arc: the 1-bit ALU becomes a bus on the Living Device.",
  },
  "sf.alu-w8": {
    desire: "Same OP story on a byte — still one control bit — on the Living Device.",
    blurb: "Transfer check: width is parameterization on the Living Device.",
  },
  "sf.and": {
    desire: "The door opens only when two keys are turned — on the Living Device.",
    blurb: "Conjunction as a rule the world can feel on the Living Device.",
  },
  "sf.blink": {
    desire: "A button should make a lamp do the opposite — watch the Living Device.",
    blurb: "Wire an inverter into the LED. Feel causality on the Living Device.",
  },
  "sf.branch-pc": {
    desire: "Taken branch steers PC to the target; otherwise fall through — on the Living Device.",
    blurb: "The mux every pipeline later fights over on the Living Device.",
  },
  "sf.cache-hit": {
    desire:
      "The CPU asked for an address — did the line match?; Living Device stays dark on this closed-tool desk.",
    blurb:
      "Cache is just compare + mux — MIT memory hierarchy opener — Living Device offline on purpose.",
  },
  "sf.cla-idea": {
    desire:
      "Ripple carry is simple — and slow. Name the faster idea; Living Device stays dark on this closed-tool desk.",
    blurb:
      "MIT arithmetic speed story without full CLA schematic — Living Device offline on purpose.",
  },
  "sf.cmos-inv": {
    desire: "The NOT gate is a sealed chip — open it to the silicon story — on the Living Device.",
    blurb: "Detail is inside the part. pMOS up, nMOS down on the Living Device.",
  },
  "sf.cmos-nand": {
    desire:
      "NAND is the universal brick — see series nMOS and parallel pMOS — on the Living Device.",
    blurb: "Series pull-down, parallel pull-up on the Living Device.",
  },
  "sf.cmp-eq": {
    desire: "EQ is 1 only when A and B match — on the Living Device.",
    blurb: "Compare is everywhere in branch logic on the Living Device.",
  },
  "sf.cmp-gt": {
    desire: "GT is 1 only when A is 1 and B is 0 — on the Living Device.",
    blurb: "Unsigned magnitude — ALU flag cousin on the Living Device.",
  },
  "sf.code-and": {
    desire: "Stop redrawing the same rule — write the function once — on the Living Device.",
    blurb: "Ports follow the def. Edit code → pins move on the Living Device.",
  },
  "sf.counter2": {
    desire: "Each rising clock advances a 2-bit binary count — on the Living Device.",
    blurb: "The heartbeat of digital time on the Living Device.",
  },
  "sf.counter4": {
    desire: "Build a counter that remembers its count and can be reused in the next stages.",
    blurb: "Each bit toggles when all lower bits were 1 before the rising edge.",
  },
  "sf.cpi-reflect": {
    desire:
      "You named the stall — now connect it to cycles per instruction; Living Device stays dark on this closed-tool desk.",
    blurb:
      "Lab 6 debrief — performance is a first-class digital outcome — Living Device offline on purpose.",
  },
  "sf.datapath1": {
    desire:
      "Name the stages even when the clock is one long beat; Living Device stays dark on this closed-tool desk.",
    blurb: "Before pipelining — understand the whole path — Living Device offline on purpose.",
  },
  "sf.dec24": {
    desire: "Address AB lights exactly one of four lines — on the Living Device.",
    blurb: "Memory chip select starts as a decoder on the Living Device.",
  },
  "sf.edge-rise": {
    desire: "A single-cycle pulse when A rises — not while A stays high — on the Living Device.",
    blurb: "Edge, not level — the other half of sequence work on the Living Device.",
  },
  "sf.fp-order": {
    desire:
      "Integer magnitude order is not IEEE order — especially around sign and NaN; Living Device stays dark on this closed-tool desk.",
    blurb:
      "MIT numerical methods meets digital — bitfields before FPU — Living Device offline on purpose.",
  },
  "sf.fsm-door": {
    desire:
      "A door unlocks only after the secret pattern — history matters; Living Device stays dark on this closed-tool desk.",
    blurb: "State is the resource combinational logic lacks — Living Device offline on purpose.",
  },
  "sf.fsm-toggle": {
    desire: "Each rising enable, the bit flips — state is the previous Q — on the Living Device.",
    blurb: "Smallest interesting FSM on the board on the Living Device.",
  },
  "sf.full-add": {
    desire: "Three bits in — sum and carry out. The ALU's first real slice — on the Living Device.",
    blurb: "Living arithmetic — half adder was the warmup on the Living Device.",
  },
  "sf.gate1-boss": {
    desire:
      "Climate policy on the board, then offline design review — living then static; Living Device stays dark on this closed-tool desk.",
    blurb:
      "Multi-domain boss: Boolean policy, CMOS inverter, register hold, then Blueprint Desk — Living Device offline on purpose.",
  },
  "sf.gray2": {
    desire: "Count 00→01→11→10→00 — one bit flip per edge — on the Living Device.",
    blurb: "Binary counters glitch multi-bit; Gray is the lab-safe walk on the Living Device.",
  },
  "sf.half-add": {
    desire: "The score counter needs a one-bit sum and carry — on the Living Device.",
    blurb: "The ALU atom on the Living Device.",
  },
  "sf.handshake": {
    desire:
      "A producer and consumer need a contract — not just a wire; Living Device stays dark on this closed-tool desk.",
    blurb: "MIT-style interconnect hygiene before SoC labs — Living Device offline on purpose.",
  },
  "sf.jk-ff": {
    desire: "One cell that can set, reset, hold, or toggle on the clock — on the Living Device.",
    blurb: "The universal edge-triggered bit on the Living Device.",
  },
  "sf.kmap2": {
    desire:
      "Four minterms want fewer gates — group them; Living Device stays dark on this closed-tool desk.",
    blurb:
      "Classic MIT boolean simplification before SOP wall-clock grind — Living Device offline on purpose.",
  },
  "sf.mem-bit": {
    desire: "Store a bit when WE is high; hold when WE is low — on the Living Device.",
    blurb: "Register file cell — the heart of memory write on the Living Device.",
  },
  "sf.meta-sync": {
    desire:
      "An async button into one FF can go metastable — name the fix; Living Device stays dark on this closed-tool desk.",
    blurb:
      "Every MIT lab that crosses clock domains hits this eventually — Living Device offline on purpose.",
  },
  "sf.mutex-light": {
    desire: "Exactly one of G/Y/R may be hot — flag SAFE — on the Living Device.",
    blurb: "FSM safety monitor — MIT lab mutual exclusion on the Living Device.",
  },
  "sf.mux21": {
    desire: "Two data lanes, one select — route the right bit to Y — on the Living Device.",
    blurb: "Select is the heart of datapaths on the Living Device.",
  },
  "sf.or-static": {
    desire:
      "Design review — tools offline. Approve the OR policy; Living Device stays dark on this closed-tool desk.",
    blurb:
      "No live values. Prove you can think without the animation — Living Device offline on purpose.",
  },
  "sf.path-synth": {
    desire:
      "Before you leave the path — prove you can connect the dots; Living Device stays dark on this closed-tool desk.",
    blurb: "End-of-path oral without the sim — Living Device offline on purpose.",
  },
  "sf.pipe-hazard": {
    desire:
      "Pipe5 ran load-use and CPI rose — name the stall; Living Device stays dark on this closed-tool desk.",
    blurb: "Pipeline intuition tied to Core lab CPI — Living Device offline on purpose.",
  },
  "sf.pla-sop": {
    desire: "Three inputs — Y is 1 when at least two are 1 — on the Living Device.",
    blurb: "ROM/PLA thinking: enumerate product terms, OR the covers on the Living Device.",
  },
  "sf.pri-enc": {
    desire:
      "Two requests — A beats B. Report which line and if any request is active — on the Living Device.",
    blurb: "Interrupt controllers start here on the Living Device.",
  },
  "sf.reg-hold": {
    desire:
      "Y must remember D after CLK falls — combinational alone forgets — on the Living Device.",
    blurb: "Register as state — first sequential beat on the Living Device.",
  },
  "sf.reg-w4": {
    desire: "Two address bits pick which of four 1-bit cells to write/read — on the Living Device.",
    blurb:
      "Width arc storage — address space grows before bit width of each word on the Living Device.",
  },
  "sf.regfile2": {
    desire: "Write D into slot SEL; always read the selected slot — on the Living Device.",
    blurb: "The ID/WB heart of every CPU datapath on the Living Device.",
  },
  "sf.ring3": {
    desire: "A single hot token walks Q0→Q1→Q2→Q0 on each edge — on the Living Device.",
    blurb: "Timing and sequencing without binary weight on the Living Device.",
  },
  "sf.rom-lut": {
    desire: "A tiny table maps address AB to data Y — pure function memory — on the Living Device.",
    blurb: "Memory without clocks — the other half of computers on the Living Device.",
  },
  "sf.rv-decode": {
    desire: "Two funct bits pick ADD vs OR style ops on a toy slice — on the Living Device.",
    blurb: "RISC-V path — decode selects ALU op on the Living Device.",
  },
  "sf.rv-explain": {
    desire:
      "You assembled blocks — now defend the dataflow in words; Living Device stays dark on this closed-tool desk.",
    blurb:
      "BUILD track debrief — MIT oral without claiming full silicon — Living Device offline on purpose.",
  },
  "sf.rv32i-build": {
    desire:
      "Wire a labeled single-cycle spine on the board, then prove a program runs — on the Living Device.",
    blurb: "BUILD track — assemble & connect (not a full gate-level core) on the Living Device.",
  },
  "sf.rv32i-sum": {
    desire:
      "The pocket computer needs x5 = 1+2+3 — run it on the core, not on paper — on the Living Device.",
    blurb: "RUN track — program proof on the teaching core on the Living Device.",
  },
  "sf.seq-10": {
    desire: "Unlock only after bits 1 then 0 — history decides Y — on the Living Device.",
    blurb: "Smallest useful FSM beyond toggle on the Living Device.",
  },
  "sf.setup-hold": {
    desire:
      "Clocks don't forgive — data must arrive and stay; Living Device stays dark on this closed-tool desk.",
    blurb: "Timing contract — MIT 6.1910 staple — Living Device offline on purpose.",
  },
  "sf.setup-live": {
    desire:
      "Data must be ready before the edge — after capture, Q holds even if D moves while CLK stays high — on the Living Device.",
    blurb: "Living setup/hold intuition on a real FF on the Living Device.",
  },
  "sf.shift-reg": {
    desire: "On each rising clock, the bit moves D→Q0→Q1 — on the Living Device.",
    blurb: "Serial-in state — foundation of SPI and pipelines on the Living Device.",
  },
  "sf.shift2": {
    desire: "S chooses pass-through vs shift left (zero fill) — on the Living Device.",
    blurb: "Tiny barrel: mux each output bit on the Living Device.",
  },
  "sf.sr-nor": {
    desire: "Set and reset a bit with cross-coupled NORs — no clock edge — on the Living Device.",
    blurb: "The original memory cell on the Living Device.",
  },
  "sf.timing-delay": {
    desire:
      "A real inverter takes time — contamination delay before Y moves — on the Living Device.",
    blurb: "Transport delay — MIT timing intuition without full STA on the Living Device.",
  },
  "sf.traffic": {
    desire:
      "A 2-bit phase counter should light G, then Y, then R — never two greens — on the Living Device.",
    blurb: "FSM outputs as decoded colors — classic MIT lab flavor on the Living Device.",
  },
  "sf.uart-shift": {
    desire:
      "Each baud sample clocks the next serial bit deeper into the chain — on the Living Device.",
    blurb: "The sampler behind every UART RX — start with the chain on the Living Device.",
  },
  "sf.voltage": {
    desire:
      "Sensors spit messy voltages — when is a level a legal 0 or 1?; Living Device stays dark on this closed-tool desk.",
    blurb: "Digital abstraction is a contract between modules — Living Device offline on purpose.",
  },
  "sf.x86-micro": {
    desire:
      "x86 looks complex — split CISC into simple ops; Living Device stays dark on this closed-tool desk.",
    blurb: "x86 path — decode cost intuition — Living Device offline on purpose.",
  },
};

export function missionCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base: { title?: string; desire?: string; goal?: string; blurb?: string; reward?: string },
): MissionCopy {
  const b: MissionCopy = {
    title: base.title ?? id ?? "",
    desire: base.desire ?? "",
    goal: base.goal ?? "",
    blurb: base.blurb ?? "",
    reward: base.reward ?? "",
  };
  if (!id) return presentMissionCopy(b);
  if (locale === "pt-BR") {
    const o = PT[id];
    if (!o) return presentMissionCopy(b);
    let desire = o.desire || b.desire;
    let blurb = o.blurb || b.blurb;
    const text = `${desire} ${blurb}`;
    const closed =
      /offline|estático|esqueleto|sem simulação|ferramenta fechada|apagado/i.test(text) ||
      /static|offline|blueprint/i.test(`${b.desire} ${b.blurb}`);
    if (!/Dispositivo Vivo/i.test(text)) {
      if (closed) {
        if (desire && !/Dispositivo Vivo/i.test(desire))
          desire = `${desire.replace(/[.\s]+$/, "")} — Dispositivo Vivo apagado de propósito.`;
        else if (blurb && !/Dispositivo Vivo/i.test(blurb))
          blurb = `${blurb.replace(/[.\s]+$/, "")} — Dispositivo Vivo apagado de propósito.`;
      } else {
        if (desire && !/Dispositivo Vivo/i.test(desire))
          desire = `${desire.replace(/[.\s]+$/, "")} — no Dispositivo Vivo.`;
        else if (blurb && !/Dispositivo Vivo/i.test(blurb))
          blurb = `${blurb.replace(/[.\s]+$/, "")} no Dispositivo Vivo.`;
      }
    }
    const ptCopy: MissionCopy = {
      title: o.title || b.title,
      desire,
      goal: o.goal || b.goal,
      blurb,
    };
    const reward = (o as MissionCopy).reward || REWARD_PT[id] || b.reward;
    if (reward !== undefined) ptCopy.reward = reward;
    return presentMissionCopy(ptCopy);
  }
  const en = EN[id];
  if (!en) return presentMissionCopy(b);
  const enCopy: MissionCopy = {
    title: b.title,
    desire: en.desire || b.desire,
    goal: b.goal,
    blurb: en.blurb || b.blurb,
  };
  if (b.reward !== undefined) enCopy.reward = b.reward;
  return presentMissionCopy(enCopy);
}

const HINT_PT: Record<string, string> = {
  "sf.add-w4": "Lei: ripple S3..S0 + Cout. Soma 4 bits: edite CODE para a soma nibble completa.",
  "sf.add2": "Lei: ripple Soma/Cout. Soma 2 bits: edite CODE (ou portas) para S1S0 e Cout.",
  "sf.alu-bit":
    "Lei: OP escolhe o caminho. XOR no bit de soma; MUX2 seleciona B quando OP=1 senão A⊕B.",
  "sf.alu-or": "Lei: Y = OP ? (A∨B) : (A⊕B). XOR e OR em paralelo, depois MUX2 (select OP).",
  "sf.alu-w4": "Lei: OP escolhe XOR vs OR por bit. ALU 4 bits: edite CODE na largura nibble.",
  "sf.alu-w8":
    "Lei: a mesma história de OP na largura byte. ALU 8 bits: edite CODE — XOR vs OR por bit.",
  "sf.and":
    "Lei: Y = A∧B. Portas → AND entre A/B e Y. Ligue pino a pino (W), depois trave a previsão.",
  "sf.blink": "Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y — depois alterne A.",
  "sf.not": "Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y — depois alterne A.",
  "sf.inverter": "Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y — depois alterne A.",
  "sf.branch-pc": "Lei: Próx.-PC = TAKEN?TGT:PC+4. MUX2 escolhe TGT vs PC+4 em TAKEN.",
  "sf.cache-hit": "Lei: hit = tag igual ∧ valid. Miss precisa buscar e reencher (ou stall).",
  "sf.cla-idea": "Lei: G=A∧B, P=A⊕B. Lookahead de vai-um encurta o path ripple.",
  "sf.cmos-inv":
    "Lei: CMOS complementar — pMOS sobe, nMOS desce. Clique duplo no NOT → nomeie caminhos, trave previsão + Teste.",
  "sf.cmos-nand": "Lei: NAND = nMOS em série, pMOS em paralelo. Y=0 só quando A=B=1.",
  "sf.cmp-eq": "Lei: Y=1 sse A==B. Coloque XNOR (ou XOR→NOT) entre A/B e Y.",
  "sf.cmp-gt": "Lei: Y = A∧¬B. Maior-que 1-bit — AND + NOT em B.",
  "sf.code-and": "Código: mude y = a para y = a and b. Portas ficam ligadas — prove a tabela.",
  "sf.counter2":
    "Lei: binário +1 a cada borda. Dois regs, D0=NOT Q0, D1=Q0 XOR Q1, CLK compartilhado.",
  "sf.counter4":
    "Lei: bit k alterna quando inferiores são 1. Quatro regs no CLK — contagem nibble.",
  "sf.cpi-reflect":
    "Esqueleto: fração de pausa sobe CPI; encaminhamento + bolha residual de load-use.",
  "sf.datapath1": "Esqueleto: nomeie trabalhos IF/ID/EX/MEM/WB e por que clock ≥ caminho crítico.",
  "sf.dec24": "Lei: decode one-hot. Y0=¬A¬B, Y1=A¬B, Y2=¬A B, Y3=A B — exatamente uma lâmpada.",
  "sf.edge-rise":
    "Lei: borda de subida ≠ nível. Atrase A num REGISTRADOR; Y = A AND NOT prev no mesmo ciclo.",
  "sf.first-light": "Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y — depois alterne A.",
  "sf.fp-order":
    "Lei: ordem float ≠ ordem inteira. Papéis sinal/exp/frac — NaN e −0 são armadilhas clássicas.",
  "sf.fsm-door":
    "Lei: Y(A) combinacional não tem memória. Porta precisa de estado (registrador/latch).",
  "sf.fsm-toggle":
    "Lei: Q⁺ = T⊕Q. T-FF: XOR(T,Q) no D do REGISTRADOR, CLK na borda — Q alterna quando T=1.",
  "sf.full-add":
    "Lei: Soma=A⊕B⊕Cin, Cout=maioria. Dois meio-somadores — XOR/XOR para Soma, AND/AND+OR para Cout.",
  "sf.gate1-boss":
    "Lei: NAND = NOT(A∧B). Chefe vivo: monte NAND (ou AND→NOT). Limpe a verdade, depois o final estático na Mesa.",
  "sf.gray2": "Lei: só um bit muda por borda. Dois regs + NOT para caminhada Gray.",
  "sf.half-add": "Lei: Soma=A⊕B, Vai=A∧B. XOR→Soma e AND→Vai; ambas as portas compartilham A e B.",
  "sf.handshake": "Esqueleto: transferência = ready∧valid; a contrapressão trava o produtor.",
  "sf.jk-ff": "Lei: Q⁺ = J¬Q + ¬K Q. JK no D do REGISTRADOR no CLK — célula universal.",
  "sf.kmap2": "Lei: cubra os 1s. Mapa-K 2 vars agrupa Y=A+B (OR de ANDs).",
  "sf.mem-bit": "Lei: Q⁺ = WE?Din:Q no CLK. Mux Din vs Q com WE, captura na borda.",
  "sf.meta-sync":
    "Lei: sincronizador de dois flops. O primeiro pode metastabilizar; o segundo amostra valor assentado.",
  "sf.mutex-light": "Lei: SAFE one-hot. Edite CODE para exatamente uma de G/Y/R acesa.",
  "sf.mux21": "Lei: Y = S?B:A. Coloque MUX2, ligue A/B/S e Y. S=0 escolhe A, S=1 escolhe B.",
  "sf.or-static": "Esqueleto: preencha notas OR e envie.",
  "sf.path-synth": "Esqueleto: ligue caminho mux/timing com um conserto de risco nomeado.",
  "sf.pipe-hazard":
    "Esqueleto: load-use precisa pausa/bolha; encaminhamento ajuda ALU; branch é controle.",
  "sf.pla-sop": "Lei: maioria Y=AB+AC+BC. Edite CODE ou portas — cobertura SOP.",
  "sf.pri-enc": "Lei: A vence B. Y1=A, Y0=¬A∧B, V=A∨B.",
  "sf.reg-hold":
    "Lei: Q⁺ = D na subida do CLK. Coloque REGISTRADOR: D e CLK in, Q out — segura entre bordas.",
  "sf.reg-w4":
    "Lei: decode SEL, escreve em WE∧CLK. RF 4 slots: quatro regs + árvore MUX em SEL1/SEL0.",
  "sf.regfile2":
    "Lei: porta de escrita + MUX de leitura. RF 2 slots: decode WE×SEL, hold-mux nos regs, MUX lê Q.",
  "sf.ring3": "Lei: token one-hot roda. Três regs Q0→Q1→Q2→Q0 a cada borda de subida.",
  "sf.rom-lut": "Lei: memória como função pura. LUT/ROM ou CODE y = a xor b.",
  "sf.rv-decode": "Lei: S escolhe OR vs XOR. Caminho de decode: XOR e OR sob MUX — S seleciona.",
  "sf.rv-explain":
    "Lei: fetch→decode→RF→ALU→DMEM→WB. Banco de regs escreve no WB quando rd é válido.",
  "sf.rv32i-build":
    "Lei: espinha PC→IMEM→banco de regs→ALU→DMEM→WB. Ligue o caminho rotulado + A→BUF→Y; lab central Soma 1..3.",
  "sf.rv32i-sum":
    "Lei: x5=6 prova o caminho. Core lab: Arch → Core lab, rode Soma 1..3 (fábrica RV32I opcional).",
  "sf.seq-10":
    "Lei: detectar 1→0. Amostrar A no REGISTRADOR; Y = prev AND NOT A (borda de descida).",
  "sf.setup-hold":
    "Lei: período ≥ clk→q + lógica_máx + setup; hold vs contaminação. Mesa de timing — nomeie os dois limites.",
  "sf.setup-live": "Lei: cumpra setup/hold no flop. Coloque REGISTRADOR, D e CLK in, Q out.",
  "sf.shift-reg":
    "Lei: cadeia D→Q a cada borda. Dois registradores D→r0→r1, CLK compartilhado. Rótulos r0/r1 ou Q0/Q1.",
  "sf.shift2": "Lei: shift esquerdo vs passa. NOT/AND/MUX escolhem passa vs {A0,0}.",
  "sf.sr-nor": "Lei: S seta, R reseta; proíba SR=11. Dois NORs cruzados — hold é 00.",
  "sf.timing-delay":
    "Lei: atraso de transporte ≠ lógica. NOT entre A e Y; Teste amostra antes/depois do delay.",
  "sf.traffic": "Lei: lâmpadas one-hot do estado. G=¬Q1¬Q0, Y=¬Q1 Q0, R=Q1 — nunca dois verdes.",
  "sf.uart-shift": "Lei: serial desloca a cada CLK. SI→Q0→Q1→Q2.",
  "sf.voltage": "Lei: 0 válido abaixo de VOL; faixa inválida; composição precisa VOH ≥ VIH.",
  "sf.x86-micro":
    "Lei: decode de comprimento variável precisa de mais estado no front-end que RV fixo de 32 bits.",
};

function withLivingDeviceHint(message: string, locale: LocaleId): string {
  if (!message) return message;
  const closed = /Blueprint|static|offline|esqueleto|estático|sem sim|closed-tool|Mesa de/i.test(
    message,
  );
  if (closed) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(message))
        return `${message.replace(/[.\s]+$/, "")} · Dispositivo Vivo apagado de propósito`;
    } else if (!/Living Device/i.test(message)) {
      return `${message.replace(/[.\s]+$/, "")} · Living Device dark on purpose`;
    }
    return message;
  }
  if (locale === "pt-BR") {
    if (!/Dispositivo Vivo/i.test(message))
      return `${message.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
  } else if (!/Living Device/i.test(message)) {
    return `${message.replace(/[.\s]+$/, "")} · Living Device`;
  }
  return message;
}

export function scaffoldHintCopy(
  id: string | null | undefined,
  locale: LocaleId,
  fallback: string,
): string {
  const scoreStage = scoreMachineStage(id);
  if (scoreStage) return teachingCopy(withLivingDeviceHint(scoreStage.hint[locale], locale));
  const authored =
    locale === "pt-BR" && id && HINT_PT[id]
      ? withLivingDeviceHint(HINT_PT[id]!, locale)
      : withLivingDeviceHint(fallback, locale);
  return teachingCopy(authored);
}

/** Test helper — covered mission ids in PT overlay. */

export function missionCopyCoverageIds(): string[] {
  return Object.keys(PT);
}

export function scaffoldHintCoverageIds(): string[] {
  return Object.keys(HINT_PT);
}
