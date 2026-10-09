import type { Text } from "../i18n";

/** Key into the widget registry (see registry.ts). */
export type WidgetId = string;

export interface Section {
  id: string;
  title: Text;
  /** Explained for a curious 10-year-old. */
  simple: Text;
  /** Explained for a university student. */
  deeper: Text;
  widget?: WidgetId;
  lab?: { level?: string; example?: string; label: Text };
}

export interface Topic {
  id: string;
  code: string;
  part: 0 | 1 | 2;
  title: Text;
  tagline: Text;
  status: "ready" | "soon";
  sections: Section[];
  /** For upcoming topics: what the learner will build. */
  build?: Text;
}

export const PARTS: Text[] = [
  { en: "Digital circuits", pt: "Circuitos digitais", fr: "Circuits numériques" },
  { en: "Programmable machines", pt: "Máquinas programáveis", fr: "Machines programmables" },
  { en: "Computer systems", pt: "Sistemas computacionais", fr: "Systèmes informatiques" },
];

export const TOPICS: Topic[] = [
  /* ===================== PART 1 ===================== */
  {
    id: "info",
    code: "L01",
    part: 0,
    status: "ready",
    title: { en: "Information", pt: "Informação", fr: "Information" },
    tagline: { en: "What a bit really is, and how to pack meaning into bits.", pt: "O que é um bit de verdade e como guardar significado em bits." },
    sections: [
      {
        id: "what",
        title: { en: "Information is surprise", pt: "Informação é surpresa" },
        simple: {
          en: "Play 'guess my number' between 1 and 64. Each yes/no answer can cut the possibilities in half, so you need at most 6 questions. Each of those answers is one bit. A message that rules out lots of possibilities carries lots of information; a message that tells you what you already knew carries none.",
          pt: "Brinque de 'adivinhe meu número' entre 1 e 64. Cada resposta sim/não pode cortar as possibilidades pela metade, então bastam 6 perguntas. Cada resposta é um bit. Uma mensagem que elimina muitas possibilidades carrega muita informação; uma que diz o que você já sabia não carrega nenhuma.",
        },
        deeper: {
          en: "If a message narrows N equally likely options to M, it carries log₂(N/M) bits. More generally, learning that an event of probability p happened gives I = log₂(1/p) bits (Shannon). Fractional bits are real: one roll of two dice is log₂36 ≈ 5.17 bits, so 10 rolls need only 52 bits, not 60, if the encoding is clever.",
          pt: "Se uma mensagem reduz N opções igualmente prováveis para M, ela carrega log₂(N/M) bits. De modo geral, saber que ocorreu um evento de probabilidade p dá I = log₂(1/p) bits (Shannon). Bits fracionários são reais: um lance de dois dados vale log₂36 ≈ 5,17 bits, então 10 lances precisam só de 52 bits, não 60, com uma codificação esperta.",
        },
        widget: "infobits",
      },
      {
        id: "entropy",
        title: { en: "Entropy: the average surprise", pt: "Entropia: a surpresa média" },
        simple: {
          en: "If your friend almost always says 'yes', hearing 'yes' isn't very surprising. Entropy measures how surprising a source is on average — and it tells you the fewest bits you could ever use to write its messages down.",
          pt: "Se seu amigo quase sempre diz 'sim', ouvir 'sim' não surpreende muito. A entropia mede o quanto uma fonte surpreende em média — e diz o menor número de bits que você poderia usar para escrever suas mensagens.",
        },
        deeper: {
          en: "H(X) = Σ pᵢ log₂(1/pᵢ). It is maximal (log₂N) when all N symbols are equally likely and drops as the distribution gets lopsided. Shannon's source-coding theorem: no lossless code can average fewer than H bits per symbol, and good codes get arbitrarily close.",
          pt: "H(X) = Σ pᵢ log₂(1/pᵢ). É máxima (log₂N) quando os N símbolos são igualmente prováveis e cai quando a distribuição fica desigual. Teorema de Shannon: nenhum código sem perdas tem média menor que H bits por símbolo, e bons códigos chegam tão perto quanto se queira.",
        },
        widget: "entropy",
      },
      {
        id: "binary",
        title: { en: "Counting in binary and hex", pt: "Contando em binário e hexadecimal" },
        simple: {
          en: "We count with ten fingers, so each place is worth 10× the next. Computers count with two, so each place is worth 2×: 1, 2, 4, 8, 16… Flip the bits below and watch the number change. Hex is a shortcut: every 4 bits become one symbol, 0–9 then A–F.",
          pt: "Contamos com dez dedos, então cada casa vale 10× a seguinte. Computadores contam com dois, então cada casa vale 2×: 1, 2, 4, 8, 16… Mude os bits abaixo e veja o número mudar. Hexadecimal é um atalho: cada 4 bits viram um símbolo, de 0–9 e depois A–F.",
        },
        deeper: {
          en: "An N-bit unsigned number v = Σ bᵢ·2ⁱ covers 0…2ᴺ−1. Hex groups bits from the least-significant end, so 0111 1101 0000₂ = 0x7D0 = 2000. Fixed-width arithmetic is modular: adding past 2ᴺ−1 wraps around (overflow), which hardware reports through the carry-out.",
          pt: "Um número sem sinal de N bits v = Σ bᵢ·2ⁱ cobre 0…2ᴺ−1. O hexadecimal agrupa bits a partir do menos significativo, então 0111 1101 0000₂ = 0x7D0 = 2000. Aritmética de largura fixa é modular: somar além de 2ᴺ−1 dá a volta (overflow), o que o hardware indica pelo vai-um final.",
        },
        widget: "numbers",
      },
      {
        id: "twos",
        title: { en: "Negative numbers: two's complement", pt: "Números negativos: complemento de dois" },
        simple: {
          en: "Think of a car's odometer rolling backwards from 0000 to 9999: that 9999 behaves like −1. Computers do the same thing with bits: 1111 1111 means −1. To make any number negative, flip all its bits and add one.",
          pt: "Pense no hodômetro de um carro voltando de 0000 para 9999: esse 9999 se comporta como −1. Computadores fazem o mesmo com bits: 1111 1111 significa −1. Para deixar um número negativo, inverta todos os bits e some um.",
        },
        deeper: {
          en: "In two's complement the top bit has weight −2ᴺ⁻¹, giving the range −2ᴺ⁻¹…2ᴺ⁻¹−1 with a single zero. Because −x ≡ ~x + 1 (mod 2ᴺ), subtraction A − B is just A + ~B + 1: the same adder with an inverter and carry-in 1. That's why every ALU uses it.",
          pt: "No complemento de dois o bit mais alto tem peso −2ᴺ⁻¹, dando o intervalo −2ᴺ⁻¹…2ᴺ⁻¹−1 com um único zero. Como −x ≡ ~x + 1 (mod 2ᴺ), a subtração A − B é só A + ~B + 1: o mesmo somador com um inversor e vai-um de entrada 1. Por isso toda ULA usa esse formato.",
        },
        widget: "twos",
      },
      {
        id: "huffman",
        title: { en: "Shorter codes for common things", pt: "Códigos curtos para coisas comuns" },
        simple: {
          en: "In Morse code the most common letter, E, is just a single dot. Giving short codes to frequent symbols and long codes to rare ones makes messages shorter. Huffman's trick builds the best such code by repeatedly joining the two rarest symbols.",
          pt: "No código Morse a letra mais comum, E, é só um ponto. Dar códigos curtos a símbolos frequentes e longos aos raros encurta as mensagens. O truque de Huffman monta o melhor código assim juntando repetidamente os dois símbolos mais raros.",
        },
        deeper: {
          en: "A prefix-free code is a binary tree with symbols at the leaves, so decoding is unambiguous. Huffman's greedy merge yields an optimal prefix code for symbol-by-symbol encoding; its average length L satisfies H ≤ L < H + 1. Encoding blocks of symbols, or arithmetic coding, closes the remaining gap.",
          pt: "Um código livre de prefixo é uma árvore binária com símbolos nas folhas, então a decodificação é inequívoca. A junção gulosa de Huffman produz um código de prefixo ótimo símbolo a símbolo; seu comprimento médio L satisfaz H ≤ L < H + 1. Codificar blocos de símbolos, ou codificação aritmética, fecha a diferença restante.",
        },
        widget: "huffman",
      },
      {
        id: "errors",
        title: { en: "Catching and fixing errors", pt: "Detectando e corrigindo erros" },
        simple: {
          en: "A cosmic ray can flip a bit in memory. Add one extra 'parity' bit that makes the count of 1s even, and any single flip becomes obvious. Add a few more clever bits and you can even tell which bit flipped — and flip it back.",
          pt: "Um raio cósmico pode inverter um bit na memória. Some um bit extra de 'paridade' que deixa a quantidade de 1s par, e qualquer inversão fica evidente. Com mais alguns bits espertos dá até para saber qual bit inverteu — e desinverter.",
        },
        deeper: {
          en: "The Hamming distance between codewords is the number of differing bits. A code with minimum distance d detects d−1 errors and corrects ⌊(d−1)/2⌋. Parity gives d = 2. Hamming(7,4) adds 3 check bits for d = 3; the syndrome (recomputed parities) spells out the position of a single flipped bit.",
          pt: "A distância de Hamming entre palavras-código é o número de bits diferentes. Um código com distância mínima d detecta d−1 erros e corrige ⌊(d−1)/2⌋. Paridade dá d = 2. Hamming(7,4) adiciona 3 bits de verificação para d = 3; a síndrome (paridades recalculadas) indica a posição do bit invertido.",
        },
        widget: "hamming",
      },
    ],
  },
  {
    id: "digital",
    code: "L02",
    part: 0,
    status: "ready",
    title: { en: "The digital abstraction", pt: "A abstração digital", fr: "L’abstraction numérique" },
    tagline: { en: "How messy voltages become clean 0s and 1s.", pt: "Como tensões bagunçadas viram 0s e 1s limpos." },
    sections: [
      {
        id: "why",
        title: { en: "Why digital?", pt: "Por que digital?" },
        simple: {
          en: "Whisper a sentence down a line of 20 friends and it comes out garbled. But if each friend may only say 'yes' or 'no', the message survives. Digital circuits work the same way: every gate cleans the signal up before passing it on.",
          pt: "Cochiche uma frase numa fila de 20 amigos e ela chega embaralhada. Mas se cada amigo só puder dizer 'sim' ou 'não', a mensagem sobrevive. Circuitos digitais funcionam assim: cada porta limpa o sinal antes de passá-lo adiante.",
        },
        deeper: {
          en: "Analog values accumulate noise additively through a system. Digital devices quantise: as long as noise stays within the noise margins, each stage restores the signal to a valid level, so errors don't accumulate. This is what lets us compose billions of devices.",
          pt: "Valores analógicos acumulam ruído de forma aditiva. Dispositivos digitais quantizam: enquanto o ruído ficar dentro das margens de ruído, cada estágio restaura o sinal a um nível válido, então erros não se acumulam. É isso que permite compor bilhões de dispositivos.",
        },
        widget: "noise",
      },
      {
        id: "levels",
        title: { en: "Voltages, thresholds and noise margins", pt: "Tensões, limiares e margens de ruído" },
        simple: {
          en: "A gate promises to send 'low' below one voltage and 'high' above another. It also promises to understand anything a bit worse than that. The gap between what it sends and what it accepts is a safety cushion for noise.",
          pt: "Uma porta promete enviar 'baixo' abaixo de uma tensão e 'alto' acima de outra. Ela também promete entender qualquer coisa um pouco pior que isso. A diferença entre o que envia e o que aceita é uma almofada de segurança contra ruído.",
        },
        deeper: {
          en: "Outputs guarantee V < V_OL or V > V_OH; inputs accept V < V_IL as 0 and V > V_IH as 1, with V_OL < V_IL < V_IH < V_OH. Noise margins are NM_L = V_IL − V_OL and NM_H = V_OH − V_IH. The forbidden zone between V_IL and V_IH forces the voltage transfer curve to have gain > 1 there, so valid devices must be nonlinear amplifiers.",
          pt: "Saídas garantem V < V_OL ou V > V_OH; entradas aceitam V < V_IL como 0 e V > V_IH como 1, com V_OL < V_IL < V_IH < V_OH. As margens são NM_L = V_IL − V_OL e NM_H = V_OH − V_IH. A zona proibida entre V_IL e V_IH obriga a curva de transferência a ter ganho > 1 ali, então dispositivos válidos precisam ser amplificadores não lineares.",
        },
        widget: "vtc",
      },
      {
        id: "static",
        title: { en: "The rules every gate follows", pt: "As regras que toda porta segue" },
        simple: {
          en: "A combinational device is a little box with inputs, outputs, a rule saying what the outputs should be, and a promise of how long it takes. Wire boxes together without loops and you get a bigger box that follows the same rules.",
          pt: "Um dispositivo combinacional é uma caixinha com entradas, saídas, uma regra dizendo quais devem ser as saídas e uma promessa de quanto tempo leva. Ligue caixas sem laços e você tem uma caixa maior que segue as mesmas regras.",
        },
        deeper: {
          en: "Static discipline: given valid inputs, a combinational device produces valid outputs. Its spec has a functional part (a truth table) and timing: t_PD (propagation delay, upper bound until outputs are valid) and t_CD (contamination delay, lower bound until outputs start changing). Acyclic compositions of combinational devices are combinational, with t_PD summed along the slowest path.",
          pt: "Disciplina estática: com entradas válidas, um dispositivo combinacional produz saídas válidas. Sua especificação tem uma parte funcional (tabela verdade) e uma de tempo: t_PD (atraso de propagação, limite superior até a saída ficar válida) e t_CD (atraso de contaminação, limite inferior até ela começar a mudar). Composições acíclicas são combinacionais, com t_PD somado ao longo do caminho mais lento.",
        },
        lab: { level: "wire", label: { en: "Wire your first circuit", pt: "Ligue seu primeiro circuito" } },
      },
    ],
  },
  {
    id: "cmos",
    code: "L03",
    part: 0,
    status: "ready",
    title: { en: "CMOS: gates from transistors", pt: "CMOS: portas feitas de transistores", fr: "CMOS : des portes en transistors" },
    tagline: { en: "Tiny switches that make every gate in every chip.", pt: "Chaves minúsculas que formam toda porta de todo chip." },
    sections: [
      {
        id: "switch",
        title: { en: "A transistor is a switch", pt: "Um transistor é uma chave" },
        simple: {
          en: "There are two kinds of transistor switch. The N kind closes when its gate is 1; the P kind closes when its gate is 0. That's all you need to know to build every logic gate.",
          pt: "Há dois tipos de transistor-chave. O tipo N fecha quando sua porta é 1; o tipo P fecha quando sua porta é 0. É tudo o que você precisa saber para construir qualquer porta lógica.",
        },
        deeper: {
          en: "An NFET conducts when V_GS exceeds its threshold, and is good at pulling outputs down to GND; a PFET conducts when V_GS is sufficiently negative and is good at pulling up to V_DD. In CMOS, NFETs form the pull-down network and PFETs the pull-up network, so in steady state there is never a path from V_DD to GND: static power is near zero.",
          pt: "Um NFET conduz quando V_GS passa do limiar e é bom em puxar saídas para GND; um PFET conduz quando V_GS é suficientemente negativo e é bom em puxar para V_DD. Em CMOS os NFETs formam a rede de pull-down e os PFETs a de pull-up, então em regime nunca há caminho de V_DD a GND: a potência estática é quase zero.",
        },
        widget: "cmos",
      },
      {
        id: "complement",
        title: { en: "Pull-up and pull-down are mirror images", pt: "Pull-up e pull-down são espelhos" },
        simple: {
          en: "In a NAND gate the bottom switches are in a line (both must close to pull down) and the top switches are side by side (either can pull up). Swap 'in a line' and 'side by side' and you get NOR.",
          pt: "Numa porta NAND as chaves de baixo estão em fila (as duas precisam fechar para puxar para baixo) e as de cima lado a lado (qualquer uma puxa para cima). Troque 'em fila' por 'lado a lado' e você tem NOR.",
        },
        deeper: {
          en: "Series NFETs implement AND in the pull-down; parallel NFETs implement OR. The pull-up is the dual network (series ↔ parallel) with PFETs, which guarantees exactly one network conducts for every input. A single CMOS stage can only implement monotonically decreasing (inverting) functions such as NAND, NOR, AOI and OAI.",
          pt: "NFETs em série implementam E no pull-down; em paralelo, OU. O pull-up é a rede dual (série ↔ paralelo) com PFETs, o que garante que exatamente uma rede conduza para cada entrada. Um único estágio CMOS só implementa funções monotonamente decrescentes (inversoras) como NAND, NOR, AOI e OAI.",
        },
        widget: "cmos",
        lab: { level: "not", label: { en: "Build NOT from NAND", pt: "Monte NOT com NAND" } },
      },
      {
        id: "delay",
        title: { en: "Why gates take time and use power", pt: "Por que portas demoram e gastam energia" },
        simple: {
          en: "Every wire is like a tiny bucket that must be filled with charge (to make a 1) or emptied (to make a 0). Filling buckets takes time and energy — that's why chips get hot and why there's a speed limit.",
          pt: "Cada fio é como um baldinho que precisa ser enchido de carga (para virar 1) ou esvaziado (para virar 0). Encher baldes leva tempo e energia — é por isso que chips esquentam e há um limite de velocidade.",
        },
        deeper: {
          en: "Gate delay ≈ R_on·C_load, where C_load is the input capacitance of the gates driven (fan-out) plus wire capacitance. Dynamic power is P ≈ α·C·V_DD²·f: halving V_DD saves 4× power but slows the transistors. Turn on slow motion (M) in the lab to see delay as gate-by-gate propagation.",
          pt: "Atraso de porta ≈ R_on·C_carga, onde C_carga é a capacitância de entrada das portas acionadas (fan-out) mais a dos fios. Potência dinâmica é P ≈ α·C·V_DD²·f: reduzir V_DD pela metade economiza 4× mas deixa os transistores mais lentos. Ligue a câmera lenta (M) no laboratório para ver o atraso porta a porta.",
        },
        lab: { example: "half-adder", label: { en: "Watch delays in slow motion", pt: "Veja atrasos em câmera lenta" } },
      },
    ],
  },
  {
    id: "comb",
    code: "L04",
    part: 0,
    status: "ready",
    title: { en: "Combinational logic", pt: "Lógica combinacional", fr: "Logique combinatoire" },
    tagline: { en: "From a wish list to a working circuit.", pt: "De uma lista de desejos a um circuito funcionando." },
    sections: [
      {
        id: "sop",
        title: { en: "From truth table to circuit", pt: "Da tabela verdade ao circuito" },
        simple: {
          en: "Write down every input combination and say what you want out. Then, for each row where you want a 1, build an AND that recognises that row, and OR them all together. It always works! Try it: click the outputs below, then press Build.",
          pt: "Escreva todas as combinações de entrada e diga o que você quer na saída. Depois, para cada linha com 1, monte um AND que reconhece essa linha e junte todos com um OR. Sempre funciona! Experimente: clique nas saídas abaixo e aperte Montar.",
        },
        deeper: {
          en: "Every Boolean function has a canonical sum-of-products (one minterm per 1 row). This proves {AND, OR, NOT} is universal and gives a 2-level implementation, but it can be exponentially large. Minimisation merges minterms that differ in one variable (xy + xy' = x), which is what the Karnaugh map visualises.",
          pt: "Toda função booleana tem uma soma de produtos canônica (um mintermo por linha com 1). Isso prova que {E, OU, NÃO} é universal e dá uma implementação de 2 níveis, que pode ser exponencialmente grande. A minimização junta mintermos que diferem em uma variável (xy + xy' = x), o que o mapa de Karnaugh visualiza.",
        },
        widget: "truthtable",
      },
      {
        id: "demorgan",
        title: { en: "Boolean algebra and De Morgan", pt: "Álgebra booleana e De Morgan" },
        simple: {
          en: "'Not (sunny and warm)' means 'not sunny or not warm'. That little rule, De Morgan's law, lets you swap ANDs for ORs by flipping things — and it's the trick behind building everything from NAND.",
          pt: "'Não (ensolarado e quente)' significa 'não ensolarado ou não quente'. Essa reginha, a lei de De Morgan, deixa trocar Es por OUs invertendo coisas — e é o truque para construir tudo com NAND.",
        },
        deeper: {
          en: "(a·b)' = a' + b' and (a + b)' = a'·b'. Together with idempotence, absorption (a + ab = a) and consensus (ab + a'c + bc = ab + a'c), these let you rewrite circuits algebraically. Bubble-pushing applies De Morgan graphically to turn AND-OR networks into NAND-NAND.",
          pt: "(a·b)' = a' + b' e (a + b)' = a'·b'. Junto com idempotência, absorção (a + ab = a) e consenso (ab + a'c + bc = ab + a'c), elas permitem reescrever circuitos algebricamente. Bubble-pushing aplica De Morgan graficamente para transformar redes E-OU em NAND-NAND.",
        },
        lab: { level: "or", label: { en: "Build OR from NAND", pt: "Monte OR com NAND" } },
      },
      {
        id: "universal",
        title: { en: "One gate to rule them all", pt: "Uma porta para todas governar" },
        simple: {
          en: "With only NAND gates you can build NOT, AND, OR, XOR — anything. The campaign makes you prove it, one chip at a time.",
          pt: "Só com portas NAND dá para construir NOT, AND, OR, XOR — qualquer coisa. A campanha faz você provar isso, um chip de cada vez.",
        },
        deeper: {
          en: "A set of gates is functionally complete if it can express every function; {NAND} and {NOR} each are. Two-level AND-OR maps directly to NAND-NAND. Real standard-cell libraries still offer many cells (AOI, OAI, MUX, XOR) because the best cell for a job saves area, delay and power.",
          pt: "Um conjunto de portas é funcionalmente completo se expressa qualquer função; {NAND} e {NOR} são. E-OU de dois níveis vira NAND-NAND diretamente. Bibliotecas reais ainda oferecem muitas células (AOI, OAI, MUX, XOR) porque a célula certa economiza área, atraso e energia.",
        },
        lab: { level: "xor", label: { en: "Build XOR from NAND", pt: "Monte XOR com NAND" } },
      },
      {
        id: "mux",
        title: { en: "Multiplexers and lookup tables", pt: "Multiplexadores e tabelas de consulta" },
        simple: {
          en: "A multiplexer picks one of its inputs. If you feed its inputs with a truth table's answers and the select lines with the question, it becomes any function you like — that's how reprogrammable chips (FPGAs) work.",
          pt: "Um multiplexador escolhe uma das entradas. Se você alimentar as entradas com as respostas de uma tabela verdade e as linhas de seleção com a pergunta, ele vira qualquer função — é assim que chips reprogramáveis (FPGAs) funcionam.",
        },
        deeper: {
          en: "A 2ᴺ:1 mux with constants on its data inputs implements any N-input function: a lookup table (LUT). ROMs generalise this to many outputs. Shannon expansion f = x'·f(x=0) + x·f(x=1) is a mux too, and recursive use of it underlies BDDs and FPGA mapping.",
          pt: "Um mux 2ᴺ:1 com constantes nas entradas de dados implementa qualquer função de N entradas: uma tabela de consulta (LUT). ROMs generalizam isso para muitas saídas. A expansão de Shannon f = x'·f(x=0) + x·f(x=1) também é um mux, e seu uso recursivo está por trás de BDDs e do mapeamento em FPGAs.",
        },
        lab: { level: "mux", label: { en: "Build a multiplexer", pt: "Monte um multiplexador" } },
      },
    ],
  },
  {
    id: "seq",
    code: "L05",
    part: 0,
    status: "ready",
    title: { en: "Sequential logic", pt: "Lógica sequencial", fr: "Logique séquentielle" },
    tagline: { en: "Circuits that remember.", pt: "Circuitos que lembram." },
    sections: [
      {
        id: "feedback",
        title: { en: "Memory from a loop", pt: "Memória a partir de um laço" },
        simple: {
          en: "Connect two gates so each one's output feeds the other's input. Push it one way and it stays that way, even after you let go. You've just stored a bit!",
          pt: "Ligue duas portas para que a saída de cada uma alimente a entrada da outra. Empurre para um lado e ela fica assim, mesmo depois de soltar. Você acabou de guardar um bit!",
        },
        deeper: {
          en: "A loop with positive gain has two stable equilibria (0 and 1) and one unstable one in between. Cross-coupled NANDs form an S̅R̅ latch. Feedback breaks the combinational model — outputs depend on history — so we need new timing rules.",
          pt: "Um laço com ganho positivo tem dois equilíbrios estáveis (0 e 1) e um instável no meio. NANDs acoplados formam um latch S̅R̅. A realimentação quebra o modelo combinacional — as saídas dependem do histórico — então precisamos de novas regras de tempo.",
        },
        lab: { level: "latch", label: { en: "Build a latch", pt: "Monte um latch" } },
      },
      {
        id: "edges",
        title: { en: "Latches and flip-flops", pt: "Latches e flip-flops" },
        simple: {
          en: "A latch copies its input while a door is open. A flip-flop is two latches whose doors take turns, so it only grabs a new value at the exact moment the clock ticks. That's what keeps a whole computer marching in step.",
          pt: "Um latch copia a entrada enquanto uma porta está aberta. Um flip-flop são dois latches que se revezam, então ele só pega um valor novo no instante em que o clock bate. É isso que mantém um computador inteiro no mesmo passo.",
        },
        deeper: {
          en: "A D latch is a mux with feedback: Q = G ? D : Q. Two latches with complementary enables form an edge-triggered (master-slave) flip-flop. Registers built from flip-flops let us break every feedback loop with a clocked element, giving the synchronous single-clock discipline.",
          pt: "Um latch D é um mux com realimentação: Q = G ? D : Q. Dois latches com habilitações complementares formam um flip-flop sensível à borda (mestre-escravo). Registradores de flip-flops quebram todo laço com um elemento sincronizado, dando a disciplina síncrona de um só clock.",
        },
        lab: { level: "flipflop", label: { en: "Build a flip-flop", pt: "Monte um flip-flop" } },
      },
      {
        id: "timing",
        title: { en: "Setup, hold and the speed limit", pt: "Setup, hold e o limite de velocidade" },
        simple: {
          en: "A flip-flop is like a photographer: the subject must stand still a moment before and after the click, or the photo is blurry. Drag the data change below and see when the photo comes out sharp.",
          pt: "Um flip-flop é como um fotógrafo: a pessoa precisa ficar parada um instante antes e depois do clique, senão a foto sai borrada. Arraste a mudança do dado abaixo e veja quando a foto sai nítida.",
        },
        deeper: {
          en: "D must be stable t_SETUP before and t_HOLD after the active edge. For a register-to-register path: t_CLK ≥ t_PD,reg + t_PD,logic + t_SETUP, and t_CD,reg + t_CD,logic ≥ t_HOLD. The first limits clock frequency; the second, if violated, cannot be fixed by slowing the clock.",
          pt: "D precisa estar estável t_SETUP antes e t_HOLD depois da borda ativa. Num caminho registrador-a-registrador: t_CLK ≥ t_PD,reg + t_PD,lógica + t_SETUP, e t_CD,reg + t_CD,lógica ≥ t_HOLD. A primeira limita a frequência; a segunda, se violada, não se resolve desacelerando o clock.",
        },
        widget: "setuphold",
      },
      {
        id: "metastable",
        title: { en: "Metastability", pt: "Metaestabilidade" },
        simple: {
          en: "Balance a pencil on its tip: it will fall, but you can't say when or which way. If a flip-flop's input changes at exactly the wrong moment, it can get stuck 'balanced' like that for a while.",
          pt: "Equilibre um lápis na ponta: ele vai cair, mas você não sabe quando nem para que lado. Se a entrada de um flip-flop muda no momento exato errado, ele pode ficar 'equilibrado' assim por um tempo.",
        },
        deeper: {
          en: "Any bistable element has an unstable equilibrium, and an input sampled during the setup/hold window can leave it there. The probability of still being undecided after time t falls as e^(−t/τ), so synchronisers simply wait (one or two extra flip-flops) to make failures astronomically rare — never impossible.",
          pt: "Todo elemento biestável tem um equilíbrio instável, e uma entrada amostrada dentro da janela de setup/hold pode deixá-lo ali. A probabilidade de ainda estar indeciso após t cai como e^(−t/τ), então sincronizadores apenas esperam (um ou dois flip-flops extras) para tornar falhas astronomicamente raras — nunca impossíveis.",
        },
        widget: "setuphold",
      },
    ],
  },
  {
    id: "fsm",
    code: "L06",
    part: 0,
    status: "ready",
    title: { en: "Finite state machines", pt: "Máquinas de estados finitos", fr: "Machines à états finis" },
    tagline: { en: "Machines that follow a script.", pt: "Máquinas que seguem um roteiro." },
    sections: [
      {
        id: "states",
        title: { en: "State + rules = machine", pt: "Estado + regras = máquina" },
        simple: {
          en: "A vending machine remembers how much money you've put in (its state). Each coin moves it to a new state, and some states give you a snack. Drawing the states as circles and the moves as arrows makes any machine easy to design.",
          pt: "Uma máquina de lanches lembra quanto dinheiro você colocou (seu estado). Cada moeda leva a um novo estado, e alguns estados te dão um lanche. Desenhar os estados como círculos e as mudanças como setas deixa qualquer máquina fácil de projetar.",
        },
        deeper: {
          en: "An FSM is a register holding the state plus combinational logic computing next-state = f(state, input) and output = g(state[, input]). Moore machines output from state only; Mealy machines also from input. With k state bits you get at most 2ᵏ states, so the machine cannot count unboundedly — it is finite.",
          pt: "Uma FSM é um registrador com o estado mais lógica combinacional que calcula próximo = f(estado, entrada) e saída = g(estado[, entrada]). Máquinas de Moore saem só do estado; de Mealy também da entrada. Com k bits de estado há no máximo 2ᵏ estados, então a máquina não conta sem limite — é finita.",
        },
        widget: "fsm",
      },
      {
        id: "counter",
        title: { en: "Your first machine: a counter", pt: "Sua primeira máquina: um contador" },
        simple: {
          en: "A counter is the simplest machine: each tick, go to the next number. Build one from flip-flops in the campaign.",
          pt: "Um contador é a máquina mais simples: a cada tique, vai para o próximo número. Construa um com flip-flops na campanha.",
        },
        deeper: {
          en: "A binary counter's next-state logic is an incrementer: bit i toggles when all lower bits are 1. Program counters, timers and a GPU's raster scanner are counters. Choosing the state encoding (binary, one-hot, Gray) trades flip-flops for logic and glitch behaviour.",
          pt: "A lógica de próximo estado de um contador binário é um incrementador: o bit i inverte quando todos os bits abaixo são 1. Contadores de programa, temporizadores e o varredor de uma GPU são contadores. A codificação dos estados (binária, one-hot, Gray) troca flip-flops por lógica e muda o comportamento de glitches.",
        },
        lab: { level: "counter", label: { en: "Build a 2-bit counter", pt: "Monte um contador de 2 bits" } },
      },
      {
        id: "equiv",
        title: { en: "Fewer states, same behaviour", pt: "Menos estados, mesmo comportamento" },
        simple: {
          en: "If two states always react the same way to everything, they're really the same state. Merging them makes the machine smaller.",
          pt: "Se dois estados sempre reagem igual a tudo, eles são na verdade o mesmo estado. Juntá-los deixa a máquina menor.",
        },
        deeper: {
          en: "States are equivalent if they produce identical outputs and transition to equivalent states for every input. Partition refinement (start by output, split until stable) yields the minimal machine. Two FSMs are behaviourally identical iff their minimised versions are isomorphic.",
          pt: "Estados são equivalentes se produzem saídas idênticas e vão para estados equivalentes em toda entrada. O refinamento de partições (começa pela saída, divide até estabilizar) dá a máquina mínima. Duas FSMs se comportam igual se e só se suas versões minimizadas são isomorfas.",
        },
        lab: { example: "traffic", label: { en: "Open the traffic light", pt: "Abrir o semáforo" } },
      },
    ],
  },
  {
    id: "perf",
    code: "L07",
    part: 0,
    status: "ready",
    title: { en: "Performance", pt: "Desempenho", fr: "Performance" },
    tagline: { en: "Latency, throughput and the art of pipelining.", pt: "Latência, vazão e a arte do pipeline." },
    sections: [
      {
        id: "latency",
        title: { en: "Latency vs throughput", pt: "Latência vs vazão" },
        simple: {
          en: "Washing, drying and folding one load of laundry takes 3 hours (latency). But if you start a new wash as soon as the washer is free, a load finishes every hour (throughput). Pipelines make computers fast the same way.",
          pt: "Lavar, secar e dobrar uma carga de roupa leva 3 horas (latência). Mas se você começa uma nova lavagem assim que a máquina libera, uma carga fica pronta a cada hora (vazão). Pipelines deixam computadores rápidos do mesmo jeito.",
        },
        deeper: {
          en: "Latency is the time for one input to produce its output; throughput is outputs per unit time. A K-stage pipeline has period t_CLK = max(stage delay) + register overhead, throughput 1/t_CLK and latency K·t_CLK. Pipelining raises throughput but never reduces latency.",
          pt: "Latência é o tempo para uma entrada gerar sua saída; vazão é saídas por unidade de tempo. Um pipeline de K estágios tem período t_CLK = max(atraso do estágio) + custo dos registradores, vazão 1/t_CLK e latência K·t_CLK. Pipelines aumentam a vazão, mas nunca reduzem a latência.",
        },
        widget: "pipeline",
      },
      {
        id: "critical",
        title: { en: "The critical path", pt: "O caminho crítico" },
        simple: {
          en: "A team is only as fast as its slowest member. In a circuit, the longest chain of gates sets the speed limit. Open any circuit and click 'Critical path' in the panel on the right to see it glow.",
          pt: "Um time é tão rápido quanto seu membro mais lento. Num circuito, a maior cadeia de portas define o limite de velocidade. Abra qualquer circuito e clique em 'Caminho crítico' no painel à direita para vê-la brilhar.",
        },
        deeper: {
          en: "Static timing analysis computes the longest path through combinational logic between registers. Speeding up non-critical paths does nothing; shortening the critical path by restructuring (balancing trees, retiming registers) does. A ripple-carry adder's critical path is the carry chain.",
          pt: "A análise estática de tempo calcula o caminho mais longo pela lógica combinacional entre registradores. Acelerar caminhos não críticos não adianta; encurtar o crítico reestruturando (árvores balanceadas, retiming) sim. O caminho crítico de um somador ripple-carry é a cadeia do vai-um.",
        },
        lab: { level: "adder4", label: { en: "Build a 4-bit adder, then press M", pt: "Monte um somador de 4 bits e aperte M" } },
      },
    ],
  },
  {
    id: "tradeoffs",
    code: "L08",
    part: 0,
    status: "ready",
    title: { en: "Design tradeoffs", pt: "Compromissos de projeto", fr: "Compromis de conception" },
    tagline: { en: "Faster, smaller, cooler: pick wisely.", pt: "Mais rápido, menor, mais frio: escolha bem." },
    sections: [
      {
        id: "adders",
        title: { en: "Faster adders", pt: "Somadores mais rápidos" },
        simple: {
          en: "Adding big numbers one column at a time is slow because each carry waits for the one before. Clever adders figure out the carries in parallel, using more gates to finish much sooner.",
          pt: "Somar números grandes coluna por coluna é lento porque cada vai-um espera o anterior. Somadores espertos calculam os vai-uns em paralelo, usando mais portas para terminar muito antes.",
        },
        deeper: {
          en: "Define generate gᵢ = aᵢbᵢ and propagate pᵢ = aᵢ⊕bᵢ; then cᵢ₊₁ = gᵢ + pᵢcᵢ. The (g, p) pairs combine associatively, so a parallel-prefix tree (Kogge–Stone, Brent–Kung) computes all carries in O(log N) levels. The price is O(N log N) area and more wiring.",
          pt: "Defina gera gᵢ = aᵢbᵢ e propaga pᵢ = aᵢ⊕bᵢ; então cᵢ₊₁ = gᵢ + pᵢcᵢ. Os pares (g, p) se combinam de forma associativa, então uma árvore de prefixo paralelo (Kogge–Stone, Brent–Kung) calcula todos os vai-uns em O(log N) níveis. O preço é área O(N log N) e mais fiação.",
        },
        widget: "adders",
      },
      {
        id: "power",
        title: { en: "Power is the real limit", pt: "Energia é o verdadeiro limite" },
        simple: {
          en: "Phones need batteries that last and chips can't get too hot. Engineers save energy by running slower, using less voltage, and turning off parts that aren't busy.",
          pt: "Celulares precisam de bateria que dure e chips não podem esquentar demais. Engenheiros economizam energia rodando mais devagar, usando menos tensão e desligando partes ociosas.",
        },
        deeper: {
          en: "Since P ≈ αCV²f and delay grows as V drops, energy per operation falls quadratically with voltage. Two cores at half the frequency and lower voltage can beat one fast core on energy for the same throughput — the reason modern chips, and especially GPUs, are massively parallel.",
          pt: "Como P ≈ αCV²f e o atraso cresce quando V cai, a energia por operação cai quadraticamente com a tensão. Dois núcleos com metade da frequência e tensão menor podem vencer um núcleo rápido em energia para a mesma vazão — por isso chips modernos, e principalmente GPUs, são massivamente paralelos.",
        },
        lab: { example: "gpu", label: { en: "Open the GPU example", pt: "Abrir o exemplo de GPU" } },
      },
    ],
  },

  /* ===================== PART 2 ===================== */
  ...soon(1, "isa", "L09", { en: "Instruction set architectures", pt: "Arquiteturas de conjunto de instruções" }, { en: "The contract between hardware and software: the Beta ISA.", pt: "O contrato entre hardware e software: a ISA Beta." }, { en: "Encode and decode Beta instructions bit by bit.", pt: "Codifique e decodifique instruções Beta bit a bit." }),
  ...soon(1, "asm", "L10", { en: "Assembly language", pt: "Linguagem de montagem" }, { en: "Writing programs the machine can read directly.", pt: "Escrevendo programas que a máquina lê diretamente." }, { en: "An assembler and step-by-step Beta simulator.", pt: "Um montador e um simulador Beta passo a passo." }),
  ...soon(1, "models", "L10b", { en: "Models of computation", pt: "Modelos de computação" }, { en: "FSMs, Turing machines and what can be computed.", pt: "FSMs, máquinas de Turing e o que pode ser computado." }, { en: "A Turing machine you can program.", pt: "Uma máquina de Turing programável." }),
  ...soon(1, "compilers", "L11", { en: "Compilers", pt: "Compiladores" }, { en: "From expressions and loops to instructions.", pt: "De expressões e laços a instruções." }, { en: "Watch a tiny C-like language compile to Beta code.", pt: "Veja uma pequena linguagem tipo C compilar para código Beta." }),
  ...soon(1, "stacks", "L12", { en: "Procedures and stacks", pt: "Procedimentos e pilhas" }, { en: "Calling functions, recursion and the stack.", pt: "Chamadas de função, recursão e a pilha." }, { en: "Visualise stack frames during recursion.", pt: "Visualize quadros de pilha durante a recursão." }),
  ...soon(1, "beta", "L13", { en: "Building the Beta", pt: "Construindo o Beta" }, { en: "A complete 32-bit processor from your own chips.", pt: "Um processador de 32 bits completo com seus próprios chips." }, { en: "Assemble the Beta datapath and run real programs on it.", pt: "Monte o datapath do Beta e rode programas reais nele." }),
  ...soon(1, "memory", "L14", { en: "The memory hierarchy", pt: "A hierarquia de memória" }, { en: "Caches: making slow memory feel fast.", pt: "Caches: fazendo a memória lenta parecer rápida." }, { en: "A cache simulator with hit/miss animations.", pt: "Um simulador de cache com animações de acerto/falha." }),
  ...soon(1, "pipebeta", "L15", { en: "Pipelining the Beta", pt: "Pipeline no Beta" }, { en: "Five instructions in flight: hazards, stalls and bypasses.", pt: "Cinco instruções em voo: hazards, paradas e bypass." }, { en: "A 5-stage pipeline diagram you can step through.", pt: "Um diagrama de pipeline de 5 estágios passo a passo." }),

  /* ===================== PART 3 ===================== */
  ...soon(2, "vm", "L16", { en: "Virtual memory", pt: "Memória virtual" }, { en: "Every program believes it owns all the memory.", pt: "Todo programa acredita ser dono de toda a memória." }, { en: "Page tables and a TLB you can poke.", pt: "Tabelas de página e um TLB para explorar." }),
  ...soon(2, "os", "L17", { en: "Virtualising the processor", pt: "Virtualizando o processador" }, { en: "Operating systems, processes and context switches.", pt: "Sistemas operacionais, processos e trocas de contexto." }, { en: "A mini OS kernel switching between programs.", pt: "Um mini kernel alternando entre programas." }),
  ...soon(2, "io", "L18", { en: "Devices and interrupts", pt: "Dispositivos e interrupções" }, { en: "Keyboards, screens and getting the CPU's attention.", pt: "Teclados, telas e como chamar a atenção da CPU." }, { en: "Wire a keyboard and screen to your CPU.", pt: "Ligue um teclado e uma tela à sua CPU." }),
  ...soon(2, "sync", "L19", { en: "Concurrency and synchronisation", pt: "Concorrência e sincronização" }, { en: "Many workers, one shared resource.", pt: "Muitos trabalhadores, um recurso compartilhado." }, { en: "Race conditions and semaphores you can trigger.", pt: "Condições de corrida e semáforos para provocar." }),
  ...soon(2, "comm", "L20", { en: "System-level communication", pt: "Comunicação no nível do sistema" }, { en: "Buses, networks on chip and protocols.", pt: "Barramentos, redes em chip e protocolos." }, { en: "Build a bus with an arbiter.", pt: "Construa um barramento com árbitro." }),
  ...soon(2, "parallel", "L21", { en: "Parallel processing", pt: "Processamento paralelo" }, { en: "Multicores, caches that agree, and GPUs.", pt: "Multinúcleos, caches coerentes e GPUs." }, { en: "Replicate your ALU into SIMD lanes — your own GPU.", pt: "Replique sua ULA em pistas SIMD — sua própria GPU." }),
];

function soon(part: 1 | 2, id: string, code: string, title: Text, tagline: Text, build: Text): Topic[] {
  return [{ id, code, part, title, tagline, status: "soon", sections: [], build }];
}

export const topicById = (id: string | undefined) => TOPICS.find((t) => t.id === id);
