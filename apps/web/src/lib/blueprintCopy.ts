/** Locale overlays for blueprint desk prompts (static MIT reviews). */
import type { LocaleId } from "./i18n";

export type BlueprintCopy = { prompt: string; hint?: string };

const PT: Record<string, BlueprintCopy> = {
  "sf.stall-tax": {
    prompt: "CPI ≈ 1 + fração de stall. EXTRA = LU OR BR — por quê?",
    hint: "Impostos se somam.",
  },

  "sf.wb-mux": {
    prompt:
      "Writeback single-cycle: WD = MEMTOREG ? MEM : ALU. Quando MEMTOREG=1? Por que o caminho de memória ainda limita o clock?",
    hint: "Loads; período ≥ caminho mais lento.",
  },

  "sf.or-cover": {
    prompt:
      "Verdade Y=1 para AB em {01,10,11}. Por que Y=A∨B basta? Quantos produtos você evitou vs três mintermos?",
    hint: "Um OR; off só em 00.",
  },

  "sf.two-ff": {
    prompt:
      "Sincronizador de dois flops: por que dois registradores em série no clock de destino? O que o primeiro arrisca e o que o segundo compra (MTBF)?",
    hint: "Primeiro pode metaestabilizar; segundo amostra após resolver.",
  },

  "sf.tag-hit": {
    prompt:
      "Hit direct-mapped: o que se compara (tag)? Por que bit valid? No miss, o que acontece antes de servir a CPU?",
    hint: "Tag+valid; miss busca bloco.",
  },

  "sf.ready-valid": {
    prompt: "Ready/valid: quando ocorre transferência? Quem segura dados sob contrapressão?",
    hint: "Transfere com ready∧valid; produtor segura se ready cair.",
  },

  "sf.load-use-stall": {
    prompt:
      "Interlock load-use: BUBBLE = LOAD AND USE. Por que forward EX/MEM conserta ALU-ALU mas nem sempre lw→add? O que a bolha insere?",
    hint: "Load chega em MEM; USE na próxima EX; bolha = NOP/interlock.",
  },

  "sf.forward-mux": {
    prompt:
      "Mux de forward: Y = FWD ? EX : RF. Quando FWD=1 após ALU alimentando a próxima instrução? O que ainda precisa de bolha no load-use?",
    hint: "Forward = bypass antes do WB; load-use ainda pode bolhar.",
  },

  "sf.and": {
    prompt:
      "Preencha Y para (A,B)=(1,0) no papel. Qual único flip de entrada liga Y a partir desse estado?",
    hint: "Y é 1 só quando ambas entradas são 1.",
  },
  "sf.blink": {
    prompt: "Sem rodar simulador: se A é 1, qual é Y num inversor? Em uma frase, por quê?",
    hint: "Y é o complemento de A.",
  },
  "sf.cache-hit": {
    prompt:
      "Cache direct-mapped: o que se compara (tag)? Por que bit valid? Num miss, o que acontece antes de servir a CPU?",
    hint: "Tag+valid; miss busca bloco.",
  },
  "sf.cla-idea": {
    prompt: "Para o bit i, defina Gi e Pi. Por que CLA calcula Cout mais rápido que ripple?",
    hint: "Gi=Ai Bi; Pi=Ai⊕Bi; árvore em vez de ripple.",
  },
  "sf.cmos-inv": {
    prompt:
      "Para um inversor CMOS estático: qual device está on quando A=1? Qual é Y? Por que a rede deve ser inversora?",
    hint: "nMOS on puxa Y a 0; rede unitária CMOS é inversora.",
  },
  "sf.cmos-nand": {
    prompt:
      "Por que AND não pode ser uma única porta CMOS estática? Como se obtém AND a partir de NAND?",
    hint: "AND = NAND + inversor.",
  },
  "sf.code-and": {
    prompt:
      "Se um bloco de código é def f(a,b,c)->(y,z), quantos pinos de entrada e de saída aparecem?",
    hint: "3 entradas, 2 saídas — portas seguem a assinatura.",
  },
  "sf.cpi-reflect": {
    prompt:
      "Se a cada 5 instruções há load-use com uma bolha, o que acontece com o CPI vs 1,0 ideal? Cite uma mitigação.",
    hint: "CPI ≈ 1 + taxa_de_pausa. Encaminhamento ajuda; load-use ainda pode bolhar.",
  },
  "sf.datapath1": {
    prompt:
      "CPU de ciclo único estilo MIPS: o que IF busca? Onde leem registradores? O que EX calcula? Por que o clock cobre o pior caminho?",
    hint: "IF=imem[PC]; caminho longo manda no clock.",
  },
  "sf.fp-order": {
    prompt:
      "Em IEEE-754 binary32: o que codificam sinal, expoente e fração? Por que comparar bits como inteiro signed erra a ordem?",
    hint: "Expoente viesado; NaN unordered; −0/+0.",
  },
  "sf.fsm-door": {
    prompt:
      "Uma trava deve abrir só depois dos bits 1 então 0 em A. Por que uma tabela verdade A→Y não basta? O que o estado adiciona?",
    hint: "Combinacional não lembra o passado; estado carrega história.",
  },
  "sf.gate1-boss": {
    prompt:
      "FINAL ESTÁTICO — sem simulação. 1) De Morgan: reescreva NOT(A AND B). 2) FETs do NAND2 CMOS estático? 3) Por que segurar Y entre ciclos precisa de registrador? 4) Se VOL=0.5 e VIH=3.5, VOH=3.0 é legal?",
    hint: "¬(A∧B)=¬A∨¬B; 4 FETs; registrador=estado; VOH<VIH ilegal.",
  },
  "sf.half-add": {
    prompt:
      "Para A=1,B=1: Soma=? Carry/vai-um=? Por que Soma e Carry/vai-um nunca podem ser ambos 1 num meio-somador?",
    hint: "Soma=A⊕B, Carry/vai-um=A∧B.",
  },
  "sf.handshake": {
    prompt: "Num handshake ready/valid: quando ocorre transferência? Quem trava sob contrapressão?",
    hint: "Transfere quando ready∧valid; produtor segura dados se ready cair.",
  },
  "sf.kmap2": {
    prompt:
      "Verdade: Y=1 para AB em {01,10,11}. Descreva o K-map 2-var. Quais células agrupam? Que expressão sai?",
    hint: "Grupos dão Y=A+B.",
  },
  "sf.meta-sync": {
    prompt:
      "O que é metaestabilidade num FF? Por que violar setup/hold aumenta a chance? Como dois flops ajudam?",
    hint: "Segundo FF amostra após resolução; MTBF sobe.",
  },
  "sf.or-static": {
    prompt:
      "Complete mentalmente a tabela OR. Quando Y=0? Dê o dual de De Morgan de OR com NOT e AND.",
    hint: "Y=0 só se A=B=0. A∨B = ¬(¬A ∧ ¬B).",
  },
  "sf.path-synth": {
    prompt:
      "1) Como mux implementa seleção de operação da ALU? 2) Tmin ≥ t_clk-q + t_pd + t_setup. 3) Nomeie um risco e um conserto.",
    hint: "Estrutura, timing, pipeline.",
  },
  "sf.pipe-hazard": {
    prompt:
      "lw x1,0(x2); add x3,x1,x4 em pipe 5 estágios sem bypass. Por que pausa? O que o encaminhamento conserta?",
    hint: "Load chega em MEM; EX precisa antes.",
  },
  "sf.rv-explain": {
    prompt:
      "No esqueleto: o que o PC endereça? O que a IMEM devolve? Qual estágio lê o banco de regs? Quando escreve?",
    hint: "Fetch→decode/read→execute→memory→writeback.",
  },
  "sf.setup-hold": {
    prompt:
      "FF: t_setup=80ps, t_hold=25ps, t_clk-q=40ps. Lógica 100–300ps. (1) Período mín? (2) Hold ok se t_cd=20ps?",
    hint: "Tmin ≥ clk-q + pdmax + setup; hold vs contaminação.",
  },
  "sf.voltage": {
    prompt:
      "Se VOL máx=0,5V e VOH mín=4,0V, 0,4V é um 0 válido? 2,0V é válido? Um driver com VOH=3,5V pode dirigir um receptor com VIH mín=4,0V?",
    hint: "0 válido abaixo de VOL; inválido entre limiares; VOH ≥ VIH.",
  },
  "sf.x86-micro": {
    prompt:
      "Por que decode x86 é mais difícil que RV32I? Mencione comprimento, prefixos e micro-ops.",
    hint: "RV 32-bit fixo; x86 precisa length decoder.",
  },

  "sf.alu-bit": {
    prompt:
      "Uma fatia de ALU pode calcular SOMA=A⊕B ou repassar B. Em uma frase cada: (1) o que OP seleciona, (2) por que um mux após o XOR basta nesta fatia, (3) o que uma ALU mais larga reutiliza.",
    hint: "OP escolhe caminho; mux após XOR; fatias se repetem na largura.",
  },
  "sf.rv-decode": {
    prompt:
      "Lanes de opcode RV32I vs um monte de portas: nomeie os campos que guiam enables de ALU/RF/DMEM, e um erro de decode que corrompe o WB em silêncio.",
    hint: "opcode/funct/rd/rs/imm → controles; WB enable errado corrompe regs.",
  },
  "sf.rv32i-sum": {
    prompt:
      "Lab central Soma 1..3 termina com x5=6. Explique o loop: quais regs guardam a soma e a contagem, e o que faria x5 errado se WB estivesse desligado.",
    hint: "Soma e contador em regs; sem WB a soma não grava.",
  },

  "sf.mux21": {
    prompt:
      "Um mux 2:1 escolhe A quando S=0 e B quando S=1. Sem desenhar portas: (1) escreva Y como expressão booleana, (2) o que falha se S flutuar, (3) cite um lugar onde a CPU usa mux.",
    hint: "Y=(¬S∧A)∨(S∧B); S flutuante → X; PC/ALU/WB usam mux.",
  },
  "sf.full-add": {
    prompt:
      "Somador completo: Soma=A⊕B⊕Cin, Cout=maioria(A,B,Cin). Em uma frase cada: por que dois XORs para Soma e como Cout se liga aos carries do meio-somador.",
    hint: "Dois meio-somadores + OR no carry; Soma é xor em cadeia.",
  },
  "sf.cmp-eq": {
    prompt:
      "Igualdade de bits A e B: por que XNOR (ou NOT de XOR) é a porta natural, e o que igualdade multi-bit faz com esses iguais por bit?",
    hint: "Y=¬(A⊕B); multi-bit AND de iguais.",
  },
  "sf.reg-hold": {
    prompt:
      "Um registrador amostra D na subida do CLK e depois segura Q. O que ainda vale para Q se D mudar com CLK=0? Por que isso importa em pipelines?",
    hint: "Q segura até a próxima borda; estágios isolam valores.",
  },
  "sf.sr-nor": {
    prompt:
      "Latch SR NOR cruzado: qual entrada força Q=1, qual força Q=0, e por que S=R=1 é proibido na forma NOR clássica?",
    hint: "S seta, R reseta; S=R=1 luta e quebra complementaridade.",
  },
  "sf.edge-rise": {
    prompt:
      "Detector de borda de subida: Y pulsa quando A sobe. Por que precisa de uma cópia atrasada de A, e que combinação de portas faz um pulso de um ciclo?",
    hint: "Reg atrasa A; Y=A∧¬prev.",
  },
  "sf.counter2": {
    prompt:
      "Contador binário de 2 bits: escreva equações de próximo estado para Q1Q0 (LSB alterna a cada borda; MSB quando LSB era 1). Por que um laço só combinacional não é contador?",
    hint: "D0=¬Q0; D1=Q0⊕Q1; precisa estado/clock.",
  },
  "sf.branch-pc": {
    prompt:
      "Mux de próximo PC: NEXT = TAKEN ? TGT : PC+4. Nomeie as duas fontes, o que TAKEN significa num branch, e uma razão pela qual erro de predição dói no CPI.",
    hint: "PC+4 vs alvo; TAKEN=branch tomado; flush/pausa sobe CPI.",
  },
  "sf.mutex-light": {
    prompt:
      "Verifique one-hot de lâmpadas: por que exatamente uma de G/Y/R deve estar acesa, e que teste booleano pega multi-hot ou todas apagadas com segurança?",
    hint: "Mutex: um termo true; some XOR/popcount==1.",
  },
  "sf.shift-reg": {
    prompt:
      "Dois registradores em série compartilham CLK: após uma borda de subida, para onde foi o bit que estava em D do primeiro? Após duas bordas?",
    hint: "1ª borda → Q0; 2ª → Q1; shift/pipeline.",
  },

  "sf.fsm-toggle": {
    prompt:
      "Flip-flop T: na subida do CLK, Q ← T⊕Q. Por que T=0 segura e T=1 alterna? Por que o XOR deve alimentar um registrador e não um laço só combinacional?",
    hint: "T=0 → Q; T=1 → ¬Q; estado precisa de clock.",
  },
  "sf.timing-delay": {
    prompt:
      "NOT com atraso: Y fica no valor antigo até o delay passar. O que uma sim de atraso zero esconde, e por que corridas de timing ligam para contamination delay?",
    hint: "Valor velho permanece; hold/race usam t_cd.",
  },
  "sf.alu-w4": {
    prompt:
      "Fatia ALU 4 bits: Y = OP ? (A|B) : (A^B). Como o desenho bit-sliced reutiliza o esquema de 1 bit, e que controle deve ser idêntico em todos os bits?",
    hint: "Mesmo OP em todas as fatias; XOR vs OR.",
  },
  "sf.add-w4": {
    prompt:
      "Somador ripple 4 bits: explique como Cout do bit i vira Cin do i+1 e por que o caminho crítico cresce com a largura. Nomeie uma ideia mais rápida.",
    hint: "Carry em cadeia; CLA/lookahead encurta.",
  },
  "sf.reg-w4": {
    prompt:
      "Banco de regs 4 slots de 1 bit: SEL escolhe o slot, WE+CLK escreve. O que se lê com WE=0, e por que o decode de SEL precisa ser seguro one-hot?",
    hint: "Leitura do slot SEL; write enable por slot.",
  },
  "sf.alu-w8": {
    prompt:
      "ALU 8 bits via CODE/bus: a mesma história de OP do 1 bit, em vetores. Que bugs só aparecem na largura (ordem de bits, conexões parciais)?",
    hint: "Endian/fatias; OP comum; buses completos.",
  },
  "sf.rv32i-build": {
    prompt:
      "Esqueleto PC→IMEM→RF→ALU→DMEM→WB: nomeie a função de cada estágio numa palavra e um fio que, se cortado, impede Sum 1..3 de gravar x5.",
    hint: "Fetch/decode/exec/mem/wb; WE/WB críticos.",
  },
  "sf.shift2": {
    prompt:
      "Shift left 2 bits por mux: Y = S ? {A0,0} : {A1,A0}. Por que shift por mux é comum em ALUs, e o que se perde na saída esquerda?",
    hint: "S escolhe caminho; LSB ganha 0; MSB sai.",
  },
  "sf.gray2": {
    prompt:
      "Contador Gray 2 bits: só um bit muda por passo. Por que isso ajuda interfaces assíncronas, e dê D0/D1 em termos de Q?",
    hint: "Um bit por transição; D0=¬Q1, D1=Q0 típico.",
  },
  "sf.pla-sop": {
    prompt: "Maioria em SOP: Y=AB+AC+BC. Por que PLA encaixa bem, e quantos produtos no mínimo?",
    hint: "Três produtos OR-ados; plano AND + plano OR.",
  },
  "sf.uart-shift": {
    prompt:
      "Shift estilo UART 3 bits: Q0←SI, Q1←Q0, Q2←Q1 a cada borda de subida. Após 3 bordas, onde está o primeiro bit amostrado? Por que amostrar no meio do bit em UARTs reais?",
    hint: "Primeiro bit chega em Q2; meio-bit evita borda.",
  },
  "sf.regfile2": {
    prompt:
      "Banco de regs 2 slots: WE+SEL+CLK escreve, Q lê SEL. Contraste com dois registradores independentes que sempre atualizam.",
    hint: "Só o slot SEL grava; leitura multiplexada.",
  },
  "sf.alu-or": {
    prompt:
      "Y=(A⊕B) se OP=0 senão (A∨B). Conte o controle: uma unidade de op, um select. Quando OR substituiria ADD numa ALU didática?",
    hint: "OP→mux; lógica vs aritmética.",
  },
  "sf.counter4": {
    prompt:
      "Contador 4 bits: como a cadeia de enable (alterna quando bits baixos são 1) generaliza o caso 2 bits? Por que não fazer gate de clock em cada bit sem cuidado?",
    hint: "T_i = AND dos bits baixos; skew/hazard.",
  },
  "sf.add2": {
    prompt:
      "Ripple 2 bits: S0/C0 do meio/completo do LSB, depois S1/Cout. Escreva Cout em gera/propaga (G/P) ou nas portas que usou.",
    hint: "Carry encadeado; Cout do estágio alto.",
  },
  "sf.mem-bit": {
    prompt:
      "Célula com habilitação de escrita: D=(WE∧Din)∨(¬WE∧Q) num registrador. Por que isso é um mux, e o que acontece com WE=0 numa borda?",
    hint: "Mux segura Q; WE=0 → hold.",
  },
  "sf.ring3": {
    prompt:
      "Anel one-hot 3 bits: semente 100 e rotaciona a cada borda de subida. Por que evitar multi-hot ilegal, e como ressemear com segurança?",
    hint: "Um 1 circula; reset/semente se corromper.",
  },
  "sf.jk-ff": {
    prompt:
      "JK via D=(J∧¬Q)∨(¬K∧Q). Mapeie combos J/K para hold/set/reset/toggle (manter/setar/zerar/alternar). Por que JK é mais rico que D puro para ensinar entradas de FSM?",
    hint: "00 hold/manter, 10 set, 01 reset, 11 toggle.",
  },
  "sf.dec24": {
    prompt:
      "Decodificador 2-para-4: one-hot Y0..Y3 a partir de A,B. Escreva os quatro minterms e um uso em decode de endereço de memória.",
    hint: "Y0=¬A¬B … Y3=AB; chip select.",
  },
  "sf.pri-enc": {
    prompt:
      "Encoder de prioridade: A ganha de B. Explique Y1=A, Y0=¬A∧B, V=A∨B e o que V significa para “sem pedido”.",
    hint: "A prioritário; V=0 ⇒ idle.",
  },
  "sf.cmp-gt": {
    prompt:
      "1 bit A>B é A∧¬B. Como montar > unsigned multi-bit a partir do MSB e igualdade dos bits altos?",
    hint: "MSB decide; se iguais, desce.",
  },
  "sf.setup-live": {
    prompt:
      "Janela de captura: Q segue D só no 0→1. Por que D deve estar estável antes da borda (setup) e por que mudar D com CLK=1 não pode corromper Q?",
    hint: "Setup antes da borda; nível alto não amostra de novo.",
  },
  "sf.traffic": {
    prompt:
      "Lâmpadas a partir de Q1Q0: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1. Por que codificar fases em estado binário e decodificar para lâmpadas one-hot?",
    hint: "Estado compacto; saídas one-hot amigáveis.",
  },
  "sf.seq-10": {
    prompt:
      "Detector Mealy do padrão 10: Y=1 quando prev A era 1 e agora A é 0. Contraste saídas Mealy (entrada+estado) vs Moore (só estado).",
    hint: "Mealy usa entrada atual; Moore só estado.",
  },
  "sf.rom-lut": {
    prompt:
      "ROM/LUT de Y=A⊕B: quais linhas de endereço são A,B e quais linhas guardam 1? Por que LUTs são o tecido de FPGAs?",
    hint: "Endereço=entradas; 01 e 10 → 1; função programável.",
  },
  "sf.open-drain": {
    prompt:
      "Uma linha open-drain/open-collector fica idle em alto por pull-up. Qual nível quando ninguém afunda? Qual nível quando qualquer dispositivo afunda 0? Nomeie wired-AND / 0-domina como composição de linha compartilhada no Dispositivo Vivo.",
    hint: "Idle = pull-up 1. Qualquer sink força 0 — wired-AND · Dispositivo Vivo.",
  },
  "sf.noise-fanout": {
    prompt:
      "Defina margens de ruído NMH e NML com VOH/VIH/VIL/VOL. O que fanout significa para a saída de uma porta, e por que níveis legais ainda podem falhar composição sob carga no Dispositivo Vivo?",
    hint: "NMH=VOH−VIH, NML=VIL−VOL. Fanout carrega o driver · Dispositivo Vivo.",
  },

  "sf.tri-state": {
    prompt:
      "Com EN=0 num driver tri-state, qual valor de quatro estados é Y? Se dois drivers habilitados dirigem níveis opostos num net, o que você lê e por quê? Nomeie disciplina de enable como contrato de composição em barramentos no Dispositivo Vivo.",
    hint: "Desligado → Z (silêncio). Dois enables opostos → X (briga/contenção) · Dispositivo Vivo.",
  },
  "sf.static-hazard": {
    prompt:
      "O que é um hazard static-1? Dê um SOP de dois produtos (ex.: F=A·B + A'·C) que pode glitchar 1→0→1 quando uma entrada muda enquanto F deveria ficar 1, e nomeie o termo de consenso/cover que remove. O tecido do Dispositivo Vivo fica honesto — lâmpadas ainda decidem depois de reconstruir.",
    hint: "Mesmo 1 estável, 0 breve na passagem de covers — adicione consenso (ex.: B·C) · Dispositivo Vivo.",
  },

  "sf.dynamic-hazard": {
    prompt:
      "O que é um hazard dinâmico? Como difere de static-1/static-0? Dê intuição multi-caminho para um blip 0→1→0 (ou 1→0→1) enquanto a função estável é constante — corrida de caminhos, não tabela errada. O Dispositivo Vivo ainda decide depois das eletivas.",
    hint: "F estável, pulso oposto por corridas multi-caminho · Dispositivo Vivo.",
  },
  "sf.mealy-moore": {
    prompt:
      "Defina saídas Mealy vs Moore: Y=f(estado,entrada) vs Y=f(estado). Qual pode mudar no mesmo ciclo que a entrada? Dê um motivo de glitch/timing para preferir Moore numa FSM no Dispositivo Vivo, e quando Mealy ainda ganha latência.",
    hint: "Mealy no mesmo ciclo da entrada; Moore espera estado — contrato de timing de saída · Dispositivo Vivo.",
  },
  "sf.priority-encoder": {
    prompt:
      "Priority encoder: quando várias linhas de request estão high, qual índice é reportado? O que o bit valid significa quando todo request é 0? Como uma árvore de compare/select ainda reduz delay versus uma cadeia flat de prioridade no Dispositivo Vivo?",
    hint: "Maior índice vence; V=0 iff nenhum request · Dispositivo Vivo.",
  },
  "sf.mag-compare": {
    prompt:
      "Comparador de magnitude: como GT/EQ/LT cascateiam a partir do MSB? Quando os MSBs batem, o que vem depois? Dê um motivo para um comparador dedicado ainda diferir de “subtraia e leia flags” no Dispositivo Vivo.",
    hint: "MSB decide a primeira diferença · Dispositivo Vivo.",
  },
  "sf.johnson-ring": {
    prompt:
      "Ring vs Johnson: quantos estados únicos um ring de n bits anda, e quantos um Johnson twisted-ring anda? Por que códigos ilegais aparecem após power-up, e que recovery ainda protege as lâmpadas do Dispositivo Vivo?",
    hint: "Ring = n estados; Johnson ≈ 2n · Dispositivo Vivo.",
  },
  "sf.schmitt-pull": {
    prompt:
      "Schmitt trigger: o que é histerese entre limiares de subida e descida, e por que rejeita bordas lentas/ruídosas? Quando um bus está undriven (Z), o que pull-up e pull-down ainda definem no Dispositivo Vivo?",
    hint: "Dois limiares + resistor de idle · Dispositivo Vivo.",
  },
  "sf.async-fifo": {
    prompt:
      "Async FIFO: por que codificar ponteiros write/read em Gray antes de cruzar domínios de clock? O que ainda falha se você comparar ponteiros binários crus entre domínios? Como full e empty são derivados após sincronizadores no Dispositivo Vivo?",
    hint: "Gray, depois sync, depois compare · Dispositivo Vivo.",
  },
  "sf.timing-diagram": {
    prompt:
      "No diagrama de timing de um flip-flop, onde setup é medido em relação à borda ativa de clock, e onde hold é medido? Como parece uma janela data valid, e por que hold pode falhar mesmo com período/setup ok no Dispositivo Vivo?",
    hint: "Setup antes da borda; hold depois · Dispositivo Vivo.",
  },
  "sf.endian-align": {
    prompt:
      "Endianness: em little-endian, qual byte de uma word de 32 bits fica no endereço mais baixo? O que é um alignment fault, e quando a CPU ainda pode permitir loads unaligned com penalidade no Dispositivo Vivo?",
    hint: "LSB no endereço baixo em LE · Dispositivo Vivo.",
  },
  "sf.booth-float": {
    prompt:
      "Booth multiply: como examinar pares de bits/recodificar reduz ciclos de add versus shift-add ingênuo? IEEE-754: nomeie sign, exponent, mantissa e o que o bias faz no expoente. O que NaN e infinity ainda sinalizam no Dispositivo Vivo?",
    hint: "Recode multiplies; campos float com bias · Dispositivo Vivo.",
  },
  "sf.debounce-sync": {
    prompt:
      "Debounce vs sincronizador: o que um filtro de tempo/majority remove de uma chave mecânica, e o que uma cadeia de dois flops ainda faz depois que os níveis parecem limpos? Por que metastability não é o mesmo problema que bounce no Dispositivo Vivo?",
    hint: "Filtre bounce no tempo; sync amostra async · Dispositivo Vivo.",
  },
  "sf.uart-pwm": {
    prompt:
      "UART: qual bit inicia um frame async, o que segue, e o que o stop bit garante no idle-high? PWM: como duty cycle define potência média, e o que ainda limita a largura mínima de pulso no Dispositivo Vivo?",
    hint: "Start low, stop high; duty = fração on-time · Dispositivo Vivo.",
  },
  "sf.spi-i2c": {
    prompt:
      "SPI: o que CPOL e CPHA escolhem sobre clock idle e borda de sample, e o que chip-select ainda faz no multi-drop? I2C: como START aparece em SDA/SCL, e quem dirige ACK no nono clock no Dispositivo Vivo?",
    hint: "Bordas SPI+CS; start I2C e bit ACK · Dispositivo Vivo.",
  },
  "sf.lfsr-crc": {
    prompt:
      "LFSR: como taps de feedback fazem um PRBS de comprimento máximo, e por que o estado all-zero deve ser evitado ou locked out? CRC: como a mesma estrutura shift+XOR acumula um remainder serial no Dispositivo Vivo?",
    hint: "Taps XOR no shift; CRC é divisão polinomial · Dispositivo Vivo.",
  },
  "sf.onehot-encode": {
    prompt:
      "Encoding one-hot vs binary de FSM: qual precisa de mais flops, qual simplifica a lógica de next-state, e que códigos ilegais ainda exigem arco de recovery no Dispositivo Vivo?",
    hint: "Um flop/estado vs empacote log2 · Dispositivo Vivo.",
  },
  "sf.barrel-shifter": {
    prompt:
      "Barrel shifter: como uma árvore de mux em estágios desloca qualquer quantidade num passe combinacional? O que ainda difere entre shift lógico, aritmético e rotate no Dispositivo Vivo?",
    hint: "Estágios log de muxes 2^k · Dispositivo Vivo.",
  },
  "sf.mmio-trap": {
    prompt:
      "MMIO: como registradores de device aparecem no mapa de endereços da CPU? O que uma tabela de vetores de interrupt indexa, e como um syscall trap ainda entra em código privilegiado no Dispositivo Vivo?",
    hint: "Loads batem regs; IVT→handler; trap sobe modo · Dispositivo Vivo.",
  },
  "sf.cache-write-tlb": {
    prompt:
      "Writes de cache: write-through vs write-back vs write-allocate — qual precisa de dirty bit? TLB: o que o hardware faz num miss antes da referência aos dados, e o que um page fault ainda entrega ao software no Dispositivo Vivo?",
    hint: "Dirty bit no WB; miss de TLB → walk/fault · Dispositivo Vivo.",
  },
  "sf.microcode-stack": {
    prompt:
      "Controle microcoded: como um microstore passa instruções multi-cycle, e quando controle hardwired ainda é preferível? Stack/ABI: o que o caller salva vs callee, e o que o return address ainda precisa no Dispositivo Vivo?",
    hint: "Microstore sequencia; ABI dona spill/return · Dispositivo Vivo.",
  },
  "sf.vga-ps2": {
    prompt:
      "VGA: o que hsync e vsync marcam, e por que o vídeo ativo fica fora do blanking porch? PS/2: como clock/data open-drain emolduram um scan code, e o que o host ainda faz segurando clock low no Dispositivo Vivo?",
    hint: "Sync no porch; host PS/2 pode segurar clock · Dispositivo Vivo.",
  },
  "sf.reset-cdc": {
    prompt:
      "Reset: por que assert async e deassert sync por uma cadeia sincronizadora? CDC: nomeie dois métodos legais de crossing multi-bit e um caminho multi-bit cru ainda proibido no Dispositivo Vivo.",
    hint: "Cadeia de reset sync; CDC via Gray/handshake/FIFO · Dispositivo Vivo.",
  },
  "sf.sync-fifo-arb": {
    prompt:
      "Sync FIFO: como ponteiros write/read fazem wrap e definem full/empty num domínio de clock? Arbiter: como priority vs round-robin ainda escolhe um grant, e que regra ready/valid ainda evita perda de dados no Dispositivo Vivo?",
    hint: "Ponteiros same-clock; um grant + ready/valid · Dispositivo Vivo.",
  },
  "sf.ecc-hamming": {
    prompt:
      "Hamming SECDED: como bits de paridade identificam qual bit de dados flipou, e o que a paridade overall extra ainda detecta que correção single-error sozinha perde no Dispositivo Vivo?",
    hint: "Syndrome localiza; paridade overall marca doubles · Dispositivo Vivo.",
  },
  "sf.hazard-forward": {
    prompt:
      "Hazards de pipeline: o que uma unidade de hazard-detect compara, quando forwarding esconde um hazard RAW, e quando um stall de load-use ainda insere bubble no Dispositivo Vivo?",
    hint: "Compare regs; forward quando pronto; stall load-use · Dispositivo Vivo.",
  },
  "sf.dma-bus": {
    prompt:
      "DMA: quem dirige address/data durante um block move, e o que a CPU ainda faz? Bus simples: nomeie request/grant e por que a fase de data ainda precisa de ready/valid ou ack no Dispositivo Vivo.",
    hint: "DMA mastera blocos; grant de bus + handshake · Dispositivo Vivo.",
  },
  "sf.factory-crossroads": {
    prompt:
      "Encruzilhada: nomeie sua arquitetura — estampa larga ou reúso profundo — e defenda-a como escolha de engenharia: o que cada uma compra, e o que cada uma paga em peças versus caminho crítico no Dispositivo Vivo?",
    hint: "Larga compra peças; profunda paga caminho crítico · Dispositivo Vivo.",
  },
  "sf.pll-adc": {
    prompt:
      "PLL: que loop trava a fase de saída a uma referência, e o que ainda acontece antes do lock? ADC: o que sample rate e bit width decidem, e por que filtro anti-alias ainda importa no Dispositivo Vivo?",
    hint: "PLL trava fase; ADC quantiza samples · Dispositivo Vivo.",
  },
  "sf.scoreboard-csr": {
    prompt:
      "Scoreboard: que estado in-flight é rastreado, e quando issue faz stall? CSR: nomeie dois papéis de estado de máquina (status/cause/epc) e por que privilégio ainda faz gate de writes no Dispositivo Vivo.",
    hint: "Rastreie ops; CSRs são estado privilegiado · Dispositivo Vivo.",
  },
  "sf.jtag-scan": {
    prompt:
      "JTAG: nomeie papéis de TCK/TMS/TDI/TDO e o que um TAP controller sequencia. Scan: como uma scan chain torna flops controláveis/observáveis para ATPG, e o que ainda precisa valer para as lâmpadas do modo missão ficarem honestas no Dispositivo Vivo?",
    hint: "Portas TAP + shift de scan para ATPG · Dispositivo Vivo.",
  },
  "sf.clock-power-gate": {
    prompt:
      "Clock gating vs power gating: qual para toggles mantendo estado, qual corta VDD e precisa de retention/isolation? Que falha de glitch ou isolation ainda corrompe lâmpadas no Dispositivo Vivo?",
    hint: "Clock gate toggles; power gate VDD + retention · Dispositivo Vivo.",
  },
  "sf.atomics-lrsc": {
    prompt:
      "Atomics: o que a atomicidade read-modify-write garante a outros masters? LR/SC: como uma reservation falha SC após write interveniente, e que risco de livelock ainda precisa de história de forward-progress no Dispositivo Vivo?",
    hint: "RMW indivisível; SC falha se reservation quebra · Dispositivo Vivo.",
  },
  "sf.mesi-coherence": {
    prompt:
      "MESI: o que uma cache pode fazer em M vs E vs S vs I? Num store em linha Shared, que ação de bus ainda roda antes de Modified, e por que hits stale silenciosos são ilegais no Dispositivo Vivo?",
    hint: "Um writer Modified; S precisa upgrade para store · Dispositivo Vivo.",
  },
  "sf.noc-router": {
    prompt:
      "Roteador NoC: o que routing, virtual channels e flow control credit/ready-valid previnem cada um? Nomeie uma causa de deadlock e um turn-model ou escape-path ainda exigido no Dispositivo Vivo.",
    hint: "Rota+VC+créditos; evite deadlocks · Dispositivo Vivo.",
  },
  "sf.timer-irq": {
    prompt:
      "Timer: como um registrador compare gera interrupt de timer? Controlador de IRQ: o que priority, claim e complete ainda fazem para handlers aninhados ficarem seguros no Dispositivo Vivo?",
    hint: "Compare gera IRQ; claim/complete o handler · Dispositivo Vivo.",
  },
  "sf.page-table-walk": {
    prompt:
      "Walk de page table: o que o hardware faz num miss de TLB antes do acesso aos dados? O que bits de permissão da folha ainda significam, e quando um fault ainda faz trap para software no Dispositivo Vivo?",
    hint: "Miss → anda níveis; PTE folha faz gate · Dispositivo Vivo.",
  },
  "sf.muldiv-unit": {
    prompt:
      "Hardware mul vs div: por que multiply costuma ser one-cycle ou short-pipe enquanto divide fica multi-cycle iterativo? Que caminho busy/scoreboard ou exception ainda protege ops mais jovens no Dispositivo Vivo?",
    hint: "Mul largo/array; div iterativo + busy · Dispositivo Vivo.",
  },
  "sf.i2s-audio": {
    prompt:
      "I2S: o que SCK, WS e SD carregam cada um, e como word-select marca slots left/right? O que ainda acontece com o áudio se o producer fizer underrun no Dispositivo Vivo?",
    hint: "SCK/WS/SD; WS emoldura L/R · Dispositivo Vivo.",
  },
  "sf.axi-lite": {
    prompt:
      "AXI-lite: nomeie grupos de canais write vs read e o que VALID/READY garante. Por que um slave ainda deve devolver respostas B/R, e que deadlock aparece se READY depende de VALID ilegalmente no Dispositivo Vivo?",
    hint: "AW/W/B e AR/R com VALID/READY · Dispositivo Vivo.",
  },
  "sf.qspi-flash": {
    prompt:
      "QSPI: como modos 1-1-4 ou 1-4-4 mudam a largura de pinos command/addr/data? O que é XIP, e que disciplina de CS/clock ainda protege placas multi-slave no Dispositivo Vivo?",
    hint: "Fases de dados largas; XIP mapeia flash · Dispositivo Vivo.",
  },
  "sf.can-ctrl": {
    prompt:
      "CAN: como a arbitragem bitwise dominant/recessive escolhe o vencedor sem master? O que ACK e error frames ainda fazem pela integridade no Dispositivo Vivo?",
    hint: "IDs em wire-AND; ACK/error protegem · Dispositivo Vivo.",
  },
  "sf.delay-slot": {
    prompt:
      "Branch delay slot: qual instrução ainda executa após um branch taken numa ISA com delay slot? Por que máquinas depois trocaram delay slots arquiteturais por predict/squash, e que custo de control-hazard permanece no Dispositivo Vivo?",
    hint: "Slot executa; moderno squash+predict · Dispositivo Vivo.",
  },
  "sf.split-cache": {
    prompt:
      "L1 I/D split: que acesso paralelo o Harvard L1 compra? Depois de um store que escreve uma linha de instrução, que invalidate/fence ainda mantém o fetch coerente no Dispositivo Vivo?",
    hint: "I/D paralelo; store precisa I-inval/fence · Dispositivo Vivo.",
  },
  "sf.watchdog-por": {
    prompt:
      "POR vs watchdog: que condição libera power-on reset, e que falha um watchdog pega se o firmware trava? Por que filtrar glitches nos dois antes de confiar nas lâmpadas do Dispositivo Vivo?",
    hint: "POR espera rails; watchdog precisa de kicks · Dispositivo Vivo.",
  },
  "sf.mipi-csi": {
    prompt:
      "MIPI CSI: para que servem modos high-speed vs low-power, e como short packets de frame/line limitam uma imagem? Que disciplina de clock/data lane ainda mantém pixels alinhados no Dispositivo Vivo?",
    hint: "Lanes HS/LP; short packets limitam frames · Dispositivo Vivo.",
  },
  "sf.usb-device": {
    prompt:
      "Dispositivo USB: o que são endpoints IN/OUT, e o que a enumeration atribui? Como ACK/NAK/STALL ainda implementam flow control para o host não overrunar buffers no Dispositivo Vivo?",
    hint: "Host enumera; endpoints + ACK/NAK/STALL · Dispositivo Vivo.",
  },
  "sf.pcie-link": {
    prompt:
      "PCIe: nomeie as três camadas e o que o LTSSM conquista antes de L0. O que créditos de data-link ainda previnem quando os TLPs finalmente fluem no Dispositivo Vivo?",
    hint: "Camadas + LTSSM treinam; créditos ritmam TLPs · Dispositivo Vivo.",
  },
  "sf.secure-boot": {
    prompt:
      "Secure boot: o que é a raiz de confiança, o que recebe check de assinatura antes do handoff, e que caminho seguro permanece se a verificação falhar no Dispositivo Vivo?",
    hint: "Raiz ROM verifica imagem assinada · Dispositivo Vivo.",
  },
  "sf.crypto-aes": {
    prompt:
      "AES: nomeie as quatro transforms de round em nível de bloco. Por que ECB costuma ser inseguro para dados estruturados, e o que um counter/IV ainda fornece em modos classe CTR no Dispositivo Vivo?",
    hint: "Transforms de round; modo encadeia blocos · Dispositivo Vivo.",
  },
  "sf.iommu-map": {
    prompt:
      "IOMMU: que endereço o device apresenta, o que o IOMMU anda/traduz, e o que acontece num fault de permissão para um master bugado não rabiscar a DRAM inteira no Dispositivo Vivo?",
    hint: "VA de device→PA; fault isola DMA ruim · Dispositivo Vivo.",
  },
  "sf.fpu-pipe": {
    prompt:
      "Pipeline FPU: por que add/mul FP são multi-cycle versus ALU inteira? Que caminho busy/scoreboard ou forward ainda protege ops mais jovens, e onde o rounding ainda fica no Dispositivo Vivo?",
    hint: "FP multi-cycle + scoreboard/round · Dispositivo Vivo.",
  },
  "sf.sd-emmc": {
    prompt:
      "SD/eMMC: o que viaja em CMD vs DAT, e o que a inicialização do card estabelece antes de reads em bloco? Por que CRC ainda importa nos caminhos de storage do Dispositivo Vivo?",
    hint: "CMD comanda; DAT blocos + CRC · Dispositivo Vivo.",
  },
  "sf.hdmi-link": {
    prompt:
      "Link classe HDMI: o que o pixel clock trava, e o que as lanes de dados TMDS carregam no active video vs blanking? Por que blanking ainda precisa existir nos pipelines de display do Dispositivo Vivo?",
    hint: "PCLK + TMDS; blanking carrega controle · Dispositivo Vivo.",
  },
  "sf.virtio-queue": {
    prompt:
      "Virtio: o que vive na tríade descriptor/avail/used, e o que um kick/notify ainda faz? Por que barreiras de memória ainda são exigidas para o device ver descriptors coerentes no Dispositivo Vivo?",
    hint: "Anéis + kick; barreiras antes do notify · Dispositivo Vivo.",
  },
  "sf.sha-trng": {
    prompt:
      "Hash classe SHA: o que uma compression function faz ao longo dos blocos da mensagem? TRNG: por que testar health da entropia antes de gerar chaves, e o que falha se você tratar um LFSR como entropia verdadeira no Dispositivo Vivo?",
    hint: "Comprima blocos no digest; TRNG ≠ LFSR · Dispositivo Vivo.",
  },
  "sf.gpio-pinmux": {
    prompt:
      "GPIO/pinmux: o que a seleção de função alternate muda num pad, e quais settings de direção/pull/drive ainda precisam combinar com o net externo no Dispositivo Vivo?",
    hint: "Mux da função; combine dir/pull/drive · Dispositivo Vivo.",
  },
  "sf.sg-dma": {
    prompt:
      "DMA scatter-gather: o que cada descriptor guarda, como o engine encadeia, e que caminho de completion ainda avisa o software que a transferência terminou no Dispositivo Vivo?",
    hint: "Lista de descriptor anda buffers; IRQ completa · Dispositivo Vivo.",
  },
  "sf.cxl-link": {
    prompt:
      "CXL: que problemas os protocolos .io vs .cache vs .mem resolvem? Por que a coerência ainda precisa rodar quando um device segura memória cacheable do host no Dispositivo Vivo?",
    hint: ".io/.cache/.mem; coerência ainda vale · Dispositivo Vivo.",
  },
  "sf.hbm-stack": {
    prompt:
      "HBM: o que o stacking compra versus DDR largo, e para que servem channels/pseudo-channels? Por que refresh e timing ainda limitam correção quando se persegue bandwidth no Dispositivo Vivo?",
    hint: "Canais largos empilhados; refresh ainda manda · Dispositivo Vivo.",
  },
  "sf.ucie-die": {
    prompt:
      "UCIe/D2D: o que um link die-to-die transporta versus um hop de NoC on-die, e quando você ainda precisa de retimers ou advanced packaging no Dispositivo Vivo?",
    hint: "Flits D2D + sideband; package limita alcance · Dispositivo Vivo.",
  },
  "sf.i3c-bus": {
    prompt:
      "I3C vs I2C: o que a assignment dinâmica de endereço compra, e como interrupts in-band ainda compartilham SDA/SCL sem um terceiro fio no Dispositivo Vivo?",
    hint: "Addr dinâmico + IBI em dois fios · Dispositivo Vivo.",
  },
  "sf.ethernet-mac": {
    prompt:
      "MAC Ethernet: o que preamble/SFD e FCS fazem cada um, e o que o MAC ainda entrega a um PHY? Por que o CRC deve dropar frames corrompidos no Dispositivo Vivo?",
    hint: "Frame + FCS; PHY serializa · Dispositivo Vivo.",
  },
  "sf.dram-ctrl": {
    prompt:
      "Controlador DRAM: o que ACTIVATE, PRECHARGE e REFRESH estabelecem cada um? Por que tRCD/tRP ainda precisam ser respeitados ao perseguir bandwidth no Dispositivo Vivo?",
    hint: "ACT/PRE/REF com timing; banks paralelizam · Dispositivo Vivo.",
  },
  "sf.serdes-cdr": {
    prompt:
      "SerDes: o que um serializer abandona versus um bus paralelo largo? CDR: como o clock é recuperado das transições, e por que o lock precisa completar antes de confiar nos payloads do Dispositivo Vivo?",
    hint: "Paralelo↔serial; CDR trava nas bordas · Dispositivo Vivo.",
  },
  "sf.tpm-puf": {
    prompt:
      "TPM: o que um PCR extend registra ao longo do boot? PUF: que variação física vira segredo, e por que o enrollment ainda precisa bindar antes da attestation no Dispositivo Vivo?",
    hint: "PCR estende medições; PUF precisa enroll · Dispositivo Vivo.",
  },
  "sf.nvme-queue": {
    prompt:
      "NVMe: o que é uma submission vs completion queue, e o que tocar um doorbell ainda diz ao controller? Por que pareá-las para o software não ficar preso fazendo polling na memória do Dispositivo Vivo?",
    hint: "SQ/CQ + doorbell; IRQ completa · Dispositivo Vivo.",
  },
  "sf.linker-elf": {
    prompt:
      "Linker/ELF: o que .text/.data/.bss significam, o que é uma relocation, e que entry point ainda inicia a imagem no Dispositivo Vivo?",
    hint: "Seções + relocs; e_entry inicia · Dispositivo Vivo.",
  },
  "sf.hypervisor-vm": {
    prompt:
      "Hypervisor: o que torna uma instrução sensível o bastante para VM-exit, e o que a tradução stage-2 ainda protege quando um guest anda as próprias page tables no Dispositivo Vivo?",
    hint: "Ops sensíveis saem; S2 traduz PA do guest · Dispositivo Vivo.",
  },
  "sf.frac-pll": {
    prompt:
      "PLL fractional-N: como modular o divider gera razões de multiply não inteiras, e que jitter/spurs ainda limitam clocks limpos no Dispositivo Vivo?",
    hint: "Module N para passos finos; cuide do jitter · Dispositivo Vivo.",
  },
  "sf.formal-bmc": {
    prompt:
      "BMC: o que significa unrolling limitado, o que SAT/SMT decide, e como um counterexample ainda mapeia para um trace de debug no Dispositivo Vivo?",
    hint: "Unroll k; SAT acha CEX em waveform · Dispositivo Vivo.",
  },
  "sf.openroad-flow": {
    prompt:
      "Fluxo estilo OpenROAD: ordene synth, place, CTS e route. O que uma violação de timing ainda força você a mudar, e por que as leis funcionais do Dispositivo Vivo têm que passar antes de caçar DRC no silício?",
    hint: "Synth→place→CTS→route; função antes de DRC · Dispositivo Vivo.",
  },
  "sf.dvfs-island": {
    prompt:
      "DVFS: o que acontece com delay e energia quando VDD cai, e por que level shifters/isolation ainda importam nas fronteiras de ilha no Dispositivo Vivo?",
    hint: "V menor atrasa gates; shifters nas fronteiras · Dispositivo Vivo.",
  },
  "sf.sar-dac": {
    prompt:
      "SAR ADC: como binary search usa DAC+comparador a cada bit? Que problema de aperture/hold ainda corrompe códigos se o capacitor de sample droopa no Dispositivo Vivo?",
    hint: "Trials de bit vs DAC; hold tem que ficar plano · Dispositivo Vivo.",
  },
  "sf.rtos-task": {
    prompt:
      "RTOS: o que a preempção por prioridade muda versus um superloop, e por que ISRs devem ser curtas com trabalho deferido no firmware do Dispositivo Vivo?",
    hint: "Schedule por prioridade; ISR curta + defer · Dispositivo Vivo.",
  },
  "sf.yosys-fpga": {
    prompt:
      "Fluxo FPGA classe Yosys/nextpnr: o que o techmap para LUTs muda, e o que um report de Fmax falho ainda força você a reescrever antes do bitstream no RTL provado no Dispositivo Vivo?",
    hint: "Synth→map→P&R; corrija timing depois da função · Dispositivo Vivo.",
  },
  "sf.canfd-lin": {
    prompt:
      "CAN-FD vs CAN clássico: o que fica flexível depois da arbitragem? LIN: por que um schedule de master é natural num bus single-wire de baixo custo no Dispositivo Vivo?",
    hint: "FD acelera data phase; LIN é master-scheduled · Dispositivo Vivo.",
  },
  "sf.gpio-irq": {
    prompt:
      "IRQ GPIO: o que sense de subida/descida, mask e clear fazem cada um? Por que sincronizar/debounce antes do NVIC/CPU ver o interrupt no Dispositivo Vivo?",
    hint: "Sense+mask+clear; sync pinos async · Dispositivo Vivo.",
  },
  "sf.equiv-lec": {
    prompt:
      "LEC: o que se compara entre netlists golden e revised, o que é um key point non-equivalent, e como isso ainda vira um cone de debug no Dispositivo Vivo?",
    hint: "Compare golden vs revised; debug por cone de CEX · Dispositivo Vivo.",
  },
  "sf.sta-signoff": {
    prompt:
      "Signoff STA: o que reports de setup e hold significam entre corners, para que serve OCV/derate, e por que as leis funcionais do Dispositivo Vivo ainda têm que passar antes de caçar picossegundos?",
    hint: "Setup/hold + corners OCV; função primeiro · Dispositivo Vivo.",
  },
  "sf.k-induction": {
    prompt:
      "k-induction: o que é o caso base vs o passo indutivo, e como um passo falho ainda produz um counterexample útil para debug no Dispositivo Vivo?",
    hint: "Base 0..k + passo; CEX se falhar · Dispositivo Vivo.",
  },
  "sf.em-ir-drop": {
    prompt:
      "IR drop vs EM: qual é perda estática de tensão sob corrente, qual é wearout de longo prazo, e por que ambos ainda importam depois que a lógica do Dispositivo Vivo está correta?",
    hint: "IR é perda de tensão; EM é wearout · Dispositivo Vivo.",
  },
  "sf.devicetree-zephyr": {
    prompt:
      "Devicetree: o que compatible, reg e interrupts significam para o bind de um driver classe Zephyr, e o que quebra se os endereços mentem sobre o MMIO do Dispositivo Vivo?",
    hint: "compatible faz bind; reg/IRQ têm que bater o mapa · Dispositivo Vivo.",
  },
  "sf.rust-embedded-rt": {
    prompt:
      "Rust embutido: o que no_std remove, como critical sections substituem mutabilidade compartilhada solta, e onde unsafe ainda toca MMIO do Dispositivo Vivo?",
    hint: "no_std + ownership; unsafe no MMIO · Dispositivo Vivo.",
  },
  "sf.atpg-patterns": {
    prompt:
      "ATPG: o que é fault stuck-at vs transition, como scan chains os tornam controláveis/observáveis, e o que a % de coverage ainda significa para teste de silício do Dispositivo Vivo?",
    hint: "Modelos de fault + scan; coverage é completeza de teste · Dispositivo Vivo.",
  },
  "sf.advanced-packaging": {
    prompt:
      "Packaging avançado: o que interposers ou bridges de silício oferecem versus substrates orgânicos, e como micro-bumps/térmica ainda limitam sistemas chiplet do Dispositivo Vivo?",
    hint: "Interposer/bridge + bumps; limites térmicos/alcance · Dispositivo Vivo.",
  },
  "sf.riscv-pmp": {
    prompt:
      "PMP RISC-V: o que uma entrada matching decide para load/store/execute, o que são ranges TOR vs NAPOT, e como um acesso negado ainda gera trap no Dispositivo Vivo?",
    hint: "PMP casa ranges físicos; deny gera trap · Dispositivo Vivo.",
  },
  "sf.sv39-walk": {
    prompt:
      "Sv39: quantos níveis de VPN são percorridos, o que um leaf PTE precisa para um load user válido, e como um fault ainda protege isolamento no Dispositivo Vivo?",
    hint: "Walk de 3 níveis; V+perms ou fault · Dispositivo Vivo.",
  },
  "sf.rvv-vector": {
    prompt:
      "RVV: o que VL, SEW e LMUL configuram, e como políticas de mask/tail ainda impedem lanes inativas do Dispositivo Vivo de corromper estado arquitetural?",
    hint: "Lanes VL×SEW/LMUL; mask/tail seguros · Dispositivo Vivo.",
  },
  "sf.debug-module": {
    prompt:
      "Módulo de debug RISC-V: o que o halt de um hart congela, o que viaja em comandos abstratos DMI, e por que isso ainda é distinto de uma biblioteca de breakpoint de aplicação no Dispositivo Vivo?",
    hint: "Para o hart; acesso abstrato DMI · Dispositivo Vivo.",
  },
  "sf.chisel-hdl": {
    prompt:
      "Chisel: o que é elaborado antes do Verilog existir, para que serve FIRRTL, e como generators ainda mantêm estrutura do Dispositivo Vivo parametrizada sem RTL copy-paste?",
    hint: "Elabora generators → FIRRTL → Verilog · Dispositivo Vivo.",
  },
  "sf.raid-levels": {
    prompt:
      "RAID: o que striping compra vs mirroring, como parity XOR reconstrói um disco ausente, e que taxa de capacidade ainda vale em arrays do Dispositivo Vivo?",
    hint: "Stripe/mirror/parity trocam capacidade · Dispositivo Vivo.",
  },
  "sf.sbom-supply": {
    prompt:
      "SBOM: que inventário ele guarda, como um CVE ainda mapeia para uma versão de pacote do Dispositivo Vivo, e por que proveniência de bitstream/firmware faz parte da mesma história?",
    hint: "Inventário de versões; CVE mapeia bits enviados · Dispositivo Vivo.",
  },
  "sf.wifi-ble-mac": {
    prompt:
      "MAC Wi-Fi vs BLE: o que CSMA/CA evita, para que serve advertising BLE, e como retries/link budget ainda limitam links wireless confiáveis no Dispositivo Vivo?",
    hint: "CSMA/CA + adv BLE; retries/budget · Dispositivo Vivo.",
  },
  "sf.spectre-fence": {
    prompt:
      "Classe Spectre: o que um predictor mal-treinado permite que um load transitório toque, que resíduo pode restar após squash, e como fences ainda encolhem a janela de especulação no Dispositivo Vivo?",
    hint: "Load transitório + resíduo de cache; fences encolhem a janela · Dispositivo Vivo.",
  },
  "sf.rowhammer-trr": {
    prompt:
      "Rowhammer: que acoplamento físico flipa uma row vítima, o que targeted row refresh (TRR) tenta fazer, e por que ECC sozinho ainda pode perder disturbance multi-bit no Dispositivo Vivo?",
    hint: "ACT adjacente perturba; TRR refresca vítimas · Dispositivo Vivo.",
  },
  "sf.btb-ras": {
    prompt:
      "BTB vs RAS: qual estrutura prevê alvos arbitrários de branch, qual liga calls a returns, e o que ainda acontece no Dispositivo Vivo quando o RAS faz under/overflow?",
    hint: "BTB alvos; RAS liga call/return · Dispositivo Vivo.",
  },
  "sf.cdc-reconverge": {
    prompt:
      "Reconvergência CDC: por que dois bits sincronizados independentemente podem criar um par ilegal transitório, e como Gray codes ou handshakes ready/valid ainda protegem crosses multi-bit no Dispositivo Vivo?",
    hint: "Sync por bit ≠ vetor-seguro; Gray/handshake · Dispositivo Vivo.",
  },
  "sf.mbist-patterns": {
    prompt:
      "MBIST: o que um elemento MARCH faz em cada célula, quais faults ele estressa vs ATPG de lógica, e como repair ainda pode salvar yield de SRAM do Dispositivo Vivo?",
    hint: "Sequências MARCH R/W; repair mapeia linhas ruins · Dispositivo Vivo.",
  },
  "sf.boundary-scan": {
    prompt:
      "Boundary scan: o que SAMPLE/PRELOAD vs EXTEST fazem com boundary cells, como a TAP FSM ainda dirige TDI→TDO, e por que isso testa nets de board ao redor de packages do Dispositivo Vivo?",
    hint: "EXTEST dirige/captura pins via TAP · Dispositivo Vivo.",
  },
  "sf.ic3-pdr": {
    prompt:
      "IC3/PDR: o que é um frame, como bloquear um cube e generalizar ainda constrói um invariante indutivo, e quando o engine devolve um counterexample voltado ao Dispositivo Vivo?",
    hint: "Frames + generalização de cláusulas; CEX ou invariante · Dispositivo Vivo.",
  },
  "sf.cxl-mem": {
    prompt:
      "CXL.mem: o que torna HDM de device alcançável por load/store do host, como .mem vs .cache vs .io ainda diferem na coerência, e que taxa de latência resta vs DRAM local do Dispositivo Vivo?",
    hint: "HDM load/store; modo escolhe dono da coerência · Dispositivo Vivo.",
  },
  "sf.tlb-shootdown": {
    prompt:
      "TLB shootdown: o que fica stale apos um write de PTE, por que cada hart do Dispositivo Vivo pode precisar de invalidate, e o que ASID ainda compra ao reciclar address spaces?",
    hint: "Mudanca de PTE → invalida TLBs; ASID marca espacos · Dispositivo Vivo.",
  },
  "sf.lsq-store-fwd": {
    prompt:
      "LSQ store-forward: quando um load pode pegar bytes de um store mais velho no queue, que match de address/size ainda falha, e como isso interage com a ordem de memoria do Dispositivo Vivo?",
    hint: "Load mais jovem faz forward de store mais velho matching · Dispositivo Vivo.",
  },
  "sf.iommu-translate": {
    prompt:
      "IOMMU: o que e IOVA vs VA de CPU, como um device TLB ainda cacheia traducoes, e que ataque o isolamento de DMA do Dispositivo Vivo bloqueia?",
    hint: "IOVA de device→PA; bloqueia DMA selvagem · Dispositivo Vivo.",
  },
  "sf.tee-enclave": {
    prompt:
      "Enclave TEE: o que measurement atesta, o que memoria sealed ainda esconde de um OS hostil, e onde world switches cruzam privilegio do Dispositivo Vivo?",
    hint: "Measured + sealed; OS nao le segredos · Dispositivo Vivo.",
  },
  "sf.amba-chi": {
    prompt:
      "AMBA CHI: que papeis request, snoop e data channels jogam, o que um home node e responsavel, e como isso ainda escala alem de um bus snoopy pequeno no Dispositivo Vivo?",
    hint: "Canais separados + home node de coerencia · Dispositivo Vivo.",
  },
  "sf.microcode-seq": {
    prompt:
      "Sequenciador de microcode: quando um opcode ainda expande em multiplos micro-ops, como a ordem e preservada, e como excecoes precisas ainda reiniciam estado arquitetural do Dispositivo Vivo?",
    hint: "Op complexa → uops ordenados; restart preciso · Dispositivo Vivo.",
  },
  "sf.chipkill-ecc": {
    prompt:
      "ECC chipkill: como correcao de simbolo/device difere de correcao de bit SECDED, que falha ainda cobre num rank do Dispositivo Vivo, e que taxa de capacidade resta?",
    hint: "Corrige device/simbolo inteiro; taxa de capacidade · Dispositivo Vivo.",
  },
  "sf.retention-ff": {
    prompt:
      "Flops de retention: o que fica powered durante um power-gate do Dispositivo Vivo, por que clamp/isolate ainda importa na fronteira, e como restore ainda retoma sem reboot completo?",
    hint: "Mantem estado no rail vivo; clampeia islands · Dispositivo Vivo.",
  },
  "sf.mesi-protocol": {
    prompt:
      "MESI: o que um owner Modified pode fazer que Shared nao pode, o que Exclusive ainda significa para silent upgrade, e quando Invalid forca miss no Dispositivo Vivo?",
    hint: "M escrita exclusiva; S compartilhado; I miss · Dispositivo Vivo.",
  },
  "sf.directory-coher": {
    prompt:
      "Coerencia directory: o que o directory home guarda por line, como bitvectors de sharers ainda cortam trafego de snoop, e quando isso e exigido em meshes grandes do Dispositivo Vivo?",
    hint: "Home rastreia sharers; mensagens miradas · Dispositivo Vivo.",
  },
  "sf.noc-qos": {
    prompt:
      "QoS de NoC: que problema virtual channels resolvem vs uma unica fila, como prioridade ainda pode starve uma classe, e o que aging/credits mantem flows do Dispositivo Vivo em movimento?",
    hint: "VCs + classes; evita starvation · Dispositivo Vivo.",
  },
  "sf.tilelink-uh": {
    prompt:
      "TileLink UH: o que viaja nos canais A vs D, como UH ainda difere de UL para bursts/ops cached, e quem e manager vs client no Dispositivo Vivo?",
    hint: "A request / D response; UH adiciona bursts/cached · Dispositivo Vivo.",
  },
  "sf.serdes-eq": {
    prompt:
      "EQ SerDes: que distorcao CTLE combate versus DFE, por que adaptar taps no tempo, e o que um eye fechado ainda significa para BER no Dispositivo Vivo?",
    hint: "CTLE/DFE abrem o eye; adaptam drift · Dispositivo Vivo.",
  },
  "sf.link-retry": {
    prompt:
      "Link retry: o que sequence numbers e ACK/NAK decidem, o que o sender deve bufferizar ate ACK, e por que isso ainda esta abaixo de sockets de software no Dispositivo Vivo?",
    hint: "Buffer ate ACK; NAK faz replay de flits · Dispositivo Vivo.",
  },
  "sf.axi-stream": {
    prompt:
      "AXI-Stream: que handshake transfere um beat, o que TLAST marca, e como backpressure ainda protege buffers downstream do Dispositivo Vivo?",
    hint: "Beats VALID/READY; TLAST termina packet · Dispositivo Vivo.",
  },
  "sf.dll-deskew": {
    prompt:
      "DLL deskew: como uma delay line trava fase de forma diferente de um PLL que multiplica frequencia, e por que links multi-lane do Dispositivo Vivo ainda precisam de align por lane?",
    hint: "Delay-lock de fase; lanes alinham independente · Dispositivo Vivo.",
  },
  "sf.apb-bridge": {
    prompt:
      "Ponte APB: o que acontece em setup vs access, o que PSEL/PENABLE/PREADY significam, e por que bridge de AXI/AHB ainda ajuda regs simples do Dispositivo Vivo?",
    hint: "Setup depois access; PREADY completa · Dispositivo Vivo.",
  },
  "sf.wishbone-classic": {
    prompt:
      "Wishbone classic: o que CYC e STB significam juntos, quando ACK termina um ciclo, e como isso ainda e mais simples que AXI completo no Dispositivo Vivo?",
    hint: "CYC+STB ate ACK · Dispositivo Vivo.",
  },
  "sf.flash-ftl": {
    prompt:
      "FTL de flash: por que LBAs precisam remap, o que wear-leveling ainda equilibra, e como garbage collection reclama blocos do Dispositivo Vivo apos overwrite?",
    hint: "Remap LBA→page; GC apos overwrite · Dispositivo Vivo.",
  },
  "sf.rpmb-auth": {
    prompt:
      "RPMB: o que o write counter impede, o que um MAC cobre, e por que um host hostil do Dispositivo Vivo ainda nao consegue rebobinar uma imagem anterior em silencio?",
    hint: "Counter+MAC; bloqueia rollback · Dispositivo Vivo.",
  },
  "sf.store-buffer": {
    prompt:
      "Store buffer: quando um store pode ficar apos retire, como um load mais jovem ainda pode ve-lo, e que evento de drain ainda chega na memoria coerente do Dispositivo Vivo?",
    hint: "Retire no buffer; drain para cache; loads podem forward · Dispositivo Vivo.",
  },
  "sf.fault-inject": {
    prompt:
      "Injecao de fault: como um glitch de clock ou tensao pode pular um check do Dispositivo Vivo, que sensores ainda pegam isso, e por que redundancia/verify-twice ainda importa?",
    hint: "Glitch pula checks; detect+redundancia sobem o custo · Dispositivo Vivo.",
  },
  "sf.ddr5-train": {
    prompt:
      "Treino DDR5: o que o treino de eye de read ajusta, por que treino de write/CS ainda difere, e o que falha se o Dispositivo Vivo pular o treino apos cold boot?",
    hint: "Treine delays/Vref antes do trafego · Dispositivo Vivo.",
  },
  "sf.ucie-retimer": {
    prompt:
      "Retimer UCIe: o que recover/retransmit adiciona sobre um PHY, quando um retimer ainda e exigido para reach do Dispositivo Vivo, e como link states ainda treinam?",
    hint: "Recover+retransmit estende reach · Dispositivo Vivo.",
  },
  "sf.t-ff": {
    prompt:
      "T flip-flop: escreva Q⁺ em termos de T e Q. Como montar a partir de um D FF e um XOR? Quando um contador binario usa T=1 em cada bit no Dispositivo Vivo?",
    hint: "D = T XOR Q num REGISTER no CLK · Dispositivo Vivo.",
  },
  "sf.d-latch": {
    prompt:
      "Latch D vs FF D: qual e level-sensitive, qual e edge-triggered, e por que um latch ainda cria risco de hold-time em buses do Dispositivo Vivo?",
    hint: "Com EN=1, Q segue D; EN=0 congela Q · Dispositivo Vivo.",
  },
  "sf.parity3": {
    prompt:
      "Paridade impar em tres bits: escreva P=A⊕B⊕C. Por que a cadeia XOR detecta flip de um bit, e o que falha se dois bits flipam no Dispositivo Vivo?",
    hint: "Arvore XOR: P = A XOR B XOR C · Dispositivo Vivo.",
  },
  "sf.majority3": {
    prompt:
      "Maioria de 3 entradas: escreva a cover SOP. Como se relaciona com Cout do full-adder, e onde votantes TMR ainda usam isso no Dispositivo Vivo?",
    hint: "Y = (A∧B)∨(A∧C)∨(B∧C) · Dispositivo Vivo.",
  },
  "sf.xor2": {
    prompt:
      "XOR: escreva Y quando A e B diferem. Como XOR monta o Sum do half-adder, e por que e o proprio inverso no Dispositivo Vivo?",
    hint: "Coloque XOR; Y e 1 so quando A≠B · Dispositivo Vivo.",
  },
  "sf.nand2": {
    prompt:
      "NAND: quando Y esta low? Como montar NOT e AND so com NAND, e por que isso e universal no Dispositivo Vivo?",
    hint: "Coloque NAND; Y cai so quando A=B=1 · Dispositivo Vivo.",
  },
  "sf.nor2": {
    prompt:
      "NOR: quando Y esta high? Como montar NOT e OR so com NOR, e onde latches SR ainda usam NOR no Dispositivo Vivo?",
    hint: "Coloque NOR; Y e 1 so quando A=B=0 · Dispositivo Vivo.",
  },
  "sf.valid-stall": {
    prompt:
      "Backpressure: quando STALL esta high? Quem deve segurar dados estaveis, e como isso se relaciona com FIRE=VALID∧READY no Dispositivo Vivo?",
    hint: "AND de VALID com NOT READY · Dispositivo Vivo.",
  },
  "sf.sel-oe-drive": {
    prompt:
      "Enable de bus: por que AND de select com OE antes de dirigir, o que e Z vs fight, e como isso ainda protege pinos multi-drop no Dispositivo Vivo?",
    hint: "AND de SEL com OE para DRIVE · Dispositivo Vivo.",
  },
  "sf.sipo2": {
    prompt:
      "SIPO: apos um clock, onde esta DIN? Apos dois clocks, que palavra paralela aparece? Por que UARTs ainda usam isso no Dispositivo Vivo?",
    hint: "Dois registradores em serie: DIN→Q1→Q0 no CLK · Dispositivo Vivo.",
  },
  "sf.piso2": {
    prompt:
      "PISO: o que LOAD faz versus modo shift, qual bit sai primeiro em SOUT, e onde masters SPI ainda usam isso no Dispositivo Vivo?",
    hint: "LOAD captura A/B; depois shift SOUT no CLK · Dispositivo Vivo.",
  },
  "sf.demux12": {
    prompt:
      "Demux vs mux: qual espalha uma entrada para muitas saidas, escreva Y0/Y1 para 1:2, e onde decoders de endereco ainda parecem demux no Dispositivo Vivo?",
    hint: "Y0=D AND NOT S; Y1=D AND S · Dispositivo Vivo.",
  },
  "sf.arbiter2": {
    prompt:
      "Arbiter: escreva G0/G1 para prioridade fixa favorecendo R0. Por que grants devem ficar one-hot, e que fairness ainda se perde no Dispositivo Vivo?",
    hint: "G0=R0; G1=R1 AND NOT R0 · Dispositivo Vivo.",
  },
  "sf.glitch-filter": {
    prompt:
      "Filtro de glitch: por que AND de duas amostras atrasadas, que largura de pulso ainda morre, e como isso difere de um sincronizador CDC de 2 flops no Dispositivo Vivo?",
    hint: "Dois flops amostram A; AND para Y · Dispositivo Vivo.",
  },
  "sf.pc-inc": {
    prompt:
      "PC+1: escreva N1N0 para +1 de 2 bits. Por que o LSB e so NOT, e onde uma CPU real ainda usa um adder mais largo no Dispositivo Vivo?",
    hint: "N0 = NOT PC0; N1 = PC0 XOR PC1 · Dispositivo Vivo.",
  },
  "sf.zero-detect": {
    prompt:
      "Flag zero: escreva Z para um bus de 2 bits. Por que NOR (nao AND) dos bits, e como beq/bne ainda usam Z no Dispositivo Vivo?",
    hint: "Z = NOT (B0 OR B1) · Dispositivo Vivo.",
  },
  "sf.imm-mux": {
    prompt:
      "Mux imm: quando ALU srcB pega IMM vs REG, que bit de controle seleciona, e quais ops RISC-V ainda precisam disso no Dispositivo Vivo?",
    hint: "Mux 2:1: USEI escolhe IMM senao REG · Dispositivo Vivo.",
  },
  "sf.bin2gray": {
    prompt:
      "Bin→Gray: escreva G1G0. Por que so um bit flipa entre codigos adjacentes, e onde FIFOs async ainda precisam disso no Dispositivo Vivo?",
    hint: "G1=B1; G0=B1 XOR B0 · Dispositivo Vivo.",
  },
  "sf.byte-we": {
    prompt:
      "Byte enables: por que AND de WE global com SEL da lane, o que acontece se todas as lanes disparam, e como sb/sh/sw ainda diferem no Dispositivo Vivo?",
    hint: "AND de WE com SEL na lane · Dispositivo Vivo.",
  },
  "sf.aoi21": {
    prompt:
      "AOI21: escreva Y. Por que uma porta complexa e mais barata que AND+OR+NOT discretos, e onde cell libraries ainda oferecem AOI no Dispositivo Vivo?",
    hint: "Y low se A=1 ou B e C sao 1 · Dispositivo Vivo.",
  },
  "sf.cmos-nor": {
    prompt:
      "NOR CMOS vs NAND: qual poe nMOS em paralelo, qual em serie, e como ainda obter OR a partir de NOR no Dispositivo Vivo?",
    hint: "Coloque NOR; Y e 1 so quando A=B=0 · Dispositivo Vivo.",
  },
  "sf.push-pull": {
    prompt:
      "Buffer: por que dois inversores restauram niveis, o que um NOT so faz na polaridade, e quando o Dispositivo Vivo ainda precisa de buffer nao-inversor?",
    hint: "Dois NOTs em serie: Y segue A · Dispositivo Vivo.",
  },
  "sf.lfsr3": {
    prompt:
      "LFSR: para que serve o tap XOR, por que all-zero e lock, e onde BIST/PRBS ainda usam LFSR no Dispositivo Vivo?",
    hint: "DIN = Q1 XOR Q0 num shift de 3 bits no CLK · Dispositivo Vivo.",
  },
  "sf.slt-bit": {
    prompt:
      "SLT: quando LT e high para A,B unsigned de 1 bit? Como difere de A>B, e onde slt ainda alimenta branches no Dispositivo Vivo?",
    hint: "LT = (NOT A) AND B · Dispositivo Vivo.",
  },
  "sf.cdc-pulse": {
    prompt:
      "Pulse CDC: por que toggle+sync vence tentar pegar pulso fino, o que o XOR no lado B detecta, e como isso ainda casa com sync de 2 flops no Dispositivo Vivo?",
    hint: "Toggle no pulso A; sync em B; XOR na borda · Dispositivo Vivo.",
  },
  "sf.pwm2": {
    prompt:
      "PWM: o que comparar count com duty faz, como resolucao liga a largura do contador, e onde LEDs/motores ainda usam isso no Dispositivo Vivo?",
    hint: "Conte no CLK; PWM = count < {D1,D0} · Dispositivo Vivo.",
  },
  "sf.od-and": {
    prompt:
      "Open-drain: quem fornece o 1, quando o bus e 0, e por que isso ainda e wired-AND em linhas multi-drop do Dispositivo Vivo?",
    hint: "AND modela acordo open-drain com pull-up · Dispositivo Vivo.",
  },
  "sf.sign-ext": {
    prompt:
      "Sign-extend: por que copiar o sinal para bits altos, o que quebra se voce zero-extend um negativo, e onde immediates RISC-V ainda precisam disso no Dispositivo Vivo?",
    hint: "Ligue S em E1 e E0 · Dispositivo Vivo.",
  },
  "sf.rca2": {
    prompt:
      "RCA: onde esconde o path lento, por que Cout do bit0 e Cin do bit1, e quando CLA ainda vence ripple no Dispositivo Vivo?",
    hint: "Dois full-adders; Cout0 → Cin1 · Dispositivo Vivo.",
  },
  "sf.rr-arb": {
    prompt:
      "RR vs prioridade fixa: que estado voce guarda, quando o perdedor ainda starve, e por que NoCs ainda misturam RR com urgencia no Dispositivo Vivo?",
    hint: "Registre ultimo grant; inverta preferencia se ambos pedem · Dispositivo Vivo.",
  },
  "sf.hazard-or": {
    prompt:
      "Hazard OR: nomeie um exemplo de RAW/WAW/WAR, por que OR (nao AND) combina, e o que o pipe ainda faz com HZ=1 no Dispositivo Vivo?",
    hint: "OR das tres flags de hazard em HZ · Dispositivo Vivo.",
  },
  "sf.edge-both": {
    prompt:
      "Both edges: por que XOR com copia atrasada, como difere de so rise, e onde sinalizacao DDR/toggle ainda usa isso no Dispositivo Vivo?",
    hint: "Registre A; Y = A XOR Qprev · Dispositivo Vivo.",
  },
  "sf.moore-out": {
    prompt:
      "Moore vs Mealy: de onde vem as saidas, por que Moore costuma ser mais seguro a glitch, e quando Mealy ainda ganha latencia no Dispositivo Vivo?",
    hint: "OUT = S1 AND NOT S0 · Dispositivo Vivo.",
  },
  "sf.xnor2": {
    prompt:
      "XNOR: quando Y e high? Como e ¬XOR, e onde comparadores ainda usam arvores XNOR no Dispositivo Vivo?",
    hint: "Coloque XNOR; Y e 1 quando A=B · Dispositivo Vivo.",
  },
  "sf.parity-even": {
    prompt:
      "Paridade par vs impar: escreva P para tres bits, como XNOR fecha a arvore, e quando links ainda escolhem paridade par no Dispositivo Vivo?",
    hint: "Arvore XOR de paridade impar, depois inverta · Dispositivo Vivo.",
  },
  "sf.mealy-out": {
    prompt:
      "Mealy vs Moore: por que Mealy pode reagir no mesmo ciclo, que risco de glitch resta, e quando detectores de sequencia ainda preferem Mealy no Dispositivo Vivo?",
    hint: "Z = S AND X · Dispositivo Vivo.",
  },
  "sf.onehot-ok": {
    prompt:
      "Check one-hot: como detectar exatamente-um, por que multi-hot e ilegal em FSMs one-hot, e onde lampadas SAFE ainda usam isso no Dispositivo Vivo?",
    hint: "Exatamente um de A/B/C alto · Dispositivo Vivo.",
  },
  "sf.gray-inc": {
    prompt:
      "Gray +1: liste o ciclo Gray de 2 bits, mostre mudancas de um bit, e por que ponteiros de FIFO async ainda incrementam em Gray no Dispositivo Vivo?",
    hint: "Ciclo Gray 00→01→11→10→00 · Dispositivo Vivo.",
  },
  "sf.byp-mux": {
    prompt:
      "Bypass: quando FWD escolhe EX sobre RF, que RAW isso corrige, e quando voce ainda tem que stall no Dispositivo Vivo?",
    hint: "Mux 2:1: FWD escolhe EX senao RF · Dispositivo Vivo.",
  },
  "sf.gp-bit": {
    prompt:
      "G/P: escreva generate e propagate, como Cout usa G/P, e por que CLA ainda precomputa isso no Dispositivo Vivo?",
    hint: "G = A AND B; P = A XOR B · Dispositivo Vivo.",
  },
  "sf.tag-valid": {
    prompt:
      "Tag+valid: por que AND com V, o que V=0 significa apos power-on, e como o fill ainda seta V no Dispositivo Vivo?",
    hint: "HIT = EQ AND V · Dispositivo Vivo.",
  },
  "sf.dirty-bit": {
    prompt:
      "Dirty bit: quando voce seta D, quando writeback tem que acontecer, e por que misses clean ainda pulam writes de memoria no Dispositivo Vivo?",
    hint: "Registrador seta quando WE AND HIT · Dispositivo Vivo.",
  },
  "sf.wbuf-fire": {
    prompt:
      "Write buffer: por que stall quando FULL, o que ST significa, e como isso ainda desacopla o pipe da DRAM no Dispositivo Vivo?",
    hint: "STALL = FULL AND ST · Dispositivo Vivo.",
  },
  "sf.stack-ptr": {
    prompt:
      "Stack pointer: para que lado PUSH move SP, o que POP faz, e por que ABI ainda define direcao de crescimento no Dispositivo Vivo?",
    hint: "Mux entre +1 e -1 de SP por PUSH · Dispositivo Vivo.",
  },
  "sf.branch-eq": {
    prompt:
      "BEQ: o que EQ significa, por que AND com opcode BEQ, e como TAKE ainda dirige o mux de PC no Dispositivo Vivo?",
    hint: "TAKE = EQ AND BEQ · Dispositivo Vivo.",
  },
  "sf.mux41": {
    prompt:
      "MUX4: quantos mux 2:1, qual bit de select e a raiz, e onde ALUs ainda fazem mux de resultados no Dispositivo Vivo?",
    hint: "Dois niveis de mux 2:1 em S0 depois S1 · Dispositivo Vivo.",
  },
  "sf.nand3": {
    prompt:
      "NAND3: quando Y e low, como montar com NAND2, e por que NANDs largas ainda atrasam stacks CMOS no Dispositivo Vivo?",
    hint: "Y low so quando A=B=C=1 · Dispositivo Vivo.",
  },
  "sf.comp2": {
    prompt:
      "Compare 1 bit: escreva GT e EQ, como magnitude multi-bit ainda encadeia, e onde ALUs ainda emitem flags no Dispositivo Vivo?",
    hint: "EQ e XNOR; GT e A AND NOT B · Dispositivo Vivo.",
  },
  "sf.nor3": {
    prompt:
      "NOR3: quando Y e high, dual De Morgan de NAND3, e por que NORs largas ainda atrasam stacks de pull-up no Dispositivo Vivo?",
    hint: "Y high so quando A=B=C=0 · Dispositivo Vivo.",
  },
  "sf.pop2": {
    prompt:
      "Popcount2: por que isso e half-adder, como arvores ainda somam palavras largas, e onde ALUs ainda usam population count no Dispositivo Vivo?",
    hint: "Half-adder: XOR + AND · Dispositivo Vivo.",
  },
  "sf.skid": {
    prompt:
      "Skid buffer: quando upstream pode fire, o que FULL significa, e por que pipes ainda precisam de elasticidade sob backpressure no Dispositivo Vivo?",
    hint: "R_I = NOT FULL; V_O = FULL OR V_I · Dispositivo Vivo.",
  },
  "sf.credit": {
    prompt:
      "Creditos: o que NZ significa, quando GO pode fire, e por que devolucao de credito ainda evita overflow de buffer no Dispositivo Vivo?",
    hint: "GO = NZ AND REQ · Dispositivo Vivo.",
  },
  "sf.gray-sync": {
    prompt:
      "Gray sync: por que Gray antes de CDC, o que 2-FF faz por bit, e por que ponteiros binarios ainda glitcham FIFOs async no Dispositivo Vivo?",
    hint: "Dois registradores amostram G0/G1 · Dispositivo Vivo.",
  },
  "sf.prio3": {
    prompt:
      "Prio3: escreva as tres equacoes de grant, prove one-hot, e quando RR ainda ganha de prioridade fixa no Dispositivo Vivo?",
    hint: "Mascare prioridade baixa com NOT dos requests altos · Dispositivo Vivo.",
  },
  "sf.store-fwd": {
    prompt:
      "Store forward: quando um load pode pegar dado do store-buffer, o que TAG_EQ significa, e por que idade ainda ordena multiplos matches no Dispositivo Vivo?",
    hint: "FWD = ST_V AND TAG_EQ · Dispositivo Vivo.",
  },
  "sf.fifo-flag": {
    prompt:
      "Flags de FIFO: quando e EMPTY, quando FULL, e como FIFOs mais fundos ainda comparam ponteiros de leitura/escrita no Dispositivo Vivo?",
    hint: "EMPTY = NOT CNT0; FULL = CNT0 · Dispositivo Vivo.",
  },
  "sf.jal-link": {
    prompt:
      "Link JAL: que valor vai em rd, por que PC+1 (ou +4), e como RET ainda usa o link no Dispositivo Vivo?",
    hint: "Mux PC+1 vs 0 com JAL · Dispositivo Vivo.",
  },
  "sf.rotate2": {
    prompt:
      "Rotate vs shift: o que se preserva, como muxes ainda implementam rotate, e onde crypto/ALU ainda usam no Dispositivo Vivo?",
    hint: "Mux entre passa-direto e bits trocados · Dispositivo Vivo.",
  },
  "sf.mesi-m": {
    prompt:
      "MESI M: por que write em Exclusive vira Modified, o que Shared ainda exige antes, e como writeback ainda drena M no Dispositivo Vivo?",
    hint: "M = E AND W · Dispositivo Vivo.",
  },
  "sf.cla-cout": {
    prompt:
      "CLA Cout: expanda G∨(P∧Cin), quando generate mata Cin, e por que somadores largos ainda bloqueiam niveis CLA no Dispositivo Vivo?",
    hint: "Cout = G OR (P AND Cin) · Dispositivo Vivo.",
  },
  "sf.rob-ready": {
    prompt:
      "Issue de scoreboard: o que BUSY significa, quando SRC_RDY libera, e como ROB ainda retira em ordem no Dispositivo Vivo?",
    hint: "ISSUE = SRC_RDY AND NOT BUSY · Dispositivo Vivo.",
  },
  "sf.tri-read": {
    prompt:
      "Tri-state: quando Y pode seguir D, o que DRV significa, e por que buses multi-drop ainda brigam se dois OE estao high no Dispositivo Vivo?",
    hint: "DRV = OE; Y = D AND OE · Dispositivo Vivo.",
  },
  "sf.maj3": {
    prompt:
      "Majority3: expanda AB∨BC∨CA, quando um flip sozinho ainda perde, e onde TMR ainda vota assim no Dispositivo Vivo?",
    hint: "OR de ANDs aos pares · Dispositivo Vivo.",
  },
  "sf.wired-or": {
    prompt:
      "Wired-OR vs wired-AND: qual polaridade, quando pull-downs ainda importam, e como buses open-collector ainda usam isso no Dispositivo Vivo?",
    hint: "Y = A OR B · Dispositivo Vivo.",
  },
  "sf.debounce2": {
    prompt:
      "Debounce: por que duas amostras, como isso difere de um delay puro, e onde GPIO ainda precisa disso no Dispositivo Vivo?",
    hint: "AND de duas amostras sucessivas de A · Dispositivo Vivo.",
  },
  "sf.jk-tog": {
    prompt:
      "Toggle JK: complete a tabela JK para 00/01/10/11, por que 11 alterna, e onde contadores ainda encadeiam modo T no Dispositivo Vivo?",
    hint: "J=K=1 alterna; monte com XOR no D · Dispositivo Vivo.",
  },
  "sf.sr-hold": {
    prompt:
      "Latch SR: desenhe NORs cruzados, o que 00 faz, por que 11 e ilegal, e onde set/reset async ainda aparece no Dispositivo Vivo?",
    hint: "NOR cruzado; nunca dirija S=R=1 · Dispositivo Vivo.",
  },
  "sf.uart-bit": {
    prompt:
      "Bit UART: o que SHIFT faz, como start/stop ainda emolduram bytes, e por que baud ainda clocka o shifter no Dispositivo Vivo?",
    hint: "Registrador gated por SHIFT · Dispositivo Vivo.",
  },
  "sf.beat-two": {
    prompt:
      "Par de batida: quando e FIRE, quando e IDLE, e como STALL ainda fica entre eles no Dispositivo Vivo?",
    hint: "FIRE = V AND R; IDLE = NOT (V OR R) · Dispositivo Vivo.",
  },
  "sf.async-rst": {
    prompt:
      "Reset async: quando Q limpa sem CLK, por que active-low, e como o release ainda precisa de sync no Dispositivo Vivo?",
    hint: "AND/mux de reset sobre o path D · Dispositivo Vivo.",
  },
  "sf.por-sync": {
    prompt:
      "Sync POR: por que nao usar PORn cru como RUN, o que dois flops compram, e onde SoCs ainda encadeiam isso no Dispositivo Vivo?",
    hint: "Dois registradores amostram PORn · Dispositivo Vivo.",
  },
  "sf.oai21": {
    prompt:
      "OAI21: escreva Y, dual de AOI21, e por que portas complexas ainda encolhem CMOS estatico no Dispositivo Vivo?",
    hint: "NAND de C com (A OR B) · Dispositivo Vivo.",
  },
  "sf.tg-en": {
    prompt:
      "Enable TG: o que EN faz, por que TG completa quer gates complementares, e onde muxes ainda usam pass logic no Dispositivo Vivo?",
    hint: "Y = D AND EN · Dispositivo Vivo.",
  },
  "sf.demux14": {
    prompt:
      "DEMUX14: escreva Y0..Y3, como dualiza MUX4, e onde writes de memoria ainda usam byte enables assim no Dispositivo Vivo?",
    hint: "AND D com cada decode de S1S0 · Dispositivo Vivo.",
  },
  "sf.irq-mask": {
    prompt:
      "Mascara IRQ: o que IE significa, quando TAKE pode trap, e como enables aninhados ainda empilham no Dispositivo Vivo?",
    hint: "TAKE = IRQ AND IE · Dispositivo Vivo.",
  },
  "sf.sub-bin": {
    prompt:
      "Half-subtract: escreva D e BO, como full subtract ainda encadeia borrow, e onde ALUs ainda fazem A+~B+1 no Dispositivo Vivo?",
    hint: "D e XOR; BO e NOT A AND B · Dispositivo Vivo.",
  },
  "sf.eq-w2": {
    prompt:
      "EQ larga: por que XNOR por bit depois AND, como BEQ ainda usa esta flag, e o que quebra se um bit cair no Dispositivo Vivo?",
    hint: "AND dos dois XNORs · Dispositivo Vivo.",
  },
  "sf.jalr-base": {
    prompt:
      "JALR: de onde vem o alvo, como difere de JAL, e por que returns ainda usam jalr x0,0(ra) no Dispositivo Vivo?",
    hint: "AND de cada bit base com JALR · Dispositivo Vivo.",
  },
  "sf.lui-hi": {
    prompt:
      "LUI: quais bits recebem IMM, por que LO zera, e como AUIPC ainda difere somando PC no Dispositivo Vivo?",
    hint: "HI = IMM AND LUI; LO fica 0 no LUI · Dispositivo Vivo.",
  },
  "sf.load-al": {
    prompt:
      "Align: quando OK e low, por que word se importa com A0, e como loads desalinhados ainda falham no Dispositivo Vivo?",
    hint: "OK = NOT (WORD AND A0) · Dispositivo Vivo.",
  },
  "sf.cache-repl": {
    prompt:
      "Replace: quando voce escolhe vitima, o que FREE significa, e como LRU/dirty ainda refinam a escolha no Dispositivo Vivo?",
    hint: "VICT = MISS AND NOT FREE · Dispositivo Vivo.",
  },
  "sf.fwd-ab": {
    prompt:
      "Forward dual: quando FA e FB diferem, o que ANY significa para stall, e por que load-use ainda bloqueia ambos no Dispositivo Vivo?",
    hint: "Passe hazards para FA/FB; ANY e OR · Dispositivo Vivo.",
  },
  "sf.barrel2": {
    prompt:
      "Barrel: por que estagios log, o que S1S0 codifica, e onde ALUs ainda cascateiam muxes no Dispositivo Vivo?",
    hint: "Mux passa vs fios deslocados por S · Dispositivo Vivo.",
  },
  "sf.auipc": {
    prompt:
      "AUIPC: o que e somado ao PC, como difere de LUI, e onde PIC ainda usa no Dispositivo Vivo?",
    hint: "Quando AU, XOR PC com IMM; senao 0 · Dispositivo Vivo.",
  },
  "sf.kill-f": {
    prompt:
      "Kill F: quando KILL e high, o que acontece com F_V, e como flush ainda difere de stall no Dispositivo Vivo?",
    hint: "KILL = TAKE AND F_V · Dispositivo Vivo.",
  },
  "sf.haz-raw": {
    prompt:
      "RAW: o que MATCH significa, por que idade importa, e como forwarding ainda corrige muitos RAWs no Dispositivo Vivo?",
    hint: "RAW = MATCH AND OLDER_WR · Dispositivo Vivo.",
  },
  "sf.haz-waw": {
    prompt:
      "WAW: quando importa in-order vs OoO, o que SAME_RD significa, e como rename ainda mata WAW no Dispositivo Vivo?",
    hint: "WAW = SAME_RD AND BOTH_WR · Dispositivo Vivo.",
  },
  "sf.br-flush": {
    prompt:
      "Flush: o que MISP significa, quem e IN_PIPE, e como recovery ainda refaz fetch do PC correto no Dispositivo Vivo?",
    hint: "FLUSH = MISP AND IN_PIPE · Dispositivo Vivo.",
  },
  "sf.clk-en": {
    prompt:
      "Clock enable: por que nao AND o clock, o que o mux faz, e onde stalls de pipe ainda usam EN no Dispositivo Vivo?",
    hint: "Mux D vs Q antigo com EN no registrador · Dispositivo Vivo.",
  },
  "sf.store-sz": {
    prompt:
      "Tamanho de store: quais lanes sb vs sh tocam, por que WE ainda qualifica, e como sw ainda acende todas as lanes no Dispositivo Vivo?",
    hint: "AND WE com decodes de size nas lanes · Dispositivo Vivo.",
  },
  "sf.axi-fire": {
    prompt:
      "Fire AXI: mapeie AV/AR para VALID/READY, quando a batida confirma, e como canais W/R ainda se separam no Dispositivo Vivo?",
    hint: "FIRE = AV AND AR · Dispositivo Vivo.",
  },
  "sf.credit-ret": {
    prompt:
      "Retorno de credito: quando RET pulsa, o que INC faz no contador, e por que NZ ainda porta GO no Dispositivo Vivo?",
    hint: "INC segue RET · Dispositivo Vivo.",
  },
  "sf.skid-full": {
    prompt:
      "Skid FULL: o que HOLD significa, quando DRAIN limpa, e como R_I ainda cai quando FULL no Dispositivo Vivo?",
    hint: "FULL = HOLD AND NOT DRAIN · Dispositivo Vivo.",
  },
  "sf.mesi-s": {
    prompt:
      "MESI S: por que Exclusive nao pode ficar E sob read remoto, o que e RREM, e como M ainda faz writeback antes no Dispositivo Vivo?",
    hint: "S = E AND RREM · Dispositivo Vivo.",
  },
  "sf.tlb-hit": {
    prompt:
      "Hit TLB: o que VPN_EQ compara, por que V importa, e como um miss ainda caminha a page table no Dispositivo Vivo?",
    hint: "HIT = VPN_EQ AND V · Dispositivo Vivo.",
  },
  "sf.mmio-sel": {
    prompt:
      "MMIO: o que A_HI significa, por que AND com ST, e como loads ainda leem regs de device no Dispositivo Vivo?",
    hint: "DEV = A_HI AND ST · Dispositivo Vivo.",
  },
  "sf.fanout2": {
    prompt:
      "Fanout: o que OVER significa, por que so DRV nao basta, e como buffers ainda restauram margens no Dispositivo Vivo?",
    hint: "OK = DRV AND NOT OVER · Dispositivo Vivo.",
  },
  "sf.gray-bin": {
    prompt:
      "Gray→bin: escreva as equacoes, por que o MSB copia, e onde FIFO async ainda converte antes de comparar full/empty no Dispositivo Vivo?",
    hint: "B1=G1; B0=G1 XOR G0 · Dispositivo Vivo.",
  },
  "sf.sll2": {
    prompt:
      "SLL: o que preenche o bit novo, como difere de rotate, e onde escala de endereco ainda usa <<2 no Dispositivo Vivo?",
    hint: "Mux passa vs {A0,0} · Dispositivo Vivo.",
  },
  "sf.srl2": {
    prompt:
      "SRL vs SRA: o que preenche o MSB, por que unsigned quer zero, e onde mascaras ainda preferem SRL no Dispositivo Vivo?",
    hint: "Mux passa vs {0,A1} · Dispositivo Vivo.",
  },
  "sf.wb-sel3": {
    prompt:
      "WB sel3: quais ops escolhem MEM vs ALU vs PC+4, e como JAL ainda precisa do caminho de link no Dispositivo Vivo?",
    hint: "Arvore de muxes em S0/S1 · Dispositivo Vivo.",
  },
  "sf.pred-t": {
    prompt:
      "Pred T: o que HIST guarda, quando PRED dirige o fetch, e como mispredict ainda faz flush no Dispositivo Vivo?",
    hint: "PRED = BR AND HIST · Dispositivo Vivo.",
  },
  "sf.btb-hit": {
    prompt:
      "Hit BTB: o que a tag compara, por que V importa, e como miss ainda cai para PC+4 no Dispositivo Vivo?",
    hint: "HIT = TAG_EQ AND V · Dispositivo Vivo.",
  },
  "sf.ecc-par": {
    prompt:
      "ECC de paridade: quando ERR sobe, o que cobertura de 1 bit significa, e por que SECDED ainda precisa de mais bits no Dispositivo Vivo?",
    hint: "ERR = D XOR P · Dispositivo Vivo.",
  },
  "sf.pte-v": {
    prompt:
      "PTE V/R: quando OK e low, o que page fault ainda significa, e como bits W/X ainda refinam permissao no Dispositivo Vivo?",
    hint: "OK = V AND R · Dispositivo Vivo.",
  },
  "sf.noc-route": {
    prompt:
      "Rota NoC: o que MATCH compara, por que AND com V, e como creditos ainda liberam o VC no Dispositivo Vivo?",
    hint: "GO = MATCH AND V · Dispositivo Vivo.",
  },
  "sf.spi-fire": {
    prompt:
      "SPI: por que CSn porta o shift, o que bordas SCK fazem, e como multi-slave ainda compartilha SCK/MOSI no Dispositivo Vivo?",
    hint: "SHIFT = NOT CSn AND SCK · Dispositivo Vivo.",
  },
  "sf.johnson3": {
    prompt:
      "Johnson: desenhe o feedback twisted, liste o ciclo de 4 estados, e por que decode ainda ganha de binario no Dispositivo Vivo?",
    hint: "N0 = NOT Q1; N1 = Q0 · Dispositivo Vivo.",
  },
  "sf.series-n": {
    prompt:
      "Series nMOS: quando PD conduz, historia dual de pMOS paralelo, e por que altura de stack ainda atrasa NAND no Dispositivo Vivo?",
    hint: "PD = A AND B · Dispositivo Vivo.",
  },
  "sf.clk-gate": {
    prompt:
      "Clock gate: por que AND e o modelo toy, que risco de glitch resta, e por que flops de enable ainda batem AND cru no Dispositivo Vivo?",
    hint: "GCLK = CLK AND EN · Dispositivo Vivo.",
  },
  "sf.retain-en": {
    prompt:
      "Retention: o que SAVE significa, por que VRET tem que ficar up, e como balloon latches ainda guardam bits no Dispositivo Vivo?",
    hint: "HOLD = SAVE AND VRET · Dispositivo Vivo.",
  },
  "sf.schmitt-t": {
    prompt:
      "Schmitt: o que histerese faz, por que HI importa, e onde botoes ainda preferem entradas Schmitt no Dispositivo Vivo?",
    hint: "OUT = IN AND HI · Dispositivo Vivo.",
  },
  "sf.csr-we": {
    prompt:
      "Write CSR: o que decode CSR significa, por que WE ainda qualifica, e como CSRs com side-effect ainda trapam ops ilegais no Dispositivo Vivo?",
    hint: "WOK = CSR AND WE · Dispositivo Vivo.",
  },
  "sf.mret-pc": {
    prompt:
      "MRET: o que MEPC guardava, quando e restaurado, e como privilegio ainda cai no Dispositivo Vivo?",
    hint: "AND de cada bit MEPC com MRET · Dispositivo Vivo.",
  },
  "sf.mie-bit": {
    prompt:
      "MIE: onde vive, como difere de bits mie por causa, e por que handlers ainda limpam MIE na entrada no Dispositivo Vivo?",
    hint: "TAKE = MIE AND IRQ · Dispositivo Vivo.",
  },
  "sf.mepc-sv": {
    prompt:
      "Save MEPC: quando o PC e escrito, o que MRET depois le, e como epc[0] comprimido ainda importa no Dispositivo Vivo?",
    hint: "EPC = TRAP AND PC · Dispositivo Vivo.",
  },
  "sf.i2c-ack": {
    prompt:
      "ACK I2C: quem dirige SDA, quando ADDR bate, e como NACK ainda termina a transferencia no Dispositivo Vivo?",
    hint: "ACK = ADDR AND SLV · Dispositivo Vivo.",
  },
  "sf.apb-psel": {
    prompt:
      "APB: o que PSEL vs PENABLE significam, quando a transferencia dispara, e como wait states ainda esticam ACCESS no Dispositivo Vivo?",
    hint: "XFER = PSEL AND PEN · Dispositivo Vivo.",
  },
  "sf.uart-st": {
    prompt:
      "Start UART: o que IDLE significa, por que RX caindo inicia o frame, e como baud ainda amostra no meio do bit no Dispositivo Vivo?",
    hint: "START = IDLE AND NOT RX · Dispositivo Vivo.",
  },
  "sf.sra2": {
    prompt:
      "SRA vs SRL: o que preenche o MSB, por que divisao signed precisa, e onde immediates ainda usam srai no Dispositivo Vivo?",
    hint: "Mux passa vs {A1,A1} · Dispositivo Vivo.",
  },
  "sf.mesi-e": {
    prompt:
      "MESI E: o que UNIQ significa, como E difere de S/M, e por que write local depois ainda sobe para M no Dispositivo Vivo?",
    hint: "E = FILL AND UNIQ · Dispositivo Vivo.",
  },
  "sf.ahb-rdy": {
    prompt:
      "AHB: o que HSEL vs HREADY significam, quando o beat termina, e como wait states ainda esticam HREADY low no Dispositivo Vivo?",
    hint: "DONE = HSEL AND HREADY · Dispositivo Vivo.",
  },
  "sf.qspi-cs": {
    prompt:
      "CS QSPI: por que CSn e active-low, o que CMD significa, e como multi-IO ainda compartilha CS no Dispositivo Vivo?",
    hint: "ACTIVE = NOT CSn AND CMD · Dispositivo Vivo.",
  },
  "sf.tag-way": {
    prompt:
      "Way OR: o que cada Wi significa, por que OR e nao XOR, e como mais ways ainda dobram no Dispositivo Vivo?",
    hint: "HIT = W0 OR W1 · Dispositivo Vivo.",
  },
  "sf.mshr-a": {
    prompt:
      "MSHR: o que FREE significa, por que multiplos misses precisam slots, e como MSHRs cheios ainda stallam o core no Dispositivo Vivo?",
    hint: "ALLOC = MISS AND FREE · Dispositivo Vivo.",
  },
  "sf.bank-cf": {
    prompt:
      "Conflito de bank: o que e um bank, por que A∧B stalla, e como mais banks ainda sobem paralelismo no Dispositivo Vivo?",
    hint: "CONF = A AND B · Dispositivo Vivo.",
  },
  "sf.por": {
    prompt:
      "POR: o que VOK sente, por que DLY existe, e como brownout ainda reasserta reset no Dispositivo Vivo?",
    hint: "RST_N = VOK AND DLY · Dispositivo Vivo.",
  },
  "sf.nmi": {
    prompt:
      "NMI: como difere de IRQ maskable, o que EN arma, e por que firmware ainda nao soft-mask no Dispositivo Vivo?",
    hint: "TRAP = NMI AND EN · Dispositivo Vivo.",
  },
  "sf.aoi22": {
    prompt:
      "AOI22: por que arvores series/parallel n/p batem a equacao, quando ganha de duas gates discretas, e como OAI e o dual no Dispositivo Vivo?",
    hint: "Y = NOT ((A AND B) OR (C AND D)) · Dispositivo Vivo.",
  },
  "sf.lvds": {
    prompt:
      "LVDS: por que um par ganha de single-ended, o que EN gateia, e como terminacao ainda precisa Z0/2 no Dispositivo Vivo?",
    hint: "DIFF = EN AND PAIR · Dispositivo Vivo.",
  },
  "sf.pmp-en": {
    prompt:
      "PMP: o que MATCH cobre (NAPOT/TOR/OFF), por que bits EN/L importam, e como prioridade ainda anda entries de cima para baixo no Dispositivo Vivo?",
    hint: "HIT = MATCH AND EN · Dispositivo Vivo.",
  },
  "sf.ham-sy": {
    prompt:
      "Syndrome Hamming: o que cada Si checa, por que OR-reduce detecta erro, e como o valor do syndrome ainda aponta o bit ruim no Dispositivo Vivo?",
    hint: "ERR = S0 OR S1 · Dispositivo Vivo.",
  },
  "sf.meip": {
    prompt:
      "MEIP: quem seta o bit (PLIC/core), como difere de SEIP, e por que MSTATUS.MIE global ainda gateia IRQs aninhados no Dispositivo Vivo?",
    hint: "IRQ = MEIP AND MIE · Dispositivo Vivo.",
  },
  "sf.gray-f": {
    prompt:
      "Gray full: o que WEQ compara apos invert de MSB, por que gray ainda cruza CDC, e como almost-full ainda precisa slack no Dispositivo Vivo?",
    hint: "FULL = WEQ AND MSB · Dispositivo Vivo.",
  },
  "sf.bus-h": {
    prompt:
      "Bus hold: o que KE enable, por que Z e exigido, e como drivers fortes ainda vencem o keeper no Dispositivo Vivo?",
    hint: "HOLD = KE AND Z · Dispositivo Vivo.",
  },
  "sf.ld-use": {
    prompt:
      "Load-use: por que dados de MEM chegam tarde demais para EX, o que USE detecta, e como um bubble ainda insere no Dispositivo Vivo?",
    hint: "STALL = LOAD AND USE · Dispositivo Vivo.",
  },
  "sf.pwm-f": {
    prompt:
      "Fire PWM: o que LT compara, por que EN apaga o pino, e como o periodo ainda wrapa o contador no Dispositivo Vivo?",
    hint: "PWM = LT AND EN · Dispositivo Vivo.",
  },
  "sf.w-last": {
    prompt:
      "WLAST: o que o comprimento de burst ainda conta, por que WREADY ainda emparelha, e como a resposta B ainda segue o ultimo beat no Dispositivo Vivo?",
    hint: "END = WVALID AND WLAST · Dispositivo Vivo.",
  },
  "sf.aw-fire": {
    prompt:
      "Canal AW: o que AWLEN/AWBURST ainda significam, por que emparelha com data W, e como B ainda fecha o write no Dispositivo Vivo?",
    hint: "AW = AWVALID AND AWREADY · Dispositivo Vivo.",
  },
  "sf.wstrb": {
    prompt:
      "WSTRB: o que cada bit ainda mascara, por que writes narrow ainda precisam de strobes, e como stores unaligned ainda separam no Dispositivo Vivo?",
    hint: "BE = WSTRB AND WVALID · Dispositivo Vivo.",
  },
  "sf.bimod": {
    prompt:
      "Bimodal: o que contadores de 2 bits ainda fazem, por que weakly taken ainda vira, e como ainda difere de gshare no Dispositivo Vivo?",
    hint: "TK = SAT AND BR · Dispositivo Vivo.",
  },
  "sf.vih": {
    prompt:
      "VIH: o que noise margin high ainda e (VOH−VIH), por que limiares TTL/CMOS ainda diferem, e como bandas indefinidas ainda ficam entre VIL e VIH no Dispositivo Vivo?",
    hint: "HI = VIN AND VIH · Dispositivo Vivo.",
  },
  "sf.mesi-i": {
    prompt:
      "MESI-I: o que Shared/Exclusive ainda viram, por que Modified ainda faz writeback primeiro, e como snoop ainda forca Invalid no Dispositivo Vivo?",
    hint: "I = INV AND HIT · Dispositivo Vivo.",
  },
  "sf.awlen": {
    prompt:
      "AWLEN: o que beats = LEN+1 ainda significa, por que FIXED/INCR/WRAP ainda acoplam a isso, e como WLAST ainda conta para baixo no Dispositivo Vivo?",
    hint: "N = LEN AND AW · Dispositivo Vivo.",
  },
  "sf.illegal": {
    prompt:
      "Illegal: o que mcause ainda registra, por que MTVAL ainda captura a instr, e como MRET ainda retorna apos handler no Dispositivo Vivo?",
    hint: "ILL = BAD AND DEC · Dispositivo Vivo.",
  },
  "sf.tl-d": {
    prompt:
      "TileLink D: o que AccessAck/Grant ainda significam, por que opcode ainda emparelha com A, e como denied ainda falha no Dispositivo Vivo?",
    hint: "D = DVALID AND DREADY · Dispositivo Vivo.",
  },
  "sf.tage": {
    prompt:
      "TAGE: o que comprimentos geometricos ainda fazem, por que provider/alt ainda diferem, e como ainda bate gshare puro no Dispositivo Vivo?",
    hint: "TK = TAG AND BR · Dispositivo Vivo.",
  },
  "sf.prio": {
    prompt:
      "Case priority: o que parallel_case ainda muda, por que ordem ainda importa, e como unique ainda difere no Dispositivo Vivo?",
    hint: "SEL = HIT AND EN · Dispositivo Vivo.",
  },
  "sf.ratio": {
    prompt:
      "Ratioed: o que sizing ainda define VOL, por que potencia estatica ainda queima, e como ainda difere de CMOS complementar no Dispositivo Vivo?",
    hint: "OK = PD AND PU · Dispositivo Vivo.",
  },
  "sf.safe-f": {
    prompt:
      "FSM safe: o que default ainda faz, por que one-hot ainda ajuda, e como SEU ainda corrompe estado no Dispositivo Vivo?",
    hint: "SAFE = BAD AND EN · Dispositivo Vivo.",
  },
  "sf.minp": {
    prompt:
      "Periodo minimo: o que Tsu ainda soma, por que useful skew ainda ajuda, e como hold ainda e separado no Dispositivo Vivo?",
    hint: "TMIN = TCO AND LOGIC · Dispositivo Vivo.",
  },
  "sf.moesi-o": {
    prompt:
      "MOESI-O: o que difere de Modified, por que drop silencioso ainda precisa de writeback, e como snoops ainda fonteiam data no Dispositivo Vivo?",
    hint: "O = DIRTY AND SHARE · Dispositivo Vivo.",
  },
  "sf.priv-s": {
    prompt:
      "Priv-S: o que U ainda faz fault, por que M ainda sobrescreve, e como sstatus.SPP ainda rastreia modo previo no Dispositivo Vivo?",
    hint: "OK = NEED AND S · Dispositivo Vivo.",
  },
  "sf.elmore": {
    prompt:
      "Elmore: o que sum-of-RC ainda estima, por que distribuido ainda bate lumped, e como FO4 ainda compara no Dispositivo Vivo?",
    hint: "D = R AND C · Dispositivo Vivo.",
  },
  "sf.axi-b": {
    prompt:
      "AXI B: o que BRESP ainda codifica, por que ID ainda retorna, e como outstanding ainda drena no Dispositivo Vivo?",
    hint: "B = BVALID AND BREADY · Dispositivo Vivo.",
  },
  "sf.rob-f": {
    prompt:
      "ROB cheio: o que retirement ainda libera, por que o mais velho ainda commit, e como flist ainda emparelha no Dispositivo Vivo?",
    hint: "STALL = DISP AND FULL · Dispositivo Vivo.",
  },
  "sf.consen": {
    prompt:
      "Consensus: o que hazard ainda precisa, por que ambos produtos ainda implicam Y, e como Quine ainda usa no Dispositivo Vivo?",
    hint: "Y = XY AND X'Y · Dispositivo Vivo.",
  },
  "sf.casex": {
    prompt:
      "Casex: o que X ainda mascara, por que casez ainda difere em Z, e como synth ainda avisa no Dispositivo Vivo?",
    hint: "HIT = PAT AND X · Dispositivo Vivo.",
  },
  "sf.axi-w": {
    prompt:
      "AXI W: o que WLAST ainda termina, por que WSTRB ainda mascara, e como AW ainda emparelha no Dispositivo Vivo?",
    hint: "W = WVALID AND WREADY · Dispositivo Vivo.",
  },
  "sf.axi-aw": {
    prompt:
      "AXI AW: o que AWLEN ainda conta, por que AWSIZE ainda define width, e como ID ainda marca no Dispositivo Vivo?",
    hint: "AW = AWVALID AND AWREADY · Dispositivo Vivo.",
  },
  "sf.tl-b": {
    prompt:
      "TileLink B: o que Probe ainda pede, por que C ainda ack, e como permissions ainda caem no Dispositivo Vivo?",
    hint: "B = BVALID AND BREADY · Dispositivo Vivo.",
  },
  "sf.tl-e": {
    prompt:
      "TileLink E: o que Grant ainda precisa, por que sink ainda bate, e como D ainda completa no Dispositivo Vivo?",
    hint: "E = EVALID AND EREADY · Dispositivo Vivo.",
  },
  "sf.chi-dat": {
    prompt:
      "CHI DAT: o que DBID ainda marca, por que CompData ainda fecha, e como SNP ainda emparelha no Dispositivo Vivo?",
    hint: "GO = DAT AND CRED · Dispositivo Vivo.",
  },
  "sf.chi-rsp": {
    prompt:
      "CHI RSP: o que Comp ainda finaliza, por que credit ainda limita, e como Req ainda libera no Dispositivo Vivo?",
    hint: "GO = RSP AND CRED · Dispositivo Vivo.",
  },
  "sf.wlast": {
    prompt:
      "WLAST: o que AWLEN ainda prevê, por que B ainda espera, e como narrow ainda empacota no Dispositivo Vivo?",
    hint: "DONE = W AND LAST · Dispositivo Vivo.",
  },
  "sf.rlast": {
    prompt:
      "RLAST: o que ARLEN ainda prevê, por que RID ainda bate, e como wrap ainda limita no Dispositivo Vivo?",
    hint: "DONE = R AND LAST · Dispositivo Vivo.",
  },

  "sf.uif": {
    prompt:
      "Unique if: o que assertion ainda dispara, por que priority ainda difere, e como unique case ainda emparelha no Dispositivo Vivo?",
    hint: "BAD = A AND B · Dispositivo Vivo.",
  },
  "sf.pif": {
    prompt:
      "Priority if: o que depois ainda mascara, por que unique ainda proibe overlap, e como casex ainda aninha no Dispositivo Vivo?",
    hint: "HIT = FIRST AND EN · Dispositivo Vivo.",
  },
  "sf.infl": {
    prompt:
      "Latch inferido: o que else ainda fecha, por que always_comb ainda ajuda, e como full_case ainda mente no Dispositivo Vivo?",
    hint: "LAT = IF AND MISS · Dispositivo Vivo.",
  },
  "sf.block": {
    prompt:
      "Blocking: o que NBA ainda adia, por que combo ainda usa =, e como race ainda aparece no Dispositivo Vivo?",
    hint: "NOW = SEQ AND SAME · Dispositivo Vivo.",
  },
  "sf.nba": {
    prompt:
      "NBA: o que flop ainda prefere <=, por que RHS ainda amostra old, e como pipeline ainda encadeia no Dispositivo Vivo?",
    hint: "Q = CLK AND D · Dispositivo Vivo.",
  },
  "sf.alwc": {
    prompt:
      "always_comb: o que latch ainda marca, por que always @* ainda e antigo, e como functions ainda aninham no Dispositivo Vivo?",
    hint: "OK = SENS AND FULL · Dispositivo Vivo.",
  },
  "sf.genv": {
    prompt:
      "genvar: o que elaborate ainda desenrola, por que genvar ainda nao e runtime, e como localparam ainda limita no Dispositivo Vivo?",
    hint: "OK = GEN AND N · Dispositivo Vivo.",
  },

  "sf.shannon": {
    prompt:
      "Shannon: o que BDD ainda constroi, por que cofator negativo ainda emparelha, e como mux ainda implementa no Dispositivo Vivo?",
    hint: "F = X AND FX · Dispositivo Vivo.",
  },
  "sf.quine": {
    prompt:
      "Quine: o que tabela ainda emparelha, por que essential ainda cobre, e como Petrick ainda fecha no Dispositivo Vivo?",
    hint: "PI = M1 AND M2 · Dispositivo Vivo.",
  },
  "sf.absorb": {
    prompt:
      "Absorb: o que idempotent ainda emparelha, por que AB ainda e redundante, e como SOP ainda encolhe no Dispositivo Vivo?",
    hint: "Y segue A quando A∨AB · Dispositivo Vivo.",
  },
  "sf.distrib": {
    prompt:
      "Distribute: o que dual ainda troca, por que fatorar ainda economiza gates, e como AOI ainda usa no Dispositivo Vivo?",
    hint: "Y = A AND BC · Dispositivo Vivo.",
  },
  "sf.dmorg": {
    prompt:
      "DeMorgan: o que bubble ainda empurra, por que NOR ainda e dual, e como CMOS ainda implementa no Dispositivo Vivo?",
    hint: "Y = NA AND NB · Dispositivo Vivo.",
  },
  "sf.dual": {
    prompt:
      "Dual: o que teorema ainda dualiza, por que identity ainda flipa, e como DeMorgan ainda emparelha no Dispositivo Vivo?",
    hint: "OR = AND AND SWAP · Dispositivo Vivo.",
  },
  "sf.unate": {
    prompt:
      "Unate: o que binate ainda bloqueia Espresso, por que cofatores ainda comparam, e como covers ainda ficam single-rail no Dispositivo Vivo?",
    hint: "U = F AND MONO · Dispositivo Vivo.",
  },

  "sf.iq-e": {
    prompt:
      "IQ vazio: o que wake ainda enche, por que ready ainda gateia, e como ports ainda claim no Dispositivo Vivo?",
    hint: "IDLE = SCHED AND EMPTY · Dispositivo Vivo.",
  },
  "sf.lsq-f": {
    prompt:
      "LSQ cheio: o que commit ainda drena, por que loads ainda alocam, e como stores ainda seguram no Dispositivo Vivo?",
    hint: "STALL = MEM AND FULL · Dispositivo Vivo.",
  },
  "sf.st-fwd": {
    prompt:
      "Store forward: o que partial ainda bloqueia, por que age ainda escolhe, e como mem ainda faz bypass no Dispositivo Vivo?",
    hint: "FWD = LD AND MATCH · Dispositivo Vivo.",
  },
  "sf.ld-kill": {
    prompt:
      "Load kill: o que replay ainda segue, por que ROB ainda squash, e como MD ainda treina no Dispositivo Vivo?",
    hint: "KILL = LD AND VIOL · Dispositivo Vivo.",
  },
  "sf.tage-a": {
    prompt:
      "TAGE alloc: o que useful ainda protege, por que provider ainda update, e como altpred ainda ajuda no Dispositivo Vivo?",
    hint: "NEW = MISS AND ALLOC · Dispositivo Vivo.",
  },
  "sf.btb-f": {
    prompt:
      "BTB cheio: o que LRU ainda escolhe, por que target ainda update, e como RAS ainda emparelha no Dispositivo Vivo?",
    hint: "EVICT = BR AND FULL · Dispositivo Vivo.",
  },
  "sf.ras-f": {
    prompt:
      "RAS cheio: o que underflow ainda faulta, por que repair ainda snapshot, e como deep ainda aninha no Dispositivo Vivo?",
    hint: "DROP = CALL AND FULL · Dispositivo Vivo.",
  },

  "sf.axi-r": {
    prompt:
      "AXI R: o que RLAST ainda marca, por que RRESP ainda emparelha, e como RID ainda bate AR no Dispositivo Vivo?",
    hint: "R = RVALID AND RREADY · Dispositivo Vivo.",
  },
  "sf.axi-ex": {
    prompt:
      "AXI exclusive: o que EXOKAY ainda significa, por que snoop ainda limpa, e como LOCK ainda difere no Dispositivo Vivo?",
    hint: "OK = EXCL AND MATCH · Dispositivo Vivo.",
  },
  "sf.tl-c": {
    prompt:
      "TileLink C: o que ProbeAck ainda carrega, por que Release ainda emparelha, e como D ainda completa no Dispositivo Vivo?",
    hint: "C = CVALID AND CREADY · Dispositivo Vivo.",
  },
  "sf.chi-snp": {
    prompt:
      "CHI snoop: o que SNPRESP ainda retorna, por que credit ainda limita, e como Comp ainda fecha no Dispositivo Vivo?",
    hint: "GO = SNP AND CRED · Dispositivo Vivo.",
  },
  "sf.noc-vc": {
    prompt:
      "NoC VC: o que HOL ainda bloqueia, por que credits ainda por VC, e como escape ainda quebra deadlock no Dispositivo Vivo?",
    hint: "GO = FLIT AND VC · Dispositivo Vivo.",
  },
  "sf.id-cam": {
    prompt:
      "ID CAM: o que out-of-order ainda precisa, por que RID/BID ainda batem, e como free-list ainda recicla no Dispositivo Vivo?",
    hint: "HIT = ID AND TAG · Dispositivo Vivo.",
  },
  "sf.wrap-b": {
    prompt:
      "WRAP: o que boundary ainda e size×len, por que INCR ainda difere, e como FIXED ainda fica parado no Dispositivo Vivo?",
    hint: "OK = WRAP AND BOUND · Dispositivo Vivo.",
  },

  "sf.miller-c": {
    prompt:
      "Miller: o que (1+A) ainda multiplica, por que Cgd ainda domina a entrada, e como ainda freia edges no Dispositivo Vivo?",
    hint: "CM = CGD AND GAIN · Dispositivo Vivo.",
  },
  "sf.trip-p": {
    prompt:
      "Trip: o que forca PMOS/NMOS ainda seta VM, por que sizing ainda move, e como noise margins ainda dependem no Dispositivo Vivo?",
    hint: "SW = VIN AND MID · Dispositivo Vivo.",
  },
  "sf.fo4": {
    prompt:
      "FO4: o que logical effort ainda usa, por que processo ainda normaliza nele, e como path effort ainda empilha no Dispositivo Vivo?",
    hint: "OK = DRV AND FO4 · Dispositivo Vivo.",
  },
  "sf.nbud": {
    prompt:
      "Budget de ruido: o que NMH=VOH−VIH ainda e, por que NML=VIL−VOL ainda emparelha, e como supply ainda encolhe os dois no Dispositivo Vivo?",
    hint: "OK = NMH AND NML · Dispositivo Vivo.",
  },
  "sf.vil-n": {
    prompt:
      "VIL noise: o que bounce acoplado ainda soma, por que ground ainda bounce, e como NML ainda orca no Dispositivo Vivo?",
    hint: "OK = LOW AND NOISE · Dispositivo Vivo.",
  },
  "sf.vih-n": {
    prompt:
      "VIH noise: o que droop de supply ainda subtrai, por que crosstalk ainda dipa, e como NMH ainda orca no Dispositivo Vivo?",
    hint: "OK = HIGH AND NOISE · Dispositivo Vivo.",
  },
  "sf.vsat": {
    prompt:
      "Rail sat: o que regiao linear ainda falha, por que Ron ainda cai em sat, e como VOL/VOH ainda citam no Dispositivo Vivo?",
    hint: "RAIL = DRIVE AND SAT · Dispositivo Vivo.",
  },

  "sf.priv-u": {
    prompt:
      "Priv-U: o que ecall ainda eleva, por que CSR ainda faz trap, e como PMP ainda empilha no Dispositivo Vivo?",
    hint: "OK = NEED AND U · Dispositivo Vivo.",
  },
  "sf.pmp-r": {
    prompt:
      "PMP R: o que lock ainda congela, por que TOR/NAPOT ainda batem, e como MPRV ainda remapeia no Dispositivo Vivo?",
    hint: "OK = HIT AND R · Dispositivo Vivo.",
  },
  "sf.pmp-w": {
    prompt:
      "PMP W: o que R=0 W=1 ainda significa, por que execute ainda e separado, e como faults ainda setam mtval no Dispositivo Vivo?",
    hint: "OK = HIT AND W · Dispositivo Vivo.",
  },
  "sf.pmp-x": {
    prompt:
      "PMP X: o que NX ainda bloqueia, por que W^X ainda endurece, e como ainda emparelha com PTE X no Dispositivo Vivo?",
    hint: "OK = HIT AND X · Dispositivo Vivo.",
  },
  "sf.satp-m": {
    prompt:
      "SATP: o que MODE=Bare ainda faz, por que ASID ainda marca TLB, e como SFENCE ainda sincroniza no Dispositivo Vivo?",
    hint: "VM = MODE AND EN · Dispositivo Vivo.",
  },
  "sf.epc-a": {
    prompt:
      "EPC align: o que IALIGN ainda enforce, por que +2/+4 ainda importam, e como MRET ainda restaura no Dispositivo Vivo?",
    hint: "OK = PC AND ALIGN · Dispositivo Vivo.",
  },
  "sf.mtval-z": {
    prompt:
      "MTVAL zero: quais causes ainda zeram, por que handlers ainda fazem branch, e como ainda emparelha com mepc no Dispositivo Vivo?",
    hint: "Z = TRAP AND NONE · Dispositivo Vivo.",
  },

  "sf.dir-o": {
    prompt:
      "Directory: o que bitvectors ainda rastreiam sharers, por que snoops ainda fazem fan-out, e como ainda escala vs broadcast no Dispositivo Vivo?",
    hint: "OWN = HOME AND REQ · Dispositivo Vivo.",
  },
  "sf.stlb-m": {
    prompt:
      "STLB: o que fill ainda promove para L1, por que shootdowns ainda invalidam os dois, e como walk cache ainda difere no Dispositivo Vivo?",
    hint: "HIT = L1M AND ST · Dispositivo Vivo.",
  },
  "sf.g-bit": {
    prompt:
      "G-bit: o que SFENCE ainda flushea, por que kernel ainda usa G, e como ASID ainda bate non-global no Dispositivo Vivo?",
    hint: "GLOB = G AND V · Dispositivo Vivo.",
  },
  "sf.pte-u": {
    prompt:
      "PTE U: o que SUM ainda permite supervisor, por que U=0 ainda faz trap em U-mode, e como PMP ainda empilha no Dispositivo Vivo?",
    hint: "OK = V AND U · Dispositivo Vivo.",
  },
  "sf.pte-a": {
    prompt:
      "PTE A: o que hardware ainda atualiza, por que software ainda limpa, e como A=0 ainda pode fault no Dispositivo Vivo?",
    hint: "SET = ACC AND V · Dispositivo Vivo.",
  },
  "sf.pte-d": {
    prompt:
      "PTE D: o que writeback ainda precisa, por que store com D=0 ainda pode fault, e como ainda emparelha com A no Dispositivo Vivo?",
    hint: "DIRTY = WR AND V · Dispositivo Vivo.",
  },
  "sf.mshr-f": {
    prompt:
      "MSHR cheio: o que merge ainda faz na mesma linha, por que outstanding ainda limita ILP, e como fill ainda libera slot no Dispositivo Vivo?",
    hint: "STALL = FULL AND MISS · Dispositivo Vivo.",
  },

  "sf.jit": {
    prompt:
      "Jitter: o que period jitter ainda e, por que PLL ainda filtra, e como uncertainty ainda orca no Dispositivo Vivo?",
    hint: "JIT = EDGE AND NOISE · Dispositivo Vivo.",
  },
  "sf.mcyc": {
    prompt:
      "Multi-cycle: o que hold ainda aperta, por que false path ainda difere, e como STA ainda precisa das duas bordas no Dispositivo Vivo?",
    hint: "OK = PATH AND N · Dispositivo Vivo.",
  },
  "sf.fpath": {
    prompt:
      "False path: o que crossings async ainda precisam, por que over-except ainda esconde bugs, e como multi-cycle ainda difere no Dispositivo Vivo?",
    hint: "FP = EXC AND TIMED · Dispositivo Vivo.",
  },
  "sf.slack": {
    prompt:
      "Slack: o que negativo ainda significa, por que WNS/TNS ainda agregam, e como hold slack ainda inverte o sentido no Dispositivo Vivo?",
    hint: "POS = REQ AND ARR · Dispositivo Vivo.",
  },
  "sf.unc": {
    prompt:
      "Uncertainty: o que OCV ainda soma, por que CRPR ainda devolve, e como derates de library ainda empilham no Dispositivo Vivo?",
    hint: "UNC = JIT AND SKEW · Dispositivo Vivo.",
  },
  "sf.duty": {
    prompt:
      "Duty: o que DDR ainda precisa de 50%, por que PLL ainda corrige, e como pulse latches ainda falham no Dispositivo Vivo?",
    hint: "OK = HI AND LO · Dispositivo Vivo.",
  },
  "sf.reconv": {
    prompt:
      "CRPR: o que reconvergencia ainda e, por que skew puro ainda difere, e como OCV ainda emparelha no Dispositivo Vivo?",
    hint: "CRPR = A AND B · Dispositivo Vivo.",
  },

  "sf.illeg": {
    prompt:
      "Estado ilegal: o que distancia de Hamming ainda compra, por que binario ainda e mais denso, e como detectores ainda fazem OR de pares no Dispositivo Vivo?",
    hint: "ILL = A AND B · Dispositivo Vivo.",
  },
  "sf.vend": {
    prompt:
      "Vending: o que troco ainda devolve, por que lockout ainda bloqueia double vend, e como Mealy ainda dispara cedo no Dispositivo Vivo?",
    hint: "DISP = COIN AND SEL · Dispositivo Vivo.",
  },
  "sf.ufsm": {
    prompt:
      "FSM UART: o que sample mid-bit ainda faz, por que stop ainda checa framing, e como overrun ainda dropa bytes no Dispositivo Vivo?",
    hint: "RX = START AND IDLE · Dispositivo Vivo.",
  },
  "sf.hamp": {
    prompt:
      "Hamming: o que distancia-2 ainda detecta, por que Gray ainda e vizinho HD=1, e como SECDED ainda usa parity no Dispositivo Vivo?",
    hint: "HD = D0 AND D1 · Dispositivo Vivo.",
  },
  "sf.rst-s": {
    prompt:
      "Estado de reset: o que async vs sync ainda muda, por que default safe ainda emparelha, e como POR ainda segura mais no Dispositivo Vivo?",
    hint: "INIT = RST AND GO · Dispositivo Vivo.",
  },
  "sf.genc": {
    prompt:
      "Encode Gray: o que XOR ainda e a formula real, por que este lab ainda faz AND do par, e como pointers ainda ficam HD=1 no Dispositivo Vivo?",
    hint: "G = B AND SH · Dispositivo Vivo.",
  },
  "sf.ovlap": {
    prompt:
      "Mealy overlap: o que non-overlap ainda espera, por que Moore ainda atrasa um ciclo, e como detectores de sequencia ainda compartilham prefixos no Dispositivo Vivo?",
    hint: "MEALY = IN AND ST · Dispositivo Vivo.",
  },

  "sf.pseudo": {
    prompt:
      "Pseudo-nMOS: o que load gated ainda economiza potencia, por que razao ainda importa, e como NOR ainda paralela nMOS no Dispositivo Vivo?",
    hint: "LO = N AND LOAD · Dispositivo Vivo.",
  },
  "sf.domino": {
    prompt:
      "Domino: o que precharge ainda faz, por que keeper ainda luta com leakage, e como footers ainda cortam caminhos no Dispositivo Vivo?",
    hint: "DYN = EVAL AND PD · Dispositivo Vivo.",
  },
  "sf.chrg": {
    prompt:
      "Charge share: o que restore de precharge ainda corrige, por que keepers ainda ajudam, e como ordem de stack ainda importa no Dispositivo Vivo?",
    hint: "DROP = SHARE AND FLOAT · Dispositivo Vivo.",
  },
  "sf.leak": {
    prompt:
      "Leak: o que stacking ainda reduz Ioff, por que high-Vt ainda ajuda, e como power-gating ainda corta trilhos no Dispositivo Vivo?",
    hint: "I = OFF AND STACK · Dispositivo Vivo.",
  },
  "sf.stackp": {
    prompt:
      "Stack pMOS: quando PU conduz, historia dual de nMOS paralelo, e por que altura de stack ainda deixa NOR lento no Dispositivo Vivo?",
    hint: "PU = A AND B · Dispositivo Vivo.",
  },
  "sf.passp": {
    prompt:
      "Pass pMOS: por que ainda falha em 0, como TG ainda emparelha n e p, e quando bootstrapping ainda aparece no Dispositivo Vivo?",
    hint: "OUT = EN AND IN · Dispositivo Vivo.",
  },
  "sf.foot": {
    prompt:
      "Footer: o que precharge ainda isola, por que footless ainda corre, e como evaluate ainda precisa de CLK no Dispositivo Vivo?",
    hint: "FOOT = CLK AND PD · Dispositivo Vivo.",
  },

  "sf.uniq": {
    prompt:
      "Unique-case: o que sim ainda checa, por que synth ainda pode ignorar, e como decode one-hot ainda ajuda no Dispositivo Vivo?",
    hint: "BAD = A AND B · Dispositivo Vivo.",
  },
  "sf.fullc": {
    prompt:
      "Full-case: o que default ainda faz, por que latches ainda aparecem se incompleto, e como unique ainda emparelha no Dispositivo Vivo?",
    hint: "OK = COV AND EN · Dispositivo Vivo.",
  },
  "sf.dcx": {
    prompt:
      "Dont-care: o que X ainda significa em RTL, por que casex ainda e arriscado, e como formal ainda trata X no Dispositivo Vivo?",
    hint: "OPT = DC AND USE · Dispositivo Vivo.",
  },
  "sf.xprop": {
    prompt:
      "X-prop: o que 2-state vs 4-state ainda muda, por que otimismo de X ainda esconde bugs, e como tools xprop ainda forcam pessimismo no Dispositivo Vivo?",
    hint: "XOUT = XIN AND SENS · Dispositivo Vivo.",
  },
  "sf.cloop": {
    prompt:
      "Comb-loop: o que always_comb ainda proibe, por que latches ainda sao diferentes, e como timing ainda quebra no Dispositivo Vivo?",
    hint: "LOOP = FB AND EN · Dispositivo Vivo.",
  },
  "sf.synth": {
    prompt:
      "Synth-OK: o que initial/delays ainda falham, por que #0 ainda e so de sim, e como lint ainda pega no Dispositivo Vivo?",
    hint: "OK = RTL AND RULE · Dispositivo Vivo.",
  },
  "sf.casez": {
    prompt:
      "Casez: o que Z ainda faz wildcard, por que casex ainda e pior com X, e como priority ainda ordena arms no Dispositivo Vivo?",
    hint: "HIT = PAT AND Z · Dispositivo Vivo.",
  },

  "sf.btb-u": {
    prompt:
      "Update BTB: o que tag/target ainda escrevem, por que returns ainda preferem RAS, e como capacidade ainda thrasha no Dispositivo Vivo?",
    hint: "UP = MIS AND BR · Dispositivo Vivo.",
  },
  "sf.iss-p": {
    prompt:
      "Porta de issue: o que tipos de porta ainda especializam, por que idade ainda desempata, e como portas cheias ainda travam a IQ no Dispositivo Vivo?",
    hint: "ISS = RDY AND PORT · Dispositivo Vivo.",
  },
  "sf.alu-i": {
    prompt:
      "Issue ALU: o que bypass ainda alimenta, por que ALUs multi-ciclo ainda ocupam, e como ainda difere de issue mem no Dispositivo Vivo?",
    hint: "GO = ALU AND RDY · Dispositivo Vivo.",
  },
  "sf.mem-i": {
    prompt:
      "Issue mem: o que AGU ainda calcula, por que stores ainda precisam de data depois, e como LSQ ainda rastreia ordem no Dispositivo Vivo?",
    hint: "GO = MEM AND RDY · Dispositivo Vivo.",
  },
  "sf.lsq-l": {
    prompt:
      "Load LSQ: o que ordem de idade ainda enforce, por que store-forward ainda busca, e como nuke ainda squasha loads younger no Dispositivo Vivo?",
    hint: "Q = LD AND ADDR · Dispositivo Vivo.",
  },
  "sf.lsq-s": {
    prompt:
      "Store LSQ: o que commit ainda drena para memoria, por que loads younger ainda farejam, e como ROB ainda ordena retire no Dispositivo Vivo?",
    hint: "Q = ST AND DATA · Dispositivo Vivo.",
  },
  "sf.ras-m": {
    prompt:
      "RAS mis: o que checkpoint ainda restaura, por que desbalance call/ret ainda corrompe, e como ainda emparelha com BTB no Dispositivo Vivo?",
    hint: "FIX = RET AND MIS · Dispositivo Vivo.",
  },

  "sf.chi-r": {
    prompt:
      "CHI: o que creditos ainda limitam no link, por que flits ainda carregam opcode/size, e como ainda difere de AXI ready/valid no Dispositivo Vivo?",
    hint: "GO = REQ AND CRED · Dispositivo Vivo.",
  },
  "sf.axc": {
    prompt:
      "AxCACHE: o que bufferable/modifiable/allocate ainda significam, por que regioes device ainda limpam, e como ainda direcionam interconnect no Dispositivo Vivo?",
    hint: "OK = CACHE AND AW · Dispositivo Vivo.",
  },
  "sf.axp": {
    prompt:
      "AxPROT: o que bits privileged/secure/instruction ainda significam, por que slaves ainda checam, e como faults ainda devolvem SLVERR no Dispositivo Vivo?",
    hint: "OK = PROT AND AW · Dispositivo Vivo.",
  },
  "sf.region": {
    prompt:
      "Regiao: o que decode ainda direciona, por que buracos ainda dao DECERR, e como remap ainda muda o mapa no Dispositivo Vivo?",
    hint: "SEL = HIT AND AW · Dispositivo Vivo.",
  },
  "sf.upsz": {
    prompt:
      "Upsizer: o que SIZE ainda muda, por que WSTRB ainda mescla, e como unaligned ainda precisa de multiplos ciclos no Dispositivo Vivo?",
    hint: "UP = NARR AND FULL · Dispositivo Vivo.",
  },
  "sf.dnsz": {
    prompt:
      "Downsizer: o que contagem de beats ainda cresce, por que RESP ainda espera todos os slices, e como ainda emparelha com upsizers no Dispositivo Vivo?",
    hint: "DOWN = WIDE AND NEED · Dispositivo Vivo.",
  },
  "sf.awc": {
    prompt:
      "AWCACHE bufferable: o que BRESP cedo ainda permite, por que memoria device ainda limpa BUF, e como ainda difere de allocate no Dispositivo Vivo?",
    hint: "OK = BUF AND AW · Dispositivo Vivo.",
  },

  "sf.ebreak": {
    prompt:
      "EBREAK: o que modo debug ainda faz, por que ainda difere de ECALL, e como debuggers ainda estacionam aqui no Dispositivo Vivo?",
    hint: "TRAP = BRK AND M · Dispositivo Vivo.",
  },
  "sf.mtval": {
    prompt:
      "MTVAL: o que page-fault ainda escreve, por que algumas causes ainda zeram, e como handlers ainda leem no Dispositivo Vivo?",
    hint: "SAVE = TRAP AND BAD · Dispositivo Vivo.",
  },
  "sf.priv-m": {
    prompt:
      "Priv-M: o que S/U ainda falham, por que mstatus.MPP ainda rastreia modo previo, e como MRET ainda restaura no Dispositivo Vivo?",
    hint: "OK = NEED AND M · Dispositivo Vivo.",
  },
  "sf.trap-e": {
    prompt:
      "Entrada de trap: o que MEPC/MCAUSE ainda salvam, por que interrupts ainda diferem, e como mtvec ainda redireciona fetch no Dispositivo Vivo?",
    hint: "TAKE = EXC AND EN · Dispositivo Vivo.",
  },
  "sf.irq-t": {
    prompt:
      "Take de IRQ: o que MIP/MIE ainda mascaram, por que WFI ainda espera aqui, e como prioridade ainda escolhe qual IRQ no Dispositivo Vivo?",
    hint: "TAKE = PEND AND MIE · Dispositivo Vivo.",
  },
  "sf.cause-x": {
    prompt:
      "Cause: o que bit de interrupt ainda distingue IRQ vs exc, por que codigos ainda sao fixos, e como handlers ainda fazem switch nisso no Dispositivo Vivo?",
    hint: "CODE = EXC AND SAVE · Dispositivo Vivo.",
  },
  "sf.vect": {
    prompt:
      "Vetorado: o que Direct ainda faz, por que excecoes ainda ignoram o offset, e como alinhamento da base ainda importa no Dispositivo Vivo?",
    hint: "VEC = MODE AND IRQ · Dispositivo Vivo.",
  },

  "sf.awbrst": {
    prompt:
      "AWBURST: o que FIXED ainda repete, por que WRAP ainda alinha, e como slaves ainda rejeitam combos ilegais no Dispositivo Vivo?",
    hint: "OK = INCR AND AW · Dispositivo Vivo.",
  },
  "sf.axsize": {
    prompt:
      "AxSIZE: o que bytes = 2^SIZE ainda significa, por que ainda tem que caber no data bus, e como narrow ainda usa strobes no Dispositivo Vivo?",
    hint: "OK = SIZE AND AW · Dispositivo Vivo.",
  },
  "sf.qos": {
    prompt:
      "QoS: o que AWQOS/ARQOS ainda codificam, por que starvation ainda precisa de aging, e como ainda difere de AXI LOCK no Dispositivo Vivo?",
    hint: "WIN = HI AND REQ · Dispositivo Vivo.",
  },
  "sf.narrow": {
    prompt:
      "Narrow: o que SIZE < largura do bus ainda significa, por que WSTRB ainda seleciona bytes, e como upsizers ainda juntam beats no Dispositivo Vivo?",
    hint: "PACK = NARR AND W · Dispositivo Vivo.",
  },
  "sf.wb-c": {
    prompt:
      "Wishbone: o que ACK ainda completa, por que WE ainda direciona, e como classic ainda difere de pipelined no Dispositivo Vivo?",
    hint: "BUS = CYC AND STB · Dispositivo Vivo.",
  },
  "sf.tl-a": {
    prompt:
      "TileLink A: o que Put/Get/Acquire ainda significam, por que D ainda completa, e como ainda difere dos canais AXI no Dispositivo Vivo?",
    hint: "A = AVALID AND AREADY · Dispositivo Vivo.",
  },
  "sf.lock-ax": {
    prompt:
      "AXI LOCK: o que exclusive ainda difere, por que unlock ainda precisa de transfer final, e como monitores ainda rastreiam regioes no Dispositivo Vivo?",
    hint: "EX = LOCK AND AW · Dispositivo Vivo.",
  },

  "sf.l2-h": {
    prompt:
      "L2 hit: o que inclusive ainda significa, por que back-invalidate ainda existe, e como MSHR ainda mescla fills de L1 no Dispositivo Vivo?",
    hint: "HIT = TAG AND V · Dispositivo Vivo.",
  },
  "sf.l2-m": {
    prompt:
      "L2 miss: o que fill ainda instala nos dois niveis, por que write-allocate ainda importa, e como bandwidth ainda engargala no Dispositivo Vivo?",
    hint: "MEM = MISS1 AND MISS2 · Dispositivo Vivo.",
  },
  "sf.line-f": {
    prompt:
      "Line fill: o que valid/tag ainda atualizam, por que dirty comeca limpo em fill clean, e como critical-word ainda desbloqueia cedo no Dispositivo Vivo?",
    hint: "FILL = MISS AND DATA · Dispositivo Vivo.",
  },
  "sf.crit-w": {
    prompt:
      "Critical word: o que wrap burst ainda faz, por que o resto da linha ainda preenche, e como MSHR ainda rastreia outstanding no Dispositivo Vivo?",
    hint: "CW = FIRST AND NEED · Dispositivo Vivo.",
  },
  "sf.pte-w": {
    prompt:
      "PTE W: o que R=0 W=1 ainda proibe, por que dirty bit ainda seta no primeiro store, e como faults ainda sobem no Dispositivo Vivo?",
    hint: "OK = V AND W · Dispositivo Vivo.",
  },
  "sf.pte-x": {
    prompt:
      "PTE X: o que NX ainda bloqueia, por que W^X ainda endurece exploits, e como I-cache ainda refaz fetch apos SFENCE no Dispositivo Vivo?",
    hint: "OK = V AND X · Dispositivo Vivo.",
  },
  "sf.i-hit": {
    prompt:
      "I-cache: o que separa de D-cache, por que coerencia ainda cutuca, e como cold start ainda missa no Dispositivo Vivo?",
    hint: "HIT = TAG AND V · Dispositivo Vivo.",
  },

  "sf.vil": {
    prompt:
      "VIL: o que noise margin low ainda e (VIL−VOL), por que bordas lentas ainda moram na zona proibida, e como Schmitt ainda limpa isso no Dispositivo Vivo?",
    hint: "LO = VIN AND VIL · Dispositivo Vivo.",
  },
  "sf.voh": {
    prompt:
      "VOH: o que corrente de carga ainda derruba VOH, por que highs open-drain ainda precisam de pull-ups, e como NMH ainda depende de VOH−VIH no Dispositivo Vivo?",
    hint: "OK = OUT1 AND VOH · Dispositivo Vivo.",
  },
  "sf.vol": {
    prompt:
      "VOL: o que corrente de sink ainda sobe VOL, por que lows wired-AND ainda compartilham o bus, e como NML ainda depende de VIL−VOL no Dispositivo Vivo?",
    hint: "OK = OUT0 AND VOL · Dispositivo Vivo.",
  },
  "sf.fan-i": {
    prompt:
      "Fan-in: o que capacitancia de input ainda soma, por que niveis estaticos ainda caem com inputs demais, e como fan-out ainda difere no Dispositivo Vivo?",
    hint: "OK = LOADS AND BUDGET · Dispositivo Vivo.",
  },
  "sf.cont-x": {
    prompt:
      "Contencao: o que tri-state ainda previne, por que open-drain ainda evita briga para 1, e como X ainda envenena o downstream no Dispositivo Vivo?",
    hint: "X = D0 AND D1 · Dispositivo Vivo.",
  },
  "sf.wire-o": {
    prompt:
      "Wire-OR: o que open-drain active-low ainda implementa como AND, por que pull-ups ainda definem rise time, e como ainda difere de push-pull no Dispositivo Vivo?",
    hint: "BUS = A AND B · Dispositivo Vivo.",
  },
  "sf.pd-en": {
    prompt:
      "Pull-down: o que fraco vs forte ainda significa, por que bus-hold ainda difere, e como ainda emparelha com pull-ups no Dispositivo Vivo?",
    hint: "LO = FLOAT AND PD · Dispositivo Vivo.",
  },

  "sf.gshare": {
    prompt:
      "Gshare: o que historia global ainda faz XOR, por que aliasing ainda dói, e como ainda bate bimodal puro no Dispositivo Vivo?",
    hint: "TK = IDX AND BR · Dispositivo Vivo.",
  },
  "sf.rename": {
    prompt:
      "Rename: o que WAW/WAR ainda somem, por que free-list ainda limita ILP, e como retire ainda libera phys no Dispositivo Vivo?",
    hint: "MAP = DST AND FREE · Dispositivo Vivo.",
  },
  "sf.flist": {
    prompt:
      "Free-list: o que retire ainda devolve, por que janelas longas ainda pressionam, e como ainda acopla ao tamanho do ROB no Dispositivo Vivo?",
    hint: "STALL = EMPTY AND NEED · Dispositivo Vivo.",
  },
  "sf.rat-m": {
    prompt:
      "RAT map: o que mapas especulativos ainda seguram, por que snapshots ainda restauram, e como x0 ainda nunca renomeia no Dispositivo Vivo?",
    hint: "PHYS = SRC AND VALID · Dispositivo Vivo.",
  },
  "sf.snap": {
    prompt:
      "Snapshot: o que e copiado, por que branches aninhados ainda empilham checkpoints, e como nuke ainda restaura no Dispositivo Vivo?",
    hint: "SAVE = BR AND ALLOC · Dispositivo Vivo.",
  },
  "sf.nuke": {
    prompt:
      "Nuke: o que o ROB ainda percorre, por que stores younger ainda nunca se aposentam, e como fetch ainda redireciona no Dispositivo Vivo?",
    hint: "KILL = MIS AND YOUNG · Dispositivo Vivo.",
  },
  "sf.replay": {
    prompt:
      "Replay: o que especulacao de load-hit ainda quebra, por que poison ainda difere, e como IQ ainda rearma no Dispositivo Vivo?",
    hint: "RE = NACK AND ISS · Dispositivo Vivo.",
  },

  "sf.bid-m": {
    prompt:
      "BID match: o que tabelas outstanding ainda rastreiam, por que B fora de ordem ainda precisa de IDs, e como BREADY ainda completa no Dispositivo Vivo?",
    hint: "HIT = EQ AND BVALID · Dispositivo Vivo.",
  },
  "sf.rid-m": {
    prompt:
      "RID match: o que ARID ainda marca, por que beats R intercalados ainda precisam de IDs, e como RLAST ainda termina aquele ID no Dispositivo Vivo?",
    hint: "HIT = EQ AND RVALID · Dispositivo Vivo.",
  },
  "sf.excl-ok": {
    prompt:
      "Exclusive OK: o que EXOKAY ainda significa, por que exclusive falho ainda nao escreve nada arquitetural, e como LR/SC ainda mapeia no Dispositivo Vivo?",
    hint: "PASS = EXCL AND OK · Dispositivo Vivo.",
  },
  "sf.resp-s": {
    prompt:
      "SLVERR: o que software ainda faz no erro, por que difere de DECERR, e como RRESP ainda espelha em reads no Dispositivo Vivo?",
    hint: "ERR = SLV AND BVALID · Dispositivo Vivo.",
  },
  "sf.resp-d": {
    prompt:
      "DECERR: o que decode de interconnect ainda falha, por que nenhum slave reivindicou o endereco, e como ainda difere de SLVERR no Dispositivo Vivo?",
    hint: "ERR = DEC AND BVALID · Dispositivo Vivo.",
  },
  "sf.apb-e": {
    prompt:
      "APB enable: o que SETUP ainda faz primeiro, por que PREADY ainda estica o access, e como PWRITE ainda direciona data no Dispositivo Vivo?",
    hint: "ACC = PSEL AND PENABLE · Dispositivo Vivo.",
  },
  "sf.ahb-t": {
    prompt:
      "AHB HTRANS: o que IDLE/BUSY/SEQ ainda significam, por que endereco pipeline ainda sobrepoe data, e como HRESP ainda falha no Dispositivo Vivo?",
    hint: "GO = NSEQ AND HREADY · Dispositivo Vivo.",
  },

  "sf.w-fire": {
    prompt:
      "Canal W: o que WSTRB ainda mascara, por que WLAST ainda termina o burst, e como skid ainda absorve backpressure no Dispositivo Vivo?",
    hint: "W = WVALID AND WREADY · Dispositivo Vivo.",
  },
  "sf.r-fire": {
    prompt:
      "Canal R: o que RRESP ainda codifica, por que RLAST ainda termina o burst, e como reads outstanding ainda precisam de IDs no Dispositivo Vivo?",
    hint: "R = RVALID AND RREADY · Dispositivo Vivo.",
  },
  "sf.c-wb": {
    prompt:
      "Cache WB: o que DIRTY rastreia, quando victims clean pulam memoria, e como MSHR ainda segura o fill no Dispositivo Vivo?",
    hint: "WB = DIRTY AND EVICT · Dispositivo Vivo.",
  },
  "sf.c-inv": {
    prompt:
      "Cache inv: o que INV fontes (snoop/dir), por que linhas clean ainda dropam, e como ack ainda coleta no Dispositivo Vivo?",
    hint: "DROP = HIT AND INV · Dispositivo Vivo.",
  },
  "sf.way-l": {
    prompt:
      "Way LRU: o que OLD codifica, por que random ainda funciona, e como tree-PLRU ainda aproxima no Dispositivo Vivo?",
    hint: "VICT = OLD AND MISS · Dispositivo Vivo.",
  },
  "sf.pte-r": {
    prompt:
      "PTE R: o que V/R/W/X significam, por que R=0 W=1 e reservado, e como faults ainda sobem no Dispositivo Vivo?",
    hint: "OK = V AND R · Dispositivo Vivo.",
  },
  "sf.pref": {
    prompt:
      "Prefetch: o que STRIDE rastreia, por que prefetch inutil ainda gasta bandwidth, e como degree ainda multiplica requests no Dispositivo Vivo?",
    hint: "PF = MISS AND STRIDE · Dispositivo Vivo.",
  },

  "sf.b-fire": {
    prompt:
      "Canal B: o que BRESP ainda codifica, por que atrasa WLAST, e como writes outstanding ainda precisam de IDs no Dispositivo Vivo?",
    hint: "B = BVALID AND BREADY · Dispositivo Vivo.",
  },
  "sf.ar-fire": {
    prompt:
      "Canal AR: o que ARBURST/ARLEN ainda significam, por que e dual de AW, e como dados R ainda voltam depois no Dispositivo Vivo?",
    hint: "AR = ARVALID AND ARREADY · Dispositivo Vivo.",
  },
  "sf.r-last": {
    prompt:
      "RLAST: como a contagem de beat ainda bate ARLEN, por que RREADY ainda emparelha, e quando early terminate ainda aborta no Dispositivo Vivo?",
    hint: "END = RVALID AND RLAST · Dispositivo Vivo.",
  },
  "sf.pull-u": {
    prompt:
      "Pull-up: o que release OD significa, por que I2C ainda precisa Rpu externo, e como o valor ainda define rise time no Dispositivo Vivo?",
    hint: "HI = PU AND OD · Dispositivo Vivo.",
  },
  "sf.drv-ok": {
    prompt:
      "Drive strength: o que bins STR significam, por que LOAD ainda inclui Cwire, e como terminacao serie ainda ajuda no Dispositivo Vivo?",
    hint: "OK = STR AND LOAD · Dispositivo Vivo.",
  },
  "sf.od-w": {
    prompt:
      "OD wired-AND: por que low sempre ganha, como pull-up ainda termina o high, e quando wired-OR ainda precisa da polaridade dual no Dispositivo Vivo?",
    hint: "Y = A AND B · Dispositivo Vivo.",
  },
  "sf.bnce": {
    prompt:
      "Debounce: por que duas amostras ganham de uma, o que o periodo de sample ainda cobre, e como Schmitt ainda ajuda bordas no Dispositivo Vivo?",
    hint: "STB = S0 AND S1 · Dispositivo Vivo.",
  },

  "sf.amo-an": {
    prompt:
      "AMO.AND: como difere de AMOADD, o que LOCK concede, e por que LR/SC ainda difere no Dispositivo Vivo?",
    hint: "GO = AMO AND LOCK · Dispositivo Vivo.",
  },
  "sf.div0": {
    prompt:
      "Div0: o que B0 significa, como RISC-V ainda devolve all-1s em vez de trap em alguns DIV, e por que FP ainda usa flags invalid no Dispositivo Vivo?",
    hint: "TRAP = DIV AND B0 · Dispositivo Vivo.",
  },
  "sf.mul-s": {
    prompt:
      "Sign mul: por que XOR e nao AND, como Booth ainda rastreia signs, e quando mul unsigned ainda ignora SA/SB no Dispositivo Vivo?",
    hint: "PS = SA XOR SB · Dispositivo Vivo.",
  },
  "sf.cdc-h": {
    prompt:
      "CDC HS: o que NACK significa, por que ambas bordas ainda sincronizam, e como pulse CDC ainda difere no Dispositivo Vivo?",
    hint: "BUSY = REQ AND NACK · Dispositivo Vivo.",
  },
  "sf.stk-pu": {
    prompt:
      "Push de stack: o que ROOM detecta, como SP ainda anda, e por que overflow ainda trapa no Dispositivo Vivo?",
    hint: "OK = PUSH AND ROOM · Dispositivo Vivo.",
  },
  "sf.norm-l": {
    prompt:
      "Norm FP: o que LEAD0/CLZ fornece, por que NZ para em zero exato, e como o expoente ainda decrementa a cada SHL no Dispositivo Vivo?",
    hint: "SHL = LEAD0 AND NZ · Dispositivo Vivo.",
  },
  "sf.rnd-s": {
    prompt:
      "Round sticky: o que sao bits G/R/S, quando tie-to-even ainda olha LSB, e por que sticky faz OR de todos bits baixos no Dispositivo Vivo?",
    hint: "UP = G AND S · Dispositivo Vivo.",
  },

  "sf.fwd-m": {
    prompt:
      "Fwd MEM: o que MATCH compara (rd/rs), por que M_WB gateia, e como EX/EX ainda ganha prioridade no Dispositivo Vivo?",
    hint: "FWD = MATCH AND M_WB · Dispositivo Vivo.",
  },
  "sf.br-mis": {
    prompt:
      "Branch mis: o que flush ainda mata, como BTB/RAS ainda recuperam alvos, e por que update do preditor ainda acontece no Dispositivo Vivo?",
    hint: "MIS = PRED XOR ACT · Dispositivo Vivo.",
  },
  "sf.btb-ms": {
    prompt:
      "BTB miss: o que NH significa, quando ainda cai fall-through, e como allocate-on-taken ainda preenche o BTB no Dispositivo Vivo?",
    hint: "MISS = BR AND NH · Dispositivo Vivo.",
  },
  "sf.rob-rt": {
    prompt:
      "ROB retire: o que HEAD rastreia, por que DONE espera exceptions, e como squash ainda reverte entries mais jovens no Dispositivo Vivo?",
    hint: "RET = HEAD AND DONE · Dispositivo Vivo.",
  },
  "sf.iq-fl": {
    prompt:
      "IQ full: o que FULL conta, por que backpressure stalla fetch/rename, e como draining ainda libera slots no Dispositivo Vivo?",
    hint: "BLOCK = DISP AND FULL · Dispositivo Vivo.",
  },
  "sf.lsq-o": {
    prompt:
      "LSQ order: o que OLDER rastreia, quando forwarding ainda ganha, e como disambiguation de memoria ainda prediz no-alias no Dispositivo Vivo?",
    hint: "WAIT = YOUNG AND OLDER · Dispositivo Vivo.",
  },
  "sf.d-en": {
    prompt:
      "D enable: por que EN economiza clock vs mux-hold, quando load-enable ainda glitcha, e como async reset ainda ganha no Dispositivo Vivo?",
    hint: "Qnext = EN AND D · Dispositivo Vivo.",
  },

  "sf.noise-l": {
    prompt:
      "Noise low: o que VIL garante, por que e dual de VIH, e como histerese ainda alarga a banda no Dispositivo Vivo?",
    hint: "OK = VIN AND VIL · Dispositivo Vivo.",
  },
  "sf.uart-tx": {
    prompt:
      "UART TX: o que EN cobre (start/data/stop), por que idle e high, e como ticks de baud ainda ritmam BIT no Dispositivo Vivo?",
    hint: "TX = EN AND BIT · Dispositivo Vivo.",
  },
  "sf.i2c-sp": {
    prompt:
      "I2C stop: o que bordas SDAR significam, por que e dual de START, e como repeated-start ainda pula STOP no Dispositivo Vivo?",
    hint: "STOP = SCL AND SDAR · Dispositivo Vivo.",
  },
  "sf.spi-mi": {
    prompt:
      "SPI MISO: qual borda sampleia BIT, por que full-duplex ainda emparelha com MOSI, e como CS ainda seleciona o slave no Dispositivo Vivo?",
    hint: "MISO = SCK AND BIT · Dispositivo Vivo.",
  },
  "sf.ge2": {
    prompt:
      "GE: como dualiza LT, por que SGE ainda flipa com MSB signed, e como subtract ainda emite ≥ via flags no Dispositivo Vivo?",
    hint: "GE = A OR NOT B · Dispositivo Vivo.",
  },
  "sf.pass-n": {
    prompt:
      "Pass nMOS: por que highs sao fracos, quando um TG ainda ganha de um FET, e como bootstrap ainda restaura niveis no Dispositivo Vivo?",
    hint: "Y = EN AND D · Dispositivo Vivo.",
  },
  "sf.weak-0": {
    prompt:
      "Weak-0: dual de weak-1, quando open-drain ainda precisa pull-up, e como keepers diferem de pull-downs static no Dispositivo Vivo?",
    hint: "L = PD AND Z · Dispositivo Vivo.",
  },

  "sf.gray-e": {
    prompt:
      "Gray empty: por que SYNC tem que terminar antes de EQ, quando EMPTY e pessimista, e como dual-clock ainda evita metastability no Dispositivo Vivo?",
    hint: "EMPTY = EQ AND SYNC · Dispositivo Vivo.",
  },
  "sf.uart-rx": {
    prompt:
      "UART RX: por que sample mid-bit, o que MID cronometra, e como oversampling ainda rejeita bordas no Dispositivo Vivo?",
    hint: "SAMP = MID AND RX · Dispositivo Vivo.",
  },
  "sf.spi-mo": {
    prompt:
      "SPI MOSI: qual borda lanca BIT, por que CPOL/CPHA ainda importam, e como CS ainda enquadra a word no Dispositivo Vivo?",
    hint: "MOSI = SCK AND BIT · Dispositivo Vivo.",
  },
  "sf.i2c-st": {
    prompt:
      "I2C start: o que bordas SDAF significam, por que SCL tem que ficar high, e como STOP e o rise dual no Dispositivo Vivo?",
    hint: "START = SCL AND SDAF · Dispositivo Vivo.",
  },
  "sf.ctz-b": {
    prompt:
      "CTZ: como espelha CLZ com bit-reverse, o que o priority encoder devolve, e por que ffs ainda difere por um no Dispositivo Vivo?",
    hint: "Z = LO0 AND HI0 · Dispositivo Vivo.",
  },
  "sf.lt2": {
    prompt:
      "LT: como SLT largo ainda encadeia, por que signed flipa o sentido do MSB, e como subtract ainda emite a mesma flag no Dispositivo Vivo?",
    hint: "LT = NOT A AND B · Dispositivo Vivo.",
  },
  "sf.sret": {
    prompt:
      "SRET: o que S rastreia, quais CSRs restauram, e por que TSR ainda trapa SRET de S no Dispositivo Vivo?",
    hint: "RET = SRET AND S · Dispositivo Vivo.",
  },

  "sf.mtip": {
    prompt:
      "MTIP: como mtimecmp seta, por que sticky ate o compare mover, e como difere de STIP em privilegio no Dispositivo Vivo?",
    hint: "IRQ = MTIP AND MIE · Dispositivo Vivo.",
  },
  "sf.seip": {
    prompt:
      "SEIP: como hypervisor/PLIC injeta, por que SEIE ainda importa, e como difere de MEIP no Dispositivo Vivo?",
    hint: "IRQ = SEIP AND SIE · Dispositivo Vivo.",
  },
  "sf.mret-e": {
    prompt:
      "MRET: o que M rastreia (privilegio), quais CSRs restauram, e por que MRET ilegal ainda trapa de U/S no Dispositivo Vivo?",
    hint: "RET = MRET AND M · Dispositivo Vivo.",
  },
  "sf.clz-b": {
    prompt:
      "CLZ: como zero-detect hierarquico dobra, o que o mux de count seleciona, e por que CTZ e o gemeo bit-reverse no Dispositivo Vivo?",
    hint: "Z = HI0 AND LO0 · Dispositivo Vivo.",
  },
  "sf.csa": {
    prompt:
      "CSA: por que carry e saved e nao rippled, como uma arvore ainda reduz partial products, e quando o CPA final ainda termina o add no Dispositivo Vivo?",
    hint: "S = A XOR B XOR C; CO = majority · Dispositivo Vivo.",
  },
  "sf.fclass": {
    prompt:
      "FClass zero: como sign ainda separa +0/−0, o que exp all-1s significa (Inf/NaN), e por que quiet NaN ainda precisa MSB de fraction no Dispositivo Vivo?",
    hint: "ZERO = EXP0 AND FRAC0 · Dispositivo Vivo.",
  },
  "sf.afifo-f": {
    prompt:
      "Async FIFO full: por que ponteiros gray cruzam dominios, quando FULL e pessimista, e como EMPTY ainda espelha o dual no Dispositivo Vivo?",
    hint: "DROP = WR AND FULL · Dispositivo Vivo.",
  },

  "sf.secded": {
    prompt:
      "SECDED: como overall parity separa single vs double, quando nao pode flipar bit, e por que scrubbing ainda importa no Dispositivo Vivo?",
    hint: "DED = SYN AND PZ · Dispositivo Vivo.",
  },
  "sf.raid-p": {
    prompt:
      "Paridade RAID: por que XOR e o proprio inverso, como disco falho ainda reconstrói, e o que RAID-5 ainda rotaciona no Dispositivo Vivo?",
    hint: "P = D0 XOR D1 · Dispositivo Vivo.",
  },
  "sf.setup-x": {
    prompt:
      "Setup fix: o que MARGIN compra (path mais rapido / useful skew), quando LAUNCH e o flop fonte, e como hold ainda luta delay extra no Dispositivo Vivo?",
    hint: "OK = MARGIN AND LAUNCH · Dispositivo Vivo.",
  },
  "sf.eq-fd": {
    prompt:
      "Eq fold: o que cada Ei e (folha de arvore XNOR), por que AND e nao XOR, e como um comparator ainda early-out no Dispositivo Vivo?",
    hint: "EQ = E0 AND E1 · Dispositivo Vivo.",
  },
  "sf.ssip": {
    prompt:
      "SSIP: quem seta o bit (SBI/IPI), como difere de MSIP, e por que SSTATUS.SIE ainda gateia delivery no Dispositivo Vivo?",
    hint: "IRQ = SSIP AND SIE · Dispositivo Vivo.",
  },
  "sf.stip": {
    prompt:
      "STIP: como se relaciona com stimecmp/vstimecmp, quando SBI ainda injeta, e por que MEI aninhado ainda preempta no Dispositivo Vivo?",
    hint: "IRQ = STIP AND SIE · Dispositivo Vivo.",
  },
  "sf.mirror": {
    prompt:
      "Write mirror: o que BOTH coleta, quando copia unica degradada ainda serve reads, e como RAID-1 ainda difere de RAID-5 no Dispositivo Vivo?",
    hint: "OK = WR AND BOTH · Dispositivo Vivo.",
  },

  "sf.asid-t": {
    prompt:
      "Tag ASID: por que entries global pulam ASID, quando SFENCE.VMA ainda flusha, e como context switch ainda reusa traducoes no Dispositivo Vivo?",
    hint: "HIT = TAG AND ASID · Dispositivo Vivo.",
  },
  "sf.way-pr": {
    prompt:
      "Way pred: o que V protege, quando mispredict ainda reanda tags, e como set-assoc ainda cai no compare paralelo no Dispositivo Vivo?",
    hint: "WAY = PRED AND V · Dispositivo Vivo.",
  },
  "sf.dir-ow": {
    prompt:
      "Dir own: o que FREE significa (sem sharers/owner), quando inv-ack ainda drena primeiro, e como drops silenciosos ainda deadlockam upgrades no Dispositivo Vivo?",
    hint: "OWN = REQ AND FREE · Dispositivo Vivo.",
  },
  "sf.mtcmp": {
    prompt:
      "mtimecmp: o que GE compara, onde mtime mora (CLINT), e como clear ainda precisa de novo write de compare no Dispositivo Vivo?",
    hint: "IRQ = GE AND EN · Dispositivo Vivo.",
  },
  "sf.msip": {
    prompt:
      "MSIP: quem escreve o bit CLINT, como IPI ainda usa isso entre harts, e por que MIE global ainda gateia delivery no Dispositivo Vivo?",
    hint: "IRQ = MSIP AND MIE · Dispositivo Vivo.",
  },
  "sf.plic-c": {
    prompt:
      "Claim PLIC: o que completa depois do claim, por que thresholds de prioridade ainda filtram, e como spurious 0 ainda significa nada pending no Dispositivo Vivo?",
    hint: "CLAIM = PEND AND EN · Dispositivo Vivo.",
  },
  "sf.sat-ad": {
    prompt:
      "Sat add: o que COUT vs SIGN capturam, quando DSP/media ainda preferem clamp a wrap, e como o mux ainda escolhe MAX/MIN no Dispositivo Vivo?",
    hint: "SAT = COUT OR SIGN · Dispositivo Vivo.",
  },

  "sf.diff-rx": {
    prompt:
      "RX diff: por que common-mode cancela, o que pernas iguais significam, e como histerese ainda limpa o compare no Dispositivo Vivo?",
    hint: "OUT = P XOR N · Dispositivo Vivo.",
  },
  "sf.xor-rd": {
    prompt:
      "XOR-reduce: como uma arvore ainda dobra buses largos, por que even parity usa isso, e como SECDED ainda constroi em arvores de paridade no Dispositivo Vivo?",
    hint: "P = A XOR B · Dispositivo Vivo.",
  },
  "sf.therm": {
    prompt:
      "Thermometer: como um buraco parece, por que ADCs gostam deste code, e como correcao de bubble ainda repara stacks no Dispositivo Vivo?",
    hint: "OK = NOT T1 OR T0 · Dispositivo Vivo.",
  },
  "sf.s0-cov": {
    prompt:
      "Hazard static-0: quando T1 e T2 ficam no 0, que glitch bloqueiam, e como o dual de static-1 ainda aparece em K-maps no Dispositivo Vivo?",
    hint: "F = T1 AND T2 · Dispositivo Vivo.",
  },
  "sf.crc-n": {
    prompt:
      "Nibble CRC: o que TAP seleciona do poly, por que XOR e adicao em GF(2), e como remainder ainda detecta bursts no Dispositivo Vivo?",
    hint: "FB = DIN XOR TAP · Dispositivo Vivo.",
  },
  "sf.lfsr-t": {
    prompt:
      "Tap LFSR: por que Q0⊕Q2 e um poly, como maximal length ainda precisa poly primitivo, e por que lock-up all-zero ainda importa no Dispositivo Vivo?",
    hint: "TAP = Q0 XOR Q2 · Dispositivo Vivo.",
  },
  "sf.hold-x": {
    prompt:
      "Hold fix: o que MARGIN adiciona (buffer/rota), quando CAP sampleia, e como useful skew ainda troca setup no Dispositivo Vivo?",
    hint: "OK = MARGIN AND CAP · Dispositivo Vivo.",
  },

  "sf.oai22": {
    prompt:
      "OAI22: como o dual troca series/parallel, quando escolher OAI sobre AOI, e por que bubble-pushing ainda reescreve nets no Dispositivo Vivo?",
    hint: "Y = NOT ((A OR B) AND (C OR D)) · Dispositivo Vivo.",
  },
  "sf.tg-ps": {
    prompt:
      "Pass TG: por que enables nMOS e pMOS importam, o que e ENB, e como um FET sozinho ainda enfraquece nivel no Dispositivo Vivo?",
    hint: "PASS = EN AND ENB · Dispositivo Vivo.",
  },
  "sf.weak-1": {
    prompt:
      "Weak-1: quando Z e true, por que drivers fortes ainda ganham, e como keepers diferem de pull-ups static no Dispositivo Vivo?",
    hint: "H = PU AND Z · Dispositivo Vivo.",
  },
  "sf.gray-n": {
    prompt:
      "Encode Gray: por que XOR bits adjacentes, como counters ainda andam um flip, e por que ponteiros async preferem Gray no Dispositivo Vivo?",
    hint: "G0 = B0 XOR B1 · Dispositivo Vivo.",
  },
  "sf.bin-oh": {
    prompt:
      "Bin→OH: quais sao os outros termos Yi, por que mutex ainda importa, e como codes ilegais ainda precisam default no Dispositivo Vivo?",
    hint: "Y3 = A AND B · Dispositivo Vivo.",
  },
  "sf.bcd-cy": {
    prompt:
      "Carry BCD: o que GE10 detecta, quando roda correcao +6, e como multi-digito ainda ripple carries decimais no Dispositivo Vivo?",
    hint: "COUT = GE10 OR CIN · Dispositivo Vivo.",
  },
  "sf.hyst": {
    prompt:
      "Histerese: por que dois thresholds ganham de um, o que ruido ainda faz na borda, e como Schmitt clean ainda usa esta banda no Dispositivo Vivo?",
    hint: "ARM = HI AND LO · Dispositivo Vivo.",
  },

  "sf.div2": {
    prompt:
      "Clock div: o que o toggle guarda, por que EN gateia bordas, e como divisores impares ainda precisam mais flops no Dispositivo Vivo?",
    hint: "PULSE = CLK AND EN · Dispositivo Vivo.",
  },
  "sf.bist-g": {
    prompt:
      "BIST: o que IDLE protege, quando START esta armado, e como falhas ainda sticky-latch no Dispositivo Vivo?",
    hint: "GO = START AND IDLE · Dispositivo Vivo.",
  },
  "sf.bscan-c": {
    prompt:
      "Capture boundary: o que CAP sampleia, por que SE tem que estar set, e como UPDATE ainda dirige pinos depois no Dispositivo Vivo?",
    hint: "SNAP = CAP AND SE · Dispositivo Vivo.",
  },
  "sf.pop-2": {
    prompt:
      "Popcount: como TWO se relaciona com carry de adder, o que A⊕B daria, e como popcount largo ainda arvore ANDs/XORs no Dispositivo Vivo?",
    hint: "TWO = A AND B · Dispositivo Vivo.",
  },
  "sf.prio-t": {
    prompt:
      "Prioridade: o que FREE codifica, por que LO sozinho nao basta, e como uma chain ainda cascateia FREE para baixo no Dispositivo Vivo?",
    hint: "TAKE = LO AND FREE · Dispositivo Vivo.",
  },
  "sf.s1-cov": {
    prompt:
      "Hazard static-1: quando T1 e T2 overlap, que glitch previnem, e como Karnaugh ainda acha o cover faltante no Dispositivo Vivo?",
    hint: "F = T1 OR T2 · Dispositivo Vivo.",
  },
  "sf.skew": {
    prompt:
      "Skew: o que EARLY/LATE significam numa borda, por que hold falha primeiro, e como useful skew ainda rouba de setup no Dispositivo Vivo?",
    hint: "RISK = EARLY AND LATE · Dispositivo Vivo.",
  },

  "sf.bod": {
    prompt:
      "Brownout: o que VLOW significa, quando EN esta armado, e como TRIP ainda gateia clocks/resets no Dispositivo Vivo?",
    hint: "TRIP = VLOW AND EN · Dispositivo Vivo.",
  },
  "sf.sync-r": {
    prompt:
      "Reset sync: por que release e o hazard, o que caminhos two-flop fazem, e como assert async ainda ganha no Dispositivo Vivo?",
    hint: "SYNC = ASYNC AND CLK · Dispositivo Vivo.",
  },
  "sf.pll-lk": {
    prompt:
      "Lock PLL: o que LOCK significa, quando EN arma o mux, e como unlock ainda forca clocks fallback no Dispositivo Vivo?",
    hint: "USE = LOCK AND EN · Dispositivo Vivo.",
  },
  "sf.scan-e": {
    prompt:
      "Scan enable: o que SE faz nos muxes, quando SHIFT move dados, e como modo missao ainda precisa SE=0 no Dispositivo Vivo?",
    hint: "CHAIN = SE AND SHIFT · Dispositivo Vivo.",
  },
  "sf.jtag-t": {
    prompt:
      "JTAG TMS: que estados TMS seleciona, quando CLK e TCK, e como TRST ainda force-reset o TAP no Dispositivo Vivo?",
    hint: "ADV = TMS AND CLK · Dispositivo Vivo.",
  },
  "sf.noise-m": {
    prompt:
      "Noise margin: o que VIH garante, por que margem importa, e como VOL/VIL ainda definem o low no Dispositivo Vivo?",
    hint: "OK = VIN AND VIH · Dispositivo Vivo.",
  },
  "sf.term": {
    prompt:
      "Terminacao: o que EN conecta, por que casar Z0 importa, e como stubs ainda refletem sem isso no Dispositivo Vivo?",
    hint: "MATCH = EN AND LINE · Dispositivo Vivo.",
  },

  "sf.row-hit": {
    prompt:
      "Hit de row: o que OPEN significa, quando MATCH falha, e como um miss ainda paga precharge+activate no Dispositivo Vivo?",
    hint: "HIT = OPEN AND MATCH · Dispositivo Vivo.",
  },
  "sf.refresh": {
    prompt:
      "Refresh: o que TMO rastreia, por que IDLE importa, e como refresh forcado ainda rouba bandwidth no Dispositivo Vivo?",
    hint: "REF = TMO AND IDLE · Dispositivo Vivo.",
  },
  "sf.ecc-cor": {
    prompt:
      "Fix ECC: o que SGL vs DBL significa, quando FIX e seguro, e como erros double ainda sobem fault no Dispositivo Vivo?",
    hint: "FIX = ERR AND SGL · Dispositivo Vivo.",
  },
  "sf.amo-add": {
    prompt:
      "AMO add: o que LOCK concede, quando AMO e decodificado, e como LR/SC ainda difere de AMO no Dispositivo Vivo?",
    hint: "GO = AMO AND LOCK · Dispositivo Vivo.",
  },
  "sf.ipi": {
    prompt:
      "IPI: o que TGT seleciona, quando SEND e postado, e como software ainda usa IPI para shootdowns de TLB no Dispositivo Vivo?",
    hint: "IRQ = SEND AND TGT · Dispositivo Vivo.",
  },
  "sf.tlb-sh": {
    prompt:
      "Shootdown TLB: o que REMOTE significa, quando SF e so local, e como ack ainda espera antes de reuse no Dispositivo Vivo?",
    hint: "IPI = SF AND REMOTE · Dispositivo Vivo.",
  },
  "sf.wdt": {
    prompt:
      "Watchdog: o que EN arma, quando TMO dispara, e como petting ainda zera o contador no Dispositivo Vivo?",
    hint: "RST = TMO AND EN · Dispositivo Vivo.",
  },

  "sf.victim": {
    prompt:
      "WB de victim: quando DIRTY esta set, o que EVICT significa, e como victims clean ainda pulam write de memoria no Dispositivo Vivo?",
    hint: "WB = EVICT AND DIRTY · Dispositivo Vivo.",
  },
  "sf.snoop-h": {
    prompt:
      "Snoop: o que e SNP, quando HIT e true, e como HITM ainda fornece dados no Dispositivo Vivo?",
    hint: "HITM = SNP AND HIT · Dispositivo Vivo.",
  },
  "sf.inv-ack": {
    prompt:
      "Ack inv: o que DONE conta, quando INV e enviado, e como drops silenciosos ainda deadlockam upgrades no Dispositivo Vivo?",
    hint: "ACK = INV AND DONE · Dispositivo Vivo.",
  },
  "sf.lr-sc": {
    prompt:
      "LR/SC: o que RES rastreia, quando SC falha, e como stores intervenientes ainda limpam a reserva no Dispositivo Vivo?",
    hint: "OK = SC AND RES · Dispositivo Vivo.",
  },
  "sf.st-buf": {
    prompt:
      "Store buffer: o que DRAIN espera, quando ST esta pendente, e como forwarding load-store ainda bypassa memoria no Dispositivo Vivo?",
    hint: "FIRE = ST AND DRAIN · Dispositivo Vivo.",
  },
  "sf.sfence": {
    prompt:
      "SFENCE.VMA: o que ASID escopa, quando SF dispara, e como harts remotos ainda precisam de IPIs no Dispositivo Vivo?",
    hint: "INV = SF AND ASID · Dispositivo Vivo.",
  },
  "sf.gfree": {
    prompt:
      "Mux glitch-free: por que mux simples glitcha, o que o timing de SEL precisa, e como celulas integradas ainda esperam ambos clocks low/high no Dispositivo Vivo?",
    hint: "Mux: se SEL pegue A senao B · Dispositivo Vivo.",
  },

  "sf.tlb-ms": {
    prompt:
      "Miss TLB: quando WALK e assertado, o que HIT bloqueou, e como o walker ainda preenche o TLB no Dispositivo Vivo?",
    hint: "MISS = NOT HIT AND WALK · Dispositivo Vivo.",
  },
  "sf.pfault": {
    prompt:
      "Page fault: o que V significa, quando ACC e true, e como o trap ainda vetora por mtvec no Dispositivo Vivo?",
    hint: "PF = ACC AND NOT V · Dispositivo Vivo.",
  },
  "sf.ras-pu": {
    prompt:
      "Push RAS: o que LINK guarda, quando CALL e decodificado, e como a profundidade ainda overflow no Dispositivo Vivo?",
    hint: "PUSH = CALL AND LINK · Dispositivo Vivo.",
  },
  "sf.ras-po": {
    prompt:
      "Pop RAS: o que NZ significa, quando RET e visto, e como mispredict ainda recupera no Dispositivo Vivo?",
    hint: "POP = RET AND NZ · Dispositivo Vivo.",
  },
  "sf.fence-i": {
    prompt:
      "FENCE.I: por que I-cache/fetch tem que flush, o que codigo self-modifying precisa, e como o pipe ainda drena no Dispositivo Vivo?",
    hint: "FLUSH = FENCE AND I · Dispositivo Vivo.",
  },
  "sf.z-det": {
    prompt:
      "Detect Z: quando o bus flutua, por que OE e DRV importam, e como pull-ups ainda escondem Z no Dispositivo Vivo?",
    hint: "Z = NOT OE OR NOT DRV · Dispositivo Vivo.",
  },
  "sf.keeper": {
    prompt:
      "Keeper: o que e HOLD, quando DRV ganha, e por que keepers half-latch ainda lutam leakage no Dispositivo Vivo?",
    hint: "Mux: se dirigindo pegue DRV senao HOLD · Dispositivo Vivo.",
  },

  "sf.i2s-lr": {
    prompt:
      "LR I2S: o que LRCK marca, por que AND com VALID, e como BCLK ainda clocka bits no Dispositivo Vivo?",
    hint: "AND VALID com LRCK e NOT LRCK · Dispositivo Vivo.",
  },
  "sf.uart-sp": {
    prompt:
      "Stop UART: quando LAST e true, por que RX tem que ser 1, e como erros de framing ainda marcam no Dispositivo Vivo?",
    hint: "STOP = LAST AND RX · Dispositivo Vivo.",
  },
  "sf.wfi-wt": {
    prompt:
      "WFI: o que o core para de fazer, o que acorda, e como MIE ainda porta o IRQ no Dispositivo Vivo?",
    hint: "WAKE = WFI AND IRQ · Dispositivo Vivo.",
  },
  "sf.cause-c": {
    prompt:
      "Cause INT: como difere de codigos de exception, quando IRQ e high, e como mtvec vetorado ainda usa no Dispositivo Vivo?",
    hint: "INT = IRQ AND TRAP · Dispositivo Vivo.",
  },
  "sf.mip-bit": {
    prompt:
      "MIP: o que PEND latcha, como EN vem de mie, e por que MIE global ainda faz AND no Dispositivo Vivo?",
    hint: "FIRE = PEND AND EN · Dispositivo Vivo.",
  },
  "sf.and-red": {
    prompt:
      "AND-reduce: quando ALL e 1, como arvores mais largas ainda dobram, e onde checks de mask ainda usam no Dispositivo Vivo?",
    hint: "ALL = A0 AND A1 · Dispositivo Vivo.",
  },
  "sf.pwm-dy": {
    prompt:
      "Duty PWM: o que CNT e DUTY significam, quando HI cai, e como contadores mais largos ainda comparam no Dispositivo Vivo?",
    hint: "HI = DUTY AND NOT CNT · Dispositivo Vivo.",
  },

  "sf.can-arb": {
    prompt:
      "Arb CAN: o que dominant significa, quando um no perde, e por que IDs menores ainda ganham no Dispositivo Vivo?",
    hint: "WIN e XNOR de TX e BUS · Dispositivo Vivo.",
  },
  "sf.dma-req": {
    prompt:
      "DMA: quem asserta REQ, o que GRANT significa, e como a CPU ainda faz stall no Dispositivo Vivo?",
    hint: "RUN = REQ AND GRANT · Dispositivo Vivo.",
  },
  "sf.tim-irq": {
    prompt:
      "IRQ de timer: o que MATCH significa, por que IE qualifica, e como mtimecmp ainda limpa pending no Dispositivo Vivo?",
    hint: "IRQ = MATCH AND IE · Dispositivo Vivo.",
  },
  "sf.ecall": {
    prompt:
      "ECALL: o que OP decodifica, por que U-mode importa, e como mtvec ainda vetora o handler no Dispositivo Vivo?",
    hint: "TRAP = OP AND U · Dispositivo Vivo.",
  },
  "sf.mtvec-b": {
    prompt:
      "MTVEC: o que BASE guarda, modo direct vs vectored, e como cause ainda desloca o vetor no Dispositivo Vivo?",
    hint: "TVEC = BASE AND TRAP · Dispositivo Vivo.",
  },
  "sf.mesi-f": {
    prompt:
      "MESI-F: o que Owned ainda prefere, por que directory ainda escolhe, e como silent drop ainda dói no Dispositivo Vivo?",
    hint: "F = FWD AND HIT · Dispositivo Vivo.",
  },
  "sf.rob-ret": {
    prompt:
      "ROB retire: o que exception ainda bloqueia, por que freelist ainda recicla, e como stores ainda drena no Dispositivo Vivo?",
    hint: "RET = HEAD AND DONE · Dispositivo Vivo.",
  },
  "sf.eye-m": {
    prompt:
      "Eye mask: o que jitter ainda fecha, por que mascara ainda e hexagono, e como EQ ainda abre no Dispositivo Vivo?",
    hint: "OK = OPEN AND MASK · Dispositivo Vivo.",
  },
  "sf.axi-ar": {
    prompt:
      "AXI AR: o que ARLEN ainda conta, por que ARSIZE ainda define width, e como RID ainda retorna no Dispositivo Vivo?",
    hint: "AR = ARVALID AND ARREADY · Dispositivo Vivo.",
  },
  "sf.spie": {
    prompt:
      "SPIE: o que SRET ainda restaura, por que SIE ainda limpa, e como nested ainda empilha no Dispositivo Vivo?",
    hint: "SAVE = TRAP AND SIE · Dispositivo Vivo.",
  },

  "sf.nmos2": {
    prompt:
      "nMOS: o que source ainda aterra, por que high ainda fraco, e como stack ainda em serie no Dispositivo Vivo?",
    hint: "PD = G AND EN · Dispositivo Vivo.",
  },
  "sf.pmos2": {
    prompt:
      "pMOS: o que source ainda no rail, por que low ainda fraco, e como paralelo ainda faz OR no Dispositivo Vivo?",
    hint: "PU = G AND EN · Dispositivo Vivo.",
  },
  "sf.pass2": {
    prompt:
      "Pass: o que TG ainda restaura, por que bootstrap ainda ajuda, e como leakage ainda rouba no Dispositivo Vivo?",
    hint: "Y = EN AND D · Dispositivo Vivo.",
  },
  "sf.ratio2": {
    prompt:
      "Ratioed: o que sizing ainda define VOL, por que static ainda queima, e como CMOS ainda complementa no Dispositivo Vivo?",
    hint: "OK = PD AND PU · Dispositivo Vivo.",
  },
  "sf.aoi2": {
    prompt:
      "AOI: o que invert ainda termina, por que serie ainda faz AND, e como cell ainda empacota no Dispositivo Vivo?",
    hint: "Y = AND AND OR · Dispositivo Vivo.",
  },
  "sf.oai2": {
    prompt:
      "OAI: o que invert ainda termina, por que paralelo ainda faz OR, e como dual ainda espelha AOI no Dispositivo Vivo?",
    hint: "Y = OR AND AND · Dispositivo Vivo.",
  },
  "sf.tg2": {
    prompt:
      "TG: o que complemento ainda precisa, por que mux ainda prefere, e como body ainda amarra no Dispositivo Vivo?",
    hint: "Y = EN AND D · Dispositivo Vivo.",
  },
  "sf.keeper2": {
    prompt:
      "Keeper: o que release ainda retém, por que ratio ainda dimensiona, e como contencao ainda perde no Dispositivo Vivo?",
    hint: "HOLD = DRV AND WEAK · Dispositivo Vivo.",
  },
  "sf.token4": {
    prompt:
      "Token: o que empty ainda espera, por que ring ainda circula, e como prioridade ainda rouba no Dispositivo Vivo?",
    hint: "PASS = TOKEN AND REQ · Dispositivo Vivo.",
  },
  "sf.route4": {
    prompt:
      "Route: o que miss ainda dropa, por que adaptive ainda desvia, e como VC ainda isola no Dispositivo Vivo?",
    hint: "HIT = DST AND MATCH · Dispositivo Vivo.",
  },
  "sf.hop4": {
    prompt:
      "Hop: o que TTL ainda morre, por que diametro ainda limita, e como atalho ainda ajuda no Dispositivo Vivo?",
    hint: "ADV = HOP AND EN · Dispositivo Vivo.",
  },
  "sf.turn4": {
    prompt:
      "Turn: o que ilegal ainda bloqueia, por que escape ainda libera, e como adaptive ainda curva no Dispositivo Vivo?",
    hint: "ALLOW = TURN AND LEGAL · Dispositivo Vivo.",
  },
  "sf.nack4": {
    prompt:
      "NACK: o que credito ainda retorna, por que drop ainda libera, e como timeout ainda guarda no Dispositivo Vivo?",
    hint: "RETRY = NACK AND EN · Dispositivo Vivo.",
  },
  "sf.ack4": {
    prompt:
      "ACK: o que early ainda e parcial, por que credito ainda retorna, e como reorder ainda espera no Dispositivo Vivo?",
    hint: "DONE = ACK AND LAST · Dispositivo Vivo.",
  },
  "sf.skid5": {
    prompt:
      "Skid: o que empty ainda aceita, por que bubble ainda insere, e como cut-through ainda race no Dispositivo Vivo?",
    hint: "STALL = FULL AND IN_V · Dispositivo Vivo.",
  },
  "sf.flit5": {
    prompt:
      "EOP: o que head ainda abre, por que body ainda flui, e como length ainda checa no Dispositivo Vivo?",
    hint: "EOP = TAIL AND VALID · Dispositivo Vivo.",
  },
  "sf.tag4": {
    prompt:
      "Tag: o que index ainda seleciona set, por que valid ainda faz gate, e como alias ainda colide no Dispositivo Vivo?",
    hint: "MATCH = TAG AND IDX · Dispositivo Vivo.",
  },
  "sf.way5": {
    prompt:
      "Way: o que OR ainda une ways, por que LRU ainda atualiza, e como conflito ainda erra no Dispositivo Vivo?",
    hint: "HIT = WAY AND V · Dispositivo Vivo.",
  },
  "sf.set4": {
    prompt:
      "Set: o que decoder ainda onehot, por que bank ainda divide, e como conflito ainda compartilha no Dispositivo Vivo?",
    hint: "SEL = IDX AND EN · Dispositivo Vivo.",
  },
  "sf.lru4": {
    prompt:
      "LRU: o que touch ainda envelhece, por que tree ainda aproxima, e como lock ainda protege no Dispositivo Vivo?",
    hint: "PICK = LRU AND NEED · Dispositivo Vivo.",
  },
  "sf.mesi5": {
    prompt:
      "Shared: o que getS ainda preenche, por que write ainda faz upgrade, e como silent ainda cai no Dispositivo Vivo?",
    hint: "S = PROBE AND HIT · Dispositivo Vivo.",
  },
  "sf.inv5": {
    prompt:
      "Inval: o que M ainda faz writeback, por que E ainda cai, e como directory ainda ack no Dispositivo Vivo?",
    hint: "INV = SNOOP AND HIT · Dispositivo Vivo.",
  },
  "sf.wb5": {
    prompt:
      "WB: o que buffer ainda drena, por que clean ainda pula, e como MSHR ainda rastreia no Dispositivo Vivo?",
    hint: "WB = DIRTY AND EVICT · Dispositivo Vivo.",
  },
  "sf.fill4": {
    prompt:
      "Fill: o que MSHR ainda aloca, por que critical-word ainda primeiro, e como prefetch ainda sugere no Dispositivo Vivo?",
    hint: "REQ = MISS AND EN · Dispositivo Vivo.",
  },
  "sf.noise3": {
    prompt:
      "Noise: o que VIH ainda piso, por que VIL ainda teto, e como fanout ainda erode no Dispositivo Vivo?",
    hint: "SAFE = VIN AND MARGIN · Dispositivo Vivo.",
  },
  "sf.glitch4": {
    prompt:
      "Glitch: o que cover ainda mata, por que consensus ainda segura, e como delay ainda molda no Dispositivo Vivo?",
    hint: "GLITCH = HAZ AND TRANS · Dispositivo Vivo.",
  },
  "sf.tri3": {
    prompt:
      "Tri: o que Z ainda flutua, por que contencao ainda luta, e como pull ainda defaulta no Dispositivo Vivo?",
    hint: "BUS = EN AND D · Dispositivo Vivo.",
  },
  "sf.od3": {
    prompt:
      "OD: o que low ainda ganha, por que rise ainda lento, e como multi-drop ainda compartilha no Dispositivo Vivo?",
    hint: "WIRE = PULL AND IDLE · Dispositivo Vivo.",
  },
  "sf.hyst3": {
    prompt:
      "Hyst: o que ruido ainda ignora, por que limiares ainda separam, e como bordas lentas ainda limpam no Dispositivo Vivo?",
    hint: "OUT = IN AND BAND · Dispositivo Vivo.",
  },
  "sf.zdet3": {
    prompt:
      "Z: o que undriven ainda arrisca, por que pull ainda define, e como X ainda envenena no Dispositivo Vivo?",
    hint: "Z = FLOAT AND SENSE · Dispositivo Vivo.",
  },
  "sf.maj4": {
    prompt:
      "Maj: o que terceiro ainda desempata, por que TMR ainda mascara, e como glitch ainda filtra no Dispositivo Vivo?",
    hint: "MAJ = A AND B · Dispositivo Vivo.",
  },
  "sf.schmitt3": {
    prompt:
      "Schmitt: o que banda ainda separa, por que bounce ainda morre, e como RC ainda desacelera no Dispositivo Vivo?",
    hint: "CLEAN = SLOW AND EN · Dispositivo Vivo.",
  },
  "sf.setup3": {
    prompt:
      "Setup: o que data tarde ainda falha, por que path ainda atrasa, e como multicycle ainda relaxa no Dispositivo Vivo?",
    hint: "OK = DATA AND CLK · Dispositivo Vivo.",
  },
  "sf.hold3": {
    prompt:
      "Hold: o que data cedo ainda race, por que buffer ainda preenche, e como skew ainda come no Dispositivo Vivo?",
    hint: "HOLD = DATA AND CLK · Dispositivo Vivo.",
  },
  "sf.skew3": {
    prompt:
      "Skew: o que tree ainda balanceia, por que hold ainda aperta, e como useful ainda rouba no Dispositivo Vivo?",
    hint: "BUDGET = SKEW AND SLACK · Dispositivo Vivo.",
  },
  "sf.meta3": {
    prompt:
      "Meta: o que MTBF ainda sobe, por que two-ff ainda ajuda, e como pulse ainda estica no Dispositivo Vivo?",
    hint: "RES = META AND WAIT · Dispositivo Vivo.",
  },
  "sf.sync3": {
    prompt:
      "Sync: o que gray ainda codifica, por que pulse ainda precisa stretch, e como reset ainda sincroniza no Dispositivo Vivo?",
    hint: "LOCK = D AND CLK · Dispositivo Vivo.",
  },
  "sf.async3": {
    prompt:
      "Async: o que deassert ainda sincroniza, por que glitch ainda filtra, e como level ainda segura no Dispositivo Vivo?",
    hint: "CATCH = ASYNC AND EN · Dispositivo Vivo.",
  },
  "sf.edge3": {
    prompt:
      "Edge: o que fall ainda dualiza, por que stretch ainda alarga, e como debounce ainda filtra no Dispositivo Vivo?",
    hint: "PULSE = D AND PREV · Dispositivo Vivo.",
  },
  "sf.latch3": {
    prompt:
      "Latch: o que close ainda segura, por que edge ainda preferido, e como loop ainda arrisca no Dispositivo Vivo?",
    hint: "Q = D AND G · Dispositivo Vivo.",
  },
  "sf.pc3": {
    prompt:
      "PC: o que branch ainda redireciona, por que jal ainda faz link, e como trap ainda vetora no Dispositivo Vivo?",
    hint: "NPC = PC AND EN · Dispositivo Vivo.",
  },
  "sf.imm3": {
    prompt:
      "Imm: o que U-type ainda desloca, por que B ainda empacota, e como decode ainda escolhe no Dispositivo Vivo?",
    hint: "IMM = SEL AND RAW · Dispositivo Vivo.",
  },
  "sf.alu4": {
    prompt:
      "ALU: o que funct ainda decodifica, por que flags ainda setam, e como bypass ainda alimenta no Dispositivo Vivo?",
    hint: "Y = OP AND EN · Dispositivo Vivo.",
  },
  "sf.beq3": {
    prompt:
      "BEQ: o que bne ainda inverte, por que delay ainda conta, e como predict ainda chuta no Dispositivo Vivo?",
    hint: "TAKE = EQ AND EN · Dispositivo Vivo.",
  },
  "sf.lw3": {
    prompt:
      "LW: o que align ainda toma trap, por que sign ainda estende, e como hazard ainda trava no Dispositivo Vivo?",
    hint: "LOAD = MEM AND EN · Dispositivo Vivo.",
  },
  "sf.sw4": {
    prompt:
      "SW: o que mask ainda em bytes, por que fence ainda ordena, e como buffer ainda drena no Dispositivo Vivo?",
    hint: "STORE = MEM AND EN · Dispositivo Vivo.",
  },
  "sf.csr3": {
    prompt:
      "CSR: o que write ainda tem side-effect, por que priv ainda faz gate, e como trap ainda troca no Dispositivo Vivo?",
    hint: "RDATA = CSR AND EN · Dispositivo Vivo.",
  },
  "sf.trap3": {
    prompt:
      "Trap: o que mepc ainda salva, por que mret ainda retorna, e como cause ainda codifica no Dispositivo Vivo?",
    hint: "VEC = EXC AND EN · Dispositivo Vivo.",
  },
  "sf.pred2": {
    prompt:
      "Predict: o que BTB ainda mira, por que mispredict ainda faz flush, e como history ainda treina no Dispositivo Vivo?",
    hint: "TAKE = PRED AND VALID · Dispositivo Vivo.",
  },
  "sf.btb4": {
    prompt:
      "BTB: o que target ainda redireciona, por que miss ainda segue, e como update ainda escreve no Dispositivo Vivo?",
    hint: "HIT = TAG AND V · Dispositivo Vivo.",
  },
  "sf.flush2": {
    prompt:
      "Flush: o que younger ainda squash, por que PC ainda redireciona, e como RAS ainda restaura no Dispositivo Vivo?",
    hint: "FLUSH = MISP AND EN · Dispositivo Vivo.",
  },
  "sf.stall2": {
    prompt:
      "Stall: o que forward ainda erra, por que bubble ainda insere, e como scoreboard ainda segura no Dispositivo Vivo?",
    hint: "STALL = LOAD AND USE · Dispositivo Vivo.",
  },
  "sf.haz2": {
    prompt:
      "Hazard: o que WAR ainda raro, por que rename ainda mata, e como issue ainda espera no Dispositivo Vivo?",
    hint: "HAZ = WAW OR RAW · Dispositivo Vivo.",
  },
  "sf.fwd4": {
    prompt:
      "Forward: o que MEM/WB ainda mais fundo, por que load ainda trava, e como prioridade ainda escolhe no Dispositivo Vivo?",
    hint: "FWD = MATCH AND EN · Dispositivo Vivo.",
  },
  "sf.kill4": {
    prompt:
      "Kill: o que older ainda faz commit, por que store ainda segura, e como IQ ainda libera no Dispositivo Vivo?",
    hint: "KILL = FLUSH AND YOUNG · Dispositivo Vivo.",
  },
  "sf.wb4": {
    prompt:
      "WB: o que commit ainda ordena, por que multi-port ainda faz arb, e como exception ainda bloqueia no Dispositivo Vivo?",
    hint: "GNT = READY AND REQ · Dispositivo Vivo.",
  },
  "sf.beat4": {
    prompt:
      "Beat: o que stall ainda segura, por que ambas bordas ainda precisam, e como credit ainda limita no Dispositivo Vivo?",
    hint: "FIRE = VALID AND READY · Dispositivo Vivo.",
  },
  "sf.burst4": {
    prompt:
      "Burst: o que LAST ainda termina, por que beat ainda conta, e como abort ainda mata no Dispositivo Vivo?",
    hint: "START = LEN AND GO · Dispositivo Vivo.",
  },
  "sf.id4": {
    prompt:
      "ID: o que reorder ainda permite, por que tag ainda rastreia, e como scoreboard ainda libera no Dispositivo Vivo?",
    hint: "DONE = SAME AND VALID · Dispositivo Vivo.",
  },
  "sf.cred4": {
    prompt:
      "Credit: o que return ainda libera, por que zero ainda bloqueia, e como init ainda prima no Dispositivo Vivo?",
    hint: "SEND = CNT AND REQ · Dispositivo Vivo.",
  },
  "sf.vc4": {
    prompt:
      "VC: o que classe ainda isola, por que credito ainda por-VC, e como escape ainda quebra deadlock no Dispositivo Vivo?",
    hint: "ADV = CLASS AND CRED · Dispositivo Vivo.",
  },
  "sf.lock4": {
    prompt:
      "Lock: o que release ainda libera, por que atomic ainda precisa, e como snoop ainda ve no Dispositivo Vivo?",
    hint: "HOLD = OWN AND LOCK · Dispositivo Vivo.",
  },
  "sf.split4": {
    prompt:
      "Split: o que pack ainda reverte, por que strobe ainda mascara, e como align ainda importa no Dispositivo Vivo?",
    hint: "SPLIT = WIDE AND EN · Dispositivo Vivo.",
  },
  "sf.rdy2": {
    prompt:
      "Ready: o que full ainda tira ready, por que idle ainda faz gate, e como skid ainda absorve no Dispositivo Vivo?",
    hint: "READY = SPACE AND ACTIVE · Dispositivo Vivo.",
  },
  "sf.moore2": {
    prompt:
      "Moore: o que input ainda ignora, por que glitch ainda menor, e como decode ainda puro no Dispositivo Vivo?",
    hint: "OUT = S1 AND S0 · Dispositivo Vivo.",
  },
  "sf.mealy2": {
    prompt:
      "Mealy: o que mesmo-ciclo ainda ganha, por que glitch ainda arrisca, e como sample ainda ajuda no Dispositivo Vivo?",
    hint: "Z = S AND X · Dispositivo Vivo.",
  },
  "sf.onehot2": {
    prompt:
      "Onehot: o que multi-hot ainda toma trap, por que binary ainda denso, e como recovery ainda reseta no Dispositivo Vivo?",
    hint: "OK = W0 XOR W1 · Dispositivo Vivo.",
  },
  "sf.jk2": {
    prompt:
      "JK: o que J=1 K=0 ainda seta, por que race ainda importa, e como edge ainda amostra no Dispositivo Vivo?",
    hint: "T = J AND K · Dispositivo Vivo.",
  },
  "sf.sr2": {
    prompt:
      "SR: o que hold ainda mantem, por que ambos-altos ainda metaestavel, e como forma NAND ainda dual no Dispositivo Vivo?",
    hint: "BAD = S AND R · Dispositivo Vivo.",
  },
  "sf.toggle2": {
    prompt:
      "Toggle: o que T=0 ainda segura, por que XOR ainda next, e como register ainda quebra loop no Dispositivo Vivo?",
    hint: "EN = T AND CLK · Dispositivo Vivo.",
  },
  "sf.traffic2": {
    prompt:
      "Traffic: o que timer ainda sequencia, por que all-red ainda limpa, e como sensor ainda estende no Dispositivo Vivo?",
    hint: "WALK = BTN AND GREEN · Dispositivo Vivo.",
  },
  "sf.mutex2": {
    prompt:
      "Mutex: o que release ainda libera, por que dual-req ainda bloqueia, e como onehot ainda checa no Dispositivo Vivo?",
    hint: "GNT = REQ AND FREE · Dispositivo Vivo.",
  },
  "sf.tag3": {
    prompt:
      "Tag: o que index ainda seleciona set, por que valid ainda faz gate, e como alias ainda colide no Dispositivo Vivo?",
    hint: "MATCH = TAG AND IDX · Dispositivo Vivo.",
  },
  "sf.way4": {
    prompt:
      "Way: o que OR ainda une ways, por que LRU ainda atualiza, e como conflito ainda erra no Dispositivo Vivo?",
    hint: "HIT = WAY AND V · Dispositivo Vivo.",
  },
  "sf.set3": {
    prompt:
      "Set: o que decoder ainda onehot, por que bank ainda divide, e como conflito ainda compartilha no Dispositivo Vivo?",
    hint: "SEL = IDX AND EN · Dispositivo Vivo.",
  },
  "sf.lru3": {
    prompt:
      "LRU: o que touch ainda envelhece, por que tree ainda aproxima, e como lock ainda protege no Dispositivo Vivo?",
    hint: "PICK = LRU AND NEED · Dispositivo Vivo.",
  },
  "sf.mesi4": {
    prompt:
      "Shared: o que getS ainda preenche, por que write ainda faz upgrade, e como silent ainda cai no Dispositivo Vivo?",
    hint: "S = PROBE AND HIT · Dispositivo Vivo.",
  },
  "sf.inv4": {
    prompt:
      "Inval: o que M ainda faz writeback, por que E ainda cai, e como directory ainda ack no Dispositivo Vivo?",
    hint: "INV = SNOOP AND HIT · Dispositivo Vivo.",
  },
  "sf.wb3": {
    prompt:
      "WB: o que buffer ainda drena, por que clean ainda pula, e como MSHR ainda rastreia no Dispositivo Vivo?",
    hint: "WB = DIRTY AND EVICT · Dispositivo Vivo.",
  },
  "sf.fill3": {
    prompt:
      "Fill: o que MSHR ainda aloca, por que critical-word ainda primeiro, e como prefetch ainda sugere no Dispositivo Vivo?",
    hint: "REQ = MISS AND EN · Dispositivo Vivo.",
  },
  "sf.sop2": {
    prompt:
      "SOP: o que don't-cares ainda livres, por que minterm ainda une, e como prime ainda enxuga no Dispositivo Vivo?",
    hint: "COVER = TERM0 OR TERM1 · Dispositivo Vivo.",
  },
  "sf.pos2": {
    prompt:
      "POS: o que maxterms ainda duais, por que clausula ainda multiplica, e como dual SOP ainda espelha no Dispositivo Vivo?",
    hint: "HOLD = CLAUSE0 AND CLAUSE1 · Dispositivo Vivo.",
  },
  "sf.prime2": {
    prompt:
      "Prime: o que nao-essencial ainda opcional, por que tabela ainda marca X, e como Quine ainda lista no Dispositivo Vivo?",
    hint: "ESS = PRIME AND UNIQUE · Dispositivo Vivo.",
  },
  "sf.cov3": {
    prompt:
      "Cover: o que off-set ainda ignora, por que buraco ainda falha, e como cost ainda conta termos no Dispositivo Vivo?",
    hint: "FULL = ON AND COVERED · Dispositivo Vivo.",
  },
  "sf.nand4": {
    prompt:
      "NAND: o que universal ainda monta tudo, por que bubble ainda empurra, e como DeMorgan ainda reescreve no Dispositivo Vivo?",
    hint: "Y = NOT (A AND B) · Dispositivo Vivo.",
  },
  "sf.nor4": {
    prompt:
      "NOR: o que universal ainda dual, por que bubble ainda sobe, e como AND-OR ainda vira no Dispositivo Vivo?",
    hint: "Y = NOT (A OR B) · Dispositivo Vivo.",
  },
  "sf.dist3": {
    prompt:
      "Dist: o que fator ainda reverte, por que SOP ainda expande, e como area ainda troca no Dispositivo Vivo?",
    hint: "EXP testemunha A AND (B OR C) · Dispositivo Vivo.",
  },
  "sf.compl3": {
    prompt:
      "Compl: o que dual OR ainda vale, por que bubble ainda desce, e como NAND ainda implementa no Dispositivo Vivo?",
    hint: "PUSH = NOT A OR NOT B · Dispositivo Vivo.",
  },
  "sf.div3": {
    prompt:
      "Div: o que latency ainda multi-ciclos, por que by-zero ainda toma trap, e como rem ainda emparelha no Dispositivo Vivo?",
    hint: "DIV = OP AND EN · Dispositivo Vivo.",
  },
  "sf.rem2": {
    prompt:
      "Rem: o que sign ainda segue dividend, por que div ainda compartilha hardware, e como by-zero ainda toma trap no Dispositivo Vivo?",
    hint: "REM = OP AND EN · Dispositivo Vivo.",
  },
  "sf.fence3": {
    prompt:
      "Fence: o que IO ainda separa, por que pipeline ainda drena, e como multi-hart ainda observa no Dispositivo Vivo?",
    hint: "FENCE = PRED AND SUCC · Dispositivo Vivo.",
  },
  "sf.ecall2": {
    prompt:
      "ECALL: o que privilege ainda eleva, por que a0 ainda carrega cause, e como mret ainda retorna no Dispositivo Vivo?",
    hint: "TRAP = SYS AND EN · Dispositivo Vivo.",
  },
  "sf.mux2": {
    prompt:
      "Mux: o que ALU ainda fonte B, por que forward ainda sobrescreve, e como imm ainda compete no Dispositivo Vivo?",
    hint: "Y = SEL AND D1 · Dispositivo Vivo.",
  },
  "sf.isa2": {
    prompt:
      "ISA: o que illegal ainda toma trap, por que extension ainda faz gate, e como compressed ainda expande no Dispositivo Vivo?",
    hint: "HIT = OPC AND MATCH · Dispositivo Vivo.",
  },
  "sf.sub2": {
    prompt:
      "Sub: o que invert-B ainda forma, por que flags ainda setam, e como compare ainda reusa no Dispositivo Vivo?",
    hint: "SUB = OP AND EN · Dispositivo Vivo.",
  },
  "sf.add3": {
    prompt:
      "Add: o que carry ainda encadeia, por que imm ainda faz mux, e como AUIPC ainda reusa no Dispositivo Vivo?",
    hint: "ADD = OP AND EN · Dispositivo Vivo.",
  },
  "sf.merge3": {
    prompt:
      "Merge: o que align ainda empacota, por que strobe ainda mascara, e como split ainda reverte no Dispositivo Vivo?",
    hint: "WIDE = L0 AND L1 · Dispositivo Vivo.",
  },
  "sf.wide2": {
    prompt:
      "Width: o que gear-box ainda faz ratio, por que bubble ainda preenche, e como endian ainda coloca no Dispositivo Vivo?",
    hint: "WIDE = NARROW AND PACK · Dispositivo Vivo.",
  },
  "sf.req3": {
    prompt:
      "Request: o que decode ainda mapeia, por que id ainda marca, e como credit ainda faz gate no Dispositivo Vivo?",
    hint: "REQ = ADDR AND VALID · Dispositivo Vivo.",
  },
  "sf.resp3": {
    prompt:
      "Response: o que id ainda casa, por que error ainda marca, e como scoreboard ainda limpa no Dispositivo Vivo?",
    hint: "DONE = DATA AND LAST · Dispositivo Vivo.",
  },
  "sf.arb3": {
    prompt:
      "Arbiter: o que grant ainda e one-hot, por que round-robin ainda envelhece, e como lock ainda congela no Dispositivo Vivo?",
    hint: "BUSY = REQA OR REQB · Dispositivo Vivo.",
  },
  "sf.skid4": {
    prompt:
      "Skid: o que capture ainda esconde um beat, por que ready ainda cai, e como drain ainda retoma no Dispositivo Vivo?",
    hint: "STALL = FULL AND IN_V · Dispositivo Vivo.",
  },
  "sf.flit4": {
    prompt:
      "EOP: o que head ainda abre, por que body ainda flui, e como credit ainda retorna no Dispositivo Vivo?",
    hint: "EOP = TAIL AND VALID · Dispositivo Vivo.",
  },
  "sf.qos4": {
    prompt:
      "QoS: o que deficit ainda acumula, por que starvation ainda limita, e como class ainda isola no Dispositivo Vivo?",
    hint: "WIN = WEIGHT AND ELIG · Dispositivo Vivo.",
  },
  "sf.lsq2": {
    prompt:
      "LSQ: o que age ainda ordena, por que store-forward ainda casa, e como speculative ainda faz squash no Dispositivo Vivo?",
    hint: "ENT = LD AND ADDR · Dispositivo Vivo.",
  },
  "sf.stq2": {
    prompt:
      "STQ: o que commit ainda drena, por que coalescing ainda merge, e como seniority ainda bloqueia loads younger no Dispositivo Vivo?",
    hint: "Q = ST AND DATA · Dispositivo Vivo.",
  },
  "sf.byp3": {
    prompt:
      "Bypass: o que priority ainda escolhe EX sobre MEM, por que load-use ainda stall, e como WAW ainda ignora no Dispositivo Vivo?",
    hint: "BYP = PROD AND NEED · Dispositivo Vivo.",
  },
  "sf.raw3": {
    prompt:
      "RAW: o que scoreboard ainda rastreia, por que rename ainda quebra deps falsas, e como stall ainda insere no Dispositivo Vivo?",
    hint: "HAZ = WR AND RD · Dispositivo Vivo.",
  },
  "sf.fwd2": {
    prompt:
      "Forward mux: o que priority ainda prefere younger, por que WB ainda e ultimo, e como match ainda faz gate no Dispositivo Vivo?",
    hint: "SEL = EX OR MEM · Dispositivo Vivo.",
  },
  "sf.rob2": {
    prompt:
      "ROB: o que in-order ainda faz commit, por que wrap ainda e ring, e como flush ainda libera em lote no Dispositivo Vivo?",
    hint: "SLOT = ALLOC AND SPACE · Dispositivo Vivo.",
  },
  "sf.iq2": {
    prompt:
      "IQ: o que readiness ainda faz gate de issue, por que compact ainda shift, e como port ainda liga FU no Dispositivo Vivo?",
    hint: "IQ = DISP AND ROOM · Dispositivo Vivo.",
  },
  "sf.wake4": {
    prompt:
      "Wake: o que tag ainda faz broadcast, por que selective ainda filtra, e como IQ ainda arma ready no Dispositivo Vivo?",
    hint: "WAKE = DONE AND WAIT · Dispositivo Vivo.",
  },
  "sf.cla3": {
    prompt:
      "CLA: o que prefix ainda paraleliza, por que RCA ainda encadeia, e como PG ainda codifica bits no Dispositivo Vivo?",
    hint: "C = G OR P · Dispositivo Vivo.",
  },
  "sf.rot2": {
    prompt:
      "Rotate: o que wrap ainda religa MSB, por que barrel ainda faz mux de stages, e como left/right ainda unifica no Dispositivo Vivo?",
    hint: "OUT = IN AND SH · Dispositivo Vivo.",
  },
  "sf.pop3": {
    prompt:
      "Popcount: o que tree ainda soma, por que SWAR ainda paraleliza, e como parity ainda dobra no Dispositivo Vivo?",
    hint: "CNT = BIT AND EN · Dispositivo Vivo.",
  },
  "sf.bcd2": {
    prompt:
      "BCD: o que double-dabble ainda shift, por que digit ainda corrige +3, e como pack ainda faz nibble no Dispositivo Vivo?",
    hint: "BCD = BIN AND EN · Dispositivo Vivo.",
  },
  "sf.crc2": {
    prompt:
      "CRC: o que LFSR ainda shift, por que reflect ainda espelha, e como residue ainda checa no Dispositivo Vivo?",
    hint: "CRC = DATA AND POLY · Dispositivo Vivo.",
  },
  "sf.lut2": {
    prompt:
      "LUT: o que init ainda programa bits, por que cascade ainda alarga, e como dont-care ainda empacota no Dispositivo Vivo?",
    hint: "DOUT = ADDR AND EN · Dispositivo Vivo.",
  },
  "sf.cmp3": {
    prompt:
      "Compare: o que subtract ainda assina, por que cascaded ainda MSB-first, e como EQ ainda compartilha no Dispositivo Vivo?",
    hint: "GT = AGT AND EN · Dispositivo Vivo.",
  },
  "sf.shl2": {
    prompt:
      "Shift left: o que zero ainda preenche LSB, por que barrel ainda log stages, e como arithmetic ainda difere no Dispositivo Vivo?",
    hint: "OUT = IN AND SH · Dispositivo Vivo.",
  },
  "sf.beat3": {
    prompt:
      "Beat: o que skid ainda pega stall, por que backpressure ainda derruba ready, e como credit ainda rastreia no Dispositivo Vivo?",
    hint: "FIRE = VALID AND READY · Dispositivo Vivo.",
  },
  "sf.burst3": {
    prompt:
      "Burst: o que beat-count ainda decrementa, por que last ainda marca, e como wrap ainda endereca no Dispositivo Vivo?",
    hint: "BURST = LEN AND START · Dispositivo Vivo.",
  },
  "sf.id3": {
    prompt:
      "ID: o que reorder ainda bufferiza, por que scoreboard ainda rastreia, e como timeout ainda libera no Dispositivo Vivo?",
    hint: "MATCH = SAME AND VALID · Dispositivo Vivo.",
  },
  "sf.cred3": {
    prompt:
      "Credit: o que return ainda incrementa, por que zero ainda bloqueia, e como init ainda sementeia no Dispositivo Vivo?",
    hint: "OK = CNT AND SEND · Dispositivo Vivo.",
  },
  "sf.vc3": {
    prompt:
      "VC: o que escape ainda quebra deadlock, por que alloc ainda direciona class, e como share ainda isola no Dispositivo Vivo?",
    hint: "GO = CLASS AND CRED · Dispositivo Vivo.",
  },
  "sf.lock3": {
    prompt:
      "Lock: o que atomic ainda faz RMW, por que unlock ainda libera, e como starvation ainda limita no Dispositivo Vivo?",
    hint: "LOCK = OWN AND HOLD · Dispositivo Vivo.",
  },
  "sf.split3": {
    prompt:
      "Split: o que strobe ainda mascara bytes, por que realign ainda shift, e como merge ainda rejunta no Dispositivo Vivo?",
    hint: "LANE = WIDE AND EN · Dispositivo Vivo.",
  },
  "sf.rdy3": {
    prompt:
      "Ready: o que almost-full ainda desafirma, por que skid ainda absorve um, e como credit ainda espelha no Dispositivo Vivo?",
    hint: "READY = SPACE AND ACTIVE · Dispositivo Vivo.",
  },
  "sf.noise2": {
    prompt:
      "Noise margin: o que VIL/VIH ainda limitam, por que NMH/NML ainda subtraem, e como fanout ainda erode no Dispositivo Vivo?",
    hint: "SAFE = VIN AND MARGIN · Dispositivo Vivo.",
  },
  "sf.glitch3": {
    prompt:
      "Glitch: o que cover ainda mata static-1, por que consensus ainda mascara, e como filter ainda atrasa no Dispositivo Vivo?",
    hint: "GLITCH = HAZ AND TRANS · Dispositivo Vivo.",
  },
  "sf.tri2": {
    prompt:
      "Tri-state: o que contention ainda luta, por que enable ainda e one-hot, e como Z ainda le no Dispositivo Vivo?",
    hint: "BUS = EN AND D · Dispositivo Vivo.",
  },
  "sf.od2": {
    prompt:
      "Open-drain: o que wired-AND ainda forma, por que sink ainda domina, e como rise ainda atrasa no Dispositivo Vivo?",
    hint: "WIRE = PULL AND IDLE · Dispositivo Vivo.",
  },
  "sf.hyst2": {
    prompt:
      "Hysteresis: o que VT+ / VT− ainda separam, por que noise ainda rejeita, e como Schmitt ainda implementa no Dispositivo Vivo?",
    hint: "OUT = IN AND BAND · Dispositivo Vivo.",
  },
  "sf.zdet2": {
    prompt:
      "Z-detect: o que weak keeper ainda segura, por que bus-hold ainda luta, e como X ainda difere no Dispositivo Vivo?",
    hint: "Z = FLOAT AND SENSE · Dispositivo Vivo.",
  },
  "sf.maj2": {
    prompt:
      "Majority: o que terceira entrada ainda completa, por que TMR ainda mascara, e como voter ainda falha common-mode no Dispositivo Vivo?",
    hint: "MAJ = A AND B · Dispositivo Vivo.",
  },
  "sf.schmitt2": {
    prompt:
      "Schmitt: o que dual threshold ainda comuta, por que oscillator ainda para, e como RC ainda atrasa no Dispositivo Vivo?",
    hint: "CLEAN = SLOW AND EN · Dispositivo Vivo.",
  },
  "sf.reg2": {
    prompt:
      "Regfile: o que x0 ainda amarra zero, por que bypass ainda faz forward, e como ports ainda dual-read no Dispositivo Vivo?",
    hint: "WR = WE AND DATA · Dispositivo Vivo.",
  },
  "sf.dec2": {
    prompt:
      "Decode: o que illegal ainda toma trap, por que compressed ainda expande, e como funct ainda refina no Dispositivo Vivo?",
    hint: "CTRL = OPC AND VALID · Dispositivo Vivo.",
  },
  "sf.auipc2": {
    prompt:
      "AUIPC: o que shift ainda coloca U-imm, por que linker ainda relocates, e como lui ainda emparelha no Dispositivo Vivo?",
    hint: "SUM = PC AND IMM · Dispositivo Vivo.",
  },
  "sf.jal2": {
    prompt:
      "JAL: o que ra ainda salva, por que offset ainda assina, e como predict ainda usa RAS no Dispositivo Vivo?",
    hint: "JAL = LINK AND TGT · Dispositivo Vivo.",
  },
  "sf.bne3": {
    prompt:
      "BNE: o que xor ainda detecta diferenca, por que delay ainda slot legacy, e como predict ainda treina no Dispositivo Vivo?",
    hint: "TAKE = NE AND BR · Dispositivo Vivo.",
  },
  "sf.slt2": {
    prompt:
      "SLT: o que subtract ainda assina, por que unsigned ainda zero-extends, e como branch ainda reusa no Dispositivo Vivo?",
    hint: "SET = LT AND EN · Dispositivo Vivo.",
  },
  "sf.mul2": {
    prompt:
      "Mul: o que latency ainda multi-ciclos, por que hi/lo ainda divide, e como div ainda compartilha no Dispositivo Vivo?",
    hint: "MUL = OP AND EN · Dispositivo Vivo.",
  },
  "sf.abi2": {
    prompt:
      "ABI: o que callee-saved ainda faz spill, por que red-zone ainda existe, e como ra ainda restaura no Dispositivo Vivo?",
    hint: "FRAME = CALL AND SP · Dispositivo Vivo.",
  },
  "sf.mshr3": {
    prompt:
      "MSHR: o que merge ainda coalesces, por que full ainda faz nack, e como fill ainda completa no Dispositivo Vivo?",
    hint: "ALLOC = MISS AND FREE · Dispositivo Vivo.",
  },
  "sf.tlb3": {
    prompt:
      "TLB: o que walk ainda refaz fill, por que ASID ainda isola, e como shootdown ainda invalida no Dispositivo Vivo?",
    hint: "HIT = VPN AND V · Dispositivo Vivo.",
  },
  "sf.pref3": {
    prompt:
      "Prefetch: o que distance ainda lidera, por que pollution ainda dói, e como throttle ainda recua no Dispositivo Vivo?",
    hint: "PREF = STRIDE AND CONF · Dispositivo Vivo.",
  },
  "sf.snoop3": {
    prompt:
      "Snoop: o que MESI ainda transita, por que filter ainda descarta, e como directory ainda direciona no Dispositivo Vivo?",
    hint: "HIT = BUS AND TAG · Dispositivo Vivo.",
  },
  "sf.dirty2": {
    prompt:
      "Dirty: o que writeback ainda drena, por que clean ainda pula, e como MESI ainda entra em M no Dispositivo Vivo?",
    hint: "DIRTY = WR AND HIT · Dispositivo Vivo.",
  },
  "sf.victim2": {
    prompt:
      "Victim: o que LRU ainda escolhe, por que dirty ainda faz writeback, e como lock ainda bloqueia no Dispositivo Vivo?",
    hint: "EVICT = NEED AND FULL · Dispositivo Vivo.",
  },
  "sf.line2": {
    prompt:
      "Install: o que tag ainda escreve, por que MSHR ainda libera, e como critical-word ainda vem primeiro no Dispositivo Vivo?",
    hint: "INST = FILL AND V · Dispositivo Vivo.",
  },
  "sf.excl2": {
    prompt:
      "Exclusive: o que silent upgrade ainda escreve, por que share ainda cai para S, e como getM ainda sobe no Dispositivo Vivo?",
    hint: "E = OWN AND CLEAN · Dispositivo Vivo.",
  },
  "sf.hold2": {
    prompt:
      "Hold: o que path ainda corre com clock, por que min-delay ainda preenche, e como scan ainda aperta no Dispositivo Vivo?",
    hint: "HOLD = D AND CLK · Dispositivo Vivo.",
  },
  "sf.setup2": {
    prompt:
      "Setup: o que max-path ainda rouba, por que multi-cycle ainda relaxa, e como skew ainda come no Dispositivo Vivo?",
    hint: "SETUP = D AND CLK · Dispositivo Vivo.",
  },
  "sf.jitter2": {
    prompt:
      "Jitter: o que PLL ainda filtra, por que budget ainda encolhe, e como cycle-to-cycle ainda acumula no Dispositivo Vivo?",
    hint: "JIT = EDGE AND UNC · Dispositivo Vivo.",
  },
  "sf.cdc2": {
    prompt:
      "CDC: o que synchronizer ainda encadeia, por que gray ainda codifica, e como pulse ainda estica no Dispositivo Vivo?",
    hint: "XING = SRC AND DST · Dispositivo Vivo.",
  },
  "sf.meta2": {
    prompt:
      "Meta: o que MTBF ainda multiplica, por que dual-FF ainda ajuda, e como resolve ainda espera no Dispositivo Vivo?",
    hint: "META = ASYNC AND CLK · Dispositivo Vivo.",
  },
  "sf.async2": {
    prompt:
      "Async reset: o que release ainda sincroniza, por que glitch ainda dispara falso, e como fanout ainda bufferiza no Dispositivo Vivo?",
    hint: "CLR = RST AND EN · Dispositivo Vivo.",
  },
  "sf.pulse2": {
    prompt:
      "Pulse: o que toggle ainda faz handshake, por que narrow ainda some, e como ack ainda fecha no Dispositivo Vivo?",
    hint: "PULSE = IN AND WIDE · Dispositivo Vivo.",
  },
  "sf.edge2": {
    prompt:
      "Edge: o que sample ainda atrasa um ciclo, por que glitch ainda faz double-edge, e como enable ainda faz gate no Dispositivo Vivo?",
    hint: "RISE = WAS0 AND NOW1 · Dispositivo Vivo.",
  },
  "sf.flit3": {
    prompt:
      "Flit: o que tail ainda termina, por que wormhole ainda pipelina, e como VC ainda isola no Dispositivo Vivo?",
    hint: "PKT = HEAD OR BODY · Dispositivo Vivo.",
  },
  "sf.qos3": {
    prompt:
      "QoS: o que weight ainda envelhece, por que starvation ainda limita, e como class ainda isola no Dispositivo Vivo?",
    hint: "PASS = HI AND RDY · Dispositivo Vivo.",
  },
  "sf.token3": {
    prompt:
      "Token: o que ring ainda rotaciona, por que lock ainda segura, e como fairness ainda avanca no Dispositivo Vivo?",
    hint: "GNT = HOLD AND REQ · Dispositivo Vivo.",
  },
  "sf.route3": {
    prompt:
      "Route: o que XY ainda direciona, por que adaptive ainda desvia, e como table ainda mapeia no Dispositivo Vivo?",
    hint: "PORT = DEST AND VALID · Dispositivo Vivo.",
  },
  "sf.hop3": {
    prompt:
      "Hop: o que counter ainda incrementa, por que TTL ainda protege, e como loop ainda morre no Dispositivo Vivo?",
    hint: "DROP = OVER AND VALID · Dispositivo Vivo.",
  },
  "sf.turn3": {
    prompt:
      "Turn: o que west-first ainda proibe, por que deadlock ainda quebra, e como table ainda codifica no Dispositivo Vivo?",
    hint: "OK = IN AND OUT · Dispositivo Vivo.",
  },
  "sf.nack3": {
    prompt:
      "Nack: o que retry ainda segue, por que credit ainda retorna, e como backpressure ainda segura no Dispositivo Vivo?",
    hint: "NACK = FULL AND REQ · Dispositivo Vivo.",
  },
  "sf.ack3": {
    prompt:
      "Ack: o que id ainda compara, por que scoreboard ainda limpa, e como timeout ainda limita no Dispositivo Vivo?",
    hint: "ACK = MATCH AND LAST · Dispositivo Vivo.",
  },
  "sf.ras2": {
    prompt:
      "RAS: o que call ainda faz push, por que misalign ainda repara, e como overflow ainda wrap no Dispositivo Vivo?",
    hint: "POP = RET AND DEPTH · Dispositivo Vivo.",
  },
  "sf.btb3": {
    prompt:
      "BTB: o que tag ainda casa, por que train ainda atualiza, e como alias ainda confunde no Dispositivo Vivo?",
    hint: "TGT = HIT AND PRED · Dispositivo Vivo.",
  },
  "sf.ren3": {
    prompt:
      "Rename: o que RAT ainda escreve, por que move ainda elimina, e como free ainda fornece no Dispositivo Vivo?",
    hint: "PHYS = ARCH AND ALLOC · Dispositivo Vivo.",
  },
  "sf.free3": {
    prompt:
      "Freelist: o que checkpoint ainda restaura, por que squash ainda libera em lote, e como empty ainda stall rename no Dispositivo Vivo?",
    hint: "FREE = RETIRE AND OLD · Dispositivo Vivo.",
  },
  "sf.iss3": {
    prompt:
      "Issue: o que age ainda escolhe, por que wake ainda arma, e como port ainda liga FU no Dispositivo Vivo?",
    hint: "ISS = RDY AND PORT · Dispositivo Vivo.",
  },
  "sf.kill3": {
    prompt:
      "Kill: o que fetch ainda redireciona, por que RAS ainda repara, e como ROB ainda recupera no Dispositivo Vivo?",
    hint: "KILL = MISP AND YOUNG · Dispositivo Vivo.",
  },
  "sf.cmmt3": {
    prompt:
      "Commit: o que store ainda drena, por que exception ainda bloqueia, e como freelist ainda libera no Dispositivo Vivo?",
    hint: "CMT = HEAD AND DONE · Dispositivo Vivo.",
  },
  "sf.sqsh3": {
    prompt:
      "Squash: o que freelist ainda restaura em lote, por que precise ainda espera head, e como PC ainda faz vector no Dispositivo Vivo?",
    hint: "SQSH = TRAP AND TAIL · Dispositivo Vivo.",
  },
  "sf.pc2": {
    prompt:
      "PC next: o que +4 ainda soma, por que branch ainda faz mux, e como stall ainda congela no Dispositivo Vivo?",
    hint: "NPC = INC AND EN · Dispositivo Vivo.",
  },
  "sf.imm2": {
    prompt:
      "Imm mux: o que I/S/B/U/J ainda reformam, por que sign ainda estende, e como ALU ainda usa no Dispositivo Vivo?",
    hint: "IMM = ISEL AND IR · Dispositivo Vivo.",
  },
  "sf.alu3": {
    prompt:
      "ALU: o que funct ainda decodifica, por que bypass ainda alimenta, e como flags ainda setam no Dispositivo Vivo?",
    hint: "ALU = OP AND EN · Dispositivo Vivo.",
  },
  "sf.beq2": {
    prompt:
      "BEQ: o que subtract ainda zera, por que PC ainda faz mux do target, e como predict ainda chuta no Dispositivo Vivo?",
    hint: "TAKE = EQ AND BR · Dispositivo Vivo.",
  },
  "sf.lw2": {
    prompt:
      "Load WB: o que align ainda shift, por que sign ainda estende, e como mem ainda stall no Dispositivo Vivo?",
    hint: "WB = LOAD AND DATA · Dispositivo Vivo.",
  },
  "sf.sw3": {
    prompt:
      "Store WE: o que size ainda mascara, por que align ainda falha, e como buffer ainda merge no Dispositivo Vivo?",
    hint: "WE = STORE AND BE · Dispositivo Vivo.",
  },
  "sf.csr2": {
    prompt:
      "CSR read: o que address ainda decodifica, por que privilege ainda faz gate, e como side-effect ainda dispara no Dispositivo Vivo?",
    hint: "RDATA = CSR AND REN · Dispositivo Vivo.",
  },
  "sf.trap2": {
    prompt:
      "Trap: o que cause ainda trava, por que vector ainda salta, e como IE ainda mascara no Dispositivo Vivo?",
    hint: "TRAP = EXC AND IE · Dispositivo Vivo.",
  },
  "sf.tag2": {
    prompt:
      "Tag hit: o que compare ainda casa, por que invalid ainda erra, e como way ainda faz OR no Dispositivo Vivo?",
    hint: "HIT = TAG AND V · Dispositivo Vivo.",
  },
  "sf.way3": {
    prompt:
      "Way OR: o que mux ainda escolhe data, por que multi-hit ainda falha, e como LRU ainda atualiza no Dispositivo Vivo?",
    hint: "WAY = HIT0 OR HIT1 · Dispositivo Vivo.",
  },
  "sf.set2": {
    prompt:
      "Set index: o que bits ainda extraem, por que power ainda faz gate, e como bank ainda direciona no Dispositivo Vivo?",
    hint: "SET = IDX AND EN · Dispositivo Vivo.",
  },
  "sf.lru2": {
    prompt:
      "LRU: o que age ainda atualiza, por que random ainda compete, e como PLRU ainda anda na arvore no Dispositivo Vivo?",
    hint: "VICT = COLD AND PICK · Dispositivo Vivo.",
  },
  "sf.mesi3": {
    prompt:
      "MESI M: o que dirty ainda seta, por que exclusive ainda sobe, e como snoop ainda sonda no Dispositivo Vivo?",
    hint: "M = OWN AND WR · Dispositivo Vivo.",
  },
  "sf.inv3": {
    prompt:
      "Invalidate: o que shared ainda cai, por que exclusive ainda perde, e como directory ainda rastreia no Dispositivo Vivo?",
    hint: "INV = SNOOP AND HIT · Dispositivo Vivo.",
  },
  "sf.wb2": {
    prompt:
      "Writeback: o que bus ainda reivindica, por que clean ainda pula, e como MSHR ainda rastreia no Dispositivo Vivo?",
    hint: "WB = DIRTY AND EVICT · Dispositivo Vivo.",
  },
  "sf.fill2": {
    prompt:
      "Fill: o que MSHR ainda aloca, por que critical-word ainda vem primeiro, e como valid ainda seta no Dispositivo Vivo?",
    hint: "FILL = MISS AND DATA · Dispositivo Vivo.",
  },
  "sf.cred2": {
    prompt:
      "Credit: o que counter ainda incrementa, por que stall ainda espera vazio, e como VC ainda rastreia no Dispositivo Vivo?",
    hint: "GO = RET AND FREE · Dispositivo Vivo.",
  },
  "sf.vc2": {
    prompt:
      "VC: o que classe ainda isola, por que deadlock ainda quebra, e como credit ainda e por VC no Dispositivo Vivo?",
    hint: "VC = CLS AND REQ · Dispositivo Vivo.",
  },
  "sf.rtry2": {
    prompt:
      "Retry: o que scoreboard ainda segura, por que timeout ainda limita, e como id ainda casa no Dispositivo Vivo?",
    hint: "RETRY = NACK AND PEND · Dispositivo Vivo.",
  },
  "sf.tmo2": {
    prompt:
      "Timeout: o que watchdog ainda conta, por que abort ainda limpa, e como retry ainda segue no Dispositivo Vivo?",
    hint: "TMO = WAIT AND EXP · Dispositivo Vivo.",
  },
  "sf.bpres2": {
    prompt:
      "Backpressure: o que ready ainda cai, por que skid ainda pega, e como credit ainda drena no Dispositivo Vivo?",
    hint: "HOLD = FULL AND VALID · Dispositivo Vivo.",
  },
  "sf.adec2": {
    prompt:
      "Decode: o que base ainda compara, por que hole ainda faz nack, e como map ainda direciona no Dispositivo Vivo?",
    hint: "DEV = HIT AND SEL · Dispositivo Vivo.",
  },
  "sf.arb2": {
    prompt:
      "Arbiter: o que round-robin ainda rotaciona, por que priority ainda sobrescreve, e como lock ainda segura no Dispositivo Vivo?",
    hint: "GNT = REQA AND MASK · Dispositivo Vivo.",
  },
  "sf.skid3": {
    prompt:
      "Skid: o que bubble ainda esconde, por que ready ainda fica alto um beat, e como data ainda segura no Dispositivo Vivo?",
    hint: "CAP = IN_V AND STALL · Dispositivo Vivo.",
  },
  "sf.age3": {
    prompt:
      "Age pick: o que matrix ainda compara, por que fair ainda rotaciona, e como stall ainda segura no Dispositivo Vivo?",
    hint: "PICK = OLD AND RDY · Dispositivo Vivo.",
  },
  "sf.wake3": {
    prompt:
      "Wake: o que CAM ainda casa, por que selective ainda filtra, e como IQ ainda arma no Dispositivo Vivo?",
    hint: "WAKE = TAG AND BROAD · Dispositivo Vivo.",
  },
  "sf.rob3": {
    prompt:
      "ROB trap: o que younger ainda faz squash, por que cause ainda trava, e como freelist ainda restaura no Dispositivo Vivo?",
    hint: "TRAP = HEAD AND EXC · Dispositivo Vivo.",
  },
  "sf.iq3": {
    prompt:
      "IQ select: o que port ainda liga, por que compacted ainda shift, e como wake ainda alimenta no Dispositivo Vivo?",
    hint: "SEL = RDY AND OLD · Dispositivo Vivo.",
  },
  "sf.fwd3": {
    prompt:
      "Forward: o que priority ainda escolhe stage, por que stall ainda cobre miss, e como RF ainda atrasa no Dispositivo Vivo?",
    hint: "FWD = MATCH AND VALID · Dispositivo Vivo.",
  },
  "sf.stall3": {
    prompt:
      "Load-use: o que bubble ainda insere, por que forward ainda erra MEM, e como scoreboard ainda segura no Dispositivo Vivo?",
    hint: "STALL = LOAD AND USE · Dispositivo Vivo.",
  },
  "sf.flush3": {
    prompt:
      "Flush: o que redirect ainda busca, por que RAS ainda repara, e como ROB ainda recupera no Dispositivo Vivo?",
    hint: "FLUSH = TAKE AND WRONG · Dispositivo Vivo.",
  },
  "sf.pred3": {
    prompt:
      "Predict: o que BTB ainda fornece target, por que train ainda atualiza, e como alias ainda confunde no Dispositivo Vivo?",
    hint: "TAKE = HIST AND BIAS · Dispositivo Vivo.",
  },
  "sf.nm2": {
    prompt:
      "Noise margin: o que NML ainda espelha, por que supply ainda define rails, e como fanout ainda erode no Dispositivo Vivo?",
    hint: "NMH = VOH AND VIH · Dispositivo Vivo.",
  },
  "sf.vil2": {
    prompt:
      "VIL: o que threshold ainda faz faixa, por que undefined ainda fica no meio, e como ruido ainda come no Dispositivo Vivo?",
    hint: "LOW = VIN AND LIM · Dispositivo Vivo.",
  },
  "sf.vih2": {
    prompt:
      "VIH: o que hysteresis ainda alarga, por que TTL ainda difere CMOS, e como restore ainda trava no Dispositivo Vivo?",
    hint: "HIGH = VIN AND LIM · Dispositivo Vivo.",
  },
  "sf.vol2": {
    prompt:
      "VOL: o que sink ainda conduz, por que wired-OR ainda sobe, e como pull-up ainda luta no Dispositivo Vivo?",
    hint: "VOL = OUT AND LOAD · Dispositivo Vivo.",
  },
  "sf.voh2": {
    prompt:
      "VOH: o que source ainda conduz, por que open-drain ainda precisa de pull, e como fanout ainda cai no Dispositivo Vivo?",
    hint: "VOH = OUT AND LOAD · Dispositivo Vivo.",
  },
  "sf.fan3": {
    prompt:
      "Fanout: o que capacitancia ainda atrasa, por que buffer ainda restaura, e como static ainda consome no Dispositivo Vivo?",
    hint: "OK = DRV AND N · Dispositivo Vivo.",
  },
  "sf.tau2": {
    prompt:
      "Tau: o que Elmore ainda soma, por que wire ainda domina, e como repeat ainda corta no Dispositivo Vivo?",
    hint: "TAU = R AND C · Dispositivo Vivo.",
  },
  "sf.slew2": {
    prompt:
      "Slew: o que di/dt ainda ressoa, por que lento ainda glitcha, e como driver ainda dimensiona no Dispositivo Vivo?",
    hint: "OK = EDGE AND FAST · Dispositivo Vivo.",
  },
  "sf.sat2": {
    prompt:
      "Saturate: o que wrap ainda difere, por que DSP ainda clipa, e como flag ainda arma no Dispositivo Vivo?",
    hint: "SAT = OVF AND SIGN · Dispositivo Vivo.",
  },
  "sf.cmp2": {
    prompt:
      "Compare: o que subtract ainda assina, por que EQ ainda limpa, e como chain ainda alarga no Dispositivo Vivo?",
    hint: "GT = A_GT AND EN · Dispositivo Vivo.",
  },
  "sf.eq2": {
    prompt:
      "Equality: o que XOR ainda zera, por que wide ainda faz AND, e como branch ainda usa no Dispositivo Vivo?",
    hint: "EQ = A XNOR B · Dispositivo Vivo.",
  },
  "sf.neq2": {
    prompt:
      "Inequality: o que any-bit ainda faz OR, por que EQ ainda complementa, e como hazard ainda dispara no Dispositivo Vivo?",
    hint: "NE = A XOR B · Dispositivo Vivo.",
  },
  "sf.min2": {
    prompt:
      "Min: o que mux ainda dirige, por que signed ainda difere, e como tree ainda reduz no Dispositivo Vivo?",
    hint: "MIN = A_LT AND SEL · Dispositivo Vivo.",
  },
  "sf.max2": {
    prompt:
      "Max: o que dual ainda espelha min, por que clamp ainda usa, e como sort ainda troca no Dispositivo Vivo?",
    hint: "MAX = A_GT AND SEL · Dispositivo Vivo.",
  },
  "sf.clz2": {
    prompt:
      "CLZ: o que priority ainda varre, por que normalize ainda shift, e como float ainda usa no Dispositivo Vivo?",
    hint: "CLZ = MSB0 AND EN · Dispositivo Vivo.",
  },
  "sf.rev2": {
    prompt:
      "Reverse: o que FFT ainda precisa, por que wire ainda cruza, e como barrel ainda ajuda no Dispositivo Vivo?",
    hint: "REV = IN AND EN · Dispositivo Vivo.",
  },
  "sf.dmorg2": {
    prompt:
      "De Morgan: o que bubble ainda empurra, por que NAND ainda dualiza, e como push ainda flipa ops no Dispositivo Vivo?",
    hint: "Y = A_N OR B_N · Dispositivo Vivo.",
  },
  "sf.absorp2": {
    prompt:
      "Absorption: o que cover ainda cai, por que prime ainda guarda, e como consensus ainda difere no Dispositivo Vivo?",
    hint: "Y follows A · Dispositivo Vivo.",
  },
  "sf.idem2": {
    prompt:
      "Idempotent: o que duplicate ainda some, por que OR ainda casa, e como cover ainda afina no Dispositivo Vivo?",
    hint: "Y = A AND A2 · Dispositivo Vivo.",
  },
  "sf.ident2": {
    prompt:
      "Identity: o que 1 ainda passa, por que 0 ainda mata, e como buffer ainda equals no Dispositivo Vivo?",
    hint: "Y = A AND ONE · Dispositivo Vivo.",
  },
  "sf.annul2": {
    prompt:
      "Annihilator: o que 0 ainda forca, por que OR-1 ainda levanta, e como stuck-at ainda modela no Dispositivo Vivo?",
    hint: "Y = A AND ZERO · Dispositivo Vivo.",
  },
  "sf.dist2": {
    prompt:
      "Distributive: o que fator ainda puxa, por que expand ainda cresce, e como multi-level ainda economiza no Dispositivo Vivo?",
    hint: "Y = A AND B · Dispositivo Vivo.",
  },
  "sf.compl2": {
    prompt:
      "Complement: o que par ainda cobre, por que AND-0 ainda anula, e como exclusive ainda particiona no Dispositivo Vivo?",
    hint: "ONE = A OR A_N · Dispositivo Vivo.",
  },
  "sf.xorid2": {
    prompt:
      "XOR id: o que 0 ainda passa, por que 1 ainda inverte, e como parity ainda encadeia no Dispositivo Vivo?",
    hint: "Y = A XOR ZERO · Dispositivo Vivo.",
  },
  "sf.xori2": {
    prompt:
      "XORI: o que invert ainda alterna, por que mask ainda seleciona, e como I-type ainda decodifica no Dispositivo Vivo?",
    hint: "XOR = RS1 XOR IMM · Dispositivo Vivo.",
  },
  "sf.slli2": {
    prompt:
      "SLLI: o que zero ainda preenche low, por que barrel ainda empilha, e como shamt ainda limita no Dispositivo Vivo?",
    hint: "OUT = RS1 AND SH · Dispositivo Vivo.",
  },
  "sf.srli2": {
    prompt:
      "SRLI: o que zero ainda preenche high, por que SRA ainda difere, e como unsigned ainda limpa no Dispositivo Vivo?",
    hint: "OUT = RS1 AND SH · Dispositivo Vivo.",
  },
  "sf.lui2": {
    prompt:
      "LUI: o que low ainda zera, por que AUIPC ainda soma PC, e como link ainda difere no Dispositivo Vivo?",
    hint: "HI = IMM AND EN · Dispositivo Vivo.",
  },
  "sf.jalr2": {
    prompt:
      "JALR: o que link ainda salva PC+4, por que align ainda limpa bit0, e como ret ainda usa x1 no Dispositivo Vivo?",
    hint: "TGT = BASE AND IMM · Dispositivo Vivo.",
  },
  "sf.lb2": {
    prompt:
      "LB: o que sign-extend ainda alarga, por que LBU ainda zera, e como align ainda seleciona no Dispositivo Vivo?",
    hint: "BYTE = MEM AND EN · Dispositivo Vivo.",
  },
  "sf.sw2": {
    prompt:
      "SW: o que address ainda alinha, por que SB ainda mascara, e como WBUF ainda drena no Dispositivo Vivo?",
    hint: "STORE = DATA AND WE · Dispositivo Vivo.",
  },
  "sf.ebreak2": {
    prompt:
      "EBREAK: o que cause ainda trava, por que debugger ainda para, e como ECALL ainda difere no Dispositivo Vivo?",
    hint: "TRAP = OPC AND EN · Dispositivo Vivo.",
  },
  "sf.burst2": {
    prompt:
      "Burst: o que beat ainda conta, por que early ainda termina, e como INCR ainda faz stride no Dispositivo Vivo?",
    hint: "BURST = LEN AND GO · Dispositivo Vivo.",
  },
  "sf.id2": {
    prompt:
      "ID match: o que reorder ainda bufferiza, por que out-of-order ainda retira, e como free ainda abre slots no Dispositivo Vivo?",
    hint: "MATCH = REQ_ID AND RSP_ID · Dispositivo Vivo.",
  },
  "sf.req2": {
    prompt:
      "Request: o que decode ainda seleciona, por que protect ainda falha, e como ready ainda faz backpressure no Dispositivo Vivo?",
    hint: "REQ = VALID AND ADDR · Dispositivo Vivo.",
  },
  "sf.resp2": {
    prompt:
      "Response: o que ERROR ainda marca, por que ID ainda casa, e como slave ainda dirige no Dispositivo Vivo?",
    hint: "DONE = DATA AND LAST · Dispositivo Vivo.",
  },
  "sf.lock2": {
    prompt:
      "Lock: o que atomic ainda precisa, por que unlock ainda libera, e como starvation ainda espera no Dispositivo Vivo?",
    hint: "HOLD = LOCK AND OWN · Dispositivo Vivo.",
  },
  "sf.split2": {
    prompt:
      "Split: o que align ainda importa, por que strobe ainda mascara, e como serialize ainda ordena no Dispositivo Vivo?",
    hint: "PART = WIDE AND EN · Dispositivo Vivo.",
  },
  "sf.merge2": {
    prompt:
      "Merge: o que packing ainda alinha, por que partial ainda preenche, e como endian ainda posiciona no Dispositivo Vivo?",
    hint: "WIDE = A AND B · Dispositivo Vivo.",
  },
  "sf.fan2": {
    prompt:
      "Fanout: o que load ainda atrasa, por que buffer ainda restaura, e como one-hot ainda seleciona no Dispositivo Vivo?",
    hint: "FAN = SRC AND EN · Dispositivo Vivo.",
  },
  "sf.slack2": {
    prompt:
      "Slack: o que path ainda domina, por que setup ainda liga, e como margin ainda erode no Dispositivo Vivo?",
    hint: "OK = REQ AND ARR · Dispositivo Vivo.",
  },
  "sf.skew2": {
    prompt:
      "Skew: o que useful ainda rouba, por que hold ainda dói, e como tree ainda equilibra no Dispositivo Vivo?",
    hint: "SKEW = CLKA AND CLKB · Dispositivo Vivo.",
  },
  "sf.mtbf2": {
    prompt:
      "MTBF: o que tau ainda decai, por que dual-FF ainda multiplica, e como async ainda ameaça no Dispositivo Vivo?",
    hint: "SAFE = META AND RES · Dispositivo Vivo.",
  },
  "sf.sync2": {
    prompt:
      "Sync: o que two-FF ainda encadeia, por que gray ainda cruza, e como pulse ainda estica no Dispositivo Vivo?",
    hint: "SYNC = ASYNC AND CLK · Dispositivo Vivo.",
  },
  "sf.latch2": {
    prompt:
      "Latch: o que edge-FF ainda difere, por que time-borrow ainda ajuda, e como hold ainda aperta no Dispositivo Vivo?",
    hint: "Q = D AND EN · Dispositivo Vivo.",
  },
  "sf.recov2": {
    prompt:
      "Recovery: o que removal ainda espelha, por que async ainda corre, e como sync-reset ainda evita no Dispositivo Vivo?",
    hint: "OK = CLR AND CLK · Dispositivo Vivo.",
  },
  "sf.duty2": {
    prompt:
      "Duty: o que PLL ainda corrige, por que pulse ainda encolhe, e como latch ainda empresta no Dispositivo Vivo?",
    hint: "BAL = HI AND LO · Dispositivo Vivo.",
  },
  "sf.glitch2": {
    prompt:
      "Glitch: o que narrow ainda morre, por que RC ainda integra, e como digital ainda amostra no Dispositivo Vivo?",
    hint: "PASS = PULSE AND WIDE · Dispositivo Vivo.",
  },
  "sf.waw2": {
    prompt:
      "WAW: o que store-buffer ainda mescla, por que younger ainda espera, e como commit ainda serializa no Dispositivo Vivo?",
    hint: "HAZ = W1 AND W2 · Dispositivo Vivo.",
  },
  "sf.war2": {
    prompt:
      "WAR: o que bypass ainda alimenta, por que rename ainda dissolve, e como scoreboard ainda segura no Dispositivo Vivo?",
    hint: "HAZ = RD AND WR · Dispositivo Vivo.",
  },
  "sf.snoop2": {
    prompt:
      "Snoop: o que Modified ainda faz writeback, por que Shared ainda afirma HIT, e como directory ainda rastreia no Dispositivo Vivo?",
    hint: "RESP = BUS AND HIT · Dispositivo Vivo.",
  },
  "sf.incl3": {
    prompt:
      "Inclusive: o que back-invalidate ainda purga, por que exclusive ainda difere, e como snoop ainda filtra no Dispositivo Vivo?",
    hint: "OK = L1 AND L2 · Dispositivo Vivo.",
  },
  "sf.owner2": {
    prompt:
      "Owner: o que silent ainda dropa, por que data ainda fornece, e como Invalid ainda libera no Dispositivo Vivo?",
    hint: "OWN = DIRTY AND SHARE · Dispositivo Vivo.",
  },
  "sf.way2": {
    prompt:
      "Way alloc: o que PLRU ainda escolhe quando cheio, por que fill ainda instala, e como valid ainda arma no Dispositivo Vivo?",
    hint: "ALLOC = MISS AND FREE · Dispositivo Vivo.",
  },
  "sf.inv2": {
    prompt:
      "Invalidate: o que valid ainda cai, por que dirty ainda faz writeback primeiro, e como directory ainda atualiza no Dispositivo Vivo?",
    hint: "INV = CMD AND HIT · Dispositivo Vivo.",
  },
  "sf.clean2": {
    prompt:
      "Clean drop: o que dirty ainda faz writeback, por que silent ainda libera, e como PLRU ainda atualiza no Dispositivo Vivo?",
    hint: "DROP = EVICT AND CLEAN · Dispositivo Vivo.",
  },
  "sf.retry2": {
    prompt:
      "Retry: o que credit ainda retorna, por que timeout ainda limita, e como order ainda segura no Dispositivo Vivo?",
    hint: "RETRY = NACK AND PEND · Dispositivo Vivo.",
  },
  "sf.nack2": {
    prompt:
      "Nack: o que backpressure ainda sobe, por que drop ainda difere, e como retry ainda recupera no Dispositivo Vivo?",
    hint: "NACK = FULL AND REQ · Dispositivo Vivo.",
  },
  "sf.ack2": {
    prompt:
      "Ack: o que ID ainda marca, por que reorder ainda bufferiza, e como free ainda abre slots no Dispositivo Vivo?",
    hint: "ACK = DONE AND MATCH · Dispositivo Vivo.",
  },
  "sf.tail2": {
    prompt:
      "Tail: o que head ainda abre, por que body ainda preenche, e como wormhole ainda destrava no Dispositivo Vivo?",
    hint: "TAIL = LAST AND VALID · Dispositivo Vivo.",
  },
  "sf.route2": {
    prompt:
      "Route: o que XY ainda decompõe, por que table ainda sobrescreve, e como adaptive ainda desvia no Dispositivo Vivo?",
    hint: "SEL = DEST AND PORT · Dispositivo Vivo.",
  },
  "sf.hop2": {
    prompt:
      "Hop: o que TTL ainda decrementa, por que loop ainda morre, e como credit ainda libera no Dispositivo Vivo?",
    hint: "DROP = HOP AND MAX · Dispositivo Vivo.",
  },
  "sf.turn2": {
    prompt:
      "Turn: o que 180 ainda proibe, por que dateline ainda restringe, e como escape ainda quebra deadlock no Dispositivo Vivo?",
    hint: "OK = IN AND OUT · Dispositivo Vivo.",
  },
  "sf.token2": {
    prompt:
      "Token: o que ring ainda rotaciona, por que fairness ainda visita, e como empty ainda fica idle no Dispositivo Vivo?",
    hint: "GRANT = TOKEN AND REQ · Dispositivo Vivo.",
  },
  "sf.bge2": {
    prompt:
      "BGE: o que BLT ainda complementa, por que signed ainda difere, e como PC ainda faz mux no Dispositivo Vivo?",
    hint: "TAKE = GE AND EN · Dispositivo Vivo.",
  },
  "sf.bltu2": {
    prompt:
      "BLTU: o que unsigned ainda dropa sign, por que BGEU ainda complementa, e como carry ainda alimenta no Dispositivo Vivo?",
    hint: "TAKE = LTU AND EN · Dispositivo Vivo.",
  },
  "sf.slti2": {
    prompt:
      "SLTI: o que SLT ainda compartilha ALU, por que sign-extend ainda alarga imm, e como rd ainda escreve 0/1 no Dispositivo Vivo?",
    hint: "SET = LT AND IMM · Dispositivo Vivo.",
  },
  "sf.andi2": {
    prompt:
      "ANDI: o que zero-extend ainda alarga, por que mask ainda limpa, e como I-type ainda decodifica no Dispositivo Vivo?",
    hint: "AND = RS1 AND IMM · Dispositivo Vivo.",
  },
  "sf.ori2": {
    prompt:
      "ORI: o que bit-set ainda mescla, por que zero ainda passa rs1, e como lui ainda difere no Dispositivo Vivo?",
    hint: "OR = RS1 OR IMM · Dispositivo Vivo.",
  },
  "sf.csrr2": {
    prompt:
      "CSR read: o que privilegio ainda faz gate, por que side-effect ainda dispara, e como rd ainda captura no Dispositivo Vivo?",
    hint: "RD = CSR AND EN · Dispositivo Vivo.",
  },
  "sf.csrw2": {
    prompt:
      "CSR write: o que WARL ainda clampa, por que read-only ainda falha, e como swap ainda retorna old no Dispositivo Vivo?",
    hint: "UPD = WR AND EN · Dispositivo Vivo.",
  },
  "sf.fence2": {
    prompt:
      "Fence: o que device ainda observa, por que IO ainda separa, e como pipeline ainda drena no Dispositivo Vivo?",
    hint: "ORDER = PRED AND SUCC · Dispositivo Vivo.",
  },
  "sf.wake2": {
    prompt:
      "Wake: o que IQ ainda arma, por que broadcast ainda espalha, e como selective ainda filtra no Dispositivo Vivo?",
    hint: "WAKE = RDY AND MATCH · Dispositivo Vivo.",
  },
  "sf.ren2": {
    prompt:
      "Rename: o que RAT ainda atualiza, por que WAW ainda dissolve, e como stall ainda espera no Dispositivo Vivo?",
    hint: "MAP = ARCH AND FREE · Dispositivo Vivo.",
  },
  "sf.free2": {
    prompt:
      "Freelist: o que squash ainda restaura, por que empty ainda trava rename, e como checkpoint ainda tira snapshot no Dispositivo Vivo?",
    hint: "FREE = RETIRE AND OLD · Dispositivo Vivo.",
  },
  "sf.iss2": {
    prompt:
      "Issue: o que age ainda desempata, por que porta ainda liga FU, e como back-to-back ainda encadeia no Dispositivo Vivo?",
    hint: "ISSUE = RDY AND PORT · Dispositivo Vivo.",
  },
  "sf.cmmt2": {
    prompt:
      "Commit: o que in-order ainda liga, por que exception ainda bloqueia, e como store ainda drena no Dispositivo Vivo?",
    hint: "COMMIT = HEAD AND DONE · Dispositivo Vivo.",
  },
  "sf.sqsh2": {
    prompt:
      "Squash: o que freelist ainda restaura, por que fetch ainda redireciona, e como ROB ainda faz rollback no Dispositivo Vivo?",
    hint: "SQUASH = MISP AND YOUNG · Dispositivo Vivo.",
  },
  "sf.raw2": {
    prompt:
      "RAW: o que bypass ainda cobre, por que stall ainda insere, e como rename ainda rastreia no Dispositivo Vivo?",
    hint: "HAZ = USE AND PROD · Dispositivo Vivo.",
  },
  "sf.btb2": {
    prompt:
      "BTB: o que miss ainda cai no fall-through, por que alias ainda confunde, e como update ainda instala no Dispositivo Vivo?",
    hint: "TGT = PC AND HIT · Dispositivo Vivo.",
  },
  "sf.skid2": {
    prompt:
      "Skid: o que ready ainda desativa, por que bubble ainda absorve, e como dual-slot ainda cobre no Dispositivo Vivo?",
    hint: "HOLD = VALID AND STALL · Dispositivo Vivo.",
  },
  "sf.crd2": {
    prompt:
      "Credit: o que return ainda libera, por que zero ainda bloqueia, e como VC ainda rastreia no Dispositivo Vivo?",
    hint: "GO = CRED AND REQ · Dispositivo Vivo.",
  },
  "sf.rr2": {
    prompt:
      "RR: o que pointer ainda avanca, por que starve ainda termina, e como mask ainda rotaciona no Dispositivo Vivo?",
    hint: "GRANT = A AND TURN · Dispositivo Vivo.",
  },
  "sf.prio2": {
    prompt:
      "Prio: o que baixa ainda espera, por que fixed ainda starve, e como aging ainda eleva no Dispositivo Vivo?",
    hint: "WIN = HI AND REQ · Dispositivo Vivo.",
  },
  "sf.beat2": {
    prompt:
      "Beat: o que payload ainda trava, por que backpressure ainda segura, e como multi-beat ainda conta no Dispositivo Vivo?",
    hint: "BEAT = VALID AND READY · Dispositivo Vivo.",
  },
  "sf.stallv": {
    prompt:
      "Valid stall: o que hold ainda congela, por que ready ainda limpa, e como skid ainda cobre no Dispositivo Vivo?",
    hint: "STALL = VALID AND RDY_N · Dispositivo Vivo.",
  },
  "sf.flit2": {
    prompt:
      "Flit: o que tail ainda termina, por que wormhole ainda trava, e como VC ainda isola no Dispositivo Vivo?",
    hint: "PKT = HEAD AND BODY · Dispositivo Vivo.",
  },
  "sf.qos2": {
    prompt:
      "QoS: o que weight ainda molda, por que baixa ainda cede, e como budget ainda mede no Dispositivo Vivo?",
    hint: "PASS = QOS AND READY · Dispositivo Vivo.",
  },
  "sf.wbfill": {
    prompt:
      "WBUF fill: o que drain ainda retira, por que full ainda trava, e como coalesce ainda mescla no Dispositivo Vivo?",
    hint: "ENQ = ST AND SLOT · Dispositivo Vivo.",
  },
  "sf.vicb": {
    prompt:
      "Victim: o que clean ainda descarta, por que buffer ainda segura, e como MSHR ainda espera no Dispositivo Vivo?",
    hint: "WB = EVICT AND DIRTY · Dispositivo Vivo.",
  },
  "sf.dirinv": {
    prompt:
      "Dir inv: o que Exclusive ainda sobe, por que ack ainda coleta, e como silent ainda cai no Dispositivo Vivo?",
    hint: "INV = GETM AND SHARER · Dispositivo Vivo.",
  },
  "sf.mesi2": {
    prompt:
      "MESI share: o que Modified ainda faz writeback, por que Invalid ainda refill, e como Owned ainda difere no Dispositivo Vivo?",
    hint: "SHARE = HIT AND SNOOP · Dispositivo Vivo.",
  },
  "sf.plru2": {
    prompt:
      "PLRU: o que arvore ainda atualiza, por que LRU ainda aproxima, e como dirty ainda faz writeback no Dispositivo Vivo?",
    hint: "VICTIM = MISS AND FULL · Dispositivo Vivo.",
  },
  "sf.mshr2": {
    prompt:
      "MSHR merge: o que primary ainda aloca, por que full ainda nack, e como fill ainda acorda no Dispositivo Vivo?",
    hint: "MERGE = MISS AND SAME · Dispositivo Vivo.",
  },
  "sf.pref2": {
    prompt:
      "Prefetch: o que confidence ainda faz gate, por que useless ainda polui, e como degree ainda multiplica no Dispositivo Vivo?",
    hint: "ISSUE = STRIDE AND TRAIN · Dispositivo Vivo.",
  },
  "sf.tlb2": {
    prompt:
      "TLB miss: o que PTE ainda carrega, por que fault ainda trapa, e como refill ainda instala no Dispositivo Vivo?",
    hint: "WALK = LOOKUP AND MISS · Dispositivo Vivo.",
  },
  "sf.odor": {
    prompt:
      "OD-OR: o que pull-up ainda restaura, por que wire-OR ainda precisa de OD, e como contencao ainda dói no Dispositivo Vivo?",
    hint: "BUS = A_OD OR B_OD · Dispositivo Vivo.",
  },
  "sf.wand": {
    prompt:
      "Wired-AND: o que open-collector ainda afunda, por que um low ainda vence, e como pull-up ainda fica idle no Dispositivo Vivo?",
    hint: "NET = A AND B · Dispositivo Vivo.",
  },
  "sf.pup": {
    prompt:
      "Pull-up: o que Z ainda precisa de bias, por que weak ainda perde, e como OD ainda depende dele no Dispositivo Vivo?",
    hint: "HI = FLOAT AND PU · Dispositivo Vivo.",
  },
  "sf.pdn": {
    prompt:
      "Pull-down: o que idle ainda precisa de ground, por que weak ainda cede, e como fail-safe ainda escolhe LO no Dispositivo Vivo?",
    hint: "LO = FLOAT AND PD · Dispositivo Vivo.",
  },
  "sf.hiz2": {
    prompt:
      "Hi-Z: o que enable ainda faz gate, por que multi-drop ainda precisa de Z, e como pull ainda define idle no Dispositivo Vivo?",
    hint: "Z = EN_N AND DRV · Dispositivo Vivo.",
  },
  "sf.str0": {
    prompt:
      "Strong-0: o que forca ainda ordena, por que weak ainda cede, e como X ainda aparece entre strongs no Dispositivo Vivo?",
    hint: "WIN = S0 AND W1 · Dispositivo Vivo.",
  },
  "sf.xdet": {
    prompt:
      "X detect: o que resolve ainda falha, por que Z ainda difere, e como sim ainda marca fight no Dispositivo Vivo?",
    hint: "X = A AND B · Dispositivo Vivo.",
  },
  "sf.keep2": {
    prompt:
      "Keeper: o que weak ainda segura, por que driver ainda sobrescreve, e como float ainda evita X no Dispositivo Vivo?",
    hint: "KEEP = BUS AND HOLD · Dispositivo Vivo.",
  },
  "sf.bne2": {
    prompt:
      "BNE: o que EQ ainda inverte, por que PC ainda faz mux, e como delay-slot ainda importa no Dispositivo Vivo?",
    hint: "TAKE = EQ_N AND EN · Dispositivo Vivo.",
  },
  "sf.blt2": {
    prompt:
      "BLT: o que SLT ainda alimenta, por que signed ainda difere, e como BGE ainda complementa no Dispositivo Vivo?",
    hint: "TAKE = LT AND EN · Dispositivo Vivo.",
  },
  "sf.aluctl": {
    prompt:
      "ALU ctl: o que opcode ainda qualifica, por que R-type ainda difere, e como sub ainda usa invert no Dispositivo Vivo?",
    hint: "OP = F3 AND DEC · Dispositivo Vivo.",
  },
  "sf.jtar": {
    prompt:
      "Jump target: o que PC ainda soma, por que JALR ainda usa rs1, e como misalign ainda trapa no Dispositivo Vivo?",
    hint: "TGT = J AND BASE · Dispositivo Vivo.",
  },
  "sf.ldsext": {
    prompt:
      "Load sext: o que LB/LH ainda diferem, por que LBU ainda zera, e como WB ainda faz mux no Dispositivo Vivo?",
    hint: "SEXT = LD AND SIGN · Dispositivo Vivo.",
  },
  "sf.stbe": {
    prompt:
      "Store BE: o que SB/SH ainda mascaram, por que align ainda importa, e como WBUF ainda mescla no Dispositivo Vivo?",
    hint: "BE = ST AND MASK · Dispositivo Vivo.",
  },
  "sf.pchk": {
    prompt:
      "Priv check: o que U-mode ainda falha, por que MPRV ainda eleva, e como PMP ainda empilha no Dispositivo Vivo?",
    hint: "OK = PRIV AND EN · Dispositivo Vivo.",
  },
  "sf.trapg": {
    prompt:
      "Trap gate: o que cause ainda trava, por que EPC ainda salva, e como vector ainda redireciona no Dispositivo Vivo?",
    hint: "TRAP = EXC AND IE · Dispositivo Vivo.",
  },
  "sf.lsq": {
    prompt:
      "LSQ: o que endereco ainda espera, por que STLF ainda busca, e como cheio ainda trava no Dispositivo Vivo?",
    hint: "ENQ = LD AND SLOT · Dispositivo Vivo.",
  },
  "sf.stq": {
    prompt:
      "STQ: o que commit ainda drena, por que forward ainda casa, e como cheio ainda bloqueia no Dispositivo Vivo?",
    hint: "ENQ = ST AND SLOT · Dispositivo Vivo.",
  },
  "sf.iqf": {
    prompt:
      "IQ full: o que select ainda drena, por que backpressure ainda sobe, e como rename ainda espera no Dispositivo Vivo?",
    hint: "STALL = DISP AND FULL · Dispositivo Vivo.",
  },
  "sf.robn": {
    prompt:
      "ROB full: o que retire ainda libera, por que in-order ainda liga, e como decode ainda pausa no Dispositivo Vivo?",
    hint: "STALL = DISP AND FULL · Dispositivo Vivo.",
  },
  "sf.byp2": {
    prompt:
      "Bypass: o que RF ainda atrasa, por que multi-level ainda espalha, e como stall ainda cobre misses no Dispositivo Vivo?",
    hint: "FWD = PROD AND NEED · Dispositivo Vivo.",
  },
  "sf.kill2": {
    prompt:
      "Kill: o que squash ainda caminha, por que freelist ainda restaura, e como fetch ainda redireciona no Dispositivo Vivo?",
    hint: "KILL = BAD AND YOUNG · Dispositivo Vivo.",
  },
  "sf.stal2": {
    prompt:
      "Stall: o que bubble ainda insere, por que bypass ainda evita, e como scoreboard ainda segura no Dispositivo Vivo?",
    hint: "STALL = HAZ AND PIPE · Dispositivo Vivo.",
  },
  "sf.flsh2": {
    prompt:
      "Flush: o que redirect ainda busca, por que ROB ainda recupera, e como RAS ainda repara no Dispositivo Vivo?",
    hint: "FLUSH = MISP AND PIPE · Dispositivo Vivo.",
  },
  "sf.ha": {
    prompt:
      "Half adder: o que carry ainda faz AND, por que full ainda soma Cin, e como ripple ainda encadeia no Dispositivo Vivo?",
    hint: "S = A XOR B · Dispositivo Vivo.",
  },
  "sf.fa2": {
    prompt:
      "Full adder: o que majority ainda forma Cout, por que soma ainda faz XOR tres vezes, e como CLA ainda atalha no Dispositivo Vivo?",
    hint: "Cout = A AND Cin · Dispositivo Vivo.",
  },
  "sf.rca": {
    prompt:
      "Ripple: o que atraso ainda cresce, por que CLA ainda achata, e como critico ainda caminha no Dispositivo Vivo?",
    hint: "Co = Ci AND Gi · Dispositivo Vivo.",
  },
  "sf.cla2": {
    prompt:
      "CLA: o que grupo ainda faz prefixo, por que KS ainda paraleliza, e como fanout ainda custa no Dispositivo Vivo?",
    hint: "C = G OR P · Dispositivo Vivo (Cin dobrado no caminho de P).",
  },
  "sf.mux4": {
    prompt:
      "Mux4: o que decode ainda dirige, por que one-hot ainda e mais seguro, e como arvore ainda equilibra no Dispositivo Vivo?",
    hint: "Y = D AND SEL · Dispositivo Vivo.",
  },
  "sf.dec3": {
    prompt:
      "Decoder: o que one-hot ainda garante, por que enable ainda filtra, e como ROM ainda usa no Dispositivo Vivo?",
    hint: "Y = EN AND A · Dispositivo Vivo.",
  },
  "sf.enc4": {
    prompt:
      "Encoder: o que prioridade ainda classifica, por que valid ainda afirma, e como interrupt ainda usa no Dispositivo Vivo?",
    hint: "A = I AND HI · Dispositivo Vivo.",
  },
  "sf.absv": {
    prompt:
      "Abs: o que complemento de dois ainda complementa, por que overflow ainda trapa, e como ALU ainda dirige no Dispositivo Vivo?",
    hint: "ABS = NEG AND X · Dispositivo Vivo.",
  },
  "sf.sth": {
    prompt:
      "South turn: o que north ainda dualiza, por que XY ainda ordena, e como wrap ainda inverte no Dispositivo Vivo?",
    hint: "S = DYNEG AND ROUTE · Dispositivo Vivo.",
  },
  "sf.est": {
    prompt:
      "East turn: o que west ainda dualiza, por que dimensao ainda vem primeiro, e como torus ainda faz wrap no Dispositivo Vivo?",
    hint: "E = DXPOS AND ROUTE · Dispositivo Vivo.",
  },
  "sf.vcz": {
    prompt:
      "VC0: o que escape ainda prefere, por que dateline ainda forca VC1, e como credito ainda limita no Dispositivo Vivo?",
    hint: "VC0 = REQ AND CLASS0 · Dispositivo Vivo.",
  },
  "sf.vco": {
    prompt:
      "VC1: o que dateline ainda sobe, por que escape ainda compartilha, e como deadlock ainda quebra no Dispositivo Vivo?",
    hint: "VC1 = REQ AND CLASS1 · Dispositivo Vivo.",
  },
  "sf.cthru": {
    prompt:
      "Cut-through: o que store-and-forward ainda espera, por que latencia ainda cai, e como bloqueio ainda arrisca no Dispositivo Vivo?",
    hint: "FWD = HEAD AND FREE · Dispositivo Vivo.",
  },
  "sf.ageq": {
    prompt:
      "Age queue: o que fairness ainda sobe, por que starve ainda termina, e como prio ainda sobrescreve no Dispositivo Vivo?",
    hint: "FRONT = PKT AND OLD · Dispositivo Vivo.",
  },
  "sf.priq": {
    prompt:
      "Prio queue: o que idade ainda apoia, por que starvation ainda precisa de age, e como QoS ainda classifica no Dispositivo Vivo?",
    hint: "WIN = HI AND READY · Dispositivo Vivo.",
  },
  "sf.wh": {
    prompt:
      "Wormhole: o que virtual cut-through ainda bufferiza, por que HOL ainda morde, e como tail ainda libera no Dispositivo Vivo?",
    hint: "PIPE = FLIT AND HOLD · Dispositivo Vivo.",
  },
  "sf.tsu": {
    prompt:
      "Setup: o que caminho ainda rouba, por que skew ainda prejudica, e como useful skew ainda ajuda no Dispositivo Vivo?",
    hint: "OK = D AND EARLY · Dispositivo Vivo.",
  },
  "sf.thld": {
    prompt:
      "Hold: o que caminho rapido ainda corre, por que min delay ainda preenche, e como scan ainda aperta no Dispositivo Vivo?",
    hint: "OK = D AND LATE · Dispositivo Vivo.",
  },
  "sf.tcq": {
    prompt:
      "Clk-to-Q: o que setup ainda orca, por que contaminacao ainda e cedo, e como caminho ainda comeca no Dispositivo Vivo?",
    hint: "CQ = CLK AND Q · Dispositivo Vivo.",
  },
  "sf.jitt": {
    prompt:
      "Jitter: o que incerteza ainda orca, por que PLL ainda filtra, e como setup ainda encolhe no Dispositivo Vivo?",
    hint: "JIT = EDGE AND NOISE · Dispositivo Vivo.",
  },
  "sf.cdc": {
    prompt:
      "CDC: o que metastabilidade ainda arrisca, por que two-ff ainda encadeia, e como gray ainda ajuda no Dispositivo Vivo?",
    hint: "SYNC = SRC AND DST · Dispositivo Vivo.",
  },
  "sf.pw": {
    prompt:
      "Pulse width: o que glitch ainda falha, por que MPW ainda especifica, e como filtro ainda alarga no Dispositivo Vivo?",
    hint: "OK = PULSE AND WIDE · Dispositivo Vivo.",
  },
  "sf.asyn": {
    prompt:
      "Async filter: o que bounce ainda vibra, por que sincronizador ainda segue, e como glitch ainda morre no Dispositivo Vivo?",
    hint: "CLEAN = ASYNC AND FILT · Dispositivo Vivo.",
  },
  "sf.retim": {
    prompt:
      "Retiming: o que periodo ainda cai, por que latencia ainda segura, e como pipeline ainda aprofunda no Dispositivo Vivo?",
    hint: "BAL = LOGIC AND MOVE · Dispositivo Vivo.",
  },
  "sf.cons": {
    prompt:
      "Consensus: o que tautologia ainda cai, por que resolucao ainda dualiza, e como SOP ainda cresce no Dispositivo Vivo?",
    hint: "C = A AND B · Dispositivo Vivo.",
  },
  "sf.prim": {
    prompt:
      "Prime: o que essencial ainda forca, por que tabela ainda marca, e como Quine ainda expande no Dispositivo Vivo?",
    hint: "PRIME = IMP AND MAX · Dispositivo Vivo.",
  },
  "sf.ess": {
    prompt:
      "Essential: o que Petrick ainda termina, por que dominate ainda apaga, e como custo ainda classifica no Dispositivo Vivo?",
    hint: "ESS = PRIME AND ONLY · Dispositivo Vivo.",
  },
  "sf.petr": {
    prompt:
      "Petrick: o que expand ainda multiplica, por que absorb ainda simplifica, e como mais barato ainda vence no Dispositivo Vivo?",
    hint: "PROD = COL AND ROW · Dispositivo Vivo.",
  },
  "sf.cov2": {
    prompt:
      "Cover min: o que DC ainda e livre, por que irredundante ainda cai, e como custo ainda conta no Dispositivo Vivo?",
    hint: "COVER = ON AND MIN · Dispositivo Vivo.",
  },
  "sf.impl": {
    prompt:
      "Implicant: o que primo ainda maximiza, por que OFF ainda proibe, e como expand ainda cresce no Dispositivo Vivo?",
    hint: "IMP = CUBE AND F · Dispositivo Vivo.",
  },
  "sf.qexp": {
    prompt:
      "Quine expand: o que distancia-1 ainda une, por que traco ainda marca, e como tabela ainda lista no Dispositivo Vivo?",
    hint: "COMB = M1 AND M2 · Dispositivo Vivo.",
  },
  "sf.ucov": {
    prompt:
      "Unate cover: o que binate ainda ramifica, por que espresso ainda usa, e como heuristica ainda acelera no Dispositivo Vivo?",
    hint: "OK = UNATE AND COVER · Dispositivo Vivo.",
  },
  "sf.llsc": {
    prompt:
      "LL/SC: o que monitor ainda arma, por que intervencao ainda falha, e como AMO ainda difere no Dispositivo Vivo?",
    hint: "PAIR = LR AND SC · Dispositivo Vivo.",
  },
  "sf.scfl": {
    prompt:
      "SC fail: o que snoop ainda limpa, por que sucesso ainda grava, e como retry ainda loopa no Dispositivo Vivo?",
    hint: "FAIL = SC AND LOST · Dispositivo Vivo.",
  },
  "sf.amoa": {
    prompt:
      "AMO add: o que RMW ainda trava, por que retorno ainda e o old, e como fence ainda ordena no Dispositivo Vivo?",
    hint: "SUM = AMO AND ADD · Dispositivo Vivo.",
  },
  "sf.amos": {
    prompt:
      "AMO swap: o que troca ainda e atomica, por que lock ainda libera, e como LL/SC ainda emula no Dispositivo Vivo?",
    hint: "OLD = AMO AND SWAP · Dispositivo Vivo.",
  },
  "sf.excl": {
    prompt:
      "Exclusive mon: o que tamanho ainda granula, por que clear ainda no store, e como SC ainda checa no Dispositivo Vivo?",
    hint: "MON = LR AND ADDR · Dispositivo Vivo.",
  },
  "sf.rawr": {
    prompt:
      "RAW: o que forward ainda ajuda, por que fence ainda ordena, e como scoreboard ainda trava no Dispositivo Vivo?",
    hint: "HAZ = WRITE AND READ · Dispositivo Vivo.",
  },
  "sf.warw": {
    prompt:
      "WAR: o que antidependencia ainda nomeia, por que rename ainda mata, e como store ainda espera no Dispositivo Vivo?",
    hint: "HAZ = READ AND WRITE · Dispositivo Vivo.",
  },
  "sf.waww": {
    prompt:
      "WAW: o que dependencia de saida ainda nomeia, por que ultimo ainda vence, e como merge ainda colapsa no Dispositivo Vivo?",
    hint: "HAZ = W1 AND W2 · Dispositivo Vivo.",
  },
  "sf.wfi": {
    prompt:
      "WFI: o que energia ainda cai, por que evento ainda retoma, e como MIE global ainda filtra no Dispositivo Vivo?",
    hint: "WAKE = IDLE AND IRQ · Dispositivo Vivo.",
  },
  "sf.vmf": {
    prompt:
      "VM fence: o que TLB ainda faz flush, por que SATP ainda ordena, e como SFENCE ainda escopa no Dispositivo Vivo?",
    hint: "SYNC = FENCE AND VM · Dispositivo Vivo.",
  },
  "sf.pmpx": {
    prompt:
      "PMP exec: o que fault ainda trapa, por que bit X ainda filtra, e como M-mode ainda contorna no Dispositivo Vivo?",
    hint: "OK = FETCH AND XOK · Dispositivo Vivo.",
  },
  "sf.pmpc": {
    prompt:
      "PMP cfg: o que unlock ainda precisa de reset, por que TOR ainda emparelha, e como prioridade ainda classifica no Dispositivo Vivo?",
    hint: "HOLD = CFG AND LOCK · Dispositivo Vivo.",
  },
  "sf.henvc": {
    prompt:
      "HENVCFG: o que HS ainda configura, por que guest ainda herda, e como menvcfg ainda paraleliza no Dispositivo Vivo?",
    hint: "APPLY = HENV AND V · Dispositivo Vivo.",
  },
  "sf.mtimeh": {
    prompt:
      "mtimeh: o que RV32 ainda divide, por que atomico ainda emparelha, e como compare ainda abrange no Dispositivo Vivo?",
    hint: "HIGH = LOW AND CARRY · Dispositivo Vivo.",
  },
  "sf.mstat": {
    prompt:
      "MSTATUS MIE: o que MPIE ainda salva, por que xIE ainda mascara, e como WFI ainda espera no Dispositivo Vivo?",
    hint: "TAKE = MIE AND PEND · Dispositivo Vivo.",
  },
  "sf.mepcr": {
    prompt:
      "MEPC: o que mret ainda restaura, por que epc ainda alinha, e como cause ainda emparelha no Dispositivo Vivo?",
    hint: "SAVE = TRAP AND PC · Dispositivo Vivo.",
  },
  "sf.minr": {
    prompt:
      "Min route: o que adaptativo ainda desvia, por que diametro ainda limita, e como Valiant ainda alonga no Dispositivo Vivo?",
    hint: "PICK = DST AND SHORT · Dispositivo Vivo.",
  },
  "sf.holb": {
    prompt:
      "HOL block: o que VOQ ainda divide, por que age ainda promove, e como escape ainda libera no Dispositivo Vivo?",
    hint: "STALL = HEAD AND BLOCK · Dispositivo Vivo.",
  },
  "sf.west": {
    prompt:
      "West turn: o que east ainda dualiza, por que XY ainda ordena, e como wrap ainda inverte no Dispositivo Vivo?",
    hint: "W = DXNEG AND ROUTE · Dispositivo Vivo.",
  },
  "sf.nrth": {
    prompt:
      "North turn: o que south ainda dualiza, por que YX ainda ordena, e como torus ainda faz wrap no Dispositivo Vivo?",
    hint: "N = DYPOS AND ROUTE · Dispositivo Vivo.",
  },
  "sf.adpt": {
    prompt:
      "Adaptive route: o que minimo ainda e preferido, por que livelock ainda arrisca, e como escape ainda limita no Dispositivo Vivo?",
    hint: "DET = CONG AND ALT · Dispositivo Vivo.",
  },
  "sf.vali": {
    prompt:
      "Valiant: o que carga ainda equilibra, por que hops ainda crescem, e como duas fases ainda dividem no Dispositivo Vivo?",
    hint: "VIA = RAND AND DST · Dispositivo Vivo.",
  },
  "sf.hopc": {
    prompt:
      "Hop count: o que TTL ainda espelha, por que misroute ainda gasta, e como diametro ainda cap no Dispositivo Vivo?",
    hint: "DROP = HOP AND MAX · Dispositivo Vivo.",
  },
  "sf.turnc": {
    prompt:
      "Turn model: o que proibido ainda deadlocks, por que odd-even ainda restringe, e como XY ainda proibe no Dispositivo Vivo?",
    hint: "OK = FROM AND TO · Dispositivo Vivo.",
  },
  "sf.lsu2": {
    prompt:
      "LSU port: o que AGEN ainda alimenta, por que store ainda enfileira, e como load ainda faz forward no Dispositivo Vivo?",
    hint: "ISS = MEM AND FREE · Dispositivo Vivo.",
  },
  "sf.brp": {
    prompt:
      "BR port: o que predicao ainda e cedo, por que resolve ainda e tarde, e como squash ainda mata no Dispositivo Vivo?",
    hint: "ISS = BR AND FREE · Dispositivo Vivo.",
  },
  "sf.dcp": {
    prompt:
      "D$ port: o que miss ainda preenche, por que bank ainda conflita, e como MSHR ainda rastreia no Dispositivo Vivo?",
    hint: "HIT = REQ AND TAG · Dispositivo Vivo.",
  },
  "sf.icp": {
    prompt:
      "I$ port: o que miss ainda trava fetch, por que pred ainda continua, e como linha ainda empacota no Dispositivo Vivo?",
    hint: "LINE = FETCH AND HIT · Dispositivo Vivo.",
  },
  "sf.fpup": {
    prompt:
      "FPU port: o que latencia ainda pipelina, por que rename ainda alarga, e como excecao ainda trapa no Dispositivo Vivo?",
    hint: "ISS = FP AND FREE · Dispositivo Vivo.",
  },
  "sf.ldf": {
    prompt:
      "Load forward: o que idade ainda ordena, por que parcial ainda trava, e como STLF ainda acerta no Dispositivo Vivo?",
    hint: "FWD = LOAD AND MATCH · Dispositivo Vivo.",
  },
  "sf.pfq": {
    prompt:
      "Prefetch queue: o que cheio ainda descarta, por que confianca ainda filtra, e como util ainda treina no Dispositivo Vivo?",
    hint: "ENQ = MISS AND SLOT · Dispositivo Vivo.",
  },
  "sf.stl2": {
    prompt:
      "STLF hit: o que tamanho ainda alinha, por que desconhecido ainda replaya, e como load ainda acorda no Dispositivo Vivo?",
    hint: "HIT = STORE AND SAME · Dispositivo Vivo.",
  },
  "sf.xyr": {
    prompt:
      "XY route: o que deadlock ainda evita, por que adaptativo ainda espera, e como torus ainda faz wrap no Dispositivo Vivo?",
    hint: "Y = DX AND DONE · Dispositivo Vivo.",
  },
  "sf.yxr": {
    prompt:
      "YX route: o que XY ainda dualiza, por que modelo de virada ainda importa, e como deadlock ainda difere no Dispositivo Vivo?",
    hint: "X = DY AND DONE · Dispositivo Vivo.",
  },
  "sf.escp": {
    prompt:
      "Escape VC: o que deadlock ainda quebra, por que progressive ainda precisa, e como prioridade ainda classifica no Dispositivo Vivo?",
    hint: "USE = BLOCK AND ESC · Dispositivo Vivo.",
  },
  "sf.date": {
    prompt:
      "Dateline: o que wrap ainda cruza, por que dois VCs ainda liberam, e como deadlock ainda morre no Dispositivo Vivo?",
    hint: "VC1 = CROSS AND RING · Dispositivo Vivo.",
  },
  "sf.ucast": {
    prompt:
      "Unicast: o que multicast ainda espalha, por que miss ainda encaminha, e como eject ainda localiza no Dispositivo Vivo?",
    hint: "ONE = DST AND MATCH · Dispositivo Vivo.",
  },
  "sf.barack": {
    prompt:
      "Barrier ack: o que cedo ainda espera, por que release ainda inunda, e como arvore ainda reduz no Dispositivo Vivo?",
    hint: "ACK = ARRIVE AND ALL · Dispositivo Vivo.",
  },
  "sf.wrap": {
    prompt:
      "Wrap-around: o que mesh ainda para, por que dateline ainda e preciso, e como hop ainda conta no Dispositivo Vivo?",
    hint: "WRAP = EDGE AND TORUS · Dispositivo Vivo.",
  },
  "sf.pktg": {
    prompt:
      "Packet age: o que fairness ainda sobe, por que HOL ainda alivia, e como age ainda satura no Dispositivo Vivo?",
    hint: "PRIO = AGE AND STARVE · Dispositivo Vivo.",
  },
  "sf.glitchf": {
    prompt:
      "Glitch filter: o que estreito ainda morre, por que RC ainda molda, e como hazard ainda esconde no Dispositivo Vivo?",
    hint: "PASS = PULSE AND WIDE · Dispositivo Vivo.",
  },
  "sf.metas": {
    prompt:
      "Metastabilidade: o que sincronizador ainda encadeia, por que MTBF ainda cresce, e como resolve ainda corre no Dispositivo Vivo?",
    hint: "META = ASYNC AND EDGE · Dispositivo Vivo.",
  },
  "sf.drives": {
    prompt:
      "Drive strength: o que contencao ainda vira X, por que pull ainda perde, e como tamanho ainda escala no Dispositivo Vivo?",
    hint: "WIN = STRONG AND WEAK · Dispositivo Vivo.",
  },
  "sf.floatz": {
    prompt:
      "Float Z: o que pull ainda define, por que barramento ainda precisa de keeper, e como Z ainda propaga no Dispositivo Vivo?",
    hint: "Z = EN AND OFF · Dispositivo Vivo.",
  },
  "sf.pullw": {
    prompt:
      "Pull weak: o que forte ainda sobrescreve, por que open-drain ainda precisa, e como idle ainda fica no Dispositivo Vivo?",
    hint: "LEVEL = ZBUS AND PULL · Dispositivo Vivo.",
  },
  "sf.zprop": {
    prompt:
      "Z propagate: o que forte ainda bloqueia, por que X ainda difere, e como bus-hold ainda luta no Dispositivo Vivo?",
    hint: "OUTZ = INZ AND PASS · Dispositivo Vivo.",
  },
  "sf.contn": {
    prompt:
      "Contention: o que strength ainda resolve, por que barramento ainda fuma, e como one-hot ainda previne no Dispositivo Vivo?",
    hint: "X = D0 AND D1 · Dispositivo Vivo.",
  },
  "sf.stren": {
    prompt:
      "Strength resolve: o que igual ainda vira X, por que supply ainda e o mais forte, e como Verilog ainda ranqueia no Dispositivo Vivo?",
    hint: "RES = SUP AND INF · Dispositivo Vivo.",
  },
  "sf.asidf": {
    prompt:
      "ASID flush: o que global ainda sobrevive, por que SFENCE ainda escopa, e como contexto ainda troca no Dispositivo Vivo?",
    hint: "FLUSH = ASID AND MATCH · Dispositivo Vivo.",
  },
  "sf.tlbsf": {
    prompt:
      "TLB SFENCE: o que ASID ainda filtra, por que remoto ainda precisa de IPI, e como page table ainda atualiza no Dispositivo Vivo?",
    hint: "INV = SFENCE AND LOCAL · Dispositivo Vivo.",
  },
  "sf.ecalu": {
    prompt:
      "ECALL U: o que sepc ainda captura, por que scause ainda codifica, e como sret ainda retorna no Dispositivo Vivo?",
    hint: "TRAP = ECALL AND UMODE · Dispositivo Vivo.",
  },
  "sf.mretr": {
    prompt:
      "MRET: o que mstatus ainda troca, por que mepc ainda salta, e como interrupt ainda rearma no Dispositivo Vivo?",
    hint: "REST = MRET AND MMODE · Dispositivo Vivo.",
  },
  "sf.sretr": {
    prompt:
      "SRET: o que sstatus ainda troca, por que sepc ainda salta, e como SPIE ainda rearma no Dispositivo Vivo?",
    hint: "REST = SRET AND SMODE · Dispositivo Vivo.",
  },
  "sf.pmpr": {
    prompt:
      "PMP read: o que fault ainda trapa, por que TOR ainda delimita, e como lock ainda congela no Dispositivo Vivo?",
    hint: "OK = LOAD AND ALLOW · Dispositivo Vivo.",
  },
  "sf.pmpw": {
    prompt:
      "PMP write: o que fault ainda trapa, por que XWR ainda codifica, e como M-mode ainda contorna no Dispositivo Vivo?",
    hint: "OK = STORE AND ALLOW · Dispositivo Vivo.",
  },
  "sf.satpm": {
    prompt:
      "SATP mode: o que bare ainda desliga, por que ASID ainda marca, e como root ainda caminha no Dispositivo Vivo?",
    hint: "VM = MODE AND VALID · Dispositivo Vivo.",
  },
  "sf.snpd": {
    prompt:
      "Snoop data: o que shared ainda silencia, por que dirty ainda escreve, e como directory ainda rastreia no Dispositivo Vivo?",
    hint: "DATA = HIT AND OWNER · Dispositivo Vivo.",
  },
  "sf.invk": {
    prompt:
      "Inv ack: o que directory ainda espera, por que silencioso ainda cai, e como shared ainda limpa no Dispositivo Vivo?",
    hint: "ACK = INV AND LOCAL · Dispositivo Vivo.",
  },
  "sf.wbd": {
    prompt:
      "WB data: o que clean ainda pula, por que victim ainda bufferiza, e como barramento ainda serializa no Dispositivo Vivo?",
    hint: "WB = DIRTY AND EVICT · Dispositivo Vivo.",
  },
  "sf.filq": {
    prompt:
      "Fill queue: o que cheio ainda trava, por que beat ainda preenche, e como MSHR ainda emparelha no Dispositivo Vivo?",
    hint: "ENQ = MISS AND SLOT · Dispositivo Vivo.",
  },
  "sf.l2h": {
    prompt:
      "L2 hit: o que L1 ainda reenche, por que inclusive ainda segura, e como way ainda escolhe no Dispositivo Vivo?",
    hint: "HIT = TAG AND VALID · Dispositivo Vivo.",
  },
  "sf.l2m": {
    prompt:
      "L2 miss: o que MSHR ainda aloca, por que memoria ainda busca, e como prefetch ainda corre no Dispositivo Vivo?",
    hint: "MISS = REQ AND NOHIT · Dispositivo Vivo.",
  },
  "sf.msha": {
    prompt:
      "MSHR alloc: o que coalesce ainda une, por que cheio ainda trava, e como fill ainda completa no Dispositivo Vivo?",
    hint: "ALLOC = MISS AND FREE · Dispositivo Vivo.",
  },
  "sf.mfull": {
    prompt:
      "MSHR full: o que livre ainda desbloqueia, por que estrutural ainda hazardeia, e como scoreboard ainda segura no Dispositivo Vivo?",
    hint: "STALL = MISS AND FULL · Dispositivo Vivo.",
  },
  "sf.vca": {
    prompt:
      "VC alloc: o que credito ainda limita, por que escape ainda espera, e como body ainda segura no Dispositivo Vivo?",
    hint: "VC = REQ AND FREE · Dispositivo Vivo.",
  },
  "sf.swa": {
    prompt:
      "SW alloc: o que SA ainda segura, por que conflito ainda perde, e como xbar ainda espera no Dispositivo Vivo?",
    hint: "GRANT = WIN AND OUTFREE · Dispositivo Vivo.",
  },
  "sf.xbac": {
    prompt:
      "Xbar connect: o que grant ainda precede, por que body ainda monta, e como tail ainda libera no Dispositivo Vivo?",
    hint: "XFER = IN AND MATCH · Dispositivo Vivo.",
  },
  "sf.headh": {
    prompt:
      "Head flit: o que VC ainda aloca, por que SA ainda segue, e como body ainda segura no Dispositivo Vivo?",
    hint: "ROUTE = HEAD AND VALID · Dispositivo Vivo.",
  },
  "sf.bodyh": {
    prompt:
      "Body flit: o que head ainda trava, por que credito ainda gasta, e como tail ainda fecha no Dispositivo Vivo?",
    hint: "PASS = BODY AND HOLD · Dispositivo Vivo.",
  },
  "sf.tailh": {
    prompt:
      "Tail flit: o que VC ainda retorna, por que SA ainda cai, e como credito ainda sobe no Dispositivo Vivo?",
    hint: "FREE = TAIL AND DONE · Dispositivo Vivo.",
  },
  "sf.credr": {
    prompt:
      "Credit return: o que inject ainda espera, por que VC ainda starve, e como on/off ainda difere no Dispositivo Vivo?",
    hint: "CRED = SLOT AND EMPTY · Dispositivo Vivo.",
  },
  "sf.vcstl": {
    prompt:
      "VC steal: o que fairness ainda limita, por que escape ainda e preferido, e como HOL ainda alivia no Dispositivo Vivo?",
    hint: "STEAL = STARVE AND IDLE · Dispositivo Vivo.",
  },
  "sf.sqsh": {
    prompt:
      "Squash: o que ROB ainda caminha, por que freelist ainda restaura, e como fetch ainda redireciona no Dispositivo Vivo?",
    hint: "KILL = MISP AND YOUNG · Dispositivo Vivo.",
  },
  "sf.renm": {
    prompt:
      "Rename: o que RAT ainda atualiza, por que WAW ainda some, e como reclaim ainda espera no Dispositivo Vivo?",
    hint: "PHYS = ARCH AND FREE · Dispositivo Vivo.",
  },
  "sf.robc": {
    prompt:
      "ROB commit: o que excecao ainda bloqueia, por que store ainda drena, e como freelist ainda recicla no Dispositivo Vivo?",
    hint: "RET = HEAD AND SAFE · Dispositivo Vivo.",
  },
  "sf.iqs": {
    prompt:
      "IQ select: o que idade ainda classifica, por que porta ainda liga, e como wake ainda alimenta no Dispositivo Vivo?",
    hint: "PICK = RDY AND OLDEST · Dispositivo Vivo.",
  },
  "sf.alu2": {
    prompt:
      "ALU port2: o que simetrico ainda ajuda, por que issue ainda limita largura, e como bypass ainda espalha no Dispositivo Vivo?",
    hint: "P2 = UOP AND P1BUSY · Dispositivo Vivo.",
  },
  "sf.mulp": {
    prompt:
      "MUL port: o que latencia ainda pipelina, por que early-out ainda ajuda, e como IQ ainda segura no Dispositivo Vivo?",
    hint: "ISS = MUL AND FREE · Dispositivo Vivo.",
  },
  "sf.divp": {
    prompt:
      "DIV port: o que longo ainda trava, por que early-out ainda e raro, e como replay ainda mata no Dispositivo Vivo?",
    hint: "GO = DIV AND IDLE · Dispositivo Vivo.",
  },
  "sf.agen": {
    prompt:
      "AGEN: o que scale ainda desloca, por que segmento ainda soma, e como TLB ainda segue no Dispositivo Vivo?",
    hint: "EA = BASE AND OFF · Dispositivo Vivo.",
  },
  "sf.wall": {
    prompt:
      "Wallace: o que altura ainda cai, por que CPA final ainda espera, e como Dadda ainda afina no Dispositivo Vivo?",
    hint: "RED = PP AND CSA · Dispositivo Vivo.",
  },
  "sf.dadd": {
    prompt:
      "Dadda: o que menos CSAs ainda, por que CPA final ainda fica, e como Wallace ainda difere no Dispositivo Vivo?",
    hint: "THIN = DOT AND MAX · Dispositivo Vivo.",
  },
  "sf.hc": {
    prompt:
      "Han-Carlson: o que esparso ainda economiza, por que denso ainda acelera, e como KS/BK ainda limitam no Dispositivo Vivo?",
    hint: "C = G OR P · Dispositivo Vivo (Cin dobrado no caminho de P).",
  },
  "sf.csa42": {
    prompt:
      "CSA 4:2: o que Wallace ainda empilha, por que fios ainda densificam, e como CPA final ainda espera no Dispositivo Vivo?",
    hint: "S = A XOR B XOR Cin; Cout = majority-style · Dispositivo Vivo.",
  },
  "sf.booth4": {
    prompt:
      "Booth-r4: o que recode ainda divide, por que sinal ainda estende, e como PP ainda diminui no Dispositivo Vivo?",
    hint: "SEL = Y XOR Y2 · Dispositivo Vivo.",
  },
  "sf.arrm": {
    prompt:
      "Array mul: o que diagonal ainda desloca, por que CSA ainda reduz, e como signed ainda estende no Dispositivo Vivo?",
    hint: "PP = AI AND BJ · Dispositivo Vivo.",
  },
  "sf.rest": {
    prompt:
      "Restoring div: o que restore ainda soma de volta, por que nonrestoring ainda vira, e como SRT ainda chuta no Dispositivo Vivo?",
    hint: "Q = R AND D · Dispositivo Vivo.",
  },
  "sf.tzc": {
    prompt:
      "Trailing zero: o que CTZ ainda varre, por que find-first ainda emparelha, e como CLZ ainda dualiza no Dispositivo Vivo?",
    hint: "Z = LSB0 AND REST · Dispositivo Vivo.",
  },
  "sf.cyc": {
    prompt:
      "CYCLE: o que inhibit ainda congela, por que U-mode ainda faz gate, e como wall-clock ainda difere no Dispositivo Vivo?",
    hint: "INC = EN AND CLK · Dispositivo Vivo.",
  },
  "sf.instr": {
    prompt:
      "INSTRET: o que trap ainda pula, por que compressed ainda conta um, e como IPC ainda razao no Dispositivo Vivo?",
    hint: "INC = RET AND EN · Dispositivo Vivo.",
  },
  "sf.timr": {
    prompt:
      "TIME: o que plataforma ainda mapeia, por que shadow ainda atrasa, e como STIMECMP ainda compara no Dispositivo Vivo?",
    hint: "VAL = MTIME AND RD · Dispositivo Vivo.",
  },
  "sf.hpme": {
    prompt:
      "HPM: o que evento ainda seleciona, por que privilegio ainda mascara, e como overflow ainda arma no Dispositivo Vivo?",
    hint: "CNT = EVT AND EN · Dispositivo Vivo.",
  },
  "sf.mhpme": {
    prompt:
      "MHPMEVENT: o que WARL ainda limita, por que mode ainda filtra, e como HPMCOUNTERn ainda liga no Dispositivo Vivo?",
    hint: "CFG = SEL AND EVT · Dispositivo Vivo.",
  },
  "sf.sscof": {
    prompt:
      "SSCOFPMF: o que scountovf ainda sticky, por que LCOFI ainda codifica, e como inhibit ainda raceia no Dispositivo Vivo?",
    hint: "IRQ = OF AND IE · Dispositivo Vivo.",
  },
  "sf.stcmp": {
    prompt:
      "STIMECMP: o que mtimecmp ainda dualiza, por que clear ainda escreve, e como Sstc ainda habilita no Dispositivo Vivo?",
    hint: "FIRE = TIME AND CMP · Dispositivo Vivo.",
  },
  "sf.mtime": {
    prompt:
      "mtime: o que memory-map ainda posiciona, por que mtimecmp ainda compara, e como TIME ainda espelha no Dispositivo Vivo?",
    hint: "ADV = TICK AND RUN · Dispositivo Vivo.",
  },
  "sf.mesio": {
    prompt:
      "MESI Owned: o que invalidate ainda espalha, por que silent ainda descarta, e como exclusive ainda difere no Dispositivo Vivo?",
    hint: "OWN = SHARED AND STORE · Dispositivo Vivo.",
  },
  "sf.moesif": {
    prompt:
      "MOESI Forward: o que dirty ainda compartilha, por que memoria ainda pula, e como owner ainda migra no Dispositivo Vivo?",
    hint: "RESP = FWD AND REQ · Dispositivo Vivo.",
  },
  "sf.setd": {
    prompt:
      "Set duel: o que follower ainda copia, por que amostra ainda custa, e como SRRIP ainda contesta no Dispositivo Vivo?",
    hint: "WIN = A OR B · Dispositivo Vivo.",
  },
  "sf.hitum": {
    prompt:
      "Hit-under-miss: o que MSHR ainda rastreia, por que lockup ainda congela, e como scoreboard ainda permite no Dispositivo Vivo?",
    hint: "PROG = HIT AND MISS · Dispositivo Vivo.",
  },
  "sf.filld": {
    prompt:
      "Fill done: o que critical-word ainda primeiro, por que MSHR ainda retira, e como ready ainda acorda no Dispositivo Vivo?",
    hint: "DONE = DATA AND LAST · Dispositivo Vivo.",
  },
  "sf.dinv": {
    prompt:
      "Dir invalidate: o que sharers ainda espalham, por que silent ainda descarta, e como exclusive ainda concede no Dispositivo Vivo?",
    hint: "ACK = DIR AND INV · Dispositivo Vivo.",
  },
  "sf.prefn": {
    prompt:
      "Prefetch next: o que thrash ainda desperdiça, por que degree ainda cap, e como stream ainda treina no Dispositivo Vivo?",
    hint: "ISS = NEXT AND CONF · Dispositivo Vivo.",
  },
  "sf.vicw": {
    prompt:
      "Victim writeback: o que clean ainda descarta, por que buffer ainda mergeia, e como exclusive ainda e dono no Dispositivo Vivo?",
    hint: "WB = DIRTY AND EVICT · Dispositivo Vivo.",
  },
  "sf.flitq": {
    prompt:
      "Flit queue: o que profundidade ainda esconde, por que full ainda faz backpressure, e como VC ainda isola no Dispositivo Vivo?",
    hint: "ENQ = FLIT AND SPACE · Dispositivo Vivo.",
  },
  "sf.sah": {
    prompt:
      "SA hold: o que tail ainda libera, por que wormhole ainda precisa, e como SA ainda pipelineia no Dispositivo Vivo?",
    hint: "HOLD = GNT AND BODY · Dispositivo Vivo.",
  },
  "sf.vah": {
    prompt:
      "VA hold: o que tail ainda libera, por que escape ainda reserva, e como credito ainda rastreia no Dispositivo Vivo?",
    hint: "HOLD = ALLOC AND KEEP · Dispositivo Vivo.",
  },
  "sf.xbarg": {
    prompt:
      "Crossbar: o que speedup ainda precisa, por que conflito ainda bloqueia, e como SA ainda direciona no Dispositivo Vivo?",
    hint: "XBAR = IN AND OUT · Dispositivo Vivo.",
  },
  "sf.routet": {
    prompt:
      "Route table: o que miss ainda inundam, por que adaptive ainda sobrescreve, e como ECMP ainda hasheia no Dispositivo Vivo?",
    hint: "PORT = DST AND HIT · Dispositivo Vivo.",
  },
  "sf.inj": {
    prompt:
      "Inject: o que credito ainda admite, por que congestao ainda trava, e como QoS ainda ranqueia no Dispositivo Vivo?",
    hint: "INJ = PKT AND READY · Dispositivo Vivo.",
  },
  "sf.ej": {
    prompt:
      "Eject: o que head ainda prepara, por que multicast ainda espalha, e como reorder ainda espera no Dispositivo Vivo?",
    hint: "EJECT = LOCAL AND TAIL · Dispositivo Vivo.",
  },
  "sf.ordr": {
    prompt:
      "Reorder: o que OOO ainda chega, por que head-of-line ainda bloqueia, e como scoreboard ainda rastreia no Dispositivo Vivo?",
    hint: "REL = SEQ AND BUF · Dispositivo Vivo.",
  },
  "sf.esp": {
    prompt:
      "Espresso: o que expand ainda cresce, por que irredundant ainda poda, e como PLA ainda mapeia no Dispositivo Vivo?",
    hint: "COV = ON OR DC · Dispositivo Vivo.",
  },
  "sf.bdd": {
    prompt:
      "BDD: o que ROBDD ainda compartilha, por que ordem ainda explode, e como ITE ainda compoe no Dispositivo Vivo?",
    hint: "NODE = VAR AND ORD · Dispositivo Vivo.",
  },
  "sf.sop": {
    prompt:
      "SOP: o que minterm ainda lista, por que two-level ainda mapeia, e como POS ainda dualiza no Dispositivo Vivo?",
    hint: "F = T1 OR T2 · Dispositivo Vivo.",
  },
  "sf.pos": {
    prompt:
      "POS: o que maxterm ainda lista, por que CNF ainda SAT, e como SOP ainda dualiza no Dispositivo Vivo?",
    hint: "F = C1 AND C2 · Dispositivo Vivo.",
  },
  "sf.dmx": {
    prompt:
      "Demux: o que decoder ainda direciona, por que one-hot ainda espalha, e como mux ainda inverte no Dispositivo Vivo?",
    hint: "Y = D AND SEL · Dispositivo Vivo.",
  },
  "sf.oh": {
    prompt:
      "One-hot: o que invalido ainda trapam, por que thermometer ainda sobe, e como gray ainda vizinha no Dispositivo Vivo?",
    hint: "OK = A XOR B · Dispositivo Vivo.",
  },
  "sf.gry": {
    prompt:
      "Gray: o que glitch ainda morre, por que contadores ainda andam, e como convert ainda faz XOR no Dispositivo Vivo?",
    hint: "G = B0 XOR B1 · Dispositivo Vivo.",
  },
  "sf.ham": {
    prompt:
      "Hamming: o que sindrome ainda localiza, por que SECDED ainda estende, e como distancia ainda protege no Dispositivo Vivo?",
    hint: "CHK = P XOR D · Dispositivo Vivo.",
  },
  "sf.mill": {
    prompt:
      "Miller: o que polo ainda se divide, por que bandwidth ainda cai, e como compensacao ainda posiciona no Dispositivo Vivo?",
    hint: "CM = CGD AND GAIN · Dispositivo Vivo.",
  },
  "sf.slew": {
    prompt:
      "Slew: o que grande-sinal ainda limita, por que borda ainda desacelera, e como FO4 ainda escala no Dispositivo Vivo?",
    hint: "SR = I AND C · Dispositivo Vivo.",
  },
  "sf.ctle": {
    prompt:
      "CTLE: o que peaking ainda troca, por que DC ainda atenua, e como FFE ainda emparelha no Dispositivo Vivo?",
    hint: "EQ = HF AND CH · Dispositivo Vivo.",
  },
  "sf.ffe": {
    prompt:
      "FFE: o que post-cursor ainda cancela, por que swing ainda encolhe, e como DFE ainda termina no Dispositivo Vivo?",
    hint: "TX = TAP AND PRE · Dispositivo Vivo.",
  },
  "sf.dfe": {
    prompt:
      "DFE: o que erro ainda propaga, por que especulativo ainda desenrola, e como CDR ainda amostra no Dispositivo Vivo?",
    hint: "SUB = PREV AND W · Dispositivo Vivo.",
  },
  "sf.cdr": {
    prompt:
      "CDR: o que bang-bang ainda bate, por que jitter ainda rastreia, e como lock ainda adquire no Dispositivo Vivo?",
    hint: "LOCK = EDGE AND PD · Dispositivo Vivo.",
  },
  "sf.termz": {
    prompt:
      "Term Z: o que reflexao ainda ringa, por que paralelo ainda divide, e como serie ainda amolece no Dispositivo Vivo?",
    hint: "MATCH = Z0 AND RT · Dispositivo Vivo.",
  },
  "sf.rcd": {
    prompt:
      "RC delay: o que Elmore ainda soma, por que distribuido ainda escada, e como repeater ainda corta no Dispositivo Vivo?",
    hint: "TAU = R AND C · Dispositivo Vivo.",
  },
  "sf.meta": {
    prompt:
      "Meta predictor: o que histerese ainda gruda, por que hybrid ainda vence, e como update ainda treina no Dispositivo Vivo?",
    hint: "PICK = LOC OR GLB · Dispositivo Vivo.",
  },
  "sf.conf": {
    prompt:
      "Confidence: o que override ainda trava, por que low ainda espera, e como threshold ainda afina no Dispositivo Vivo?",
    hint: "USE = PRED AND HI · Dispositivo Vivo.",
  },
  "sf.nlu": {
    prompt:
      "NLU: o que macro ainda expande, por que width ainda limita, e como fuse ainda encolhe no Dispositivo Vivo?",
    hint: "N = UOP AND DEC · Dispositivo Vivo.",
  },
  "sf.awake": {
    prompt:
      "Wakeup: o que CAM ainda varre, por que especulativo ainda envenena, e como select ainda segue no Dispositivo Vivo?",
    hint: "RDY = TAG AND MATCH · Dispositivo Vivo.",
  },
  "sf.selq": {
    prompt:
      "Select: o que idade ainda ranqueia, por que porta ainda liga, e como width ainda cap no Dispositivo Vivo?",
    hint: "ISS = RDY AND PORT · Dispositivo Vivo.",
  },
  "sf.tageu": {
    prompt:
      "TAGE useful: o que allocate ainda rouba, por que periodo ainda limpa, e como provider ainda vence no Dispositivo Vivo?",
    hint: "KEEP = U AND HIT · Dispositivo Vivo.",
  },
  "sf.btba": {
    prompt:
      "BTB allocate: o que LRU ainda escolhe, por que not-taken ainda pula, e como target ainda preenche no Dispositivo Vivo?",
    hint: "ALLOC = MISS AND TAKEN · Dispositivo Vivo.",
  },
  "sf.cmw": {
    prompt:
      "Commit width: o que in-order ainda forca, por que exception ainda para, e como free ainda recicla no Dispositivo Vivo?",
    hint: "COM = HEAD AND DONE · Dispositivo Vivo.",
  },
  "sf.mxrb": {
    prompt:
      "MXR: o que SUM ainda emparelha, por que fetch ainda difere, e como PTE.X ainda faz gate no Dispositivo Vivo?",
    hint: "READ = MXR AND XONLY · Dispositivo Vivo.",
  },
  "sf.twb": {
    prompt:
      "TW: o que idle ainda custa, por que hypervisor ainda precisa, e como WFI ainda emparelha no Dispositivo Vivo?",
    hint: "TRAP = TW AND WFI · Dispositivo Vivo.",
  },
  "sf.ube": {
    prompt:
      "UBE: o que SBE ainda espelha, por que ABI ainda importa, e como misaligned ainda faulta no Dispositivo Vivo?",
    hint: "BE = UBE AND ULOAD · Dispositivo Vivo.",
  },
  "sf.menvc": {
    prompt:
      "MENVCFG: o que CBZE ainda zera, por que PBMTE ainda marca, e como S-mode ainda herda no Dispositivo Vivo?",
    hint: "ENV = FIOM AND APPLY · Dispositivo Vivo.",
  },
  "sf.senvc": {
    prompt:
      "SENVCFG: o que FIOM ainda faz fence, por que CBIE ainda invalida, e como U-mode ainda herda no Dispositivo Vivo?",
    hint: "ENV = CBZE AND APPLY · Dispositivo Vivo.",
  },
  "sf.scount": {
    prompt:
      "SCOUNTEREN: o que CY/TM/IR ainda sao bits, por que illegal ainda trapam, e como MCOUNTEREN ainda faz gate no Dispositivo Vivo?",
    hint: "OK = EN AND UMODE · Dispositivo Vivo.",
  },
  "sf.mcounth": {
    prompt:
      "MCOUNTEREN: o que HPM ainda mascara, por que SCOUNTEREN ainda aninha, e como inhibit ainda congela no Dispositivo Vivo?",
    hint: "OK = EN AND SMODE · Dispositivo Vivo.",
  },
  "sf.minh": {
    prompt:
      "MCOUNTINHIBIT: o que CY/IR ainda sao bits, por que debug ainda precisa, e como overflow ainda arma no Dispositivo Vivo?",
    hint: "HOLD = INH AND TICK · Dispositivo Vivo.",
  },
  "sf.qosw": {
    prompt:
      "QoS weight: o que deficit ainda rastreia, por que low ainda starva, e como classe ainda isola no Dispositivo Vivo?",
    hint: "GNT = WGT AND REQ · Dispositivo Vivo.",
  },
  "sf.pinv": {
    prompt:
      "Priority invert: o que inheritance ainda eleva, por que ceiling ainda limita, e como deadlock ainda se forma no Dispositivo Vivo?",
    hint: "BLOCK = LOW AND HOLD · Dispositivo Vivo.",
  },
  "sf.dimo": {
    prompt:
      "Dim-order: o que deadlock ainda quebra, por que adaptividade ainda limita, e como mesh ainda alinha no Dispositivo Vivo?",
    hint: "TURN = XDONE AND YNEED · Dispositivo Vivo.",
  },
  "sf.xyyx": {
    prompt:
      "XY-YX: o que VC ainda separa, por que adaptive ainda escolhe, e como escape ainda emparelha no Dispositivo Vivo?",
    hint: "OK = XY OR YX · Dispositivo Vivo.",
  },
  "sf.looka": {
    prompt:
      "Look-ahead: o que pipeline ainda esconde, por que body ainda herda, e como adaptive ainda atualiza no Dispositivo Vivo?",
    hint: "LA = NEXT AND HEAD · Dispositivo Vivo.",
  },
  "sf.specsa": {
    prompt:
      "Spec SA: o que kill ainda recupera, por que critical ainda encurta, e como energia ainda queima no Dispositivo Vivo?",
    hint: "SA = SPEC AND VA · Dispositivo Vivo.",
  },
  "sf.tokb": {
    prompt:
      "Token bucket: o que taxa ainda molda, por que burst ainda permite, e como drop ainda policia no Dispositivo Vivo?",
    hint: "SEND = TOKEN AND PKT · Dispositivo Vivo.",
  },
  "sf.mcast": {
    prompt:
      "Multicast: o que arvore ainda replica, por que prune ainda corta, e como ACK ainda coleta no Dispositivo Vivo?",
    hint: "FAN = ROOT AND MASK · Dispositivo Vivo.",
  },
  "sf.strp": {
    prompt:
      "Stride pref: o que distancia ainda treina, por que thrash ainda dói, e como confianca ainda filtra no Dispositivo Vivo?",
    hint: "PREF = STRIDE AND HIT · Dispositivo Vivo.",
  },
  "sf.sbuf": {
    prompt:
      "Stream buffer: o que profundidade ainda esconde, por que random ainda desperdiça, e como multi-stream ainda marca no Dispositivo Vivo?",
    hint: "FILL = SEQ AND MISS · Dispositivo Vivo.",
  },
  "sf.plru": {
    prompt:
      "PLRU: o que bits ainda aproximam, por que LRU verdadeiro ainda custa, e como update ainda vira no Dispositivo Vivo?",
    hint: "VICT = TREE AND MISS · Dispositivo Vivo.",
  },
  "sf.srrip": {
    prompt:
      "SRRIP: o que re-ref ainda insere, por que scan ainda resiste, e como hit ainda promove no Dispositivo Vivo?",
    hint: "VICT = RRPV AND MAX · Dispositivo Vivo.",
  },
  "sf.waya": {
    prompt:
      "Way predict: o que energia ainda economiza, por que mispredict ainda tenta de novo, e como set ainda indexa no Dispositivo Vivo?",
    hint: "HIT = PRED AND TAG · Dispositivo Vivo.",
  },
  "sf.fb": {
    prompt:
      "Fill buffer: o que critical-word ainda vem primeiro, por que merge ainda espera, e como MSHR ainda rastreia no Dispositivo Vivo?",
    hint: "HOLD = MISS AND LINE · Dispositivo Vivo.",
  },
  "sf.mshrc": {
    prompt:
      "MSHR coalesce: o que bandwidth ainda economiza, por que full ainda trava, e como primary ainda e dono no Dispositivo Vivo?",
    hint: "JOIN = MISS AND SAME · Dispositivo Vivo.",
  },
  "sf.dirf": {
    prompt:
      "Directory forward: o que 3-hop ainda encurta, por que silent ainda descarta, e como sharer ainda rastreia no Dispositivo Vivo?",
    hint: "FWD = REQ AND OWNER · Dispositivo Vivo.",
  },
  "sf.agea": {
    prompt:
      "Age arbiter: o que timestamp ainda ranqueia, por que starvation ainda morre, e como wrap ainda empata no Dispositivo Vivo?",
    hint: "GNT = OLD AND REQ · Dispositivo Vivo.",
  },
  "sf.marb": {
    prompt:
      "Matrix arbiter: o que pairwise ainda guarda, por que update ainda rotaciona, e como fair ainda emerge no Dispositivo Vivo?",
    hint: "GNT = ROW AND COL · Dispositivo Vivo.",
  },
  "sf.arbl": {
    prompt:
      "LRU arbiter: o que recency ainda rastreia, por que cache ainda rima, e como tree ainda codifica no Dispositivo Vivo?",
    hint: "GNT = MRU AND REQ · Dispositivo Vivo.",
  },
  "sf.credb": {
    prompt:
      "Credit bubble: o que contagem ainda rastreia, por que lossless ainda precisa, e como round-trip ainda atrasa no Dispositivo Vivo?",
    hint: "BUB = SEND AND CRED · Dispositivo Vivo.",
  },
  "sf.vcg": {
    prompt:
      "VC grant: o que tail ainda libera, por que head ainda trava, e como escape ainda reserva no Dispositivo Vivo?",
    hint: "GNT = WIN AND HOLD · Dispositivo Vivo.",
  },
  "sf.stg": {
    prompt:
      "ST grant: o que crossbar ainda direciona, por que pipeline ainda estagia, e como especulativo ainda raceia no Dispositivo Vivo?",
    hint: "ST = VA AND SA · Dispositivo Vivo.",
  },
  "sf.rcg": {
    prompt:
      "RC grant: o que body ainda herda, por que adaptive ainda rerroteia, e como look-ahead ainda pipelineia no Dispositivo Vivo?",
    hint: "RC = HEAD AND ROUTE · Dispositivo Vivo.",
  },
  "sf.cutt": {
    prompt:
      "Cut-through: o que latencia ainda encolhe, por que wormhole ainda segura, e como buffer ainda afina no Dispositivo Vivo?",
    hint: "CUT = HEAD AND BODY · Dispositivo Vivo.",
  },
  "sf.mmie": {
    prompt:
      "MSTATUS.MIE: o que aninhamento ainda mascara, por que MRET ainda restaura, e como WFI ainda espera no Dispositivo Vivo?",
    hint: "EN = MIE AND GIE · Dispositivo Vivo.",
  },
  "sf.mieg": {
    prompt:
      "MIE gate: o que MIP ainda faz latch, por que mascara ainda filtra, e como prioridade ainda ranqueia no Dispositivo Vivo?",
    hint: "FIRE = PEND AND MIE · Dispositivo Vivo.",
  },
  "sf.mepcw": {
    prompt:
      "MEPC: o que MRET ainda retoma, por que epc ainda alinha, e como nested ainda sobrescreve no Dispositivo Vivo?",
    hint: "SAVE = TRAP AND PC · Dispositivo Vivo.",
  },
  "sf.mtvalc": {
    prompt:
      "MTVAL: o que page fault ainda reporta, por que illegal ainda zera, e como stval ainda espelha no Dispositivo Vivo?",
    hint: "CAP = FAULT AND ADDR · Dispositivo Vivo.",
  },
  "sf.wfiw": {
    prompt:
      "WFI: o que energia ainda economiza, por que pendente ainda acorda, e como MIE ainda faz gate no Dispositivo Vivo?",
    hint: "WAKE = IDLE AND IRQ · Dispositivo Vivo.",
  },
  "sf.srete": {
    prompt:
      "SRET: o que SPIE ainda copia, por que SPP ainda seleciona, e como SEPC ainda retoma no Dispositivo Vivo?",
    hint: "RET = SRET AND SIE · Dispositivo Vivo.",
  },
  "sf.sfencv": {
    prompt:
      "SFENCE.VMA: o que global ainda faz shootdown, por que local ainda filtra, e como SATP ainda ordena no Dispositivo Vivo?",
    hint: "INV = FENCE AND ASID · Dispositivo Vivo.",
  },
  "sf.sv39v": {
    prompt:
      "SV39: o que niveis ainda em cascata, por que huge ainda encurta, e como fault ainda trapam no Dispositivo Vivo?",
    hint: "PTE = VA AND VALID · Dispositivo Vivo.",
  },
  "sf.free-l": {
    prompt:
      "Freelist: o que rename ainda aloca, por que squash ainda restaura, e como o pool ainda drena no Dispositivo Vivo?",
    hint: "FREE = RETIRE AND OLD · Dispositivo Vivo.",
  },
  "sf.btb-m": {
    prompt:
      "BTB miss: o que cold ainda custa, por que allocate ainda preenche, e como taken ainda recupera no Dispositivo Vivo?",
    hint: "NT = BR AND MISS · Dispositivo Vivo.",
  },
  "sf.ras-u": {
    prompt:
      "RAS push: o que profundidade ainda limita, por que overflow ainda descarta, e como nested ainda empilha no Dispositivo Vivo?",
    hint: "PUSH = CALL AND LINK · Dispositivo Vivo.",
  },
  "sf.ras-d": {
    prompt:
      "RAS pop: o que underflow ainda falha, por que mispredict ainda faz flush, e como o par ainda casa no Dispositivo Vivo?",
    hint: "POP = RET AND HIT · Dispositivo Vivo.",
  },
  "sf.ret-s": {
    prompt:
      "Return stack: o que TOS ainda nomeia, por que vazio ainda erra, e como call/ret ainda equilibram no Dispositivo Vivo?",
    hint: "TGT = RET AND TOP · Dispositivo Vivo.",
  },
  "sf.ibr": {
    prompt:
      "Indirect branch: o que ITTAGE ainda refina, por que BTB ainda sementeia, e como jumptable ainda thrasha no Dispositivo Vivo?",
    hint: "TGT = IND AND BTB · Dispositivo Vivo.",
  },
  "sf.loop-t": {
    prompt:
      "Loop term: o que trip count ainda treina, por que ultima iter ainda vira, e como nested ainda confunde no Dispositivo Vivo?",
    hint: "EXIT = CNT AND ZERO · Dispositivo Vivo.",
  },
  "sf.itt": {
    prompt:
      "ITTAGE: o que geometric ainda alonga, por que provider ainda vence, e como altpred ainda respalda no Dispositivo Vivo?",
    hint: "HIT = HIST AND TAG · Dispositivo Vivo.",
  },
  "sf.tori": {
    prompt:
      "Torus: o que diametro ainda cai pela metade, por que wrap ainda aliasa, e como dateline ainda emparelha no Dispositivo Vivo?",
    hint: "HOP = EDGE AND WRAP · Dispositivo Vivo.",
  },
  "sf.dline": {
    prompt:
      "Dateline: o que ciclo ainda quebra, por que duas VCs ainda bastam, e como torus ainda precisa disso no Dispositivo Vivo?",
    hint: "OK = CROSS AND VC1 · Dispositivo Vivo.",
  },
  "sf.obliv": {
    prompt:
      "Oblivious: o que carga ainda ignora, por que adaptive ainda difere, e como liberdade de deadlock ainda se mantem no Dispositivo Vivo?",
    hint: "PATH = SRC AND DST · Dispositivo Vivo.",
  },
  "sf.bpres": {
    prompt:
      "Backpressure: o que credito ainda substitui, por que lossless ainda precisa, e como bolha ainda se forma no Dispositivo Vivo?",
    hint: "STALL = FULL AND REQ · Dispositivo Vivo.",
  },
  "sf.arbr": {
    prompt:
      "RR arbiter: o que fairness ainda rotaciona, por que starvation ainda morre, e como ponteiro ainda avanca no Dispositivo Vivo?",
    hint: "GNT = R0 OR R1 · Dispositivo Vivo.",
  },
  "sf.arbf": {
    prompt:
      "Fixed arbiter: o que QoS ainda enviesa, por que low ainda starva, e como mascara ainda codifica rank no Dispositivo Vivo?",
    hint: "GNT = HI OR LO · Dispositivo Vivo.",
  },
  "sf.vchan": {
    prompt:
      "VC alloc: o que head flit ainda segura, por que credito ainda rastreia, e como escape ainda reserva no Dispositivo Vivo?",
    hint: "ALLOC = FREE AND REQ · Dispositivo Vivo.",
  },
  "sf.sa-g": {
    prompt:
      "Switch alloc: o que crossbar ainda direciona, por que VA ainda precede, e como especulativo ainda raceia no Dispositivo Vivo?",
    hint: "SA = VA AND PORT · Dispositivo Vivo.",
  },
  "sf.ks": {
    prompt:
      "Kogge-Stone: o que profundidade log ainda compra, por que fios ainda fan-out, e como GP ainda faz merge no Dispositivo Vivo?",
    hint: "C = G OR P · Dispositivo Vivo (Cin dobrado no caminho de P).",
  },
  "sf.bk": {
    prompt:
      "Brent-Kung: o que fio ainda economiza, por que profundidade ainda cresce, e como estagio final ainda densifica no Dispositivo Vivo?",
    hint: "C = G OR P · Dispositivo Vivo (Cin dobrado no caminho de P).",
  },
  "sf.csa32": {
    prompt:
      "CSA 3:2: o que Wallace ainda empilha, por que carry ainda espera, e como Dadda ainda afina no Dispositivo Vivo?",
    hint: "S = A XOR B XOR Cin; Cout = majority · Dispositivo Vivo.",
  },
  "sf.be": {
    prompt:
      "Booth encode: o que recode ainda divide, por que sinal ainda estende, e como radix-4 ainda emparelha no Dispositivo Vivo?",
    hint: "SEL = Y0 XOR Y1 · Dispositivo Vivo.",
  },
  "sf.popc": {
    prompt:
      "Popcount: o que arvore de somadores ainda dobra, por que SWAR ainda empacota, e como Hamming ainda mede no Dispositivo Vivo?",
    hint: "N = A OR B · Dispositivo Vivo.",
  },
  "sf.lzc": {
    prompt:
      "Leading zero: o que normalize ainda precisa, por que prioridade ainda varre, e como CLZ ainda alimenta FP no Dispositivo Vivo?",
    hint: "Z = NOT MSB AND REST · Dispositivo Vivo.",
  },
  "sf.satadd": {
    prompt:
      "Saturate add: o que DSP ainda satura, por que wrap ainda difere, e como signed ainda espelha no Dispositivo Vivo?",
    hint: "SAT = SUM OR OV · Dispositivo Vivo.",
  },
  "sf.ohmux": {
    prompt:
      "One-hot mux: o que decoder ainda alimenta, por que binario ainda custa, e como OR-tree ainda faz merge no Dispositivo Vivo?",
    hint: "Y = OH AND D · Dispositivo Vivo.",
  },
  "sf.snp-f": {
    prompt:
      "Snoop filter: o que miss ainda descarta, por que directory ainda respalda, e como bandwidth ainda economiza no Dispositivo Vivo?",
    hint: "PASS = SNOOP AND FILTER · Dispositivo Vivo.",
  },
  "sf.incl-l2": {
    prompt:
      "Inclusive L2: o que back-invalidate ainda forca, por que capacidade ainda duplica, e como snoop ainda simplifica no Dispositivo Vivo?",
    hint: "HOLD = L1 AND L2 · Dispositivo Vivo.",
  },
  "sf.excl-l2": {
    prompt:
      "Exclusive L2: o que capacidade ainda cresce, por que victim ainda preenche, e como snoop ainda difere no Dispositivo Vivo?",
    hint: "MOVE = L1 AND L2 · Dispositivo Vivo.",
  },
  "sf.wna": {
    prompt:
      "Write-no-allocate: o que streaming ainda prefere, por que allocate ainda custa, e como write-combine ainda emparelha no Dispositivo Vivo?",
    hint: "BYPASS = MISS AND STORE · Dispositivo Vivo.",
  },
  "sf.vic-c": {
    prompt:
      "Victim cache: o que conflict ainda thrasha, por que fully-assoc pequena ainda ajuda, e como hit ainda salva no Dispositivo Vivo?",
    hint: "HOLD = EVICT AND DIRTY · Dispositivo Vivo.",
  },
  "sf.page-w": {
    prompt:
      "Page walk: o que niveis ainda em cascata, por que huge pages ainda encurtam, e como faults ainda trapam no Dispositivo Vivo?",
    hint: "PTE = MISS AND WALK · Dispositivo Vivo.",
  },
  "sf.tlb-w": {
    prompt:
      "TLB fill: o que ASID ainda marca, por que shootdown ainda invalida, e como refill ainda raceia no Dispositivo Vivo?",
    hint: "HIT = MISS AND FILL · Dispositivo Vivo.",
  },
  "sf.sf-m": {
    prompt:
      "Filter miss: o que falso positivo ainda snoopa, por que directory exato ainda custa, e como quiet ainda vence no Dispositivo Vivo?",
    hint: "DROP = DIR AND SNOOP · Dispositivo Vivo.",
  },
  "sf.sstatus": {
    prompt:
      "SSTATUS: o que SPIE ainda sombreia, por que U-mode ainda restringe, e como CSRRS ainda seta no Dispositivo Vivo?",
    hint: "VIEW = SIE AND READ · Dispositivo Vivo.",
  },
  "sf.sie-g": {
    prompt:
      "SIE: o que SIP ainda latcha, por que MIE global ainda gateia, e como SPIE ainda salva no Dispositivo Vivo?",
    hint: "TAKE = SIE AND PEND · Dispositivo Vivo.",
  },
  "sf.sip-p": {
    prompt:
      "SIP: o que software ainda limpa, por que sticky ainda segura, e como SIE ainda gateia o take no Dispositivo Vivo?",
    hint: "PEND = IRQ AND EN · Dispositivo Vivo.",
  },
  "sf.sedeleg": {
    prompt:
      "SEDELEG: o que medeleg ainda possui, por que page faults ainda caem em S, e como stvec ainda vetora no Dispositivo Vivo?",
    hint: "TO_S = EXC AND DELEG · Dispositivo Vivo.",
  },
  "sf.sideleg": {
    prompt:
      "SIDELEG: o que mideleg ainda possui, por que timer ainda cai em S, e como SIE ainda gateia no Dispositivo Vivo?",
    hint: "TO_S = IRQ AND DELEG · Dispositivo Vivo.",
  },
  "sf.sepc-w": {
    prompt:
      "SEPC: o que SRET ainda restaura, por que compressed ainda alinha, e como nested ainda sobrescreve no Dispositivo Vivo?",
    hint: "SAVE = TRAP AND PC · Dispositivo Vivo.",
  },
  "sf.stval-c": {
    prompt:
      "STVAL: o que scause ainda codifica, por que alguns traps ainda zeram, e como handlers ainda leem no Dispositivo Vivo?",
    hint: "BAD = FAULT AND ADDR · Dispositivo Vivo.",
  },
  "sf.pmpcfg": {
    prompt:
      "PMPCFG: o que TOR/NAPOT ainda codificam, por que locked ainda fica sticky, e como M-mode ainda bypassa no Dispositivo Vivo?",
    hint: "ARM = CFG AND LOCK · Dispositivo Vivo.",
  },
  "sf.nmh": {
    prompt:
      "NMH: o que NML ainda emparelha, por que unity-gain ainda limita, e como ruido ainda come margem no Dispositivo Vivo?",
    hint: "NMH = VOH AND VIH · Dispositivo Vivo.",
  },
  "sf.nml": {
    prompt:
      "NML: o que NMH ainda emparelha, por que ground bounce ainda come, e como regioes validas ainda encolhem no Dispositivo Vivo?",
    hint: "NML = VIL AND VOL · Dispositivo Vivo.",
  },
  "sf.restore": {
    prompt:
      "Restore: o que nao-restaurador ainda passa, por que regeneracao ainda precisa de ganho, e como CMOS estatico ainda restaura no Dispositivo Vivo?",
    hint: "RAIL = DEG AND GATE · Dispositivo Vivo.",
  },
  "sf.regen": {
    prompt:
      "Regenerate: o que |gain|>1 ainda significa, por que pontos de unity ainda limitam, e como ruido ainda e rejeitado no Dispositivo Vivo?",
    hint: "SHARP = IN AND GAIN · Dispositivo Vivo.",
  },
  "sf.vth-sw": {
    prompt:
      "Switching threshold: o que VTC ainda molda, por que trip point ainda centra, e como skew ainda desloca no Dispositivo Vivo?",
    hint: "SWITCH = VIN AND MID · Dispositivo Vivo.",
  },
  "sf.vtc": {
    prompt:
      "VTC: o que inclinacao ainda significa ganho, por que rails ainda saturam, e como NM ainda se le nela no Dispositivo Vivo?",
    hint: "VOUT = VIN AND INV · Dispositivo Vivo.",
  },
  "sf.unity": {
    prompt:
      "Unity gain: o que VIH/VIL ainda sentam ali, por que |gain|=1 ainda define, e como NM ainda se mede no Dispositivo Vivo?",
    hint: "UG = SLOPE AND NEG1 · Dispositivo Vivo.",
  },
  "sf.low-sw": {
    prompt:
      "Low swing: o que potencia ainda economiza, por que amplificadores ainda restauram, e como ruido ainda ameaca no Dispositivo Vivo?",
    hint: "OK = SWING AND SENSE · Dispositivo Vivo.",
  },
  "sf.iq-f": {
    prompt:
      "IQ full: o que wake ainda libera, por que width ainda multiplica pressao, e como backpressure ainda chega no rename no Dispositivo Vivo?",
    hint: "STALL = ALLOC AND FULL · Dispositivo Vivo.",
  },
  "sf.stq-f": {
    prompt:
      "STQ full: o que commit ainda drena, por que load ainda busca, e como ordem de memoria ainda segura no Dispositivo Vivo?",
    hint: "STALL = STORE AND FULL · Dispositivo Vivo.",
  },
  "sf.poison": {
    prompt:
      "Poison: o que misspec ainda marca, por que load ainda envenena, e como recovery ainda renomeia no Dispositivo Vivo?",
    hint: "SQUASH = BAD AND USE · Dispositivo Vivo.",
  },
  "sf.disp-w": {
    prompt:
      "Dispatch width: o que rename ainda alimenta, por que IQ ainda absorve, e como frontend ainda freia no Dispositivo Vivo?",
    hint: "DISP = READY AND SLOTS · Dispositivo Vivo.",
  },
  "sf.iss-w": {
    prompt:
      "Issue width: o que wake ainda habilita, por que ports ainda especializam, e como age ainda escolhe no Dispositivo Vivo?",
    hint: "ISSUE = READY AND PORTS · Dispositivo Vivo.",
  },
  "sf.bypass": {
    prompt:
      "Bypass: o que RF ainda escreve depois, por que multi-level ainda encadeia, e como stall ainda preenche buracos no Dispositivo Vivo?",
    hint: "FWD = PROD AND CONS · Dispositivo Vivo.",
  },
  "sf.stset": {
    prompt:
      "Store set: o que alias ainda treina, por que violacao ainda recupera, e como ordem de memoria ainda checa no Dispositivo Vivo?",
    hint: "WAIT = PRED AND LOAD · Dispositivo Vivo.",
  },
  "sf.ras-ov": {
    prompt:
      "RAS overflow: o que underflow ainda erra, por que profundidade de call ainda cresce, e como repair ainda faz checkpoint no Dispositivo Vivo?",
    hint: "DROP = PUSH AND FULL · Dispositivo Vivo.",
  },
  "sf.mesh": {
    prompt:
      "Mesh: o que diametro ainda escala, por que torus ainda envolve, e como XY ainda roteia no Dispositivo Vivo?",
    hint: "HOP = X AND Y · Dispositivo Vivo.",
  },
  "sf.adapt": {
    prompt:
      "Adaptive: o que oblivious ainda ignora, por que livelock ainda arrisca, e como escape ainda salva no Dispositivo Vivo?",
    hint: "REROUTE = CONG AND ALT · Dispositivo Vivo.",
  },
  "sf.esc-vc": {
    prompt:
      "Escape VC: o que turn model ainda previne, por que fully adaptive ainda precisa, e como dateline ainda emparelha no Dispositivo Vivo?",
    hint: "FREE = DEAD AND ESC · Dispositivo Vivo.",
  },
  "sf.turn-m": {
    prompt:
      "Turn model: o que west-first ainda proibe, por que ciclos ainda quebram, e como adaptive ainda fica seguro no Dispositivo Vivo?",
    hint: "OK = TURN AND ALLOW · Dispositivo Vivo.",
  },
  "sf.hotsp": {
    prompt:
      "Hotspot: o que Valiant ainda randomiza, por que mesh ainda concentra, e como adaptive ainda espalha no Dispositivo Vivo?",
    hint: "HOT = LOAD AND CENTER · Dispositivo Vivo.",
  },
  "sf.valiant": {
    prompt:
      "Valiant: o que carga ainda balanceia, por que duas fases ainda custam hops, e como obliviousness ainda ajuda no Dispositivo Vivo?",
    hint: "TWO = RAND AND DEST · Dispositivo Vivo.",
  },
  "sf.wfirst": {
    prompt:
      "West-first: o que north-last ainda emparelha, por que turns proibidos ainda quebram ciclos, e como adaptive ainda fica no Dispositivo Vivo?",
    hint: "FIRST = WEST AND NEED · Dispositivo Vivo.",
  },
  "sf.nlast": {
    prompt:
      "North-last: o que west-first ainda comeca, por que ban de turn ainda funciona, e como mesh ainda roteia no Dispositivo Vivo?",
    hint: "LAST = NORTH AND DONE · Dispositivo Vivo.",
  },
  "sf.cskew": {
    prompt:
      "Clock skew: o que useful skew ainda ajuda, por que hold ainda aperta, e como CRPR ainda reduz no Dispositivo Vivo?",
    hint: "SKEW = LAUNCH AND CAPTURE · Dispositivo Vivo.",
  },
  "sf.uskew": {
    prompt:
      "Useful skew: o que hold ainda paga, por que intencional ainda difere de uncertainty, e como balanceamento ainda vence no Dispositivo Vivo?",
    hint: "HELP = LATE AND SETUP · Dispositivo Vivo.",
  },
  "sf.borrow": {
    prompt:
      "Time borrow: o que cycle steal ainda significa, por que pulse latch ainda limita, e como hold ainda guarda no Dispositivo Vivo?",
    hint: "LOAN = TRANSP AND SLACK · Dispositivo Vivo.",
  },
  "sf.platch": {
    prompt:
      "Pulse latch: o que pulso minimo ainda precisa, por que soft edge ainda empresta, e como flop ainda difere no Dispositivo Vivo?",
    hint: "Q = PULSE AND D · Dispositivo Vivo.",
  },
  "sf.scen": {
    prompt:
      "Scan enable: o que capture ainda retorna, por que ATPG ainda dirige, e como timing ainda muda de modo no Dispositivo Vivo?",
    hint: "SHIFT = SE AND CLK · Dispositivo Vivo.",
  },
  "sf.tck": {
    prompt:
      "JTAG TCK: o que IR/DR ainda selecionam, por que boundary ainda varre, e como debug ainda compartilha no Dispositivo Vivo?",
    hint: "TAP = TCK AND TMS · Dispositivo Vivo.",
  },
  "sf.tdi": {
    prompt:
      "JTAG TDI: o que TDO ainda sai, por que comprimento ainda casa, e como bypass ainda encurta no Dispositivo Vivo?",
    hint: "CHAIN = TDI AND SHIFT · Dispositivo Vivo.",
  },
  "sf.mpw": {
    prompt:
      "Pulso minimo: o que latch ainda falha curto, por que duty ainda acopla, e como PLL ainda garante no Dispositivo Vivo?",
    hint: "OK = HIGH AND LOW · Dispositivo Vivo.",
  },
  "sf.leff": {
    prompt:
      "Esforco logico: o que inversor ainda normaliza, por que NAND ainda custa mais, e como stacks em serie ainda doem no Dispositivo Vivo?",
    hint: "G = CIN AND COUT · Dispositivo Vivo.",
  },
  "sf.geff": {
    prompt:
      "Esforco eletrico: o que sizing ainda troca, por que fio ainda carrega, e como esforco de caminho ainda multiplica no Dispositivo Vivo?",
    hint: "H = FANOUT AND SIZE · Dispositivo Vivo.",
  },
  "sf.beff": {
    prompt:
      "Esforco de branching: o que on-path ainda importa, por que cargas laterais ainda taxam, e como esforco de caminho ainda cresce no Dispositivo Vivo?",
    hint: "B = BRANCH AND OFF · Dispositivo Vivo.",
  },
  "sf.peff": {
    prompt:
      "Esforco de caminho: o que branching ainda entra, por que contagem de stages ainda raiz, e como FO4 ainda estima no Dispositivo Vivo?",
    hint: "F = G AND H · Dispositivo Vivo.",
  },
  "sf.seff": {
    prompt:
      "Esforco de stage: o que hat-F ainda mira ~4, por que mais stages ainda ajudam, e como parasitico ainda soma no Dispositivo Vivo?",
    hint: "FHAT = F AND N · Dispositivo Vivo.",
  },
  "sf.tau": {
    prompt:
      "Tau: o que FO4 ainda conta em tau, por que processo ainda escala, e como ns absoluto ainda converte no Dispositivo Vivo?",
    hint: "TAU = RC AND UNIT · Dispositivo Vivo.",
  },
  "sf.dibl": {
    prompt:
      "DIBL: o que Lmin ainda piora, por que Vt ainda cai, e como leakage ainda sobe no Dispositivo Vivo?",
    hint: "LEAK = SHORT AND VDS · Dispositivo Vivo.",
  },
  "sf.np-d": {
    prompt:
      "NP domino: o que keeper ainda luta, por que foot ainda habilita, e como charge share ainda arrisca no Dispositivo Vivo?",
    hint: "DUAL = EVAL AND PRE · Dispositivo Vivo.",
  },
  "sf.misa-a": {
    prompt:
      "MISA: o que WARL ainda derruba, por que software ainda sonda, e como ilegal ainda trap no Dispositivo Vivo?",
    hint: "AVAIL = EXT AND EN · Dispositivo Vivo.",
  },
  "sf.mhart": {
    prompt:
      "MHARTID: o que multi-hart ainda indexa, por que boot ainda le, e como SBI ainda usa no Dispositivo Vivo?",
    hint: "ID = HART AND READ · Dispositivo Vivo.",
  },
  "sf.satp-p": {
    prompt:
      "SATP PPN: o que ASID ainda marca, por que bare ainda desliga, e como SFENCE ainda emparelha no Dispositivo Vivo?",
    hint: "ROOT = MODE AND PPN · Dispositivo Vivo.",
  },
  "sf.stimec": {
    prompt:
      "STIMECMP: o que mip.STIP ainda sobe, por que Sstc ainda adiciona, e como WFI ainda acorda no Dispositivo Vivo?",
    hint: "IRQ = TIME AND CMP · Dispositivo Vivo.",
  },
  "sf.senv": {
    prompt:
      "SENVCFG: o que FIOM ainda fenceia, por que CBZE ainda zera, e como U-mode ainda herda no Dispositivo Vivo?",
    hint: "ENV = CFG AND S · Dispositivo Vivo.",
  },
  "sf.misa-m": {
    prompt:
      "MISA MXL: o que RV32/64 ainda codifica, por que software ainda ramifica, e como width ilegal ainda trap no Dispositivo Vivo?",
    hint: "WIDTH = MXL AND READ · Dispositivo Vivo.",
  },
  "sf.scause-i": {
    prompt:
      "SCAUSE INT: o que exception ainda limpa, por que delegated ainda pousa, e como stvec ainda vetora no Dispositivo Vivo?",
    hint: "INT = IRQ AND STRAP · Dispositivo Vivo.",
  },
  "sf.stvec-v": {
    prompt:
      "STVEC vectored: o que direct ainda compartilha base, por que exceptions ainda so base, e como mtvec ainda espelha no Dispositivo Vivo?",
    hint: "OFF = VECT AND SIRQ · Dispositivo Vivo.",
  },
  "sf.chi-rq": {
    prompt:
      "CHI req: o que snoop ainda retorna, por que link ainda credita, e como dat/rsp ainda completa no Dispositivo Vivo?",
    hint: "SEND = REQ AND CREDIT · Dispositivo Vivo.",
  },
  "sf.flit": {
    prompt:
      "Flit: o que head ainda roteia, por que body ainda segue, e como credit ainda faz backpressure no Dispositivo Vivo?",
    hint: "MOVE = VALID AND READY · Dispositivo Vivo.",
  },
  "sf.hflit": {
    prompt:
      "Head flit: o que body ainda trava, por que VC ainda aloca, e como XY ainda decide no Dispositivo Vivo?",
    hint: "SETUP = HEAD AND ROUTE · Dispositivo Vivo.",
  },
  "sf.tflit": {
    prompt:
      "Tail flit: o que lock ainda libera, por que credit ainda retorna, e como proximo packet ainda espera no Dispositivo Vivo?",
    hint: "FREE = TAIL AND OPEN · Dispositivo Vivo.",
  },
  "sf.worm": {
    prompt:
      "Wormhole: o que store-and-forward ainda bufferiza, por que deadlock ainda arrisca, e como VC ainda escapa no Dispositivo Vivo?",
    hint: "HOLD = BODY AND LOCK · Dispositivo Vivo.",
  },
  "sf.vc-cr": {
    prompt:
      "VC credit: o que deadlock ainda quebra, por que class ainda separa, e como flit ainda consome no Dispositivo Vivo?",
    hint: "GO = VC AND CREDIT · Dispositivo Vivo.",
  },
  "sf.barr": {
    prompt:
      "Barrier: o que quorum ainda espera, por que reorder ainda precisa, e como fence ainda emparelha no Dispositivo Vivo?",
    hint: "RELEASE = ARRIVE AND ALL · Dispositivo Vivo.",
  },
  "sf.xy-rt": {
    prompt:
      "XY route: o que deadlock ainda evita, por que X-first ainda ordena, e como adaptive ainda difere no Dispositivo Vivo?",
    hint: "TURN = DX AND DY · Dispositivo Vivo.",
  },
  "sf.huge-p": {
    prompt:
      "Huge page: o que alcance de TLB ainda cresce, por que fragmentacao ainda custa, e como walk ainda encurta no Dispositivo Vivo?",
    hint: "COVER = HUGE AND HIT · Dispositivo Vivo.",
  },
  "sf.pref-st": {
    prompt:
      "Stream pref: o que stride ainda difere, por que pollution ainda arrisca, e como distance ainda afina no Dispositivo Vivo?",
    hint: "PREF = STREAM AND MISS · Dispositivo Vivo.",
  },
  "sf.wcomb": {
    prompt:
      "Write combine: o que NC ainda habilita, por que eviction ainda flusha, e como ordem ainda enfraquece no Dispositivo Vivo?",
    hint: "COMB = STORE AND MERGE · Dispositivo Vivo.",
  },
  "sf.nc-r": {
    prompt:
      "NC region: o que MMIO ainda precisa, por que allocate ainda pula, e como fence ainda ordena no Dispositivo Vivo?",
    hint: "BYPASS = NC AND ACCESS · Dispositivo Vivo.",
  },
  "sf.dir-sh": {
    prompt:
      "Dir share: o que invalidate ainda espalha, por que owner ainda sobe, e como silent drop ainda arrisca no Dispositivo Vivo?",
    hint: "S = SHARE AND READ · Dispositivo Vivo.",
  },
  "sf.dir-own": {
    prompt:
      "Dir owner: o que sharers ainda invalidam, por que ack ainda junta, e como race ainda ordena no Dispositivo Vivo?",
    hint: "M = OWN AND WRITE · Dispositivo Vivo.",
  },
  "sf.tlb-f": {
    prompt:
      "TLB fill: o que miss ainda inicia, por que ASID ainda marca, e como shootdown ainda raceia no Dispositivo Vivo?",
    hint: "FILL = WALK AND PTE · Dispositivo Vivo.",
  },
  "sf.sect": {
    prompt:
      "Sectored: o que tag ainda compartilha, por que partial fill ainda ajuda, e como false share ainda encolhe no Dispositivo Vivo?",
    hint: "HIT = SECTOR AND VALID · Dispositivo Vivo.",
  },
  "sf.tok-b": {
    prompt:
      "Token bucket: o que refill ainda rateia, por que burst ainda gasta, e como vazio ainda estola no Dispositivo Vivo?",
    hint: "GO = TOKEN AND REQ · Dispositivo Vivo.",
  },
  "sf.bw-cap": {
    prompt:
      "BW cap: o que token ainda emparelha, por que sustained ainda importa, e como QoS ainda compartilha no Dispositivo Vivo?",
    hint: "LIMIT = RATE AND OVER · Dispositivo Vivo.",
  },
  "sf.id-haz": {
    prompt:
      "ID hazard: o que AXI ainda permite cross-ID, por que scoreboard ainda rastreia, e como reorder ainda segura no Dispositivo Vivo?",
    hint: "HAZ = SAME AND OUT · Dispositivo Vivo.",
  },
  "sf.reord": {
    prompt:
      "Reorder: o que in-order ainda entrega, por que buffer ainda aprofunda, e como ID ainda chaveia no Dispositivo Vivo?",
    hint: "HOLD = EARLY AND WAIT · Dispositivo Vivo.",
  },
  "sf.aw-w": {
    prompt:
      "AW-W: o que independente ainda streama, por que WLAST ainda termina, e como B ainda espera no Dispositivo Vivo?",
    hint: "ISSUE = AW AND W · Dispositivo Vivo.",
  },
  "sf.b-hs": {
    prompt:
      "B fire: o que SLVERR ainda codifica, por que ID ainda retorna, e como outstanding ainda conta no Dispositivo Vivo?",
    hint: "DONE = BVALID AND BREADY · Dispositivo Vivo.",
  },
  "sf.ar-rdy": {
    prompt:
      "AR ready: o que outstanding ainda limita, por que R ainda segue, e como ID ainda marca no Dispositivo Vivo?",
    hint: "ACCEPT = ARVALID AND ARREADY · Dispositivo Vivo.",
  },
  "sf.afifo": {
    prompt:
      "Async FIFO: o que gray ainda cruza, por que full/empty ainda seguro, e como depth ainda dimensiona no Dispositivo Vivo?",
    hint: "LEVEL = WR AND RD · Dispositivo Vivo.",
  },
  "sf.mcause": {
    prompt:
      "MCAUSE: o que bit interrupt ainda difere, por que software ainda le, e como mtval ainda emparelha no Dispositivo Vivo?",
    hint: "CAUSE = TRAP AND CODE · Dispositivo Vivo.",
  },
  "sf.mcause-i": {
    prompt:
      "MCAUSE INT: o que exception ainda limpa, por que MSB ainda marca, e como vectored ainda usa no Dispositivo Vivo?",
    hint: "INT = IRQ AND TRAP · Dispositivo Vivo.",
  },
  "sf.mscratch": {
    prompt:
      "MSCRATCH: o que stack ainda alterna, por que entrada de trap ainda troca, e como sscratch ainda difere no Dispositivo Vivo?",
    hint: "HOLD = SWAP AND VAL · Dispositivo Vivo.",
  },
  "sf.sscratch": {
    prompt:
      "SSCRATCH: o que mscratch ainda separa, por que S-mode ainda possui, e como trap ainda troca no Dispositivo Vivo?",
    hint: "HOLD = SWAP AND VAL · Dispositivo Vivo.",
  },
  "sf.mip-p": {
    prompt:
      "MIP: o que MIE ainda gateia global, por que sticky ainda segura, e como claim ainda limpa no Dispositivo Vivo?",
    hint: "TAKE = PEND AND EN · Dispositivo Vivo.",
  },
  "sf.pmp-l": {
    prompt:
      "PMP L: o que reset ainda limpa, por que M-mode ainda locka, e como next entry ainda encadeia no Dispositivo Vivo?",
    hint: "BLOCK = LOCK AND WRITE · Dispositivo Vivo.",
  },
  "sf.pmp-a": {
    prompt:
      "PMP A: o que OFF ainda desliga, por que NAPOT ainda codifica, e como TOR ainda limita no Dispositivo Vivo?",
    hint: "MATCH = MODE AND HIT · Dispositivo Vivo.",
  },
  "sf.vect-t": {
    prompt:
      "Vectored: o que direct ainda compartilha base, por que exceptions ainda so base, e como mtvec ainda codifica no Dispositivo Vivo?",
    hint: "OFFSET = VECT AND IRQ · Dispositivo Vivo.",
  },
  "sf.ex-ok": {
    prompt:
      "Exclusive OK: o que LOST ainda falha, por que monitor ainda rastreia, e como LR/SC ainda emparelha no Dispositivo Vivo?",
    hint: "OK = EXCL AND MATCH · Dispositivo Vivo.",
  },
  "sf.ex-fail": {
    prompt:
      "Exclusive fail: o que snoop ainda limpa, por que retry ainda loopa, e como OK ainda difere no Dispositivo Vivo?",
    hint: "FAIL = EXCL AND LOST · Dispositivo Vivo.",
  },
  "sf.axuser": {
    prompt:
      "AxUSER: o que width ainda contrata, por que slaves ainda ignoram, e como QoS ainda difere no Dispositivo Vivo?",
    hint: "PASS = USER AND VALID · Dispositivo Vivo.",
  },
  "sf.beat-g": {
    prompt:
      "Beat gap: o que backpressure ainda insere, por que LAST ainda espera, e como bandwidth ainda cai no Dispositivo Vivo?",
    hint: "BUBBLE = GAP AND BURST · Dispositivo Vivo.",
  },
  "sf.atop": {
    prompt:
      "ATOP: o que RMW ainda devolve data, por que exclusive ainda difere, e como interconnect ainda roteia no Dispositivo Vivo?",
    hint: "ATOMIC = ATOP AND AW · Dispositivo Vivo.",
  },
  "sf.rr-g": {
    prompt:
      "Round-robin: o que starvation ainda evita, por que pointer ainda avanca, e como mask ainda rotaciona no Dispositivo Vivo?",
    hint: "GRANT = REQ AND TURN · Dispositivo Vivo.",
  },
  "sf.wrr": {
    prompt:
      "Weighted RR: o que deficit ainda carrega, por que quantum ainda reenche, e como RR puro ainda difere no Dispositivo Vivo?",
    hint: "GRANT = REQ AND WEIGHT · Dispositivo Vivo.",
  },
  "sf.pri-age": {
    prompt:
      "Priority age: o que starvation ainda quebra, por que age ainda sobe, e como priority estatica ainda trava no Dispositivo Vivo?",
    hint: "WIN = PRI AND AGE · Dispositivo Vivo.",
  },
  "sf.bht-t": {
    prompt:
      "BHT: o que 2-bit ainda satura, por que alias ainda thrasha, e como gshare ainda hasheia no Dispositivo Vivo?",
    hint: "PRED = IDX AND TAKEN · Dispositivo Vivo.",
  },
  "sf.misp-r": {
    prompt:
      "Mispred resolve: o que younger ainda morre, por que freelist ainda restaura, e como frontend ainda redireciona no Dispositivo Vivo?",
    hint: "FLUSH = RESOLVE AND WRONG · Dispositivo Vivo.",
  },
  "sf.stlf": {
    prompt:
      "STLF: o que size ainda bloqueia, por que idade ainda ordena, e como CAM ainda busca no Dispositivo Vivo?",
    hint: "FWD = ADDR AND OLDER · Dispositivo Vivo.",
  },
  "sf.pfwd": {
    prompt:
      "Partial fwd: o que forward completo ainda vence, por que byte enables ainda importam, e como replay ainda retenta no Dispositivo Vivo?",
    hint: "STALL = OVERLAP AND PARTIAL · Dispositivo Vivo.",
  },
  "sf.memdep": {
    prompt:
      "Mem dep: o que predictor ainda afrouxa, por que violacao ainda flusha, e como idade ainda ordena no Dispositivo Vivo?",
    hint: "DEP = LOAD AND STORE · Dispositivo Vivo.",
  },
  "sf.ldq-f": {
    prompt:
      "LDQ full: o que STQ ainda difere, por que backpressure ainda chega no rename, e como retire ainda libera no Dispositivo Vivo?",
    hint: "STALL = ALLOC AND FULL · Dispositivo Vivo.",
  },
  "sf.preg": {
    prompt:
      "Phys reg: o que map table ainda atualiza, por que freelist ainda esgota, e como width ainda multiplica no Dispositivo Vivo?",
    hint: "PDEST = RENAME AND FREE · Dispositivo Vivo.",
  },
  "sf.fl-rec": {
    prompt:
      "Freelist: o que mispred ainda restaura, por que free especulativo ainda espera, e como checkpoint ainda snapshot no Dispositivo Vivo?",
    hint: "FREE = RETIRE AND OLD · Dispositivo Vivo.",
  },
  "sf.vipt-a": {
    prompt:
      "VIPT alias: o que index ainda compartilha, por que tag fisica ainda checa, e como coloring ainda previne no Dispositivo Vivo?",
    hint: "ALIAS = VTAG AND PTAG · Dispositivo Vivo.",
  },
  "sf.tlb-m": {
    prompt:
      "TLB miss: o que hit ainda pula, por que refill ainda preenche, e como shootdown ainda raceia no Dispositivo Vivo?",
    hint: "WALK = LOOKUP AND MISS · Dispositivo Vivo.",
  },
  "sf.pg-flt": {
    prompt:
      "Page fault: o que permissao ainda falha, por que handler ainda roda, e como resume ainda retenta no Dispositivo Vivo?",
    hint: "FAULT = WALK AND BAD · Dispositivo Vivo.",
  },
  "sf.fshare": {
    prompt:
      "False share: o que true sharing ainda difere, por que padding ainda ajuda, e como MESI ainda thrasha no Dispositivo Vivo?",
    hint: "BOUNCE = LINE AND CORE · Dispositivo Vivo.",
  },
  "sf.fillb": {
    prompt:
      "Fill buffer: o que MSHR ainda mergeia, por que cheio ainda estola, e como critical-word first ainda ajuda no Dispositivo Vivo?",
    hint: "FILL = MISS AND SLOT · Dispositivo Vivo.",
  },
  "sf.walloc": {
    prompt:
      "Write allocate: o que write-no-allocate ainda pula, por que RFO ainda emparelha, e como bandwidth ainda custa no Dispositivo Vivo?",
    hint: "ALLOC = STORE AND MISS · Dispositivo Vivo.",
  },
  "sf.pte-g": {
    prompt:
      "PTE G: o que ASID ainda flusha, por que kernel ainda marca G, e como fence full ainda derruba no Dispositivo Vivo?",
    hint: "KEEP = GLOBAL AND SFENCE · Dispositivo Vivo.",
  },
  "sf.excl-c": {
    prompt:
      "Exclusive cache: o que inclusive ainda duplica, por que capacidade ainda cresce, e como back-invalidate ainda dispara no Dispositivo Vivo?",
    hint: "EXCL = L1 AND L2 · Dispositivo Vivo.",
  },
  "sf.unreach": {
    prompt:
      "Unreach: o que coverage ainda perde, por que safe ainda mapeia, e como reset ainda evita no Dispositivo Vivo?",
    hint: "BAD = ENC AND NREACH · Dispositivo Vivo.",
  },
  "sf.dead-st": {
    prompt:
      "Dead state: o que livelock ainda difere, por que reset ainda escapa, e como analise ainda marca no Dispositivo Vivo?",
    hint: "DEAD = IN AND STUCK · Dispositivo Vivo.",
  },
  "sf.lock-in": {
    prompt:
      "Lock-in: o que sticky ainda significa, por que clear ainda precisa de reset, e como safe ainda recupera no Dispositivo Vivo?",
    hint: "LOCK = ERR AND HOLD · Dispositivo Vivo.",
  },
  "sf.cov-arc": {
    prompt:
      "Cov arc: o que coverage de estado ainda perde, por que stimulus ainda dirige, e como bugs ainda escondem no Dispositivo Vivo?",
    hint: "HIT = FROM AND TO · Dispositivo Vivo.",
  },
  "sf.oh-dec": {
    prompt:
      "Onehot decode: o que multi-hot ainda ilegal, por que binary ainda e mais denso, e como enable ainda gateia no Dispositivo Vivo?",
    hint: "OH = BIN AND EN · Dispositivo Vivo.",
  },
  "sf.def-x": {
    prompt:
      "Default X: o que X-prop ainda arrisca, por que full_case ainda mente, e como recovery ainda emparelha no Dispositivo Vivo?",
    hint: "GO = UNK AND SAFE · Dispositivo Vivo.",
  },
  "sf.min-h": {
    prompt:
      "Min Hamming: o que multi-bit ainda glitcha, por que Gray ainda ajuda, e como async ainda importa no Dispositivo Vivo?",
    hint: "D1 = A AND B · Dispositivo Vivo.",
  },
  "sf.sync-rel": {
    prompt:
      "Sync release: o que metastability ainda arrisca, por que assert ainda e async, e como chain ainda dobra no Dispositivo Vivo?",
    hint: "SYNC = ASYNC AND CLK · Dispositivo Vivo.",
  },
  "sf.mpie": {
    prompt:
      "MPIE: o que MRET ainda restaura, por que MIE ainda limpa, e como nested ainda empilha no Dispositivo Vivo?",
    hint: "SAVE = TRAP AND MIE · Dispositivo Vivo.",
  },
  "sf.spp": {
    prompt:
      "SPP: o que SRET ainda retorna, por que U/S ainda codificam, e como xPP ainda emparelha no Dispositivo Vivo?",
    hint: "SPP = TRAP AND PREV · Dispositivo Vivo.",
  },
  "sf.mpp": {
    prompt:
      "MPP: o que MRET ainda restaura, por que MPRV ainda le, e como mode ainda codifica no Dispositivo Vivo?",
    hint: "MPP = TRAP AND PREV · Dispositivo Vivo.",
  },
  "sf.mprv": {
    prompt:
      "MPRV: o que fetch ainda ignora, por que SUM ainda empilha, e como MRET ainda limpa no Dispositivo Vivo?",
    hint: "MPP = MPRV AND LOAD · Dispositivo Vivo.",
  },
  "sf.sum": {
    prompt:
      "SUM: o que S ainda faulta sem ele, por que MPRV ainda emparelha, e como PTE.U ainda marca no Dispositivo Vivo?",
    hint: "OK = SUM AND U · Dispositivo Vivo.",
  },
  "sf.tvm": {
    prompt:
      "TVM: o que SFENCE ainda trapa, por que hypervisor ainda usa, e como M ainda sobrescreve no Dispositivo Vivo?",
    hint: "TRAP = TVM AND SATP · Dispositivo Vivo.",
  },
  "sf.tsr": {
    prompt:
      "TSR: o que hypervisor ainda intercepta, por que TVM ainda emparelha, e como M ainda retorna no Dispositivo Vivo?",
    hint: "TRAP = TSR AND SRET · Dispositivo Vivo.",
  },
  "sf.arlen": {
    prompt:
      "ARLEN: o que beats ainda e LEN+1, por que RLAST ainda termina, e como narrow ainda empacota no Dispositivo Vivo?",
    hint: "HOLD = AR AND LEN · Dispositivo Vivo.",
  },
  "sf.awid": {
    prompt:
      "AWID: o que BID ainda espelha, por que reorder ainda precisa de IDs, e como outstanding ainda faz CAM no Dispositivo Vivo?",
    hint: "TAG = AW AND ID · Dispositivo Vivo.",
  },
  "sf.arid": {
    prompt:
      "ARID: o que RID ainda devolve, por que out-of-order ainda ordena, e como max outstanding ainda limita no Dispositivo Vivo?",
    hint: "TAG = AR AND ID · Dispositivo Vivo.",
  },
  "sf.axbrst": {
    prompt:
      "AxBURST: o que FIXED ainda segura, por que INCR ainda anda, e como WRAP ainda limita no Dispositivo Vivo?",
    hint: "OK = AX AND TYPE · Dispositivo Vivo.",
  },
  "sf.fixed-b": {
    prompt:
      "FIXED: o que FIFO ainda enche, por que INCR ainda difere, e como perifericos ainda usam no Dispositivo Vivo?",
    hint: "SAME = FIXED AND BEAT · Dispositivo Vivo.",
  },
  "sf.axlock": {
    prompt:
      "AxLOCK: o que monitor ainda rastreia, por que EXOKAY ainda retorna, e como sequence ainda emparelha no Dispositivo Vivo?",
    hint: "EX = AX AND LOCK · Dispositivo Vivo.",
  },
  "sf.qos-n": {
    prompt:
      "QoS narrow: o que starvation ainda precisa de aging, por que AxQOS ainda codifica, e como arbiter ainda escolhe no Dispositivo Vivo?",
    hint: "GO = HI AND WIN · Dispositivo Vivo.",
  },
  "sf.isi": {
    prompt:
      "ISI: o que dispersao ainda deixa cauda, por que DFE ainda cancela, e como run-length ainda piora no Dispositivo Vivo?",
    hint: "ISI = PREV AND CUR · Dispositivo Vivo.",
  },
  "sf.ring": {
    prompt:
      "Ringing: o que damping ainda mata, por que stub ainda ressoa, e como overshoot ainda emparelha no Dispositivo Vivo?",
    hint: "RING = EDGE AND LC · Dispositivo Vivo.",
  },
  "sf.over": {
    prompt:
      "Overshoot: o que undershoot ainda dualiza, por que clamp ainda salva, e como termination ainda casa no Dispositivo Vivo?",
    hint: "OS = FAST AND Z · Dispositivo Vivo.",
  },
  "sf.ber": {
    prompt:
      "BER: o que FEC ainda relaxa, por que bathtub ainda curva, e como mascara ainda gateia no Dispositivo Vivo?",
    hint: "OK = SNR AND EYE · Dispositivo Vivo.",
  },
  "sf.pjit": {
    prompt:
      "PJIT: o que RJ ainda randomiza, por que DJ ainda limita, e como CDR ainda rastreia no Dispositivo Vivo?",
    hint: "PJ = DATA AND EDGE · Dispositivo Vivo.",
  },
  "sf.xtalk": {
    prompt:
      "Xtalk: o que spacing ainda corta, por que odd-mode ainda difere, e como guard ainda blind no Dispositivo Vivo?",
    hint: "XT = AGG AND COUP · Dispositivo Vivo.",
  },
  "sf.sso": {
    prompt:
      "SSO: o que decap ainda segura, por que stagger ainda ajuda, e como return path ainda importa no Dispositivo Vivo?",
    hint: "BOUNCE = N AND L · Dispositivo Vivo.",
  },
  "sf.iq-w": {
    prompt:
      "IQ wake: o que broadcast ainda marca, por que ready ainda gateia issue, e como replay ainda limpa no Dispositivo Vivo?",
    hint: "RDY = SRC AND WAKE · Dispositivo Vivo.",
  },
  "sf.ldq-ord": {
    prompt:
      "LDQ order: o que store unknown ainda stall, por que age ainda ordena, e como kill ainda replay no Dispositivo Vivo?",
    hint: "OK = LD AND OLDER · Dispositivo Vivo.",
  },
  "sf.st-age": {
    prompt:
      "Store age: o que mais novo ainda perde, por que partial ainda bloqueia, e como CAM ainda varre no Dispositivo Vivo?",
    hint: "PICK = MATCH AND OLD · Dispositivo Vivo.",
  },
  "sf.wake-b": {
    prompt:
      "Wake bus: o que width ainda limita, por que tags fisicas ainda batem, e como late wake ainda replay no Dispositivo Vivo?",
    hint: "WAKE = TAG AND COMP · Dispositivo Vivo.",
  },
  "sf.sel-age": {
    prompt:
      "Age select: o que port ainda amarra, por que fairness ainda perde, e como back-to-back ainda encadeia no Dispositivo Vivo?",
    hint: "ISS = RDY AND OLD · Dispositivo Vivo.",
  },
  "sf.br-free": {
    prompt:
      "Br free: o que RAT ainda recupera, por que younger ainda free, e como checkpoint ainda empilha no Dispositivo Vivo?",
    hint: "FREE = MISP AND SNAP · Dispositivo Vivo.",
  },
  "sf.alu-p1": {
    prompt:
      "ALU p1: o que port0 ainda rouba, por que ready ainda espera, e como age ainda escolhe no Dispositivo Vivo?",
    hint: "ISS = RDY AND P1 · Dispositivo Vivo.",
  },
  "sf.tlb-sd": {
    prompt:
      "TLB shoot: o que global G ainda poupa, por que IPI ainda ordena, e como SFENCE ainda emparelha no Dispositivo Vivo?",
    hint: "DROP = SHOOT AND MATCH · Dispositivo Vivo.",
  },
  "sf.dir-inv": {
    prompt:
      "Dir inv: o que ack ainda junta, por que owner ainda upgrade, e como silent share ainda race no Dispositivo Vivo?",
    hint: "ACK = DIR AND INV · Dispositivo Vivo.",
  },

  "sf.way-p": {
    prompt:
      "Way pred: o que mispred ainda rescan, por que MRU ainda treina, e como set-assoc ainda limita no Dispositivo Vivo?",
    hint: "OK = PRED AND HIT · Dispositivo Vivo.",
  },
  "sf.nru": {
    prompt:
      "NRU: o que clock-hand ainda varre, por que ref ainda limpa, e como RRIP ainda difere no Dispositivo Vivo?",
    hint: "EVICT = REF AND VICT · Dispositivo Vivo.",
  },
  "sf.rrpv": {
    prompt:
      "RRPV: o que hit ainda promove, por que distant ainda insere, e como scan ainda acha max no Dispositivo Vivo?",
    hint: "EVICT = MAX AND MISS · Dispositivo Vivo.",
  },
  "sf.incl2": {
    prompt:
      "Incl L2: o que exclusive ainda difere, por que back-inv ainda filtra, e como vitima ainda cascateia no Dispositivo Vivo?",
    hint: "OK = L1 AND L2 · Dispositivo Vivo.",
  },
  "sf.mshr-m": {
    prompt:
      "MSHR merge: o que full ainda stall, por que critical-word ainda espalha, e como underfill ainda espera no Dispositivo Vivo?",
    hint: "MERGE = MISS AND SAME · Dispositivo Vivo.",
  },
  "sf.medeleg": {
    prompt:
      "MEDELEG: o que M ainda guarda, por que cause ainda indexa, e como STVEC ainda recebe no Dispositivo Vivo?",
    hint: "S = EXC AND DELEG · Dispositivo Vivo.",
  },
  "sf.mideleg": {
    prompt:
      "MIDELEG: o que MIE ainda gateia, por que SIP ainda fica pending, e como SIE ainda enable no Dispositivo Vivo?",
    hint: "S = IRQ AND DELEG · Dispositivo Vivo.",
  },
  "sf.stvec": {
    prompt:
      "STVEC: o que MODE ainda vetoriza, por que SEPC ainda salva, e como SRET ainda retorna no Dispositivo Vivo?",
    hint: "PC = BASE AND S · Dispositivo Vivo.",
  },
  "sf.sepc": {
    prompt:
      "SEPC: o que IALIGN ainda forca, por que SRET ainda restaura, e como nested ainda empilha no Dispositivo Vivo?",
    hint: "SAVE = TRAP AND PC · Dispositivo Vivo.",
  },
  "sf.scause": {
    prompt:
      "SCAUSE: o que bit de interrupt ainda seta, por que handler ainda faz branch, e como SEPC ainda emparelha no Dispositivo Vivo?",
    hint: "W = TRAP AND CODE · Dispositivo Vivo.",
  },
  "sf.sie": {
    prompt:
      "SIE: o que SPIE ainda salva, por que mideleg ainda filtra, e como sie CSR ainda mascara no Dispositivo Vivo?",
    hint: "TAKE = PEND AND SIE · Dispositivo Vivo.",
  },
  "sf.stval": {
    prompt:
      "STVAL: o que causes ainda zeram, por que mtval ainda e dual, e como page-fault ainda preenche no Dispositivo Vivo?",
    hint: "V = TRAP AND BAD · Dispositivo Vivo.",
  },
  "sf.or-red": {
    prompt:
      "OR-reduce: quando ANY e 0, como arvores mais largas ainda dobram, e onde zero-detect ainda usa NOR-reduce no Dispositivo Vivo?",
    hint: "ANY = A0 OR A1 · Dispositivo Vivo.",
  },
  "sf.full-sub": {
    prompt:
      "Full sub: escreva D e Bout, dual do full add, e onde ALUs ainda fazem A+~B+1 no Dispositivo Vivo?",
    hint: "XOR triplo para D; borrow de paths NOT-A · Dispositivo Vivo.",
  },

  "sf.static-0-hazard": {
    prompt:
      "O que é um hazard static-0? Como é dual do static-1 (POS vs SOP)? Nomeie a intuição de consenso dual que remove um 1 momentâneo enquanto F deveria ficar 0. O tecido do Dispositivo Vivo fica honesto — reconstrua nas lâmpadas após a mesa fechada.",
    hint: "0 estável, 1 breve na passagem de termos — cobertura dual · Dispositivo Vivo.",
  },

  "sf.branch-predict": {
    prompt:
      "Por que hazards de controle stallam ou flusham um pipeline? Como um preditor de desvio reduz o CPI médio, e o que você ainda paga num mispredict (redirect + bolha/flush)? Nomeie por que predição é profundidade de hazard de controle — não IPC mágico — no Dispositivo Vivo.",
    hint: "Acerto → menos bolhas; erro → redirect + custo de flush · Dispositivo Vivo.",
  },
};

/** Extra PT anchors so static desk answers in Portuguese still clear. */
const PT_KEY_PHRASES: Record<string, string[]> = {
  "sf.factory-crossroads": [
    "larga",
    "largo",
    "estampa",
    "stamp",
    "profunda",
    "profundo",
    "reúso",
    "reuso",
    "reuse",
    "peças",
    "pecas",
    "parts",
    "caminho crítico",
    "caminho critico",
    "critical path",
    "throughput",
    "tradeoff",
    "paralelo",
    "parallel",
  ],
  "sf.add-w4": [
    "ripple",
    "propagação",
    "propagacao",
    "cout",
    "vai-um",
    "cin",
    "carry",
    "vai um",
    "critical",
    "crítico",
    "critico",
    "path",
    "caminho",
    "cla",
    "lookahead",
    "width",
    "largura",
    "sum",
    "soma",
    "bit",
  ],
  "sf.add2": [
    "ripple",
    "propagação",
    "propagacao",
    "cout",
    "vai-um",
    "carry",
    "vai um",
    "half",
    "full",
  ],
  "sf.alu-or": [
    "xor",
    "ou exclusivo",
    "mux",
    "seleciona",
    "escolhe",
    "select",
    "alu",
    "logic",
    "op",
  ],
  "sf.alu-w4": [
    "slice",
    "fatia",
    "bit",
    "xor",
    "ou exclusivo",
    "mux",
    "seleciona",
    "escolhe",
    "reuse",
    "reuso",
    "control",
    "controle",
    "width",
    "largura",
    "op",
  ],
  "sf.alu-w8": [
    "width",
    "largura",
    "bus",
    "barramento",
    "vector",
    "vetor",
    "bit",
    "order",
    "ordem",
    "code",
    "código",
    "codigo",
    "xor",
    "ou exclusivo",
    "slice",
    "fatia",
    "op",
  ],
  "sf.and": [
    "ambas",
    "ambos",
    "os dois",
    "as duas",
    "and",
    "somente quando",
    "só quando",
    "so quando",
    "both",
  ],
  "sf.blink": [
    "não",
    "nao",
    "inverte",
    "inversor",
    "complemento",
    "complementa",
    "oposto",
    "oposta",
    "zero",
    "not",
    "invert",
    "complement",
    "opposite",
  ],
  "sf.branch-pc": [
    "mux",
    "seleciona",
    "escolhe",
    "taken",
    "tomado",
    "target",
    "alvo",
    "plus",
    "mais",
    "branch",
    "desvio",
    "stall",
    "parada",
    "bolha",
    "flush",
    "cpi",
    "next",
    "pc",
  ],
  "sf.cache-hit": [
    "tag",
    "valid",
    "válido",
    "valido",
    "compare",
    "miss",
    "falha",
    "hit",
    "acerto",
    "memory",
    "memória",
    "memoria",
    "line",
    "block",
    "write",
    "escrita",
    "escreve",
    "fetch",
    "busca",
    "index",
  ],
  "sf.cla-idea": [
    "generate",
    "gera",
    "propagate",
    "propaga",
    "parallel",
    "paralelo",
    "depth",
    "profundidade",
    "log",
    "ripple",
    "propagação",
    "propagacao",
    "carry",
    "vai-um",
    "vai um",
  ],
  "sf.cmos-inv": [
    "nmos",
    "pmos",
    "puxa",
    "zero",
    "inversora",
    "inversor",
    "complementar",
    "n-mos",
    "ground",
    "gnd",
    "invert",
    "complement",
    "pmos off",
    "off",
  ],
  "sf.cmos-nand": [
    "nand",
    "inversor",
    "and",
    "invert",
    "non-inverting",
    "not",
    "não",
    "nao",
    "inverte",
    "inverter",
    "complement",
  ],
  "sf.cmp-eq": [
    "igual",
    "iguais",
    "xnor",
    "xor",
    "ou exclusivo",
    "not",
    "não",
    "nao",
    "inverte",
    "inversor",
    "equal",
    "and",
    "ambas",
    "ambos",
    "bits",
    "same",
  ],
  "sf.cmp-gt": [
    "greater",
    "maior",
    "not",
    "não",
    "nao",
    "inverte",
    "inversor",
    "and",
    "ambas",
    "ambos",
    "msb",
    "equal",
    "unsigned",
    "sem sinal",
    "compare",
  ],
  "sf.code-and": [
    "código",
    "codigo",
    "função",
    "funcao",
    "portas",
    "three",
    "três",
    "tres",
    "two",
    "dois",
    "duas",
    "input",
    "entrada",
    "output",
    "saída",
    "saida",
  ],
  "sf.counter2": [
    "toggle",
    "alterna",
    "not",
    "não",
    "nao",
    "inverte",
    "inversor",
    "xor",
    "ou exclusivo",
    "register",
    "registrador",
    "reg",
    "state",
    "estado",
    "clock",
    "clk",
    "relógio",
    "relogio",
    "next",
    "edge",
    "borda",
  ],
  "sf.counter4": [
    "enable",
    "habilita",
    "toggle",
    "alterna",
    "chain",
    "cadeia",
    "and",
    "ambas",
    "ambos",
    "count",
    "clock",
    "clk",
    "relógio",
    "relogio",
  ],
  "sf.cpi-reflect": [
    "cpi",
    "stall",
    "parada",
    "bolha",
    "bubble",
    "load",
    "carga",
    "leitura",
    "forward",
    "adiantamento",
    "encaminha",
    "ideal",
    "1.2",
    "fraction",
    "fração",
    "fracao",
    "hazard",
    "risco",
    "use",
    "uso",
    "cannot",
  ],
  "sf.datapath1": [
    "fetch",
    "busca",
    "decode",
    "decodifica",
    "decod",
    "register",
    "registrador",
    "reg",
    "alu",
    "memory",
    "memória",
    "memoria",
    "writeback",
    "escrita",
    "clock",
    "clk",
    "relógio",
    "relogio",
    "critical",
    "crítico",
    "critico",
    "instruction",
    "instrução",
    "instrucao",
    "pc",
    "mem",
  ],
  "sf.dec24": [
    "decode",
    "decodifica",
    "decod",
    "one",
    "uma",
    "hot",
    "quente",
    "one-hot",
    "one hot",
    "minterm",
    "mintermo",
    "address",
    "endereço",
    "endereco",
    "and",
    "ambas",
    "ambos",
  ],
  "sf.edge-rise": [
    "delay",
    "atraso",
    "register",
    "registrador",
    "reg",
    "and",
    "ambas",
    "ambos",
    "not",
    "não",
    "nao",
    "inverte",
    "inversor",
    "pulse",
    "pulso",
    "edge",
    "borda",
    "prev",
    "anterior",
    "rising",
    "sample",
    "amostra",
  ],
  "sf.fp-order": [
    "sign",
    "sinal",
    "exponent",
    "expoente",
    "fraction",
    "fração",
    "fracao",
    "mantissa",
    "nan",
    "bias",
    "vies",
    "viés",
    "integer",
    "inteiro",
    "order",
    "ordem",
    "compare",
    "infinity",
  ],
  "sf.fsm-door": [
    "estado",
    "fsm",
    "transição",
    "transicao",
    "state",
    "memory",
    "memória",
    "memoria",
    "register",
    "registrador",
    "reg",
    "history",
    "previous",
    "sequential",
  ],
  "sf.fsm-toggle": [
    "toggle",
    "alterna",
    "estado",
    "xor",
    "ou exclusivo",
    "hold",
    "segura",
    "retenção",
    "retencao",
    "register",
    "registrador",
    "reg",
    "clock",
    "clk",
    "relógio",
    "relogio",
    "edge",
    "borda",
    "state",
    "loop",
  ],
  "sf.full-add": [
    "soma",
    "vai-um",
    "cin",
    "maioria",
    "xor",
    "ou exclusivo",
    "sum",
    "cout",
    "carry",
    "vai um",
    "majority",
    "half",
    "two",
    "dois",
    "duas",
    "and",
    "ambas",
    "ambos",
  ],
  "sf.gray2": [
    "gray",
    "grey",
    "cinza",
    "one",
    "uma",
    "bit",
    "change",
    "async",
    "assíncron",
    "assincron",
    "xor",
    "ou exclusivo",
  ],
  "sf.half-add": [
    "soma",
    "vai-um",
    "xor",
    "and",
    "ou exclusivo",
    "ambas",
    "ambos",
    "carry",
    "vai um",
    "sum",
  ],
  "sf.handshake": [
    "ready",
    "pronto",
    "valid",
    "válido",
    "valido",
    "transfer",
    "transferência",
    "transferencia",
    "and",
    "ambas",
    "ambos",
    "backpressure",
    "contra-pressão",
    "contrapressao",
    "stall",
    "parada",
    "bolha",
    "consumer",
    "consumidor",
    "producer",
    "produtor",
    "fire",
    "both",
    "unsafe",
  ],
  "sf.jk-ff": [
    "hold",
    "segura",
    "retenção",
    "retencao",
    "set",
    "liga",
    "seta",
    "reset",
    "zera",
    "reseta",
    "toggle",
    "alterna",
    "xor",
    "ou exclusivo",
    "fsm",
  ],
  "sf.kmap2": [
    "k-map",
    "kmap",
    "mapa-k",
    "mapa k",
    "group",
    "grupo",
    "agrupa",
    "adjacent",
    "adjacente",
    "minterm",
    "mintermo",
    "a+b",
    "simplify",
    "simplifica",
    "sop",
    "soma de produtos",
    "cover",
  ],
  "sf.mem-bit": [
    "mux",
    "seleciona",
    "escolhe",
    "hold",
    "segura",
    "retenção",
    "retencao",
    "din",
    "write",
    "escrita",
    "escreve",
    "register",
    "registrador",
    "reg",
    "edge",
    "borda",
    "memory",
    "memória",
    "memoria",
    "we",
  ],
  "sf.meta-sync": [
    "metastab",
    "metaestabilidade",
    "setup",
    "estabelecimento",
    "hold",
    "segura",
    "retenção",
    "retencao",
    "async",
    "assíncron",
    "assincron",
    "synchron",
    "sincron",
    "two",
    "dois",
    "duas",
    "flop",
    "flip-flop",
    "resol",
    "mtbf",
    "domain",
  ],
  "sf.mutex-light": [
    "one",
    "uma",
    "hot",
    "quente",
    "one-hot",
    "one hot",
    "mutex",
    "exclusão",
    "exclusao",
    "and",
    "ambas",
    "ambos",
    "xor",
    "ou exclusivo",
    "exactly",
    "exatamente",
    "multi",
    "múltipl",
    "multipl",
    "off",
    "safe",
  ],
  "sf.mux21": [
    "seleciona",
    "mux",
    "escolhe",
    "and",
    "ambas",
    "ambos",
    "not",
    "não",
    "nao",
    "inverte",
    "inversor",
    "select",
    "float",
    "cpu",
    "alu",
    "pc",
  ],
  "sf.or-static": [
    "qualquer",
    "uma",
    "both zero",
    "both",
    "zero",
    "ambos zero",
    "os dois zero",
    "both are 0",
    "are",
    "only when both",
    "only",
    "when",
    "de morgan",
    "morgan",
    "demorgan",
    "not and",
    "not",
    "não",
    "nao",
    "inverte",
    "inversor",
    "and",
    "ambas",
    "ambos",
    "nand of nots",
    "nand",
    "¬(¬a ∧ ¬b)",
    "~(~a & ~b)",
  ],
  "sf.path-synth": [
    "mux",
    "seleciona",
    "escolhe",
    "select",
    "setup",
    "estabelecimento",
    "clk-q",
    "period",
    "período",
    "periodo",
    "hazard",
    "risco",
    "load",
    "carga",
    "leitura",
    "forward",
    "adiantamento",
    "encaminha",
    "stall",
    "parada",
    "bolha",
    "bubble",
  ],
  "sf.pipe-hazard": [
    "load",
    "carga",
    "leitura",
    "use",
    "uso",
    "stall",
    "parada",
    "bolha",
    "bubble",
    "forward",
    "adiantamento",
    "encaminha",
    "hazard",
    "risco",
    "mem",
    "memória",
    "memoria",
    "branch",
    "desvio",
    "control",
    "controle",
    "data",
    "bypass",
  ],
  "sf.pla-sop": [
    "majority",
    "maioria",
    "sop",
    "soma de produtos",
    "pla",
    "product",
    "produto",
    "term",
    "termo",
    "and",
    "ambas",
    "ambos",
  ],
  "sf.pri-enc": [
    "priority",
    "prioridade",
    "valid",
    "válido",
    "valido",
    "request",
    "pedido",
    "requisição",
    "requisicao",
    "encode",
    "higher",
  ],
  "sf.reg-hold": [
    "hold",
    "segura",
    "we",
    "enable",
    "retenção",
    "retencao",
    "sample",
    "amostra",
    "edge",
    "borda",
    "clock",
    "clk",
    "relógio",
    "relogio",
    "stable",
    "estável",
    "estavel",
    "pipeline",
    "rising",
    "ignore",
  ],
  "sf.reg-w4": [
    "sel",
    "seleção",
    "selecao",
    "clock",
    "clk",
    "relógio",
    "relogio",
    "slot",
    "posição",
    "posicao",
    "read",
    "leitura",
    "write",
    "escrita",
    "escreve",
    "decode",
    "decodifica",
    "decod",
    "one",
    "uma",
    "hot",
    "quente",
    "one-hot",
    "one hot",
    "we",
  ],
  "sf.regfile2": [
    "sel",
    "seleção",
    "selecao",
    "two",
    "dois",
    "duas",
    "slot",
    "posição",
    "posicao",
    "write",
    "escrita",
    "escreve",
    "read",
    "leitura",
    "register",
    "registrador",
    "reg",
    "decode",
    "decodifica",
    "decod",
    "clock",
    "clk",
    "relógio",
    "relogio",
    "we",
  ],
  "sf.ring3": [
    "one",
    "uma",
    "hot",
    "quente",
    "one-hot",
    "one hot",
    "ring",
    "anel",
    "rotate",
    "rotaciona",
    "gira",
    "seed",
    "semente",
    "illegal",
    "ilegal",
    "multi",
    "múltipl",
    "multipl",
    "shift",
    "desloca",
    "deslocamento",
    "reset",
    "zera",
    "reseta",
  ],
  "sf.rom-lut": [
    "rom",
    "lut",
    "address",
    "endereço",
    "endereco",
    "xor",
    "ou exclusivo",
    "row",
    "fpga",
    "truth",
    "verdade",
    "table",
    "tabela",
  ],
  "sf.rv-explain": [
    "imem",
    "memória de instrução",
    "memoria de instrucao",
    "instruction",
    "instrução",
    "instrucao",
    "regfile",
    "banco",
    "registradores",
    "alu",
    "dmem",
    "memória de dados",
    "memoria de dados",
    "writeback",
    "escrita",
    "scaffold",
    "not",
    "não",
    "nao",
    "inverte",
    "inversor",
    "gate",
    "pc",
    "rd",
  ],
  "sf.rv32i-build": [
    "imem",
    "memória de instrução",
    "memoria de instrucao",
    "alu",
    "dmem",
    "memória de dados",
    "memoria de dados",
    "write",
    "escrita",
    "escreve",
    "stage",
    "sum",
    "soma",
    "pc",
  ],
  "sf.rv32i-sum": [
    "soma",
    "registrador",
    "add",
    "sum",
    "loop",
    "register",
    "reg",
    "write",
    "escrita",
    "escreve",
    "count",
    "six",
    "pc",
  ],
  "sf.seq-10": [
    "mealy",
    "moore",
    "prev",
    "anterior",
    "pattern",
    "padrão",
    "padrao",
    "state",
    "estado",
    "input",
    "entrada",
    "edge",
    "borda",
    "detect",
  ],
  "sf.setup-hold": [
    "period",
    "período",
    "periodo",
    "380",
    "420",
    "setup",
    "estabelecimento",
    "hold",
    "segura",
    "retenção",
    "retencao",
    "before",
    "antes",
    "stable",
    "estável",
    "estavel",
    "yes",
    "sim",
    "safe",
    "contamination",
    "300",
  ],
  "sf.setup-live": [
    "setup",
    "estabelecimento",
    "hold",
    "segura",
    "retenção",
    "retencao",
    "edge",
    "borda",
    "stable",
    "estável",
    "estavel",
    "clock",
    "clk",
    "relógio",
    "relogio",
    "capture",
    "captura",
    "corrupt",
    "window",
  ],
  "sf.shift-reg": [
    "shift",
    "desloca",
    "registrador",
    "deslocamento",
    "register",
    "reg",
    "series",
    "clock",
    "clk",
    "relógio",
    "relogio",
    "edge",
    "borda",
    "pipeline",
    "bit",
    "two",
    "dois",
    "duas",
  ],
  "sf.shift2": [
    "shift",
    "desloca",
    "deslocamento",
    "mux",
    "seleciona",
    "escolhe",
    "left",
    "esquerda",
    "zero",
    "alu",
    "fill",
  ],
  "sf.sr-nor": [
    "set",
    "liga",
    "seta",
    "reset",
    "zera",
    "reseta",
    "forbidden",
    "proibido",
    "inválido",
    "invalido",
    "invalid",
    "cross",
    "cruzado",
    "cruz",
    "nor",
    "hold",
    "segura",
    "retenção",
    "retencao",
    "memory",
    "memória",
    "memoria",
  ],
  "sf.timing-delay": [
    "atraso",
    "delay",
    "contaminação",
    "contaminacao",
    "prop",
    "old",
    "new",
    "race",
    "contamination",
    "hold",
    "segura",
    "retenção",
    "retencao",
    "timing",
    "not",
    "não",
    "nao",
    "inverte",
    "inversor",
    "instant",
  ],
  "sf.traffic": [
    "state",
    "estado",
    "decode",
    "decodifica",
    "decod",
    "one",
    "uma",
    "hot",
    "quente",
    "one-hot",
    "one hot",
    "green",
    "verde",
    "yellow",
    "amarelo",
    "red",
    "vermelho",
    "phase",
  ],
  "sf.uart-shift": [
    "shift",
    "desloca",
    "deslocamento",
    "sample",
    "amostra",
    "uart",
    "edge",
    "borda",
    "serial",
    "bit",
    "si",
  ],
  "sf.voltage": [
    "alto",
    "baixo",
    "limiar",
    "threshold",
    "inválido",
    "invalido",
    "valid 0",
    "valid",
    "válido",
    "valido",
    "0.4",
    "invalid",
    "2.0",
    "cannot",
    "noise margin",
    "noise",
    "margin",
    "vih",
    "voh",
    "3.5",
    "composition",
  ],
  "sf.x86-micro": [
    "variable",
    "variável",
    "variavel",
    "length",
    "comprimento",
    "prefix",
    "prefixo",
    "micro",
    "µop",
    "uop",
    "micro-op",
    "decode",
    "decodifica",
    "decod",
    "complex",
    "complexo",
    "stall",
    "parada",
    "bolha",
    "buffer",
    "tampão",
    "tampao",
    "cis",
  ],
};

export function blueprintKeyPhrases(
  id: string | null | undefined,
  locale: LocaleId,
  base: string[] | undefined | null,
): string[] {
  const b = Array.isArray(base) ? base.map(String) : [];
  if (locale !== "pt-BR" || !id) return b;
  const extra = PT_KEY_PHRASES[id] || [];
  // Union EN anchors + PT anchors (dedupe, keep order)
  const out: string[] = [];
  const seen = new Set<string>();
  for (const p of [...b, ...extra]) {
    const k = p.toLowerCase().trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(p);
  }
  return out;
}

function withBlueprintLiving(copy: BlueprintCopy, locale: LocaleId): BlueprintCopy {
  let prompt = copy.prompt || "";
  let hint = copy.hint || "";
  if (!prompt && !hint) return copy;
  const tag =
    locale === "pt-BR"
      ? "Dispositivo Vivo apagado de propósito nesta mesa fechada"
      : "Living Device dark on purpose on this closed-tool desk";
  const has =
    locale === "pt-BR"
      ? /Dispositivo Vivo/i.test(`${prompt} ${hint}`)
      : /Living Device/i.test(`${prompt} ${hint}`);
  if (!has) {
    // Prefer hint trailer so exam-style prompts stay short and contracts keep key phrases.
    if (hint) hint = `${hint.replace(/[.\s]+$/, "")}. ${tag}.`;
    else prompt = `${prompt.replace(/[.\s]+$/, "")} (${tag}.)`;
  }
  // MIT stranger: EXPLAIN/static desks lead with Law:/Lei: once on the prompt.
  if (prompt.length >= 20 && !/^(Law:|Lei:)/.test(prompt.trim())) {
    const teach =
      /truth|De Morgan|hazard|setup|hold|mux|ALU|CMOS|FSM|one-hot|Gray|timing|pipeline|predict|why|explain|rule|cover|K-map|noise|fanout|tri-state|open-drain|clk|edge|Living Device|Dispositivo Vivo|boolean|OR|AND|NOT|register|state/i.test(
        `${prompt} ${hint}`,
      );
    if (teach) prompt = locale === "pt-BR" ? `Lei: ${prompt}` : `Law: ${prompt}`;
  }
  const out: BlueprintCopy = { prompt };
  if (hint) out.hint = hint;
  return out;
}

function blueprintPiece(prompt: string, hint?: string): BlueprintCopy {
  const b: BlueprintCopy = { prompt };
  if (hint) b.hint = hint;
  return b;
}

export function blueprintCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base?: { prompt?: string; hint?: string } | null,
): BlueprintCopy {
  const b = blueprintPiece(base?.prompt ?? "", base?.hint);
  if (!id) return withBlueprintLiving(b, locale);
  if (locale === "pt-BR" && PT[id]) {
    const o = PT[id]!;
    return withBlueprintLiving(blueprintPiece(o.prompt || b.prompt, o.hint || b.hint), locale);
  }
  // EN path: prefer base mission prompt
  if (base?.prompt) return withBlueprintLiving(b, locale);
  if (PT[id]?.prompt)
    return withBlueprintLiving(blueprintPiece(PT[id]!.prompt, PT[id]!.hint), locale);
  return withBlueprintLiving(b, locale);
}

export function blueprintCopyCoverageIds(): string[] {
  return Object.keys(PT);
}
