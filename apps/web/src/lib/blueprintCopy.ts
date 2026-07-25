/** Locale overlays for blueprint desk prompts (static MIT reviews). */
import type { LocaleId } from "./i18n";

export type BlueprintCopy = { prompt: string; hint?: string };

const PT: Record<string, BlueprintCopy> = {
  "sf.stall-tax": {"prompt": "CPI ≈ 1 + fração de stall. EXTRA = LU OR BR — por quê?", "hint": "Impostos se somam."},

  "sf.wb-mux": {"prompt": "Writeback single-cycle: WD = MEMTOREG ? MEM : ALU. Quando MEMTOREG=1? Por que o caminho de memória ainda limita o clock?", "hint": "Loads; período ≥ caminho mais lento."},

  "sf.or-cover": {"prompt": "Verdade Y=1 para AB em {01,10,11}. Por que Y=A∨B basta? Quantos produtos você evitou vs três mintermos?", "hint": "Um OR; off só em 00."},

  "sf.two-ff": {"prompt": "Sincronizador de dois flops: por que dois registradores em série no clock de destino? O que o primeiro arrisca e o que o segundo compra (MTBF)?", "hint": "Primeiro pode metaestabilizar; segundo amostra após resolver."},

  "sf.tag-hit": {"prompt": "Hit direct-mapped: o que se compara (tag)? Por que bit valid? No miss, o que acontece antes de servir a CPU?", "hint": "Tag+valid; miss busca bloco."},

  "sf.ready-valid": {"prompt": "Ready/valid: quando ocorre transferência? Quem segura dados sob contrapressão?", "hint": "Transfere com ready∧valid; produtor segura se ready cair."},

  "sf.load-use-stall": {"prompt": "Interlock load-use: BUBBLE = LOAD AND USE. Por que forward EX/MEM conserta ALU-ALU mas nem sempre lw→add? O que a bolha insere?", "hint": "Load chega em MEM; USE na próxima EX; bolha = NOP/interlock."},

  "sf.forward-mux": {"prompt": "Mux de forward: Y = FWD ? EX : RF. Quando FWD=1 após ALU alimentando a próxima instrução? O que ainda precisa de bolha no load-use?", "hint": "Forward = bypass antes do WB; load-use ainda pode bolhar."},

  "sf.and": {"prompt": "Preencha Y para (A,B)=(1,0) no papel. Qual único flip de entrada liga Y a partir desse estado?", "hint": "Y é 1 só quando ambas entradas são 1."},
  "sf.blink": {"prompt": "Sem rodar simulador: se A é 1, qual é Y num inversor? Em uma frase, por quê?", "hint": "Y é o complemento de A."},
  "sf.cache-hit": {"prompt": "Cache direct-mapped: o que se compara (tag)? Por que bit valid? Num miss, o que acontece antes de servir a CPU?", "hint": "Tag+valid; miss busca bloco."},
  "sf.cla-idea": {"prompt": "Para o bit i, defina Gi e Pi. Por que CLA calcula Cout mais rápido que ripple?", "hint": "Gi=Ai Bi; Pi=Ai⊕Bi; árvore em vez de ripple."},
  "sf.cmos-inv": {"prompt": "Para um inversor CMOS estático: qual device está on quando A=1? Qual é Y? Por que a rede deve ser inversora?", "hint": "nMOS on puxa Y a 0; rede unitária CMOS é inversora."},
  "sf.cmos-nand": {"prompt": "Por que AND não pode ser uma única porta CMOS estática? Como se obtém AND a partir de NAND?", "hint": "AND = NAND + inversor."},
  "sf.code-and": {"prompt": "Se um bloco de código é def f(a,b,c)->(y,z), quantos pinos de entrada e de saída aparecem?", "hint": "3 entradas, 2 saídas — portas seguem a assinatura."},
  "sf.cpi-reflect": {"prompt": "Se a cada 5 instruções há load-use com uma bolha, o que acontece com o CPI vs 1,0 ideal? Cite uma mitigação.", "hint": "CPI ≈ 1 + taxa_de_pausa. Encaminhamento ajuda; load-use ainda pode bolhar."},
  "sf.datapath1": {"prompt": "CPU de ciclo único estilo MIPS: o que IF busca? Onde leem registradores? O que EX calcula? Por que o clock cobre o pior caminho?", "hint": "IF=imem[PC]; caminho longo manda no clock."},
  "sf.fp-order": {"prompt": "Em IEEE-754 binary32: o que codificam sinal, expoente e fração? Por que comparar bits como inteiro signed erra a ordem?", "hint": "Expoente viesado; NaN unordered; −0/+0."},
  "sf.fsm-door": {"prompt": "Uma trava deve abrir só depois dos bits 1 então 0 em A. Por que uma tabela verdade A→Y não basta? O que o estado adiciona?", "hint": "Combinacional não lembra o passado; estado carrega história."},
  "sf.gate1-boss": {"prompt": "FINAL ESTÁTICO — sem simulação. 1) De Morgan: reescreva NOT(A AND B). 2) FETs do NAND2 CMOS estático? 3) Por que segurar Y entre ciclos precisa de registrador? 4) Se VOL=0.5 e VIH=3.5, VOH=3.0 é legal?", "hint": "¬(A∧B)=¬A∨¬B; 4 FETs; registrador=estado; VOH<VIH ilegal."},
  "sf.half-add": {"prompt": "Para A=1,B=1: Soma=? Carry/vai-um=? Por que Soma e Carry/vai-um nunca podem ser ambos 1 num meio-somador?", "hint": "Soma=A⊕B, Carry/vai-um=A∧B."},
  "sf.handshake": {"prompt": "Num handshake ready/valid: quando ocorre transferência? Quem trava sob contrapressão?", "hint": "Transfere quando ready∧valid; produtor segura dados se ready cair."},
  "sf.kmap2": {"prompt": "Verdade: Y=1 para AB em {01,10,11}. Descreva o K-map 2-var. Quais células agrupam? Que expressão sai?", "hint": "Grupos dão Y=A+B."},
  "sf.meta-sync": {"prompt": "O que é metaestabilidade num FF? Por que violar setup/hold aumenta a chance? Como dois flops ajudam?", "hint": "Segundo FF amostra após resolução; MTBF sobe."},
  "sf.or-static": {"prompt": "Complete mentalmente a tabela OR. Quando Y=0? Dê o dual de De Morgan de OR com NOT e AND.", "hint": "Y=0 só se A=B=0. A∨B = ¬(¬A ∧ ¬B)."},
  "sf.path-synth": {"prompt": "1) Como mux implementa seleção de operação da ALU? 2) Tmin ≥ t_clk-q + t_pd + t_setup. 3) Nomeie um risco e um conserto.", "hint": "Estrutura, timing, pipeline."},
  "sf.pipe-hazard": {"prompt": "lw x1,0(x2); add x3,x1,x4 em pipe 5 estágios sem bypass. Por que pausa? O que o encaminhamento conserta?", "hint": "Load chega em MEM; EX precisa antes."},
  "sf.rv-explain": {"prompt": "No esqueleto: o que o PC endereça? O que a IMEM devolve? Qual estágio lê o banco de regs? Quando escreve?", "hint": "Fetch→decode/read→execute→memory→writeback."},
  "sf.setup-hold": {"prompt": "FF: t_setup=80ps, t_hold=25ps, t_clk-q=40ps. Lógica 100–300ps. (1) Período mín? (2) Hold ok se t_cd=20ps?", "hint": "Tmin ≥ clk-q + pdmax + setup; hold vs contaminação."},
  "sf.voltage": {"prompt": "Se VOL máx=0,5V e VOH mín=4,0V, 0,4V é um 0 válido? 2,0V é válido? Um driver com VOH=3,5V pode dirigir um receptor com VIH mín=4,0V?", "hint": "0 válido abaixo de VOL; inválido entre limiares; VOH ≥ VIH."},
  "sf.x86-micro": {"prompt": "Por que decode x86 é mais difícil que RV32I? Mencione comprimento, prefixos e micro-ops.", "hint": "RV 32-bit fixo; x86 precisa length decoder."},


  "sf.alu-bit": {"prompt": "Uma fatia de ALU pode calcular SOMA=A⊕B ou repassar B. Em uma frase cada: (1) o que OP seleciona, (2) por que um mux após o XOR basta nesta fatia, (3) o que uma ALU mais larga reutiliza.", "hint": "OP escolhe caminho; mux após XOR; fatias se repetem na largura."},
  "sf.rv-decode": {"prompt": "Lanes de opcode RV32I vs um monte de portas: nomeie os campos que guiam enables de ALU/RF/DMEM, e um erro de decode que corrompe o WB em silêncio.", "hint": "opcode/funct/rd/rs/imm → controles; WB enable errado corrompe regs."},
  "sf.rv32i-sum": {"prompt": "Lab central Soma 1..3 termina com x5=6. Explique o loop: quais regs guardam a soma e a contagem, e o que faria x5 errado se WB estivesse desligado.", "hint": "Soma e contador em regs; sem WB a soma não grava."},

  "sf.mux21": {"prompt": "Um mux 2:1 escolhe A quando S=0 e B quando S=1. Sem desenhar portas: (1) escreva Y como expressão booleana, (2) o que falha se S flutuar, (3) cite um lugar onde a CPU usa mux.", "hint": "Y=(¬S∧A)∨(S∧B); S flutuante → X; PC/ALU/WB usam mux."},
  "sf.full-add": {"prompt": "Somador completo: Soma=A⊕B⊕Cin, Cout=maioria(A,B,Cin). Em uma frase cada: por que dois XORs para Soma e como Cout se liga aos carries do meio-somador.", "hint": "Dois meio-somadores + OR no carry; Soma é xor em cadeia."},
  "sf.cmp-eq": {"prompt": "Igualdade de bits A e B: por que XNOR (ou NOT de XOR) é a porta natural, e o que igualdade multi-bit faz com esses iguais por bit?", "hint": "Y=¬(A⊕B); multi-bit AND de iguais."},
  "sf.reg-hold": {"prompt": "Um registrador amostra D na subida do CLK e depois segura Q. O que ainda vale para Q se D mudar com CLK=0? Por que isso importa em pipelines?", "hint": "Q segura até a próxima borda; estágios isolam valores."},
  "sf.sr-nor": {"prompt": "Latch SR NOR cruzado: qual entrada força Q=1, qual força Q=0, e por que S=R=1 é proibido na forma NOR clássica?", "hint": "S seta, R reseta; S=R=1 luta e quebra complementaridade."},
  "sf.edge-rise": {"prompt": "Detector de borda de subida: Y pulsa quando A sobe. Por que precisa de uma cópia atrasada de A, e que combinação de portas faz um pulso de um ciclo?", "hint": "Reg atrasa A; Y=A∧¬prev."},
  "sf.counter2": {"prompt": "Contador binário de 2 bits: escreva equações de próximo estado para Q1Q0 (LSB alterna a cada borda; MSB quando LSB era 1). Por que um laço só combinacional não é contador?", "hint": "D0=¬Q0; D1=Q0⊕Q1; precisa estado/clock."},
  "sf.branch-pc": {"prompt": "Mux de próximo PC: NEXT = TAKEN ? TGT : PC+4. Nomeie as duas fontes, o que TAKEN significa num branch, e uma razão pela qual erro de predição dói no CPI.", "hint": "PC+4 vs alvo; TAKEN=branch tomado; flush/pausa sobe CPI."},
  "sf.mutex-light": {"prompt": "Verifique one-hot de lâmpadas: por que exatamente uma de G/Y/R deve estar acesa, e que teste booleano pega multi-hot ou todas apagadas com segurança?", "hint": "Mutex: um termo true; some XOR/popcount==1."},
  "sf.shift-reg": {"prompt": "Dois registradores em série compartilham CLK: após uma borda de subida, para onde foi o bit que estava em D do primeiro? Após duas bordas?", "hint": "1ª borda → Q0; 2ª → Q1; shift/pipeline."},

  "sf.fsm-toggle": {"prompt": "Flip-flop T: na subida do CLK, Q ← T⊕Q. Por que T=0 segura e T=1 alterna? Por que o XOR deve alimentar um registrador e não um laço só combinacional?", "hint": "T=0 → Q; T=1 → ¬Q; estado precisa de clock."},
  "sf.timing-delay": {"prompt": "NOT com atraso: Y fica no valor antigo até o delay passar. O que uma sim de atraso zero esconde, e por que corridas de timing ligam para contamination delay?", "hint": "Valor velho permanece; hold/race usam t_cd."},
  "sf.alu-w4": {"prompt": "Fatia ALU 4 bits: Y = OP ? (A|B) : (A^B). Como o desenho bit-sliced reutiliza o esquema de 1 bit, e que controle deve ser idêntico em todos os bits?", "hint": "Mesmo OP em todas as fatias; XOR vs OR."},
  "sf.add-w4": {"prompt": "Somador ripple 4 bits: explique como Cout do bit i vira Cin do i+1 e por que o caminho crítico cresce com a largura. Nomeie uma ideia mais rápida.", "hint": "Carry em cadeia; CLA/lookahead encurta."},
  "sf.reg-w4": {"prompt": "Banco de regs 4 slots de 1 bit: SEL escolhe o slot, WE+CLK escreve. O que se lê com WE=0, e por que o decode de SEL precisa ser seguro one-hot?", "hint": "Leitura do slot SEL; write enable por slot."},
  "sf.alu-w8": {"prompt": "ALU 8 bits via CODE/bus: a mesma história de OP do 1 bit, em vetores. Que bugs só aparecem na largura (ordem de bits, conexões parciais)?", "hint": "Endian/fatias; OP comum; buses completos."},
  "sf.rv32i-build": {"prompt": "Esqueleto PC→IMEM→RF→ALU→DMEM→WB: nomeie a função de cada estágio numa palavra e um fio que, se cortado, impede Sum 1..3 de gravar x5.", "hint": "Fetch/decode/exec/mem/wb; WE/WB críticos."},
  "sf.shift2": {"prompt": "Shift left 2 bits por mux: Y = S ? {A0,0} : {A1,A0}. Por que shift por mux é comum em ALUs, e o que se perde na saída esquerda?", "hint": "S escolhe caminho; LSB ganha 0; MSB sai."},
  "sf.gray2": {"prompt": "Contador Gray 2 bits: só um bit muda por passo. Por que isso ajuda interfaces assíncronas, e dê D0/D1 em termos de Q?", "hint": "Um bit por transição; D0=¬Q1, D1=Q0 típico."},
  "sf.pla-sop": {"prompt": "Maioria em SOP: Y=AB+AC+BC. Por que PLA encaixa bem, e quantos produtos no mínimo?", "hint": "Três produtos OR-ados; plano AND + plano OR."},
  "sf.uart-shift": {"prompt": "Shift estilo UART 3 bits: Q0←SI, Q1←Q0, Q2←Q1 a cada borda de subida. Após 3 bordas, onde está o primeiro bit amostrado? Por que amostrar no meio do bit em UARTs reais?", "hint": "Primeiro bit chega em Q2; meio-bit evita borda."},
  "sf.regfile2": {"prompt": "Banco de regs 2 slots: WE+SEL+CLK escreve, Q lê SEL. Contraste com dois registradores independentes que sempre atualizam.", "hint": "Só o slot SEL grava; leitura multiplexada."},
  "sf.alu-or": {"prompt": "Y=(A⊕B) se OP=0 senão (A∨B). Conte o controle: uma unidade de op, um select. Quando OR substituiria ADD numa ALU didática?", "hint": "OP→mux; lógica vs aritmética."},
  "sf.counter4": {"prompt": "Contador 4 bits: como a cadeia de enable (alterna quando bits baixos são 1) generaliza o caso 2 bits? Por que não fazer gate de clock em cada bit sem cuidado?", "hint": "T_i = AND dos bits baixos; skew/hazard."},
  "sf.add2": {"prompt": "Ripple 2 bits: S0/C0 do meio/completo do LSB, depois S1/Cout. Escreva Cout em gera/propaga (G/P) ou nas portas que usou.", "hint": "Carry encadeado; Cout do estágio alto."},
  "sf.mem-bit": {"prompt": "Célula com habilitação de escrita: D=(WE∧Din)∨(¬WE∧Q) num registrador. Por que isso é um mux, e o que acontece com WE=0 numa borda?", "hint": "Mux segura Q; WE=0 → hold."},
  "sf.ring3": {"prompt": "Anel one-hot 3 bits: semente 100 e rotaciona a cada borda de subida. Por que evitar multi-hot ilegal, e como ressemear com segurança?", "hint": "Um 1 circula; reset/semente se corromper."},
  "sf.jk-ff": {"prompt": "JK via D=(J∧¬Q)∨(¬K∧Q). Mapeie combos J/K para hold/set/reset/toggle (manter/setar/zerar/alternar). Por que JK é mais rico que D puro para ensinar entradas de FSM?", "hint": "00 hold/manter, 10 set, 01 reset, 11 toggle."},
  "sf.dec24": {"prompt": "Decodificador 2-para-4: one-hot Y0..Y3 a partir de A,B. Escreva os quatro minterms e um uso em decode de endereço de memória.", "hint": "Y0=¬A¬B … Y3=AB; chip select."},
  "sf.pri-enc": {"prompt": "Encoder de prioridade: A ganha de B. Explique Y1=A, Y0=¬A∧B, V=A∨B e o que V significa para “sem pedido”.", "hint": "A prioritário; V=0 ⇒ idle."},
  "sf.cmp-gt": {"prompt": "1 bit A>B é A∧¬B. Como montar > unsigned multi-bit a partir do MSB e igualdade dos bits altos?", "hint": "MSB decide; se iguais, desce."},
  "sf.setup-live": {"prompt": "Janela de captura: Q segue D só no 0→1. Por que D deve estar estável antes da borda (setup) e por que mudar D com CLK=1 não pode corromper Q?", "hint": "Setup antes da borda; nível alto não amostra de novo."},
  "sf.traffic": {"prompt": "Lâmpadas a partir de Q1Q0: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1. Por que codificar fases em estado binário e decodificar para lâmpadas one-hot?", "hint": "Estado compacto; saídas one-hot amigáveis."},
  "sf.seq-10": {"prompt": "Detector Mealy do padrão 10: Y=1 quando prev A era 1 e agora A é 0. Contraste saídas Mealy (entrada+estado) vs Moore (só estado).", "hint": "Mealy usa entrada atual; Moore só estado."},
  "sf.rom-lut": {"prompt": "ROM/LUT de Y=A⊕B: quais linhas de endereço são A,B e quais linhas guardam 1? Por que LUTs são o tecido de FPGAs?", "hint": "Endereço=entradas; 01 e 10 → 1; função programável."},
  "sf.open-drain": {"prompt": "Uma linha open-drain/open-collector fica idle em alto por pull-up. Qual nível quando ninguém afunda? Qual nível quando qualquer dispositivo afunda 0? Nomeie wired-AND / 0-domina como composição de linha compartilhada no Dispositivo Vivo.", "hint": "Idle = pull-up 1. Qualquer sink força 0 — wired-AND · Dispositivo Vivo."},
  "sf.noise-fanout": {"prompt": "Defina margens de ruído NMH e NML com VOH/VIH/VIL/VOL. O que fanout significa para a saída de uma porta, e por que níveis legais ainda podem falhar composição sob carga no Dispositivo Vivo?", "hint": "NMH=VOH−VIH, NML=VIL−VOL. Fanout carrega o driver · Dispositivo Vivo."},

  "sf.tri-state": {"prompt": "Com EN=0 num driver tri-state, qual valor de quatro estados é Y? Se dois drivers habilitados dirigem níveis opostos num net, o que você lê e por quê? Nomeie disciplina de enable como contrato de composição em barramentos no Dispositivo Vivo.", "hint": "Desligado → Z (silêncio). Dois enables opostos → X (briga/contenção) · Dispositivo Vivo."},
  "sf.static-hazard": {"prompt": "O que é um hazard static-1? Dê um SOP de dois produtos (ex.: F=A·B + A'·C) que pode glitchar 1→0→1 quando uma entrada muda enquanto F deveria ficar 1, e nomeie o termo de consenso/cover que remove. O tecido do Dispositivo Vivo fica honesto — lâmpadas ainda decidem depois de reconstruir.", "hint": "Mesmo 1 estável, 0 breve na passagem de covers — adicione consenso (ex.: B·C) · Dispositivo Vivo."},

  "sf.dynamic-hazard": {"prompt": "O que é um hazard dinâmico? Como difere de static-1/static-0? Dê intuição multi-caminho para um blip 0→1→0 (ou 1→0→1) enquanto a função estável é constante — corrida de caminhos, não tabela errada. O Dispositivo Vivo ainda decide depois das eletivas.", "hint": "F estável, pulso oposto por corridas multi-caminho · Dispositivo Vivo."},
  "sf.mealy-moore": {"prompt": "Defina saídas Mealy vs Moore: Y=f(estado,entrada) vs Y=f(estado). Qual pode mudar no mesmo ciclo que a entrada? Dê um motivo de glitch/timing para preferir Moore numa FSM no Dispositivo Vivo, e quando Mealy ainda ganha latência.", "hint": "Mealy no mesmo ciclo da entrada; Moore espera estado — contrato de timing de saída · Dispositivo Vivo."},
  "sf.priority-encoder": {"prompt": "Priority encoder: quando várias linhas de request estão high, qual índice é reportado? O que o bit valid significa quando todo request é 0? Como uma árvore de compare/select ainda reduz delay versus uma cadeia flat de prioridade no Dispositivo Vivo?", "hint": "Maior índice vence; V=0 iff nenhum request · Dispositivo Vivo."},
  "sf.mag-compare": {"prompt": "Comparador de magnitude: como GT/EQ/LT cascateiam a partir do MSB? Quando os MSBs batem, o que vem depois? Dê um motivo para um comparador dedicado ainda diferir de “subtraia e leia flags” no Dispositivo Vivo.", "hint": "MSB decide a primeira diferença · Dispositivo Vivo."},
  "sf.johnson-ring": {"prompt": "Ring vs Johnson: quantos estados únicos um ring de n bits anda, e quantos um Johnson twisted-ring anda? Por que códigos ilegais aparecem após power-up, e que recovery ainda protege as lâmpadas do Dispositivo Vivo?", "hint": "Ring = n estados; Johnson ≈ 2n · Dispositivo Vivo."},
  "sf.schmitt-pull": {"prompt": "Schmitt trigger: o que é histerese entre limiares de subida e descida, e por que rejeita bordas lentas/ruídosas? Quando um bus está undriven (Z), o que pull-up e pull-down ainda definem no Dispositivo Vivo?", "hint": "Dois limiares + resistor de idle · Dispositivo Vivo."},
  "sf.async-fifo": {"prompt": "Async FIFO: por que codificar ponteiros write/read em Gray antes de cruzar domínios de clock? O que ainda falha se você comparar ponteiros binários crus entre domínios? Como full e empty são derivados após sincronizadores no Dispositivo Vivo?", "hint": "Gray, depois sync, depois compare · Dispositivo Vivo."},
  "sf.timing-diagram": {"prompt": "No diagrama de timing de um flip-flop, onde setup é medido em relação à borda ativa de clock, e onde hold é medido? Como parece uma janela data valid, e por que hold pode falhar mesmo com período/setup ok no Dispositivo Vivo?", "hint": "Setup antes da borda; hold depois · Dispositivo Vivo."},
  "sf.endian-align": {"prompt": "Endianness: em little-endian, qual byte de uma word de 32 bits fica no endereço mais baixo? O que é um alignment fault, e quando a CPU ainda pode permitir loads unaligned com penalidade no Dispositivo Vivo?", "hint": "LSB no endereço baixo em LE · Dispositivo Vivo."},
  "sf.booth-float": {"prompt": "Booth multiply: como examinar pares de bits/recodificar reduz ciclos de add versus shift-add ingênuo? IEEE-754: nomeie sign, exponent, mantissa e o que o bias faz no expoente. O que NaN e infinity ainda sinalizam no Dispositivo Vivo?", "hint": "Recode multiplies; campos float com bias · Dispositivo Vivo."},
  "sf.debounce-sync": {"prompt": "Debounce vs sincronizador: o que um filtro de tempo/majority remove de uma chave mecânica, e o que uma cadeia de dois flops ainda faz depois que os níveis parecem limpos? Por que metastability não é o mesmo problema que bounce no Dispositivo Vivo?", "hint": "Filtre bounce no tempo; sync amostra async · Dispositivo Vivo."},
  "sf.uart-pwm": {"prompt": "UART: qual bit inicia um frame async, o que segue, e o que o stop bit garante no idle-high? PWM: como duty cycle define potência média, e o que ainda limita a largura mínima de pulso no Dispositivo Vivo?", "hint": "Start low, stop high; duty = fração on-time · Dispositivo Vivo."},
  "sf.spi-i2c": {"prompt": "SPI: o que CPOL e CPHA escolhem sobre clock idle e borda de sample, e o que chip-select ainda faz no multi-drop? I2C: como START aparece em SDA/SCL, e quem dirige ACK no nono clock no Dispositivo Vivo?", "hint": "Bordas SPI+CS; start I2C e bit ACK · Dispositivo Vivo."},
  "sf.lfsr-crc": {"prompt": "LFSR: como taps de feedback fazem um PRBS de comprimento máximo, e por que o estado all-zero deve ser evitado ou locked out? CRC: como a mesma estrutura shift+XOR acumula um remainder serial no Dispositivo Vivo?", "hint": "Taps XOR no shift; CRC é divisão polinomial · Dispositivo Vivo."},
  "sf.onehot-encode": {"prompt": "Encoding one-hot vs binary de FSM: qual precisa de mais flops, qual simplifica a lógica de next-state, e que códigos ilegais ainda exigem arco de recovery no Dispositivo Vivo?", "hint": "Um flop/estado vs empacote log2 · Dispositivo Vivo."},
  "sf.barrel-shifter": {"prompt": "Barrel shifter: como uma árvore de mux em estágios desloca qualquer quantidade num passe combinacional? O que ainda difere entre shift lógico, aritmético e rotate no Dispositivo Vivo?", "hint": "Estágios log de muxes 2^k · Dispositivo Vivo."},
  "sf.mmio-trap": {"prompt": "MMIO: como registradores de device aparecem no mapa de endereços da CPU? O que uma tabela de vetores de interrupt indexa, e como um syscall trap ainda entra em código privilegiado no Dispositivo Vivo?", "hint": "Loads batem regs; IVT→handler; trap sobe modo · Dispositivo Vivo."},
  "sf.cache-write-tlb": {"prompt": "Writes de cache: write-through vs write-back vs write-allocate — qual precisa de dirty bit? TLB: o que o hardware faz num miss antes da referência aos dados, e o que um page fault ainda entrega ao software no Dispositivo Vivo?", "hint": "Dirty bit no WB; miss de TLB → walk/fault · Dispositivo Vivo."},
  "sf.microcode-stack": {"prompt": "Controle microcoded: como um microstore passa instruções multi-cycle, e quando controle hardwired ainda é preferível? Stack/ABI: o que o caller salva vs callee, e o que o return address ainda precisa no Dispositivo Vivo?", "hint": "Microstore sequencia; ABI dona spill/return · Dispositivo Vivo."},
  "sf.vga-ps2": {"prompt": "VGA: o que hsync e vsync marcam, e por que o vídeo ativo fica fora do blanking porch? PS/2: como clock/data open-drain emolduram um scan code, e o que o host ainda faz segurando clock low no Dispositivo Vivo?", "hint": "Sync no porch; host PS/2 pode segurar clock · Dispositivo Vivo."},
  "sf.reset-cdc": {"prompt": "Reset: por que assert async e deassert sync por uma cadeia sincronizadora? CDC: nomeie dois métodos legais de crossing multi-bit e um caminho multi-bit cru ainda proibido no Dispositivo Vivo.", "hint": "Cadeia de reset sync; CDC via Gray/handshake/FIFO · Dispositivo Vivo."},
  "sf.sync-fifo-arb": {"prompt": "Sync FIFO: como ponteiros write/read fazem wrap e definem full/empty num domínio de clock? Arbiter: como priority vs round-robin ainda escolhe um grant, e que regra ready/valid ainda evita perda de dados no Dispositivo Vivo?", "hint": "Ponteiros same-clock; um grant + ready/valid · Dispositivo Vivo."},
  "sf.ecc-hamming": {"prompt": "Hamming SECDED: como bits de paridade identificam qual bit de dados flipou, e o que a paridade overall extra ainda detecta que correção single-error sozinha perde no Dispositivo Vivo?", "hint": "Syndrome localiza; paridade overall marca doubles · Dispositivo Vivo."},
  "sf.hazard-forward": {"prompt": "Hazards de pipeline: o que uma unidade de hazard-detect compara, quando forwarding esconde um hazard RAW, e quando um stall de load-use ainda insere bubble no Dispositivo Vivo?", "hint": "Compare regs; forward quando pronto; stall load-use · Dispositivo Vivo."},
  "sf.dma-bus": {"prompt": "DMA: quem dirige address/data durante um block move, e o que a CPU ainda faz? Bus simples: nomeie request/grant e por que a fase de data ainda precisa de ready/valid ou ack no Dispositivo Vivo.", "hint": "DMA mastera blocos; grant de bus + handshake · Dispositivo Vivo."},
  "sf.pll-adc": {"prompt": "PLL: que loop trava a fase de saída a uma referência, e o que ainda acontece antes do lock? ADC: o que sample rate e bit width decidem, e por que filtro anti-alias ainda importa no Dispositivo Vivo?", "hint": "PLL trava fase; ADC quantiza samples · Dispositivo Vivo."},
  "sf.scoreboard-csr": {"prompt": "Scoreboard: que estado in-flight é rastreado, e quando issue faz stall? CSR: nomeie dois papéis de estado de máquina (status/cause/epc) e por que privilégio ainda faz gate de writes no Dispositivo Vivo.", "hint": "Rastreie ops; CSRs são estado privilegiado · Dispositivo Vivo."},
  "sf.jtag-scan": {"prompt": "JTAG: nomeie papéis de TCK/TMS/TDI/TDO e o que um TAP controller sequencia. Scan: como uma scan chain torna flops controláveis/observáveis para ATPG, e o que ainda precisa valer para as lâmpadas do modo missão ficarem honestas no Dispositivo Vivo?", "hint": "Portas TAP + shift de scan para ATPG · Dispositivo Vivo."},
  "sf.clock-power-gate": {"prompt": "Clock gating vs power gating: qual para toggles mantendo estado, qual corta VDD e precisa de retention/isolation? Que falha de glitch ou isolation ainda corrompe lâmpadas no Dispositivo Vivo?", "hint": "Clock gate toggles; power gate VDD + retention · Dispositivo Vivo."},
  "sf.atomics-lrsc": {"prompt": "Atomics: o que a atomicidade read-modify-write garante a outros masters? LR/SC: como uma reservation falha SC após write interveniente, e que risco de livelock ainda precisa de história de forward-progress no Dispositivo Vivo?", "hint": "RMW indivisível; SC falha se reservation quebra · Dispositivo Vivo."},
  "sf.mesi-coherence": {"prompt": "MESI: o que uma cache pode fazer em M vs E vs S vs I? Num store em linha Shared, que ação de bus ainda roda antes de Modified, e por que hits stale silenciosos são ilegais no Dispositivo Vivo?", "hint": "Um writer Modified; S precisa upgrade para store · Dispositivo Vivo."},
  "sf.noc-router": {"prompt": "Roteador NoC: o que routing, virtual channels e flow control credit/ready-valid previnem cada um? Nomeie uma causa de deadlock e um turn-model ou escape-path ainda exigido no Dispositivo Vivo.", "hint": "Rota+VC+créditos; evite deadlocks · Dispositivo Vivo."},
  "sf.timer-irq": {"prompt": "Timer: como um registrador compare gera interrupt de timer? Controlador de IRQ: o que priority, claim e complete ainda fazem para handlers aninhados ficarem seguros no Dispositivo Vivo?", "hint": "Compare gera IRQ; claim/complete o handler · Dispositivo Vivo."},
  "sf.page-table-walk": {"prompt": "Walk de page table: o que o hardware faz num miss de TLB antes do acesso aos dados? O que bits de permissão da folha ainda significam, e quando um fault ainda faz trap para software no Dispositivo Vivo?", "hint": "Miss → anda níveis; PTE folha faz gate · Dispositivo Vivo."},
  "sf.muldiv-unit": {"prompt": "Hardware mul vs div: por que multiply costuma ser one-cycle ou short-pipe enquanto divide fica multi-cycle iterativo? Que caminho busy/scoreboard ou exception ainda protege ops mais jovens no Dispositivo Vivo?", "hint": "Mul largo/array; div iterativo + busy · Dispositivo Vivo."},
  "sf.i2s-audio": {"prompt": "I2S: o que SCK, WS e SD carregam cada um, e como word-select marca slots left/right? O que ainda acontece com o áudio se o producer fizer underrun no Dispositivo Vivo?", "hint": "SCK/WS/SD; WS emoldura L/R · Dispositivo Vivo."},
  "sf.axi-lite": {"prompt": "AXI-lite: nomeie grupos de canais write vs read e o que VALID/READY garante. Por que um slave ainda deve devolver respostas B/R, e que deadlock aparece se READY depende de VALID ilegalmente no Dispositivo Vivo?", "hint": "AW/W/B e AR/R com VALID/READY · Dispositivo Vivo."},
  "sf.qspi-flash": {"prompt": "QSPI: como modos 1-1-4 ou 1-4-4 mudam a largura de pinos command/addr/data? O que é XIP, e que disciplina de CS/clock ainda protege placas multi-slave no Dispositivo Vivo?", "hint": "Fases de dados largas; XIP mapeia flash · Dispositivo Vivo."},
  "sf.can-ctrl": {"prompt": "CAN: como a arbitragem bitwise dominant/recessive escolhe o vencedor sem master? O que ACK e error frames ainda fazem pela integridade no Dispositivo Vivo?", "hint": "IDs em wire-AND; ACK/error protegem · Dispositivo Vivo."},
  "sf.delay-slot": {"prompt": "Branch delay slot: qual instrução ainda executa após um branch taken numa ISA com delay slot? Por que máquinas depois trocaram delay slots arquiteturais por predict/squash, e que custo de control-hazard permanece no Dispositivo Vivo?", "hint": "Slot executa; moderno squash+predict · Dispositivo Vivo."},
  "sf.split-cache": {"prompt": "L1 I/D split: que acesso paralelo o Harvard L1 compra? Depois de um store que escreve uma linha de instrução, que invalidate/fence ainda mantém o fetch coerente no Dispositivo Vivo?", "hint": "I/D paralelo; store precisa I-inval/fence · Dispositivo Vivo."},
  "sf.watchdog-por": {"prompt": "POR vs watchdog: que condição libera power-on reset, e que falha um watchdog pega se o firmware trava? Por que filtrar glitches nos dois antes de confiar nas lâmpadas do Dispositivo Vivo?", "hint": "POR espera rails; watchdog precisa de kicks · Dispositivo Vivo."},
  "sf.mipi-csi": {"prompt": "MIPI CSI: para que servem modos high-speed vs low-power, e como short packets de frame/line limitam uma imagem? Que disciplina de clock/data lane ainda mantém pixels alinhados no Dispositivo Vivo?", "hint": "Lanes HS/LP; short packets limitam frames · Dispositivo Vivo."},
  "sf.usb-device": {"prompt": "Dispositivo USB: o que são endpoints IN/OUT, e o que a enumeration atribui? Como ACK/NAK/STALL ainda implementam flow control para o host não overrunar buffers no Dispositivo Vivo?", "hint": "Host enumera; endpoints + ACK/NAK/STALL · Dispositivo Vivo."},
  "sf.pcie-link": {"prompt": "PCIe: nomeie as três camadas e o que o LTSSM conquista antes de L0. O que créditos de data-link ainda previnem quando os TLPs finalmente fluem no Dispositivo Vivo?", "hint": "Camadas + LTSSM treinam; créditos ritmam TLPs · Dispositivo Vivo."},
  "sf.secure-boot": {"prompt": "Secure boot: o que é a raiz de confiança, o que recebe check de assinatura antes do handoff, e que caminho seguro permanece se a verificação falhar no Dispositivo Vivo?", "hint": "Raiz ROM verifica imagem assinada · Dispositivo Vivo."},
  "sf.crypto-aes": {"prompt": "AES: nomeie as quatro transforms de round em nível de bloco. Por que ECB costuma ser inseguro para dados estruturados, e o que um counter/IV ainda fornece em modos classe CTR no Dispositivo Vivo?", "hint": "Transforms de round; modo encadeia blocos · Dispositivo Vivo."},
  "sf.iommu-map": {"prompt": "IOMMU: que endereço o device apresenta, o que o IOMMU anda/traduz, e o que acontece num fault de permissão para um master bugado não rabiscar a DRAM inteira no Dispositivo Vivo?", "hint": "VA de device→PA; fault isola DMA ruim · Dispositivo Vivo."},
  "sf.fpu-pipe": {"prompt": "Pipeline FPU: por que add/mul FP são multi-cycle versus ALU inteira? Que caminho busy/scoreboard ou forward ainda protege ops mais jovens, e onde o rounding ainda fica no Dispositivo Vivo?", "hint": "FP multi-cycle + scoreboard/round · Dispositivo Vivo."},
  "sf.sd-emmc": {"prompt": "SD/eMMC: o que viaja em CMD vs DAT, e o que a inicialização do card estabelece antes de reads em bloco? Por que CRC ainda importa nos caminhos de storage do Dispositivo Vivo?", "hint": "CMD comanda; DAT blocos + CRC · Dispositivo Vivo."},
  "sf.hdmi-link": {"prompt": "Link classe HDMI: o que o pixel clock trava, e o que as lanes de dados TMDS carregam no active video vs blanking? Por que blanking ainda precisa existir nos pipelines de display do Dispositivo Vivo?", "hint": "PCLK + TMDS; blanking carrega controle · Dispositivo Vivo."},
  "sf.virtio-queue": {"prompt": "Virtio: o que vive na tríade descriptor/avail/used, e o que um kick/notify ainda faz? Por que barreiras de memória ainda são exigidas para o device ver descriptors coerentes no Dispositivo Vivo?", "hint": "Anéis + kick; barreiras antes do notify · Dispositivo Vivo."},
  "sf.sha-trng": {"prompt": "Hash classe SHA: o que uma compression function faz ao longo dos blocos da mensagem? TRNG: por que testar health da entropia antes de gerar chaves, e o que falha se você tratar um LFSR como entropia verdadeira no Dispositivo Vivo?", "hint": "Comprima blocos no digest; TRNG ≠ LFSR · Dispositivo Vivo."},
  "sf.gpio-pinmux": {"prompt": "GPIO/pinmux: o que a seleção de função alternate muda num pad, e quais settings de direção/pull/drive ainda precisam combinar com o net externo no Dispositivo Vivo?", "hint": "Mux da função; combine dir/pull/drive · Dispositivo Vivo."},
  "sf.sg-dma": {"prompt": "DMA scatter-gather: o que cada descriptor guarda, como o engine encadeia, e que caminho de completion ainda avisa o software que a transferência terminou no Dispositivo Vivo?", "hint": "Lista de descriptor anda buffers; IRQ completa · Dispositivo Vivo."},
  "sf.cxl-link": {"prompt": "CXL: que problemas os protocolos .io vs .cache vs .mem resolvem? Por que a coerência ainda precisa rodar quando um device segura memória cacheable do host no Dispositivo Vivo?", "hint": ".io/.cache/.mem; coerência ainda vale · Dispositivo Vivo."},
  "sf.hbm-stack": {"prompt": "HBM: o que o stacking compra versus DDR largo, e para que servem channels/pseudo-channels? Por que refresh e timing ainda limitam correção quando se persegue bandwidth no Dispositivo Vivo?", "hint": "Canais largos empilhados; refresh ainda manda · Dispositivo Vivo."},
  "sf.ucie-die": {"prompt": "UCIe/D2D: o que um link die-to-die transporta versus um hop de NoC on-die, e quando você ainda precisa de retimers ou advanced packaging no Dispositivo Vivo?", "hint": "Flits D2D + sideband; package limita alcance · Dispositivo Vivo."},
  "sf.i3c-bus": {"prompt": "I3C vs I2C: o que a assignment dinâmica de endereço compra, e como interrupts in-band ainda compartilham SDA/SCL sem um terceiro fio no Dispositivo Vivo?", "hint": "Addr dinâmico + IBI em dois fios · Dispositivo Vivo."},
  "sf.ethernet-mac": {"prompt": "MAC Ethernet: o que preamble/SFD e FCS fazem cada um, e o que o MAC ainda entrega a um PHY? Por que o CRC deve dropar frames corrompidos no Dispositivo Vivo?", "hint": "Frame + FCS; PHY serializa · Dispositivo Vivo."},
  "sf.dram-ctrl": {"prompt": "Controlador DRAM: o que ACTIVATE, PRECHARGE e REFRESH estabelecem cada um? Por que tRCD/tRP ainda precisam ser respeitados ao perseguir bandwidth no Dispositivo Vivo?", "hint": "ACT/PRE/REF com timing; banks paralelizam · Dispositivo Vivo."},
  "sf.serdes-cdr": {"prompt": "SerDes: o que um serializer abandona versus um bus paralelo largo? CDR: como o clock é recuperado das transições, e por que o lock precisa completar antes de confiar nos payloads do Dispositivo Vivo?", "hint": "Paralelo↔serial; CDR trava nas bordas · Dispositivo Vivo."},
  "sf.tpm-puf": {"prompt": "TPM: o que um PCR extend registra ao longo do boot? PUF: que variação física vira segredo, e por que o enrollment ainda precisa bindar antes da attestation no Dispositivo Vivo?", "hint": "PCR estende medições; PUF precisa enroll · Dispositivo Vivo."},
  "sf.nvme-queue": {"prompt": "NVMe: o que é uma submission vs completion queue, e o que tocar um doorbell ainda diz ao controller? Por que pareá-las para o software não ficar preso fazendo polling na memória do Dispositivo Vivo?", "hint": "SQ/CQ + doorbell; IRQ completa · Dispositivo Vivo."},
  "sf.linker-elf": {"prompt": "Linker/ELF: o que .text/.data/.bss significam, o que é uma relocation, e que entry point ainda inicia a imagem no Dispositivo Vivo?", "hint": "Seções + relocs; e_entry inicia · Dispositivo Vivo."},
  "sf.hypervisor-vm": {"prompt": "Hypervisor: o que torna uma instrução sensível o bastante para VM-exit, e o que a tradução stage-2 ainda protege quando um guest anda as próprias page tables no Dispositivo Vivo?", "hint": "Ops sensíveis saem; S2 traduz PA do guest · Dispositivo Vivo."},
  "sf.frac-pll": {"prompt": "PLL fractional-N: como modular o divider gera razões de multiply não inteiras, e que jitter/spurs ainda limitam clocks limpos no Dispositivo Vivo?", "hint": "Module N para passos finos; cuide do jitter · Dispositivo Vivo."},
  "sf.formal-bmc": {"prompt": "BMC: o que significa unrolling limitado, o que SAT/SMT decide, e como um counterexample ainda mapeia para um trace de debug no Dispositivo Vivo?", "hint": "Unroll k; SAT acha CEX em waveform · Dispositivo Vivo."},
  "sf.openroad-flow": {"prompt": "Fluxo estilo OpenROAD: ordene synth, place, CTS e route. O que uma violação de timing ainda força você a mudar, e por que as leis funcionais do Dispositivo Vivo têm que passar antes de caçar DRC no silício?", "hint": "Synth→place→CTS→route; função antes de DRC · Dispositivo Vivo."},
  "sf.dvfs-island": {"prompt": "DVFS: o que acontece com delay e energia quando VDD cai, e por que level shifters/isolation ainda importam nas fronteiras de ilha no Dispositivo Vivo?", "hint": "V menor atrasa gates; shifters nas fronteiras · Dispositivo Vivo."},
  "sf.sar-dac": {"prompt": "SAR ADC: como binary search usa DAC+comparador a cada bit? Que problema de aperture/hold ainda corrompe códigos se o capacitor de sample droopa no Dispositivo Vivo?", "hint": "Trials de bit vs DAC; hold tem que ficar plano · Dispositivo Vivo."},
  "sf.rtos-task": {"prompt": "RTOS: o que a preempção por prioridade muda versus um superloop, e por que ISRs devem ser curtas com trabalho deferido no firmware do Dispositivo Vivo?", "hint": "Schedule por prioridade; ISR curta + defer · Dispositivo Vivo."},
  "sf.yosys-fpga": {"prompt": "Fluxo FPGA classe Yosys/nextpnr: o que o techmap para LUTs muda, e o que um report de Fmax falho ainda força você a reescrever antes do bitstream no RTL provado no Dispositivo Vivo?", "hint": "Synth→map→P&R; corrija timing depois da função · Dispositivo Vivo."},
  "sf.canfd-lin": {"prompt": "CAN-FD vs CAN clássico: o que fica flexível depois da arbitragem? LIN: por que um schedule de master é natural num bus single-wire de baixo custo no Dispositivo Vivo?", "hint": "FD acelera data phase; LIN é master-scheduled · Dispositivo Vivo."},
  "sf.gpio-irq": {"prompt": "IRQ GPIO: o que sense de subida/descida, mask e clear fazem cada um? Por que sincronizar/debounce antes do NVIC/CPU ver o interrupt no Dispositivo Vivo?", "hint": "Sense+mask+clear; sync pinos async · Dispositivo Vivo."},
  "sf.equiv-lec": {"prompt": "LEC: o que se compara entre netlists golden e revised, o que é um key point non-equivalent, e como isso ainda vira um cone de debug no Dispositivo Vivo?", "hint": "Compare golden vs revised; debug por cone de CEX · Dispositivo Vivo."},
  "sf.sta-signoff": {"prompt": "Signoff STA: o que reports de setup e hold significam entre corners, para que serve OCV/derate, e por que as leis funcionais do Dispositivo Vivo ainda têm que passar antes de caçar picossegundos?", "hint": "Setup/hold + corners OCV; função primeiro · Dispositivo Vivo."},
  "sf.k-induction": {"prompt": "k-induction: o que é o caso base vs o passo indutivo, e como um passo falho ainda produz um counterexample útil para debug no Dispositivo Vivo?", "hint": "Base 0..k + passo; CEX se falhar · Dispositivo Vivo."},
  "sf.em-ir-drop": {"prompt": "IR drop vs EM: qual é perda estática de tensão sob corrente, qual é wearout de longo prazo, e por que ambos ainda importam depois que a lógica do Dispositivo Vivo está correta?", "hint": "IR é perda de tensão; EM é wearout · Dispositivo Vivo."},
  "sf.devicetree-zephyr": {"prompt": "Devicetree: o que compatible, reg e interrupts significam para o bind de um driver classe Zephyr, e o que quebra se os endereços mentem sobre o MMIO do Dispositivo Vivo?", "hint": "compatible faz bind; reg/IRQ têm que bater o mapa · Dispositivo Vivo."},
  "sf.rust-embedded-rt": {"prompt": "Rust embutido: o que no_std remove, como critical sections substituem mutabilidade compartilhada solta, e onde unsafe ainda toca MMIO do Dispositivo Vivo?", "hint": "no_std + ownership; unsafe no MMIO · Dispositivo Vivo."},
  "sf.atpg-patterns": {"prompt": "ATPG: o que é fault stuck-at vs transition, como scan chains os tornam controláveis/observáveis, e o que a % de coverage ainda significa para teste de silício do Dispositivo Vivo?", "hint": "Modelos de fault + scan; coverage é completeza de teste · Dispositivo Vivo."},
  "sf.advanced-packaging": {"prompt": "Packaging avançado: o que interposers ou bridges de silício oferecem versus substrates orgânicos, e como micro-bumps/térmica ainda limitam sistemas chiplet do Dispositivo Vivo?", "hint": "Interposer/bridge + bumps; limites térmicos/alcance · Dispositivo Vivo."},
  "sf.riscv-pmp": {"prompt": "PMP RISC-V: o que uma entrada matching decide para load/store/execute, o que são ranges TOR vs NAPOT, e como um acesso negado ainda gera trap no Dispositivo Vivo?", "hint": "PMP casa ranges físicos; deny gera trap · Dispositivo Vivo."},
  "sf.sv39-walk": {"prompt": "Sv39: quantos níveis de VPN são percorridos, o que um leaf PTE precisa para um load user válido, e como um fault ainda protege isolamento no Dispositivo Vivo?", "hint": "Walk de 3 níveis; V+perms ou fault · Dispositivo Vivo."},
  "sf.rvv-vector": {"prompt": "RVV: o que VL, SEW e LMUL configuram, e como políticas de mask/tail ainda impedem lanes inativas do Dispositivo Vivo de corromper estado arquitetural?", "hint": "Lanes VL×SEW/LMUL; mask/tail seguros · Dispositivo Vivo."},
  "sf.debug-module": {"prompt": "Módulo de debug RISC-V: o que o halt de um hart congela, o que viaja em comandos abstratos DMI, e por que isso ainda é distinto de uma biblioteca de breakpoint de aplicação no Dispositivo Vivo?", "hint": "Para o hart; acesso abstrato DMI · Dispositivo Vivo."},
  "sf.chisel-hdl": {"prompt": "Chisel: o que é elaborado antes do Verilog existir, para que serve FIRRTL, e como generators ainda mantêm estrutura do Dispositivo Vivo parametrizada sem RTL copy-paste?", "hint": "Elabora generators → FIRRTL → Verilog · Dispositivo Vivo."},
  "sf.raid-levels": {"prompt": "RAID: o que striping compra vs mirroring, como parity XOR reconstrói um disco ausente, e que taxa de capacidade ainda vale em arrays do Dispositivo Vivo?", "hint": "Stripe/mirror/parity trocam capacidade · Dispositivo Vivo."},
  "sf.sbom-supply": {"prompt": "SBOM: que inventário ele guarda, como um CVE ainda mapeia para uma versão de pacote do Dispositivo Vivo, e por que proveniência de bitstream/firmware faz parte da mesma história?", "hint": "Inventário de versões; CVE mapeia bits enviados · Dispositivo Vivo."},
  "sf.wifi-ble-mac": {"prompt": "MAC Wi-Fi vs BLE: o que CSMA/CA evita, para que serve advertising BLE, e como retries/link budget ainda limitam links wireless confiáveis no Dispositivo Vivo?", "hint": "CSMA/CA + adv BLE; retries/budget · Dispositivo Vivo."},
  "sf.spectre-fence": {"prompt": "Classe Spectre: o que um predictor mal-treinado permite que um load transitório toque, que resíduo pode restar após squash, e como fences ainda encolhem a janela de especulação no Dispositivo Vivo?", "hint": "Load transitório + resíduo de cache; fences encolhem a janela · Dispositivo Vivo."},
  "sf.rowhammer-trr": {"prompt": "Rowhammer: que acoplamento físico flipa uma row vítima, o que targeted row refresh (TRR) tenta fazer, e por que ECC sozinho ainda pode perder disturbance multi-bit no Dispositivo Vivo?", "hint": "ACT adjacente perturba; TRR refresca vítimas · Dispositivo Vivo."},
  "sf.btb-ras": {"prompt": "BTB vs RAS: qual estrutura prevê alvos arbitrários de branch, qual liga calls a returns, e o que ainda acontece no Dispositivo Vivo quando o RAS faz under/overflow?", "hint": "BTB alvos; RAS liga call/return · Dispositivo Vivo."},
  "sf.cdc-reconverge": {"prompt": "Reconvergência CDC: por que dois bits sincronizados independentemente podem criar um par ilegal transitório, e como Gray codes ou handshakes ready/valid ainda protegem crosses multi-bit no Dispositivo Vivo?", "hint": "Sync por bit ≠ vetor-seguro; Gray/handshake · Dispositivo Vivo."},
  "sf.mbist-patterns": {"prompt": "MBIST: o que um elemento MARCH faz em cada célula, quais faults ele estressa vs ATPG de lógica, e como repair ainda pode salvar yield de SRAM do Dispositivo Vivo?", "hint": "Sequências MARCH R/W; repair mapeia linhas ruins · Dispositivo Vivo."},
  "sf.boundary-scan": {"prompt": "Boundary scan: o que SAMPLE/PRELOAD vs EXTEST fazem com boundary cells, como a TAP FSM ainda dirige TDI→TDO, e por que isso testa nets de board ao redor de packages do Dispositivo Vivo?", "hint": "EXTEST dirige/captura pins via TAP · Dispositivo Vivo."},
  "sf.ic3-pdr": {"prompt": "IC3/PDR: o que é um frame, como bloquear um cube e generalizar ainda constrói um invariante indutivo, e quando o engine devolve um counterexample voltado ao Dispositivo Vivo?", "hint": "Frames + generalização de cláusulas; CEX ou invariante · Dispositivo Vivo."},
  "sf.cxl-mem": {"prompt": "CXL.mem: o que torna HDM de device alcançável por load/store do host, como .mem vs .cache vs .io ainda diferem na coerência, e que taxa de latência resta vs DRAM local do Dispositivo Vivo?", "hint": "HDM load/store; modo escolhe dono da coerência · Dispositivo Vivo."},
  "sf.tlb-shootdown": {"prompt": "TLB shootdown: o que fica stale apos um write de PTE, por que cada hart do Dispositivo Vivo pode precisar de invalidate, e o que ASID ainda compra ao reciclar address spaces?", "hint": "Mudanca de PTE → invalida TLBs; ASID marca espacos · Dispositivo Vivo."},
  "sf.lsq-store-fwd": {"prompt": "LSQ store-forward: quando um load pode pegar bytes de um store mais velho no queue, que match de address/size ainda falha, e como isso interage com a ordem de memoria do Dispositivo Vivo?", "hint": "Load mais jovem faz forward de store mais velho matching · Dispositivo Vivo."},
  "sf.iommu-translate": {"prompt": "IOMMU: o que e IOVA vs VA de CPU, como um device TLB ainda cacheia traducoes, e que ataque o isolamento de DMA do Dispositivo Vivo bloqueia?", "hint": "IOVA de device→PA; bloqueia DMA selvagem · Dispositivo Vivo."},
  "sf.tee-enclave": {"prompt": "Enclave TEE: o que measurement atesta, o que memoria sealed ainda esconde de um OS hostil, e onde world switches cruzam privilegio do Dispositivo Vivo?", "hint": "Measured + sealed; OS nao le segredos · Dispositivo Vivo."},
  "sf.amba-chi": {"prompt": "AMBA CHI: que papeis request, snoop e data channels jogam, o que um home node e responsavel, e como isso ainda escala alem de um bus snoopy pequeno no Dispositivo Vivo?", "hint": "Canais separados + home node de coerencia · Dispositivo Vivo."},
  "sf.microcode-seq": {"prompt": "Sequenciador de microcode: quando um opcode ainda expande em multiplos micro-ops, como a ordem e preservada, e como excecoes precisas ainda reiniciam estado arquitetural do Dispositivo Vivo?", "hint": "Op complexa → uops ordenados; restart preciso · Dispositivo Vivo."},
  "sf.chipkill-ecc": {"prompt": "ECC chipkill: como correcao de simbolo/device difere de correcao de bit SECDED, que falha ainda cobre num rank do Dispositivo Vivo, e que taxa de capacidade resta?", "hint": "Corrige device/simbolo inteiro; taxa de capacidade · Dispositivo Vivo."},
  "sf.retention-ff": {"prompt": "Flops de retention: o que fica powered durante um power-gate do Dispositivo Vivo, por que clamp/isolate ainda importa na fronteira, e como restore ainda retoma sem reboot completo?", "hint": "Mantem estado no rail vivo; clampeia islands · Dispositivo Vivo."},
  "sf.mesi-protocol": {"prompt": "MESI: o que um owner Modified pode fazer que Shared nao pode, o que Exclusive ainda significa para silent upgrade, e quando Invalid forca miss no Dispositivo Vivo?", "hint": "M escrita exclusiva; S compartilhado; I miss · Dispositivo Vivo."},
  "sf.directory-coher": {"prompt": "Coerencia directory: o que o directory home guarda por line, como bitvectors de sharers ainda cortam trafego de snoop, e quando isso e exigido em meshes grandes do Dispositivo Vivo?", "hint": "Home rastreia sharers; mensagens miradas · Dispositivo Vivo."},
  "sf.noc-qos": {"prompt": "QoS de NoC: que problema virtual channels resolvem vs uma unica fila, como prioridade ainda pode starve uma classe, e o que aging/credits mantem flows do Dispositivo Vivo em movimento?", "hint": "VCs + classes; evita starvation · Dispositivo Vivo."},
  "sf.tilelink-uh": {"prompt": "TileLink UH: o que viaja nos canais A vs D, como UH ainda difere de UL para bursts/ops cached, e quem e manager vs client no Dispositivo Vivo?", "hint": "A request / D response; UH adiciona bursts/cached · Dispositivo Vivo."},
  "sf.serdes-eq": {"prompt": "EQ SerDes: que distorcao CTLE combate versus DFE, por que adaptar taps no tempo, e o que um eye fechado ainda significa para BER no Dispositivo Vivo?", "hint": "CTLE/DFE abrem o eye; adaptam drift · Dispositivo Vivo."},
  "sf.link-retry": {"prompt": "Link retry: o que sequence numbers e ACK/NAK decidem, o que o sender deve bufferizar ate ACK, e por que isso ainda esta abaixo de sockets de software no Dispositivo Vivo?", "hint": "Buffer ate ACK; NAK faz replay de flits · Dispositivo Vivo."},
  "sf.axi-stream": {"prompt": "AXI-Stream: que handshake transfere um beat, o que TLAST marca, e como backpressure ainda protege buffers downstream do Dispositivo Vivo?", "hint": "Beats VALID/READY; TLAST termina packet · Dispositivo Vivo."},
  "sf.dll-deskew": {"prompt": "DLL deskew: como uma delay line trava fase de forma diferente de um PLL que multiplica frequencia, e por que links multi-lane do Dispositivo Vivo ainda precisam de align por lane?", "hint": "Delay-lock de fase; lanes alinham independente · Dispositivo Vivo."},
  "sf.apb-bridge": {"prompt": "Ponte APB: o que acontece em setup vs access, o que PSEL/PENABLE/PREADY significam, e por que bridge de AXI/AHB ainda ajuda regs simples do Dispositivo Vivo?", "hint": "Setup depois access; PREADY completa · Dispositivo Vivo."},
  "sf.wishbone-classic": {"prompt": "Wishbone classic: o que CYC e STB significam juntos, quando ACK termina um ciclo, e como isso ainda e mais simples que AXI completo no Dispositivo Vivo?", "hint": "CYC+STB ate ACK · Dispositivo Vivo."},
  "sf.flash-ftl": {"prompt": "FTL de flash: por que LBAs precisam remap, o que wear-leveling ainda equilibra, e como garbage collection reclama blocos do Dispositivo Vivo apos overwrite?", "hint": "Remap LBA→page; GC apos overwrite · Dispositivo Vivo."},
  "sf.rpmb-auth": {"prompt": "RPMB: o que o write counter impede, o que um MAC cobre, e por que um host hostil do Dispositivo Vivo ainda nao consegue rebobinar uma imagem anterior em silencio?", "hint": "Counter+MAC; bloqueia rollback · Dispositivo Vivo."},
  "sf.store-buffer": {"prompt": "Store buffer: quando um store pode ficar apos retire, como um load mais jovem ainda pode ve-lo, e que evento de drain ainda chega na memoria coerente do Dispositivo Vivo?", "hint": "Retire no buffer; drain para cache; loads podem forward · Dispositivo Vivo."},
  "sf.fault-inject": {"prompt": "Injecao de fault: como um glitch de clock ou tensao pode pular um check do Dispositivo Vivo, que sensores ainda pegam isso, e por que redundancia/verify-twice ainda importa?", "hint": "Glitch pula checks; detect+redundancia sobem o custo · Dispositivo Vivo."},
  "sf.ddr5-train": {"prompt": "Treino DDR5: o que o treino de eye de read ajusta, por que treino de write/CS ainda difere, e o que falha se o Dispositivo Vivo pular o treino apos cold boot?", "hint": "Treine delays/Vref antes do trafego · Dispositivo Vivo."},
  "sf.ucie-retimer": {"prompt": "Retimer UCIe: o que recover/retransmit adiciona sobre um PHY, quando um retimer ainda e exigido para reach do Dispositivo Vivo, e como link states ainda treinam?", "hint": "Recover+retransmit estende reach · Dispositivo Vivo."},
  "sf.t-ff": {"prompt": "T flip-flop: escreva Q⁺ em termos de T e Q. Como montar a partir de um D FF e um XOR? Quando um contador binario usa T=1 em cada bit no Dispositivo Vivo?", "hint": "D = T XOR Q num REGISTER no CLK · Dispositivo Vivo."},
  "sf.d-latch": {"prompt": "Latch D vs FF D: qual e level-sensitive, qual e edge-triggered, e por que um latch ainda cria risco de hold-time em buses do Dispositivo Vivo?", "hint": "Com EN=1, Q segue D; EN=0 congela Q · Dispositivo Vivo."},
  "sf.parity3": {"prompt": "Paridade impar em tres bits: escreva P=A⊕B⊕C. Por que a cadeia XOR detecta flip de um bit, e o que falha se dois bits flipam no Dispositivo Vivo?", "hint": "Arvore XOR: P = A XOR B XOR C · Dispositivo Vivo."},
  "sf.majority3": {"prompt": "Maioria de 3 entradas: escreva a cover SOP. Como se relaciona com Cout do full-adder, e onde votantes TMR ainda usam isso no Dispositivo Vivo?", "hint": "Y = (A∧B)∨(A∧C)∨(B∧C) · Dispositivo Vivo."},
  "sf.xor2": {"prompt": "XOR: escreva Y quando A e B diferem. Como XOR monta o Sum do half-adder, e por que e o proprio inverso no Dispositivo Vivo?", "hint": "Coloque XOR; Y e 1 so quando A≠B · Dispositivo Vivo."},
  "sf.nand2": {"prompt": "NAND: quando Y esta low? Como montar NOT e AND so com NAND, e por que isso e universal no Dispositivo Vivo?", "hint": "Coloque NAND; Y cai so quando A=B=1 · Dispositivo Vivo."},
  "sf.nor2": {"prompt": "NOR: quando Y esta high? Como montar NOT e OR so com NOR, e onde latches SR ainda usam NOR no Dispositivo Vivo?", "hint": "Coloque NOR; Y e 1 so quando A=B=0 · Dispositivo Vivo."},
  "sf.valid-stall": {"prompt": "Backpressure: quando STALL esta high? Quem deve segurar dados estaveis, e como isso se relaciona com FIRE=VALID∧READY no Dispositivo Vivo?", "hint": "AND de VALID com NOT READY · Dispositivo Vivo."},
  "sf.sel-oe-drive": {"prompt": "Enable de bus: por que AND de select com OE antes de dirigir, o que e Z vs fight, e como isso ainda protege pinos multi-drop no Dispositivo Vivo?", "hint": "AND de SEL com OE para DRIVE · Dispositivo Vivo."},
  "sf.sipo2": {"prompt": "SIPO: apos um clock, onde esta DIN? Apos dois clocks, que palavra paralela aparece? Por que UARTs ainda usam isso no Dispositivo Vivo?", "hint": "Dois registradores em serie: DIN→Q1→Q0 no CLK · Dispositivo Vivo."},
  "sf.piso2": {"prompt": "PISO: o que LOAD faz versus modo shift, qual bit sai primeiro em SOUT, e onde masters SPI ainda usam isso no Dispositivo Vivo?", "hint": "LOAD captura A/B; depois shift SOUT no CLK · Dispositivo Vivo."},
  "sf.demux12": {"prompt": "Demux vs mux: qual espalha uma entrada para muitas saidas, escreva Y0/Y1 para 1:2, e onde decoders de endereco ainda parecem demux no Dispositivo Vivo?", "hint": "Y0=D AND NOT S; Y1=D AND S · Dispositivo Vivo."},
  "sf.arbiter2": {"prompt": "Arbiter: escreva G0/G1 para prioridade fixa favorecendo R0. Por que grants devem ficar one-hot, e que fairness ainda se perde no Dispositivo Vivo?", "hint": "G0=R0; G1=R1 AND NOT R0 · Dispositivo Vivo."},
  "sf.glitch-filter": {"prompt": "Filtro de glitch: por que AND de duas amostras atrasadas, que largura de pulso ainda morre, e como isso difere de um sincronizador CDC de 2 flops no Dispositivo Vivo?", "hint": "Dois flops amostram A; AND para Y · Dispositivo Vivo."},
  "sf.pc-inc": {"prompt": "PC+1: escreva N1N0 para +1 de 2 bits. Por que o LSB e so NOT, e onde uma CPU real ainda usa um adder mais largo no Dispositivo Vivo?", "hint": "N0 = NOT PC0; N1 = PC0 XOR PC1 · Dispositivo Vivo."},
  "sf.zero-detect": {"prompt": "Flag zero: escreva Z para um bus de 2 bits. Por que NOR (nao AND) dos bits, e como beq/bne ainda usam Z no Dispositivo Vivo?", "hint": "Z = NOT (B0 OR B1) · Dispositivo Vivo."},
  "sf.imm-mux": {"prompt": "Mux imm: quando ALU srcB pega IMM vs REG, que bit de controle seleciona, e quais ops RISC-V ainda precisam disso no Dispositivo Vivo?", "hint": "Mux 2:1: USEI escolhe IMM senao REG · Dispositivo Vivo."},
  "sf.bin2gray": {"prompt": "Bin→Gray: escreva G1G0. Por que so um bit flipa entre codigos adjacentes, e onde FIFOs async ainda precisam disso no Dispositivo Vivo?", "hint": "G1=B1; G0=B1 XOR B0 · Dispositivo Vivo."},
  "sf.byte-we": {"prompt": "Byte enables: por que AND de WE global com SEL da lane, o que acontece se todas as lanes disparam, e como sb/sh/sw ainda diferem no Dispositivo Vivo?", "hint": "AND de WE com SEL na lane · Dispositivo Vivo."},
  "sf.aoi21": {"prompt": "AOI21: escreva Y. Por que uma porta complexa e mais barata que AND+OR+NOT discretos, e onde cell libraries ainda oferecem AOI no Dispositivo Vivo?", "hint": "Y low se A=1 ou B e C sao 1 · Dispositivo Vivo."},
  "sf.cmos-nor": {"prompt": "NOR CMOS vs NAND: qual poe nMOS em paralelo, qual em serie, e como ainda obter OR a partir de NOR no Dispositivo Vivo?", "hint": "Coloque NOR; Y e 1 so quando A=B=0 · Dispositivo Vivo."},
  "sf.push-pull": {"prompt": "Buffer: por que dois inversores restauram niveis, o que um NOT so faz na polaridade, e quando o Dispositivo Vivo ainda precisa de buffer nao-inversor?", "hint": "Dois NOTs em serie: Y segue A · Dispositivo Vivo."},
  "sf.lfsr3": {"prompt": "LFSR: para que serve o tap XOR, por que all-zero e lock, e onde BIST/PRBS ainda usam LFSR no Dispositivo Vivo?", "hint": "DIN = Q1 XOR Q0 num shift de 3 bits no CLK · Dispositivo Vivo."},
  "sf.slt-bit": {"prompt": "SLT: quando LT e high para A,B unsigned de 1 bit? Como difere de A>B, e onde slt ainda alimenta branches no Dispositivo Vivo?", "hint": "LT = (NOT A) AND B · Dispositivo Vivo."},
  "sf.cdc-pulse": {"prompt": "Pulse CDC: por que toggle+sync vence tentar pegar pulso fino, o que o XOR no lado B detecta, e como isso ainda casa com sync de 2 flops no Dispositivo Vivo?", "hint": "Toggle no pulso A; sync em B; XOR na borda · Dispositivo Vivo."},
  "sf.pwm2": {"prompt": "PWM: o que comparar count com duty faz, como resolucao liga a largura do contador, e onde LEDs/motores ainda usam isso no Dispositivo Vivo?", "hint": "Conte no CLK; PWM = count < {D1,D0} · Dispositivo Vivo."},
  "sf.od-and": {"prompt": "Open-drain: quem fornece o 1, quando o bus e 0, e por que isso ainda e wired-AND em linhas multi-drop do Dispositivo Vivo?", "hint": "AND modela acordo open-drain com pull-up · Dispositivo Vivo."},
  "sf.sign-ext": {"prompt": "Sign-extend: por que copiar o sinal para bits altos, o que quebra se voce zero-extend um negativo, e onde immediates RISC-V ainda precisam disso no Dispositivo Vivo?", "hint": "Ligue S em E1 e E0 · Dispositivo Vivo."},
  "sf.rca2": {"prompt": "RCA: onde esconde o path lento, por que Cout do bit0 e Cin do bit1, e quando CLA ainda vence ripple no Dispositivo Vivo?", "hint": "Dois full-adders; Cout0 → Cin1 · Dispositivo Vivo."},
  "sf.rr-arb": {"prompt": "RR vs prioridade fixa: que estado voce guarda, quando o perdedor ainda starve, e por que NoCs ainda misturam RR com urgencia no Dispositivo Vivo?", "hint": "Registre ultimo grant; inverta preferencia se ambos pedem · Dispositivo Vivo."},
  "sf.hazard-or": {"prompt": "Hazard OR: nomeie um exemplo de RAW/WAW/WAR, por que OR (nao AND) combina, e o que o pipe ainda faz com HZ=1 no Dispositivo Vivo?", "hint": "OR das tres flags de hazard em HZ · Dispositivo Vivo."},
  "sf.edge-both": {"prompt": "Both edges: por que XOR com copia atrasada, como difere de so rise, e onde sinalizacao DDR/toggle ainda usa isso no Dispositivo Vivo?", "hint": "Registre A; Y = A XOR Qprev · Dispositivo Vivo."},
  "sf.moore-out": {"prompt": "Moore vs Mealy: de onde vem as saidas, por que Moore costuma ser mais seguro a glitch, e quando Mealy ainda ganha latencia no Dispositivo Vivo?", "hint": "OUT = S1 AND NOT S0 · Dispositivo Vivo."},
  "sf.xnor2": {"prompt": "XNOR: quando Y e high? Como e ¬XOR, e onde comparadores ainda usam arvores XNOR no Dispositivo Vivo?", "hint": "Coloque XNOR; Y e 1 quando A=B · Dispositivo Vivo."},
  "sf.parity-even": {"prompt": "Paridade par vs impar: escreva P para tres bits, como XNOR fecha a arvore, e quando links ainda escolhem paridade par no Dispositivo Vivo?", "hint": "Arvore XOR de paridade impar, depois inverta · Dispositivo Vivo."},
  "sf.mealy-out": {"prompt": "Mealy vs Moore: por que Mealy pode reagir no mesmo ciclo, que risco de glitch resta, e quando detectores de sequencia ainda preferem Mealy no Dispositivo Vivo?", "hint": "Z = S AND X · Dispositivo Vivo."},
  "sf.onehot-ok": {"prompt": "Check one-hot: como detectar exatamente-um, por que multi-hot e ilegal em FSMs one-hot, e onde lampadas SAFE ainda usam isso no Dispositivo Vivo?", "hint": "Exatamente um de A/B/C alto · Dispositivo Vivo."},
  "sf.gray-inc": {"prompt": "Gray +1: liste o ciclo Gray de 2 bits, mostre mudancas de um bit, e por que ponteiros de FIFO async ainda incrementam em Gray no Dispositivo Vivo?", "hint": "Ciclo Gray 00→01→11→10→00 · Dispositivo Vivo."},
  "sf.byp-mux": {"prompt": "Bypass: quando FWD escolhe EX sobre RF, que RAW isso corrige, e quando voce ainda tem que stall no Dispositivo Vivo?", "hint": "Mux 2:1: FWD escolhe EX senao RF · Dispositivo Vivo."},
  "sf.gp-bit": {"prompt": "G/P: escreva generate e propagate, como Cout usa G/P, e por que CLA ainda precomputa isso no Dispositivo Vivo?", "hint": "G = A AND B; P = A XOR B · Dispositivo Vivo."},
  "sf.tag-valid": {"prompt": "Tag+valid: por que AND com V, o que V=0 significa apos power-on, e como o fill ainda seta V no Dispositivo Vivo?", "hint": "HIT = EQ AND V · Dispositivo Vivo."},
  "sf.dirty-bit": {"prompt": "Dirty bit: quando voce seta D, quando writeback tem que acontecer, e por que misses clean ainda pulam writes de memoria no Dispositivo Vivo?", "hint": "Registrador seta quando WE AND HIT · Dispositivo Vivo."},
  "sf.wbuf-fire": {"prompt": "Write buffer: por que stall quando FULL, o que ST significa, e como isso ainda desacopla o pipe da DRAM no Dispositivo Vivo?", "hint": "STALL = FULL AND ST · Dispositivo Vivo."},
  "sf.stack-ptr": {"prompt": "Stack pointer: para que lado PUSH move SP, o que POP faz, e por que ABI ainda define direcao de crescimento no Dispositivo Vivo?", "hint": "Mux entre +1 e -1 de SP por PUSH · Dispositivo Vivo."},
  "sf.branch-eq": {"prompt": "BEQ: o que EQ significa, por que AND com opcode BEQ, e como TAKE ainda dirige o mux de PC no Dispositivo Vivo?", "hint": "TAKE = EQ AND BEQ · Dispositivo Vivo."},
  "sf.mux41": {"prompt": "MUX4: quantos mux 2:1, qual bit de select e a raiz, e onde ALUs ainda fazem mux de resultados no Dispositivo Vivo?", "hint": "Dois niveis de mux 2:1 em S0 depois S1 · Dispositivo Vivo."},
  "sf.nand3": {"prompt": "NAND3: quando Y e low, como montar com NAND2, e por que NANDs largas ainda atrasam stacks CMOS no Dispositivo Vivo?", "hint": "Y low so quando A=B=C=1 · Dispositivo Vivo."},
  "sf.comp2": {"prompt": "Compare 1 bit: escreva GT e EQ, como magnitude multi-bit ainda encadeia, e onde ALUs ainda emitem flags no Dispositivo Vivo?", "hint": "EQ e XNOR; GT e A AND NOT B · Dispositivo Vivo."},
  "sf.nor3": {"prompt": "NOR3: quando Y e high, dual De Morgan de NAND3, e por que NORs largas ainda atrasam stacks de pull-up no Dispositivo Vivo?", "hint": "Y high so quando A=B=C=0 · Dispositivo Vivo."},
  "sf.pop2": {"prompt": "Popcount2: por que isso e half-adder, como arvores ainda somam palavras largas, e onde ALUs ainda usam population count no Dispositivo Vivo?", "hint": "Half-adder: XOR + AND · Dispositivo Vivo."},
  "sf.skid": {"prompt": "Skid buffer: quando upstream pode fire, o que FULL significa, e por que pipes ainda precisam de elasticidade sob backpressure no Dispositivo Vivo?", "hint": "R_I = NOT FULL; V_O = FULL OR V_I · Dispositivo Vivo."},
  "sf.credit": {"prompt": "Creditos: o que NZ significa, quando GO pode fire, e por que devolucao de credito ainda evita overflow de buffer no Dispositivo Vivo?", "hint": "GO = NZ AND REQ · Dispositivo Vivo."},
  "sf.gray-sync": {"prompt": "Gray sync: por que Gray antes de CDC, o que 2-FF faz por bit, e por que ponteiros binarios ainda glitcham FIFOs async no Dispositivo Vivo?", "hint": "Dois registradores amostram G0/G1 · Dispositivo Vivo."},
  "sf.prio3": {"prompt": "Prio3: escreva as tres equacoes de grant, prove one-hot, e quando RR ainda ganha de prioridade fixa no Dispositivo Vivo?", "hint": "Mascare prioridade baixa com NOT dos requests altos · Dispositivo Vivo."},
  "sf.store-fwd": {"prompt": "Store forward: quando um load pode pegar dado do store-buffer, o que TAG_EQ significa, e por que idade ainda ordena multiplos matches no Dispositivo Vivo?", "hint": "FWD = ST_V AND TAG_EQ · Dispositivo Vivo."},
  "sf.fifo-flag": {"prompt": "Flags de FIFO: quando e EMPTY, quando FULL, e como FIFOs mais fundos ainda comparam ponteiros de leitura/escrita no Dispositivo Vivo?", "hint": "EMPTY = NOT CNT0; FULL = CNT0 · Dispositivo Vivo."},
  "sf.jal-link": {"prompt": "Link JAL: que valor vai em rd, por que PC+1 (ou +4), e como RET ainda usa o link no Dispositivo Vivo?", "hint": "Mux PC+1 vs 0 com JAL · Dispositivo Vivo."},
  "sf.rotate2": {"prompt": "Rotate vs shift: o que se preserva, como muxes ainda implementam rotate, e onde crypto/ALU ainda usam no Dispositivo Vivo?", "hint": "Mux entre passa-direto e bits trocados · Dispositivo Vivo."},
  "sf.mesi-m": {"prompt": "MESI M: por que write em Exclusive vira Modified, o que Shared ainda exige antes, e como writeback ainda drena M no Dispositivo Vivo?", "hint": "M = E AND W · Dispositivo Vivo."},
  "sf.cla-cout": {"prompt": "CLA Cout: expanda G∨(P∧Cin), quando generate mata Cin, e por que somadores largos ainda bloqueiam niveis CLA no Dispositivo Vivo?", "hint": "Cout = G OR (P AND Cin) · Dispositivo Vivo."},
  "sf.rob-ready": {"prompt": "Issue de scoreboard: o que BUSY significa, quando SRC_RDY libera, e como ROB ainda retira em ordem no Dispositivo Vivo?", "hint": "ISSUE = SRC_RDY AND NOT BUSY · Dispositivo Vivo."},
  "sf.tri-read": {"prompt": "Tri-state: quando Y pode seguir D, o que DRV significa, e por que buses multi-drop ainda brigam se dois OE estao high no Dispositivo Vivo?", "hint": "DRV = OE; Y = D AND OE · Dispositivo Vivo."},
  "sf.maj3": {"prompt": "Majority3: expanda AB∨BC∨CA, quando um flip sozinho ainda perde, e onde TMR ainda vota assim no Dispositivo Vivo?", "hint": "OR de ANDs aos pares · Dispositivo Vivo."},
  "sf.wired-or": {"prompt": "Wired-OR vs wired-AND: qual polaridade, quando pull-downs ainda importam, e como buses open-collector ainda usam isso no Dispositivo Vivo?", "hint": "Y = A OR B · Dispositivo Vivo."},
  "sf.debounce2": {"prompt": "Debounce: por que duas amostras, como isso difere de um delay puro, e onde GPIO ainda precisa disso no Dispositivo Vivo?", "hint": "AND de duas amostras sucessivas de A · Dispositivo Vivo."},
  "sf.jk-tog": {"prompt": "Toggle JK: complete a tabela JK para 00/01/10/11, por que 11 alterna, e onde contadores ainda encadeiam modo T no Dispositivo Vivo?", "hint": "J=K=1 alterna; monte com XOR no D · Dispositivo Vivo."},
  "sf.sr-hold": {"prompt": "Latch SR: desenhe NORs cruzados, o que 00 faz, por que 11 e ilegal, e onde set/reset async ainda aparece no Dispositivo Vivo?", "hint": "NOR cruzado; nunca dirija S=R=1 · Dispositivo Vivo."},
  "sf.uart-bit": {"prompt": "Bit UART: o que SHIFT faz, como start/stop ainda emolduram bytes, e por que baud ainda clocka o shifter no Dispositivo Vivo?", "hint": "Registrador gated por SHIFT · Dispositivo Vivo."},
  "sf.beat-two": {"prompt": "Par de batida: quando e FIRE, quando e IDLE, e como STALL ainda fica entre eles no Dispositivo Vivo?", "hint": "FIRE = V AND R; IDLE = NOT (V OR R) · Dispositivo Vivo."},
  "sf.async-rst": {"prompt": "Reset async: quando Q limpa sem CLK, por que active-low, e como o release ainda precisa de sync no Dispositivo Vivo?", "hint": "AND/mux de reset sobre o path D · Dispositivo Vivo."},
  "sf.por-sync": {"prompt": "Sync POR: por que nao usar PORn cru como RUN, o que dois flops compram, e onde SoCs ainda encadeiam isso no Dispositivo Vivo?", "hint": "Dois registradores amostram PORn · Dispositivo Vivo."},
  "sf.oai21": {"prompt": "OAI21: escreva Y, dual de AOI21, e por que portas complexas ainda encolhem CMOS estatico no Dispositivo Vivo?", "hint": "NAND de C com (A OR B) · Dispositivo Vivo."},
  "sf.tg-en": {"prompt": "Enable TG: o que EN faz, por que TG completa quer gates complementares, e onde muxes ainda usam pass logic no Dispositivo Vivo?", "hint": "Y = D AND EN · Dispositivo Vivo."},
  "sf.demux14": {"prompt": "DEMUX14: escreva Y0..Y3, como dualiza MUX4, e onde writes de memoria ainda usam byte enables assim no Dispositivo Vivo?", "hint": "AND D com cada decode de S1S0 · Dispositivo Vivo."},
  "sf.irq-mask": {"prompt": "Mascara IRQ: o que IE significa, quando TAKE pode trap, e como enables aninhados ainda empilham no Dispositivo Vivo?", "hint": "TAKE = IRQ AND IE · Dispositivo Vivo."},
  "sf.sub-bin": {"prompt": "Half-subtract: escreva D e BO, como full subtract ainda encadeia borrow, e onde ALUs ainda fazem A+~B+1 no Dispositivo Vivo?", "hint": "D e XOR; BO e NOT A AND B · Dispositivo Vivo."},
  "sf.eq-w2": {"prompt": "EQ larga: por que XNOR por bit depois AND, como BEQ ainda usa esta flag, e o que quebra se um bit cair no Dispositivo Vivo?", "hint": "AND dos dois XNORs · Dispositivo Vivo."},
  "sf.jalr-base": {"prompt": "JALR: de onde vem o alvo, como difere de JAL, e por que returns ainda usam jalr x0,0(ra) no Dispositivo Vivo?", "hint": "AND de cada bit base com JALR · Dispositivo Vivo."},
  "sf.lui-hi": {"prompt": "LUI: quais bits recebem IMM, por que LO zera, e como AUIPC ainda difere somando PC no Dispositivo Vivo?", "hint": "HI = IMM AND LUI; LO fica 0 no LUI · Dispositivo Vivo."},
  "sf.load-al": {"prompt": "Align: quando OK e low, por que word se importa com A0, e como loads desalinhados ainda falham no Dispositivo Vivo?", "hint": "OK = NOT (WORD AND A0) · Dispositivo Vivo."},
  "sf.cache-repl": {"prompt": "Replace: quando voce escolhe vitima, o que FREE significa, e como LRU/dirty ainda refinam a escolha no Dispositivo Vivo?", "hint": "VICT = MISS AND NOT FREE · Dispositivo Vivo."},
  "sf.fwd-ab": {"prompt": "Forward dual: quando FA e FB diferem, o que ANY significa para stall, e por que load-use ainda bloqueia ambos no Dispositivo Vivo?", "hint": "Passe hazards para FA/FB; ANY e OR · Dispositivo Vivo."},
  "sf.barrel2": {"prompt": "Barrel: por que estagios log, o que S1S0 codifica, e onde ALUs ainda cascateiam muxes no Dispositivo Vivo?", "hint": "Mux passa vs fios deslocados por S · Dispositivo Vivo."},
  "sf.auipc": {"prompt": "AUIPC: o que e somado ao PC, como difere de LUI, e onde PIC ainda usa no Dispositivo Vivo?", "hint": "Quando AU, XOR PC com IMM; senao 0 · Dispositivo Vivo."},
  "sf.kill-f": {"prompt": "Kill F: quando KILL e high, o que acontece com F_V, e como flush ainda difere de stall no Dispositivo Vivo?", "hint": "KILL = TAKE AND F_V · Dispositivo Vivo."},
  "sf.haz-raw": {"prompt": "RAW: o que MATCH significa, por que idade importa, e como forwarding ainda corrige muitos RAWs no Dispositivo Vivo?", "hint": "RAW = MATCH AND OLDER_WR · Dispositivo Vivo."},
  "sf.haz-waw": {"prompt": "WAW: quando importa in-order vs OoO, o que SAME_RD significa, e como rename ainda mata WAW no Dispositivo Vivo?", "hint": "WAW = SAME_RD AND BOTH_WR · Dispositivo Vivo."},
  "sf.br-flush": {"prompt": "Flush: o que MISP significa, quem e IN_PIPE, e como recovery ainda refaz fetch do PC correto no Dispositivo Vivo?", "hint": "FLUSH = MISP AND IN_PIPE · Dispositivo Vivo."},
  "sf.clk-en": {"prompt": "Clock enable: por que nao AND o clock, o que o mux faz, e onde stalls de pipe ainda usam EN no Dispositivo Vivo?", "hint": "Mux D vs Q antigo com EN no registrador · Dispositivo Vivo."},
  "sf.store-sz": {"prompt": "Tamanho de store: quais lanes sb vs sh tocam, por que WE ainda qualifica, e como sw ainda acende todas as lanes no Dispositivo Vivo?", "hint": "AND WE com decodes de size nas lanes · Dispositivo Vivo."},
  "sf.axi-fire": {"prompt": "Fire AXI: mapeie AV/AR para VALID/READY, quando a batida confirma, e como canais W/R ainda se separam no Dispositivo Vivo?", "hint": "FIRE = AV AND AR · Dispositivo Vivo."},
  "sf.credit-ret": {"prompt": "Retorno de credito: quando RET pulsa, o que INC faz no contador, e por que NZ ainda porta GO no Dispositivo Vivo?", "hint": "INC segue RET · Dispositivo Vivo."},
  "sf.skid-full": {"prompt": "Skid FULL: o que HOLD significa, quando DRAIN limpa, e como R_I ainda cai quando FULL no Dispositivo Vivo?", "hint": "FULL = HOLD AND NOT DRAIN · Dispositivo Vivo."},
  "sf.mesi-s": {"prompt": "MESI S: por que Exclusive nao pode ficar E sob read remoto, o que e RREM, e como M ainda faz writeback antes no Dispositivo Vivo?", "hint": "S = E AND RREM · Dispositivo Vivo."},
  "sf.tlb-hit": {"prompt": "Hit TLB: o que VPN_EQ compara, por que V importa, e como um miss ainda caminha a page table no Dispositivo Vivo?", "hint": "HIT = VPN_EQ AND V · Dispositivo Vivo."},
  "sf.mmio-sel": {"prompt": "MMIO: o que A_HI significa, por que AND com ST, e como loads ainda leem regs de device no Dispositivo Vivo?", "hint": "DEV = A_HI AND ST · Dispositivo Vivo."},
  "sf.fanout2": {"prompt": "Fanout: o que OVER significa, por que so DRV nao basta, e como buffers ainda restauram margens no Dispositivo Vivo?", "hint": "OK = DRV AND NOT OVER · Dispositivo Vivo."},
  "sf.gray-bin": {"prompt": "Gray→bin: escreva as equacoes, por que o MSB copia, e onde FIFO async ainda converte antes de comparar full/empty no Dispositivo Vivo?", "hint": "B1=G1; B0=G1 XOR G0 · Dispositivo Vivo."},
  "sf.sll2": {"prompt": "SLL: o que preenche o bit novo, como difere de rotate, e onde escala de endereco ainda usa <<2 no Dispositivo Vivo?", "hint": "Mux passa vs {A0,0} · Dispositivo Vivo."},
  "sf.srl2": {"prompt": "SRL vs SRA: o que preenche o MSB, por que unsigned quer zero, e onde mascaras ainda preferem SRL no Dispositivo Vivo?", "hint": "Mux passa vs {0,A1} · Dispositivo Vivo."},
  "sf.wb-sel3": {"prompt": "WB sel3: quais ops escolhem MEM vs ALU vs PC+4, e como JAL ainda precisa do caminho de link no Dispositivo Vivo?", "hint": "Arvore de muxes em S0/S1 · Dispositivo Vivo."},
  "sf.pred-t": {"prompt": "Pred T: o que HIST guarda, quando PRED dirige o fetch, e como mispredict ainda faz flush no Dispositivo Vivo?", "hint": "PRED = BR AND HIST · Dispositivo Vivo."},
  "sf.btb-hit": {"prompt": "Hit BTB: o que a tag compara, por que V importa, e como miss ainda cai para PC+4 no Dispositivo Vivo?", "hint": "HIT = TAG_EQ AND V · Dispositivo Vivo."},
  "sf.ecc-par": {"prompt": "ECC de paridade: quando ERR sobe, o que cobertura de 1 bit significa, e por que SECDED ainda precisa de mais bits no Dispositivo Vivo?", "hint": "ERR = D XOR P · Dispositivo Vivo."},
  "sf.pte-v": {"prompt": "PTE V/R: quando OK e low, o que page fault ainda significa, e como bits W/X ainda refinam permissao no Dispositivo Vivo?", "hint": "OK = V AND R · Dispositivo Vivo."},
  "sf.noc-route": {"prompt": "Rota NoC: o que MATCH compara, por que AND com V, e como creditos ainda liberam o VC no Dispositivo Vivo?", "hint": "GO = MATCH AND V · Dispositivo Vivo."},
  "sf.spi-fire": {"prompt": "SPI: por que CSn porta o shift, o que bordas SCK fazem, e como multi-slave ainda compartilha SCK/MOSI no Dispositivo Vivo?", "hint": "SHIFT = NOT CSn AND SCK · Dispositivo Vivo."},
  "sf.johnson3": {"prompt": "Johnson: desenhe o feedback twisted, liste o ciclo de 4 estados, e por que decode ainda ganha de binario no Dispositivo Vivo?", "hint": "N0 = NOT Q1; N1 = Q0 · Dispositivo Vivo."},
  "sf.series-n": {"prompt": "Series nMOS: quando PD conduz, historia dual de pMOS paralelo, e por que altura de stack ainda atrasa NAND no Dispositivo Vivo?", "hint": "PD = A AND B · Dispositivo Vivo."},
  "sf.clk-gate": {"prompt": "Clock gate: por que AND e o modelo toy, que risco de glitch resta, e por que flops de enable ainda batem AND cru no Dispositivo Vivo?", "hint": "GCLK = CLK AND EN · Dispositivo Vivo."},
  "sf.retain-en": {"prompt": "Retention: o que SAVE significa, por que VRET tem que ficar up, e como balloon latches ainda guardam bits no Dispositivo Vivo?", "hint": "HOLD = SAVE AND VRET · Dispositivo Vivo."},
  "sf.schmitt-t": {"prompt": "Schmitt: o que histerese faz, por que HI importa, e onde botoes ainda preferem entradas Schmitt no Dispositivo Vivo?", "hint": "OUT = IN AND HI · Dispositivo Vivo."},
  "sf.csr-we": {"prompt": "Write CSR: o que decode CSR significa, por que WE ainda qualifica, e como CSRs com side-effect ainda trapam ops ilegais no Dispositivo Vivo?", "hint": "WOK = CSR AND WE · Dispositivo Vivo."},
  "sf.mret-pc": {"prompt": "MRET: o que MEPC guardava, quando e restaurado, e como privilegio ainda cai no Dispositivo Vivo?", "hint": "AND de cada bit MEPC com MRET · Dispositivo Vivo."},
  "sf.mie-bit": {"prompt": "MIE: onde vive, como difere de bits mie por causa, e por que handlers ainda limpam MIE na entrada no Dispositivo Vivo?", "hint": "TAKE = MIE AND IRQ · Dispositivo Vivo."},
  "sf.mepc-sv": {"prompt": "Save MEPC: quando o PC e escrito, o que MRET depois le, e como epc[0] comprimido ainda importa no Dispositivo Vivo?", "hint": "EPC = TRAP AND PC · Dispositivo Vivo."},
  "sf.i2c-ack": {"prompt": "ACK I2C: quem dirige SDA, quando ADDR bate, e como NACK ainda termina a transferencia no Dispositivo Vivo?", "hint": "ACK = ADDR AND SLV · Dispositivo Vivo."},
  "sf.apb-psel": {"prompt": "APB: o que PSEL vs PENABLE significam, quando a transferencia dispara, e como wait states ainda esticam ACCESS no Dispositivo Vivo?", "hint": "XFER = PSEL AND PEN · Dispositivo Vivo."},
  "sf.uart-st": {"prompt": "Start UART: o que IDLE significa, por que RX caindo inicia o frame, e como baud ainda amostra no meio do bit no Dispositivo Vivo?", "hint": "START = IDLE AND NOT RX · Dispositivo Vivo."},
  "sf.sra2": {"prompt": "SRA vs SRL: o que preenche o MSB, por que divisao signed precisa, e onde immediates ainda usam srai no Dispositivo Vivo?", "hint": "Mux passa vs {A1,A1} · Dispositivo Vivo."},
  "sf.mesi-e": {"prompt": "MESI E: o que UNIQ significa, como E difere de S/M, e por que write local depois ainda sobe para M no Dispositivo Vivo?", "hint": "E = FILL AND UNIQ · Dispositivo Vivo."},
  "sf.ahb-rdy": {"prompt": "AHB: o que HSEL vs HREADY significam, quando o beat termina, e como wait states ainda esticam HREADY low no Dispositivo Vivo?", "hint": "DONE = HSEL AND HREADY · Dispositivo Vivo."},
  "sf.qspi-cs": {"prompt": "CS QSPI: por que CSn e active-low, o que CMD significa, e como multi-IO ainda compartilha CS no Dispositivo Vivo?", "hint": "ACTIVE = NOT CSn AND CMD · Dispositivo Vivo."},
  "sf.tag-way": {"prompt": "Way OR: o que cada Wi significa, por que OR e nao XOR, e como mais ways ainda dobram no Dispositivo Vivo?", "hint": "HIT = W0 OR W1 · Dispositivo Vivo."},
  "sf.mshr-a": {"prompt": "MSHR: o que FREE significa, por que multiplos misses precisam slots, e como MSHRs cheios ainda stallam o core no Dispositivo Vivo?", "hint": "ALLOC = MISS AND FREE · Dispositivo Vivo."},
  "sf.bank-cf": {"prompt": "Conflito de bank: o que e um bank, por que A∧B stalla, e como mais banks ainda sobem paralelismo no Dispositivo Vivo?", "hint": "CONF = A AND B · Dispositivo Vivo."},
  "sf.por": {"prompt": "POR: o que VOK sente, por que DLY existe, e como brownout ainda reasserta reset no Dispositivo Vivo?", "hint": "RST_N = VOK AND DLY · Dispositivo Vivo."},
  "sf.nmi": {"prompt": "NMI: como difere de IRQ maskable, o que EN arma, e por que firmware ainda nao soft-mask no Dispositivo Vivo?", "hint": "TRAP = NMI AND EN · Dispositivo Vivo."},
  "sf.aoi22": {"prompt": "AOI22: por que arvores series/parallel n/p batem a equacao, quando ganha de duas gates discretas, e como OAI e o dual no Dispositivo Vivo?", "hint": "Y = NOT ((A AND B) OR (C AND D)) · Dispositivo Vivo."},
  "sf.lvds": {"prompt": "LVDS: por que um par ganha de single-ended, o que EN gateia, e como terminacao ainda precisa Z0/2 no Dispositivo Vivo?", "hint": "DIFF = EN AND PAIR · Dispositivo Vivo."},
  "sf.pmp-en": {"prompt": "PMP: o que MATCH cobre (NAPOT/TOR/OFF), por que bits EN/L importam, e como prioridade ainda anda entries de cima para baixo no Dispositivo Vivo?", "hint": "HIT = MATCH AND EN · Dispositivo Vivo."},
  "sf.ham-sy": {"prompt": "Syndrome Hamming: o que cada Si checa, por que OR-reduce detecta erro, e como o valor do syndrome ainda aponta o bit ruim no Dispositivo Vivo?", "hint": "ERR = S0 OR S1 · Dispositivo Vivo."},
  "sf.meip": {"prompt": "MEIP: quem seta o bit (PLIC/core), como difere de SEIP, e por que MSTATUS.MIE global ainda gateia IRQs aninhados no Dispositivo Vivo?", "hint": "IRQ = MEIP AND MIE · Dispositivo Vivo."},
  "sf.gray-f": {"prompt": "Gray full: o que WEQ compara apos invert de MSB, por que gray ainda cruza CDC, e como almost-full ainda precisa slack no Dispositivo Vivo?", "hint": "FULL = WEQ AND MSB · Dispositivo Vivo."},
  "sf.bus-h": {"prompt": "Bus hold: o que KE enable, por que Z e exigido, e como drivers fortes ainda vencem o keeper no Dispositivo Vivo?", "hint": "HOLD = KE AND Z · Dispositivo Vivo."},
  "sf.ld-use": {"prompt": "Load-use: por que dados de MEM chegam tarde demais para EX, o que USE detecta, e como um bubble ainda insere no Dispositivo Vivo?", "hint": "STALL = LOAD AND USE · Dispositivo Vivo."},
  "sf.pwm-f": {"prompt": "Fire PWM: o que LT compara, por que EN apaga o pino, e como o periodo ainda wrapa o contador no Dispositivo Vivo?", "hint": "PWM = LT AND EN · Dispositivo Vivo."},
  "sf.w-last": {"prompt": "WLAST: o que o comprimento de burst ainda conta, por que WREADY ainda emparelha, e como a resposta B ainda segue o ultimo beat no Dispositivo Vivo?", "hint": "END = WVALID AND WLAST · Dispositivo Vivo."},
  "sf.aw-fire": {"prompt": "Canal AW: o que AWLEN/AWBURST ainda significam, por que emparelha com data W, e como B ainda fecha o write no Dispositivo Vivo?", "hint": "AW = AWVALID AND AWREADY · Dispositivo Vivo."},
  "sf.wstrb": {"prompt": "WSTRB: o que cada bit ainda mascara, por que writes narrow ainda precisam de strobes, e como stores unaligned ainda separam no Dispositivo Vivo?", "hint": "BE = WSTRB AND WVALID · Dispositivo Vivo."},
  "sf.bimod": {"prompt": "Bimodal: o que contadores de 2 bits ainda fazem, por que weakly taken ainda vira, e como ainda difere de gshare no Dispositivo Vivo?", "hint": "TK = SAT AND BR · Dispositivo Vivo."},
  "sf.vih": {"prompt": "VIH: o que noise margin high ainda e (VOH−VIH), por que limiares TTL/CMOS ainda diferem, e como bandas indefinidas ainda ficam entre VIL e VIH no Dispositivo Vivo?", "hint": "HI = VIN AND VIH · Dispositivo Vivo."},
  "sf.mesi-i": {"prompt": "MESI-I: o que Shared/Exclusive ainda viram, por que Modified ainda faz writeback primeiro, e como snoop ainda forca Invalid no Dispositivo Vivo?", "hint": "I = INV AND HIT · Dispositivo Vivo."},
  "sf.awlen": {"prompt": "AWLEN: o que beats = LEN+1 ainda significa, por que FIXED/INCR/WRAP ainda acoplam a isso, e como WLAST ainda conta para baixo no Dispositivo Vivo?", "hint": "N = LEN AND AW · Dispositivo Vivo."},
  "sf.illegal": {"prompt": "Illegal: o que mcause ainda registra, por que MTVAL ainda captura a instr, e como MRET ainda retorna apos handler no Dispositivo Vivo?", "hint": "ILL = BAD AND DEC · Dispositivo Vivo."},
  "sf.tl-d": {"prompt": "TileLink D: o que AccessAck/Grant ainda significam, por que opcode ainda emparelha com A, e como denied ainda falha no Dispositivo Vivo?", "hint": "D = DVALID AND DREADY · Dispositivo Vivo."},
  "sf.tage": {"prompt": "TAGE: o que comprimentos geometricos ainda fazem, por que provider/alt ainda diferem, e como ainda bate gshare puro no Dispositivo Vivo?", "hint": "TK = TAG AND BR · Dispositivo Vivo."},
  "sf.prio": {"prompt": "Case priority: o que parallel_case ainda muda, por que ordem ainda importa, e como unique ainda difere no Dispositivo Vivo?", "hint": "SEL = HIT AND EN · Dispositivo Vivo."},
  "sf.uniq": {"prompt": "Unique-case: o que sim ainda checa, por que synth ainda pode ignorar, e como decode one-hot ainda ajuda no Dispositivo Vivo?", "hint": "BAD = A AND B · Dispositivo Vivo."},
  "sf.fullc": {"prompt": "Full-case: o que default ainda faz, por que latches ainda aparecem se incompleto, e como unique ainda emparelha no Dispositivo Vivo?", "hint": "OK = COV AND EN · Dispositivo Vivo."},
  "sf.dcx": {"prompt": "Dont-care: o que X ainda significa em RTL, por que casex ainda e arriscado, e como formal ainda trata X no Dispositivo Vivo?", "hint": "OPT = DC AND USE · Dispositivo Vivo."},
  "sf.xprop": {"prompt": "X-prop: o que 2-state vs 4-state ainda muda, por que otimismo de X ainda esconde bugs, e como tools xprop ainda forcam pessimismo no Dispositivo Vivo?", "hint": "XOUT = XIN AND SENS · Dispositivo Vivo."},
  "sf.cloop": {"prompt": "Comb-loop: o que always_comb ainda proibe, por que latches ainda sao diferentes, e como timing ainda quebra no Dispositivo Vivo?", "hint": "LOOP = FB AND EN · Dispositivo Vivo."},
  "sf.synth": {"prompt": "Synth-OK: o que initial/delays ainda falham, por que #0 ainda e so de sim, e como lint ainda pega no Dispositivo Vivo?", "hint": "OK = RTL AND RULE · Dispositivo Vivo."},
  "sf.casez": {"prompt": "Casez: o que Z ainda faz wildcard, por que casex ainda e pior com X, e como priority ainda ordena arms no Dispositivo Vivo?", "hint": "HIT = PAT AND Z · Dispositivo Vivo."},

  "sf.btb-u": {"prompt": "Update BTB: o que tag/target ainda escrevem, por que returns ainda preferem RAS, e como capacidade ainda thrasha no Dispositivo Vivo?", "hint": "UP = MIS AND BR · Dispositivo Vivo."},
  "sf.iss-p": {"prompt": "Porta de issue: o que tipos de porta ainda especializam, por que idade ainda desempata, e como portas cheias ainda travam a IQ no Dispositivo Vivo?", "hint": "ISS = RDY AND PORT · Dispositivo Vivo."},
  "sf.alu-i": {"prompt": "Issue ALU: o que bypass ainda alimenta, por que ALUs multi-ciclo ainda ocupam, e como ainda difere de issue mem no Dispositivo Vivo?", "hint": "GO = ALU AND RDY · Dispositivo Vivo."},
  "sf.mem-i": {"prompt": "Issue mem: o que AGU ainda calcula, por que stores ainda precisam de data depois, e como LSQ ainda rastreia ordem no Dispositivo Vivo?", "hint": "GO = MEM AND RDY · Dispositivo Vivo."},
  "sf.lsq-l": {"prompt": "Load LSQ: o que ordem de idade ainda enforce, por que store-forward ainda busca, e como nuke ainda squasha loads younger no Dispositivo Vivo?", "hint": "Q = LD AND ADDR · Dispositivo Vivo."},
  "sf.lsq-s": {"prompt": "Store LSQ: o que commit ainda drena para memoria, por que loads younger ainda farejam, e como ROB ainda ordena retire no Dispositivo Vivo?", "hint": "Q = ST AND DATA · Dispositivo Vivo."},
  "sf.ras-m": {"prompt": "RAS mis: o que checkpoint ainda restaura, por que desbalance call/ret ainda corrompe, e como ainda emparelha com BTB no Dispositivo Vivo?", "hint": "FIX = RET AND MIS · Dispositivo Vivo."},

  "sf.chi-r": {"prompt": "CHI: o que creditos ainda limitam no link, por que flits ainda carregam opcode/size, e como ainda difere de AXI ready/valid no Dispositivo Vivo?", "hint": "GO = REQ AND CRED · Dispositivo Vivo."},
  "sf.axc": {"prompt": "AxCACHE: o que bufferable/modifiable/allocate ainda significam, por que regioes device ainda limpam, e como ainda direcionam interconnect no Dispositivo Vivo?", "hint": "OK = CACHE AND AW · Dispositivo Vivo."},
  "sf.axp": {"prompt": "AxPROT: o que bits privileged/secure/instruction ainda significam, por que slaves ainda checam, e como faults ainda devolvem SLVERR no Dispositivo Vivo?", "hint": "OK = PROT AND AW · Dispositivo Vivo."},
  "sf.region": {"prompt": "Regiao: o que decode ainda direciona, por que buracos ainda dao DECERR, e como remap ainda muda o mapa no Dispositivo Vivo?", "hint": "SEL = HIT AND AW · Dispositivo Vivo."},
  "sf.upsz": {"prompt": "Upsizer: o que SIZE ainda muda, por que WSTRB ainda mescla, e como unaligned ainda precisa de multiplos ciclos no Dispositivo Vivo?", "hint": "UP = NARR AND FULL · Dispositivo Vivo."},
  "sf.dnsz": {"prompt": "Downsizer: o que contagem de beats ainda cresce, por que RESP ainda espera todos os slices, e como ainda emparelha com upsizers no Dispositivo Vivo?", "hint": "DOWN = WIDE AND NEED · Dispositivo Vivo."},
  "sf.awc": {"prompt": "AWCACHE bufferable: o que BRESP cedo ainda permite, por que memoria device ainda limpa BUF, e como ainda difere de allocate no Dispositivo Vivo?", "hint": "OK = BUF AND AW · Dispositivo Vivo."},

  "sf.ebreak": {"prompt": "EBREAK: o que modo debug ainda faz, por que ainda difere de ECALL, e como debuggers ainda estacionam aqui no Dispositivo Vivo?", "hint": "TRAP = BRK AND M · Dispositivo Vivo."},
  "sf.mtval": {"prompt": "MTVAL: o que page-fault ainda escreve, por que algumas causes ainda zeram, e como handlers ainda leem no Dispositivo Vivo?", "hint": "SAVE = TRAP AND BAD · Dispositivo Vivo."},
  "sf.priv-m": {"prompt": "Priv-M: o que S/U ainda falham, por que mstatus.MPP ainda rastreia modo previo, e como MRET ainda restaura no Dispositivo Vivo?", "hint": "OK = NEED AND M · Dispositivo Vivo."},
  "sf.trap-e": {"prompt": "Entrada de trap: o que MEPC/MCAUSE ainda salvam, por que interrupts ainda diferem, e como mtvec ainda redireciona fetch no Dispositivo Vivo?", "hint": "TAKE = EXC AND EN · Dispositivo Vivo."},
  "sf.irq-t": {"prompt": "Take de IRQ: o que MIP/MIE ainda mascaram, por que WFI ainda espera aqui, e como prioridade ainda escolhe qual IRQ no Dispositivo Vivo?", "hint": "TAKE = PEND AND MIE · Dispositivo Vivo."},
  "sf.cause-x": {"prompt": "Cause: o que bit de interrupt ainda distingue IRQ vs exc, por que codigos ainda sao fixos, e como handlers ainda fazem switch nisso no Dispositivo Vivo?", "hint": "CODE = EXC AND SAVE · Dispositivo Vivo."},
  "sf.vect": {"prompt": "Vetorado: o que Direct ainda faz, por que excecoes ainda ignoram o offset, e como alinhamento da base ainda importa no Dispositivo Vivo?", "hint": "VEC = MODE AND IRQ · Dispositivo Vivo."},

  "sf.awbrst": {"prompt": "AWBURST: o que FIXED ainda repete, por que WRAP ainda alinha, e como slaves ainda rejeitam combos ilegais no Dispositivo Vivo?", "hint": "OK = INCR AND AW · Dispositivo Vivo."},
  "sf.axsize": {"prompt": "AxSIZE: o que bytes = 2^SIZE ainda significa, por que ainda tem que caber no data bus, e como narrow ainda usa strobes no Dispositivo Vivo?", "hint": "OK = SIZE AND AW · Dispositivo Vivo."},
  "sf.qos": {"prompt": "QoS: o que AWQOS/ARQOS ainda codificam, por que starvation ainda precisa de aging, e como ainda difere de AXI LOCK no Dispositivo Vivo?", "hint": "WIN = HI AND REQ · Dispositivo Vivo."},
  "sf.narrow": {"prompt": "Narrow: o que SIZE < largura do bus ainda significa, por que WSTRB ainda seleciona bytes, e como upsizers ainda juntam beats no Dispositivo Vivo?", "hint": "PACK = NARR AND W · Dispositivo Vivo."},
  "sf.wb-c": {"prompt": "Wishbone: o que ACK ainda completa, por que WE ainda direciona, e como classic ainda difere de pipelined no Dispositivo Vivo?", "hint": "BUS = CYC AND STB · Dispositivo Vivo."},
  "sf.tl-a": {"prompt": "TileLink A: o que Put/Get/Acquire ainda significam, por que D ainda completa, e como ainda difere dos canais AXI no Dispositivo Vivo?", "hint": "A = AVALID AND AREADY · Dispositivo Vivo."},
  "sf.lock-ax": {"prompt": "AXI LOCK: o que exclusive ainda difere, por que unlock ainda precisa de transfer final, e como monitores ainda rastreiam regioes no Dispositivo Vivo?", "hint": "EX = LOCK AND AW · Dispositivo Vivo."},

  "sf.l2-h": {"prompt": "L2 hit: o que inclusive ainda significa, por que back-invalidate ainda existe, e como MSHR ainda mescla fills de L1 no Dispositivo Vivo?", "hint": "HIT = TAG AND V · Dispositivo Vivo."},
  "sf.l2-m": {"prompt": "L2 miss: o que fill ainda instala nos dois niveis, por que write-allocate ainda importa, e como bandwidth ainda engargala no Dispositivo Vivo?", "hint": "MEM = MISS1 AND MISS2 · Dispositivo Vivo."},
  "sf.line-f": {"prompt": "Line fill: o que valid/tag ainda atualizam, por que dirty comeca limpo em fill clean, e como critical-word ainda desbloqueia cedo no Dispositivo Vivo?", "hint": "FILL = MISS AND DATA · Dispositivo Vivo."},
  "sf.crit-w": {"prompt": "Critical word: o que wrap burst ainda faz, por que o resto da linha ainda preenche, e como MSHR ainda rastreia outstanding no Dispositivo Vivo?", "hint": "CW = FIRST AND NEED · Dispositivo Vivo."},
  "sf.pte-w": {"prompt": "PTE W: o que R=0 W=1 ainda proibe, por que dirty bit ainda seta no primeiro store, e como faults ainda sobem no Dispositivo Vivo?", "hint": "OK = V AND W · Dispositivo Vivo."},
  "sf.pte-x": {"prompt": "PTE X: o que NX ainda bloqueia, por que W^X ainda endurece exploits, e como I-cache ainda refaz fetch apos SFENCE no Dispositivo Vivo?", "hint": "OK = V AND X · Dispositivo Vivo."},
  "sf.i-hit": {"prompt": "I-cache: o que separa de D-cache, por que coerencia ainda cutuca, e como cold start ainda missa no Dispositivo Vivo?", "hint": "HIT = TAG AND V · Dispositivo Vivo."},

  "sf.vil": {"prompt": "VIL: o que noise margin low ainda e (VIL−VOL), por que bordas lentas ainda moram na zona proibida, e como Schmitt ainda limpa isso no Dispositivo Vivo?", "hint": "LO = VIN AND VIL · Dispositivo Vivo."},
  "sf.voh": {"prompt": "VOH: o que corrente de carga ainda derruba VOH, por que highs open-drain ainda precisam de pull-ups, e como NMH ainda depende de VOH−VIH no Dispositivo Vivo?", "hint": "OK = OUT1 AND VOH · Dispositivo Vivo."},
  "sf.vol": {"prompt": "VOL: o que corrente de sink ainda sobe VOL, por que lows wired-AND ainda compartilham o bus, e como NML ainda depende de VIL−VOL no Dispositivo Vivo?", "hint": "OK = OUT0 AND VOL · Dispositivo Vivo."},
  "sf.fan-i": {"prompt": "Fan-in: o que capacitancia de input ainda soma, por que niveis estaticos ainda caem com inputs demais, e como fan-out ainda difere no Dispositivo Vivo?", "hint": "OK = LOADS AND BUDGET · Dispositivo Vivo."},
  "sf.cont-x": {"prompt": "Contencao: o que tri-state ainda previne, por que open-drain ainda evita briga para 1, e como X ainda envenena o downstream no Dispositivo Vivo?", "hint": "X = D0 AND D1 · Dispositivo Vivo."},
  "sf.wire-o": {"prompt": "Wire-OR: o que open-drain active-low ainda implementa como AND, por que pull-ups ainda definem rise time, e como ainda difere de push-pull no Dispositivo Vivo?", "hint": "BUS = A AND B · Dispositivo Vivo."},
  "sf.pd-en": {"prompt": "Pull-down: o que fraco vs forte ainda significa, por que bus-hold ainda difere, e como ainda emparelha com pull-ups no Dispositivo Vivo?", "hint": "LO = FLOAT AND PD · Dispositivo Vivo."},

  "sf.gshare": {"prompt": "Gshare: o que historia global ainda faz XOR, por que aliasing ainda dói, e como ainda bate bimodal puro no Dispositivo Vivo?", "hint": "TK = IDX AND BR · Dispositivo Vivo."},
  "sf.rename": {"prompt": "Rename: o que WAW/WAR ainda somem, por que free-list ainda limita ILP, e como retire ainda libera phys no Dispositivo Vivo?", "hint": "MAP = DST AND FREE · Dispositivo Vivo."},
  "sf.flist": {"prompt": "Free-list: o que retire ainda devolve, por que janelas longas ainda pressionam, e como ainda acopla ao tamanho do ROB no Dispositivo Vivo?", "hint": "STALL = EMPTY AND NEED · Dispositivo Vivo."},
  "sf.rat-m": {"prompt": "RAT map: o que mapas especulativos ainda seguram, por que snapshots ainda restauram, e como x0 ainda nunca renomeia no Dispositivo Vivo?", "hint": "PHYS = SRC AND VALID · Dispositivo Vivo."},
  "sf.snap": {"prompt": "Snapshot: o que e copiado, por que branches aninhados ainda empilham checkpoints, e como nuke ainda restaura no Dispositivo Vivo?", "hint": "SAVE = BR AND ALLOC · Dispositivo Vivo."},
  "sf.nuke": {"prompt": "Nuke: o que o ROB ainda percorre, por que stores younger ainda nunca se aposentam, e como fetch ainda redireciona no Dispositivo Vivo?", "hint": "KILL = MIS AND YOUNG · Dispositivo Vivo."},
  "sf.replay": {"prompt": "Replay: o que especulacao de load-hit ainda quebra, por que poison ainda difere, e como IQ ainda rearma no Dispositivo Vivo?", "hint": "RE = NACK AND ISS · Dispositivo Vivo."},

  "sf.bid-m": {"prompt": "BID match: o que tabelas outstanding ainda rastreiam, por que B fora de ordem ainda precisa de IDs, e como BREADY ainda completa no Dispositivo Vivo?", "hint": "HIT = EQ AND BVALID · Dispositivo Vivo."},
  "sf.rid-m": {"prompt": "RID match: o que ARID ainda marca, por que beats R intercalados ainda precisam de IDs, e como RLAST ainda termina aquele ID no Dispositivo Vivo?", "hint": "HIT = EQ AND RVALID · Dispositivo Vivo."},
  "sf.excl-ok": {"prompt": "Exclusive OK: o que EXOKAY ainda significa, por que exclusive falho ainda nao escreve nada arquitetural, e como LR/SC ainda mapeia no Dispositivo Vivo?", "hint": "PASS = EXCL AND OK · Dispositivo Vivo."},
  "sf.resp-s": {"prompt": "SLVERR: o que software ainda faz no erro, por que difere de DECERR, e como RRESP ainda espelha em reads no Dispositivo Vivo?", "hint": "ERR = SLV AND BVALID · Dispositivo Vivo."},
  "sf.resp-d": {"prompt": "DECERR: o que decode de interconnect ainda falha, por que nenhum slave reivindicou o endereco, e como ainda difere de SLVERR no Dispositivo Vivo?", "hint": "ERR = DEC AND BVALID · Dispositivo Vivo."},
  "sf.apb-e": {"prompt": "APB enable: o que SETUP ainda faz primeiro, por que PREADY ainda estica o access, e como PWRITE ainda direciona data no Dispositivo Vivo?", "hint": "ACC = PSEL AND PENABLE · Dispositivo Vivo."},
  "sf.ahb-t": {"prompt": "AHB HTRANS: o que IDLE/BUSY/SEQ ainda significam, por que endereco pipeline ainda sobrepoe data, e como HRESP ainda falha no Dispositivo Vivo?", "hint": "GO = NSEQ AND HREADY · Dispositivo Vivo."},

  "sf.w-fire": {"prompt": "Canal W: o que WSTRB ainda mascara, por que WLAST ainda termina o burst, e como skid ainda absorve backpressure no Dispositivo Vivo?", "hint": "W = WVALID AND WREADY · Dispositivo Vivo."},
  "sf.r-fire": {"prompt": "Canal R: o que RRESP ainda codifica, por que RLAST ainda termina o burst, e como reads outstanding ainda precisam de IDs no Dispositivo Vivo?", "hint": "R = RVALID AND RREADY · Dispositivo Vivo."},
  "sf.c-wb": {"prompt": "Cache WB: o que DIRTY rastreia, quando victims clean pulam memoria, e como MSHR ainda segura o fill no Dispositivo Vivo?", "hint": "WB = DIRTY AND EVICT · Dispositivo Vivo."},
  "sf.c-inv": {"prompt": "Cache inv: o que INV fontes (snoop/dir), por que linhas clean ainda dropam, e como ack ainda coleta no Dispositivo Vivo?", "hint": "DROP = HIT AND INV · Dispositivo Vivo."},
  "sf.way-l": {"prompt": "Way LRU: o que OLD codifica, por que random ainda funciona, e como tree-PLRU ainda aproxima no Dispositivo Vivo?", "hint": "VICT = OLD AND MISS · Dispositivo Vivo."},
  "sf.pte-r": {"prompt": "PTE R: o que V/R/W/X significam, por que R=0 W=1 e reservado, e como faults ainda sobem no Dispositivo Vivo?", "hint": "OK = V AND R · Dispositivo Vivo."},
  "sf.pref": {"prompt": "Prefetch: o que STRIDE rastreia, por que prefetch inutil ainda gasta bandwidth, e como degree ainda multiplica requests no Dispositivo Vivo?", "hint": "PF = MISS AND STRIDE · Dispositivo Vivo."},

  "sf.b-fire": {"prompt": "Canal B: o que BRESP ainda codifica, por que atrasa WLAST, e como writes outstanding ainda precisam de IDs no Dispositivo Vivo?", "hint": "B = BVALID AND BREADY · Dispositivo Vivo."},
  "sf.ar-fire": {"prompt": "Canal AR: o que ARBURST/ARLEN ainda significam, por que e dual de AW, e como dados R ainda voltam depois no Dispositivo Vivo?", "hint": "AR = ARVALID AND ARREADY · Dispositivo Vivo."},
  "sf.r-last": {"prompt": "RLAST: como a contagem de beat ainda bate ARLEN, por que RREADY ainda emparelha, e quando early terminate ainda aborta no Dispositivo Vivo?", "hint": "END = RVALID AND RLAST · Dispositivo Vivo."},
  "sf.pull-u": {"prompt": "Pull-up: o que release OD significa, por que I2C ainda precisa Rpu externo, e como o valor ainda define rise time no Dispositivo Vivo?", "hint": "HI = PU AND OD · Dispositivo Vivo."},
  "sf.drv-ok": {"prompt": "Drive strength: o que bins STR significam, por que LOAD ainda inclui Cwire, e como terminacao serie ainda ajuda no Dispositivo Vivo?", "hint": "OK = STR AND LOAD · Dispositivo Vivo."},
  "sf.od-w": {"prompt": "OD wired-AND: por que low sempre ganha, como pull-up ainda termina o high, e quando wired-OR ainda precisa da polaridade dual no Dispositivo Vivo?", "hint": "Y = A AND B · Dispositivo Vivo."},
  "sf.bnce": {"prompt": "Debounce: por que duas amostras ganham de uma, o que o periodo de sample ainda cobre, e como Schmitt ainda ajuda bordas no Dispositivo Vivo?", "hint": "STB = S0 AND S1 · Dispositivo Vivo."},

  "sf.amo-an": {"prompt": "AMO.AND: como difere de AMOADD, o que LOCK concede, e por que LR/SC ainda difere no Dispositivo Vivo?", "hint": "GO = AMO AND LOCK · Dispositivo Vivo."},
  "sf.div0": {"prompt": "Div0: o que B0 significa, como RISC-V ainda devolve all-1s em vez de trap em alguns DIV, e por que FP ainda usa flags invalid no Dispositivo Vivo?", "hint": "TRAP = DIV AND B0 · Dispositivo Vivo."},
  "sf.mul-s": {"prompt": "Sign mul: por que XOR e nao AND, como Booth ainda rastreia signs, e quando mul unsigned ainda ignora SA/SB no Dispositivo Vivo?", "hint": "PS = SA XOR SB · Dispositivo Vivo."},
  "sf.cdc-h": {"prompt": "CDC HS: o que NACK significa, por que ambas bordas ainda sincronizam, e como pulse CDC ainda difere no Dispositivo Vivo?", "hint": "BUSY = REQ AND NACK · Dispositivo Vivo."},
  "sf.stk-pu": {"prompt": "Push de stack: o que ROOM detecta, como SP ainda anda, e por que overflow ainda trapa no Dispositivo Vivo?", "hint": "OK = PUSH AND ROOM · Dispositivo Vivo."},
  "sf.norm-l": {"prompt": "Norm FP: o que LEAD0/CLZ fornece, por que NZ para em zero exato, e como o expoente ainda decrementa a cada SHL no Dispositivo Vivo?", "hint": "SHL = LEAD0 AND NZ · Dispositivo Vivo."},
  "sf.rnd-s": {"prompt": "Round sticky: o que sao bits G/R/S, quando tie-to-even ainda olha LSB, e por que sticky faz OR de todos bits baixos no Dispositivo Vivo?", "hint": "UP = G AND S · Dispositivo Vivo."},

  "sf.fwd-m": {"prompt": "Fwd MEM: o que MATCH compara (rd/rs), por que M_WB gateia, e como EX/EX ainda ganha prioridade no Dispositivo Vivo?", "hint": "FWD = MATCH AND M_WB · Dispositivo Vivo."},
  "sf.br-mis": {"prompt": "Branch mis: o que flush ainda mata, como BTB/RAS ainda recuperam alvos, e por que update do preditor ainda acontece no Dispositivo Vivo?", "hint": "MIS = PRED XOR ACT · Dispositivo Vivo."},
  "sf.btb-ms": {"prompt": "BTB miss: o que NH significa, quando ainda cai fall-through, e como allocate-on-taken ainda preenche o BTB no Dispositivo Vivo?", "hint": "MISS = BR AND NH · Dispositivo Vivo."},
  "sf.rob-rt": {"prompt": "ROB retire: o que HEAD rastreia, por que DONE espera exceptions, e como squash ainda reverte entries mais jovens no Dispositivo Vivo?", "hint": "RET = HEAD AND DONE · Dispositivo Vivo."},
  "sf.iq-fl": {"prompt": "IQ full: o que FULL conta, por que backpressure stalla fetch/rename, e como draining ainda libera slots no Dispositivo Vivo?", "hint": "BLOCK = DISP AND FULL · Dispositivo Vivo."},
  "sf.lsq-o": {"prompt": "LSQ order: o que OLDER rastreia, quando forwarding ainda ganha, e como disambiguation de memoria ainda prediz no-alias no Dispositivo Vivo?", "hint": "WAIT = YOUNG AND OLDER · Dispositivo Vivo."},
  "sf.d-en": {"prompt": "D enable: por que EN economiza clock vs mux-hold, quando load-enable ainda glitcha, e como async reset ainda ganha no Dispositivo Vivo?", "hint": "Qnext = EN AND D · Dispositivo Vivo."},

  "sf.noise-l": {"prompt": "Noise low: o que VIL garante, por que e dual de VIH, e como histerese ainda alarga a banda no Dispositivo Vivo?", "hint": "OK = VIN AND VIL · Dispositivo Vivo."},
  "sf.uart-tx": {"prompt": "UART TX: o que EN cobre (start/data/stop), por que idle e high, e como ticks de baud ainda ritmam BIT no Dispositivo Vivo?", "hint": "TX = EN AND BIT · Dispositivo Vivo."},
  "sf.i2c-sp": {"prompt": "I2C stop: o que bordas SDAR significam, por que e dual de START, e como repeated-start ainda pula STOP no Dispositivo Vivo?", "hint": "STOP = SCL AND SDAR · Dispositivo Vivo."},
  "sf.spi-mi": {"prompt": "SPI MISO: qual borda sampleia BIT, por que full-duplex ainda emparelha com MOSI, e como CS ainda seleciona o slave no Dispositivo Vivo?", "hint": "MISO = SCK AND BIT · Dispositivo Vivo."},
  "sf.ge2": {"prompt": "GE: como dualiza LT, por que SGE ainda flipa com MSB signed, e como subtract ainda emite ≥ via flags no Dispositivo Vivo?", "hint": "GE = A OR NOT B · Dispositivo Vivo."},
  "sf.pass-n": {"prompt": "Pass nMOS: por que highs sao fracos, quando um TG ainda ganha de um FET, e como bootstrap ainda restaura niveis no Dispositivo Vivo?", "hint": "Y = EN AND D · Dispositivo Vivo."},
  "sf.weak-0": {"prompt": "Weak-0: dual de weak-1, quando open-drain ainda precisa pull-up, e como keepers diferem de pull-downs static no Dispositivo Vivo?", "hint": "L = PD AND Z · Dispositivo Vivo."},

  "sf.gray-e": {"prompt": "Gray empty: por que SYNC tem que terminar antes de EQ, quando EMPTY e pessimista, e como dual-clock ainda evita metastability no Dispositivo Vivo?", "hint": "EMPTY = EQ AND SYNC · Dispositivo Vivo."},
  "sf.uart-rx": {"prompt": "UART RX: por que sample mid-bit, o que MID cronometra, e como oversampling ainda rejeita bordas no Dispositivo Vivo?", "hint": "SAMP = MID AND RX · Dispositivo Vivo."},
  "sf.spi-mo": {"prompt": "SPI MOSI: qual borda lanca BIT, por que CPOL/CPHA ainda importam, e como CS ainda enquadra a word no Dispositivo Vivo?", "hint": "MOSI = SCK AND BIT · Dispositivo Vivo."},
  "sf.i2c-st": {"prompt": "I2C start: o que bordas SDAF significam, por que SCL tem que ficar high, e como STOP e o rise dual no Dispositivo Vivo?", "hint": "START = SCL AND SDAF · Dispositivo Vivo."},
  "sf.ctz-b": {"prompt": "CTZ: como espelha CLZ com bit-reverse, o que o priority encoder devolve, e por que ffs ainda difere por um no Dispositivo Vivo?", "hint": "Z = LO0 AND HI0 · Dispositivo Vivo."},
  "sf.lt2": {"prompt": "LT: como SLT largo ainda encadeia, por que signed flipa o sentido do MSB, e como subtract ainda emite a mesma flag no Dispositivo Vivo?", "hint": "LT = NOT A AND B · Dispositivo Vivo."},
  "sf.sret": {"prompt": "SRET: o que S rastreia, quais CSRs restauram, e por que TSR ainda trapa SRET de S no Dispositivo Vivo?", "hint": "RET = SRET AND S · Dispositivo Vivo."},

  "sf.mtip": {"prompt": "MTIP: como mtimecmp seta, por que sticky ate o compare mover, e como difere de STIP em privilegio no Dispositivo Vivo?", "hint": "IRQ = MTIP AND MIE · Dispositivo Vivo."},
  "sf.seip": {"prompt": "SEIP: como hypervisor/PLIC injeta, por que SEIE ainda importa, e como difere de MEIP no Dispositivo Vivo?", "hint": "IRQ = SEIP AND SIE · Dispositivo Vivo."},
  "sf.mret-e": {"prompt": "MRET: o que M rastreia (privilegio), quais CSRs restauram, e por que MRET ilegal ainda trapa de U/S no Dispositivo Vivo?", "hint": "RET = MRET AND M · Dispositivo Vivo."},
  "sf.clz-b": {"prompt": "CLZ: como zero-detect hierarquico dobra, o que o mux de count seleciona, e por que CTZ e o gemeo bit-reverse no Dispositivo Vivo?", "hint": "Z = HI0 AND LO0 · Dispositivo Vivo."},
  "sf.csa": {"prompt": "CSA: por que carry e saved e nao rippled, como uma arvore ainda reduz partial products, e quando o CPA final ainda termina o add no Dispositivo Vivo?", "hint": "S = A XOR B XOR C; CO = majority · Dispositivo Vivo."},
  "sf.fclass": {"prompt": "FClass zero: como sign ainda separa +0/−0, o que exp all-1s significa (Inf/NaN), e por que quiet NaN ainda precisa MSB de fraction no Dispositivo Vivo?", "hint": "ZERO = EXP0 AND FRAC0 · Dispositivo Vivo."},
  "sf.afifo-f": {"prompt": "Async FIFO full: por que ponteiros gray cruzam dominios, quando FULL e pessimista, e como EMPTY ainda espelha o dual no Dispositivo Vivo?", "hint": "DROP = WR AND FULL · Dispositivo Vivo."},

  "sf.secded": {"prompt": "SECDED: como overall parity separa single vs double, quando nao pode flipar bit, e por que scrubbing ainda importa no Dispositivo Vivo?", "hint": "DED = SYN AND PZ · Dispositivo Vivo."},
  "sf.raid-p": {"prompt": "Paridade RAID: por que XOR e o proprio inverso, como disco falho ainda reconstrói, e o que RAID-5 ainda rotaciona no Dispositivo Vivo?", "hint": "P = D0 XOR D1 · Dispositivo Vivo."},
  "sf.setup-x": {"prompt": "Setup fix: o que MARGIN compra (path mais rapido / useful skew), quando LAUNCH e o flop fonte, e como hold ainda luta delay extra no Dispositivo Vivo?", "hint": "OK = MARGIN AND LAUNCH · Dispositivo Vivo."},
  "sf.eq-fd": {"prompt": "Eq fold: o que cada Ei e (folha de arvore XNOR), por que AND e nao XOR, e como um comparator ainda early-out no Dispositivo Vivo?", "hint": "EQ = E0 AND E1 · Dispositivo Vivo."},
  "sf.ssip": {"prompt": "SSIP: quem seta o bit (SBI/IPI), como difere de MSIP, e por que SSTATUS.SIE ainda gateia delivery no Dispositivo Vivo?", "hint": "IRQ = SSIP AND SIE · Dispositivo Vivo."},
  "sf.stip": {"prompt": "STIP: como se relaciona com stimecmp/vstimecmp, quando SBI ainda injeta, e por que MEI aninhado ainda preempta no Dispositivo Vivo?", "hint": "IRQ = STIP AND SIE · Dispositivo Vivo."},
  "sf.mirror": {"prompt": "Write mirror: o que BOTH coleta, quando copia unica degradada ainda serve reads, e como RAID-1 ainda difere de RAID-5 no Dispositivo Vivo?", "hint": "OK = WR AND BOTH · Dispositivo Vivo."},

  "sf.asid-t": {"prompt": "Tag ASID: por que entries global pulam ASID, quando SFENCE.VMA ainda flusha, e como context switch ainda reusa traducoes no Dispositivo Vivo?", "hint": "HIT = TAG AND ASID · Dispositivo Vivo."},
  "sf.way-pr": {"prompt": "Way pred: o que V protege, quando mispredict ainda reanda tags, e como set-assoc ainda cai no compare paralelo no Dispositivo Vivo?", "hint": "WAY = PRED AND V · Dispositivo Vivo."},
  "sf.dir-ow": {"prompt": "Dir own: o que FREE significa (sem sharers/owner), quando inv-ack ainda drena primeiro, e como drops silenciosos ainda deadlockam upgrades no Dispositivo Vivo?", "hint": "OWN = REQ AND FREE · Dispositivo Vivo."},
  "sf.mtcmp": {"prompt": "mtimecmp: o que GE compara, onde mtime mora (CLINT), e como clear ainda precisa de novo write de compare no Dispositivo Vivo?", "hint": "IRQ = GE AND EN · Dispositivo Vivo."},
  "sf.msip": {"prompt": "MSIP: quem escreve o bit CLINT, como IPI ainda usa isso entre harts, e por que MIE global ainda gateia delivery no Dispositivo Vivo?", "hint": "IRQ = MSIP AND MIE · Dispositivo Vivo."},
  "sf.plic-c": {"prompt": "Claim PLIC: o que completa depois do claim, por que thresholds de prioridade ainda filtram, e como spurious 0 ainda significa nada pending no Dispositivo Vivo?", "hint": "CLAIM = PEND AND EN · Dispositivo Vivo."},
  "sf.sat-ad": {"prompt": "Sat add: o que COUT vs SIGN capturam, quando DSP/media ainda preferem clamp a wrap, e como o mux ainda escolhe MAX/MIN no Dispositivo Vivo?", "hint": "SAT = COUT OR SIGN · Dispositivo Vivo."},

  "sf.diff-rx": {"prompt": "RX diff: por que common-mode cancela, o que pernas iguais significam, e como histerese ainda limpa o compare no Dispositivo Vivo?", "hint": "OUT = P XOR N · Dispositivo Vivo."},
  "sf.xor-rd": {"prompt": "XOR-reduce: como uma arvore ainda dobra buses largos, por que even parity usa isso, e como SECDED ainda constroi em arvores de paridade no Dispositivo Vivo?", "hint": "P = A XOR B · Dispositivo Vivo."},
  "sf.therm": {"prompt": "Thermometer: como um buraco parece, por que ADCs gostam deste code, e como correcao de bubble ainda repara stacks no Dispositivo Vivo?", "hint": "OK = NOT T1 OR T0 · Dispositivo Vivo."},
  "sf.s0-cov": {"prompt": "Hazard static-0: quando T1 e T2 ficam no 0, que glitch bloqueiam, e como o dual de static-1 ainda aparece em K-maps no Dispositivo Vivo?", "hint": "F = T1 AND T2 · Dispositivo Vivo."},
  "sf.crc-n": {"prompt": "Nibble CRC: o que TAP seleciona do poly, por que XOR e adicao em GF(2), e como remainder ainda detecta bursts no Dispositivo Vivo?", "hint": "FB = DIN XOR TAP · Dispositivo Vivo."},
  "sf.lfsr-t": {"prompt": "Tap LFSR: por que Q0⊕Q2 e um poly, como maximal length ainda precisa poly primitivo, e por que lock-up all-zero ainda importa no Dispositivo Vivo?", "hint": "TAP = Q0 XOR Q2 · Dispositivo Vivo."},
  "sf.hold-x": {"prompt": "Hold fix: o que MARGIN adiciona (buffer/rota), quando CAP sampleia, e como useful skew ainda troca setup no Dispositivo Vivo?", "hint": "OK = MARGIN AND CAP · Dispositivo Vivo."},

  "sf.oai22": {"prompt": "OAI22: como o dual troca series/parallel, quando escolher OAI sobre AOI, e por que bubble-pushing ainda reescreve nets no Dispositivo Vivo?", "hint": "Y = NOT ((A OR B) AND (C OR D)) · Dispositivo Vivo."},
  "sf.tg-ps": {"prompt": "Pass TG: por que enables nMOS e pMOS importam, o que e ENB, e como um FET sozinho ainda enfraquece nivel no Dispositivo Vivo?", "hint": "PASS = EN AND ENB · Dispositivo Vivo."},
  "sf.weak-1": {"prompt": "Weak-1: quando Z e true, por que drivers fortes ainda ganham, e como keepers diferem de pull-ups static no Dispositivo Vivo?", "hint": "H = PU AND Z · Dispositivo Vivo."},
  "sf.gray-n": {"prompt": "Encode Gray: por que XOR bits adjacentes, como counters ainda andam um flip, e por que ponteiros async preferem Gray no Dispositivo Vivo?", "hint": "G0 = B0 XOR B1 · Dispositivo Vivo."},
  "sf.bin-oh": {"prompt": "Bin→OH: quais sao os outros termos Yi, por que mutex ainda importa, e como codes ilegais ainda precisam default no Dispositivo Vivo?", "hint": "Y3 = A AND B · Dispositivo Vivo."},
  "sf.bcd-cy": {"prompt": "Carry BCD: o que GE10 detecta, quando roda correcao +6, e como multi-digito ainda ripple carries decimais no Dispositivo Vivo?", "hint": "COUT = GE10 OR CIN · Dispositivo Vivo."},
  "sf.hyst": {"prompt": "Histerese: por que dois thresholds ganham de um, o que ruido ainda faz na borda, e como Schmitt clean ainda usa esta banda no Dispositivo Vivo?", "hint": "ARM = HI AND LO · Dispositivo Vivo."},

  "sf.div2": {"prompt": "Clock div: o que o toggle guarda, por que EN gateia bordas, e como divisores impares ainda precisam mais flops no Dispositivo Vivo?", "hint": "PULSE = CLK AND EN · Dispositivo Vivo."},
  "sf.bist-g": {"prompt": "BIST: o que IDLE protege, quando START esta armado, e como falhas ainda sticky-latch no Dispositivo Vivo?", "hint": "GO = START AND IDLE · Dispositivo Vivo."},
  "sf.bscan-c": {"prompt": "Capture boundary: o que CAP sampleia, por que SE tem que estar set, e como UPDATE ainda dirige pinos depois no Dispositivo Vivo?", "hint": "SNAP = CAP AND SE · Dispositivo Vivo."},
  "sf.pop-2": {"prompt": "Popcount: como TWO se relaciona com carry de adder, o que A⊕B daria, e como popcount largo ainda arvore ANDs/XORs no Dispositivo Vivo?", "hint": "TWO = A AND B · Dispositivo Vivo."},
  "sf.prio-t": {"prompt": "Prioridade: o que FREE codifica, por que LO sozinho nao basta, e como uma chain ainda cascateia FREE para baixo no Dispositivo Vivo?", "hint": "TAKE = LO AND FREE · Dispositivo Vivo."},
  "sf.s1-cov": {"prompt": "Hazard static-1: quando T1 e T2 overlap, que glitch previnem, e como Karnaugh ainda acha o cover faltante no Dispositivo Vivo?", "hint": "F = T1 OR T2 · Dispositivo Vivo."},
  "sf.skew": {"prompt": "Skew: o que EARLY/LATE significam numa borda, por que hold falha primeiro, e como useful skew ainda rouba de setup no Dispositivo Vivo?", "hint": "RISK = EARLY AND LATE · Dispositivo Vivo."},

  "sf.bod": {"prompt": "Brownout: o que VLOW significa, quando EN esta armado, e como TRIP ainda gateia clocks/resets no Dispositivo Vivo?", "hint": "TRIP = VLOW AND EN · Dispositivo Vivo."},
  "sf.sync-r": {"prompt": "Reset sync: por que release e o hazard, o que caminhos two-flop fazem, e como assert async ainda ganha no Dispositivo Vivo?", "hint": "SYNC = ASYNC AND CLK · Dispositivo Vivo."},
  "sf.pll-lk": {"prompt": "Lock PLL: o que LOCK significa, quando EN arma o mux, e como unlock ainda forca clocks fallback no Dispositivo Vivo?", "hint": "USE = LOCK AND EN · Dispositivo Vivo."},
  "sf.scan-e": {"prompt": "Scan enable: o que SE faz nos muxes, quando SHIFT move dados, e como modo missao ainda precisa SE=0 no Dispositivo Vivo?", "hint": "CHAIN = SE AND SHIFT · Dispositivo Vivo."},
  "sf.jtag-t": {"prompt": "JTAG TMS: que estados TMS seleciona, quando CLK e TCK, e como TRST ainda force-reset o TAP no Dispositivo Vivo?", "hint": "ADV = TMS AND CLK · Dispositivo Vivo."},
  "sf.noise-m": {"prompt": "Noise margin: o que VIH garante, por que margem importa, e como VOL/VIL ainda definem o low no Dispositivo Vivo?", "hint": "OK = VIN AND VIH · Dispositivo Vivo."},
  "sf.term": {"prompt": "Terminacao: o que EN conecta, por que casar Z0 importa, e como stubs ainda refletem sem isso no Dispositivo Vivo?", "hint": "MATCH = EN AND LINE · Dispositivo Vivo."},

  "sf.row-hit": {"prompt": "Hit de row: o que OPEN significa, quando MATCH falha, e como um miss ainda paga precharge+activate no Dispositivo Vivo?", "hint": "HIT = OPEN AND MATCH · Dispositivo Vivo."},
  "sf.refresh": {"prompt": "Refresh: o que TMO rastreia, por que IDLE importa, e como refresh forcado ainda rouba bandwidth no Dispositivo Vivo?", "hint": "REF = TMO AND IDLE · Dispositivo Vivo."},
  "sf.ecc-cor": {"prompt": "Fix ECC: o que SGL vs DBL significa, quando FIX e seguro, e como erros double ainda sobem fault no Dispositivo Vivo?", "hint": "FIX = ERR AND SGL · Dispositivo Vivo."},
  "sf.amo-add": {"prompt": "AMO add: o que LOCK concede, quando AMO e decodificado, e como LR/SC ainda difere de AMO no Dispositivo Vivo?", "hint": "GO = AMO AND LOCK · Dispositivo Vivo."},
  "sf.ipi": {"prompt": "IPI: o que TGT seleciona, quando SEND e postado, e como software ainda usa IPI para shootdowns de TLB no Dispositivo Vivo?", "hint": "IRQ = SEND AND TGT · Dispositivo Vivo."},
  "sf.tlb-sh": {"prompt": "Shootdown TLB: o que REMOTE significa, quando SF e so local, e como ack ainda espera antes de reuse no Dispositivo Vivo?", "hint": "IPI = SF AND REMOTE · Dispositivo Vivo."},
  "sf.wdt": {"prompt": "Watchdog: o que EN arma, quando TMO dispara, e como petting ainda zera o contador no Dispositivo Vivo?", "hint": "RST = TMO AND EN · Dispositivo Vivo."},

  "sf.victim": {"prompt": "WB de victim: quando DIRTY esta set, o que EVICT significa, e como victims clean ainda pulam write de memoria no Dispositivo Vivo?", "hint": "WB = EVICT AND DIRTY · Dispositivo Vivo."},
  "sf.snoop-h": {"prompt": "Snoop: o que e SNP, quando HIT e true, e como HITM ainda fornece dados no Dispositivo Vivo?", "hint": "HITM = SNP AND HIT · Dispositivo Vivo."},
  "sf.inv-ack": {"prompt": "Ack inv: o que DONE conta, quando INV e enviado, e como drops silenciosos ainda deadlockam upgrades no Dispositivo Vivo?", "hint": "ACK = INV AND DONE · Dispositivo Vivo."},
  "sf.lr-sc": {"prompt": "LR/SC: o que RES rastreia, quando SC falha, e como stores intervenientes ainda limpam a reserva no Dispositivo Vivo?", "hint": "OK = SC AND RES · Dispositivo Vivo."},
  "sf.st-buf": {"prompt": "Store buffer: o que DRAIN espera, quando ST esta pendente, e como forwarding load-store ainda bypassa memoria no Dispositivo Vivo?", "hint": "FIRE = ST AND DRAIN · Dispositivo Vivo."},
  "sf.sfence": {"prompt": "SFENCE.VMA: o que ASID escopa, quando SF dispara, e como harts remotos ainda precisam de IPIs no Dispositivo Vivo?", "hint": "INV = SF AND ASID · Dispositivo Vivo."},
  "sf.gfree": {"prompt": "Mux glitch-free: por que mux simples glitcha, o que o timing de SEL precisa, e como celulas integradas ainda esperam ambos clocks low/high no Dispositivo Vivo?", "hint": "Mux: se SEL pegue A senao B · Dispositivo Vivo."},

  "sf.tlb-ms": {"prompt": "Miss TLB: quando WALK e assertado, o que HIT bloqueou, e como o walker ainda preenche o TLB no Dispositivo Vivo?", "hint": "MISS = NOT HIT AND WALK · Dispositivo Vivo."},
  "sf.pfault": {"prompt": "Page fault: o que V significa, quando ACC e true, e como o trap ainda vetora por mtvec no Dispositivo Vivo?", "hint": "PF = ACC AND NOT V · Dispositivo Vivo."},
  "sf.ras-pu": {"prompt": "Push RAS: o que LINK guarda, quando CALL e decodificado, e como a profundidade ainda overflow no Dispositivo Vivo?", "hint": "PUSH = CALL AND LINK · Dispositivo Vivo."},
  "sf.ras-po": {"prompt": "Pop RAS: o que NZ significa, quando RET e visto, e como mispredict ainda recupera no Dispositivo Vivo?", "hint": "POP = RET AND NZ · Dispositivo Vivo."},
  "sf.fence-i": {"prompt": "FENCE.I: por que I-cache/fetch tem que flush, o que codigo self-modifying precisa, e como o pipe ainda drena no Dispositivo Vivo?", "hint": "FLUSH = FENCE AND I · Dispositivo Vivo."},
  "sf.z-det": {"prompt": "Detect Z: quando o bus flutua, por que OE e DRV importam, e como pull-ups ainda escondem Z no Dispositivo Vivo?", "hint": "Z = NOT OE OR NOT DRV · Dispositivo Vivo."},
  "sf.keeper": {"prompt": "Keeper: o que e HOLD, quando DRV ganha, e por que keepers half-latch ainda lutam leakage no Dispositivo Vivo?", "hint": "Mux: se dirigindo pegue DRV senao HOLD · Dispositivo Vivo."},

  "sf.i2s-lr": {"prompt": "LR I2S: o que LRCK marca, por que AND com VALID, e como BCLK ainda clocka bits no Dispositivo Vivo?", "hint": "AND VALID com LRCK e NOT LRCK · Dispositivo Vivo."},
  "sf.uart-sp": {"prompt": "Stop UART: quando LAST e true, por que RX tem que ser 1, e como erros de framing ainda marcam no Dispositivo Vivo?", "hint": "STOP = LAST AND RX · Dispositivo Vivo."},
  "sf.wfi-wt": {"prompt": "WFI: o que o core para de fazer, o que acorda, e como MIE ainda porta o IRQ no Dispositivo Vivo?", "hint": "WAKE = WFI AND IRQ · Dispositivo Vivo."},
  "sf.cause-c": {"prompt": "Cause INT: como difere de codigos de exception, quando IRQ e high, e como mtvec vetorado ainda usa no Dispositivo Vivo?", "hint": "INT = IRQ AND TRAP · Dispositivo Vivo."},
  "sf.mip-bit": {"prompt": "MIP: o que PEND latcha, como EN vem de mie, e por que MIE global ainda faz AND no Dispositivo Vivo?", "hint": "FIRE = PEND AND EN · Dispositivo Vivo."},
  "sf.and-red": {"prompt": "AND-reduce: quando ALL e 1, como arvores mais largas ainda dobram, e onde checks de mask ainda usam no Dispositivo Vivo?", "hint": "ALL = A0 AND A1 · Dispositivo Vivo."},
  "sf.pwm-dy": {"prompt": "Duty PWM: o que CNT e DUTY significam, quando HI cai, e como contadores mais largos ainda comparam no Dispositivo Vivo?", "hint": "HI = DUTY AND NOT CNT · Dispositivo Vivo."},

  "sf.can-arb": {"prompt": "Arb CAN: o que dominant significa, quando um no perde, e por que IDs menores ainda ganham no Dispositivo Vivo?", "hint": "WIN e XNOR de TX e BUS · Dispositivo Vivo."},
  "sf.dma-req": {"prompt": "DMA: quem asserta REQ, o que GRANT significa, e como a CPU ainda faz stall no Dispositivo Vivo?", "hint": "RUN = REQ AND GRANT · Dispositivo Vivo."},
  "sf.tim-irq": {"prompt": "IRQ de timer: o que MATCH significa, por que IE qualifica, e como mtimecmp ainda limpa pending no Dispositivo Vivo?", "hint": "IRQ = MATCH AND IE · Dispositivo Vivo."},
  "sf.ecall": {"prompt": "ECALL: o que OP decodifica, por que U-mode importa, e como mtvec ainda vetora o handler no Dispositivo Vivo?", "hint": "TRAP = OP AND U · Dispositivo Vivo."},
  "sf.mtvec-b": {"prompt": "MTVEC: o que BASE guarda, modo direct vs vectored, e como cause ainda desloca o vetor no Dispositivo Vivo?", "hint": "TVEC = BASE AND TRAP · Dispositivo Vivo."},
  "sf.or-red": {"prompt": "OR-reduce: quando ANY e 0, como arvores mais largas ainda dobram, e onde zero-detect ainda usa NOR-reduce no Dispositivo Vivo?", "hint": "ANY = A0 OR A1 · Dispositivo Vivo."},
  "sf.full-sub": {"prompt": "Full sub: escreva D e Bout, dual do full add, e onde ALUs ainda fazem A+~B+1 no Dispositivo Vivo?", "hint": "XOR triplo para D; borrow de paths NOT-A · Dispositivo Vivo."},


































  "sf.static-0-hazard": {"prompt": "O que é um hazard static-0? Como é dual do static-1 (POS vs SOP)? Nomeie a intuição de consenso dual que remove um 1 momentâneo enquanto F deveria ficar 0. O tecido do Dispositivo Vivo fica honesto — reconstrua nas lâmpadas após a mesa fechada.", "hint": "0 estável, 1 breve na passagem de termos — cobertura dual · Dispositivo Vivo."},

  "sf.branch-predict": {"prompt": "Por que hazards de controle stallam ou flusham um pipeline? Como um preditor de desvio reduz o CPI médio, e o que você ainda paga num mispredict (redirect + bolha/flush)? Nomeie por que predição é profundidade de hazard de controle — não IPC mágico — no Dispositivo Vivo.", "hint": "Acerto → menos bolhas; erro → redirect + custo de flush · Dispositivo Vivo."},

};


