import type { Text } from "../i18n";

/** Two layers of explanation per level: one a kid can follow, one that would hold up in a university lecture. */
export interface Lesson {
  simple: Text;
  deeper: Text;
}

export const LESSONS: Record<string, Lesson> = {
  wire: {
    simple: {
      en: "A wire carries a signal: 1 means 'on', 0 means 'off'. Whatever goes in one end comes out the other.",
      pt: "Um fio carrega um sinal: 1 quer dizer 'ligado', 0 quer dizer 'desligado'. O que entra numa ponta sai na outra.",
    },
    deeper: {
      en: "Physically, 1 and 0 are voltage ranges (e.g. above 0.7·VDD vs below 0.3·VDD). The gap between them is the noise margin: it's why digital circuits stay correct even when analog voltages wobble. A wire also has resistance and capacitance, so in real chips long wires are slow — often slower than the gates themselves.",
      pt: "Fisicamente, 1 e 0 são faixas de tensão (ex.: acima de 0,7·VDD e abaixo de 0,3·VDD). O espaço entre elas é a margem de ruído: é por isso que circuitos digitais continuam corretos mesmo com a tensão oscilando. Um fio também tem resistência e capacitância, então em chips reais fios longos são lentos — muitas vezes mais lentos que as portas.",
    },
  },
  not: {
    simple: {
      en: "A NAND gate says 'no' only when both inputs say 'yes'. If you plug the same signal into both inputs, it just flips it!",
      pt: "Uma porta NAND diz 'não' só quando as duas entradas dizem 'sim'. Se você ligar o mesmo sinal nas duas entradas, ela simplesmente inverte!",
    },
    deeper: {
      en: "NAND is functionally complete: every Boolean function can be built from it alone. In CMOS a 2-input NAND is 4 transistors (two PMOS in parallel pulling up, two NMOS in series pulling down). Gates are naturally inverting in CMOS, which is why NAND and NOR are cheaper than AND and OR.",
      pt: "NAND é funcionalmente completa: qualquer função booleana pode ser feita só com ela. Em CMOS uma NAND de 2 entradas tem 4 transistores (dois PMOS em paralelo puxando para cima, dois NMOS em série puxando para baixo). Portas CMOS são naturalmente inversoras, por isso NAND e NOR são mais baratas que AND e OR.",
    },
  },
  and: {
    simple: {
      en: "AND is like a door with two locks: it only opens when both keys are turned.",
      pt: "AND é como uma porta com duas fechaduras: só abre quando as duas chaves estão viradas.",
    },
    deeper: {
      en: "AND = NOT(NAND). That's 6 transistors versus NAND's 4 — the extra inverter is the price of a non-inverting gate. Real synthesis tools push inversions around ('bubble pushing') to avoid paying it.",
      pt: "AND = NÃO(NAND). São 6 transistores contra 4 da NAND — o inversor extra é o preço de uma porta não inversora. Ferramentas de síntese reais movem as inversões ('bubble pushing') para não pagar esse custo.",
    },
  },
  or: {
    simple: {
      en: "OR is like a doorbell with two buttons: pressing either one rings it.",
      pt: "OR é como uma campainha com dois botões: apertar qualquer um faz tocar.",
    },
    deeper: {
      en: "De Morgan's laws: (A·B)' = A' + B' and (A + B)' = A'·B'. So A + B = (A'·B')' = NAND(A', B'). De Morgan lets you trade AND for OR by inverting inputs and outputs — the backbone of logic optimisation.",
      pt: "Leis de De Morgan: (A·B)' = A' + B' e (A + B)' = A'·B'. Logo A + B = (A'·B')' = NAND(A', B'). De Morgan permite trocar E por OU invertendo entradas e saídas — a base da otimização lógica.",
    },
  },
  xor: {
    simple: {
      en: "XOR asks 'are these different?'. It's 1 when exactly one input is on. It's how computers add.",
      pt: "XOR pergunta 'são diferentes?'. É 1 quando exatamente uma entrada está ligada. É assim que computadores somam.",
    },
    deeper: {
      en: "The classic 4-NAND XOR shares the middle gate: N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N)). XOR is linear over GF(2), which is why it's everywhere: adders, parity, CRCs, cryptography and GPU hashing.",
      pt: "O XOR clássico com 4 NANDs compartilha a porta do meio: N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N)). XOR é linear em GF(2), por isso está em todo lugar: somadores, paridade, CRC, criptografia e hashing em GPUs.",
    },
  },
  mux: {
    simple: {
      en: "A multiplexer is a railway switch: S decides which train (A or B) gets to continue on the track.",
      pt: "Um multiplexador é um desvio de trilho: S decide qual trem (A ou B) segue em frente.",
    },
    deeper: {
      en: "Y = A·S' + B·S. Any function of n variables can be built from one 2ⁿ:1 mux by putting the truth table on its data inputs — which is exactly how FPGA lookup tables (LUTs) work.",
      pt: "Y = A·S' + B·S. Qualquer função de n variáveis pode ser feita com um mux 2ⁿ:1 colocando a tabela verdade nas entradas de dados — é exatamente assim que as LUTs de FPGAs funcionam.",
    },
  },
  half: {
    simple: {
      en: "In binary, 1 + 1 = 10. The right digit (sum) is XOR, and the carry is AND.",
      pt: "Em binário, 1 + 1 = 10. O dígito da direita (soma) é XOR, e o vai-um é AND.",
    },
    deeper: {
      en: "S = A ⊕ B, C = A·B. A NAND-only half adder takes 5 gates by reusing the XOR's first NAND (NAND(A,B)) and inverting it to get the carry.",
      pt: "S = A ⊕ B, C = A·B. Um meio somador só com NANDs usa 5 portas reaproveitando a primeira NAND do XOR (NAND(A,B)) e invertendo-a para obter o vai-um.",
    },
  },
  full: {
    simple: {
      en: "Adding big numbers works column by column, just like on paper. Each column adds two digits plus the carry from the right.",
      pt: "Somar números grandes funciona coluna por coluna, igual no papel. Cada coluna soma dois dígitos mais o vai-um da direita.",
    },
    deeper: {
      en: "S = A ⊕ B ⊕ Cin, Cout = majority(A, B, Cin) = A·B + Cin·(A ⊕ B). Open the truth table on your circuit — the K-map shows the carry is exactly the majority function.",
      pt: "S = A ⊕ B ⊕ Cin, Cout = maioria(A, B, Cin) = A·B + Cin·(A ⊕ B). Abra a tabela verdade do seu circuito — o mapa de Karnaugh mostra que o vai-um é exatamente a função maioria.",
    },
  },
  adder4: {
    simple: {
      en: "Chain four full adders and the carry 'ripples' from one to the next, like dominoes.",
      pt: "Encadeie quatro somadores completos e o vai-um 'propaga' de um para o outro, como dominós.",
    },
    deeper: {
      en: "A ripple-carry adder's delay grows linearly with width: the carry crosses every bit. Turn on slow motion (M) and watch it. Real CPUs and GPUs use carry-lookahead or prefix adders (Kogge–Stone) to get logarithmic delay at the cost of more gates.",
      pt: "O atraso de um somador ripple-carry cresce linearmente com a largura: o vai-um atravessa todos os bits. Ligue a câmera lenta (M) e veja. CPUs e GPUs reais usam somadores carry-lookahead ou de prefixo (Kogge–Stone) para atraso logarítmico, ao custo de mais portas.",
    },
  },
  latch: {
    simple: {
      en: "Two gates feeding each other can remember! Once set, the loop holds the value by itself.",
      pt: "Duas portas alimentando uma à outra conseguem lembrar! Depois de ativado, o laço segura o valor sozinho.",
    },
    deeper: {
      en: "The cross-coupled pair is bistable: two stable states and one unstable one. If S and R release at the same instant the latch can go metastable — balanced between 0 and 1 for an unbounded time. It's why asynchronous inputs need synchroniser flip-flops.",
      pt: "O par acoplado é biestável: dois estados estáveis e um instável. Se S e R soltarem no mesmo instante o latch pode ficar metaestável — equilibrado entre 0 e 1 por tempo indefinido. É por isso que entradas assíncronas precisam de flip-flops sincronizadores.",
    },
  },
  dlatch: {
    simple: {
      en: "A D latch is a camera with the shutter open: while E is on, Q copies D. When E turns off, the photo is taken.",
      pt: "Um latch D é uma câmera com o obturador aberto: enquanto E está ligado, Q copia D. Quando E desliga, a foto é tirada.",
    },
    deeper: {
      en: "Latches are level-sensitive ('transparent'). Building a pipeline from them is tricky because data can race through several stages during one enable pulse — the motivation for edge-triggered flip-flops.",
      pt: "Latches são sensíveis a nível ('transparentes'). Montar um pipeline com eles é difícil porque o dado pode atravessar vários estágios num único pulso de habilitação — a motivação para flip-flops sensíveis à borda.",
    },
  },
  flipflop: {
    simple: {
      en: "A flip-flop only listens at the exact moment the clock goes up. That's how all parts of a computer stay in step.",
      pt: "Um flip-flop só escuta no instante em que o clock sobe. É assim que todas as partes de um computador andam no mesmo passo.",
    },
    deeper: {
      en: "Master–slave: the master is open while CLK=0, the slave while CLK=1, so data moves exactly once per rising edge. D must be stable for a setup time before the edge and a hold time after. Clock period ≥ clk→Q + critical path + setup — click 'Critical path' in the inspector to see yours.",
      pt: "Mestre–escravo: o mestre fica aberto com CLK=0, o escravo com CLK=1, então o dado anda exatamente uma vez por borda de subida. D precisa estar estável um tempo de setup antes da borda e um tempo de hold depois. Período do clock ≥ clk→Q + caminho crítico + setup — clique em 'Caminho crítico' no inspetor para ver o seu.",
    },
  },
  counter: {
    simple: {
      en: "Put memory and logic in a loop with a clock and you get a machine that moves through steps on its own.",
      pt: "Coloque memória e lógica em um laço com um clock e você tem uma máquina que avança por passos sozinha.",
    },
    deeper: {
      en: "This is a finite-state machine: next_state = f(state, inputs), registered on each edge. Every processor is an FSM — a very big one. The program counter in a CPU and the raster scanner in a GPU are counters just like this.",
      pt: "Isto é uma máquina de estados finitos: próximo_estado = f(estado, entradas), registrado a cada borda. Todo processador é uma FSM — uma bem grande. O contador de programa de uma CPU e o varredor de uma GPU são contadores iguais a este.",
    },
  },
  checker: {
    simple: {
      en: "A screen is a grid of pixels. A shader is a tiny rule that decides each pixel's colour from where it is.",
      pt: "Uma tela é uma grade de pixels. Um shader é uma pequena regra que decide a cor de cada pixel a partir de onde ele está.",
    },
    deeper: {
      en: "GPUs run the same shader on thousands of pixels in parallel (SIMT). Because each pixel's result depends only on its own (x, y), the work is 'embarrassingly parallel' — replicate the circuit and you get more pixels per clock.",
      pt: "GPUs rodam o mesmo shader em milhares de pixels em paralelo (SIMT). Como o resultado de cada pixel depende só do seu próprio (x, y), o trabalho é 'trivialmente paralelo' — replique o circuito e você ganha mais pixels por clock.",
    },
  },
  blend: {
    simple: {
      en: "To halve a binary number, slide every digit one place to the right — no maths needed, just wires.",
      pt: "Para dividir um número binário por dois, deslize cada dígito uma casa para a direita — sem contas, só fios.",
    },
    deeper: {
      en: "Shifts by a constant are free in hardware. Keeping the adder's carry as the new top bit avoids overflow: that's a 5-bit intermediate result. Real GPUs do colour blending in fixed point exactly like this, often with rounding (add 1 before shifting).",
      pt: "Deslocamentos por constante são de graça em hardware. Usar o vai-um do somador como novo bit mais alto evita overflow: é um resultado intermediário de 5 bits. GPUs reais fazem mistura de cores em ponto fixo assim, muitas vezes com arredondamento (soma 1 antes de deslocar).",
    },
  },
  alu: {
    simple: {
      en: "An ALU is a calculator with a menu. It computes every answer at once and OP picks which one comes out.",
      pt: "Uma ULA é uma calculadora com cardápio. Ela calcula todas as respostas de uma vez e OP escolhe qual sai.",
    },
    deeper: {
      en: "Computing all results in parallel and selecting with a mux trades area for speed. Add a register file and a program counter, decode instructions into OP, and you have a CPU. Copy that datapath many times, share one instruction stream between the copies, and you have a GPU core.",
      pt: "Calcular todos os resultados em paralelo e escolher com um mux troca área por velocidade. Adicione um banco de registradores e um contador de programa, decodifique instruções em OP e você tem uma CPU. Copie esse datapath várias vezes, compartilhe um fluxo de instruções entre as cópias e você tem um núcleo de GPU.",
    },
  },
};
