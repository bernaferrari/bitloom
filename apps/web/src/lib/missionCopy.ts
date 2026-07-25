/** Locale overlays for mission teaching copy (full foundry spine). */
import type { LocaleId } from "./i18n";

export type MissionCopy = { title: string; desire: string; goal: string; blurb: string; reward?: string };

const PT: Record<string, MissionCopy> = {
  'sf.stall-tax': { title: 'Lâmpada de imposto de stall', desire: 'Cada hazard com bolha sobe o CPI — OR dos impostos no Dispositivo Vivo.', goal: 'EXTRA = LU ∨ BR', blurb: 'Imposto aditivo de hazard no Dispositivo Vivo.' },

  'sf.wb-mux': { title: 'Mux de writeback', desire: 'Depois de EX/MEM, um mux escolhe o que entra no banco — resultado da ALU ou dado da memória no Dispositivo Vivo.', goal: 'WD = MEMTOREG ? MEM : ALU  (writeback single-cycle)', blurb: 'Estágio WB como porta — MemToReg escolhe o dado de escrita no Dispositivo Vivo.' },

  'sf.or-cover': { title: 'OR cobre três 1s', desire: 'Três mintermos ON colapsam em um OR — sinta a cobertura simplificada no Dispositivo Vivo.', goal: 'Y = A ∨ B  (cobre AB∈{01,10,11}; apagado só em 00)', blurb: 'Payoff do K-map em portas — um OR no lugar de três mintermos no Dispositivo Vivo.' },

  'sf.two-ff': { title: 'Sync de dois flops', desire: 'Entrada assíncrona precisa de dois flops no mesmo clock antes de uso seguro — cadeia ASYNC→S1→SYNC no Dispositivo Vivo.', goal: 'Sincronizador 2-flop: S1←ASYNC, SYNC←S1 no posedge CLK compartilhado', blurb: 'Kit CDC — dois flops, um clock, amostra assíncrona mais segura no Dispositivo Vivo.' },

  'sf.tag-hit': { title: 'Lâmpada de hit de tag', desire: 'Linha de cache só serve se a tag casa e é válida — HIT no Dispositivo Vivo.', goal: 'HIT = TAG_EQ ∧ VALID  (hit direct-mapped)', blurb: 'Hit = match e presente — honestidade da hierarquia no Dispositivo Vivo.' },

  'sf.ready-valid': { title: 'Fogo ready/valid', desire: 'Dados só andam quando os dois lados concordam — VALID∧READY é o fogo no Dispositivo Vivo.', goal: 'FIRE = VALID ∧ READY  (transferência handshake)', blurb: 'Controle de fluxo sem FSM compartilhada — stalls estruturais no Dispositivo Vivo.' },

  'sf.blink': { title: 'Primeira luz', desire: 'Um botão deve fazer uma lâmpada fazer o oposto — olhe o Dispositivo Vivo.', goal: 'Y = NOT A', blurb: 'Ligue um inversor no LED. Sinta a causalidade no Dispositivo Vivo.' },
  'sf.and': { title: 'Ambos devem concordar', desire: 'A porta só abre quando as duas chaves giram — lâmpadas do Dispositivo Vivo impõem AND.', goal: 'Y = A AND B', blurb: 'Conjunção como regra que o Dispositivo Vivo sente.' },
  'sf.half-add': { title: 'Some dois bits', desire: 'O placar precisa de soma de 1 bit e vai-um — prove nos dois no Dispositivo Vivo.', goal: 'Soma = A⊕B, Carry/vai-um = A∧B', blurb: 'O átomo da ALU no Dispositivo Vivo.' },
  'sf.code-and': { title: 'Código é estrutura', desire: 'Pare de redesenhar a mesma regra — escreva a função uma vez; o Dispositivo Vivo ainda checa as lâmpadas.', goal: 'Bloco C-CODE com y = a and b, totalmente ligado', blurb: 'Portas seguem o texto; o Dispositivo Vivo é a honestidade.' },
  'sf.or-static': { title: 'Esqueleto: qualquer caminho', desire: 'Revisão de projeto — ferramentas offline. Aprove a política OR; o Dispositivo Vivo fica apagado de propósito.', goal: 'Raciocínio estático: Y = A OR B', blurb: 'Sem valores ao vivo. Prove que entendeu antes do estresse no Dispositivo Vivo.' },
  'sf.cmos-inv': { title: 'Abra o inversor', desire: 'O NOT é um chip selado — abra até a história do silício; Y no Dispositivo Vivo ainda é a lei.', goal: 'Inspecione CMOS INV: 2 FETs, caminhos complementares', blurb: 'Profundidade de dispositivo sob honestidade do Dispositivo Vivo.' },
  'sf.cmos-nand': { title: 'Quatro transistores', desire: 'NAND é o tijolo universal — nMOS em série e pMOS em paralelo; Y no Dispositivo Vivo só cai com ambas entradas 1.', goal: 'Explique a rede NAND2; Y=0 só quando ambas entradas são 1', blurb: 'CMOS universal sob o Dispositivo Vivo.' },
  'sf.voltage': { title: 'Válido ou não', desire: 'Sensores cospem tensões bagunçadas — quando um nível é 0/1 legal? O Dispositivo Vivo fica apagado nesta mesa fechada.', goal: 'Classifique níveis e composição sem a placa ao vivo', blurb: 'Digital é um contrato — depois o Dispositivo Vivo impõe ao vivo.' },
  'sf.fsm-door': { title: 'Lembre da porta', desire: 'A porta só abre depois do padrão secreto — história importa no estado do Dispositivo Vivo.', goal: 'Explique por que lógica combinacional não lembra sequência', blurb: 'Estado é o recurso que falta — o Dispositivo Vivo deve lembrar entre bordas.' },
  'sf.fsm-toggle': { title: 'Toggle no clock', desire: 'A cada enable de subida, o bit vira — estado é o Q anterior no Dispositivo Vivo.', goal: 'Monte T flip-flop: na borda CLK, Q ← T XOR Q; segura entre bordas', blurb: 'Menor FSM interessante nas bordas do Dispositivo Vivo.' },
  'sf.full-add': { title: 'Somador completo', desire: 'Três bits entram — soma e vai-um. A primeira fatia real da ALU no Dispositivo Vivo.', goal: 'Somador completo: Soma = A⊕B⊕Cin, Cout maioria', blurb: 'Aritmética viva nas lâmpadas do Dispositivo Vivo.' },
  'sf.cmp-eq': { title: 'Bits iguais', desire: 'EQ é 1 só quando A e B batem — confira Y no Dispositivo Vivo.', goal: 'Y = 1 sse A == B (XNOR)', blurb: 'Comparar aparece em todo branch — lâmpadas do Dispositivo Vivo.' },
  'sf.shift-reg': { title: 'Ande o bit', desire: 'A cada borda de subida o bit move D→Q0→Q1 — veja lâmpadas Q no Dispositivo Vivo.', goal: 'Shift de 2 bits: Q0 captura D, Q1 captura Q0 na borda de subida', blurb: 'Serial-in, base de SPI no Dispositivo Vivo.' },
  'sf.gate1-boss': { title: 'Chefe Gate 1', desire: 'NAND vivo primeiro (tabela-verdade no Dispositivo Vivo), depois final estático multi-hot offline na Mesa de esqueleto.', goal: 'Vivo: Y=NOT(A∧B). Depois final estático.', blurb: 'Vivo e depois estático no Chefe — MIT commit-then-verify no Dispositivo Vivo.' },
  'sf.mux21': { title: 'Escolha a trilha', desire: 'Duas pistas de dados, um seletor — leve o bit certo a Y no Dispositivo Vivo.', goal: 'MUX 2:1: Y=A se S=0, Y=B se S=1', blurb: 'O select é o coração do caminho de dados no Dispositivo Vivo.' },
  'sf.reg-hold': { title: 'Segure um bit', desire: 'Y deve lembrar D depois que CLK cai — combinacional sozinho esquece; Q no Dispositivo Vivo segura.', goal: 'Registrador na subida: Q captura D na subida, segura o resto', blurb: 'Memória é borda + hold no Dispositivo Vivo.' },
  'sf.timing-delay': { title: 'Não é instantâneo', desire: 'Um inversor de verdade demora — atraso de contaminação antes de Y mover no Dispositivo Vivo.', goal: 'Monte Y = NOT A e passe a sonda de delay (Y ainda antigo no primeiro sample)', blurb: 'Tempo faz parte da lei no Dispositivo Vivo.' },
  'sf.rv32i-sum': { title: 'Rode: soma no Core', desire: 'O computador de bolso precisa x5=1+2+3 — rode no core do Dispositivo Vivo, não no papel.', goal: 'Rode Soma 1..3 no Lab central até x5=6 (fábrica RV32I ok)', blurb: 'Lab central é execução real no Dispositivo Vivo.' },
  'sf.cpi-reflect': { title: 'CPI depois da bolha', desire: 'Você nomeou a pausa — agora ligue isso a ciclos por instrução.', goal: 'Relacione pausas de load-use ao CPI e uma mitigação', blurb: 'Desempenho honesto.' },
  'sf.rv-explain': { title: 'Explique seu eixo RV', desire: 'Você montou blocos — agora defenda o fluxo de dados em palavras.', goal: 'Explique PC→IMEM→RF→ALU→DMEM→WB e quando o regfile escreve', blurb: 'Explicação > screenshots.' },
  'sf.alu-w4': { title: 'Fatia ALU de 4 bits', desire: 'OP escolhe XOR vs OR num nibble — quatro bits, um controle.', goal: 'Y de 4 bits = OP ? (A|B) : (A^B)', blurb: 'Arco de largura: ALU 1-bit vira bus.' },
  'sf.add-w4': { title: 'Soma ripple de 4 bits', desire: 'Some dois nibbles — Sum e vai-um.', goal: 'A[3:0]+B[3:0] → S[3:0], Cout', blurb: 'Aritmética de largura — estenda o adder de 2 bits.' },
  'sf.reg-w4': { title: 'Banco de regs de 4 slots', desire: 'Dois bits de endereço escolhem qual de quatro células 1-bit ler/escrever.', goal: 'RF 4×1-bit: SEL1,SEL0 escolhem slot; WE+CLK escreve; Q lê', blurb: 'Banco de registradores em miniatura.' },
  'sf.alu-w8': { title: 'ALU de 8 bits (CODE)', desire: 'A mesma história de OP num byte — ainda um bit de controle.', goal: 'Y de 8 bits = OP ? (A|B) : (A^B) via CODE/bus', blurb: 'Cheque de transferência: largura é parâmetro.' },
  'sf.rv32i-build': { title: 'Monte o caminho de dados RV (esqueleto)', desire: 'Ligue o eixo PC→IMEM→RF→ALU→DMEM→WB no tecido do Dispositivo Vivo e depois Lab central Soma 1..3.', goal: 'Esqueleto PC→IMEM→banco de regs→ALU→DMEM→WB + Lab central', blurb: 'Datapath é máquina viva, não pôster.' },
  'sf.shift2': { title: 'Shift esquerdo de 2 bits', desire: 'S escolhe passar ou shift left (preenche zero).', goal: 'Y = S ? {A0,0} : {A1,A0}', blurb: 'Barrel minúsculo: mux em cada bit de saída.' },
  'sf.handshake': { title: 'Ready encontra valid', desire: 'Produtor e consumidor precisam de contrato — não só um fio.', goal: 'Explique transferência ready/valid e contrapressão', blurb: 'Estilo MIT de interfaces.' },
  'sf.gray2': { title: 'Caminhada Gray', desire: 'Conte 00→01→11→10→00 — um bit muda por borda.', goal: 'Contador Gray de 2 bits na borda de subida', blurb: 'Binário glitcha multi-bit; Gray é limpo.' },
  'sf.pla-sop': { title: 'PLA cobre maioria', desire: 'Três entradas — Y é 1 quando pelo menos duas são 1.', goal: 'Maioria: Y = AB + AC + BC (PLA/SOP ou CODE)', blurb: 'Pensamento ROM/PLA: enumere minterms.' },
  'sf.kmap2': { title: 'K-map dos OR-de-ANDs', desire: 'Quatro minterms querem menos portas — agrupe-os.', goal: 'Explique um agrupamento K-map de 2 variáveis que dá Y = A + B', blurb: 'MIT clássico de minimização.' },
  'sf.meta-sync': { title: 'Por que dois flops?', desire: 'Botão assíncrono num FF pode ficar metaestável — nomeie o conserto.', goal: 'Explique metaestabilidade e a ideia do sincronizador de dois flops', blurb: 'Domínios de clock honestos.' },
  'sf.fp-order': { title: 'Por que float compara diferente', desire: 'Ordem de magnitude inteira não é ordem IEEE — especialmente sinal e NaN.', goal: 'Explique papéis de sinal/expoente/fração e ordem', blurb: 'Honestidade de ponto flutuante.' },
  'sf.uart-shift': { title: 'Shift de amostra UART', desire: 'Cada amostra de baud empurra o próximo bit serial na cadeia.', goal: 'Shift de 3 bits: Q0←SI, Q1←Q0, Q2←Q1 na borda de subida', blurb: 'Transporte serial.' },
  'sf.regfile2': { title: 'Banco de regs de dois slots', desire: 'Escreva D no slot SEL; sempre leia o slot selecionado.', goal: 'RF 2×1-bit: WE+SEL+CLK escreve; Q lê SEL', blurb: 'Coração ID/WB de um core.' },
  'sf.mutex-light': { title: 'Verifique one-hot de lâmpadas', desire: 'Exatamente uma de G/Y/R pode estar acesa — marque SAFE.', goal: 'SAFE=1 sse exatamente uma lâmpada acesa (one-hot / mutex)', blurb: 'Monitor de segurança de FSM.' },
  'sf.datapath1': { title: 'Mapa de ciclo único', desire: 'Nomeie os estágios mesmo quando o clock é um longo ciclo.', goal: 'Mapeie trabalhos IF/ID/EX/MEM/WB numa máquina ciclo único', blurb: 'Antes do pipeline.' },
  'sf.branch-pc': { title: 'Mux de Próx.-PC', desire: 'Branch tomado manda PC ao alvo; senão queda contínua.', goal: 'NEXT = TAKEN ? TGT : PC4  (raiz do risco de controle)', blurb: 'O mux que todo core esconde.' },
    'sf.load-use-stall': { title: 'Pause o load-use', desire: 'Forward não salva load ainda em MEM — congele o pipe um ciclo no Dispositivo Vivo.', goal: 'BUBBLE = LOAD ∧ USE  (interlock load-use)', blurb: 'Quando forward não basta — a taxa de um ciclo no Dispositivo Vivo.' },
  'sf.forward-mux': { title: 'Encaminhe o resultado', desire: 'EX tem o valor novo antes do WB — encaminhe ou a próxima instrução lê estado velho no Dispositivo Vivo.', goal: 'Y = FWD ? EX : RF  (mux de forward de risco de dados)', blurb: 'Bypass antes do writeback — o conserto de data-hazard que você liga no Dispositivo Vivo.' },

  'sf.alu-or': { title: 'ALU: XOR ou OR', desire: 'Mesma lei OP em todo caminho — XOR vs OR sob select; Y no Dispositivo Vivo deve bater.', goal: 'Y = (A XOR B) se OP=0, Y = (A OR B) se OP=1', blurb: 'Honestidade de fatia ALU no Dispositivo Vivo.' },
  'sf.cache-hit': { title: 'Hit ou miss?', desire: 'A CPU pediu um endereço — a linha bateu?', goal: 'Explique compare de tag, bit valid e o que um miss deve fazer', blurb: 'Cache é memória com política.' },
  'sf.counter4': { title: 'Contagem de 4 bits', desire: 'Um nibble anda 0→7 em bordas sucessivas — tempo binário.', goal: 'Up-counter 4 bits Q3..Q0: 0000→0001→…→0111 nas bordas de subida', blurb: 'Ripple no tempo.' },
  'sf.add2': { title: 'Soma ripple de 2 bits', desire: 'Some dois números de 2 bits — Sum e vai-um.', goal: 'A1A0 + B1B0 → S1S0, Cout (ripple)', blurb: 'Eixo aritmética antes do CLA.' },
  'sf.mem-bit': { title: 'Bit com habilitação de escrita', desire: 'Guarde um bit quando WE=1; segure quando WE=0.', goal: 'Load na borda de subida se WE=1: D=(WE∧D_in)∨(¬WE∧Q)', blurb: 'Célula de regfile — a verdade do hold.' },
  'sf.path-synth': { title: 'Revisão de síntese de caminho', desire: 'Antes de sair do caminho — prove que liga os pontos.', goal: 'Explique select da ALU, uma restrição de timing e um risco de pipeline', blurb: 'Checagem de transferência do caminho.' },
  'sf.ring3': { title: 'Anel de três', desire: 'Um token aceso anda Q0→Q1→Q2→Q0 a cada borda.', goal: 'Anel 3 bits: one-hot rotaciona na borda de subida (semente 100)', blurb: 'Timing e sequência.' },
  'sf.cla-idea': { title: 'Lookahead vs ripple', desire: 'Carry ripple é simples — e lento. Nomeie a ideia mais rápida.', goal: 'Explique generate/propagate e por que CLA encurta o caminho crítico', blurb: 'Aritmética com pressa.' },
  'sf.jk-ff': { title: 'Flip-flop JK', desire: 'Uma célula que seta, reseta, segura ou alterna no clock.', goal: 'Monte JK: D=(J∧¬Q)∨(¬K∧Q), captura na borda de subida', blurb: 'O FF universal com borda.' },
  'sf.dec24': { title: 'Decode 2-para-4', desire: 'Endereço AB acende exatamente uma de quatro linhas.', goal: 'Y0=¬A¬B, Y1=A¬B, Y2=¬A B, Y3=A B', blurb: 'Chip select de memória começa num decoder.' },
  'sf.pri-enc': { title: 'Encode de prioridade', desire: 'Dois pedidos — A vence B. Reporte qual linha e se há pedido.', goal: 'Y1=A, Y0=¬A∧B, V=A∨B (A tem prioridade)', blurb: 'Interrupts em miniatura.' },
  'sf.sr-nor': { title: 'Latch SR NOR', desire: 'Set e reset de um bit com NORs cruzados — sem borda de clock.', goal: 'SR NOR: S seta Q, R reseta Q, 00 segura (evite 11)', blurb: 'A memória mais simples.' },
  'sf.cmp-gt': { title: 'Maior que', desire: 'GT é 1 só quando A é 1 e B é 0.', goal: 'Y = A ∧ ¬B (1-bit A>B)', blurb: 'Magnitude unsigned — primo da flag da ALU.' },
  'sf.setup-live': { title: 'Janela de captura', desire: 'Dados prontos antes da borda — depois Q segura mesmo se D mexer com CLK alto.', goal: 'Captura na subida: Q segue D só na subida', blurb: 'Setup/hold ao vivo.' },
  'sf.edge-rise': { title: 'Borda de subida', desire: 'Um pulso de um ciclo quando A sobe — não enquanto A fica alto.', goal: 'Detector Mealy de subida: Y = A ∧ ¬Q onde Q é A atrasado uma borda de subida', blurb: 'Borda ≠ nível.' },
  'sf.traffic': { title: 'Fases do semáforo', desire: 'Nunca dois verdes — decode one-hot do contador nas lâmpadas do Dispositivo Vivo.', goal: 'De Q1Q0: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1 (lâmpadas one-hot)', blurb: 'História mutex light no Dispositivo Vivo.' },
  'sf.seq-10': { title: 'Pegue o 10', desire: 'Destrave só depois dos bits 1 então 0 — história decide Y.', goal: 'Detector Mealy: Y=1 quando A anterior era 1 e A atual é 0', blurb: 'Menor reconhecedor de sequência.' },
  'sf.rom-lut': { title: 'Lookup ROM', desire: 'Uma tabelinha mapeia endereço AB em dado Y — memória de função pura.', goal: 'CODE ROM: Y = A XOR B (lookup 01 e 10 são 1)', blurb: 'Memória sem estado de escrita.' },
  'sf.counter2': { title: 'Conte as bordas', desire: 'Cada borda de subida avança uma contagem binária de 2 bits.', goal: 'Up-counter 2 bits: 00→01→10→11→00 em bordas de subida sucessivas', blurb: 'O heartbeat digital.' },
  'sf.alu-bit': { title: 'Fatia de bit da ALU', desire: 'Um bit da máquina: soma ou passa B, escolhido por OP.', goal: 'Y = A XOR B se OP=0 (bit SOMA), Y = B se OP=1 (passa)', blurb: 'Átomo do caminho de dados.' },
  'sf.setup-hold': { title: 'Contrato setup & hold', desire: 'Mesa de timing — período ≥ clk-q + lógica + setup; o Dispositivo Vivo fica apagado até sair da ferramenta fechada.', goal: 'Explique setup/hold e um período legal sem a placa ao vivo', blurb: 'Timing de ferramenta fechada, depois bordas no Dispositivo Vivo.' },
  'sf.pipe-hazard': { title: 'Por que a bolha?', desire: 'Pipe5 rodou load-use e o CPI subiu — nomeie a pausa no Dispositivo Vivo.', goal: 'Explique o risco load-use e por que bolha/encaminhamento.', blurb: 'Honestidade de pipeline: riscos custam tempo real no Dispositivo Vivo.' },
  'sf.rv-decode': { title: 'Trilhas de opcode RV', desire: 'Dois bits funct escolhem ops estilo ADD vs OR numa fatia toy.', goal: 'Y = A XOR B se S=0, Y = A OR B se S=1', blurb: 'Path RISC-V — decode vira mux.' },
  'sf.x86-micro': { title: 'Mentalidade micro-op', desire: 'x86 parece complexo — quebre CISC em ops simples.', goal: 'Explique por que decode de comprimento variável precisa de mais estado que RV 32-bit fixo', blurb: 'Contraste ISA honesto.' },
  'sf.tri-state': { title: 'Blueprint: dirigido ou flutuante', desire: 'Um barramento compartilhado precisa de disciplina de enable — nomeie Z vs briga no Dispositivo Vivo.', goal: 'Lei: enable tri-state dirige 0/1; desligado flutua Z — dois drivers brigam como X no Dispositivo Vivo.', blurb: 'Lei: tri-state e enable de barramento são contratos de composição no Dispositivo Vivo.', reward: 'Disciplina tri-state cristaliza' },
  'sf.open-drain': { title: 'Blueprint: wired-AND com pull-up', desire: 'Open-drain multi-drop precisa de pull-up — nomeie idle e lows no Dispositivo Vivo.', goal: 'Lei: open-drain afunda 0; idle precisa de pull-up em 1 — wired-AND no Dispositivo Vivo.', blurb: 'Lei: open-drain + pull-up é composição de linha compartilhada no Dispositivo Vivo.', reward: 'Pull-up open-drain cristaliza' },
  'sf.static-hazard': { title: 'Blueprint: glitch static-1', desire: 'Um 0 momentâneo enquanto a função deveria ficar 1 — nomeie o hazard static-1 no Dispositivo Vivo.', goal: 'Lei: hazard static-1 é 0 momentâneo na troca de entrada enquanto F deveria ficar 1 — cubra consenso no Dispositivo Vivo.', blurb: 'Lei: hazards static-1 e dinâmicos são reais no Dispositivo Vivo mesmo com tabela-verdade certa.', reward: 'Hazard static-1 cristaliza' },
  'sf.noise-fanout': { title: 'Blueprint: margens e fanout', desire: 'Alto/baixo válido é contrato — nomeie margens de ruído e carga de fanout no Dispositivo Vivo.', goal: 'Lei: margens de ruído (VOH−VIH, VIL−VOL) e fanout limitam composição legal no Dispositivo Vivo.', blurb: 'Lei: margem de ruído e fanout decidem se módulos podem conectar no Dispositivo Vivo.', reward: 'Margem de ruído + fanout cristalizam' },
  'sf.dynamic-hazard': { title: 'Blueprint: hazard dinâmico', desire: 'Um blip 0→1→0 enquanto F deveria ficar 0 — nomeie o hazard dinâmico no Dispositivo Vivo.', goal: 'Lei: hazard dinâmico é pulso oposto momentâneo na troca multi-entrada enquanto F deveria ficar estável no Dispositivo Vivo.', blurb: 'Lei: hazards dinâmicos vêm de corridas multi-caminho no Dispositivo Vivo.', reward: 'Hazard dinâmico cristaliza' },
  'sf.mealy-moore': { title: 'Blueprint: Mealy vs Moore', desire: 'Saídas que dependem de entrada+estado vs só estado — nomeie Mealy vs Moore no Dispositivo Vivo.', goal: 'Lei: Mealy Y=f(estado,entrada); Moore Y=f(estado) — tradeoffs de timing/glitch no Dispositivo Vivo.', blurb: 'Lei: Mealy vs Moore é contrato de timing de saída em FSMs do Dispositivo Vivo.', reward: 'Mealy/Moore cristaliza' },

  'sf.priority-encoder': { title: 'Blueprint: priority encoder', desire: 'Vários requests high — nomeie quem vence e o que valid significa no Dispositivo Vivo.', goal: 'Lei: priority encoder reporta o maior índice ativo; valid é 0 só quando todos os inputs são 0 no Dispositivo Vivo.', blurb: 'Lei: priority é profundidade de arbitragem, não um encoder binário simples no Dispositivo Vivo.', reward: 'Priority encoder cristaliza' },
  'sf.mag-compare': { title: 'Blueprint: compare de magnitude', desire: 'A>B / A=B / A<B em cascata do MSB — nomeie compare de magnitude no Dispositivo Vivo.', goal: 'Lei: compare de magnitude cascateia MSB-first; equality AND dos equals enquanto GT/LT congelam na primeira diferença no Dispositivo Vivo.', blurb: 'Lei: cascata de comparador é profundidade aritmética sem subtrator completo no Dispositivo Vivo.', reward: 'Compare de magnitude cristaliza' },
  'sf.johnson-ring': { title: 'Blueprint: Johnson e ring', desire: 'Walking ones vs códigos twisted-ring — nomeie contadores ring e Johnson no Dispositivo Vivo.', goal: 'Lei: ring anda one-hot; Johnson twisted-ring anda ~2n estados com n flops — códigos ilegais ainda precisam de recovery no Dispositivo Vivo.', blurb: 'Lei: ring/Johnson são códigos sequenciais com dever de estado ilegal no Dispositivo Vivo.', reward: 'Johnson/ring cristaliza' },
  'sf.schmitt-pull': { title: 'Blueprint: Schmitt e pulls', desire: 'Bordas lentas e nets flutuantes — nomeie histerese e resistores de pull no Dispositivo Vivo.', goal: 'Lei: histerese Schmitt limpa bordas lentas/ruídosas; pull-up/down define idle quando drivers vão a Z no Dispositivo Vivo.', blurb: 'Lei: histerese + pulls são seguro de composição nos pinos do Dispositivo Vivo.', reward: 'Schmitt/pull cristaliza' },
  'sf.async-fifo': { title: 'Blueprint: ponteiros async FIFO', desire: 'Cruzar domínios de clock sem corromper full/empty — nomeie ponteiros Gray no Dispositivo Vivo.', goal: 'Lei: async FIFO cruza domínios com ponteiros Gray + sync multi-flop; full/empty ainda precisa de ponteiros sincronizados no Dispositivo Vivo.', blurb: 'Lei: Gray + sync é profundidade CDC para buffers elásticos no Dispositivo Vivo.', reward: 'Async FIFO cristaliza' },
  'sf.timing-diagram': { title: 'Blueprint: diagrama de timing', desire: 'Leia uma wave: setup antes da borda, hold depois — nomeie as janelas no Dispositivo Vivo.', goal: 'Lei: setup é data estável antes da borda ativa; hold é data estável depois — ambos medidos em diagramas de timing do Dispositivo Vivo.', blurb: 'Lei: diagramas de timing tornam janelas setup/hold legíveis no Dispositivo Vivo.', reward: 'Diagrama de timing cristaliza' },
  'sf.endian-align': { title: 'Blueprint: endian e align', desire: 'Qual byte fica no endereço baixo, e quando um load é ilegal — nomeie endian/align no Dispositivo Vivo.', goal: 'Lei: little-endian guarda o byte menos significativo no endereço mais baixo; alignment faults trap acessos unaligned que a ISA proíbe no Dispositivo Vivo.', blurb: 'Lei: endianness e alignment são contratos de memory map no Dispositivo Vivo.', reward: 'Endian/align cristaliza' },
  'sf.booth-float': { title: 'Blueprint: Booth e float', desire: 'Multiply mais rápido e números reais — nomeie recodificação Booth e campos IEEE-754 no Dispositivo Vivo.', goal: 'Lei: Booth recoda runs de 0/1 no multiply; IEEE-754 empacota sign/exponent/mantissa com expoentes com bias no Dispositivo Vivo.', blurb: 'Lei: Booth e IEEE-754 são profundidade de transferência aritmética no Dispositivo Vivo.', reward: 'Booth/float cristaliza' },

  'sf.debounce-sync': { title: 'Blueprint: debounce e sync', desire: 'Botões com bounce e pinos async — nomeie debounce e two-flop sync no Dispositivo Vivo.', goal: 'Lei: debounce filtra bounce mecânico no tempo; um sincronizador de dois flops ainda amostra inputs async antes do fanout no Dispositivo Vivo.', blurb: 'Lei: bounce e metastability são modos de falha diferentes nos pinos do Dispositivo Vivo.', reward: 'Debounce/sync cristaliza' },
  'sf.uart-pwm': { title: 'Blueprint: UART e PWM', desire: 'Bytes seriais e potência por duty — nomeie framing UART e PWM no Dispositivo Vivo.', goal: 'Lei: UART emoldura start/data/stop num baud combinado; duty cycle de PWM define energia média nos pinos do Dispositivo Vivo.', blurb: 'Lei: framing e duty cycle são contratos de I/O temporizado no Dispositivo Vivo.', reward: 'UART/PWM cristaliza' },
  'sf.spi-i2c': { title: 'Blueprint: SPI e I2C', desire: 'Barramentos de placa além de UART — nomeie modos SPI e start/ACK I2C no Dispositivo Vivo.', goal: 'Lei: SPI CPOL/CPHA escolhem bordas de sample e CS seleciona slaves; start I2C é SDA↓ com SCL high e ACK é o 9º bit no Dispositivo Vivo.', blurb: 'Lei: SPI e I2C são contratos de composição multi-drop no Dispositivo Vivo.', reward: 'SPI/I2C cristaliza' },
  'sf.lfsr-crc': { title: 'Blueprint: LFSR e CRC', desire: 'Bits pseudo-aleatórios e CRC serial — nomeie taps de LFSR no Dispositivo Vivo.', goal: 'Lei: um LFSR faz XOR de taps numa cadeia de shift para PRBS; a mesma estrutura ainda dobra o remainder de um CRC serial no Dispositivo Vivo.', blurb: 'Lei: feedback linear é compartilhado entre PRBS e CRC no Dispositivo Vivo.', reward: 'LFSR/CRC cristaliza' },
  'sf.onehot-encode': { title: 'Blueprint: encoding one-hot', desire: 'Bits de estado vs simplicidade de next-state — nomeie one-hot vs binary no Dispositivo Vivo.', goal: 'Lei: one-hot usa um flop por estado e next-state simples; binary empacota log2 estados mas decode mais denso — códigos ilegais ainda precisam de recovery no Dispositivo Vivo.', blurb: 'Lei: encoding é trade de custo de FSM no Dispositivo Vivo, não almoço grátis.', reward: 'One-hot cristaliza' },
  'sf.barrel-shifter': { title: 'Blueprint: barrel shifter', desire: 'Qualquer deslocamento num ciclo — nomeie barrel em profundidade log no Dispositivo Vivo.', goal: 'Lei: barrel shifter é árvore de mux em profundidade log para shift/rotate; rotate reinsere bits que shift lógico descarta no Dispositivo Vivo.', blurb: 'Lei: profundidade barrel é custo combinacional do datapath no Dispositivo Vivo.', reward: 'Barrel shifter cristaliza' },
  'sf.mmio-trap': { title: 'Blueprint: MMIO e traps', desire: 'Devices no mapa de endereços — nomeie MMIO, IVT e traps de syscall no Dispositivo Vivo.', goal: 'Lei: MMIO mapeia regs de controle no espaço load/store; IVT indexa handlers; syscall/trap ainda troca privilégio no Dispositivo Vivo.', blurb: 'Lei: MMIO e traps são a borda visível ao SO do datapath no Dispositivo Vivo.', reward: 'MMIO/trap cristaliza' },
  'sf.cache-write-tlb': { title: 'Blueprint: write de cache e TLB', desire: 'Stores e endereços virtuais — nomeie políticas de write e walks de TLB no Dispositivo Vivo.', goal: 'Lei: write-through atualiza memória a cada store; write-back precisa de dirty bits; miss de TLB ainda faz walk de page tables antes do acesso aos dados no Dispositivo Vivo.', blurb: 'Lei: política de write e tradução são custos de primeira ordem do memory system no Dispositivo Vivo.', reward: 'Cache-write/TLB cristaliza' },
  'sf.microcode-stack': { title: 'Blueprint: microcode e stack', desire: 'Controle irregular e calls — nomeie sequenciamento microcode e bases de stack/ABI no Dispositivo Vivo.', goal: 'Lei: microcode sequencia ops multi-cycle a partir de um microstore; stack frames ainda salvam return address e regs callee-saved por ABI no Dispositivo Vivo.', blurb: 'Lei: microcode e calling convention são profundidade do plano de controle no Dispositivo Vivo.', reward: 'Microcode/stack cristaliza' },

  'sf.vga-ps2': { title: 'Blueprint: VGA e PS/2', desire: 'Timing de display e teclados — nomeie sync VGA e frames PS/2 no Dispositivo Vivo.', goal: 'Lei: VGA precisa de hsync/vsync no blanking porch; PS/2 open-drain clock/data emoldura scan codes e o host pode inibir segurando clock low no Dispositivo Vivo.', blurb: 'Lei: frames de I/O temporizado são contratos sequenciais nos pinos do Dispositivo Vivo.', reward: 'VGA/PS2 cristaliza' },
  'sf.reset-cdc': { title: 'Blueprint: reset e CDC', desire: 'Bring-up seguro entre clocks — nomeie reset sync e CDC no Dispositivo Vivo.', goal: 'Lei: assert async / deassert sync precisa de sincronizador de reset; CDC ainda usa handshake, Gray ou FIFO dual-clock — nunca crossing multi-bit cru no Dispositivo Vivo.', blurb: 'Lei: reset e clock-domain crossing são contratos de confiabilidade no Dispositivo Vivo.', reward: 'Reset/CDC cristaliza' },
  'sf.sync-fifo-arb': { title: 'Blueprint: sync FIFO e arbiter', desire: 'Buffers elásticos e recursos compartilhados — nomeie sync FIFO e arbitragem no Dispositivo Vivo.', goal: 'Lei: FIFO same-clock é wrap de ponteiros + full/empty; um arbiter concede um master com priority ou fairness — grants ainda respeitam ready/valid no Dispositivo Vivo.', blurb: 'Lei: buffering e arbitragem são controle de interconnect no Dispositivo Vivo.', reward: 'Sync-FIFO/arbiter cristaliza' },
  'sf.ecc-hamming': { title: 'Blueprint: ECC Hamming', desire: 'Soft errors em memória — nomeie SECDED Hamming no Dispositivo Vivo.', goal: 'Lei: bits de paridade Hamming localizam erro de um bit; SECDED adiciona paridade overall para detectar erros duplos no Dispositivo Vivo.', blurb: 'Lei: ECC é profundidade de confiabilidade de memória no Dispositivo Vivo, não decoração opcional.', reward: 'ECC Hamming cristaliza' },
  'sf.hazard-forward': { title: 'Blueprint: hazard e forward', desire: 'Correção de pipeline sob dependência — nomeie detect, stall e forward no Dispositivo Vivo.', goal: 'Lei: hazard detect compara nomes de registradores entre estágios; muxes de forwarding alimentam resultados EXE cedo; load-use ainda faz stall quando o dado não está pronto no Dispositivo Vivo.', blurb: 'Lei: detect + forward + stall é a tríade de correção de pipeline no Dispositivo Vivo.', reward: 'Hazard/forward cristaliza' },
  'sf.dma-bus': { title: 'Blueprint: DMA e bus', desire: 'Moves em bloco sem a CPU por word — nomeie DMA e papéis simples de bus no Dispositivo Vivo.', goal: 'Lei: engines DMA masteram o bus para transfers em bloco enquanto a CPU continua; protocolos de bus ainda definem fases request/grant/address/data no Dispositivo Vivo.', blurb: 'Lei: DMA é profundidade de throughput de sistema no Dispositivo Vivo, não um memcpy mágico.', reward: 'DMA/bus cristaliza' },
  'sf.pll-adc': { title: 'Blueprint: PLL e ADC', desire: 'Clocks a partir de crystals e números a partir de volts — nomeie lock de PLL e sampling de ADC no Dispositivo Vivo.', goal: 'Lei: um PLL trava fase/frequência com PFD+filter+VCO; um ADC amostra com resolução/taxa finitas e ainda precisa de filtro anti-alias no Dispositivo Vivo.', blurb: 'Lei: geração de clock e conversão ficam sob a abstração digital no Dispositivo Vivo.', reward: 'PLL/ADC cristaliza' },
  'sf.scoreboard-csr': { title: 'Blueprint: scoreboard e CSR', desire: 'Ops in-flight e estado de máquina — nomeie tracking de scoreboard e CSRs no Dispositivo Vivo.', goal: 'Lei: um scoreboard rastreia ops in-flight e faz stall de issue em hazards; CSRs guardam estado privilegiado que a ISA ainda expõe no Dispositivo Vivo.', blurb: 'Lei: scoreboards e CSRs são profundidade de estado de controle no Dispositivo Vivo.', reward: 'Scoreboard/CSR cristaliza' },

  'sf.jtag-scan': { title: 'Blueprint: JTAG e scan', desire: 'Acesso de teste da placa — nomeie portas JTAG e scan chains no Dispositivo Vivo.', goal: 'Lei: JTAG TAP usa TCK/TMS/TDI/TDO; scan chains deslocam estado para ATPG — modo teste ainda não pode quebrar lâmpadas da missão no Dispositivo Vivo.', blurb: 'Lei: DFT é profundidade de observabilidade/controlabilidade no Dispositivo Vivo, não decoração opcional.', reward: 'JTAG/scan cristaliza' },
  'sf.clock-power-gate': { title: 'Blueprint: clock e power gate', desire: 'Pare toggles inúteis — nomeie clock gating e power gating no Dispositivo Vivo.', goal: 'Lei: clock gates matam toggles espúrios em domínios idle; power gates cortam leakage com tradeoffs de retention/isolation — ambos ainda precisam de controle sem glitch no Dispositivo Vivo.', blurb: 'Lei: gating é profundidade de energia sob a abstração digital no Dispositivo Vivo.', reward: 'Clock/power gate cristaliza' },
  'sf.atomics-lrsc': { title: 'Blueprint: atomics e LR/SC', desire: 'Corridas de shared-memory — nomeie RMWs atômicos e LR/SC no Dispositivo Vivo.', goal: 'Lei: ops RMW atômicas parecem indivisíveis aos observadores; LR/SC reserva uma linha e falha store-conditional em writes intervenientes — progresso ainda precisa de caminho justo no Dispositivo Vivo.', blurb: 'Lei: atomics são profundidade de correção concorrente na memória do Dispositivo Vivo.', reward: 'Atomics/LRSC cristaliza' },
  'sf.mesi-coherence': { title: 'Blueprint: coerência MESI', desire: 'Verdade multi-cache — nomeie estados MESI e upgrades de bus no Dispositivo Vivo.', goal: 'Lei: MESI rastreia Modified/Exclusive/Shared/Invalid; stores fazem upgrade via txs de bus para só existir uma cópia Modified — hits stale silenciosos são proibidos no Dispositivo Vivo.', blurb: 'Lei: coerência é verdade de memória multi-cache no Dispositivo Vivo.', reward: 'Coerência MESI cristaliza' },
  'sf.noc-router': { title: 'Blueprint: roteador NoC', desire: 'Redes on-chip — nomeie rota, VC e fluxo de crédito no Dispositivo Vivo.', goal: 'Lei: um roteador combina rota+VC+switch+crédito; backpressure não pode dropar flits — liberdade de deadlock ainda precisa de turn rules ou escape paths no Dispositivo Vivo.', blurb: 'Lei: NoCs são interconnect escalado com flow control no Dispositivo Vivo.', reward: 'Roteador NoC cristaliza' },
  'sf.timer-irq': { title: 'Blueprint: timer e IRQ', desire: 'Tempo e atenção — nomeie timers e controladores de interrupt no Dispositivo Vivo.', goal: 'Lei: timers comparam contagens mtime/mtimecmp para subir IRQs; um controlador estilo PLIC/CLINT prioriza e faz claim de interrupts — handlers ainda limpam causes no Dispositivo Vivo.', blurb: 'Lei: timers e IRQs são profundidade de atenção de sistema no Dispositivo Vivo.', reward: 'Timer/IRQ cristaliza' },
  'sf.page-table-walk': { title: 'Blueprint: walk de page table', desire: 'VA para PA — nomeie walks multi-nível e permissões de folha no Dispositivo Vivo.', goal: 'Lei: um PTW de hardware anda tabelas multi-nível no miss de TLB; permissões da PTE folha ainda fazem gate de R/W/X — faults sobem para software no Dispositivo Vivo.', blurb: 'Lei: walks de página são profundidade de memória virtual no Dispositivo Vivo.', reward: 'Walk de page table cristaliza' },
  'sf.muldiv-unit': { title: 'Blueprint: unidade mul/div', desire: 'Latência de multiply/divide inteiro — nomeie unidades iterativas vs array no Dispositivo Vivo.', goal: 'Lei: mul pode ser array/Booth/pipelined; div costuma ser iterativo restoring/non-restoring — ambos ainda reportam caminhos busy/exception no Dispositivo Vivo.', blurb: 'Lei: unidades mul/div são profundidade de ALU de longa latência no Dispositivo Vivo.', reward: 'Unidade mul/div cristaliza' },

  'sf.i2s-audio': { title: 'Blueprint: áudio I2S', desire: 'Streams de áudio digital — nomeie clocks e framing I2S no Dispositivo Vivo.', goal: 'Lei: I2S usa SCK/WS/SD com framing de word-select; slots de sample ainda alinham nas bordas de WS — underruns fazem o DAC passar fome no Dispositivo Vivo.', blurb: 'Lei: I2S é composição de áudio serial temporizado no Dispositivo Vivo.', reward: 'Áudio I2S cristaliza' },
  'sf.axi-lite': { title: 'Blueprint: tecido AXI-lite', desire: 'Tecido memory-mapped de SoC — nomeie canais e handshakes AXI-lite no Dispositivo Vivo.', goal: 'Lei: AXI-lite separa AW/W/B e AR/R com VALID/READY; transações outstanding ainda precisam de regras de ordenação/resposta no Dispositivo Vivo.', blurb: 'Lei: tecidos de bus on-chip são handshakes multi-canal no Dispositivo Vivo.', reward: 'AXI-lite cristaliza' },
  'sf.qspi-flash': { title: 'Blueprint: flash QSPI', desire: 'Memória de boot e XIP — nomeie modos QSPI e fases de comando no Dispositivo Vivo.', goal: 'Lei: QSPI alarga pinos de dados SPI para fases command/addr/data; XIP ainda mapeia flash no caminho de fetch no Dispositivo Vivo.', blurb: 'Lei: flash QSPI é profundidade de interconnect de storage+boot no Dispositivo Vivo.', reward: 'Flash QSPI cristaliza' },
  'sf.can-ctrl': { title: 'Blueprint: controlador CAN', desire: 'Barramento de campo robusto — nomeie arbitragem CAN e ACK no Dispositivo Vivo.', goal: 'Lei: CAN arbitra IDs bit a bit num bus dominant/recessive; receivers fazem ACK e error frames ainda protegem integridade no Dispositivo Vivo.', blurb: 'Lei: CAN é interconnect multi-drop real-time no Dispositivo Vivo.', reward: 'Controlador CAN cristaliza' },
  'sf.delay-slot': { title: 'Blueprint: branch delay slot', desire: 'Exposição clássica de branch em pipeline — nomeie delay slots vs squash moderno no Dispositivo Vivo.', goal: 'Lei: um branch delay slot executa a instrução fall-through arquiteturalmente; designs modernos preferem predict+squash — ambos ainda expõem custo de control-hazard no Dispositivo Vivo.', blurb: 'Lei: delay slots são profundidade histórica de control-hazard no Dispositivo Vivo.', reward: 'Delay slot cristaliza' },
  'sf.split-cache': { title: 'Blueprint: cache I/D split', desire: 'Harvard em L1 — nomeie caches I/D split e coerência com stores no Dispositivo Vivo.', goal: 'Lei: L1 I/D split permite fetch/load em paralelo; coerência store-to-instruction ainda precisa de disciplina de fence/invalidate no Dispositivo Vivo.', blurb: 'Lei: caches split são profundidade de bandwidth com dever de coerência no Dispositivo Vivo.', reward: 'Cache I/D split cristaliza' },
  'sf.watchdog-por': { title: 'Blueprint: watchdog e POR', desire: 'Bring-up e firmware runaway — nomeie POR e watchdog no Dispositivo Vivo.', goal: 'Lei: POR segura reset até os rails serem válidos; um watchdog reseta se não for kickado — ambos ainda precisam de filtro de glitch no Dispositivo Vivo.', blurb: 'Lei: POR/watchdog são bordas de confiabilidade sob a abstração digital no Dispositivo Vivo.', reward: 'Watchdog/POR cristaliza' },
  'sf.mipi-csi': { title: 'Blueprint: MIPI CSI', desire: 'Pacotes de câmera — nomeie lanes CSI e framing de pacotes no Dispositivo Vivo.', goal: 'Lei: MIPI CSI envia pacotes em lanes high-speed com modos LP/HS; short packets de frame/line ainda limitam o timing da imagem no Dispositivo Vivo.', blurb: 'Lei: CSI é interconnect de sensor high-speed no Dispositivo Vivo.', reward: 'MIPI CSI cristaliza' },

  'sf.usb-device': { title: 'Blueprint: dispositivo USB', desire: 'Serial plug-and-play — nomeie pacotes USB, endpoints e enumeration no Dispositivo Vivo.', goal: 'Lei: USB move tokens/data/handshakes em endpoints após enumeration do host; NAK/STALL ainda fazem backpressure no host no Dispositivo Vivo.', blurb: 'Lei: USB é interconnect agendado pelo host com estado de endpoint no Dispositivo Vivo.', reward: 'Dispositivo USB cristaliza' },
  'sf.pcie-link': { title: 'Blueprint: link PCIe', desire: 'Tecido high-speed de host — nomeie camadas PCIe e LTSSM no Dispositivo Vivo.', goal: 'Lei: PCIe empilha camadas transaction/data-link/physical; LTSSM treina o link antes dos TLPs fluírem — credit/flow control ainda evita overrun no Dispositivo Vivo.', blurb: 'Lei: PCIe é interconnect high-speed em camadas no Dispositivo Vivo.', reward: 'Link PCIe cristaliza' },
  'sf.secure-boot': { title: 'Blueprint: secure boot', desire: 'Bring-up confiável — nomeie raiz de confiança em ROM e checks de assinatura no Dispositivo Vivo.', goal: 'Lei: secure boot verifica imagens assinadas a partir de uma raiz ROM imutável antes do handoff; falha deve permanecer em reset/recovery seguro no Dispositivo Vivo.', blurb: 'Lei: secure boot é profundidade de cadeia de confiança no reset do Dispositivo Vivo.', reward: 'Secure boot cristaliza' },
  'sf.crypto-aes': { title: 'Blueprint: crypto AES', desire: 'Confidencialidade em bloco — nomeie rounds AES e modos em nível de bloco no Dispositivo Vivo.', goal: 'Lei: AES aplica rounds SubBytes/ShiftRows/MixColumns/AddRoundKey; modos (ECB/CTR/GCM) ainda decidem como blocos se encadeiam no Dispositivo Vivo.', blurb: 'Lei: engines AES são profundidade de crypto no datapath do Dispositivo Vivo — não segredo mágico.', reward: 'Crypto AES cristaliza' },
  'sf.iommu-map': { title: 'Blueprint: mapa IOMMU', desire: 'Isolamento de DMA de device — nomeie tradução IOMMU e faulting no Dispositivo Vivo.', goal: 'Lei: um IOMMU traduz endereços de DMA de device por page tables; faults ainda colocam masters ruins em quarentena para a memória da CPU ficar protegida no Dispositivo Vivo.', blurb: 'Lei: IOMMU é profundidade de memória virtual de DMA no Dispositivo Vivo.', reward: 'Mapa IOMMU cristaliza' },
  'sf.fpu-pipe': { title: 'Blueprint: pipe FPU', desire: 'Latência de datapath flutuante — nomeie estágios de pipe FPU e hazards no Dispositivo Vivo.', goal: 'Lei: pipes de add/mul FP são multi-cycle com rounding; hazards ainda precisam de scoreboard/forward/stall como ops longas inteiras no Dispositivo Vivo.', blurb: 'Lei: pipes FPU são profundidade numérica de longa latência no Dispositivo Vivo.', reward: 'Pipe FPU cristaliza' },
  'sf.sd-emmc': { title: 'Blueprint: SD/eMMC', desire: 'Cartões de storage removível/embutido — nomeie CMD/DAT e init no Dispositivo Vivo.', goal: 'Lei: SD/eMMC usam linhas CMD+DAT com init do card e transfers em bloco; CRC ainda protege payloads no Dispositivo Vivo.', blurb: 'Lei: SD/eMMC é interconnect de storage em bloco no Dispositivo Vivo.', reward: 'SD/eMMC cristaliza' },
  'sf.hdmi-link': { title: 'Blueprint: link HDMI', desire: 'Egress de display — nomeie lanes TMDS e timing de vídeo no Dispositivo Vivo.', goal: 'Lei: links classe HDMI/DVI serializam RGB/controle em lanes TMDS travadas ao pixel clock; blanking ainda carrega control/data islands no Dispositivo Vivo.', blurb: 'Lei: links de display são interconnect temporizado high-speed no Dispositivo Vivo.', reward: 'Link HDMI cristaliza' },

  'sf.virtio-queue': { title: 'Blueprint: fila virtio', desire: 'I/O paravirtual — nomeie virtqueues, descriptors e notify no Dispositivo Vivo.', goal: 'Lei: virtio usa anéis de descriptor compartilhados; o guest dá kick no host via notify e o host escreve used rings — ordenação ainda precisa de barreiras no Dispositivo Vivo.', blurb: 'Lei: virtio é profundidade de I/O de device baseada em anéis no Dispositivo Vivo.', reward: 'Fila virtio cristaliza' },
  'sf.sha-trng': { title: 'Blueprint: SHA e TRNG', desire: 'Integridade e entropia — nomeie compressão de hash e health de TRNG no Dispositivo Vivo.', goal: 'Lei: hashes classe SHA comprimem blocos iterativamente num digest; um TRNG ainda precisa de testes de health de entropia antes de confiar em chaves no Dispositivo Vivo.', blurb: 'Lei: engines hash/TRNG são profundidade de trust no datapath do Dispositivo Vivo.', reward: 'SHA/TRNG cristaliza' },
  'sf.gpio-pinmux': { title: 'Blueprint: GPIO e pinmux', desire: 'Funções de pad — nomeie bancos GPIO e modos alternate de pinmux no Dispositivo Vivo.', goal: 'Lei: pinmux seleciona GPIO vs periféricos alternate por pad; direção/pull/drive ainda precisam combinar com o net da placa no Dispositivo Vivo.', blurb: 'Lei: pinmux é composição de pad sob a abstração digital no Dispositivo Vivo.', reward: 'GPIO/pinmux cristaliza' },
  'sf.sg-dma': { title: 'Blueprint: DMA scatter-gather', desire: 'Buffers não contíguos — nomeie cadeias de descriptor DMA no Dispositivo Vivo.', goal: 'Lei: SG-DMA anda listas de descriptor para buffers não contíguos; completion/IRQ ainda aposenta a cadeia sem cópias da CPU por word no Dispositivo Vivo.', blurb: 'Lei: scatter-gather é profundidade de DMA por descriptor no Dispositivo Vivo.', reward: 'SG-DMA cristaliza' },
  'sf.cxl-link': { title: 'Blueprint: link CXL', desire: 'Attach cache-coherent — nomeie papéis CXL.io/.cache/.mem no Dispositivo Vivo.', goal: 'Lei: CXL constrói sobre links classe PCIe com protocolos .io/.cache/.mem; coerência ainda mantém caches de host e device verdadeiras no Dispositivo Vivo.', blurb: 'Lei: CXL é profundidade de attach de memória coerente no Dispositivo Vivo.', reward: 'Link CXL cristaliza' },
  'sf.hbm-stack': { title: 'Blueprint: stack HBM', desire: 'Bandwidth 3D — nomeie canais HBM, pseudo-channels e timing no Dispositivo Vivo.', goal: 'Lei: HBM empilha dies DRAM sobre um base die largo com muitos canais; timing/refresh ainda limitam correção sob bandwidth no Dispositivo Vivo.', blurb: 'Lei: HBM é profundidade de memória empilhada de alta bandwidth no Dispositivo Vivo.', reward: 'Stack HBM cristaliza' },
  'sf.ucie-die': { title: 'Blueprint: UCIe die-to-die', desire: 'Links de chiplet — nomeie camadas die-to-die e retimers no Dispositivo Vivo.', goal: 'Lei: links D2D classe UCIe carregam flits com treino sideband; packaging/alcance ainda forçam retimers ou advanced packaging no Dispositivo Vivo.', blurb: 'Lei: I/O die-to-die é interconnect em escala de package no Dispositivo Vivo.', reward: 'UCIe D2D cristaliza' },
  'sf.i3c-bus': { title: 'Blueprint: barramento I3C', desire: 'Barramento de sensor de nova geração — nomeie endereço dinâmico I3C e modos HDR no Dispositivo Vivo.', goal: 'Lei: I3C melhora I2C com addressing dinâmico e taxas maiores; interrupts in-band ainda compartilham o bus de dois fios no Dispositivo Vivo.', blurb: 'Lei: I3C é interconnect de sensor multi-drop evoluído no Dispositivo Vivo.', reward: 'Barramento I3C cristaliza' },

  'sf.ethernet-mac': { title: 'Blueprint: MAC Ethernet', desire: 'Fio de pacotes — nomeie framing MAC, FCS e handoff ao PHY no Dispositivo Vivo.', goal: 'Lei: um MAC Ethernet emoldura pacotes com preamble/SFD/FCS e entrega octetos a um PHY; CRC ainda guarda integridade no Dispositivo Vivo.', blurb: 'Lei: MAC Ethernet é profundidade de interconnect de pacotes no Dispositivo Vivo.', reward: 'MAC Ethernet cristaliza' },
  'sf.dram-ctrl': { title: 'Blueprint: controlador DRAM', desire: 'Protocolo DRAM off-chip — nomeie activate/precharge/refresh no Dispositivo Vivo.', goal: 'Lei: um controlador DRAM emite ACT/RD/WR/PRE com timing tRCD/tRP/tRAS e refresh; banks ainda escondem latência no Dispositivo Vivo.', blurb: 'Lei: controle DRAM é profundidade de memória off-chip temporizada no Dispositivo Vivo.', reward: 'Controlador DRAM cristaliza' },
  'sf.serdes-cdr': { title: 'Blueprint: SerDes CDR', desire: 'Lanes multi-gigabit — nomeie serialize/deserialize e clock recovery no Dispositivo Vivo.', goal: 'Lei: SerDes converte words paralelas em lanes seriais; CDR recupera clock das bordas dos dados — lock ainda precede payload válido no Dispositivo Vivo.', blurb: 'Lei: SerDes/CDR é profundidade de interconnect na camada física no Dispositivo Vivo.', reward: 'SerDes/CDR cristaliza' },
  'sf.tpm-puf': { title: 'Blueprint: TPM e PUF', desire: 'Segredos raiz em hardware — nomeie PCRs de TPM e unicidade de PUF no Dispositivo Vivo.', goal: 'Lei: um TPM estende measured boot em PCRs; um PUF deriva segredos únicos do device a partir de variação de fabricação — ambos ainda precisam de disciplina de enrollment/attestation no Dispositivo Vivo.', blurb: 'Lei: TPM/PUF são âncoras de confiança em hardware no Dispositivo Vivo.', reward: 'TPM/PUF cristaliza' },
  'sf.nvme-queue': { title: 'Blueprint: filas NVMe', desire: 'Protocolo host de SSD flash — nomeie doorbells SQ/CQ no Dispositivo Vivo.', goal: 'Lei: NVMe usa filas pareadas de submission/completion com doorbells; interrupts/MSI ainda aposentam comandos sem polling da CPU por word no Dispositivo Vivo.', blurb: 'Lei: NVMe é profundidade de protocolo de storage em pares de filas no Dispositivo Vivo.', reward: 'Filas NVMe cristalizam' },
  'sf.linker-elf': { title: 'Blueprint: linker e ELF', desire: 'De objetos à imagem — nomeie seções, relocations e entry no Dispositivo Vivo.', goal: 'Lei: um linker resolve symbols/relocations no layout VMA/LMA; ELF ainda registra entry e seções em que o loader confia no Dispositivo Vivo.', blurb: 'Lei: link/ELF é profundidade de composição da imagem de programa no Dispositivo Vivo.', reward: 'Linker/ELF cristaliza' },
  'sf.hypervisor-vm': { title: 'Blueprint: VM hypervisor', desire: 'Máquinas sobre máquinas — nomeie traps para o host e translate em dois estágios no Dispositivo Vivo.', goal: 'Lei: um hypervisor intercepta ops sensíveis e roda guests sob translate stage-2; VM exits ainda devolvem controle ao host no Dispositivo Vivo.', blurb: 'Lei: virtualização é profundidade aninhada de controle/memória no Dispositivo Vivo.', reward: 'VM hypervisor cristaliza' },
  'sf.frac-pll': { title: 'Blueprint: PLL fracionário', desire: 'Clocks não inteiros — nomeie síntese frac-N e jitter no Dispositivo Vivo.', goal: 'Lei: um PLL fracionário modula a razão do divider para passos finos de frequência; quantização ainda troca jitter por resolução no Dispositivo Vivo.', blurb: 'Lei: PLL frac-N é profundidade de clock de precisão sob a abstração digital no Dispositivo Vivo.', reward: 'PLL fracionário cristaliza' },

  'sf.formal-bmc': { title: 'Blueprint: BMC formal', desire: 'Prova, não só testes — nomeie bounded model checking nas leis do Dispositivo Vivo.', goal: 'Lei: BMC desenrola um sistema de transição por k passos e checa propriedades com SAT; um counterexample ainda vira waveform de debug no Dispositivo Vivo.', blurb: 'Lei: BMC formal é profundidade de verificação exaustiva limitada no Dispositivo Vivo.', reward: 'BMC formal cristaliza' },
  'sf.openroad-flow': { title: 'Blueprint: fluxo OpenROAD', desire: 'RTL a fluxo aberto classe GDS — nomeie estágios synth/place/route na intenção do Dispositivo Vivo.', goal: 'Lei: fluxos classe OpenROAD rodam synth→floorplan→place→CTS→route com feedback de timing/DRC; leis do Dispositivo Vivo ainda decidem a verdade funcional antes das métricas de tapeout.', blurb: 'Lei: fluxo ASIC aberto é profundidade de realização física após prova no Dispositivo Vivo.', reward: 'Fluxo OpenROAD cristaliza' },
  'sf.dvfs-island': { title: 'Blueprint: ilha DVFS', desire: 'Energia vs velocidade — nomeie ilhas de tensão/frequência e level shifters no Dispositivo Vivo.', goal: 'Lei: DVFS escala V/f por ilha; level shifters e isolation ainda protegem cruzamento de domínios no Dispositivo Vivo.', blurb: 'Lei: DVFS é profundidade de gestão de energia sob composição CMOS no Dispositivo Vivo.', reward: 'Ilha DVFS cristaliza' },
  'sf.sar-dac': { title: 'Blueprint: SAR ADC e DAC', desire: 'Números analógicos — nomeie binary search SAR e reconstrução DAC no Dispositivo Vivo.', goal: 'Lei: um SAR ADC faz binary search de uma referência DAC contra a entrada; sampling ainda precisa de aperture de hold estável no Dispositivo Vivo.', blurb: 'Lei: SAR/DAC é profundidade de conversão sob a abstração digital no Dispositivo Vivo.', reward: 'SAR/DAC cristaliza' },
  'sf.rtos-task': { title: 'Blueprint: tasks RTOS', desire: 'Concorrência de firmware — nomeie tasks, prioridades e defer de ISR em MCUs do Dispositivo Vivo.', goal: 'Lei: um RTOS agenda tasks por prioridade/tempo; ISRs devem ser curtas e deferir trabalho — dados compartilhados ainda precisam de critical sections no Dispositivo Vivo.', blurb: 'Lei: RTOS é profundidade de firmware concorrente acima do bare metal do Dispositivo Vivo.', reward: 'Tasks RTOS cristalizam' },
  'sf.yosys-fpga': { title: 'Blueprint: fluxo Yosys FPGA', desire: 'Compile FPGA aberto — nomeie synth/map/pnr e reports de timing no RTL do Dispositivo Vivo.', goal: 'Lei: fluxos classe Yosys+nextpnr fazem synth para LUTs e depois place/route; reports de timing ainda gateiam o bitstream enquanto o Dispositivo Vivo prova a função primeiro.', blurb: 'Lei: fluxo FPGA aberto é profundidade de implementação após prova no Dispositivo Vivo.', reward: 'Yosys FPGA cristaliza' },
  'sf.canfd-lin': { title: 'Blueprint: CAN-FD e LIN', desire: 'Barramentos automotivos — nomeie data flexível CAN-FD e master/slave LIN no Dispositivo Vivo.', goal: 'Lei: CAN-FD acelera payload após arbitragem; LIN é single-wire agendado por master — ambos ainda precisam de tratamento de erro nas redes do Dispositivo Vivo.', blurb: 'Lei: CAN-FD/LIN são profundidade de interconnect veicular no Dispositivo Vivo.', reward: 'CAN-FD/LIN cristaliza' },
  'sf.gpio-irq': { title: 'Blueprint: IRQ GPIO', desire: 'Eventos de pino para a CPU — nomeie edge detect, mask e clear no Dispositivo Vivo.', goal: 'Lei: IRQs GPIO fazem latch de bordas com mask/enable/clear; pinos async com debounce ainda precisam de sincronizadores antes dos cores do Dispositivo Vivo amostrarem.', blurb: 'Lei: IRQ GPIO é profundidade de atenção a eventos de pad no Dispositivo Vivo.', reward: 'IRQ GPIO cristaliza' },

  'sf.equiv-lec': { title: 'Blueprint: LEC de equivalência', desire: 'Verdade RTL vs netlist — nomeie logic equivalence checking nas leis do Dispositivo Vivo.', goal: 'Lei: LEC prova que dois netlists implementam a mesma função Boolean; um ponto non-equivalent ainda mapeia para um cone de counterexample no Dispositivo Vivo.', blurb: 'Lei: equivalence checking é profundidade de fidelidade de implementação após prova no Dispositivo Vivo.', reward: 'LEC de equivalência cristaliza' },
  'sf.sta-signoff': { title: 'Blueprint: signoff STA', desire: 'Fechamento de timing — nomeie reports setup/hold e derates OCV em paths do Dispositivo Vivo.', goal: 'Lei: STA checa setup/hold com derates/OCV em corners; um path falho ainda força redesign enquanto o Dispositivo Vivo mantém lâmpadas funcionais honestas.', blurb: 'Lei: signoff STA é profundidade de timing multi-corner após função no Dispositivo Vivo.', reward: 'Signoff STA cristaliza' },
  'sf.k-induction': { title: 'Blueprint: k-induction', desire: 'Provas com cara de unbounded — nomeie casos base e passo de k-induction no Dispositivo Vivo.', goal: 'Lei: k-induction prova uma propriedade para todo tempo se base 0..k e passo valem; falha ainda gera um prefixo de counterexample voltado ao Dispositivo Vivo.', blurb: 'Lei: k-induction é profundidade de prova mais forte que BMC nas specs do Dispositivo Vivo.', reward: 'k-induction cristaliza' },
  'sf.em-ir-drop': { title: 'Blueprint: EM e IR drop', desire: 'Integridade de power — nomeie electromigration e IR drop nos rails do Dispositivo Vivo.', goal: 'Lei: IR drop reduz VDD local sob corrente; EM desgasta fios de alta corrente ao longo da vida — ambos ainda limitam operação confiável do Dispositivo Vivo em silício.', blurb: 'Lei: EM/IR é profundidade de confiabilidade da power grid sob CMOS no Dispositivo Vivo.', reward: 'EM/IR cristaliza' },
  'sf.devicetree-zephyr': { title: 'Blueprint: devicetree Zephyr', desire: 'Descrição de board para RTOS — nomeie nodes, compatibles e reg/interrupts no bring-up do Dispositivo Vivo.', goal: 'Lei: devicetree descreve MMIO, IRQs e clocks para kernels classe Zephyr; compatible errado ainda faz bind do driver errado no hardware do Dispositivo Vivo.', blurb: 'Lei: devicetree é profundidade de contrato board/firmware em SoCs do Dispositivo Vivo.', reward: 'Devicetree/Zephyr cristaliza' },
  'sf.rust-embedded-rt': { title: 'Blueprint: RT embutida Rust', desire: 'Runtime de firmware seguro — nomeie no_std, critical sections e ownership em MCUs do Dispositivo Vivo.', goal: 'Lei: runtimes embutidos Rust usam no_std + ownership para impedir data races; unsafe ainda aparece nas fronteiras de MMIO no Dispositivo Vivo.', blurb: 'Lei: RT Rust é profundidade de firmware memory-safe acima do bare metal do Dispositivo Vivo.', reward: 'RT embutida Rust cristaliza' },
  'sf.atpg-patterns': { title: 'Blueprint: padrões ATPG', desire: 'Teste de manufatura — nomeie modelos de fault e geração de padrões no scan do Dispositivo Vivo.', goal: 'Lei: ATPG monta padrões para faults stuck-at/transition em scan chains; coverage ainda reporta o que o teste de silício vai pegar após o design no Dispositivo Vivo.', blurb: 'Lei: ATPG é profundidade de teste de manufatura em designs scan-ready do Dispositivo Vivo.', reward: 'Padrões ATPG cristalizam' },
  'sf.advanced-packaging': { title: 'Blueprint: packaging avançado', desire: 'Chiplets num package — nomeie interposers, bumps e reach vs UCIe em sistemas do Dispositivo Vivo.', goal: 'Lei: packaging avançado coloca dies em interposers/bridges com micro-bumps; reach e térmica ainda limitam links multi-die do Dispositivo Vivo.', blurb: 'Lei: packaging avançado é profundidade de integração multi-die em produtos do Dispositivo Vivo.', reward: 'Packaging avançado cristaliza' },

  'sf.riscv-pmp': { title: 'Blueprint: PMP RISC-V', desire: 'Proteção de memória física — nomeie entradas PMP, TOR/NAPOT e traps de privilégio no Dispositivo Vivo.', goal: 'Lei: PMP filtra endereços físicos antes da RAM; uma entrada matching ainda nega load/store/execute por privilégio em cores do Dispositivo Vivo.', blurb: 'Lei: PMP é profundidade de privilégio do lado físico no RISC-V do Dispositivo Vivo.', reward: 'PMP RISC-V cristaliza' },
  'sf.sv39-walk': { title: 'Blueprint: walk Sv39', desire: 'Memória virtual — nomeie níveis de VPN, flags de PTE e faults no Sv39 do Dispositivo Vivo.', goal: 'Lei: Sv39 faz walk de três níveis de PTE a partir de satp; V ausente ou privilégio errado ainda gera fault antes do acesso à RAM do Dispositivo Vivo.', blurb: 'Lei: Sv39 é profundidade de memória virtual sob cores do Dispositivo Vivo.', reward: 'Walk Sv39 cristaliza' },
  'sf.rvv-vector': { title: 'Blueprint: vetores RVV', desire: 'Lanes vetoriais — nomeie VL, SEW/LMUL e política de tail/mask no RVV do Dispositivo Vivo.', goal: 'Lei: RVV configura VL e SEW/LMUL para que uma instrução ainda dirija muitas lanes do Dispositivo Vivo sob regras de mask/tail.', blurb: 'Lei: RVV é profundidade data-parallel em cores do Dispositivo Vivo.', reward: 'Vetores RVV cristalizam' },
  'sf.debug-module': { title: 'Blueprint: módulo de debug', desire: 'Halt e examine — nomeie DMI, comandos abstratos e park de harts no debug do Dispositivo Vivo.', goal: 'Lei: o módulo de debug estaciona harts e roda acesso abstrato a memória/GPR sobre DMI sem reescrever código de aplicação do Dispositivo Vivo.', blurb: 'Lei: módulo de debug é profundidade de observabilidade de silício em SoCs do Dispositivo Vivo.', reward: 'Módulo de debug cristaliza' },
  'sf.chisel-hdl': { title: 'Blueprint: geração HDL Chisel', desire: 'HDL gerador — nomeie lowers FIRRTL e elaborates antes de existirem gates no Dispositivo Vivo.', goal: 'Lei: Chisel elabora generators Scala em FIRRTL e depois Verilog; parâmetros ainda expandem antes dos netlists do Dispositivo Vivo ficarem fixos.', blurb: 'Lei: Chisel é profundidade de HDL generativo acima do RTL do Dispositivo Vivo.', reward: 'Geração HDL Chisel cristaliza' },
  'sf.raid-levels': { title: 'Blueprint: níveis RAID', desire: 'Redundância de storage — nomeie striping, mirroring e parity em volumes do Dispositivo Vivo.', goal: 'Lei: RAID0 faz stripe, RAID1 espelha, RAID5/6 usam parity — ainda trocam capacidade por tolerância de rebuild sob faults de storage do Dispositivo Vivo.', blurb: 'Lei: RAID é profundidade de confiabilidade multi-disco sob paths de dados do Dispositivo Vivo.', reward: 'Níveis RAID cristalizam' },
  'sf.sbom-supply': { title: 'Blueprint: supply chain SBOM', desire: 'Saiba o que envia — nomeie SBOMs, proveniência e superfícies de update em produtos do Dispositivo Vivo.', goal: 'Lei: um SBOM lista componentes e versões para que CVEs ainda mapeiem para binários e bitstreams FPGA que você de fato envia no Dispositivo Vivo.', blurb: 'Lei: SBOM é profundidade de supply-chain de software/firmware em releases do Dispositivo Vivo.', reward: 'Supply chain SBOM cristaliza' },
  'sf.wifi-ble-mac': { title: 'Blueprint: MAC Wi-Fi/BLE', desire: 'MAC wireless básico — nomeie CSMA/CA, advertising e retries em rádios do Dispositivo Vivo.', goal: 'Lei: CSMA/CA de Wi-Fi e advertising/connect de BLE ainda agendam acesso a espectro compartilhado sob link budgets do Dispositivo Vivo.', blurb: 'Lei: MAC Wi-Fi/BLE é profundidade de medium-access wireless em devices do Dispositivo Vivo.', reward: 'MAC Wi-Fi/BLE cristaliza' },

  'sf.spectre-fence': { title: 'Blueprint: fences Spectre', desire: 'Side channels especulativos — nomeie exec transitória e mitigações fence/barrier em cores do Dispositivo Vivo.', goal: 'Lei: ataques classe Spectre treinam predictors para que loads transitórios ainda deixem resíduo microarquitetural; fences/controles classe IBRS encolhem janelas de especulação no Dispositivo Vivo.', blurb: 'Lei: profundidade de side-channel é honestidade microarquitetural além das specs de ISA do Dispositivo Vivo.', reward: 'Fences Spectre cristalizam' },
  'sf.rowhammer-trr': { title: 'Blueprint: Rowhammer TRR', desire: 'Disturbance de DRAM — nomeie row hammer, refresh de vítima e TRR na memória do Dispositivo Vivo.', goal: 'Lei: activate repetido em row adjacente pode flipar bits vítimas; TRR/targeted refresh ainda mitiga disturbance de DRAM do Dispositivo Vivo.', blurb: 'Lei: Rowhammer é profundidade de integridade de memória física sob DRAM do Dispositivo Vivo.', reward: 'Rowhammer TRR cristaliza' },
  'sf.btb-ras': { title: 'Blueprint: BTB e RAS', desire: 'Predição de next-fetch — nomeie alvos de BTB e links de return-stack no front-end do Dispositivo Vivo.', goal: 'Lei: BTB prevê alvos de branch; RAS empurra call sites e faz pop de returns para o fetch do Dispositivo Vivo ficar à frente do resolve.', blurb: 'Lei: BTB/RAS é profundidade de predição de control-flow em pipelines do Dispositivo Vivo.', reward: 'BTB e RAS cristalizam' },
  'sf.cdc-reconverge': { title: 'Blueprint: reconvergência CDC', desire: 'Hazards de CDC multi-bit — nomeie reconvergência após sync por bit no Dispositivo Vivo.', goal: 'Lei: bits sincronizados separadamente podem reconvergir em combos ilegais; Gray ou handshake ainda mantém CDC multi-bit seguro no Dispositivo Vivo.', blurb: 'Lei: reconvergência é profundidade de CDC multi-bit além do sync single-flop no Dispositivo Vivo.', reward: 'Reconvergência CDC cristaliza' },
  'sf.mbist-patterns': { title: 'Blueprint: padrões MBIST', desire: 'Teste de memória on-chip — nomeie padrões classe MARCH e hooks de repair em SRAMs do Dispositivo Vivo.', goal: 'Lei: MBIST roda sequências read/write estilo MARCH para pegar faults stuck/transition; BIRA/repair ainda mapeia rows/cols ruins do Dispositivo Vivo quando existem.', blurb: 'Lei: MBIST é profundidade de manufatura de memória embutida em SoCs do Dispositivo Vivo.', reward: 'Padrões MBIST cristalizam' },
  'sf.boundary-scan': { title: 'Blueprint: boundary scan', desire: 'Teste de interconnect de board — nomeie EXTEST, SAMPLE/PRELOAD e estados TAP em PCBs do Dispositivo Vivo.', goal: 'Lei: cells de boundary-scan serializam estado de pin para EXTEST ainda testar nets de board sem sondar cada pad do Dispositivo Vivo.', blurb: 'Lei: boundary scan é profundidade de DFT em board ao redor de packages do Dispositivo Vivo.', reward: 'Boundary scan cristaliza' },
  'sf.ic3-pdr': { title: 'Blueprint: IC3/PDR', desire: 'Provas de safety incrementais — nomeie frames, cláusulas e generalização nas specs do Dispositivo Vivo.', goal: 'Lei: IC3/PDR cresce indutividade relativa frame a frame; um cube bloqueado ainda generaliza rumo a um invariante indutivo do Dispositivo Vivo — ou gera um CEX.', blurb: 'Lei: IC3/PDR é profundidade moderna de model-checking além de BMC nas propriedades do Dispositivo Vivo.', reward: 'IC3/PDR cristaliza' },
  'sf.cxl-mem': { title: 'Blueprint: CXL.mem', desire: 'Links de memory expander — nomeie CXL.mem vs .cache/.io e coerência gerida pelo host no Dispositivo Vivo.', goal: 'Lei: CXL.mem expõe device memory alcançável por load/store; modos .cache/.io ainda diferem em quem é dono da coerência em plataformas do Dispositivo Vivo.', blurb: 'Lei: CXL.mem é profundidade de device-memory cacheável em servers do Dispositivo Vivo.', reward: 'CXL.mem cristaliza' },

  'sf.tlb-shootdown': { title: 'Blueprint: TLB shootdown', desire: 'Traducoes stale — nomeie entradas TLB, ASID e shootdown cross-CPU no Dispositivo Vivo.', goal: 'Lei: apos editar page table, TLB shootdown invalida entradas VA→PA stale em todo hart do Dispositivo Vivo que possa cachea-las.', blurb: 'Lei: TLB shootdown e profundidade de coerencia de memoria virtual multi-core no Dispositivo Vivo.', reward: 'TLB shootdown cristaliza' },
  'sf.lsq-store-fwd': { title: 'Blueprint: LSQ store-forward', desire: 'Ordenacao de memoria no pipe — nomeie load-store queues e forwarding store-to-load no Dispositivo Vivo.', goal: 'Lei: LSQ rastreia ops de memoria in-flight; um load mais jovem pode fazer forward de um store mais velho matching antes do fill de cache no Dispositivo Vivo.', blurb: 'Lei: LSQ/forwarding e profundidade de pipeline de memoria em cores do Dispositivo Vivo.', reward: 'LSQ store-forward cristaliza' },
  'sf.iommu-translate': { title: 'Blueprint: translate IOMMU', desire: 'Seguranca de DMA de device — nomeie enderecos virtuais de I/O e isolamento de device no Dispositivo Vivo.', goal: 'Lei: um IOMMU traduz enderecos DMA de device e ainda bloqueia devices nao confiaveis de memoria fisica arbitraria do Dispositivo Vivo.', blurb: 'Lei: IOMMU e profundidade de isolamento de DMA em SoCs do Dispositivo Vivo.', reward: 'Translate IOMMU cristaliza' },
  'sf.tee-enclave': { title: 'Blueprint: enclave TEE', desire: 'Execucao confiavel — nomeie measurement, memoria sealed e world switches no Dispositivo Vivo.', goal: 'Lei: um TEE/enclave isola segredos via measured boot e pages sealed para que um OS comprometido ainda nao leia memoria de enclave do Dispositivo Vivo.', blurb: 'Lei: TEE e profundidade de confianca com base em hardware em plataformas do Dispositivo Vivo.', reward: 'Enclave TEE cristaliza' },
  'sf.amba-chi': { title: 'Blueprint: AMBA CHI', desire: 'Mesh de coerencia escalavel — nomeie canais CHI, snoops e home nodes no Dispositivo Vivo.', goal: 'Lei: AMBA CHI separa canais request/response/snoop/data para que um home node ainda complete coerencia de cache lines do Dispositivo Vivo em escala.', blurb: 'Lei: CHI e profundidade de protocolo de coerencia classe servidor nos interconnects do Dispositivo Vivo.', reward: 'AMBA CHI cristaliza' },
  'sf.microcode-seq': { title: 'Blueprint: sequenciador de microcode', desire: 'Decomposicao de op complexa — nomeie micro-ops, sequencing e traps para helpers no Dispositivo Vivo.', goal: 'Lei: um sequenciador de microcode expande ops ISA complexas em micro-ops ordenados enquanto excecoes do Dispositivo Vivo ainda reiniciam num PC preciso.', blurb: 'Lei: microcode e profundidade CISC/helper sob pipelines simples do Dispositivo Vivo.', reward: 'Sequenciador de microcode cristaliza' },
  'sf.chipkill-ecc': { title: 'Blueprint: ECC chipkill', desire: 'Sobrevivencia DRAM em nivel de device — nomeie ECC de simbolo e recuperacao de falha de lane no Dispositivo Vivo.', goal: 'Lei: ECC classe chipkill corrige falha de um device/simbolo DRAM inteiro para servers do Dispositivo Vivo sobreviverem a die-out de lane num rank.', blurb: 'Lei: chipkill e profundidade de falha de device multi-bit alem de SECDED na memoria do Dispositivo Vivo.', reward: 'ECC chipkill cristaliza' },
  'sf.retention-ff': { title: 'Blueprint: flops de retention', desire: 'Power-gate sem amnesia — nomeie registradores de retention e clamps de isolate no Dispositivo Vivo.', goal: 'Lei: flops de retention mantem estado num rail vivo enquanto a island de logica faz power-gate; clamps ainda impedem sneak paths no Dispositivo Vivo.', blurb: 'Lei: retention e profundidade de estado de power-domain sob islands CMOS do Dispositivo Vivo.', reward: 'Flops de retention cristalizam' },

  'sf.mesi-protocol': { title: 'Blueprint: protocolo MESI', desire: 'Dono da cache line — nomeie Modified/Exclusive/Shared/Invalid no Dispositivo Vivo.', goal: 'Lei: MESI rastreia quais caches do Dispositivo Vivo podem escrever ou compartilhar uma line; Invalid ainda forca um caminho de miss antes do uso.', blurb: 'Lei: MESI e profundidade classica de coerencia snooping em multiprocessadores do Dispositivo Vivo.', reward: 'Protocolo MESI cristaliza' },
  'sf.directory-coher': { title: 'Blueprint: coerencia directory', desire: 'Escalar alem de broadcast — nomeie conjuntos de sharers e home nodes no Dispositivo Vivo.', goal: 'Lei: um directory registra sharers para que mensagens de coerencia do Dispositivo Vivo mirem owners em vez de broadcast full-chip.', blurb: 'Lei: coerencia directory e profundidade de sharing escalavel alem de buses snoopy do Dispositivo Vivo.', reward: 'Coerencia directory cristaliza' },
  'sf.noc-qos': { title: 'Blueprint: QoS de NoC', desire: 'Trafego on-chip justo — nomeie virtual channels, prioridades e anti-starvation em NoCs do Dispositivo Vivo.', goal: 'Lei: classes de QoS e virtual channels de NoC ainda impedem que trafego low-priority do Dispositivo Vivo starve flows latency-critical.', blurb: 'Lei: QoS de NoC e profundidade de scheduling de fabric compartilhada em SoCs do Dispositivo Vivo.', reward: 'QoS de NoC cristaliza' },
  'sf.tilelink-uh': { title: 'Blueprint: TileLink UH', desire: 'Fabric SoC RISC-V — nomeie canais TL-UL/UH e cached vs uncached no Dispositivo Vivo.', goal: 'Lei: TileLink UH carrega ops cached e uncached com bursts multi-beat enquanto managers/clients do Dispositivo Vivo ainda completam transacoes com canais explicitos.', blurb: 'Lei: TileLink e profundidade de interconnect RISC-V aberto em SoCs do Dispositivo Vivo.', reward: 'TileLink UH cristaliza' },
  'sf.serdes-eq': { title: 'Blueprint: equalizacao SerDes', desire: 'Abrir um eye fechado — nomeie CTLE/DFE e adaptacao em links high-speed do Dispositivo Vivo.', goal: 'Lei: EQ de SerDes (CTLE/DFE) restaura abertura de eye do Dispositivo Vivo apos perda de canal; adaptacao ainda acompanha drift de temperatura e tensao.', blurb: 'Lei: equalizacao SerDes e profundidade de link fisico sob protocolos do Dispositivo Vivo.', reward: 'Equalizacao SerDes cristaliza' },
  'sf.link-retry': { title: 'Blueprint: buffer de link retry', desire: 'Recuperar flits corruptos — nomeie ACK/NAK, sequence numbers e replay em links do Dispositivo Vivo.', goal: 'Lei: um buffer de link retry segura flits ate ACK para receivers do Dispositivo Vivo poderem NAK e forcar replay sem envolver app end-to-end.', blurb: 'Lei: link retry e profundidade de transporte confiavel sob fabrics do Dispositivo Vivo.', reward: 'Buffer de link retry cristaliza' },
  'sf.axi-stream': { title: 'Blueprint: AXI-Stream', desire: 'Dataflow sem enderecos — nomeie beats TVALID/TREADY/TLAST no Dispositivo Vivo.', goal: 'Lei: AXI-Stream move beats ordenados com ready/valid e fins de packet TLAST para pipelines do Dispositivo Vivo ainda fazerem backpressure sem address phases.', blurb: 'Lei: AXI-Stream e profundidade de dataflow sem endereco em aceleradores do Dispositivo Vivo.', reward: 'AXI-Stream cristaliza' },
  'sf.dll-deskew': { title: 'Blueprint: DLL deskew', desire: 'Alinhar chegada multi-bit — nomeie delay-locked loops e deskew por lane no Dispositivo Vivo.', goal: 'Lei: um DLL atrasa um path de clock/data para travar fase para links multi-lane do Dispositivo Vivo ainda amostrarem bits alinhados.', blurb: 'Lei: DLL deskew e profundidade de alinhamento de timing sob I/O high-speed do Dispositivo Vivo.', reward: 'DLL deskew cristaliza' },

  'sf.apb-bridge': { title: 'Blueprint: ponte APB', desire: 'Perifericos lentos — nomeie fases PSEL/PENABLE de APB sob uma ponte AHB/AXI no Dispositivo Vivo.', goal: 'Lei: APB completa com fases setup depois access para perifericos low-speed do Dispositivo Vivo ainda se acoplarem sob uma ponte sem a complexidade total de AXI.', blurb: 'Lei: APB e profundidade de bus de periferico sob fabrics SoC do Dispositivo Vivo.', reward: 'Ponte APB cristaliza' },
  'sf.wishbone-classic': { title: 'Blueprint: Wishbone classic', desire: 'Bus SoC aberto — nomeie CYC/STB/ACK e single-read classic no Dispositivo Vivo.', goal: 'Lei: masters Wishbone classic afirmam CYC+STB ate ACK para IP do Dispositivo Vivo ainda compartilhar um bus sincrono simples.', blurb: 'Lei: Wishbone e profundidade de bus open-core em SoCs FPGA do Dispositivo Vivo.', reward: 'Wishbone classic cristaliza' },
  'sf.flash-ftl': { title: 'Blueprint: FTL de flash', desire: 'Esconder blocos de erase — nomeie remap de LBA, wear level e GC no flash do Dispositivo Vivo.', goal: 'Lei: um FTL mapeia LBAs para pages fisicas para hosts do Dispositivo Vivo ainda verem um disco plano enquanto flash apaga blocos inteiros por baixo.', blurb: 'Lei: FTL e profundidade de abstracao NAND sob storage do Dispositivo Vivo.', reward: 'FTL de flash cristaliza' },
  'sf.rpmb-auth': { title: 'Blueprint: auth RPMB', desire: 'Storage com protecao de replay — nomeie MAC, write counter e reads autenticados no Dispositivo Vivo.', goal: 'Lei: RPMB autentica writes com um counter crescente para segredos do Dispositivo Vivo ainda rejeitarem imagens de flash rebobinadas.', blurb: 'Lei: RPMB e profundidade de storage a prova de adulteracao em produtos seguros do Dispositivo Vivo.', reward: 'Auth RPMB cristaliza' },
  'sf.store-buffer': { title: 'Blueprint: store buffer', desire: 'Desacoplar retire da DRAM — nomeie drain do store buffer e forwarding de load no Dispositivo Vivo.', goal: 'Lei: um store buffer segura stores retired ate cache/memoria aceitar para pipes do Dispositivo Vivo ainda progredirem; loads mais jovens podem fazer forward dele.', blurb: 'Lei: store buffer e profundidade de plumbing de memory-consistency em cores do Dispositivo Vivo.', reward: 'Store buffer cristaliza' },
  'sf.fault-inject': { title: 'Blueprint: injecao de fault', desire: 'Glitch na fronteira de confianca — nomeie glitch de tensao/clock e deteccao no Dispositivo Vivo.', goal: 'Lei: injecao de fault perturba timing ou rails do Dispositivo Vivo para pular checks; detectores e redundancia ainda sobem o custo do ataque.', blurb: 'Lei: injecao de fault e profundidade de ataque fisico contra secure boots do Dispositivo Vivo.', reward: 'Injecao de fault cristaliza' },
  'sf.ddr5-train': { title: 'Blueprint: treino DDR5', desire: 'Subir eyes de DRAM — nomeie treino de read/write e CS training no DDR5 do Dispositivo Vivo.', goal: 'Lei: treino DDR5 acha delays/Vref para controllers do Dispositivo Vivo ainda capturarem eyes de dados antes do trafego normal.', blurb: 'Lei: treino DDR5 e profundidade de bring-up de DRAM high-speed em plataformas do Dispositivo Vivo.', reward: 'Treino DDR5 cristaliza' },
  'sf.ucie-retimer': { title: 'Blueprint: retimer UCIe', desire: 'Reach die-to-die maior — nomeie papeis de retimer versus PHY pura no packaging avancado do Dispositivo Vivo.', goal: 'Lei: um retimer UCIe recupera e retransmite para links chiplet do Dispositivo Vivo ainda cumprirem reach alem de um pass-through simples de PHY.', blurb: 'Lei: retimer UCIe e profundidade de reach die-to-die em sistemas multi-die do Dispositivo Vivo.', reward: 'Retimer UCIe cristaliza' },

  'sf.t-ff': { title: 'T flip-flop', desire: 'Um pino alterna o estado a cada borda de subida — contadores sao feitos disso no Dispositivo Vivo.', goal: 'Lei: T FF: Q⁺ = T⊕Q no posedge CLK (hold com T=0, toggle com T=1) no Dispositivo Vivo.', blurb: 'Lei: celula de toggle — o atomo de contador no Dispositivo Vivo.', reward: 'T flip-flop acende o Dispositivo Vivo' },
  'sf.d-latch': { title: 'Latch D com enable', desire: 'Memoria level-sensitive: segue D enquanto EN esta alto, segura quando EN cai no Dispositivo Vivo.', goal: 'Lei: latch D com enable: Q segue D com EN=1; Q segura com EN=0 no Dispositivo Vivo.', blurb: 'Lei: transparente quando enabled — latch antes do flip-flop no Dispositivo Vivo.', reward: 'Latch D acende o Dispositivo Vivo' },
  'sf.parity3': { title: 'Arvore de paridade impar', desire: 'Detectar bits flipados — P e 1 quando um numero impar de entradas e 1 no Dispositivo Vivo.', goal: 'Lei: paridade impar P = A⊕B⊕C nas lampadas do Dispositivo Vivo.', blurb: 'Lei: paridade e o primeiro codigo de confiabilidade nos fios do Dispositivo Vivo.', reward: 'Paridade acende o Dispositivo Vivo' },
  'sf.majority3': { title: 'Maioria de 3 entradas', desire: 'Voto de tres — Y e 1 quando pelo menos duas entradas concordam em 1 no Dispositivo Vivo.', goal: 'Lei: maioria Y = AB∨AC∨BC no Dispositivo Vivo (mesma cover do Cout do full-adder).', blurb: 'Lei: logica de voto — confiabilidade e carry compartilham uma cover no Dispositivo Vivo.', reward: 'Maioria acende o Dispositivo Vivo' },

  'sf.xor2': { title: 'Bit de diferenca', desire: 'Y acende so quando as duas chaves discordam no Dispositivo Vivo.', goal: 'Lei: Y = A XOR B no Dispositivo Vivo.', blurb: 'Lei: exclusive-or — a lampada de desacordo no Dispositivo Vivo.', reward: 'XOR acende o Dispositivo Vivo' },
  'sf.nand2': { title: 'NAND universal', desire: 'O tijolo universal — Y e 0 so quando ambas entradas sao 1 no Dispositivo Vivo.', goal: 'Lei: Y = NOT(A AND B) no Dispositivo Vivo.', blurb: 'Lei: completeza NAND — uma familia de gates no Dispositivo Vivo.', reward: 'NAND acende o Dispositivo Vivo' },
  'sf.nor2': { title: 'NOR universal', desire: 'Y e 1 so quando ambas entradas sao 0 — o outro tijolo universal no Dispositivo Vivo.', goal: 'Lei: Y = NOT(A OR B) no Dispositivo Vivo.', blurb: 'Lei: completeza NOR — latches e duais no Dispositivo Vivo.', reward: 'NOR acende o Dispositivo Vivo' },
  'sf.valid-stall': { title: 'Stall de valid', desire: 'Sender tem dados mas receiver nao esta pronto — nomeie a lampada de stall no Dispositivo Vivo.', goal: 'Lei: STALL = VALID ∧ ¬READY no Dispositivo Vivo (backpressure sem dropar VALID).', blurb: 'Lei: stall e a outra metade de ready/valid no Dispositivo Vivo.', reward: 'Lampada de stall acende o Dispositivo Vivo' },
  'sf.sel-oe-drive': { title: 'Drive SEL e OE', desire: 'Um pino de bus so deve dirigir quando selecionado e output-enabled no Dispositivo Vivo.', goal: 'Lei: DRIVE = SEL ∧ OE no Dispositivo Vivo (enable antes da briga no pino).', blurb: 'Lei: disciplina de enable — sem brigas silenciosas de bus no Dispositivo Vivo.', reward: 'Lampada de drive acende o Dispositivo Vivo' },

  'sf.sipo2': { title: 'SIPO serial→paralelo', desire: 'Bits seriais caminham para uma palavra paralela — receptores SPI e UART no Dispositivo Vivo.', goal: 'Lei: SIPO de 2 bits: no posedge, Q1←DIN e Q0←Q1 no Dispositivo Vivo.', blurb: 'Lei: serial-in parallel-out — alargue o fio no Dispositivo Vivo.', reward: 'SIPO acende o Dispositivo Vivo' },
  'sf.piso2': { title: 'PISO paralelo→serial', desire: 'Palavra paralela sai um bit por vez — masters SPI no Dispositivo Vivo.', goal: 'Lei: PISO com LOAD: LOAD=1 captura A; LOAD=0 faz shift rumo a SOUT no Dispositivo Vivo.', blurb: 'Lei: parallel-in serial-out — estreite a palavra no Dispositivo Vivo.', reward: 'PISO acende o Dispositivo Vivo' },
  'sf.demux12': { title: 'Demux 1:2', desire: 'Um bit de dados roteia para exatamente um de dois destinos por S no Dispositivo Vivo.', goal: 'Lei: demux 1:2 — Y0=D∧¬S, Y1=D∧S no Dispositivo Vivo.', blurb: 'Lei: demux desvia um fio para muitos no Dispositivo Vivo.', reward: 'Demux acende o Dispositivo Vivo' },
  'sf.arbiter2': { title: 'Arbiter prioridade 2 vias', desire: 'Dois requesters, um grant — prioridade maior vence sem ambos grants altos no Dispositivo Vivo.', goal: 'Lei: prioridade fixa — G0=R0, G1=R1∧¬R0 no Dispositivo Vivo (nunca ambos grants).', blurb: 'Lei: arbiter de prioridade — recurso compartilhado sem brigas no Dispositivo Vivo.', reward: 'Arbiter acende o Dispositivo Vivo' },
  'sf.glitch-filter': { title: 'Filtro de glitch 2 amostras', desire: 'Ignore spikes de um ciclo — Y sobe so quando A fica alto em duas amostras no Dispositivo Vivo.', goal: 'Lei: Y = S1 ∧ S0 onde S0,S1 sao amostras sucessivas de A no posedge CLK no Dispositivo Vivo.', blurb: 'Lei: concorde duas vezes — mate spikes antes da logica no Dispositivo Vivo.', reward: 'Filtro de glitch acende o Dispositivo Vivo' },

  'sf.pc-inc': { title: 'PC mais um', desire: 'Busque a proxima instrucao — um PC de 2 bits tem que virar PC+1 no Dispositivo Vivo.', goal: 'Lei: incrementador de 2 bits — N0=¬PC0, N1=PC0⊕PC1 no Dispositivo Vivo.', blurb: 'Lei: next-PC — atomo de fetch sequencial no Dispositivo Vivo.', reward: 'PC+1 acende o Dispositivo Vivo' },
  'sf.zero-detect': { title: 'Flag zero da ALU', desire: 'Branches precisam saber se o resultado e tudo zero no Dispositivo Vivo.', goal: 'Lei: Z = ¬(B1 ∨ B0) (detect zero de 2 bits) no Dispositivo Vivo.', blurb: 'Lei: detect zero — atomo de condicao de branch no Dispositivo Vivo.', reward: 'Flag zero acende o Dispositivo Vivo' },
  'sf.imm-mux': { title: 'Mux imm srcB', desire: 'ALU B vem de registrador ou immediate — a historia tipo I no Dispositivo Vivo.', goal: 'Lei: B = USEI ? IMM : REG no Dispositivo Vivo (mux imm srcB).', blurb: 'Lei: imm vs reg — srcB do datapath no Dispositivo Vivo.', reward: 'Mux imm acende o Dispositivo Vivo' },
  'sf.bin2gray': { title: 'Binario para Gray', desire: 'Cruze dominios de clock com ponteiros que mudam um bit por vez no Dispositivo Vivo.', goal: 'Lei: bin→Gray de 2 bits — G1=B1, G0=B1⊕B0 no Dispositivo Vivo.', blurb: 'Lei: codigo Gray — ponteiros CDC multi-bit seguros no Dispositivo Vivo.', reward: 'Bin→Gray acende o Dispositivo Vivo' },
  'sf.byte-we': { title: 'WE de byte', desire: 'Um store so deve acertar a lane de byte selecionada no Dispositivo Vivo.', goal: 'Lei: WEout = WE ∧ SEL (write enable qualificado por lane) no Dispositivo Vivo.', blurb: 'Lei: WE de lane — stores parciais sem pisar vizinhos no Dispositivo Vivo.', reward: 'WE de byte acende o Dispositivo Vivo' },

  'sf.aoi21': { title: 'Porta complexa AOI21', desire: 'Um estagio CMOS estatico pode AND depois NOR — densidade AOI no Dispositivo Vivo.', goal: 'Lei: AOI21 — Y = ¬(A ∨ (B ∧ C)) no Dispositivo Vivo.', blurb: 'Lei: CMOS complexa — menos estagios nos paths do Dispositivo Vivo.', reward: 'AOI21 acende o Dispositivo Vivo' },
  'sf.cmos-nor': { title: 'NOR CMOS dual', desire: 'NOR e o dual de NAND — historia de pull-down paralelo no Dispositivo Vivo.', goal: 'Lei: Y = ¬(A ∨ B) no Dispositivo Vivo (rede NOR CMOS).', blurb: 'Lei: dual NOR — complete o par CMOS no Dispositivo Vivo.', reward: 'NOR CMOS acende o Dispositivo Vivo' },
  'sf.push-pull': { title: 'Buffer push-pull', desire: 'Restaure niveis apos um pass fraco — duas inversoes no Dispositivo Vivo.', goal: 'Lei: buffer push-pull Y = A via dois NOTs no Dispositivo Vivo.', blurb: 'Lei: restore nao-inversor — forca de drive no Dispositivo Vivo.', reward: 'Buffer acende o Dispositivo Vivo' },
  'sf.lfsr3': { title: 'LFSR 3 bits', desire: 'Bits pseudo-aleatorios de um shift pequenino — BIST e scrambles no Dispositivo Vivo.', goal: 'Lei: LFSR 3 bits — shift Q2←Q1←Q0←(Q1⊕Q0) no posedge (evite lock em 000) no Dispositivo Vivo.', blurb: 'Lei: feedback linear — aleatoriedade barata no Dispositivo Vivo.', reward: 'LFSR acende o Dispositivo Vivo' },
  'sf.slt-bit': { title: 'Bit set-less-than', desire: 'RISC-V slt escreve 1 quando rs1 < rs2 — compare de um bit no Dispositivo Vivo.', goal: 'Lei: SLT unsigned 1 bit — LT = ¬A ∧ B no Dispositivo Vivo.', blurb: 'Lei: SLT — compare para um bit de GPR no Dispositivo Vivo.', reward: 'SLT acende o Dispositivo Vivo' },
  'sf.cdc-pulse': { title: 'Pulso em outro clock', desire: 'Um pulso de um ciclo no clock A tem que virar pulso limpo no clock B no Dispositivo Vivo.', goal: 'Lei: pulse CDC toggle-sync — toggle em P_A, sync em B, P_B = borda do toggle sincronizado no Dispositivo Vivo.', blurb: 'Lei: handshake de pulso entre clocks no Dispositivo Vivo.', reward: 'Pulso CDC acende o Dispositivo Vivo' },
  'sf.pwm2': { title: 'PWM 2 bits', desire: 'Duty cycle de um contador pequenino — dimming de LED e chops de motor no Dispositivo Vivo.', goal: 'Lei: PWM high enquanto count free-running < duty D1D0 no Dispositivo Vivo.', blurb: 'Lei: PWM — analogico por media temporal a partir de bits no Dispositivo Vivo.', reward: 'PWM acende o Dispositivo Vivo' },

  'sf.od-and': { title: 'AND open-drain wired', desire: 'Linhas compartilhadas puxam para baixo — wired-AND de drivers open-drain no Dispositivo Vivo.', goal: 'Lei: wired-AND open-drain — Y = A ∧ B quando drivers so afundam (pull-up assumido) no Dispositivo Vivo.', blurb: 'Lei: wired-AND — verdade open-drain compartilhada no Dispositivo Vivo.', reward: 'AND open-drain acende o Dispositivo Vivo' },
  'sf.sign-ext': { title: 'Sign-extend 1→2', desire: 'Alargue um bit com sinal sem mudar o valor — immediates tipo I no Dispositivo Vivo.', goal: 'Lei: sign-extend 1→2 — E1=E0=S no Dispositivo Vivo.', blurb: 'Lei: sign-extend — preserve valor com sinal ao alargar no Dispositivo Vivo.', reward: 'Sign-extend acende o Dispositivo Vivo' },
  'sf.rca2': { title: 'Somador ripple 2 bits', desire: 'Encadeie full-adders — Cout ripple no proximo Cin no Dispositivo Vivo.', goal: 'Lei: RCA 2 bits — FA0 depois FA1 com Cin1=Cout0 no Dispositivo Vivo.', blurb: 'Lei: carry ripple — largura simples no Dispositivo Vivo.', reward: 'RCA2 acende o Dispositivo Vivo' },
  'sf.rr-arb': { title: 'Arbiter round-robin', desire: 'Grants justos — ultimo vencedor cede prioridade na proxima no Dispositivo Vivo.', goal: 'Lei: RR 2 vias — estado lembra ultimo grant; prefira o outro requester quando ambos pedem no Dispositivo Vivo.', blurb: 'Lei: round-robin — fairness com memoria no Dispositivo Vivo.', reward: 'Arbiter RR acende o Dispositivo Vivo' },
  'sf.hazard-or': { title: 'OR de hazards', desire: 'Qualquer classe de hazard pode pedir stall — OR no Dispositivo Vivo.', goal: 'Lei: HZ = RAW ∨ WAW ∨ WAR (qualquer hazard sobe pedido de stall) no Dispositivo Vivo.', blurb: 'Lei: uniao de hazards — uma linha de stall no Dispositivo Vivo.', reward: 'OR de hazards acende o Dispositivo Vivo' },
  'sf.edge-both': { title: 'Pulso dual-edge', desire: 'Pulso na subida ou descida — trabalho de borda estilo DDR no Dispositivo Vivo.', goal: 'Lei: detect both-edge — Y = A ⊕ prev(A) com amostra posedge no Dispositivo Vivo.', blurb: 'Lei: qualquer transicao — consciencia dual-edge no Dispositivo Vivo.', reward: 'Dual-edge acende o Dispositivo Vivo' },
  'sf.moore-out': { title: 'Decode de saida Moore', desire: 'Saidas so do estado — maquinas Moore no Dispositivo Vivo.', goal: 'Lei: decode Moore — OUT = f(so estado), ex. OUT = S1 ∧ ¬S0 no Dispositivo Vivo.', blurb: 'Lei: saidas Moore — o estado pinta os pinos no Dispositivo Vivo.', reward: 'Decode Moore acende o Dispositivo Vivo' },
  'sf.static-0-hazard': { title: 'Blueprint: glitch static-0', desire: 'Um 1 momentâneo enquanto a função deveria ficar 0 — nomeie o hazard static-0 no Dispositivo Vivo.', goal: 'Lei: hazard static-0 é 1 momentâneo na troca de entrada enquanto F deveria ficar 0 — dual do static-1 no Dispositivo Vivo.', blurb: 'Lei: hazards static-0 são o problema dual de cobertura no Dispositivo Vivo.', reward: 'Hazard static-0 cristaliza' },
  'sf.branch-predict': { title: 'Blueprint: preditor de desvio', desire: 'Mispredicts custam bolhas — nomeie por que preditores atacam hazard de controle no Dispositivo Vivo.', goal: 'Lei: preditores de desvio cortam CPI de hazard de controle; mispredict ainda paga bolha no Dispositivo Vivo.', blurb: 'Lei: predição é profundidade de hazard de controle, não IPC mágico no Dispositivo Vivo.', reward: 'Preditor de desvio cristaliza' },


};

