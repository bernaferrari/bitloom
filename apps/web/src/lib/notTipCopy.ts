/** pt-BR overlays for notTip pedagogy cards. EN lives in notTip.ts. */
import type { LocaleId } from "./i18n";
import type { NotTip } from "./notTip";

type TipFields = Pick<NotTip, "title" | "goal" | "place" | "truth" | "blurb">;

const PT: Record<string, TipFields> = {
  "sf.stall-tax": {
    title: "Lâmpada de imposto de stall",
    goal: "EXTRA = LU ∨ BR",
    place: "Coloque C-OR; LU e BR in, EXTRA out · Dispositivo Vivo",
    truth: "Qualquer hazard insere bolha — CPI ≈ 1 + taxa(EXTRA) · Dispositivo Vivo",
    blurb: "Sinta o imposto antes da mesa de CPI no Dispositivo Vivo.",
  },

  "sf.wb-mux": {
    title: "Mux de writeback",
    goal: "WD = MEMTOREG ? MEM : ALU",
    place: "Coloque C-MUX2; dados ALU/MEM, select MEMTOREG, WD out · Dispositivo Vivo",
    truth: "MEMTOREG=1 em loads escolhe MEM; senão resultado da ALU · Dispositivo Vivo",
    blurb: "WB single-cycle é um mux — Dispositivo Vivo antes do mapa de estágios.",
  },

  "sf.or-cover": {
    title: "OR cobre três 1s",
    goal: "Y = A ∨ B",
    place: "Coloque C-OR; A e B in, Y out · Dispositivo Vivo",
    truth: "Y=0 só em AB=00 — três mintermos ON, uma porta · Dispositivo Vivo",
    blurb: "Payoff do K-map: a cobertura simplificada é um OR no Dispositivo Vivo.",
  },

  "sf.two-ff": {
    title: "Sync de dois flops",
    goal: "S1←ASYNC, SYNC←S1 no CLK compartilhado",
    place: "Coloque 2× C-REGISTER em série; CLK compartilhado · Dispositivo Vivo",
    truth: "O primeiro flop pode ficar metaestável; o segundo amostra após resolver · Dispositivo Vivo",
    blurb: "CDC: dois flops reduzem (não eliminam) risco assíncrono — cadeia no Dispositivo Vivo.",
  },

  "sf.tag-hit": {
    title: "Lâmpada de hit de tag",
    goal: "HIT = TAG_EQ ∧ VALID",
    place: "Coloque C-AND; TAG_EQ e VALID in, HIT out · Dispositivo Vivo",
    truth: "HIT=1 só quando a tag casa e a linha é válida · Dispositivo Vivo",
    blurb: "Hit de cache é match E presente — a lâmpada do Dispositivo Vivo é o bit de hit.",
  },

  "sf.ready-valid": {
    title: "Fogo ready/valid",
    goal: "FIRE = VALID ∧ READY",
    place: "Coloque C-AND; VALID e READY in, FIRE out · Dispositivo Vivo",
    truth: "FIRE=1 só quando VALID e READY são 1 · Dispositivo Vivo",
    blurb: "Transferência handshake é acordo — o Dispositivo Vivo acende só com ambos altos.",
  },

  "sf.load-use-stall": {
    title: "Pause o load-use",
    goal: "BUBBLE = LOAD ∧ USE",
    place: "Coloque C-AND; LOAD e USE in, BUBBLE out · Dispositivo Vivo",
    truth: "BUBBLE=1 só quando LOAD=1 e USE=1 · Dispositivo Vivo",
    blurb: "Forward não resgata dados ainda em MEM — pague uma bolha no Dispositivo Vivo.",
  },

  "sf.forward-mux": {
    title: "Encaminhe o resultado",
    goal: "Y = FWD ? EX : RF",
    place: "Coloque C-MUX2; dados RF/EX, select FWD · Dispositivo Vivo",
    truth: "FWD=0 passa RF · FWD=1 passa EX · Dispositivo Vivo",
    blurb: "Conserto de data-hazard: bypass antes do writeback — o Dispositivo Vivo mostra o caminho fresco.",
  },

  "sf.add-w4": {
    title: "Ripple em largura",
    goal: "Carry caminha do bit0 ao MSB · Dispositivo Vivo",
    place: "Cadeia de full-adders; olhe Cout · Dispositivo Vivo",
    truth: "Atraso cresce com a largura no ripple · Dispositivo Vivo",
    blurb: "Some bits; o carry é o fio da história no Dispositivo Vivo.",
  },
  "sf.add2": {
    title: "Soma 2 bits",
    goal: "Ripple curto com carry · Dispositivo Vivo",
    place: "Meio/completo encadeados · Dispositivo Vivo",
    truth: "Cout do LSB alimenta o MSB · Dispositivo Vivo",
    blurb: "Dois bits já ensinam o caminhar do carry no Dispositivo Vivo.",
  },
  "sf.alu-bit": {
    title: "Bit de ALU",
    goal: "Uma fatia: A, B, OP → Y · Dispositivo Vivo",
    place: "Portas + mux; OP seleciona a função · Dispositivo Vivo",
    truth: "Y depende de OP; A e B são os dados · Dispositivo Vivo",
    blurb: "Domine um bit antes de empilhar largura no Dispositivo Vivo.",
  },
  "sf.alu-or": {
    title: "ALU bit — OR",
    goal: "OP escolhe A∨B vs passa-B · Dispositivo Vivo",
    place: "Mux 2:1 no Y; OP como seletor · Dispositivo Vivo",
    truth: "OP=0 → Y=A∨B; OP=1 → Y=B · Dispositivo Vivo",
    blurb: "Um bit da ALU: o opcode é o seletor, não um fio mágico no Dispositivo Vivo.",
  },
  "sf.alu-w4": {
    title: "ALU 4 bits",
    goal: "Mesmo OP em todas as fatias · Dispositivo Vivo",
    place: "Replique o bit da ALU; amarre OP em paralelo · Dispositivo Vivo",
    truth: "Controle idêntico em cada bit; dados em fatias · Dispositivo Vivo",
    blurb: "Largura é cópia controlada — não quatro labirintos diferentes no Dispositivo Vivo.",
  },
  "sf.alu-w8": {
    title: "Largura da ALU",
    goal: "OP seleciona a faixa em todo o barramento · Dispositivo Vivo",
    place: "Fatia o bit, depois empilha largura · Dispositivo Vivo",
    truth: "Mesmo OP em todas as fatias · Dispositivo Vivo",
    blurb: "8 bits é disciplina de controle, não 8 labirintos no Dispositivo Vivo.",
  },
  "sf.and": {
    title: "AND",
    goal: "Y sobe só com A e B altos · Dispositivo Vivo",
    place: "Coloque duas entradas e uma saída · Dispositivo Vivo",
    truth: "Y=1 sse A=1 e B=1 · Dispositivo Vivo",
    blurb: "Primeira porta com memória de 'ambos' no Dispositivo Vivo.",
  },
  "sf.blink": {
    title: "Primeira luz",
    goal: "NOT inverte A em Y · Dispositivo Vivo",
    place: "Coloque INPUT → NOT → OUTPUT · Dispositivo Vivo",
    truth: "Y = ¬A",
    blurb: "Ligue, inverta, veja a luz — contrato mínimo do estúdio no Dispositivo Vivo.",
  },
  "sf.branch-pc": {
    title: "NEXT é um mux",
    goal: "Escolha PC+4 ou alvo do desvio · Dispositivo Vivo",
    place: "TAKEN ? TGT : PC+4 · Dispositivo Vivo",
    truth: "Controle desvia o fetch; dados não 'sabem' do branch · Dispositivo Vivo",
    blurb: "Branch é só um seletor no próximo PC — desenhe o mux no Dispositivo Vivo.",
  },
  "sf.cache-hit": {
    title: "Hit ou miss",
    goal: "Índice + compara tag · Dispositivo Vivo",
    place: "Bit válido e tag precisam casar · Dispositivo Vivo",
    truth: "Miss força refill; hit devolve o dado da linha · Dispositivo Vivo",
    blurb: "Cache é endereço partido em política, não mágica no Dispositivo Vivo.",
  },
  "sf.cla-idea": {
    title: "Ideia de CLA",
    goal: "Generate/propagate em paralelo · Dispositivo Vivo",
    place: "G=A∧B, P=A⊕B · Dispositivo Vivo",
    truth: "Carry pode ser previsto, não só rippled · Dispositivo Vivo",
    blurb: "CLA troca fios por paralelismo no Dispositivo Vivo.",
  },
  "sf.cmos-inv": {
    title: "Inversor CMOS",
    goal: "Pull-up / pull-down complementares · Dispositivo Vivo",
    place: "P em cima, N embaixo — Vin comanda ambos · Dispositivo Vivo",
    truth: "Nunca os dois fortes no mesmo nó em regime estático · Dispositivo Vivo",
    blurb: "Duplo clique no NOT: veja a física por trás do símbolo no Dispositivo Vivo.",
  },
  "sf.cmos-nand": {
    title: "NAND CMOS",
    goal: "N em série, P em paralelo · Dispositivo Vivo",
    place: "Ambas entradas altas puxam Y para baixo · Dispositivo Vivo",
    truth: "Y=0 só se A=B=1 · Dispositivo Vivo",
    blurb: "Complementar: quem puxa para cima e para baixo muda com a função no Dispositivo Vivo.",
  },
  "sf.cmp-eq": {
    title: "Igualdade",
    goal: "EQ = ¬(A⊕B) no bit",
    place: "XNOR ou NOR de diferenças · Dispositivo Vivo",
    truth: "Todos os bits iguais → EQ · Dispositivo Vivo",
    blurb: "Igualdade é ausência de diferença no Dispositivo Vivo.",
  },
  "sf.cmp-gt": {
    title: "Maior-que",
    goal: "GT = A ∧ ¬B no bit",
    place: "Comparar é detectar diferença dirigida · Dispositivo Vivo",
    truth: "A>B no bit 1 quando A=1 e B=0 · Dispositivo Vivo",
    blurb: "Magnitude começa no bit — depois empilha no Dispositivo Vivo.",
  },
  "sf.code-and": {
    title: "Portas seguem a definição",
    goal: "Assinatura do código casa com o circuito · Dispositivo Vivo",
    place: "C-CODE / estrutura — a assinatura é o contrato · Dispositivo Vivo",
    truth: "Y deve obedecer a def, não o desenho bonito · Dispositivo Vivo",
    blurb: "HDL e canvas contam a mesma mentira ou a mesma verdade no Dispositivo Vivo.",
  },
  "sf.counter2": {
    title: "Contar é tempo modular",
    goal: "Q ← (Q+1) mod 2ⁿ na posborda · Dispositivo Vivo",
    place: "Cadeia +1 com CLK compartilhado · Dispositivo Vivo",
    truth: "Overflow é módulo, não erro · Dispositivo Vivo",
    blurb: "Contador é relógio discreto — prove o wrap no Dispositivo Vivo.",
  },
  "sf.counter4": {
    title: "Contador 4 bits",
    goal: "Q incrementa em cada borda de clock · Dispositivo Vivo",
    place: "4×REGISTRADOR + cadeia +1 no CLK compartilhado · Dispositivo Vivo",
    truth: "Mesmo CLK em todos os bits; carry ripple no +1 · Dispositivo Vivo",
    blurb: "Largura sem timing compartilhado é só quatro contadores soltos no Dispositivo Vivo.",
  },
  "sf.cpi-reflect": {
    title: "CPI após bolhas",
    goal: "CPI = 1 + pausas/insts",
    place: "Conte bolhas de load-use / erro de predição · Dispositivo Vivo",
    truth: "Ideal 1 some com pausas · Dispositivo Vivo",
    blurb: "Desempenho é aritmética de espera, não de GHz no Dispositivo Vivo.",
  },
  "sf.datapath1": {
    title: "Mapa de ciclo único",
    goal: "Cinco empregos, um clock · Dispositivo Vivo",
    place: "PC · IMEM · RF · ALU · DMEM · NPC · Dispositivo Vivo",
    truth: "Tudo fecha num ciclo — caminho crítico manda · Dispositivo Vivo",
    blurb: "Desenhe o emprego de cada bloco antes de ligar fios no Dispositivo Vivo.",
  },
  "sf.dec24": {
    title: "Codificar / decodificar",
    goal: "2→4 one-hot limpo · Dispositivo Vivo",
    place: "Só uma saída alta por código · Dispositivo Vivo",
    truth: "Decodificador expande; encoder comprime · Dispositivo Vivo",
    blurb: "One-hot é legível para o resto do FSM no Dispositivo Vivo.",
  },
  "sf.edge-rise": {
    title: "Pulso só em 0→1",
    goal: "Detectar borda de subida · Dispositivo Vivo",
    place: "Y = A ∧ ¬Q (Q amostra A) · Dispositivo Vivo",
    truth: "Y pulsa uma vez quando A sobe e Q ainda é 0 · Dispositivo Vivo",
    blurb: "Borda é memória de um ciclo — não um fio mágico de 'edge' no Dispositivo Vivo.",
  },
  "sf.first-light": {
    title: "Primeira luz",
    goal: "Y = NOT A",
    place: "Coloque C-NOT entre a entrada A e a saída Y · Dispositivo Vivo",
    truth: "A=0 -> Y=1 · A=1 -> Y=0 · Dispositivo Vivo",
    blurb: "Um fio entra, sai invertido — sinta o botão virar a lâmpada no Dispositivo Vivo.",
  },
  "sf.fp-order": {
    title: "Ordem FP",
    goal: "Compare com respeito a NaN/+0/-0 · Dispositivo Vivo",
    place: "Sinais de ordem e casos especiais · Dispositivo Vivo",
    truth: "IEEE não é ordem total ingênua · Dispositivo Vivo",
    blurb: "Float compara com regras — teste os cantos no Dispositivo Vivo.",
  },
  "sf.fsm-door": {
    title: "FSM da porta",
    goal: "Estados aberta/fechada com eventos · Dispositivo Vivo",
    place: "Transições nomeadas no diagrama · Dispositivo Vivo",
    truth: "Evento ilegal não corrompe se a FSM for total · Dispositivo Vivo",
    blurb: "Porta é o FSM mais gentil — depois endureça no Dispositivo Vivo.",
  },
  "sf.fsm-toggle": {
    title: "FSM toggle",
    goal: "Estado alterna sob evento · Dispositivo Vivo",
    place: "FF + lógica de próximo estado · Dispositivo Vivo",
    truth: "Saída pode ser estado ou Mealy · Dispositivo Vivo",
    blurb: "FSM = memória + regra de transição no Dispositivo Vivo.",
  },
  "sf.full-add": {
    title: "Full adder",
    goal: "Soma + carry-in → sum e cout · Dispositivo Vivo",
    place: "Dois meio-somadores + OR no carry · Dispositivo Vivo",
    truth: "Cin muda a tabela de verdade · Dispositivo Vivo",
    blurb: "Completo é meio-somador empilhado com Cin no Dispositivo Vivo.",
  },
  "sf.nand": {
    title: "NAND",
    goal: "Y desce só com A e B altos · Dispositivo Vivo",
    place: "Porta universal · Dispositivo Vivo",
    truth: "Y=¬(A∧B) · Dispositivo Vivo",
    blurb: "NAND sozinha reconstrói o mundo Booleano no Dispositivo Vivo.",
  },
  "sf.gate1-boss": {
    title: "Chefe do Gate 1",
    goal: "Reconstrua com universalidade NAND · Dispositivo Vivo",
    place: "De Morgan — bolha-push; OR de NOTs · Dispositivo Vivo",
    truth: "NAND sozinha implementa qualquer Booleano · Dispositivo Vivo",
    blurb: "Chefe: prove que você não depende da porta 'certa' no menu no Dispositivo Vivo.",
  },
  "sf.gray2": {
    title: "Gray 2 bits",
    goal: "Só um bit muda por passo · Dispositivo Vivo",
    place: "Contador Gray ou encoder · Dispositivo Vivo",
    truth: "Adjacência Hamming-1 · Dispositivo Vivo",
    blurb: "Gray evita glitches em interfaces assíncronas no Dispositivo Vivo.",
  },
  "sf.half-add": {
    title: "Meio-somador",
    goal: "Soma de 2 bits sem Cin · Dispositivo Vivo",
    place: "XOR na soma, AND no carry/vai-um · Dispositivo Vivo",
    truth: "Soma = A⊕B; Carry/vai-um = A∧B · Dispositivo Vivo",
    blurb: "Primeiro tijolo da aritmética no Dispositivo Vivo.",
  },
  "sf.handshake": {
    title: "Handshake",
    goal: "Req/ack sem perder dados · Dispositivo Vivo",
    place: "Quatro fases ou ready/valid · Dispositivo Vivo",
    truth: "Ambos lados precisam ver a borda do protocolo · Dispositivo Vivo",
    blurb: "Sincronizar intenções, não só fios no Dispositivo Vivo.",
  },
  "sf.inverter": {
    title: "Primeira luz",
    goal: "Y = NOT A",
    place: "Coloque C-NOT entre a entrada A e a saída Y · Dispositivo Vivo",
    truth: "A=0 -> Y=1 · A=1 -> Y=0 · Dispositivo Vivo",
    blurb: "Um fio entra, sai invertido — sinta o botão virar a lâmpada no Dispositivo Vivo.",
  },
  "sf.jk-ff": {
    title: "Latch / JK",
    goal: "Nunca force SR=11 no SR NOR · Dispositivo Vivo",
    place: "JK: J=K=1 alterna na borda · Dispositivo Vivo",
    truth: "Toggle é J=K=1 com clock · Dispositivo Vivo",
    blurb: "JK é SR educado para a borda no Dispositivo Vivo.",
  },
  "sf.kmap2": {
    title: "K-map",
    goal: "Agrupe 1s para cobrir com menos produtos · Dispositivo Vivo",
    place: "Mapa 2 variáveis → SOP · Dispositivo Vivo",
    truth: "Adjacência Gray permite fundir termos · Dispositivo Vivo",
    blurb: "Simplificar é geometria na tabela no Dispositivo Vivo.",
  },
  "sf.mem-bit": {
    title: "WE escolhe carregar ou manter",
    goal: "Bit de memória com escrita seletiva · Dispositivo Vivo",
    place: "D = (WE ∧ Din) ∨ (¬WE ∧ Q) · Dispositivo Vivo",
    truth: "Sem WE o valor persiste · Dispositivo Vivo",
    blurb: "Memória é hold com endereço — comece no bit no Dispositivo Vivo.",
  },
  "sf.meta-sync": {
    title: "Sync de dois flops",
    goal: "Dois flops compram tempo de resolução · Dispositivo Vivo",
    place: "Async em FF1; FF2 amostra FF1 · Dispositivo Vivo",
    truth: "Metastabilidade não some — só fica rara · Dispositivo Vivo",
    blurb: "Domínio cruzado: nunca confie num único flop no Dispositivo Vivo.",
  },
  "sf.mutex-light": {
    title: "Segurança one-hot",
    goal: "SAFE sse exatamente uma lâmpada · Dispositivo Vivo",
    place: "Cheque mutex em G/Y/R · Dispositivo Vivo",
    truth: "Dois '1' quebram o mutex · Dispositivo Vivo",
    blurb: "Mutex é propriedade, não botão no Dispositivo Vivo.",
  },
  "sf.mux21": {
    title: "Mux 2:1",
    goal: "S escolhe A ou B · Dispositivo Vivo",
    place: "Y = S?B:A (ou o inverso documentado) · Dispositivo Vivo",
    truth: "Seletor é o único controle · Dispositivo Vivo",
    blurb: "Quase tudo no caminho de dados é mux disfarçado no Dispositivo Vivo.",
  },
  "sf.not": {
    title: "Primeira luz",
    goal: "Y = NOT A",
    place: "Coloque C-NOT entre a entrada A e a saída Y · Dispositivo Vivo",
    truth: "A=0 -> Y=1 · A=1 -> Y=0 · Dispositivo Vivo",
    blurb: "Um fio entra, sai invertido — sinta o botão virar a lâmpada no Dispositivo Vivo.",
  },
  "sf.or-static": {
    title: "Qualquer caminho pode afirmar Y",
    goal: "OR (ou duas rotas paralelas) · Dispositivo Vivo",
    place: "Duas entradas independentes em Y · Dispositivo Vivo",
    truth: "Y sobe se A ou B (ou ambos) sobem · Dispositivo Vivo",
    blurb: "Esqueleto estático: diga a regra, não monte o chip ainda no Dispositivo Vivo.",
  },
  "sf.path-synth": {
    title: "Síntese de caminho",
    goal: "Ligue ALU · timing · risco · Dispositivo Vivo",
    place: "Perguntas orais com respostas-modelo · Dispositivo Vivo",
    truth: "Explique o caminho crítico e a pausa · Dispositivo Vivo",
    blurb: "Oral MIT: conecte as peças numa história só no Dispositivo Vivo.",
  },
  "sf.pipe-hazard": {
    title: "Risco de pipeline",
    goal: "Detecte dependência e pausa/encaminhamento · Dispositivo Vivo",
    place: "Load-use e caminhos de bypass · Dispositivo Vivo",
    truth: "Risco é estrutura, não azar · Dispositivo Vivo",
    blurb: "Pipeline sem lógica de risco é ficção no Dispositivo Vivo.",
  },
  "sf.pla-sop": {
    title: "PLA / maioria",
    goal: "AND na faixa, depois OR na faixa · Dispositivo Vivo",
    place: "Produtos AB+AC+BC para maioria · Dispositivo Vivo",
    truth: "SOP é cobertura de minterms · Dispositivo Vivo",
    blurb: "PLA: fabrique produtos, some coberturas no Dispositivo Vivo.",
  },
  "sf.pri-enc": {
    title: "Codificar / decodificar",
    goal: "Prioridade: A vence B · Dispositivo Vivo",
    place: "Decodificador é one-hot na saída; encoder colapsa · Dispositivo Vivo",
    truth: "Prioridade resolve empates · Dispositivo Vivo",
    blurb: "Encoder sem prioridade mente quando dois pedidos sobem no Dispositivo Vivo.",
  },
  "sf.reg-hold": {
    title: "WE escolhe carregar ou manter",
    goal: "Habilita escrita sem apagar Q · Dispositivo Vivo",
    place: "D = (WE ∧ Din) ∨ (¬WE ∧ Q) · Dispositivo Vivo",
    truth: "Com WE=0, Din é ignorado na próxima borda · Dispositivo Vivo",
    blurb: "Registrador sem hold vira fio com clock — prove o mute no Dispositivo Vivo.",
  },
  "sf.reg-w4": {
    title: "Registrador largo",
    goal: "N bits compartilham clock e WE · Dispositivo Vivo",
    place: "Empilhe bits habilitados; SEL não é obrigatório aqui · Dispositivo Vivo",
    truth: "Mesmo CLK/WE em todas as fatias · Dispositivo Vivo",
    blurb: "Largura é cópia controlada do bit — não quatro histórias diferentes no Dispositivo Vivo.",
  },
  "sf.regfile2": {
    title: "Array + WE + mux de leitura",
    goal: "SEL escolhe slot para Q e para writes · Dispositivo Vivo",
    place: "Banco com escrita habilitada · Dispositivo Vivo",
    truth: "Leitura e escrita compartilham endereço com regras · Dispositivo Vivo",
    blurb: "RF é memória endereçada com porta de leitura no Dispositivo Vivo.",
  },
  "sf.ring3": {
    title: "Token em anel",
    goal: "Mantenha one-hot sob rotação · Dispositivo Vivo",
    place: "Semente 100 e ande na posborda · Dispositivo Vivo",
    truth: "Exatamente um '1' vivo · Dispositivo Vivo",
    blurb: "Anel é permutação one-hot — não um contador binário disfarçado no Dispositivo Vivo.",
  },
  "sf.rom-lut": {
    title: "ROM / LUT",
    goal: "Endereço seleciona uma linha da verdade · Dispositivo Vivo",
    place: "LUT 2→1 — alterne células ou Load XOR · Dispositivo Vivo",
    truth: "Tabela é a função · Dispositivo Vivo",
    blurb: "Se cabe na tabela, a tabela é o circuito no Dispositivo Vivo.",
  },
  "sf.rv-decode": {
    title: "Faixas de opcode RV",
    goal: "Controle escolhe qual função da ALU vence · Dispositivo Vivo",
    place: "S seleciona XOR vs OR (ou faixa mais larga) · Dispositivo Vivo",
    truth: "Decode é mapa opcode→sinais, não 'inteligência' · Dispositivo Vivo",
    blurb: "Leia o campo, acenda o caminho certo no Dispositivo Vivo.",
  },
  "sf.rv-explain": {
    title: "Explique o eixo RV",
    goal: "Narração oral do caminho que você montou · Dispositivo Vivo",
    place: "Fetch · decode · RF · ALU · writeback · Dispositivo Vivo",
    truth: "EXPLICAR exige causalidade, não só blocos no lugar · Dispositivo Vivo",
    blurb: "Se não consegue contar o fluxo, ainda não é seu processador no Dispositivo Vivo.",
  },
  "sf.rv32i-build": {
    title: "Caminho do núcleo RV",
    goal: "Ligue o eixo e prove no Lab central · Dispositivo Vivo",
    place: "Fetch · decode · RF · ALU · writeback · Dispositivo Vivo",
    truth: "Trilha RODAR exige um programa que passa — não um esquema bonito · Dispositivo Vivo",
    blurb: "Montar é MONTAR; somar é RODAR — explicar é a certificação oral no Dispositivo Vivo.",
  },

  "sf.rv32i-sum": {
    title: "Caminho do núcleo RV",
    goal: "Ligue o eixo e prove no Lab central · Dispositivo Vivo",
    place: "Fetch · decode · RF · ALU · writeback · Dispositivo Vivo",
    truth: "Trilha RODAR exige um programa que passa — não um esquema bonito · Dispositivo Vivo",
    blurb: "Montar é MONTAR; somar é RODAR — explicar é a certificação oral no Dispositivo Vivo.",
  },

  "sf.seq-10": {
    title: "Detector de sequência",
    goal: "Lembre quanto de '10' você já viu · Dispositivo Vivo",
    place: "Estados FSM para prefixos do padrão · Dispositivo Vivo",
    truth: "Estado = progresso no padrão · Dispositivo Vivo",
    blurb: "Sequência é memória de prefixo, não um AND mágico no Dispositivo Vivo.",
  },
  "sf.setup-hold": {
    title: "Setup e hold",
    goal: "Contrato na vizinhança da borda · Dispositivo Vivo",
    place: "t_su antes da subida · t_h depois · Dispositivo Vivo",
    truth: "Dados estáveis no setup; hold protege o valor amostrado · Dispositivo Vivo",
    blurb: "O clock não perdoa: chegue cedo e permaneça um pouco após a borda no Dispositivo Vivo.",
  },
  "sf.setup-live": {
    title: "Setup/hold ao vivo",
    goal: "Viole de propósito e depois conserte · Dispositivo Vivo",
    place: "Falha de hold ou setup aparece no caminho · Dispositivo Vivo",
    truth: "Caminho rápido demais fere hold; lento demais fere setup · Dispositivo Vivo",
    blurb: "Quebre o contrato, leia o sintoma, restaure a margem no Dispositivo Vivo.",
  },
  "sf.shift-reg": {
    title: "Registrador de deslocamento",
    goal: "Cada borda anda um passo nos bits · Dispositivo Vivo",
    place: "SI entra em Q0; bits antigos aprofundam · Dispositivo Vivo",
    truth: "Mesmo CLK; série vira paralelo com o tempo · Dispositivo Vivo",
    blurb: "Shift é tempo virando posição no Dispositivo Vivo.",
  },
  "sf.shift2": {
    title: "Shift 2",
    goal: "Desloque com preenchimento definido · Dispositivo Vivo",
    place: "Muxes por bit ou wiring · Dispositivo Vivo",
    truth: "LSB/MSB recebem 0 (ou sign) conforme modo · Dispositivo Vivo",
    blurb: "Shift é roteamento, não '<< mágico' no Dispositivo Vivo.",
  },
  "sf.sr-nor": {
    title: "Latch / JK",
    goal: "Nunca force SR=11 no SR NOR · Dispositivo Vivo",
    place: "JK: J=K=1 alterna na borda · Dispositivo Vivo",
    truth: "SR=11 é proibido; JK legaliza o toggle · Dispositivo Vivo",
    blurb: "Memória tem estados ilegais — conheça o mapa no Dispositivo Vivo.",
  },
  "sf.timing-delay": {
    title: "Nem tão instantâneo",
    goal: "Portas levam tempo · Dispositivo Vivo",
    place: "Observe tcd e depois tpd quando A muda · Dispositivo Vivo",
    truth: "Contamination vs propagation são bordas do atraso · Dispositivo Vivo",
    blurb: "O fio 'já mudou' mente — meça a janela no Dispositivo Vivo.",
  },
  "sf.traffic": {
    title: "Segurança one-hot",
    goal: "SAFE sse exatamente uma lâmpada · Dispositivo Vivo",
    place: "Cheque mutex em G/Y/R · Dispositivo Vivo",
    truth: "Duas verdes = falha de segurança · Dispositivo Vivo",
    blurb: "Semáforo é FSM com invariante one-hot no Dispositivo Vivo.",
  },
  "sf.uart-shift": {
    title: "Deslocamento serial",
    goal: "Cada borda anda um passo nos bits · Dispositivo Vivo",
    place: "SI entra em Q0; bits antigos aprofundam · Dispositivo Vivo",
    truth: "Fila de bits sob clock compartilhado · Dispositivo Vivo",
    blurb: "UART sample é shift disciplinado — conte as bordas no Dispositivo Vivo.",
  },
  "sf.voltage": {
    title: "Níveis válidos",
    goal: "Níveis são um contrato · Dispositivo Vivo",
    place: "Classifique Vin vs VIL/VIH da família · Dispositivo Vivo",
    truth: "Entre limiares mora o X perigoso · Dispositivo Vivo",
    blurb: "Digital é analógico com regras — respeite a zona proibida no Dispositivo Vivo.",
  },
  "sf.x86-micro": {
    title: "Superfície ≠ executa",
    goal: "ISA exposta não é o motor interno · Dispositivo Vivo",
    place: "x86 pode explodir em vários µops · Dispositivo Vivo",
    truth: "Micro-ops são a verdade do pipeline · Dispositivo Vivo",
    blurb: "O que você decodifica ≠ o que a máquina reordena no Dispositivo Vivo.",
  },
  "sf.tri-state": {
    title: "Tri-state / barramento",
    goal: "EN dirige 0/1; desligado flutua Z — dois drivers brigam em X",
    place: "Driver com enable no barramento compartilhado · Dispositivo Vivo",
    truth: "Z = silêncio; X = contenção · Dispositivo Vivo",
    blurb: "Lei: tri-state e enable são contratos de composição no Dispositivo Vivo.",
  },
  "sf.open-drain": {
    title: "Open-drain / wired-AND",
    goal: "Open-drain afunda 0; idle precisa de pull-up em 1 — wired-AND",
    place: "Linha compartilhada + pull-up · Dispositivo Vivo",
    truth: "Idle = pull-up 1; qualquer sink força 0 · Dispositivo Vivo",
    blurb: "Lei: open-drain + pull-up é honestidade de linha compartilhada no Dispositivo Vivo.",
  },
  "sf.static-hazard": {
    title: "Glitch static-1",
    goal: "0 momentâneo enquanto F deveria ficar 1 — adicione cover de consenso",
    place: "Covers SOP + termo de consenso · Dispositivo Vivo",
    truth: "1 estável ainda pode glitchar sem overlap · Dispositivo Vivo",
    blurb: "Lei: hazard static-1 é real mesmo com tabela-verdade certa no Dispositivo Vivo.",
  },
  "sf.static-0-hazard": {
    title: "Glitch static-0",
    goal: "1 momentâneo enquanto F deveria ficar 0 — dual do static-1",
    place: "Covers POS + consenso dual · Dispositivo Vivo",
    truth: "0 estável ainda pode glitchar alto · Dispositivo Vivo",
    blurb: "Lei: hazard static-0 é o problema dual de cobertura no Dispositivo Vivo.",
  },
  "sf.dynamic-hazard": {
    title: "Hazard dinâmico",
    goal: "Pulso oposto momentâneo enquanto F deveria ficar estável",
    place: "Timing multi-caminho SOP/POS · Dispositivo Vivo",
    truth: "F estável ainda pode blipar por corrida de caminhos · Dispositivo Vivo",
    blurb: "Lei: hazards dinâmicos vêm de corridas multi-caminho no Dispositivo Vivo.",
  },
  "sf.mealy-moore": {
    title: "Mealy vs Moore",
    goal: "Mealy Y=f(estado,entrada); Moore Y=f(estado)",
    place: "Equação de saída da FSM · Dispositivo Vivo",
    truth: "Mealy pode mudar no mesmo ciclo da entrada · Dispositivo Vivo",
    blurb: "Lei: Mealy vs Moore é contrato de timing de saída no Dispositivo Vivo.",
  },
  "sf.priority-encoder": {
    title: "Priority encoder",
    goal: "Pedido ativo de maior prioridade vence; valid=0 se nenhum",
    place: "Vetor de requests → índice + valid · Dispositivo Vivo",
    truth: "Priority é arbitragem, não encoder binário simples · Dispositivo Vivo",
    blurb: "Lei: priority encoder reporta o input ativo de maior índice; valid rastreia qualquer pedido no Dispositivo Vivo.",
  },
  "sf.mag-compare": {
    title: "Comparador de magnitude",
    goal: "Cascata MSB-first para GT/EQ/LT",
    place: "Equals por bit + primeira diferença · Dispositivo Vivo",
    truth: "Cascata de comparador ≠ flags de subtrator completo · Dispositivo Vivo",
    blurb: "Lei: compare de magnitude congela na primeira diferença de MSB no Dispositivo Vivo.",
  },
  "sf.johnson-ring": {
    title: "Johnson e ring",
    goal: "Ring anda n estados one-hot; Johnson ~2n",
    place: "Shift + taps de feedback · Dispositivo Vivo",
    truth: "Códigos ilegais precisam de recovery após power-up · Dispositivo Vivo",
    blurb: "Lei: contadores ring/Johnson ainda devem recovery de estado ilegal no Dispositivo Vivo.",
  },
  "sf.schmitt-pull": {
    title: "Schmitt e pulls",
    goal: "Histerese limpa bordas; pulls definem idle em Z",
    place: "Limiares de pino + resistores · Dispositivo Vivo",
    truth: "Dois limiares vencem inputs lentos/ruídosos · Dispositivo Vivo",
    blurb: "Lei: histerese Schmitt e resistores de pull mantêm pinos legais no Dispositivo Vivo.",
  },
  "sf.async-fifo": {
    title: "Ponteiros async FIFO",
    goal: "Ponteiros Gray + sync antes de full/empty",
    place: "Clocks de escrita/leitura · Dispositivo Vivo",
    truth: "Comparar ponteiro binário cru entre domínios corrompe · Dispositivo Vivo",
    blurb: "Lei: CDC de async FIFO é codificar Gray, sincronizar e então comparar no Dispositivo Vivo.",
  },
  "sf.timing-diagram": {
    title: "Diagrama de timing",
    goal: "Setup antes da borda; hold depois dela",
    place: "Janela data valid vs clock · Dispositivo Vivo",
    truth: "Hold pode falhar mesmo com período ok · Dispositivo Vivo",
    blurb: "Lei: diagramas de timing tornam janelas setup/hold legíveis no Dispositivo Vivo.",
  },
  "sf.endian-align": {
    title: "Endian e align",
    goal: "LE põe LSB no endereço baixo; align trap unaligned",
    place: "Memory map / load-store · Dispositivo Vivo",
    truth: "Endianness é ordem de bytes nos endereços · Dispositivo Vivo",
    blurb: "Lei: endianness e alignment são contratos de memory map no Dispositivo Vivo.",
  },
  "sf.booth-float": {
    title: "Booth e float",
    goal: "Booth recoda multiply; IEEE-754 empacota sign/exp/mant",
    place: "ALU / formatos FP · Dispositivo Vivo",
    truth: "Expoentes com bias; NaN/infinity são payloads · Dispositivo Vivo",
    blurb: "Lei: Booth e IEEE-754 são profundidade de transferência aritmética no Dispositivo Vivo.",
  },
  "sf.debounce-sync": {
    title: "Debounce e sync",
    goal: "Filtre bounce; depois two-flop sync em pinos async",
    place: "Caminho de botão/input async · Dispositivo Vivo",
    truth: "Bounce ≠ metastability · Dispositivo Vivo",
    blurb: "Lei: debounce e sincronizadores corrigem falhas diferentes de pino no Dispositivo Vivo.",
  },
  "sf.uart-pwm": {
    title: "UART e PWM",
    goal: "Framing start/data/stop; duty define potência média",
    place: "Linha serial / energia de LED · Dispositivo Vivo",
    truth: "Baud e duty são contratos temporizados · Dispositivo Vivo",
    blurb: "Lei: UART emoldura bytes; PWM aplica duty de energia no Dispositivo Vivo.",
  },
  "sf.spi-i2c": {
    title: "SPI e I2C",
    goal: "CPOL/CPHA + CS; start e ACK do I2C",
    place: "Barramentos multi-drop da placa · Dispositivo Vivo",
    truth: "SPI é borda+CS; I2C é ACK open-drain · Dispositivo Vivo",
    blurb: "Lei: SPI/I2C são composição multi-drop no Dispositivo Vivo.",
  },
  "sf.lfsr-crc": {
    title: "LFSR e CRC",
    goal: "PRBS com taps; o mesmo núcleo dobra CRC",
    place: "Shift+XOR feedback · Dispositivo Vivo",
    truth: "Lockout all-zero ainda importa · Dispositivo Vivo",
    blurb: "Lei: feedback linear serve PRBS e CRC no Dispositivo Vivo.",
  },
  "sf.onehot-encode": {
    title: "Encoding one-hot",
    goal: "Um flop/estado vs empacote binário log2",
    place: "Registradores de estado da FSM · Dispositivo Vivo",
    truth: "Códigos ilegais precisam de recovery · Dispositivo Vivo",
    blurb: "Lei: encoding troca flops por simplicidade de next-state no Dispositivo Vivo.",
  },
  "sf.barrel-shifter": {
    title: "Barrel shifter",
    goal: "Árvore de mux em profundidade log para shift/rotate",
    place: "Shifter do datapath · Dispositivo Vivo",
    truth: "Rotate reinsere; aritmético mantém sinal · Dispositivo Vivo",
    blurb: "Lei: barrel shifters são profundidade combinacional do datapath no Dispositivo Vivo.",
  },
  "sf.mmio-trap": {
    title: "MMIO e traps",
    goal: "Regs de device no mapa; IVT e syscall trap",
    place: "Borda load/store / privilégio · Dispositivo Vivo",
    truth: "MMIO é só endereços decodificados · Dispositivo Vivo",
    blurb: "Lei: MMIO e traps são a borda de SO do datapath no Dispositivo Vivo.",
  },
  "sf.cache-write-tlb": {
    title: "Write de cache e TLB",
    goal: "Write-through/back; miss de TLB faz walk",
    place: "Hierarquia de memória · Dispositivo Vivo",
    truth: "Dirty bit marca linhas WB · Dispositivo Vivo",
    blurb: "Lei: política de write e tradução dominam custo de memória no Dispositivo Vivo.",
  },
  "sf.microcode-stack": {
    title: "Microcode e stack",
    goal: "Microstore sequencia; ABI dona spill/return",
    place: "Control store / frame de call · Dispositivo Vivo",
    truth: "Caller vs callee save é lei de ABI · Dispositivo Vivo",
    blurb: "Lei: microcode e stack ABI são profundidade do plano de controle no Dispositivo Vivo.",
  },
  "sf.vga-ps2": {
    title: "VGA e PS/2",
    goal: "Porches hsync/vsync; frames de scan PS/2",
    place: "Pinos de display/teclado · Dispositivo Vivo",
    truth: "Host pode inibir clock PS/2 · Dispositivo Vivo",
    blurb: "Lei: frames de I/O temporizado são contratos sequenciais no Dispositivo Vivo.",
  },
  "sf.reset-cdc": {
    title: "Reset e CDC",
    goal: "Assert async, deassert sync; só CDC legal",
    place: "Bring-up / bordas de clock · Dispositivo Vivo",
    truth: "Sem crossing multi-bit cru · Dispositivo Vivo",
    blurb: "Lei: reset e CDC são contratos de confiabilidade no Dispositivo Vivo.",
  },
  "sf.sync-fifo-arb": {
    title: "Sync FIFO e arbiter",
    goal: "Buffer elástico same-clock; um grant",
    place: "Controle de interconnect · Dispositivo Vivo",
    truth: "Full/empty + ready/valid · Dispositivo Vivo",
    blurb: "Lei: buffering e arbitragem são controle de interconnect no Dispositivo Vivo.",
  },
  "sf.ecc-hamming": {
    title: "ECC Hamming",
    goal: "SECDED localiza singles, detecta doubles",
    place: "Confiabilidade de memória · Dispositivo Vivo",
    truth: "Syndrome aponta o bit · Dispositivo Vivo",
    blurb: "Lei: ECC é profundidade de confiabilidade de memória no Dispositivo Vivo.",
  },
  "sf.hazard-forward": {
    title: "Hazard e forward",
    goal: "Detect, forward, stall de load-use",
    place: "Controle de pipeline · Dispositivo Vivo",
    truth: "Forward quando pronto; bubble quando não · Dispositivo Vivo",
    blurb: "Lei: detect + forward + stall mantém pipelines corretos no Dispositivo Vivo.",
  },
  "sf.dma-bus": {
    title: "DMA e bus",
    goal: "Block moves com request/grant de bus",
    place: "Throughput de sistema · Dispositivo Vivo",
    truth: "DMA é master; CPU continua · Dispositivo Vivo",
    blurb: "Lei: DMA é move em bloco com master de bus no Dispositivo Vivo.",
  },
  "sf.pll-adc": {
    title: "PLL e ADC",
    goal: "Trave clocks; quantize samples",
    place: "Borda analógica sob lei digital · Dispositivo Vivo",
    truth: "Lock antes de usar; anti-alias antes de sample · Dispositivo Vivo",
    blurb: "Lei: geração de clock e conversão ficam sob a abstração digital no Dispositivo Vivo.",
  },
  "sf.scoreboard-csr": {
    title: "Scoreboard e CSR",
    goal: "Rastreie ops in-flight; estado privilegiado da máquina",
    place: "Issue / estado de trap · Dispositivo Vivo",
    truth: "Writes de CSR são gated por privilégio · Dispositivo Vivo",
    blurb: "Lei: scoreboards e CSRs são profundidade de estado de controle no Dispositivo Vivo.",
  },
  "sf.jtag-scan": {
    title: "JTAG e scan",
    goal: "Portas TAP + shift de scan para ATPG",
    place: "Acesso de teste da placa · Dispositivo Vivo",
    truth: "Modo teste não pode quebrar lâmpadas da missão · Dispositivo Vivo",
    blurb: "Lei: DFT é profundidade de observabilidade no Dispositivo Vivo.",
  },
  "sf.clock-power-gate": {
    title: "Clock e power gate",
    goal: "Pare toggles vs corte VDD com retention",
    place: "Energia sob lei digital · Dispositivo Vivo",
    truth: "Enables sem glitch ainda são exigidos · Dispositivo Vivo",
    blurb: "Lei: gating é profundidade de energia no Dispositivo Vivo.",
  },
  "sf.atomics-lrsc": {
    title: "Atomics e LR/SC",
    goal: "RMW indivisível; SC pode falhar",
    place: "Corridas de shared-memory · Dispositivo Vivo",
    truth: "Forward progress ainda é exigido · Dispositivo Vivo",
    blurb: "Lei: atomics são correção de memória concorrente no Dispositivo Vivo.",
  },
  "sf.mesi-coherence": {
    title: "Coerência MESI",
    goal: "M/E/S/I com upgrades de bus",
    place: "Verdade multi-cache · Dispositivo Vivo",
    truth: "Sem hits stale silenciosos · Dispositivo Vivo",
    blurb: "Lei: coerência mantém memória multi-cache verdadeira no Dispositivo Vivo.",
  },
  "sf.noc-router": {
    title: "Roteador NoC",
    goal: "Rota, VC, créditos; evite deadlock",
    place: "Rede on-chip · Dispositivo Vivo",
    truth: "Backpressure não pode dropar flits · Dispositivo Vivo",
    blurb: "Lei: NoCs escalam interconnect com flow control no Dispositivo Vivo.",
  },
  "sf.timer-irq": {
    title: "Timer e IRQ",
    goal: "Compare gera IRQ; claim/complete",
    place: "Atenção do sistema · Dispositivo Vivo",
    truth: "Handlers ainda limpam causes · Dispositivo Vivo",
    blurb: "Lei: timers e IRQs são profundidade de atenção no Dispositivo Vivo.",
  },
  "sf.page-table-walk": {
    title: "Walk de page table",
    goal: "Miss de TLB anda níveis; PTE folha faz gate",
    place: "Memória virtual · Dispositivo Vivo",
    truth: "Faults sobem para software · Dispositivo Vivo",
    blurb: "Lei: walks de página são profundidade de memória virtual no Dispositivo Vivo.",
  },
  "sf.muldiv-unit": {
    title: "Unidade mul/div",
    goal: "Mul curto/array; div iterativo busy",
    place: "ALU de longa latência · Dispositivo Vivo",
    truth: "Scoreboard/busy protege ops mais jovens · Dispositivo Vivo",
    blurb: "Lei: unidades mul/div são profundidade de ALU de longa latência no Dispositivo Vivo.",
  },
  "sf.i2s-audio": {
    title: "Áudio I2S",
    goal: "SCK/WS/SD emolduram samples L/R",
    place: "Stream de áudio digital · Dispositivo Vivo",
    truth: "Underrun faz o DAC passar fome · Dispositivo Vivo",
    blurb: "Lei: I2S é áudio serial temporizado no Dispositivo Vivo.",
  },
  "sf.axi-lite": {
    title: "Tecido AXI-lite",
    goal: "AW/W/B e AR/R com VALID/READY",
    place: "Tecido de memory map SoC · Dispositivo Vivo",
    truth: "Deps ilegais READY/VALID dão deadlock · Dispositivo Vivo",
    blurb: "Lei: tecidos de bus são handshakes multi-canal no Dispositivo Vivo.",
  },
  "sf.qspi-flash": {
    title: "Flash QSPI",
    goal: "Fases SPI largas; XIP mapeia flash",
    place: "Interconnect de boot/storage · Dispositivo Vivo",
    truth: "CS disciplina multi-drop · Dispositivo Vivo",
    blurb: "Lei: QSPI é interconnect de storage+boot no Dispositivo Vivo.",
  },
  "sf.can-ctrl": {
    title: "Controlador CAN",
    goal: "Arbitragem de ID dominant/recessive",
    place: "Barramento multi-drop de campo · Dispositivo Vivo",
    truth: "Frames ACK/error protegem integridade · Dispositivo Vivo",
    blurb: "Lei: CAN é interconnect real-time robusto no Dispositivo Vivo.",
  },
  "sf.delay-slot": {
    title: "Branch delay slot",
    goal: "Slot executa; moderno squash+predict",
    place: "Hazard de controle clássico · Dispositivo Vivo",
    truth: "Custo de control-hazard permanece · Dispositivo Vivo",
    blurb: "Lei: delay slots são profundidade histórica de control-hazard no Dispositivo Vivo.",
  },
  "sf.split-cache": {
    title: "Cache I/D split",
    goal: "L1 Harvard paralelo; fence/inval em stores",
    place: "Bandwidth de fetch/load · Dispositivo Vivo",
    truth: "Store-to-I exige dever de coerência · Dispositivo Vivo",
    blurb: "Lei: caches split compram bandwidth com dever de coerência no Dispositivo Vivo.",
  },
  "sf.watchdog-por": {
    title: "Watchdog e POR",
    goal: "Rails depois run; kick ou reset",
    place: "Bring-up / firmware runaway · Dispositivo Vivo",
    truth: "Filtre glitches nos dois · Dispositivo Vivo",
    blurb: "Lei: POR/watchdog são bordas de confiabilidade no Dispositivo Vivo.",
  },
  "sf.mipi-csi": {
    title: "MIPI CSI",
    goal: "Lanes HS/LP; short packets limitam frames",
    place: "Stream de pacotes de câmera · Dispositivo Vivo",
    truth: "Timing de lane alinha pixels · Dispositivo Vivo",
    blurb: "Lei: CSI é interconnect de sensor high-speed no Dispositivo Vivo.",
  },





  "sf.noise-fanout": {
    title: "Margens e fanout",
    goal: "NMH/NML e fanout limitam composição legal de módulos",
    place: "Limiares de tensão + carga · Dispositivo Vivo",
    truth: "NMH=VOH−VIH, NML=VIL−VOL · Dispositivo Vivo",
    blurb: "Lei: margens de ruído e fanout decidem se módulos podem conectar no Dispositivo Vivo.",
  },
  "sf.branch-predict": {
    title: "Preditor de desvio",
    goal: "Preditores cortam CPI de hazard de controle; mispredict ainda custa bolha",
    place: "Steer de Next-PC + tabela preditora · Dispositivo Vivo",
    truth: "Acerto evita bolha; erro faz flush · Dispositivo Vivo",
    blurb: "Lei: predição de desvio é profundidade de hazard de controle no Dispositivo Vivo.",
  },
};

