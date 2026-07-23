/** pt-BR overlays for notTip pedagogy cards. EN lives in notTip.ts. */
import type { LocaleId } from "./i18n";
import type { NotTip } from "./notTip";

type TipFields = Pick<NotTip, "title" | "goal" | "place" | "truth" | "blurb">;

const PT: Record<string, TipFields> = {
  "sf.add-w4": {
    title: "Ripple em largura",
    goal: "Carry caminha do bit0 ao MSB",
    place: "Cadeia de full-adders; olhe Cout",
    truth: "Atraso cresce com a largura no ripple",
    blurb: "Some bits; o carry é o fio da história.",
  },
  "sf.add2": {
    title: "Soma 2 bits",
    goal: "Ripple curto com carry",
    place: "Meio/completo encadeados",
    truth: "Cout do LSB alimenta o MSB",
    blurb: "Dois bits já ensinam o caminhar do carry.",
  },
  "sf.alu-bit": {
    title: "Bit de ALU",
    goal: "Uma fatia: A, B, OP → Y",
    place: "Portas + mux; OP seleciona a função",
    truth: "Y depende de OP; A e B são os dados",
    blurb: "Domine um bit antes de empilhar largura.",
  },
  "sf.alu-or": {
    title: "ALU bit — OR",
    goal: "OP escolhe A∨B vs passa-B",
    place: "Mux 2:1 no Y; OP como seletor",
    truth: "OP=0 → Y=A∨B; OP=1 → Y=B",
    blurb: "Um bit da ALU: o opcode é o seletor, não um fio mágico.",
  },
  "sf.alu-w4": {
    title: "ALU 4 bits",
    goal: "Mesmo OP em todas as fatias",
    place: "Replique o bit da ALU; amarre OP em paralelo",
    truth: "Controle idêntico em cada bit; dados em fatias",
    blurb: "Largura é cópia controlada — não quatro labirintos diferentes.",
  },
  "sf.alu-w8": {
    title: "Largura da ALU",
    goal: "OP seleciona a faixa em todo o barramento",
    place: "Fatia o bit, depois empilha largura",
    truth: "Mesmo OP em todas as fatias",
    blurb: "8 bits é disciplina de controle, não 8 labirintos.",
  },
  "sf.and": {
    title: "AND",
    goal: "Y sobe só com A e B altos",
    place: "Coloque duas entradas e uma saída",
    truth: "Y=1 sse A=1 e B=1",
    blurb: "Primeira porta com memória de 'ambos'.",
  },
  "sf.blink": {
    title: "Primeira luz",
    goal: "NOT inverte A em Y",
    place: "Coloque INPUT → NOT → OUTPUT",
    truth: "Y = ¬A",
    blurb: "Ligue, inverta, veja a luz — contrato mínimo do estúdio.",
  },
  "sf.branch-pc": {
    title: "NEXT é um mux",
    goal: "Escolha PC+4 ou alvo do desvio",
    place: "TAKEN ? TGT : PC+4",
    truth: "Controle desvia o fetch; dados não 'sabem' do branch",
    blurb: "Branch é só um seletor no próximo PC — desenhe o mux.",
  },
  "sf.cache-hit": {
    title: "Hit ou miss",
    goal: "Índice + compara tag",
    place: "Bit válido e tag precisam casar",
    truth: "Miss força refill; hit devolve o dado da linha",
    blurb: "Cache é endereço partido em política, não mágica.",
  },
  "sf.cla-idea": {
    title: "Ideia de CLA",
    goal: "Generate/propagate em paralelo",
    place: "G=A∧B, P=A⊕B",
    truth: "Carry pode ser previsto, não só rippled",
    blurb: "CLA troca fios por paralelismo.",
  },
  "sf.cmos-inv": {
    title: "Inversor CMOS",
    goal: "Pull-up / pull-down complementares",
    place: "P em cima, N embaixo — Vin comanda ambos",
    truth: "Nunca os dois fortes no mesmo nó em regime estático",
    blurb: "Duplo clique no NOT: veja a física por trás do símbolo.",
  },
  "sf.cmos-nand": {
    title: "NAND CMOS",
    goal: "N em série, P em paralelo",
    place: "Ambas entradas altas puxam Y para baixo",
    truth: "Y=0 só se A=B=1",
    blurb: "Complementar: quem puxa para cima e para baixo muda com a função.",
  },
  "sf.cmp-eq": {
    title: "Igualdade",
    goal: "EQ = ¬(A⊕B) no bit",
    place: "XNOR ou NOR de diferenças",
    truth: "Todos os bits iguais → EQ",
    blurb: "Igualdade é ausência de diferença.",
  },
  "sf.cmp-gt": {
    title: "Maior-que",
    goal: "GT = A ∧ ¬B no bit",
    place: "Comparar é detectar diferença dirigida",
    truth: "A>B no bit 1 quando A=1 e B=0",
    blurb: "Magnitude começa no bit — depois empilha.",
  },
  "sf.code-and": {
    title: "Portas seguem a definição",
    goal: "Assinatura do código casa com o circuito",
    place: "C-CODE / estrutura — a assinatura é o contrato",
    truth: "Y deve obedecer a def, não o desenho bonito",
    blurb: "HDL e canvas contam a mesma mentira ou a mesma verdade.",
  },
  "sf.counter2": {
    title: "Contar é tempo modular",
    goal: "Q ← (Q+1) mod 2ⁿ na posborda",
    place: "Cadeia +1 com CLK compartilhado",
    truth: "Overflow é módulo, não erro",
    blurb: "Contador é relógio discreto — prove o wrap.",
  },
  "sf.counter4": {
    title: "Contador 4 bits",
    goal: "Q incrementa em cada borda de clock",
    place: "4×REGISTRADOR + cadeia +1 no CLK compartilhado",
    truth: "Mesmo CLK em todos os bits; carry ripple no +1",
    blurb: "Largura sem timing compartilhado é só quatro contadores soltos.",
  },
  "sf.cpi-reflect": {
    title: "CPI após bolhas",
    goal: "CPI = 1 + pausas/insts",
    place: "Conte bolhas de load-use / erro de predição",
    truth: "Ideal 1 some com pausas",
    blurb: "Desempenho é aritmética de espera, não de GHz.",
  },
  "sf.datapath1": {
    title: "Mapa de ciclo único",
    goal: "Cinco empregos, um clock",
    place: "PC · IMEM · RF · ALU · DMEM · NPC",
    truth: "Tudo fecha num ciclo — caminho crítico manda",
    blurb: "Desenhe o emprego de cada bloco antes de ligar fios.",
  },
  "sf.dec24": {
    title: "Codificar / decodificar",
    goal: "2→4 one-hot limpo",
    place: "Só uma saída alta por código",
    truth: "Decodificador expande; encoder comprime",
    blurb: "One-hot é legível para o resto do FSM.",
  },
  "sf.edge-rise": {
    title: "Pulso só em 0→1",
    goal: "Detectar borda de subida",
    place: "Y = A ∧ ¬Q (Q amostra A)",
    truth: "Y pulsa uma vez quando A sobe e Q ainda é 0",
    blurb: "Borda é memória de um ciclo — não um fio mágico de 'edge'.",
  },
  "sf.first-light": {
    title: "Primeira luz",
    goal: "Y = NOT A",
    place: "Coloque C-NOT entre a entrada A e a saída Y",
    truth: "A=0 -> Y=1 · A=1 -> Y=0",
    blurb: "Um fio entra, sai invertido — sinta o botão virar a lâmpada.",
  },
  "sf.fp-order": {
    title: "Ordem FP",
    goal: "Compare com respeito a NaN/+0/-0",
    place: "Sinais de ordem e casos especiais",
    truth: "IEEE não é ordem total ingênua",
    blurb: "Float compara com regras — teste os cantos.",
  },
  "sf.fsm-door": {
    title: "FSM da porta",
    goal: "Estados aberta/fechada com eventos",
    place: "Transições nomeadas no diagrama",
    truth: "Evento ilegal não corrompe se a FSM for total",
    blurb: "Porta é o FSM mais gentil — depois endureça.",
  },
  "sf.fsm-toggle": {
    title: "FSM toggle",
    goal: "Estado alterna sob evento",
    place: "FF + lógica de próximo estado",
    truth: "Saída pode ser estado ou Mealy",
    blurb: "FSM = memória + regra de transição.",
  },
  "sf.full-add": {
    title: "Full adder",
    goal: "Soma + carry-in → sum e cout",
    place: "Dois meio-somadores + OR no carry",
    truth: "Cin muda a tabela de verdade",
    blurb: "Completo é meio-somador empilhado com Cin.",
  },
  "sf.nand": {
    title: "NAND",
    goal: "Y desce só com A e B altos",
    place: "Porta universal",
    truth: "Y=¬(A∧B)",
    blurb: "NAND sozinha reconstrói o mundo Booleano.",
  },
  "sf.gate1-boss": {
    title: "Chefe do Gate 1",
    goal: "Reconstrua com universalidade NAND",
    place: "De Morgan — bolha-push; OR de NOTs",
    truth: "NAND sozinha implementa qualquer Booleano",
    blurb: "Chefe: prove que você não depende da porta 'certa' no menu.",
  },
  "sf.gray2": {
    title: "Gray 2 bits",
    goal: "Só um bit muda por passo",
    place: "Contador Gray ou encoder",
    truth: "Adjacência Hamming-1",
    blurb: "Gray evita glitches em interfaces assíncronas.",
  },
  "sf.half-add": {
    title: "Meio-somador",
    goal: "Soma de 2 bits sem Cin",
    place: "XOR na soma, AND no carry/vai-um",
    truth: "Soma = A⊕B; Carry/vai-um = A∧B",
    blurb: "Primeiro tijolo da aritmética.",
  },
  "sf.handshake": {
    title: "Handshake",
    goal: "Req/ack sem perder dados",
    place: "Quatro fases ou ready/valid",
    truth: "Ambos lados precisam ver a borda do protocolo",
    blurb: "Sincronizar intenções, não só fios.",
  },
  "sf.inverter": {
    title: "Primeira luz",
    goal: "Y = NOT A",
    place: "Coloque C-NOT entre a entrada A e a saída Y",
    truth: "A=0 -> Y=1 · A=1 -> Y=0",
    blurb: "Um fio entra, sai invertido — sinta o botão virar a lâmpada.",
  },
  "sf.jk-ff": {
    title: "Latch / JK",
    goal: "Nunca force SR=11 no SR NOR",
    place: "JK: J=K=1 alterna na borda",
    truth: "Toggle é J=K=1 com clock",
    blurb: "JK é SR educado para a borda.",
  },
  "sf.kmap2": {
    title: "K-map",
    goal: "Agrupe 1s para cobrir com menos produtos",
    place: "Mapa 2 variáveis → SOP",
    truth: "Adjacência Gray permite fundir termos",
    blurb: "Simplificar é geometria na tabela.",
  },
  "sf.mem-bit": {
    title: "WE escolhe carregar ou manter",
    goal: "Bit de memória com escrita seletiva",
    place: "D = (WE ∧ Din) ∨ (¬WE ∧ Q)",
    truth: "Sem WE o valor persiste",
    blurb: "Memória é hold com endereço — comece no bit.",
  },
  "sf.meta-sync": {
    title: "Sync de dois flops",
    goal: "Dois flops compram tempo de resolução",
    place: "Async em FF1; FF2 amostra FF1",
    truth: "Metastabilidade não some — só fica rara",
    blurb: "Domínio cruzado: nunca confie num único flop.",
  },
  "sf.mutex-light": {
    title: "Segurança one-hot",
    goal: "SAFE sse exatamente uma lâmpada",
    place: "Cheque mutex em G/Y/R",
    truth: "Dois '1' quebram o mutex",
    blurb: "Mutex é propriedade, não botão.",
  },
  "sf.mux21": {
    title: "Mux 2:1",
    goal: "S escolhe A ou B",
    place: "Y = S?B:A (ou o inverso documentado)",
    truth: "Seletor é o único controle",
    blurb: "Quase tudo no caminho de dados é mux disfarçado.",
  },
  "sf.not": {
    title: "Primeira luz",
    goal: "Y = NOT A",
    place: "Coloque C-NOT entre a entrada A e a saída Y",
    truth: "A=0 -> Y=1 · A=1 -> Y=0",
    blurb: "Um fio entra, sai invertido — sinta o botão virar a lâmpada.",
  },
  "sf.or-static": {
    title: "Qualquer caminho pode afirmar Y",
    goal: "OR (ou duas rotas paralelas)",
    place: "Duas entradas independentes em Y",
    truth: "Y sobe se A ou B (ou ambos) sobem",
    blurb: "Esqueleto estático: diga a regra, não monte o chip ainda.",
  },
  "sf.path-synth": {
    title: "Síntese de caminho",
    goal: "Ligue ALU · timing · risco",
    place: "Perguntas orais com respostas-modelo",
    truth: "Explique o caminho crítico e a pausa",
    blurb: "Oral MIT: conecte as peças numa história só.",
  },
  "sf.pipe-hazard": {
    title: "Risco de pipeline",
    goal: "Detecte dependência e pausa/encaminhamento",
    place: "Load-use e caminhos de bypass",
    truth: "Risco é estrutura, não azar",
    blurb: "Pipeline sem lógica de risco é ficção.",
  },
  "sf.pla-sop": {
    title: "PLA / maioria",
    goal: "AND na faixa, depois OR na faixa",
    place: "Produtos AB+AC+BC para maioria",
    truth: "SOP é cobertura de minterms",
    blurb: "PLA: fabrique produtos, some coberturas.",
  },
  "sf.pri-enc": {
    title: "Codificar / decodificar",
    goal: "Prioridade: A vence B",
    place: "Decodificador é one-hot na saída; encoder colapsa",
    truth: "Prioridade resolve empates",
    blurb: "Encoder sem prioridade mente quando dois pedidos sobem.",
  },
  "sf.reg-hold": {
    title: "WE escolhe carregar ou manter",
    goal: "Habilita escrita sem apagar Q",
    place: "D = (WE ∧ Din) ∨ (¬WE ∧ Q)",
    truth: "Com WE=0, Din é ignorado na próxima borda",
    blurb: "Registrador sem hold vira fio com clock — prove o mute.",
  },
  "sf.reg-w4": {
    title: "Registrador largo",
    goal: "N bits compartilham clock e WE",
    place: "Empilhe bits habilitados; SEL não é obrigatório aqui",
    truth: "Mesmo CLK/WE em todas as fatias",
    blurb: "Largura é cópia controlada do bit — não quatro histórias diferentes.",
  },
  "sf.regfile2": {
    title: "Array + WE + mux de leitura",
    goal: "SEL escolhe slot para Q e para writes",
    place: "Banco com escrita habilitada",
    truth: "Leitura e escrita compartilham endereço com regras",
    blurb: "RF é memória endereçada com porta de leitura.",
  },
  "sf.ring3": {
    title: "Token em anel",
    goal: "Mantenha one-hot sob rotação",
    place: "Semente 100 e ande na posborda",
    truth: "Exatamente um '1' vivo",
    blurb: "Anel é permutação one-hot — não um contador binário disfarçado.",
  },
  "sf.rom-lut": {
    title: "ROM / LUT",
    goal: "Endereço seleciona uma linha da verdade",
    place: "LUT 2→1 — alterne células ou Load XOR",
    truth: "Tabela é a função",
    blurb: "Se cabe na tabela, a tabela é o circuito.",
  },
  "sf.rv-decode": {
    title: "Faixas de opcode RV",
    goal: "Controle escolhe qual função da ALU vence",
    place: "S seleciona XOR vs OR (ou faixa mais larga)",
    truth: "Decode é mapa opcode→sinais, não 'inteligência'",
    blurb: "Leia o campo, acenda o caminho certo.",
  },
  "sf.rv-explain": {
    title: "Explique o eixo RV",
    goal: "Narração oral do caminho que você montou",
    place: "Fetch · decode · RF · ALU · writeback",
    truth: "EXPLICAR exige causalidade, não só blocos no lugar",
    blurb: "Se não consegue contar o fluxo, ainda não é seu processador.",
  },
  "sf.rv32i-build": {
    title: "Caminho do núcleo RV",
    goal: "Ligue o eixo e prove no Lab central",
    place: "Fetch · decode · RF · ALU · writeback",
    truth: "Trilha RODAR exige um programa que passa — não um esquema bonito",
    blurb: "Montar é MONTAR; somar é RODAR — explicar é a certificação oral.",
  },

  "sf.rv32i-sum": {
    title: "Caminho do núcleo RV",
    goal: "Ligue o eixo e prove no Lab central",
    place: "Fetch · decode · RF · ALU · writeback",
    truth: "Trilha RODAR exige um programa que passa — não um esquema bonito",
    blurb: "Montar é MONTAR; somar é RODAR — explicar é a certificação oral.",
  },

  "sf.seq-10": {
    title: "Detector de sequência",
    goal: "Lembre quanto de '10' você já viu",
    place: "Estados FSM para prefixos do padrão",
    truth: "Estado = progresso no padrão",
    blurb: "Sequência é memória de prefixo, não um AND mágico.",
  },
  "sf.setup-hold": {
    title: "Setup e hold",
    goal: "Contrato na vizinhança da borda",
    place: "t_su antes da subida · t_h depois",
    truth: "Dados estáveis no setup; hold protege o valor amostrado",
    blurb: "O clock não perdoa: chegue cedo e permaneça um pouco após a borda.",
  },
  "sf.setup-live": {
    title: "Setup/hold ao vivo",
    goal: "Viole de propósito e depois conserte",
    place: "Falha de hold ou setup aparece no caminho",
    truth: "Caminho rápido demais fere hold; lento demais fere setup",
    blurb: "Quebre o contrato, leia o sintoma, restaure a margem.",
  },
  "sf.shift-reg": {
    title: "Registrador de deslocamento",
    goal: "Cada borda anda um passo nos bits",
    place: "SI entra em Q0; bits antigos aprofundam",
    truth: "Mesmo CLK; série vira paralelo com o tempo",
    blurb: "Shift é tempo virando posição.",
  },
  "sf.shift2": {
    title: "Shift 2",
    goal: "Desloque com preenchimento definido",
    place: "Muxes por bit ou wiring",
    truth: "LSB/MSB recebem 0 (ou sign) conforme modo",
    blurb: "Shift é roteamento, não '<< mágico'.",
  },
  "sf.sr-nor": {
    title: "Latch / JK",
    goal: "Nunca force SR=11 no SR NOR",
    place: "JK: J=K=1 alterna na borda",
    truth: "SR=11 é proibido; JK legaliza o toggle",
    blurb: "Memória tem estados ilegais — conheça o mapa.",
  },
  "sf.timing-delay": {
    title: "Nem tão instantâneo",
    goal: "Portas levam tempo",
    place: "Observe tcd e depois tpd quando A muda",
    truth: "Contamination vs propagation são bordas do atraso",
    blurb: "O fio 'já mudou' mente — meça a janela.",
  },
  "sf.traffic": {
    title: "Segurança one-hot",
    goal: "SAFE sse exatamente uma lâmpada",
    place: "Cheque mutex em G/Y/R",
    truth: "Duas verdes = falha de segurança",
    blurb: "Semáforo é FSM com invariante one-hot.",
  },
  "sf.uart-shift": {
    title: "Deslocamento serial",
    goal: "Cada borda anda um passo nos bits",
    place: "SI entra em Q0; bits antigos aprofundam",
    truth: "Fila de bits sob clock compartilhado",
    blurb: "UART sample é shift disciplinado — conte as bordas.",
  },
  "sf.voltage": {
    title: "Níveis válidos",
    goal: "Níveis são um contrato",
    place: "Classifique Vin vs VIL/VIH da família",
    truth: "Entre limiares mora o X perigoso",
    blurb: "Digital é analógico com regras — respeite a zona proibida.",
  },
  "sf.x86-micro": {
    title: "Superfície ≠ executa",
    goal: "ISA exposta não é o motor interno",
    place: "x86 pode explodir em vários µops",
    truth: "Micro-ops são a verdade do pipeline",
    blurb: "O que você decodifica ≠ o que a máquina reordena.",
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
  return {
    ...tip,
    place: stamp(tip.place),
    blurb: stamp(tip.blurb),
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