/** Extra PT anchors so static desk answers in Portuguese still clear. */
const PT_KEY_PHRASES: Record<string, string[]> = {
  "sf.add-w4": ["ripple", "propagação", "propagacao", "cout", "vai-um", "cin", "carry", "vai um", "critical", "crítico", "critico", "path", "caminho", "cla", "lookahead", "width", "largura", "sum", "soma", "bit"],
  "sf.add2": ["ripple", "propagação", "propagacao", "cout", "vai-um", "carry", "vai um", "half", "full"],
  "sf.alu-or": ["xor", "ou exclusivo", "mux", "seleciona", "escolhe", "select", "alu", "logic", "op"],
  "sf.alu-w4": ["slice", "fatia", "bit", "xor", "ou exclusivo", "mux", "seleciona", "escolhe", "reuse", "reuso", "control", "controle", "width", "largura", "op"],
  "sf.alu-w8": ["width", "largura", "bus", "barramento", "vector", "vetor", "bit", "order", "ordem", "code", "código", "codigo", "xor", "ou exclusivo", "slice", "fatia", "op"],
  "sf.and": ["ambas", "ambos", "os dois", "as duas", "and", "somente quando", "só quando", "so quando", "both"],
  "sf.blink": ["não", "nao", "inverte", "inversor", "complemento", "complementa", "oposto", "oposta", "zero", "not", "invert", "complement", "opposite"],
  "sf.branch-pc": ["mux", "seleciona", "escolhe", "taken", "tomado", "target", "alvo", "plus", "mais", "branch", "desvio", "stall", "parada", "bolha", "flush", "cpi", "next", "pc"],
  "sf.cache-hit": ["tag", "valid", "válido", "valido", "compare", "miss", "falha", "hit", "acerto", "memory", "memória", "memoria", "line", "block", "write", "escrita", "escreve", "fetch", "busca", "index"],
  "sf.cla-idea": ["generate", "gera", "propagate", "propaga", "parallel", "paralelo", "depth", "profundidade", "log", "ripple", "propagação", "propagacao", "carry", "vai-um", "vai um"],
  "sf.cmos-inv": ["nmos", "pmos", "puxa", "zero", "inversora", "inversor", "complementar", "n-mos", "ground", "gnd", "invert", "complement", "pmos off", "off"],
  "sf.cmos-nand": ["nand", "inversor", "and", "invert", "non-inverting", "not", "não", "nao", "inverte", "inverter", "complement"],
  "sf.cmp-eq": ["igual", "iguais", "xnor", "xor", "ou exclusivo", "not", "não", "nao", "inverte", "inversor", "equal", "and", "ambas", "ambos", "bits", "same"],
  "sf.cmp-gt": ["greater", "maior", "not", "não", "nao", "inverte", "inversor", "and", "ambas", "ambos", "msb", "equal", "unsigned", "sem sinal", "compare"],
  "sf.code-and": ["código", "codigo", "função", "funcao", "portas", "three", "três", "tres", "two", "dois", "duas", "input", "entrada", "output", "saída", "saida"],
  "sf.counter2": ["toggle", "alterna", "not", "não", "nao", "inverte", "inversor", "xor", "ou exclusivo", "register", "registrador", "reg", "state", "estado", "clock", "clk", "relógio", "relogio", "next", "edge", "borda"],
  "sf.counter4": ["enable", "habilita", "toggle", "alterna", "chain", "cadeia", "and", "ambas", "ambos", "count", "clock", "clk", "relógio", "relogio"],
  "sf.cpi-reflect": ["cpi", "stall", "parada", "bolha", "bubble", "load", "carga", "leitura", "forward", "adiantamento", "encaminha", "ideal", "1.2", "fraction", "fração", "fracao", "hazard", "risco", "use", "uso", "cannot"],
  "sf.datapath1": ["fetch", "busca", "decode", "decodifica", "decod", "register", "registrador", "reg", "alu", "memory", "memória", "memoria", "writeback", "escrita", "clock", "clk", "relógio", "relogio", "critical", "crítico", "critico", "instruction", "instrução", "instrucao", "pc", "mem"],
  "sf.dec24": ["decode", "decodifica", "decod", "one", "uma", "hot", "quente", "one-hot", "one hot", "minterm", "mintermo", "address", "endereço", "endereco", "and", "ambas", "ambos"],
  "sf.edge-rise": ["delay", "atraso", "register", "registrador", "reg", "and", "ambas", "ambos", "not", "não", "nao", "inverte", "inversor", "pulse", "pulso", "edge", "borda", "prev", "anterior", "rising", "sample", "amostra"],
  "sf.fp-order": ["sign", "sinal", "exponent", "expoente", "fraction", "fração", "fracao", "mantissa", "nan", "bias", "vies", "viés", "integer", "inteiro", "order", "ordem", "compare", "infinity"],
  "sf.fsm-door": ["estado", "fsm", "transição", "transicao", "state", "memory", "memória", "memoria", "register", "registrador", "reg", "history", "previous", "sequential"],
  "sf.fsm-toggle": ["toggle", "alterna", "estado", "xor", "ou exclusivo", "hold", "segura", "retenção", "retencao", "register", "registrador", "reg", "clock", "clk", "relógio", "relogio", "edge", "borda", "state", "loop"],
  "sf.full-add": ["soma", "vai-um", "cin", "maioria", "xor", "ou exclusivo", "sum", "cout", "carry", "vai um", "majority", "half", "two", "dois", "duas", "and", "ambas", "ambos"],
  "sf.gray2": ["gray", "grey", "cinza", "one", "uma", "bit", "change", "async", "assíncron", "assincron", "xor", "ou exclusivo"],
  "sf.half-add": ["soma", "vai-um", "xor", "and", "ou exclusivo", "ambas", "ambos", "carry", "vai um", "sum"],
  "sf.handshake": ["ready", "pronto", "valid", "válido", "valido", "transfer", "transferência", "transferencia", "and", "ambas", "ambos", "backpressure", "contra-pressão", "contrapressao", "stall", "parada", "bolha", "consumer", "consumidor", "producer", "produtor", "fire", "both", "unsafe"],
  "sf.jk-ff": ["hold", "segura", "retenção", "retencao", "set", "liga", "seta", "reset", "zera", "reseta", "toggle", "alterna", "xor", "ou exclusivo", "fsm"],
  "sf.kmap2": ["k-map", "kmap", "mapa-k", "mapa k", "group", "grupo", "agrupa", "adjacent", "adjacente", "minterm", "mintermo", "a+b", "simplify", "simplifica", "sop", "soma de produtos", "cover"],
  "sf.mem-bit": ["mux", "seleciona", "escolhe", "hold", "segura", "retenção", "retencao", "din", "write", "escrita", "escreve", "register", "registrador", "reg", "edge", "borda", "memory", "memória", "memoria", "we"],
  "sf.meta-sync": ["metastab", "metaestabilidade", "setup", "estabelecimento", "hold", "segura", "retenção", "retencao", "async", "assíncron", "assincron", "synchron", "sincron", "two", "dois", "duas", "flop", "flip-flop", "resol", "mtbf", "domain"],
  "sf.mutex-light": ["one", "uma", "hot", "quente", "one-hot", "one hot", "mutex", "exclusão", "exclusao", "and", "ambas", "ambos", "xor", "ou exclusivo", "exactly", "exatamente", "multi", "múltipl", "multipl", "off", "safe"],
  "sf.mux21": ["seleciona", "mux", "escolhe", "and", "ambas", "ambos", "not", "não", "nao", "inverte", "inversor", "select", "float", "cpu", "alu", "pc"],
  "sf.or-static": ["qualquer", "uma", "both zero", "both", "zero", "ambos zero", "os dois zero", "both are 0", "are", "only when both", "only", "when", "de morgan", "morgan", "demorgan", "not and", "not", "não", "nao", "inverte", "inversor", "and", "ambas", "ambos", "nand of nots", "nand", "¬(¬a ∧ ¬b)", "~(~a & ~b)"],
  "sf.path-synth": ["mux", "seleciona", "escolhe", "select", "setup", "estabelecimento", "clk-q", "period", "período", "periodo", "hazard", "risco", "load", "carga", "leitura", "forward", "adiantamento", "encaminha", "stall", "parada", "bolha", "bubble"],
  "sf.pipe-hazard": ["load", "carga", "leitura", "use", "uso", "stall", "parada", "bolha", "bubble", "forward", "adiantamento", "encaminha", "hazard", "risco", "mem", "memória", "memoria", "branch", "desvio", "control", "controle", "data", "bypass"],
  "sf.pla-sop": ["majority", "maioria", "sop", "soma de produtos", "pla", "product", "produto", "term", "termo", "and", "ambas", "ambos"],
  "sf.pri-enc": ["priority", "prioridade", "valid", "válido", "valido", "request", "pedido", "requisição", "requisicao", "encode", "higher"],
  "sf.reg-hold": ["hold", "segura", "we", "enable", "retenção", "retencao", "sample", "amostra", "edge", "borda", "clock", "clk", "relógio", "relogio", "stable", "estável", "estavel", "pipeline", "rising", "ignore"],
  "sf.reg-w4": ["sel", "seleção", "selecao", "clock", "clk", "relógio", "relogio", "slot", "posição", "posicao", "read", "leitura", "write", "escrita", "escreve", "decode", "decodifica", "decod", "one", "uma", "hot", "quente", "one-hot", "one hot", "we"],
  "sf.regfile2": ["sel", "seleção", "selecao", "two", "dois", "duas", "slot", "posição", "posicao", "write", "escrita", "escreve", "read", "leitura", "register", "registrador", "reg", "decode", "decodifica", "decod", "clock", "clk", "relógio", "relogio", "we"],
  "sf.ring3": ["one", "uma", "hot", "quente", "one-hot", "one hot", "ring", "anel", "rotate", "rotaciona", "gira", "seed", "semente", "illegal", "ilegal", "multi", "múltipl", "multipl", "shift", "desloca", "deslocamento", "reset", "zera", "reseta"],
  "sf.rom-lut": ["rom", "lut", "address", "endereço", "endereco", "xor", "ou exclusivo", "row", "fpga", "truth", "verdade", "table", "tabela"],
  "sf.rv-explain": ["imem", "memória de instrução", "memoria de instrucao", "instruction", "instrução", "instrucao", "regfile", "banco", "registradores", "alu", "dmem", "memória de dados", "memoria de dados", "writeback", "escrita", "scaffold", "not", "não", "nao", "inverte", "inversor", "gate", "pc", "rd"],
  "sf.rv32i-build": ["imem", "memória de instrução", "memoria de instrucao", "alu", "dmem", "memória de dados", "memoria de dados", "write", "escrita", "escreve", "stage", "sum", "soma", "pc"],
  "sf.rv32i-sum": ["soma", "registrador", "add", "sum", "loop", "register", "reg", "write", "escrita", "escreve", "count", "six", "pc"],
  "sf.seq-10": ["mealy", "moore", "prev", "anterior", "pattern", "padrão", "padrao", "state", "estado", "input", "entrada", "edge", "borda", "detect"],
  "sf.setup-hold": ["period", "período", "periodo", "380", "420", "setup", "estabelecimento", "hold", "segura", "retenção", "retencao", "before", "antes", "stable", "estável", "estavel", "yes", "sim", "safe", "contamination", "300"],
  "sf.setup-live": ["setup", "estabelecimento", "hold", "segura", "retenção", "retencao", "edge", "borda", "stable", "estável", "estavel", "clock", "clk", "relógio", "relogio", "capture", "captura", "corrupt", "window"],
  "sf.shift-reg": ["shift", "desloca", "registrador", "deslocamento", "register", "reg", "series", "clock", "clk", "relógio", "relogio", "edge", "borda", "pipeline", "bit", "two", "dois", "duas"],
  "sf.shift2": ["shift", "desloca", "deslocamento", "mux", "seleciona", "escolhe", "left", "esquerda", "zero", "alu", "fill"],
  "sf.sr-nor": ["set", "liga", "seta", "reset", "zera", "reseta", "forbidden", "proibido", "inválido", "invalido", "invalid", "cross", "cruzado", "cruz", "nor", "hold", "segura", "retenção", "retencao", "memory", "memória", "memoria"],
  "sf.timing-delay": ["atraso", "delay", "contaminação", "contaminacao", "prop", "old", "new", "race", "contamination", "hold", "segura", "retenção", "retencao", "timing", "not", "não", "nao", "inverte", "inversor", "instant"],
  "sf.traffic": ["state", "estado", "decode", "decodifica", "decod", "one", "uma", "hot", "quente", "one-hot", "one hot", "green", "verde", "yellow", "amarelo", "red", "vermelho", "phase"],
  "sf.uart-shift": ["shift", "desloca", "deslocamento", "sample", "amostra", "uart", "edge", "borda", "serial", "bit", "si"],
  "sf.voltage": ["alto", "baixo", "limiar", "threshold", "inválido", "invalido", "valid 0", "valid", "válido", "valido", "0.4", "invalid", "2.0", "cannot", "noise margin", "noise", "margin", "vih", "voh", "3.5", "composition"],
  "sf.x86-micro": ["variable", "variável", "variavel", "length", "comprimento", "prefix", "prefixo", "micro", "µop", "uop", "micro-op", "decode", "decodifica", "decod", "complex", "complexo", "stall", "parada", "bolha", "buffer", "tampão", "tampao", "cis"],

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
    locale === "pt-BR" ? /Dispositivo Vivo/i.test(`${prompt} ${hint}`) : /Living Device/i.test(`${prompt} ${hint}`);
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
  return { prompt, hint: hint || undefined };
}

export function blueprintCopy(
  id: string | null | undefined,
  locale: LocaleId,
  base?: { prompt?: string; hint?: string } | null,
): BlueprintCopy {
  const b: BlueprintCopy = { prompt: base?.prompt ?? "", hint: base?.hint };
  if (!id) return withBlueprintLiving(b, locale);
  if (locale === "pt-BR" && PT[id]) {
    const o = PT[id]!;
    return withBlueprintLiving({ prompt: o.prompt || b.prompt, hint: o.hint || b.hint }, locale);
  }
  // EN path: prefer base mission prompt
  if (base?.prompt) return withBlueprintLiving(b, locale);
  if (PT[id]?.prompt) return withBlueprintLiving({ prompt: PT[id]!.prompt, hint: PT[id]!.hint }, locale);
  return withBlueprintLiving(b, locale);
}

export function blueprintCopyCoverageIds(): string[] {
  return Object.keys(PT);
}