const REWARD_PT: Record<string, string> = {
  'sf.stall-tax': "Lâmpada de imposto de stall desbloqueada",
  'sf.add-w4': "Soma de 4 bits desbloqueada",
  'sf.add2': 'Somador ripple desbloqueado',
  'sf.alu-bit': "Fatia de ALU desbloqueada",
  'sf.alu-or': "Mux da ALU desbloqueado",
  'sf.alu-w4': "ALU de 4 bits desbloqueada",
  'sf.alu-w8': "ALU de 8 bits desbloqueada",
  'sf.and': 'Porta AND cristaliza',
  'sf.blink': "Inversor cristaliza",
  'sf.branch-pc': "Próx.-PC de branch desbloqueado",
  'sf.cache-hit': "Intuição de cache desbloqueada",
  'sf.cla-idea': "Intuição de CLA desbloqueada",
  'sf.cmos-inv': "Inversor CMOS aberto",
  'sf.cmos-nand': "Célula NAND compreendida",
  'sf.cmp-eq': "Comparador desbloqueado",
  'sf.cmp-gt': "Flag GT desbloqueada",
  'sf.code-and': "Blocos de função desbloqueados",
  'sf.counter2': "Contador desbloqueado",
  'sf.counter4': "Contador de 4 bits desbloqueado",
  'sf.cpi-reflect': "Intuição de CPI desbloqueada",
  'sf.datapath1': "Mapa de ciclo único desbloqueado",
  'sf.dec24': "Decodificador desbloqueado",
  'sf.edge-rise': "Detector de borda desbloqueado",
  'sf.fp-order': "Intuição de compare float desbloqueada",
  'sf.fsm-door': "Estado é necessário",
  'sf.fsm-toggle': "Pulso de FSM desbloqueado",
  'sf.full-add': 'Somador completo cristaliza',
  'sf.gate1-boss': 'Chefe Gate-1 concluído',
  'sf.gray2': "Contador Gray desbloqueado",
  'sf.half-add': 'Meio-somador cristaliza',
  'sf.handshake': "Handshake desbloqueado",
  'sf.jk-ff': "JK desbloqueado",
  'sf.kmap2': "Mapa-K desbloqueado",
  'sf.mem-bit': "Célula de memória desbloqueada",
  'sf.meta-sync': "Intuição de sincronizador desbloqueada",
  'sf.mutex-light': "Monitor de mutex desbloqueado",
  'sf.mux21': 'Seletor de caminho de dados desbloqueado',
  'sf.or-static': "OR estático certificado",
  'sf.path-synth': 'Síntese de caminho concluída',
  'sf.pipe-hazard': "Alfabetização de riscos desbloqueada",
  'sf.pla-sop': "Cobertura PLA desbloqueada",
  'sf.pri-enc': "Prioridade desbloqueada",
  'sf.reg-hold': "Estado cristaliza",
  'sf.reg-w4': "Banco de regs de 4 slots desbloqueado",
  'sf.regfile2': "Banco de regs desbloqueado",
  'sf.ring3': "Contador em anel desbloqueado",
  'sf.rom-lut': "Letramento de ROM desbloqueado",
  'sf.rv-decode': "Faixa de decode RV",
  'sf.rv-explain': "Eixo RV explicado",
  'sf.rv32i-build': "Construtor RV32I desbloqueado",
  'sf.rv32i-sum': 'Degrau do core cristaliza',
  'sf.seq-10': "Detector de sequência desbloqueado",
  'sf.setup-hold': "Contrato de timing certificado",
  'sf.setup-live': "Janela de captura sentida",
  'sf.shift-reg': "Cadeia de deslocamento desbloqueada",
  'sf.shift2': "Mux de shift desbloqueado",
  'sf.sr-nor': "Latch SR desbloqueado",
  'sf.timing-delay': "Intuição de atraso desbloqueada",
  'sf.traffic': "Codificador de semáforo desbloqueado",
  'sf.uart-shift': "Shift UART desbloqueado",
  'sf.voltage': "Abstração certificada",
  'sf.x86-micro': "Humildade do decode x86",
};