function withNotTipLiving(tip: NotTip, locale: LocaleId): NotTip {
  const closed = /offline|static|Blueprint|esqueleto|sem sim|closed-tool|classifique|paper/i.test(
    `${tip.blurb} ${tip.place} ${tip.truth}`,
  );
  const tag =
    locale === "pt-BR"
      ? closed
        ? "Dispositivo Vivo apagado de propósito"
        : "Dispositivo Vivo"
      : closed
        ? "Living Device dark on purpose"
        : "Living Device";
  const has = locale === "pt-BR" ? /Dispositivo Vivo/i : /Living Device/i;
  const stamp = (s: string) => {
    if (!s || has.test(s)) return s;
    return `${s.replace(/[.\s]+$/, "")} · ${tag}`;
  };
  /** MIT stranger stuck tips: lead long teaching blurbs with Law:/Lei: once. */
  const lawBlurb = (s: string) => {
    let out = stamp(s);
    if (out.length >= 40 && !/^(Law:|Lei:)/.test(out.trim())) {
      const teach =
        /Living Device|Dispositivo Vivo|hazard|setup|hold|mux|ALU|CMOS|NAND|NOR|De Morgan|one-hot|Gray|Mealy|Moore|pipeline|forward|stall|CPI|clk|edge|truth|predict|metastab|fanout|tri-state|open-drain|AMAT|handshake|valid|ready|X=|Z=|branch|invert|wire|lamp|gate|cover|consensus|pull-up|wired/i.test(
          out,
        );
      if (teach) out = locale === "pt-BR" ? `Lei: ${out}` : `Law: ${out}`;
    }
    return out;
  };
  return {
    ...tip,
    place: stamp(tip.place),
    blurb: lawBlurb(tip.blurb),
    // keep goal/truth equation-short unless already long
    truth: tip.truth.length > 40 ? stamp(tip.truth) : tip.truth,
  };
}

export function localizeNotTip(tip: NotTip, locale: LocaleId = "en"): NotTip {
  if (locale === "en") return withNotTipLiving(tip, locale);
  const o = PT[tip.missionId];
  if (!o) return withNotTipLiving(tip, locale);
  return withNotTipLiving({ ...tip, ...o, missionId: tip.missionId }, locale);
}