const EN: Record<string, Partial<MissionCopy>> = {
  'sf.add-w4': { desire: 'Add two nibbles — Sum and carry out — on the Living Device.', blurb: 'Width arc arithmetic — extend the 2-bit adder on the Living Device.' },
  'sf.add2': { desire: 'Add two 2-bit numbers — Sum and carry out — on the Living Device.', blurb: 'Arithmetic spine before CLA on the Living Device.' },
  'sf.alu-bit': { desire: 'One bit of the machine: add or pass B, selected by OP — on the Living Device.', blurb: 'Datapath heart — XOR + mux under budget on the Living Device.' },
  'sf.alu-or': { desire: 'OP chooses the function — the ALU mux story — on the Living Device.', blurb: 'Two function units + 2:1 mux — classic 1-bit ALU slice on the Living Device.' },
  'sf.alu-w4': { desire: 'OP picks XOR vs OR on a nibble — four bits, one control — on the Living Device.', blurb: 'Width arc: the 1-bit ALU becomes a bus on the Living Device.' },
  'sf.alu-w8': { desire: 'Same OP story on a byte — still one control bit — on the Living Device.', blurb: 'Transfer check: width is parameterization on the Living Device.' },
  'sf.and': { desire: 'The door opens only when two keys are turned — on the Living Device.', blurb: 'Conjunction as a rule the world can feel on the Living Device.' },
  'sf.blink': { desire: 'A button should make a lamp do the opposite — watch the Living Device.', blurb: 'Wire an inverter into the LED. Feel causality on the Living Device.' },
  'sf.branch-pc': { desire: 'Taken branch steers PC to the target; otherwise fall through — on the Living Device.', blurb: 'The mux every pipeline later fights over on the Living Device.' },
  'sf.cache-hit': { desire: 'The CPU asked for an address — did the line match?; Living Device stays dark on this closed-tool desk.', blurb: 'Cache is just compare + mux — MIT memory hierarchy opener — Living Device offline on purpose.' },
  'sf.cla-idea': { desire: 'Ripple carry is simple — and slow. Name the faster idea; Living Device stays dark on this closed-tool desk.', blurb: 'MIT arithmetic speed story without full CLA schematic — Living Device offline on purpose.' },
  'sf.cmos-inv': { desire: 'The NOT gate is a sealed chip — open it to the silicon story — on the Living Device.', blurb: 'Detail is inside the part. pMOS up, nMOS down on the Living Device.' },
  'sf.cmos-nand': { desire: 'NAND is the universal brick — see series nMOS and parallel pMOS — on the Living Device.', blurb: 'Series pull-down, parallel pull-up on the Living Device.' },
  'sf.cmp-eq': { desire: 'EQ is 1 only when A and B match — on the Living Device.', blurb: 'Compare is everywhere in branch logic on the Living Device.' },
  'sf.cmp-gt': { desire: 'GT is 1 only when A is 1 and B is 0 — on the Living Device.', blurb: 'Unsigned magnitude — ALU flag cousin on the Living Device.' },
  'sf.code-and': { desire: 'Stop redrawing the same rule — write the function once — on the Living Device.', blurb: 'Ports follow the def. Edit code → pins move on the Living Device.' },
  'sf.counter2': { desire: 'Each rising clock advances a 2-bit binary count — on the Living Device.', blurb: 'The heartbeat of digital time on the Living Device.' },
  'sf.counter4': { desire: 'A nibble walks 0→7 on successive edges — binary time — on the Living Device.', blurb: 'Ripple T-chain: each bit toggles when lower bits are all 1 on the Living Device.' },
  'sf.cpi-reflect': { desire: 'You named the stall — now connect it to cycles per instruction; Living Device stays dark on this closed-tool desk.', blurb: 'Lab 6 debrief — performance is a first-class digital outcome — Living Device offline on purpose.' },
  'sf.datapath1': { desire: 'Name the stages even when the clock is one long beat; Living Device stays dark on this closed-tool desk.', blurb: 'Before pipelining — understand the whole path — Living Device offline on purpose.' },
  'sf.dec24': { desire: 'Address AB lights exactly one of four lines — on the Living Device.', blurb: 'Memory chip select starts as a decoder on the Living Device.' },
  'sf.edge-rise': { desire: 'A single-cycle pulse when A rises — not while A stays high — on the Living Device.', blurb: 'Edge, not level — the other half of sequence work on the Living Device.' },
  'sf.fp-order': { desire: 'Integer magnitude order is not IEEE order — especially around sign and NaN; Living Device stays dark on this closed-tool desk.', blurb: 'MIT numerical methods meets digital — bitfields before FPU — Living Device offline on purpose.' },
  'sf.fsm-door': { desire: 'A door unlocks only after the secret pattern — history matters; Living Device stays dark on this closed-tool desk.', blurb: 'State is the resource combinational logic lacks — Living Device offline on purpose.' },
  'sf.fsm-toggle': { desire: 'Each rising enable, the bit flips — state is the previous Q — on the Living Device.', blurb: 'Smallest interesting FSM on the board on the Living Device.' },
  'sf.full-add': { desire: 'Three bits in — sum and carry out. The ALU\'s first real slice — on the Living Device.', blurb: 'Living arithmetic — half adder was the warmup on the Living Device.' },
  'sf.gate1-boss': { desire: 'Climate policy on the board, then offline design review — living then static; Living Device stays dark on this closed-tool desk.', blurb: 'Multi-domain boss: Boolean policy, CMOS inverter, register hold, then Blueprint Desk — Living Device offline on purpose.' },
  'sf.gray2': { desire: 'Count 00→01→11→10→00 — one bit flip per edge — on the Living Device.', blurb: 'Binary counters glitch multi-bit; Gray is the lab-safe walk on the Living Device.' },
  'sf.half-add': { desire: 'The score counter needs a one-bit sum and carry — on the Living Device.', blurb: 'The ALU atom on the Living Device.' },
  'sf.handshake': { desire: 'A producer and consumer need a contract — not just a wire; Living Device stays dark on this closed-tool desk.', blurb: 'MIT-style interconnect hygiene before SoC labs — Living Device offline on purpose.' },
  'sf.jk-ff': { desire: 'One cell that can set, reset, hold, or toggle on the clock — on the Living Device.', blurb: 'The universal edge-triggered bit on the Living Device.' },
  'sf.kmap2': { desire: 'Four minterms want fewer gates — group them; Living Device stays dark on this closed-tool desk.', blurb: 'Classic MIT boolean simplification before SOP wall-clock grind — Living Device offline on purpose.' },
  'sf.mem-bit': { desire: 'Store a bit when WE is high; hold when WE is low — on the Living Device.', blurb: 'Register file cell — the heart of memory write on the Living Device.' },
  'sf.meta-sync': { desire: 'An async button into one FF can go metastable — name the fix; Living Device stays dark on this closed-tool desk.', blurb: 'Every MIT lab that crosses clock domains hits this eventually — Living Device offline on purpose.' },
  'sf.mutex-light': { desire: 'Exactly one of G/Y/R may be hot — flag SAFE — on the Living Device.', blurb: 'FSM safety monitor — MIT lab mutual exclusion on the Living Device.' },
  'sf.mux21': { desire: 'Two data lanes, one select — route the right bit to Y — on the Living Device.', blurb: 'Select is the heart of datapaths on the Living Device.' },
  'sf.or-static': { desire: 'Design review — tools offline. Approve the OR policy; Living Device stays dark on this closed-tool desk.', blurb: 'No live values. Prove you can think without the animation — Living Device offline on purpose.' },
  'sf.path-synth': { desire: 'Before you leave the path — prove you can connect the dots; Living Device stays dark on this closed-tool desk.', blurb: 'End-of-path oral without the sim — Living Device offline on purpose.' },
  'sf.pipe-hazard': { desire: 'Pipe5 ran load-use and CPI rose — name the stall; Living Device stays dark on this closed-tool desk.', blurb: 'Pipeline intuition tied to Core lab CPI — Living Device offline on purpose.' },
  'sf.pla-sop': { desire: 'Three inputs — Y is 1 when at least two are 1 — on the Living Device.', blurb: 'ROM/PLA thinking: enumerate product terms, OR the covers on the Living Device.' },
  'sf.pri-enc': { desire: 'Two requests — A beats B. Report which line and if any request is active — on the Living Device.', blurb: 'Interrupt controllers start here on the Living Device.' },
  'sf.reg-hold': { desire: 'Y must remember D after CLK falls — combinational alone forgets — on the Living Device.', blurb: 'Register as state — first sequential beat on the Living Device.' },
  'sf.reg-w4': { desire: 'Two address bits pick which of four 1-bit cells to write/read — on the Living Device.', blurb: 'Width arc storage — address space grows before bit width of each word on the Living Device.' },
  'sf.regfile2': { desire: 'Write D into slot SEL; always read the selected slot — on the Living Device.', blurb: 'The ID/WB heart of every CPU datapath on the Living Device.' },
  'sf.ring3': { desire: 'A single hot token walks Q0→Q1→Q2→Q0 on each edge — on the Living Device.', blurb: 'Timing and sequencing without binary weight on the Living Device.' },
  'sf.rom-lut': { desire: 'A tiny table maps address AB to data Y — pure function memory — on the Living Device.', blurb: 'Memory without clocks — the other half of computers on the Living Device.' },
  'sf.rv-decode': { desire: 'Two funct bits pick ADD vs OR style ops on a toy slice — on the Living Device.', blurb: 'RISC-V path — decode selects ALU op on the Living Device.' },
  'sf.rv-explain': { desire: 'You assembled blocks — now defend the dataflow in words; Living Device stays dark on this closed-tool desk.', blurb: 'BUILD track debrief — MIT oral without claiming full silicon — Living Device offline on purpose.' },
  'sf.rv32i-build': { desire: 'Wire a labeled single-cycle spine on the board, then prove a program runs — on the Living Device.', blurb: 'BUILD track — assemble & connect (not a full gate-level core) on the Living Device.' },
  'sf.rv32i-sum': { desire: 'The pocket computer needs x5 = 1+2+3 — run it on the core, not on paper — on the Living Device.', blurb: 'RUN track — program proof on the teaching core on the Living Device.' },
  'sf.seq-10': { desire: 'Unlock only after bits 1 then 0 — history decides Y — on the Living Device.', blurb: 'Smallest useful FSM beyond toggle on the Living Device.' },
  'sf.setup-hold': { desire: 'Clocks don\'t forgive — data must arrive and stay; Living Device stays dark on this closed-tool desk.', blurb: 'Timing contract — MIT 6.1910 staple — Living Device offline on purpose.' },
  'sf.setup-live': { desire: 'Data must be ready before the edge — after capture, Q holds even if D moves while CLK stays high — on the Living Device.', blurb: 'Living setup/hold intuition on a real FF on the Living Device.' },
  'sf.shift-reg': { desire: 'On each rising clock, the bit moves D→Q0→Q1 — on the Living Device.', blurb: 'Serial-in state — foundation of SPI and pipelines on the Living Device.' },
  'sf.shift2': { desire: 'S chooses pass-through vs shift left (zero fill) — on the Living Device.', blurb: 'Tiny barrel: mux each output bit on the Living Device.' },
  'sf.sr-nor': { desire: 'Set and reset a bit with cross-coupled NORs — no clock edge — on the Living Device.', blurb: 'The original memory cell on the Living Device.' },
  'sf.timing-delay': { desire: 'A real inverter takes time — contamination delay before Y moves — on the Living Device.', blurb: 'Transport delay — MIT timing intuition without full STA on the Living Device.' },
  'sf.traffic': { desire: 'A 2-bit phase counter should light G, then Y, then R — never two greens — on the Living Device.', blurb: 'FSM outputs as decoded colors — classic MIT lab flavor on the Living Device.' },
  'sf.uart-shift': { desire: 'Each baud sample clocks the next serial bit deeper into the chain — on the Living Device.', blurb: 'The sampler behind every UART RX — start with the chain on the Living Device.' },
  'sf.voltage': { desire: 'Sensors spit messy voltages — when is a level a legal 0 or 1?; Living Device stays dark on this closed-tool desk.', blurb: 'Digital abstraction is a contract between modules — Living Device offline on purpose.' },
  'sf.x86-micro': { desire: 'x86 looks complex — split CISC into simple ops; Living Device stays dark on this closed-tool desk.', blurb: 'x86 path — decode cost intuition — Living Device offline on purpose.' },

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
  if (!id) return b;
  if (locale === "pt-BR") {
    const o = PT[id];
    if (!o) return b;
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
    return {
      title: o.title || b.title,
      desire,
      goal: o.goal || b.goal,
      blurb,
      reward: (o as MissionCopy).reward || REWARD_PT[id] || b.reward,
    };
  }
  const en = EN[id];
  if (!en) return b;
  return {
    title: b.title,
    desire: en.desire || b.desire,
    goal: b.goal,
    blurb: en.blurb || b.blurb,
    reward: b.reward,
  };
}

const HINT_PT: Record<string, string> = {
  'sf.add-w4': 'Lei: ripple S3..S0 + Cout. Soma 4 bits: edite CODE para a soma nibble completa.',
  'sf.add2': 'Lei: ripple Soma/Cout. Soma 2 bits: edite CODE (ou portas) para S1S0 e Cout.',
  'sf.alu-bit': 'Lei: OP escolhe o caminho. XOR no bit de soma; MUX2 seleciona B quando OP=1 senão A⊕B.',
  'sf.alu-or': 'Lei: Y = OP ? (A∨B) : (A⊕B). XOR e OR em paralelo, depois MUX2 (select OP).',
  'sf.alu-w4': 'Lei: OP escolhe XOR vs OR por bit. ALU 4 bits: edite CODE na largura nibble.',
  'sf.alu-w8': 'Lei: a mesma história de OP na largura byte. ALU 8 bits: edite CODE — XOR vs OR por bit.',
  'sf.and': 'Lei: Y = A∧B. Portas → AND entre A/B e Y. Ligue pino a pino (W), depois trave a previsão.',
  'sf.blink': 'Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y — depois alterne A.',
  'sf.not': 'Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y — depois alterne A.',
  'sf.inverter': 'Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y — depois alterne A.',
  'sf.branch-pc': 'Lei: Próx.-PC = TAKEN?TGT:PC+4. MUX2 escolhe TGT vs PC+4 em TAKEN.',
  'sf.cache-hit': 'Lei: hit = tag igual ∧ valid. Miss precisa buscar e reencher (ou stall).',
  'sf.cla-idea': 'Lei: G=A∧B, P=A⊕B. Lookahead de vai-um encurta o path ripple.',
  'sf.cmos-inv': 'Lei: CMOS complementar — pMOS sobe, nMOS desce. Clique duplo no NOT → nomeie caminhos, trave previsão + Teste.',
  'sf.cmos-nand': 'Lei: NAND = nMOS em série, pMOS em paralelo. Y=0 só quando A=B=1.',
  'sf.cmp-eq': 'Lei: Y=1 sse A==B. Coloque XNOR (ou XOR→NOT) entre A/B e Y.',
  'sf.cmp-gt': 'Lei: Y = A∧¬B. Maior-que 1-bit — AND + NOT em B.',
  'sf.code-and': 'Código: mude y = a para y = a and b. Portas ficam ligadas — prove a tabela.',
  'sf.counter2': 'Lei: binário +1 a cada borda. Dois regs, D0=NOT Q0, D1=Q0 XOR Q1, CLK compartilhado.',
  'sf.counter4': 'Lei: bit k alterna quando inferiores são 1. Quatro regs no CLK — contagem nibble.',
  'sf.cpi-reflect': 'Esqueleto: fração de pausa sobe CPI; encaminhamento + bolha residual de load-use.',
  'sf.datapath1': 'Esqueleto: nomeie trabalhos IF/ID/EX/MEM/WB e por que clock ≥ caminho crítico.',
  'sf.dec24': 'Lei: decode one-hot. Y0=¬A¬B, Y1=A¬B, Y2=¬A B, Y3=A B — exatamente uma lâmpada.',
  'sf.edge-rise': 'Lei: borda de subida ≠ nível. Atrase A num REGISTRADOR; Y = A AND NOT prev no mesmo ciclo.',
  'sf.first-light': 'Lei: Y=¬A. Primeira luz: coloque NOT entre A e Y — depois alterne A.',
  'sf.fp-order': 'Lei: ordem float ≠ ordem inteira. Papéis sinal/exp/frac — NaN e −0 são armadilhas clássicas.',
  'sf.fsm-door': 'Lei: Y(A) combinacional não tem memória. Porta precisa de estado (registrador/latch).',
  'sf.fsm-toggle': 'Lei: Q⁺ = T⊕Q. T-FF: XOR(T,Q) no D do REGISTRADOR, CLK na borda — Q alterna quando T=1.',
  'sf.full-add': 'Lei: Soma=A⊕B⊕Cin, Cout=maioria. Dois meio-somadores — XOR/XOR para Soma, AND/AND+OR para Cout.',
  'sf.gate1-boss': 'Lei: NAND = NOT(A∧B). Chefe vivo: monte NAND (ou AND→NOT). Limpe a verdade, depois o final estático na Mesa.',
  'sf.gray2': 'Lei: só um bit muda por borda. Dois regs + NOT para caminhada Gray.',
  'sf.half-add': 'Lei: Soma=A⊕B, Vai=A∧B. XOR→Soma e AND→Vai; ambas as portas compartilham A e B.',
  'sf.handshake': 'Esqueleto: transferência = ready∧valid; a contrapressão trava o produtor.',
  'sf.jk-ff': 'Lei: Q⁺ = J¬Q + ¬K Q. JK no D do REGISTRADOR no CLK — célula universal.',
  'sf.kmap2': 'Lei: cubra os 1s. Mapa-K 2 vars agrupa Y=A+B (OR de ANDs).',
  'sf.mem-bit': 'Lei: Q⁺ = WE?Din:Q no CLK. Mux Din vs Q com WE, captura na borda.',
  'sf.meta-sync': 'Lei: sincronizador de dois flops. O primeiro pode metastabilizar; o segundo amostra valor assentado.',
  'sf.mutex-light': 'Lei: SAFE one-hot. Edite CODE para exatamente uma de G/Y/R acesa.',
  'sf.mux21': 'Lei: Y = S?B:A. Coloque MUX2, ligue A/B/S e Y. S=0 escolhe A, S=1 escolhe B.',
  'sf.or-static': 'Esqueleto: preencha notas OR e envie.',
  'sf.path-synth': 'Esqueleto: ligue caminho mux/timing com um conserto de risco nomeado.',
  'sf.pipe-hazard': 'Esqueleto: load-use precisa pausa/bolha; encaminhamento ajuda ALU; branch é controle.',
  'sf.pla-sop': 'Lei: maioria Y=AB+AC+BC. Edite CODE ou portas — cobertura SOP.',
  'sf.pri-enc': 'Lei: A vence B. Y1=A, Y0=¬A∧B, V=A∨B.',
  'sf.reg-hold': 'Lei: Q⁺ = D na subida do CLK. Coloque REGISTRADOR: D e CLK in, Q out — segura entre bordas.',
  'sf.reg-w4': 'Lei: decode SEL, escreve em WE∧CLK. RF 4 slots: quatro regs + árvore MUX em SEL1/SEL0.',
  'sf.regfile2': 'Lei: porta de escrita + MUX de leitura. RF 2 slots: decode WE×SEL, hold-mux nos regs, MUX lê Q.',
  'sf.ring3': 'Lei: token one-hot roda. Três regs Q0→Q1→Q2→Q0 a cada borda de subida.',
  'sf.rom-lut': 'Lei: memória como função pura. LUT/ROM ou CODE y = a xor b.',
  'sf.rv-decode': 'Lei: S escolhe OR vs XOR. Caminho de decode: XOR e OR sob MUX — S seleciona.',
  'sf.rv-explain': 'Lei: fetch→decode→RF→ALU→DMEM→WB. Banco de regs escreve no WB quando rd é válido.',
  'sf.rv32i-build': 'Lei: espinha PC→IMEM→banco de regs→ALU→DMEM→WB. Ligue o caminho rotulado + A→BUF→Y; lab central Soma 1..3.',
  'sf.rv32i-sum': 'Lei: x5=6 prova o caminho. Core lab: Arch → Core lab, rode Soma 1..3 (fábrica RV32I opcional).',
  'sf.seq-10': 'Lei: detectar 1→0. Amostrar A no REGISTRADOR; Y = prev AND NOT A (borda de descida).',
  'sf.setup-hold': 'Lei: período ≥ clk→q + lógica_máx + setup; hold vs contaminação. Mesa de timing — nomeie os dois limites.',
  'sf.setup-live': 'Lei: cumpra setup/hold no flop. Coloque REGISTRADOR, D e CLK in, Q out.',
  'sf.shift-reg': 'Lei: cadeia D→Q a cada borda. Dois registradores D→r0→r1, CLK compartilhado. Rótulos r0/r1 ou Q0/Q1.',
  'sf.shift2': 'Lei: shift esquerdo vs passa. NOT/AND/MUX escolhem passa vs {A0,0}.',
  'sf.sr-nor': 'Lei: S seta, R reseta; proíba SR=11. Dois NORs cruzados — hold é 00.',
  'sf.timing-delay': 'Lei: atraso de transporte ≠ lógica. NOT entre A e Y; Teste amostra antes/depois do delay.',
  'sf.traffic': 'Lei: lâmpadas one-hot do estado. G=¬Q1¬Q0, Y=¬Q1 Q0, R=Q1 — nunca dois verdes.',
  'sf.uart-shift': 'Lei: serial desloca a cada CLK. SI→Q0→Q1→Q2.',
  'sf.voltage': 'Lei: 0 válido abaixo de VOL; faixa inválida; composição precisa VOH ≥ VIH.',
  'sf.x86-micro': 'Lei: decode de comprimento variável precisa de mais estado no front-end que RV fixo de 32 bits.',
};

function withLivingDeviceHint(message: string, locale: LocaleId): string {
  if (!message) return message;
  const closed =
    /Blueprint|static|offline|esqueleto|estático|sem sim|closed-tool|Mesa de/i.test(message);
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
  if (locale === "pt-BR" && id && HINT_PT[id]) return withLivingDeviceHint(HINT_PT[id]!, locale);
  return withLivingDeviceHint(fallback, locale);
}

/** Test helper — covered mission ids in PT overlay. */

export function missionCopyCoverageIds(): string[] {
  return Object.keys(PT);
}

export function scaffoldHintCoverageIds(): string[] {
  return Object.keys(HINT_PT);
}
