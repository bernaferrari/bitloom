/** Locale overlays for Gate-1 quiz / exam prompts. */
import type { LocaleId } from "./i18n";

const PT: Record<string, string> = {
  "prac.xor_tt": "Escreva a tabela verdade de Y = A XOR B numa linha (AB→Y para 00,01,10,11).",
  "prac.demorgan": "Aplique De Morgan: reescreva NOT(A OR B) só com AND/NOT.",
  "prac.cmos_and": "Por que um único estágio CMOS estático não implementa um AND não-inversor?",
  "prac.nmh": "Defina noise margin high em termos de VOH e VIH.",
  "prac.setup": "Em uma frase, o que o tempo de setup exige dos dados em relação à borda do clock?",
  "prac.contam": "Contamination delay vs propagation delay — qual limita o hold time?",
  "prac.seq_detect":
    "Por que uma tabela verdade combinacional não basta para um detector de sequência?",
  "prac.mux_bool": "MUX 2:1: escreva Y em termos de S, A, B (Booleano).",
  "hold.q1.01":
    "HELD-OUT: Uma função F é não-inversora. Argumente se um único estágio CMOS estático complementar pode implementar F. Se não, dê uma estratégia correta.",
  "hold.q1.02":
    "HELD-OUT: Minimize Y = A·B + A·B·C + A·¬B com álgebra booleana. Mostre os passos principais.",
  "hold.q1.03":
    "HELD-OUT: Módulo M1: VOL=0.4, VOH=4.4. Módulo M2: VIL=0.8, VIH=3.5. M1 pode dirigir M2? Cite as desigualdades.",
  "hold.q1.04":
    "HELD-OUT: Um flip-flop tem t_setup=80ps, t_hold=30ps, t_clk-q=50ps. Atraso do path lógico 200–400ps. Qual o período mínimo? Hold é violado se t_cd=20ps?",
  "hold.q1.05":
    "HELD-OUT: Detecte a sequência 10 num stream serial (Mealy). Quantos estados? Por que não dá só com lógica combinacional?",
  "hold.q1.06":
    "HELD-OUT: Implemente MUX 2:1 só com NANDs (esboço booleano). Quantos NANDs de 2 entradas no mínimo?",
  "hold.q1.07": "HELD-OUT: Prove ou refute: A + A·B = A. Nomeie a identidade.",
  "hold.q1.08":
    "HELD-OUT: NAND2 CMOS estático — quantos NFETs e PFETs? Pull-down em série ou paralelo?",
  "hold.path.width01":
    "HELD-OUT (width): Você tem ALU de 4 bits correta (OP seleciona ADD/XOR). O que deve permanecer idêntico ao escalar para 8 bits?",
  "hold.path.width02":
    "HELD-OUT (regfile): Regfile 4×1-bit usa SEL1:0, WE, CLK, D→Q. Um aluno liga Q combinacional a partir de D. O que quebra?",
  "hold.path.struct01":
    "HELD-OUT (datapath): No single-cycle, o target de branch é calculado em EX mas o PC deve atualizar para o próximo fetch no mesmo ciclo. O que isso implica para o caminho crítico?",
  "hold.path.struct02":
    "HELD-OUT (handshake): Produtor afirma valid com dados; consumidor desafirma ready por dois ciclos. Por quantos ciclos os dados devem permanecer estáveis?",
  "hold.path.pipe01":
    "HELD-OUT (hazard): lw x1,0(x2); sub x5,x1,x6 com forwarding completo EX→EX e MEM→EX. Ainda precisa de bolha? Por quê?",
  "hold.path.cpi01":
    "HELD-OUT (CPI): CPI ideal=1. 10% das instruções são load-use com um stall. CPI aproximado. Nomeie uma mitigação além de stall.",
  "prac.nand_cmos":
    "Para NAND2 CMOS estático: os nMOS estão em série ou paralelo? Quando Y é puxado para baixo?",
  "prac.mux_expr":
    "Escreva Y de um mux 2:1 como expressão booleana em A, B, S (S escolhe B quando 1).",
  "prac.hold": "Em uma frase, o que o hold time exige dos dados depois da borda do clock?",
  "prac.mealy_moore": "Contraste saídas Mealy vs Moore em uma frase cada (do que dependem?).",
  "prac.vol": "Defina noise margin low em termos de VIL e VOL.",
  "prac.majority": "Escreva majority(A,B,C) como soma de produtos (três termos produto).",
  "prac.period":
    "Período mínimo ≈ t_clk-q + t_logic + t_setup. Se forem 40, 200, 80 ps, qual é Tmin?",
  "path.alu_bit": "ALU de 1 bit: escreva Y quando OP seleciona A⊕B vs repasse-B.",
  "path.tmin": "Enuncie a desigualdade do período mínimo de clock com t_clk-q, t_pdmax, t_setup.",
  "path.hold_fast":
    "Falha de hold: o caminho está rápido ou lento demais? Qual atraso ajuda o hold?",
  "path.load_use": "Hazard load-use: quais estágios conflitam e qual é um fix?",
  "path.rv_fetch": "Por que o fetch RV32I fica simples comparado ao x86?",
  "path.mealy_moore": "Mealy vs Moore: qual pode reagir à entrada no mesmo ciclo na saída?",
  "path.onehot2": "One-hot OK=W0⊕W1 no Dispositivo Vivo — nomeie encoding legal exclusivo.",
  "path.jk2": "JK toggle T=J∧K no Dispositivo Vivo — nomeie quando ambos altos armam toggle.",
  "path.sr2": "SR proibido BAD=S∧R no Dispositivo Vivo — nomeie por que ambos altos e ilegal.",
  "path.toggle2": "T enable EN=T∧CLK no Dispositivo Vivo — nomeie hold vs toggle na borda.",
  "path.traffic2":
    "Walk no semaforo WALK=BTN∧GREEN no Dispositivo Vivo — nomeie grant seguro de travessia.",
  "path.mutex2": "Grant de mutex GNT=REQ∧FREE no Dispositivo Vivo — nomeie dono exclusivo unico.",
  "path.mux21": "Monte a equação de um mux 2:1 Y(S,A,B).",
  "path.sop2":
    "Cobertura SOP COVER=TERM0∨TERM1 no Dispositivo Vivo — nomeie como qualquer termo produto cobre o on-set.",
  "path.pos2":
    "Hold POS HOLD=CLAUSE0∧CLAUSE1 no Dispositivo Vivo — nomeie por que toda clausula soma deve segurar.",
  "path.prime2":
    "Primo essencial ESS=PRIME∧UNIQUE no Dispositivo Vivo — nomeie quando um implicante primo e essencial.",
  "path.cov3":
    "Cobertura total FULL=ON∧COVERED no Dispositivo Vivo — nomeie o que cobertura completa do on-set exige.",
  "path.nand4":
    "NAND ambos Y=¬(A∧B) no Dispositivo Vivo — nomeie quando Y e baixo e por que NAND e universal.",
  "path.nor4":
    "NOR qualquer Y=¬(A∨B) no Dispositivo Vivo — nomeie quando Y e alto e por que NOR e universal.",
  "path.dist3":
    "Distribui expande EXP=A∧(B∨C) no Dispositivo Vivo — nomeie AND-sobre-OR e o fator reverso.",
  "path.compl3": "Push complemento PUSH=¬A∨¬B no Dispositivo Vivo — nomeie push DeMorgan pelo AND.",
  "path.cpi_data":
    "CPI subiu no pipe5 load-use — hazard de dados ou de controle em primeiro lugar?",
  "path.nand_series":
    "NAND2 CMOS estático: nMOS em série ou paralelo? Quando a saída é forçada a low?",
  "path.nmos2":
    "nMOS pull-down PD=G∧EN no Dispositivo Vivo — nomeie quando o nFET conduz strong-0.",
  "path.pmos2": "pMOS pull-up PU=G∧EN no Dispositivo Vivo — nomeie quando o pFET conduz strong-1.",
  "path.pass2": "Pass enable Y=EN∧D no Dispositivo Vivo — nomeie pass habilitado e highs fracos.",
  "path.ratio2":
    "Ratioed OK=PD∧PU no Dispositivo Vivo — nomeie quando pull-down vence pull-up fraco.",
  "path.aoi2":
    "AOI enable Y=AND∧OR no Dispositivo Vivo — nomeie densidade de gate complexo vs estagios.",
  "path.oai2": "OAI enable Y=OR∧AND no Dispositivo Vivo — nomeie dual do empacotamento AOI.",
  "path.tg2":
    "TG pass Y=EN∧D no Dispositivo Vivo — nomeie pass full-swing com gates complementares.",
  "path.keeper2": "Keeper HOLD=DRV∧WEAK no Dispositivo Vivo — nomeie drive forte com retain fraco.",
  "path.majority": "Majority(A,B,C) em SOP — nomeie os três termos produto.",
  "path.two_flop":
    "Por que um sincronizador de dois flops reduz risco de metaestabilidade na fronteira de domínio?",
  "path.one_hot": "Por que multi-hot é ilegal para saídas one-hot de semáforo?",
  "hold.q1.abs01":
    "HELD-OUT (níveis): Driver VOH=2.4V, carga VIH=2.0V, VOL=0.4V, VIL=0.8V. Calcule NMH e NML. A composição é legal? Uma frase por quê.",
  "hold.q1.fsm01":
    "HELD-OUT (FSM): Uma trava de porta só fica OPEN após a sequência 1,0,1 em K (Mealy). Por que um circuito só combinacional não implementa isso, e que elemento mínimo de memória você adiciona?",
  "hold.q1.cmos01":
    "HELD-OUT (CMOS): Descreva em palavras a rede nMOS/pMOS de um NOR de 2 entradas. Quando a saída é puxada para high? Por que pMOS em série no pull-up?",
  "hold.q1.seq01":
    "HELD-OUT (timing): FF t_clk-q=50ps, t_setup=40ps, lógica t_pdmax=180ps, t_cd=25ps, t_hold=30ps. (1) Período mínimo? (2) Hold é seguro? Uma frase cada.",
  "hold.q1.comb01":
    "HELD-OUT (combo): Uma fatia de ALU de 1 bit calcula Y = OP ? B : (A⊕B). Escreva Y como expressão booleana em A,B,OP. Cite um bug se OP ficar flutuando.",
  "hold.path.time01":
    "HELD-OUT (timing de pipe): Pipe de 5 estágios com t_clk-q=40ps, t_setup=30ps, pior lógica de estágio 200ps. Ignorando skew, período mínimo? Se um estágio para 350ps, o que acontece com Tmin?",
  "hold.q1.bool01":
    "HELD-OUT (bool): Aplique De Morgan para reescrever NOT(A AND (NOT B OR C)) só com OR/NOT (ou só AND/NOT). Mostre um passo intermediário.",
  "prac.mux_alu": "ALU de 1 bit: escreva expressão booleana para Y = OP ? (A OR B) : (A XOR B).",
  "prac.fulladd": "Somador completo: expresse Sum e Cout em A,B,Cin (portas ou ⊕/majority).",
  "prac.onehot":
    "Por que multi-hot é ilegal na codificação one-hot de semáforo? Cite um check seguro.",
  "hold.q1.abs02":
    "HELD-OUT (inválido): Um nó está em 1.2V com VOL=0.5V, VIL=0.8V, VIH=2.0V, VOH=2.4V. É 0 válido, 1 válido ou inválido? O que um gate restaurador deve fazer no próximo estágio?",
  "hold.path.ctrl01":
    "HELD-OUT (controle): Num pipe de 5 estágios, um branch tomado resolve em EX. Quais instruções mais jovens devem ser flushed, e por que delay slot é desnecessário se você squash em IF/ID?",
  "hold.path.cache01":
    "HELD-OUT (cache): Cache direct-mapped: o que se compara num lookup (tag), por que bit valid, e o que deve acontecer num miss antes da CPU receber a palavra?",
  "hold.path.tlb01":
    "HELD-OUT (VM): Num TLB miss que acerta na page table, o que se recarrega no TLB, e por que a CPU não pode usar os bits do endereço virtual diretamente como índice físico da DRAM?",
  "hold.path.exc01":
    "HELD-OUT (exceção): Um syscall faz trap para o kernel. Nomeie o PC que deve ser salvo, de onde vem o endereço do handler, e uma razão para não retomar só com jump sem restaurar privilégio.",
  "hold.q1.fsm02":
    "HELD-OUT (encode FSM): Contraste encode binário vs one-hot para FSM de 4 estados: contagem de flip-flops e complexidade da lógica de próximo estado em uma frase cada.",
  "hold.path.multi01":
    "HELD-OUT (multicycle): Em relação ao single-cycle, por que multicycle pode reutilizar uma ALU entre passos, e o que o CPI tipicamente faz se cada instrução leva 3–5 ciclos sem pipeline?",
  "hold.path.bus01":
    "HELD-OUT (bus): Dois masters pedem o mesmo bus. Nomeie uma política de arbitragem justa e o que o perdedor deve fazer com a transação até o grant.",
  "hold.path.coh01":
    "HELD-OUT (coerência): Em cache write-back, por que dois cores podem discordar do valor de uma linha sem protocolo de coerência, e nomeie um estado MESI de posse exclusive clean.",
  "hold.path.bpred01":
    "HELD-OUT (predict): Um preditor de branch saturante de 2 bits erra a saída de um loop. Que ação do pipeline recupera, e por que um pipe mais longo torna mispredicts mais caros?",
  "hold.path.rob01":
    "HELD-OUT (OOO): O que um reorder buffer faz commit em ordem de programa, e por que um load mal especulado não pode escrever o register file arquitetural antes do retirement?",
  "hold.path.dram01":
    "HELD-OUT (DRAM): Por que células DRAM precisam de refresh, e nomeie um parâmetro de timing que cresce ao abrir uma nova row (não acesso de coluna na row aberta).",
  "hold.q1.seq02":
    "HELD-OUT (skew): Skew de +30ps em direção à borda de launch encurta o ciclo disponível. Se t_clk-q+t_pd+t_setup era 280ps com skew zero, qual o novo bound de período mínimo (ignore hold)?",
  "hold.path.atom01":
    "HELD-OUT (atômicos): LL/SC (ou LR/SC) implementa um loop compare-and-swap. Por que o store-conditional deve falhar se outro core escreveu a linha entre LL e SC?",
  "hold.q1.comb02":
    "HELD-OUT (prioridade): Num encoder de prioridade de 4 entradas com I3 mais prioritário, quando V (valid) é 0, e qual é Y se só I1 e I0 são 1?",
  "hold.path.pwr01":
    "HELD-OUT (power): Clock gating para toggles em flops ociosos. Cite um risco se o enable para glitchy perto da borda do clock, e por que gating não remove leakage como power gating.",
  "hold.path.wa01":
    "HELD-OUT (write de cache): Contraste write-through vs write-back num store hit, e o que write-allocate faz num store miss antes (ou em vez) de só atualizar a memória.",
  "hold.path.ecc01":
    "HELD-OUT (ECC): SECDED corrige erro de 1 bit e detecta de 2 bits. Por que um double error detectado mas não corrigível costuma forçar machine check em vez de corrupção silenciosa?",
  "hold.path.noc01":
    "HELD-OUT (NoC): Numa mesh on-chip, cite um risco de deadlock de roteamento e uma razão para canal virtual com créditos ajudar throughput sob contenção.",
  "hold.path.simd01":
    "HELD-OUT (SIMD): Uma unidade SIMD de 128 bits faz quatro adds de 32 bits em lockstep. Cite uma razão pela qual divergência/packing ainda limita o speedup vs quatro ALUs escalares, e por que a largura de lane multiplica o custo do datapath.",
  "hold.path.pref01":
    "HELD-OUT (prefetch): Prefetch de stride em hardware esconde latência de DRAM em streams sequenciais. Cite um risco de poluição quando o padrão é aleatório, e por que software prefetch precisa ser oportuno em relação ao load de demanda.",
  "hold.path.cdc01":
    "HELD-OUT (CDC): Cruzar um controle de 1 bit para outro domínio de clock usa sincronizador de 2 flops. Por que isso sozinho não basta para um ponteiro multi-bit gray-coded, e que falha os ponteiros gray de um async FIFO evitam?",
  "hold.path.axi01":
    "HELD-OUT (AXI): No AXI4, valid deve permanecer até o handshake ready. Por que baixar valid cedo corrompe a transferência, e o que ready baixo significa para o master?",
  "hold.path.jtag01":
    "HELD-OUT (DFT): Boundary-scan (JTAG) desloca uma cadeia para observar/controlar pinos sem bed-of-nails. Nomeie os quatro sinais TAP obrigatórios e por que um stuck-at profundo na lógica combinacional ainda pode precisar de scan interno (não só boundary).",
  "hold.path.hold01":
    "HELD-OUT (hold): Hold falha quando o dado corre rápido demais após a mesma borda de lançamento. Se t_hold é 40ps e t_clk-q(min)+t_pd(min) é 25ps com skew zero, qual o conserto mínimo de margem de hold (atraso ou direção de skew), e por que só alongar o período do clock não resolve hold?",
  "prac.cmos_ratio":
    "Caminho CMOS ratioed: a saída subindo de um NAND2 luta por PMOS em série. Por que a borda de subida costuma ser mais lenta que um inversor comparável, e que alavanca de sizing ajuda sem quebrar muito a razão DC?",
  "prac.vih_voh":
    "Um driver garante VOH = 2,7 V. A carga precisa de VIH = 2,4 V. Qual é NMH, e por que a composição é ilegal se um segundo gate só garante VOH = 2,2 V no mesmo VIH?",
  "hold.path.cla01":
    "HELD-OUT (CLA): O atraso do carry ripple cresce com a largura. Nomeie a ideia generate/propagate que deixa o CLA calcular carry de grupo mais rápido, e uma razão do CLA ainda custar mais gates que um somador ripple simples.",
  "hold.path.mo01":
    "HELD-OUT (ordem de memória): Um store buffer pode deixar o core ver a própria store antes da visibilidade global. Por que isso quebra um handshake ingênuo de spinlock que outro core observa, e o que uma fence / store release garante aqui?",
  "hold.path.iommu01":
    "HELD-OUT (IOMMU): Um motor DMA de dispositivo usa endereços virtuais de I/O. Por que a tradução/proteção da IOMMU importa para segurança multi-tenant, e o que falha se um dispositivo malicioso puder fazer DMA na DRAM física sem ela?",
  "hold.path.pll01":
    "HELD-OUT (PLL): Um PLL multiplica ref de 100 MHz para clock de core 1 GHz. Cite risco de lock/incerteza se o divisor de feedback estiver errado, e por que ainda precisa de sincronizador de reset após lock antes de liberar o domínio do core.",
  "hold.path.virtio01":
    "HELD-OUT (virtio/MSI): Virtio usa rings compartilhados e notificações ao guest. Por que um caminho de interrupção MSI/MSI-X (ou similar) é preferível a polling puro para latência, e o que o driver ainda deve fazer após a IRQ antes de reclamar descritores used?",
  "hold.path.booth01":
    "HELD-OUT (multiply): Booth/produtos parciais codificados reduzem linhas de soma vs multiply AND-array ingênuo. Cite uma razão do caminho crítico ainda poder ser o CPA final, e que divisão de estágio de pipeline é comum num multiplicador de CPU.",
  "hold.path.wdog01":
    "HELD-OUT (watchdog/RAS): Um watchdog de hardware precisa de kick do software saudável. Por que o caminho de kick deve ser independente do scheduler do OS ao recuperar um core travado, e qual o risco de timeout curto demais num loop de controle real-time?",
  "hold.path.pcie01":
    "HELD-OUT (PCIe/QoS): PCIe usa créditos e traffic classes ordered/unordered. Cite uma razão do caminho de write posted diferir de um read non-posted na latência de completion, e como knobs de traffic-class/QoS podem impedir um stream DMA bulk de matar mensagens latency-critical de fome.",
  "hold.path.numa01":
    "HELD-OUT (NUMA): Num sistema de dois sockets, latência de DRAM remota é maior que local. Por que uma thread no socket errado pode matar bandwidth mesmo com LLC grande, e o que first-touch allocation tenta garantir?",
  "hold.path.dvfs01":
    "HELD-OUT (DVFS): Dynamic voltage/frequency scaling baixa V/f sob carga leve. Cite um risco de timing quando a frequência sobe antes da tensão assentar, e por que thermal throttling ainda pode cortar f mesmo se o OS pediu turbo.",
  "hold.path.rh01":
    "HELD-OUT (Rowhammer): ACTIVATE repetido numa linha de DRAM pode flipar bits vizinhos. Cite uma mitigação (ex. target row refresh / TRR, ECC ou refresh maior), e por que ECC sozinho pode não parar um padrão hammer multi-bit determinado.",
  "hold.path.amba01":
    "HELD-OUT (AMBA): APB é barramento simples de periférico; AHB/AXI miram mais desempenho. Por que APB costuma ficar atrás de uma bridge para acesso CSR, e que diferença de handshake facilita fechar timing vs uma porta manager AXI completa?",
  "hold.path.wall01":
    "HELD-OUT (Wallace): Uma árvore de Wallace comprime produtos parciais com camadas CSA antes do CPA final. Por que isso corta a profundidade CSA vs multiply em array, e o que ainda limita o atraso do último estágio?",
  "hold.path.shoot01":
    "HELD-OUT (TLB shootdown): Depois de atualizar a page table, cores remotos podem cachear traduções velhas. Por que um IPI/shootdown (ou invalidate equivalente) é necessário, e o que falha se você liberar o frame antes do shootdown completar?",
  "hold.path.wc01":
    "HELD-OUT (write combining): Buffers WC coalescem stores para MMIO de device ou memória WC. Cite uma razão para fence/instrução serializing antes de outro agente observar o payload final, e um modo de falha se o buffer drenar parcialmente.",
  "hold.path.irq01":
    "HELD-OUT (latência de IRQ): Latência de interrupção é o tempo da asserção até trabalho útil no handler. Cite uma razão de pipeline/microarch para um core OOO profundo esticar esse caminho, e por que mask/priority ainda pode perder deadline mesmo com latência média ok.",
  "hold.path.bod01":
    "HELD-OUT (brown-out): Um detector BOD dispara quando Vdd cai. Por que tratar estado SRAM/FF em voo como suspeito após um glitch near-brown-out, e qual um passo seguro de recuperação antes de confiar de novo nos registradores de controle?",
  "hold.path.ssb01":
    "HELD-OUT (SSB): Speculative store bypass pode deixar um load mais jovem ler um valor que uma store mais velha ainda especulativa pode escrever. Por que isso é um canal estilo spectre, e o que uma mitigação SSBD / barrier força a máquina a fazer?",
  "hold.path.lb01":
    "HELD-OUT (load buffer): Loads podem ir out-of-order para um load buffer. Cite uma razão para uma memory-order violation (load jovem antes de store mais velha no mesmo endereço) forçar squash do pipeline, e o que a máquina reexecuta.",
  "hold.path.shift01":
    "HELD-OUT (barrel shift): Um barrel shifter logarítmico usa estágios mux para distâncias potência de dois. Por que o atraso é ~log2(width) níveis de mux e não linear, e o que o arithmetic right-shift deve replicar que o logical não faz?",
  "hold.path.melt01":
    "HELD-OUT (Meltdown/L1TF): Execução transitória pode deixar estado microarch dependente de segredo (ex. timing de cache) mesmo se a falta arquitetural mata o load. Cite uma razão para um load de user em espaço kernel ainda treinar um canal encoberto, e uma classe de mitigação software/hardware.",
  "hold.path.retp01":
    "HELD-OUT (retpoline): Retpoline desvia branches indiretos por uma sequência de return controlada para limitar poisoning especulativo do BTB. Por que isso enfraquece alguns gadgets Spectre-v2, e que custo de desempenho resta em indirect calls quentes?",
  "hold.path.mmu01":
    "HELD-OUT (MMU): Um page fault em mapping ausente faz trap para o kernel. Nomeie a mudança de privilégio que deve ocorrer, e por que o par PC/endereço faulting deve ser salvo antes do handler retomar ou matar o processo.",
  "hold.path.spv101":
    "HELD-OUT (Spectre-v1): Um bounds check mal previsto pode deixar um load especulativo indexar um array fora do range e deixar pegadas na cache. Cite um harden de software (ex. mask/fence após o check) e por que só consertar o caminho arquitetural não basta.",
  "hold.path.asid01":
    "HELD-OUT (ASID/PCID): Entradas TLB com tag (ASID/PCID) evitam flush total no context switch. Por que um shootdown ainda deve mirar o ASID certo após unmap, e o que falha se dois processos compartilharem uma entrada tagged velha?",
  "hold.path.pop01":
    "HELD-OUT (popcount): Population count pode ser árvore SWAR de somadores ou unidade dedicada. Por que uma árvore balanceada é preferível a cadeia linear em vetores largos, e cite um uso em código branch-heavy (ex. cardinalidade de bitset).",
  "hold.path.cet01":
    "HELD-OUT (CET/shadow stack): Uma shadow stack guarda return addresses que a CPU confere no RET. Por que isso para muitas cadeias ROP mesmo com a stack principal gravável, e o que ainda exige CFI para gadgets de borda forward (indirect call)?",
  "hold.path.ibrs01":
    "HELD-OUT (IBRS/STIBP): Modos de especulação restrita de branch indireto limitam poisoning de BTB entre contextos. Cite uma ameaça que miram (ex. sibling-thread ou kernel/user) e uma razão de ainda custarem throughput em código com muitos indirect branches.",
  "hold.path.clz01":
    "HELD-OUT (CLZ/priority): Count-leading-zeros pode alimentar priority encoder / caminho de normalize. Por que uma árvore hierárquica find-first-one é preferível em palavras largas, e cite um uso FP ou inteiro (normalize / early-out de divisão).",
  "hold.path.cxl01":
    "HELD-OUT (CXL): CXL.mem pode anexar memória com semântica load/store sobre um link estilo PCIe. Cite uma diferença de coerência/latência vs DIMMs DRAM locais, e por que o software ainda pode tratar tiers CXL como NUMA-like.",
  "hold.path.hbm01":
    "HELD-OUT (HBM): Stacks HBM oferecem alta banda perto do die mas capacidade limitada. Por que acessos aleatórios finos podem subutilizar HBM vs streams sequenciais/estilo GPU, e o que isso implica para tiling/blocking?",
  "hold.path.ptp01":
    "HELD-OUT (PTP/1588): Precision Time Protocol alinha clocks na rede. Cite uma razão para timestamping ficar perto do PHY/MAC, e o que uma correção de residence-time num switch melhora.",
  "hold.path.ucie01":
    "HELD-OUT (UCIe/chiplet): Links die-to-die carregam flits entre chiplets. Cite uma razão para packaging avançado ainda precisar de lanes de redundância/reparo, e o que um caminho longer-reach/retimer faz com a latência vs short-reach on-package.",
  "hold.path.enc01":
    "HELD-OUT (enclave): Um enclave de hardware sela código/dados do OS rico. Cite um ataque que o threat model ainda permite (ex. side channel / controlled-channel), e por que attestation importa antes de uma parte remota confiar na saída do enclave.",
  "hold.path.tm01":
    "HELD-OUT (HTM/RTM): Memória transacional em hardware pode fazer commit atômico de uma região ou abortar. Cite uma razão para abort de capacidade/conflito forçar fallback, e por que nesting/I/O dentro da transação é restrito.",
  "hold.path.cheri01":
    "HELD-OUT (CHERI): Hardware de capability marca bounds/permissões em ponteiros. Por que um cast de inteiro forjado para ponteiro falha sem tag válida, e que classe de bug de spatial safety isso para vs endereços 64-bit puros?",
  "hold.path.rowb01":
    "HELD-OUT (row buffer): Hits numa row DRAM aberta são baratos; bank conflict fecha/reabre outra row. Por que tráfego aleatório pode thrashar o row buffer, e o que a page policy (open vs closed page) troca?",
  "hold.path.serdes01":
    "HELD-OUT (SerDes): Links seriais de alta velocidade recuperam clock do stream de dados. Cite uma razão para equalization/CTLE-DFE em alto baud, e o que uma camada CRC/FEC protege que um eye diagram perfeito sozinho não garante.",
  "hold.path.scrub01":
    "HELD-OUT (scrub): Scrub ECC em background percorre DRAM para corrigir soft errors antes de acumular. Por que scrub importa mais com capacidade maior, e qual um custo se a banda de scrub roubar do tráfego de demanda?",
  "hold.path.aba01":
    "HELD-OUT (ABA): Um loop CAS lock-free pode sofrer ABA se um nó para freed e realocado no mesmo endereço. Cite uma mitigação (ex. hazard pointers / epoch GC / tagged pointers), e por que um CAS puro no ponteiro não basta.",
  "hold.path.crc01":
    "HELD-OUT (CRC): CRC é resto polinomial sobre um stream de bits. Por que um CRC bem escolhido pega burst errors melhor que parity simples, e o que o folding LFSR incremental/hardware permite num link streaming?",
  "hold.path.color01":
    "HELD-OUT (cache coloring): Page coloring do OS alinha páginas físicas para reduzir conflict misses em caches grandes. Por que duas páginas quentes podem thrashar um set se mapeiam nos mesmos bits de índice, e o que coloring restringe na alocação?",
  "hold.path.nmi01":
    "HELD-OUT (NMI/SMI): Caminhos NMI/SMI ignoram máscaras comuns de interrupção. Cite um uso firmware/RAS que precisa disso, e por que uma latência longa de SMI ainda pode quebrar deadlines real-time mesmo com o caminho IRQ do OS afinado.",
  "hold.path.gddr01":
    "HELD-OUT (GDDR): GDDR troca mais banda por pino e latência mais frouxa vs DDR para streams de gráficos/AI. Por que GDDR é mau default para pointer-chasing latency-critical de CPU, e que padrão de acesso ainda encaixa bem?",
  "hold.path.lfsr01":
    "HELD-OUT (LFSR): Um linear-feedback shift register gera sequências pseudo-aleatórias longas com estado minúsculo. Cite um uso BIST/ATPG ou scrambling de link, e por que um conjunto de taps ruim pode colapsar o período.",
  "hold.path.scan01":
    "HELD-OUT (scan/BIST): Full-scan DFT costura flops em cadeias de shift para ATPG. Cite uma razão do scan subir cobertura vs padrões funcionais sozinhos, e um custo (área, timing ou power) que designers orçam para scan enable/shift.",
  "hold.path.pgate01":
    "HELD-OUT (power gating): Uma power island pode cortar leakage desligando Vdd de blocos ociosos. Cite um requisito de retention/isolation na borda da island, e por que a latência de wake-up importa em workloads interativos.",
  "hold.path.vq01":
    "HELD-OUT (virtqueue): Virtqueues virtio são rings de descritores compartilhados com o device. Por que updates de índices available/used precisam de barreira de memória, e o que falha se o driver reusar um descritor ainda owned pelo device?",
  "hold.path.mbist01":
    "HELD-OUT (MBIST): Memory BIST roda algoritmos march em SRAMs no teste. Cite uma classe de fault que march mira (ex. stuck-at / transition / coupling), e por que BIST at-speed pega defeitos que scan lento sozinho perde.",
  "hold.path.wp01":
    "HELD-OUT (watchpoint): Watchpoints de hardware fazem trap em load/store numa faixa de endereço. Por que isso é mais barato que single-step para heisenbugs, e que limite força fallback de software com demasiados watches armados?",
  "hold.path.cred01":
    "HELD-OUT (credit loop): Flow control por créditos rastreia buffers livres no receptor. Por que perder um update de crédito pode deadlockar um canal, e como recovery end-to-end vs link-level difere em complexidade?",
  "hold.path.hol01":
    "HELD-OUT (HOL): Head-of-line blocking trava a fila inteira atrás de um pacote preso. Cite uma razão para virtual channels / VOQs mitigarem HOL, e o que ainda limita throughput se a porta de saída para o gargalo real.",
  "hold.path.ct01":
    "HELD-OUT (cut-through): Cut-through começa a encaminhar antes do frame inteiro chegar; store-and-forward espera o CRC. Cite um ganho de latência do cut-through e um risco de propagar erro vs store-and-forward.",
  "hold.path.iddq01":
    "HELD-OUT (IDDQ/LBIST): IDDQ observa corrente quiescente por bridging; LBIST roda geradores on-chip. Cite uma classe de defeito que IDDQ marca e stuck-at ATPG pode perder, e uma razão do leakage em nanômetros complicar limiares IDDQ.",
  "hold.path.wh01":
    "HELD-OUT (wormhole): Wormhole pipelines flits entre routers sem bufferizar o pacote inteiro. Cite um ganho de latência vs store-and-forward de pacotes, e um risco de deadlock se dependências de buffer formarem ciclo.",
  "hold.path.xy01":
    "HELD-OUT (XY/turn model): Roteamento XY por dimensão numa mesh é deadlock-free sob certas proibições de curva. Por que banir algumas curvas quebra dependência cíclica de canal, e quando roteamento adaptativo ainda precisa de escape VCs?",
  "hold.path.tb01":
    "HELD-OUT (token bucket): Um shaper token-bucket limita taxa média e tamanho de burst. O que os tokens representam, e por que o shaper sozinho não garante baixa latência se o link downstream estiver oversubscribed?",
  "hold.path.rdma01":
    "HELD-OUT (RDMA/RoCE): RDMA deixa a NIC escrever memória remota com CPU mínima. Cite uma razão para ainda existir completion queue / doorbell, e o que falha se o RNIC postar num MR stale depois do app desregistrar a memória.",
  "hold.path.ecmp01":
    "HELD-OUT (ECMP): Equal-cost multipath espalha fluxos em links paralelos por hash. Cite uma razão do spray per-packet reordenar TCP de forma ruim, e por que elephant flows ainda podem congestionar um único path hasheado.",
  "hold.path.opt01":
    "HELD-OUT (optical/SerDes reach): Links ópticos estendem o reach além do SerDes de cobre mas adicionam latência E/O e DSP. Cite uma razão de retimers/DSP subirem latência, e que trade-off de FEC aparece quando alvos de BER apertam em baud maior.",
  "hold.path.pfc01":
    "HELD-OUT (PFC/ECN): Priority Flow Control pausa uma prioridade lossless; ECN marca congestão. Cite um risco HOL/propagação de pause do PFC, e por que ECN+CC end-to-end costuma ser preferido em RoCE quando links lossy são aceitáveis.",
  "hold.path.gray01":
    "HELD-OUT (Gray): Código Gray muda um bit entre valores adjacentes. Por que isso reduz glitches em contadores/ponteiros amostrados async, e onde ponteiros Gray aparecem em FIFOs dual-clock?",
  "hold.path.therm01":
    "HELD-OUT (thermometer): Códigos termômetro acendem os primeiros k fios para o valor k. Cite um uso em flash-ADC / pot digital, e por que um bubble error precisa de correção antes da codificação binária.",
  "hold.path.pfx01":
    "HELD-OUT (prefix adder): Árvores prefix Brent–Kung/Kogge–Stone calculam generate/propagate em paralelo. Cite um tradeoff área/fio de um prefix denso (ex. KS) vs árvore mais esparsa (ex. BK), e o que ainda limita o estágio final de XOR da soma.",
  "hold.path.ohot01":
    "HELD-OUT (one-hot): Codificação one-hot de estado usa um flip-flop por estado. Cite um benefício de velocidade/decode vs encoding binário, e um custo que cresce com o número de estados.",
  "hold.path.val01":
    "HELD-OUT (Valiant): Roteamento Valiant balanceado manda tráfego via intermediário aleatório antes do destino. Cite um benefício de espalhar congestão em padrões adversariais, e um custo de latência vs rotas XY mínimas.",
  "hold.path.mcp01":
    "HELD-OUT (multicycle/false path): Uma exceção multicycle relaxa setup para N ciclos; false path é excluído do timing. Cite um risco de abusar de false_path, e o que ainda precisa valer nas bordas launch/capture de um multicycle verdadeiro.",
  "hold.path.ars01":
    "HELD-OUT (async reset): Reset assíncrono assertado async muitas vezes deve ser deassertado de forma síncrona. Por que release async arrisca falhas recovery/removal, e o que uma cadeia sincronizadora de reset garante no deassert?",
  "hold.path.glmx01":
    "HELD-OUT (glitch-free mux): Trocar clocks com um mux ingênuo pode glitchar. Cite uma razão para considerar ambos os clocks na mudança de select, e o que um clock mux glitch-free / integrated clock gate garante vs um mux de dados comum.",
  "hold.path.usk01":
    "HELD-OUT (useful skew): Atrasar de propósito uma borda de clock pode emprestar tempo a um caminho de dados lento. Cite um ganho de setup com capture tarde, e um risco de hold que você deve rechecar depois de inserir esse skew.",
  "hold.path.ocv01":
    "HELD-OUT (OCV/CRPR): On-chip variation derata delays; CRPR credita pessimismo de caminho comum na rede de clock. Por que ignorar CRPR over-constrain timing, e o que OCV protege que STA nominal perde?",
  "hold.path.gclk01":
    "HELD-OUT (generated clock): Uma saída dividida/PLL é declarada generated clock no SDC. Cite uma razão das tools precisarem da relação com a source, e o que set_clock_groups / grouping async implica para caminhos entre clocks não relacionados.",
  "hold.path.tom01":
    "HELD-OUT (Tomasulo): Reservation stations rastreiam operandos por tag até um resultado broadcast no CDB. Cite uma razão do register renaming (ou tag rename) parar hazards WAR/WAW, e o que ainda força stall quando uma dependência RAW verdadeira ainda não foi produzida.",
  "hold.path.scb01":
    "HELD-OUT (scoreboard): Um scoreboard central rastreia quais unidades funcionais e registradores estão busy. Cite uma diferença vs Tomasulo (sem tags/CDB distribuídos), e um hazard que o scoreboard ainda não remove sem stall.",
  "hold.path.ren01":
    "HELD-OUT (rename): Physical register files mapeiam nomes arquiteturais para regs físicos livres. Por que uma free list cheia faz stall de rename/dispatch, e o que o retirement libera quando uma entrada do ROB faz commit?",
  "hold.path.prec01":
    "HELD-OUT (precise exception): Uma interrupção precisa parece como se todas as instruções mais velhas completaram e nenhuma mais jovem. Por que ROB/commit in-order ajuda, e o que falha no restart se um store já escreveu memória antes da op com fault?",
  "hold.path.lsq01":
    "HELD-OUT (LSQ): Uma load-store queue ordena ops de memória e pode fazer forward de um store mais velho. Cite uma razão de endereços de store desconhecidos forçarem o load a esperar ou especular, e o que um replay de memory-order violation corrige.",
  "hold.path.ras01":
    "HELD-OUT (RAS): Uma return-address stack prevê returns de função separado do BTB. Cite uma razão de calls aninhados precisarem de estrutura de pilha, e o que a recovery de mispredict deve fazer com a RAS em calls/returns de wrong-path.",
  "hold.path.uop01":
    "HELD-OUT (uop cache): Uma cache de micro-ops decodificadas pode contornar o decoder legado em caminhos quentes. Cite uma razão de um miss ainda custar bubbles no front-end, e o que acontece com a capacidade quando macro-ops x86 expandem para muitas uops.",
  "hold.path.decw01":
    "HELD-OUT (decode/issue width): Uma máquina 4-wide pode renomear/issuar até quatro ops independentes por ciclo. Cite um limite estrutural que ainda cap IPC abaixo de 4, e por que cadeias dependentes não preenchem a largura.",
  "hold.path.wsel01":
    "HELD-OUT (wake/select): A lógica de issue acorda consumidores quando a tag do resultado casa, depois seleciona ops ready sob limites de FU. Cite uma razão do fanout de wake-up ser caro, e o que o select deve fazer quando há mais ops ready do que portas de issue.",
  "hold.path.x86d01":
    "HELD-OUT (x86 decode): x86 de comprimento variável precisa de length-decode antes do decode paralelo. Cite uma razão de um branch taken no meio do fetch block desperdiçar banda de decode, e o que macro-fusion pode fazer com pares cmp/jcc.",
  "hold.path.ftw01":
    "HELD-OUT (fetch width): Fetch pode puxar 16–32B por ciclo e ainda assim passar fome no rename. Cite um limitador de front-end (miss de I-cache, branch, decode), e por que maior fetch width não sobe IPC automaticamente.",
  "hold.path.lsd01":
    "HELD-OUT (LSD): Um loop-stream detector pode replay de um loop pequeno decodificado de um buffer sem re-fetch. Cite uma condição que desqualifica um loop (ex. muitas uops / call taken), e que benefício de power/front-end o LSD busca.",
  "hold.path.hv01":
    "HELD-OUT (Harvard/von Neumann): Harvard clássico separa memórias de instrução e dados; von Neumann compartilha uma. Cite um benefício de banda do Harvard em MCUs embutidos, e uma simplicidade de software do espaço de endereços unificado von Neumann.",
  "hold.path.end01":
    "HELD-OUT (endian/align): Little-endian guarda o byte menos significativo no endereço mais baixo. Cite um bug de interoperabilidade ao misturar endianness na rede, e por que loads multi-byte unaligned podem trapar ou ficar lentos.",
  "hold.path.abi01":
    "HELD-OUT (ABI/stack): Uma calling convention define quais regs são caller-/callee-saved e como passam args. Cite uma razão de uma leaf function pular save de alguns regs, e o que um stack frame deve preservar para return correto.",
  "hold.path.fxp01":
    "HELD-OUT (fixed-point): Qm.n fixed-point mantém um ponto binário implícito. Cite uma razão de multiply precisar de intermediário mais largo antes de rescalar, e o que cast saturante faz vs wrap no overflow.",
  "hold.path.rte01":
    "HELD-OUT (IEEE round-to-even): Round-ties-to-even é o modo IEEE-754 padrão. Cite um viés estatístico que evita vs always-round-away, e uma razão de subnormals estenderem underflow gradual perto de zero.",
  "hold.path.sat01":
    "HELD-OUT (saturating arithmetic): Caminhos DSP costumam clamp no overflow em vez de wrap. Cite um artefato de áudio/sinal que wrap causa, e como um somador saturante difere de add two's-complement modular.",
  "hold.path.meso01":
    "HELD-OUT (clock relationship): Domínios mesochronous compartilham frequência mas não fase; plesiochronous são quase iguais com drift. Cite um método seguro de transferência mesochronous, e por que um único FF não é sincronizador async confiável.",
  "hold.path.mtbf01":
    "HELD-OUT (MTBF): Um sincronizador 2-FF multiplica o mean-time-between-failure para metastabilidade. Cite de que o MTBF depende (clock, data rate, tau), e uma razão de escolher 3º FF ou async FIFO em crossings mais rápidos/arriscados.",
  "hold.path.nv01":
    "HELD-OUT (NVDIMM/wear): Memória persistente mistura load/store estilo DRAM com não-volatilidade. Cite um hazard de software (torn write / ordering) após perda de energia, e por que wear-leveling e media management diferem do refresh de DRAM commodity.",
  "hold.path.inj01":
    "HELD-OUT (injection limit): Endpoints que injetam sem limite podem congestionar um NoC. Cite um throttle de injeção (crédito/token/rate limit), e por que injeção ilimitada prejudica throughput justo sob hotspots.",
  "hold.path.esc01":
    "HELD-OUT (escape path): Roteamento adaptativo precisa de escape livre de deadlock. Cite uma ideia de turn-model (west-first / negative-first / north-last), e por que um VC ou subnetwork de escape deve permanecer acíclico.",
  "hold.path.csl01":
    "HELD-OUT (carry-select): Carry-select pré-computa soma para Cin=0 e Cin=1 e depois faz mux. Cite um custo de área vs ripple, e quando carry-skip/select ganha de um ripple lento em largura média.",
  "hold.path.hc01":
    "HELD-OUT (Han-Carlson): Han-Carlson é um prefix adder esparso entre Kogge-Stone e Brent-Kung. Cite um benefício de wiring/área vs Kogge-Stone completo, e um tradeoff de latência vs Brent-Kung.",
  "hold.path.rns01":
    "HELD-OUT (RNS): Sistemas de números residuais representam inteiros por resíduos mod módulos coprimos. Cite um benefício de aritmética paralela, e uma operação cara (compare/divisão/detect overflow) que precisa converter de volta.",
  "hold.path.qos01":
    "HELD-OUT (NoC QoS): Preempção por prioridade pode cortar latência de flits urgentes mas arrisca starvation. Cite um mecanismo de fairness (aging/WRR), e por que uma classe de VC separada é comum para tráfego QoS.",
  "hold.path.stl01":
    "HELD-OUT (store-to-load): Um load mais jovem pode fazer forward de um store mais velho no LSQ quando endereços batem. Cite uma razão de endereços de store desconhecidos forçarem buffers/replay de load, e o que memory-dependence prediction tenta evitar.",
  "hold.path.hyb01":
    "HELD-OUT (hybrid branch): Preditores tournament/hybrid combinam históricos local e global; perceptrons pesam históricos longos. Cite um modo de falha do histórico global puro, e por que um chooser ou confidence ajuda.",
  "hold.path.mmio01":
    "HELD-OUT (MMIO vs PMIO): Memory-mapped I/O coloca registradores de device no espaço de endereços físicos; port-mapped usa espaço de I/O separado. Cite uma conveniência de programação do MMIO, e uma razão de acessos MMIO uncached/ordered importarem para device drivers.",
  "hold.path.vpred01":
    "HELD-OUT (value prediction): Predizer resultados de load/ALU pode remover esperas RAW com alta confiança. Cite um custo de recovery no mispredict, e por que value prediction é mais rara em cores de produção do que branch prediction.",
  "hold.path.sg01":
    "HELD-OUT (scatter-gather DMA): Listas SG deixam um device fazer DMA de páginas não contíguas numa cadeia. Cite um benefício vs forçar bounce buffer contíguo, e por que um IOMMU ainda importa para acesso SG do device.",
  "hold.path.coal01":
    "HELD-OUT (interrupt coalescing): NICs agrupam completions antes de interromper a CPU. Cite um benefício de throughput sob alta taxa de pacotes, e um downside de latência para mensagens pequenas ou caminhos real-time.",
  "hold.path.ird01":
    "HELD-OUT (IR drop / aging): IR drop baixa o Vdd local sob switching simultâneo; NBTI/PBTI deslocam threshold ao longo da vida. Cite um efeito de timing do IR drop no setup, e uma razão de margens de aging aparecerem no signoff STA.",
  "hold.path.dcd01":
    "HELD-OUT (duty-cycle distortion): Um clock que não é 50/50 encolhe um meio-ciclo. Cite uma classe de path prejudicada por fase high curta, e como duty-cycle correction ou feedback de PLL ajuda.",
  "hold.path.way01":
    "HELD-OUT (way prediction): Caches set-associative podem predizer qual way dá hit antes do compare completo de tag. Cite um benefício de energia no predict correto, e o que acontece no way-mispredict antes de usar o dado.",
  "hold.path.em01":
    "HELD-OUT (electromigration): Alta densidade de corrente no metal pode criar voids ou hillocks ao longo da vida. Cite um knob de design (largura/contagem de via/limite de corrente), e por que EM é signoff de reliability junto com IR drop.",
  "hold.path.prefhw01":
    "HELD-OUT (hardware prefetcher): Prefetchers stream/stride treinam em padrões de miss e puxam linhas cedo. Cite um risco de bandwidth/poluição por over-prefetch, e por que limites de page/TLB restringem até onde o prefetcher deve ir.",
  "hold.path.trc01":
    "HELD-OUT (trace cache): Um trace cache guarda sequências de uops decodificadas ao longo de paths preditos. Cite um benefício de banda de fetch vs re-decodificar x86 cada vez, e uma razão de traces quebrarem em branches taken ou limites de capacidade.",
  "hold.path.csa01":
    "HELD-OUT (CSA tree): Árvores carry-save comprimem muitos partial products antes de um CPA final. Cite uma razão de CSA evitar propagate completo de carry em cada linha, e o que ainda precisa de carry-propagate adder no fim.",
  "hold.path.csum01":
    "HELD-OUT (conditional-sum): Somadores conditional-sum pré-computam somas de bloco para ambos carries e selecionam. Cite uma similaridade com carry-select, e uma razão do custo de wiring/mux crescer com blocos mais largos.",
  "hold.path.rbs01":
    "HELD-OUT (redundant binary): Conjuntos de dígitos redundantes permitem adição carry-free em tempo constante por dígito. Cite um custo de conversão de volta a two's-complement, e uma unidade aritmética que se beneficia (ex. multiplier CSA).",
  "hold.path.jit01":
    "HELD-OUT (clock jitter): Period jitter encolhe o ciclo útil; jitter cycle-to-cycle afeta paths curtos diferente dos longos. Cite um risco de setup por period jitter positivo, e um risco de hold quando a borda de launch chega cedo em relação à de capture.",
  "hold.path.boothr01":
    "HELD-OUT (Booth recoding): Modified Booth recodifica bits do multiplicador para cortar linhas de partial product (ex. radix-4). Cite um benefício de contagem de linhas vs array AND ingênuo, e um custo de hardware (recoder + múltiplos com sinal como −2A).",
  "hold.path.roof01":
    "HELD-OUT (roofline): Roofline plota performance atingível vs intensidade operacional (flops/byte). Cite o que é o teto horizontal (peak compute), o que é a diagonal (memory bandwidth), e uma forma de mover um kernel para a direita (mais flops por byte / reuso de cache).",
  "hold.path.dir01":
    "HELD-OUT (directory coherence): Diretórios rastreiam sharers em vez de broadcast de cada snoop. Cite um benefício de escalabilidade vs barramentos snoopy, e um custo (memória de diretório / latência de indireção).",
  "hold.path.fsh01":
    "HELD-OUT (false sharing): Dois cores escrevem campos diferentes na mesma cache line e fazem thrash de coerência. Cite um fix de software (padding/align), e por que a line — não o campo — é o grânulo de coerência.",
  "hold.path.simt01":
    "HELD-OUT (SIMT/warps): GPUs rodam warps/wavefronts em lockstep SIMT. Cite um custo de divergência quando threads tomam branches diferentes, e uma razão de memory coalescing importar para loads do warp.",
  "hold.path.sys01":
    "HELD-OUT (systolic array): Arrays sistólicos fazem pipeline de dados por uma grade de PEs (ex. matrix multiply / tensor cores). Cite um benefício de reuso de dados vs recarregar da memória a cada MAC, e um desafio de mapeamento (tiling/shape).",
  "hold.path.flit01":
    "HELD-OUT (flit/phit): Pacotes costumam ser divididos em flits; phits são unidades físicas de transferência no link. Cite uma razão de routers wormhole encaminharem flits antes do pacote inteiro chegar, e o que um head flit deve carregar para roteamento.",
  "hold.path.vct01":
    "HELD-OUT (cut-through vs SAF): Store-and-forward espera o pacote completo; virtual cut-through pode encaminhar após o header se o próximo buffer couber o pacote. Cite um benefício de latência do cut-through, e uma diferença de ocupação de buffer vs wormhole puro.",
  "hold.path.dor01":
    "HELD-OUT (dimension-order routing): DOR/XY percorre dimensões numa ordem fixa e é livre de deadlock em meshes sem turns que fechem ciclos. Cite um limite de adaptividade vs roteamento fully adaptive, e por que turn models ainda importam ao adicionar escape paths.",
  "hold.path.tso01":
    "HELD-OUT (TSO vs RMO): TSO permite reorder store→load mas mantém ordem store→store; RMO mais fraco precisa de mais fences. Cite um fence que um driver pode precisar em RMO para MMIO de device, e por que programas x86 costumam omitir fences explícitos de load/store.",
  "hold.path.dadda01":
    "HELD-OUT (Dadda vs Wallace): Ambos usam árvores CSA para reduzir partial products; Dadda mantém um schedule de redução mais raso. Cite um ângulo de custo de hardware (contagem de compressors) e o que ainda termina o multiply (CPA final).",
  "hold.path.bw01":
    "HELD-OUT (Baugh-Wooley): Baugh-Wooley forma um array multiply signed two's-complement com sinais de partial product sob medida. Cite uma razão de signed×signed precisar de termos diferentes do array AND unsigned, e onde a redução CSA ainda se aplica.",
  "hold.path.ra01":
    "HELD-OUT (release/acquire): Release stores publicam writes anteriores; acquire loads sincronizam com um release correspondente. Cite um uso num par unlock/lock de mutex, e por que loads/stores plain em ISAs fracas não bastam.",
  "hold.path.sc01":
    "HELD-OUT (seq-cst): Atomics sequentially consistent aparecem numa única ordem global. Cite um custo vs release/acquire (fences mais fortes / menos reorder), e uma razão de bibliotecas ainda exporem ordens mais fracas.",
  "hold.path.arr01":
    "HELD-OUT (array multiplier): Um array unsigned simples faz AND do multiplicando por cada bit do multiplicador e depois soma rows deslocadas. Cite um drawback de área/delay vs Booth+CSA trees, e por que ainda é um bom baseline de ensino.",
  "prac.tso_fence":
    "Em uma frase: que comportamento store→load o TSO permite mantendo ainda a ordem store→store?",
  "prac.false_share":
    "Por que duas threads escrevendo campos diferentes de um struct podem thrashar performance, e cite um fix.",
  "prac.flit_head": "O que um head flit wormhole carrega que body flits costumam não carregar?",
  "prac.roofline":
    "Num plot roofline, o que representam o teto horizontal e a linha diagonal de bandwidth?",
  "prac.simt_div": "Por que divergência de branch prejudica um warp de GPU sob SIMT?",
  "prac.directory":
    "Cite uma razão de escalabilidade de diretórios vencerem snoops broadcast em multicores grandes.",
  "prac.release_acq": "Num mutex, qual lado costuma ser release vs acquire, e por quê?",
  "prac.stl_forward": "Quando um load mais jovem pode fazer forward de um store mais velho no LSQ?",
  "prac.way_pred": "Que benefício de energia a way prediction de cache busca num predict correto?",
  "prac.dor_xy":
    "Por que o roteamento dimension-order (XY) é livre de deadlock numa mesh 2D sem turns ilegais?",
  "prac.mmio": "Por que MMIO de device pode precisar de acessos uncached ou ordered num driver?",
  "hold.path.fence01":
    "HELD-OUT (x86 fences): LFENCE ordena loads, SFENCE ordena stores, MFENCE ordena ambos. Cite um caso em que um driver ainda precisa de MFENCE/op locked no x86 TSO-like, e por que ISAs mais fracas precisam de mais fences explícitas para o mesmo algoritmo.",
  "hold.path.dark01":
    "HELD-OUT (dark silicon / power wall): Limites de densidade de potência significam que nem todos os transistores podem switchar na frequência máxima ao mesmo tempo. Cite uma consequência (dark silicon / dim cores), e uma mitigação (DVFS, especialização, power gating).",
  "hold.path.cg01":
    "HELD-OUT (clock gating): Células AND/ICG param clocks de flops ociosos para cortar potência dinâmica. Cite um risco de timing/higiene de enable (enables com glitch), e como clock gating integrado ou enables baseados em latch reduzem esse risco.",
  "prac.dark_si": "Em uma frase, o que é dark silicon e cite uma mitigação.",
  "prac.mfence": "O que o MFENCE ordena que o LFENCE sozinho não ordena?",
  "hold.path.amd01":
    "HELD-OUT (Amdahl): Speedup é limitado pela fração serial: 1 / ((1−p) + p/s). Cite o que acontece quando o speedup paralelo s→∞, e uma razão da lei de Gustafson ser mais otimista para problemas que escalam.",
  "hold.path.lit01":
    "HELD-OUT (Little's law): L = λW relaciona ocupação média, taxa de chegada e tempo no sistema. Cite um uso em NoC/fila (buffers in flight), e o que quebra se o sistema para instável (λ acima da capacidade de serviço).",
  "hold.path.bub01":
    "HELD-OUT (pipeline bubble): Um bubble é um slot nop inserido por um hazard. Cite uma causa (load-use / mispredict / structural), e uma técnica que remove bubbles sem mudar a ISA (forwarding / prediction / dual-issue).",
  "prac.amdahl":
    "Enuncie em palavras a ideia da fórmula de speedup de Amdahl (fração serial limita o ganho).",
  "prac.bubble": "Cite um hazard de pipeline que insere um bubble e um fix.",
  "hold.path.qm01":
    "HELD-OUT (Quine–McCluskey): Minimização tabular encontra prime implicants e depois uma cobertura mínima. Cite um limite de escalabilidade vs K-maps, e o que é um prime implicant numa frase.",
  "hold.path.s1h01":
    "HELD-OUT (static-1 hazard): Um static-1 hazard faz glitch 1→0→1 quando uma entrada muda embora a função devesse ficar 1. Cite um fix de cobertura (termo consensus), e por que factoring multinível pode reintroduzir hazards.",
  "hold.path.oe01":
    "HELD-OUT (odd-even turn model): Odd-even restringe quais turns são permitidos em colunas ímpares vs pares para manter o grafo de dependência de canais acíclico. Cite um benefício vs XY puro (mais adaptatividade), e por que alguns turns devem permanecer proibidos.",
  "prac.static1": "O que é um static-1 hazard numa frase, e cite um fix de cobertura.",
  "prac.oddeven": "Por que o turn model odd-even proíbe alguns turns numa mesh?",
  "hold.path.smin01":
    "HELD-OUT (state minimization): Estados equivalentes têm saídas idênticas e transitam para estados equivalentes. Cite uma ferramenta (implication chart), e uma razão de menos estados cortarem contagem de FF e lógica de next-state.",
  "hold.path.race01":
    "HELD-OUT (critical race): Em FSMs async fundamental-mode, uma critical race faz o próximo estado depender de qual bit de estado flipa primeiro. Cite uma abordagem de encoding segura (one-hot / adjacência gray), e por que mudanças multi-bit simultâneas são perigosas sem hazards cobertos.",
  "hold.path.mesi01":
    "HELD-OUT (MESI/MOESI): MESI rastreia Modified/Exclusive/Shared/Invalid; MOESI adiciona Owned para dirty sharing. Cite uma transação de barramento que move Shared→Invalid, e um benefício de Owned vs forçar writeback antes de compartilhar.",
  "prac.mesi": "Nomeie os quatro estados MESI e um evento que invalida uma line Shared.",
  "prac.state_min": "Quando dois estados de FSM podem ser fundidos, numa frase?",
  "hold.path.dom01":
    "HELD-OUT (domino/dynamic): Lógica domino pré-carrega e depois avalia um stack nMOS com foot; um keeper combate leakage. Cite um risco de charge-sharing no evaluate, e por que um keeper pMOS fraco costuma ser adicionado no nó dinâmico.",
  "hold.path.pn01":
    "HELD-OUT (pseudo-nMOS): Lógica ratioed usa um pull-up pMOS fraco sempre on contra uma rede pull-down nMOS. Cite um apelo de área/velocidade vs CMOS complementar, e um drawback de potência estática quando a saída está low.",
  "hold.path.mm01":
    "HELD-OUT (Mealy vs Moore): Saídas Moore dependem só do estado; saídas Mealy podem depender de estado e entradas. Cite um benefício de latência de Mealy, e uma razão de saídas Moore costumarem ser mais seguras contra glitch nas fronteiras de estado.",
  "prac.domino": "Cite um risco do evaluate dinâmico/domino e um papel do keeper.",
  "hold.q1.cmos02":
    "HELD-OUT: Por que um NAND CMOS complementar usa nMOS em série e pMOS em paralelo? Enuncie a condição de pull-down para Y=0.",
  "hold.q1.bool02":
    "HELD-OUT: Aplique De Morgan para reescrever ¬(A·(B+C)) só com OR/NOT ou só com AND/NOT. Mostre a forma.",
  "hold.q1.abs03":
    "HELD-OUT: Defina noise margin low (NML) usando VOL e VIL. O que um NML positivo garante entre estágios?",
  "hold.q1.seq03":
    "HELD-OUT: Hold time falha quando o dado muda cedo demais após a borda de captura. Cite uma causa de circuito (short path / clock skew) e um fix.",
  "hold.q1.fsm03":
    "HELD-OUT: Contraste saídas Mealy vs Moore numa frase cada. Qual pode mudar sem transição de estado?",
  "hold.q1.comb03":
    "HELD-OUT: Um static-1 hazard pode glitchar uma saída que deveria ficar 1. Nomeie o fix de cobertura (termo consensus/overlap) em palavras.",
  "hold.path.inc01":
    "HELD-OUT (inclusive vs exclusive): L2 inclusive mantém um superset das lines L1; exclusive prefere não duplicar. Cite um benefício de snoop/filter da inclusion, e uma razão de capacidade para escolher hierarquias exclusive.",
  "hold.path.vtc01":
    "HELD-OUT (VTC regeneration): A VTC de um inversor restoring cruza os pontos de unity-gain para regenerar níveis lógicos válidos. Cite o que a condição de slope unity-gain significa, e por que estágios em cascata restauram entradas mid-level ruidosas em direção aos rails.",
  "prac.writeback":
    "Write-back vs write-through: qual atrasa writes DRAM até eviction, e por que isso pode cortar tráfego?",
  "prac.vtc":
    "O que a VTC de um inversor restoring faz com uma entrada mid-level ruidosa após estágios em cascata?",
  "hold.path.vic01":
    "HELD-OUT (victim/NUCA): Uma victim cache guarda lines evicted recentemente para pegar conflict misses; NUCA coloca banks a latências diferentes on-chip. Cite um caso de conflict-miss que victims ajudam, e uma razão de banks NUCA próximos terem menor latência que banks distantes.",
  "hold.path.leak01":
    "HELD-OUT (subthreshold leakage): Mesmo 'off', MOSFETs conduzem corrente subthreshold que cresce quando Vt cai e a temperatura sobe. Cite uma implicação de potência em nós avançados, e um knob de design (sabor de Vt / stacking / power gating).",
  "hold.path.body01":
    "HELD-OUT (body effect): Aumentar o reverse bias source-body aumenta |Vt| (body effect). Cite um caso de stack em série em que body effect atrasa o device de cima, e por que body ties SOI/finFET diferem do bulk CMOS.",
  "prac.victim": "Que problema uma victim cache ataca após uma eviction de L1?",
  "prac.leakage":
    "Cite uma razão de a leakage subthreshold crescer em nós avançados e uma mitigação.",
  "hold.path.le01":
    "HELD-OUT (logical effort): Logical effort g captura o drive intrínseco da porta vs inversor; electrical effort h é C_out/C_in; branching effort b é fanout off-path. Cite a ideia de stage effort f=ghb, e por que stage effort igual costuma minimizar delay ao longo de um path.",
  "hold.path.elm01":
    "HELD-OUT (Elmore delay): Elmore aproxima delay de árvore RC como soma R_i * C_downstream. Cite uma razão de ser pessimista/simples para interconnect, e o que acontece com o delay quando você bufferiza um fio longo em segmentos mais curtos.",
  "prac.logical_effort": "Em logical effort, o que são g, h e o stage effort f em linhas gerais?",
  "prac.valiant":
    "Que fase extra o roteamento Valiant adiciona, e por que isso pode ajudar no balanceamento de carga?",
  "hold.path.dibl01":
    "HELD-OUT (DIBL / velocity sat): Drain-induced barrier lowering reduz Vt em Vds alto; velocity saturation limita corrente em campos laterais altos. Cite uma implicação de leakage/Vt de canal curto do DIBL, e uma razão de Ids não escalar linearmente com overdrive quando a velocidade satura.",
  "hold.path.skw01":
    "HELD-OUT (skewed-associative): Caches skewed-associative usam funções de hash diferentes por way para lines conflitantes mapearem diferente entre ways. Cite um benefício de conflict-miss vs hash set-assoc padrão, e um custo (mux/hash extra).",
  "hold.path.sbuf01":
    "HELD-OUT (store buffer): Stores costumam ficar num store buffer antes de ficar globalmente visíveis; loads mais jovens podem fazer forward (load-hit-store) ou stall. Cite um comportamento visível em TSO que isso habilita, e uma razão de um load precisar snoopar o store buffer antes de confiar no dado da cache.",
  "prac.dibl": "O que o DIBL faz com Vt em Vds alto em MOSFETs de canal curto?",
  "prac.store_buf":
    "Por que um load mais jovem deve checar o store buffer antes de usar o dado da cache?",
  "hold.path.fo401":
    "HELD-OUT (FO4): FO4 é o delay de um inversor dirigindo quatro cópias idênticas — unidade de delay normalizada por processo. Cite um uso ao comparar microarquiteturas entre nós, e por que uma cadeia de inversores fanout-of-4 é alvo comum de sizing em logical effort.",
  "hold.path.pulse01":
    "HELD-OUT (pulse latch / time borrow): Um pulsed latch fica transparente por um pulso curto, permitindo time borrowing entre ciclos. Cite um risco de hold vs flops edge, e uma razão de o borrowing ajudar a absorver estágios combinacionais desbalanceados.",
  "hold.path.src01":
    "HELD-OUT (source routing): Source routing embute o path (sequência de portas) no pacote; table routing faz lookup em cada hop. Cite um benefício de simplicidade do switch no source routing, e um drawback de escalabilidade em redes dinâmicas grandes.",
  "prac.fo4": "O que é delay FO4 e por que arquitetos o usam entre nós de processo?",
  "prac.time_borrow": "O que é time borrowing com um pulsed latch, numa frase?",
  "hold.path.mil01":
    "HELD-OUT (Miller capacitance): Cgd aparece multiplicada pelo ganho de tensão durante o switching (efeito Miller), carregando mais o driver no meio da transição. Cite uma implicação de delay para uma cadeia de inversores CMOS, e uma razão de importar mais em estágios de alto ganho.",
  "hold.path.msff01":
    "HELD-OUT (master-slave FF): Um flop edge-triggered costuma ser dois latches (master+slave) com transparência oposta. Cite por que isso gera comportamento de borda, e uma vantagem de hold vs um latch de pulso longo único.",
  "hold.path.vm01":
    "HELD-OUT (virtual memory walk): Um TLB miss faz walk nas page tables (multi-nível) para traduzir VA→PA. Cite uma razão de tables multi-nível economizarem memória vs uma table flat única, e o que o OS deve atualizar num context switch além dos regs de propósito geral.",
  "prac.miller": "O que é o efeito Miller sobre Cgd durante a transição de uma porta?",
  "prac.page_walk": "O que acontece num TLB miss antes do load/store poder completar?",
  "hold.path.kmap01":
    "HELD-OUT (K-map): Mapas de Karnaugh agrupam minterms adjacentes (adjacência Gray) em prime implicants à mão. Cite uma regra de adjacência (só um bit muda), e uma razão de Quine–McCluskey escalar além de mapas para muitas variáveis.",
  "hold.path.lut01":
    "HELD-OUT (FPGA LUT): Uma n-LUT guarda uma truth table em SRAM e implementa qualquer função booleana de n entradas. Cite um benefício de flexibilidade vs standard cells fixas, e um custo (área/delay/bitstream de configuração).",
  "hold.path.early01":
    "HELD-OUT (Early / CLM): Channel-length modulation faz Ids subir de leve com Vds em saturação (Early voltage / ro finitos). Cite uma implicação small-signal analógica (ganho finito), e por que margens de ruído digitais ainda assumem devices saturados como pull-ups/downs fortes.",
  "prac.kmap":
    "Num K-map, que regra de adjacência permite que dois minterms compartilhem um círculo?",
  "prac.lut": "O que uma n-LUT de FPGA armazena, e que classe de funções ela pode implementar?",
  "hold.path.ucode01":
    "HELD-OUT (microcode): Microcode horizontal emite control words largas com pouca codificação; vertical é mais denso e precisa de decoder. Cite um benefício de flexibilidade de writable control store, e uma razão da forma vertical economizar bits de ROM.",
  "hold.path.pla01":
    "HELD-OUT (PLA vs PAL): Uma PLA programa os planos AND e OR; uma PAL tipicamente fixa o plano OR. Cite um ganho de flexibilidade SOP da PLA, e uma razão de PALs serem mais baratas/rápidas em lógica programável de volume.",
  "hold.path.romd01":
    "HELD-OUT (decode ROM): Decode de instrução pode ser uma ROM de bits de opcode para sinais de controle. Cite um benefício de custo de mudança vs lógica hardwired aleatória, e uma razão de CPUs modernas ainda misturarem decode hardwired com microcode para ops complexas.",
  "prac.fsm_encoding": "Cite um tradeoff de encoding de estado one-hot vs binário para uma FSM.",
  "prac.forbidden_band":
    "O que é a banda de tensão proibida entre VIL e VIH para um nível lógico válido?",
  "prac.credit": "Como créditos impedem overflow de buffer num link NoC lossless?",
  "prac.microcode":
    "Microcode horizontal vs vertical: qual é mais denso, e que hardware extra ele precisa?",
  "hold.path.bds01":
    "HELD-OUT (branch delay slot): Branches delayed clássicos executam a próxima instrução sequencial enquanto o branch resolve. Cite uma estratégia de fill do compilador (útil vs nop), e por que pipelines profundos modernos abandonaram delay slots expostos.",
  "hold.path.ilock01":
    "HELD-OUT (pipeline interlock): Interlocks de hardware fazem stall/issue-hold quando um hazard ainda não pode avançar (ex. load-use). Cite uma diferença vs nops agendados em software, e um caso em que forwarding remove a necessidade de interlock.",
  "hold.path.scb02":
    "HELD-OUT (scoreboard vs Tomasulo): Scoreboards rastreiam WAW/WAR/RAW para issue quando seguro; Tomasulo usa tags/RS com renaming para remover WAW/WAR. Cite um hazard que scoreboards ainda serializam e Tomasulo costuma sobrepor, e o que uma reservation station guarda.",
  "prac.delay_slot": "O que é um branch delay slot, e como um compilador pode preenchê-lo?",
  "prac.interlock": "O que um interlock load-use faz num pipeline simples?",
  "prac.cmos_stack":
    "Por que stacks nMOS em série no NAND sobem o delay vs um único pull-down nMOS?",
  "hold.path.adap01":
    "HELD-OUT (adaptive routing): Roteamento fully adaptive escolhe entre turns produtivos livres usando congestionamento local. Cite um risco de deadlock sem escape path, e uma métrica que o router pode usar (créditos/profundidade de fila).",
  "hold.path.mdp01":
    "HELD-OUT (mem dependence predict): Preditores chutam se um load vai aliasar um store mais velho para o load poder fazer issue cedo. Cite um benefício quando o predict acerta, e o que o pipeline deve fazer num mispredict de dependência.",
  "hold.path.ijmp01":
    "HELD-OUT (indirect jump / BTB): Jumps/calls indiretos precisam de target predito (BTB/iBTB), não só taken/not-taken. Cite uma estrutura que ajuda returns (RAS), e por que targets indiretos são mais difíceis que branches condicionais diretos.",
  "hold.path.nano01":
    "HELD-OUT (nanocode/WCS): Alguns engines usam nanocode de segundo nível sob microcode vertical; writable control store deixa updates de campo patcharem controle. Cite um ganho de serviceability do WCS, e uma razão de segurança de ROMs de produção serem muitas vezes read-only.",
  "prac.mdp": "O que um preditor de dependência de memória tenta chutar para um load?",
  "hold.path.spec01":
    "HELD-OUT (Spectre/Meltdown): Spectre desalinha preditores para a especulação tocar lines de cache dependentes de segredo; Meltdown vaza entre privilégios via faults transitórios. Cite uma classe de mitigação (fencing/serialização / site isolation / retpoline), e por que flush de estado microarquitetural é difícil após misspeculation.",
  "prac.spectre": "Numa frase, o que um ataque da classe Spectre abusa na microarquitetura?",
  "hold.q1.cmos03":
    "HELD-OUT: Pseudo-nMOS usa um pMOS fraco always-on contra uma rede nMOS. Cite um benefício de área vs CMOS complementar e um drawback de potência estática quando Y está low.",
  "hold.q1.bool03":
    "HELD-OUT: Prove ou refute: A + A·B = A. Nomeie o passo da lei de absorção e reescreva a forma dual com · e + trocados se para verdadeira.",
  "hold.q1.abs04":
    "HELD-OUT: Duas portas satisfazem VOL≤VIL e VOH≥VIH. O que NML e NMH positivos garantem quando ruído se acopla no fio entre elas?",
  "hold.q1.seq04":
    "HELD-OUT: Contamination delay tcd limita quão cedo as saídas podem mudar após um clock. Relacione tcd ao hold time no próximo flop e cite um fix se hold falhar.",
  "hold.q1.fsm04":
    "HELD-OUT: Quando dois estados de FSM podem ser fundidos? Enuncie a condição de estados equivalentes sobre saídas e sucessores de next-state.",
  "hold.q1.comb04":
    "HELD-OUT: Um full adder tem Sum e Cout. Expresse Sum e Cout em termos de A,B,Cin usando XOR/AND/OR (ou majority) e indique contagens de portas em alto nível.",
  "hold.path.afifo01":
    "HELD-OUT (async FIFO): FIFOs dual-clock cruzam pointers gray-coded e comparam full/empty em cada domínio. Cite por que gray code ajuda no CDC de pointer multi-bit, e o que as comparações full/empty previnem.",
  "prac.axi": "Quando um canal valid/ready estilo AXI completa uma transferência?",
  "prac.async_fifo": "Por que async FIFOs fazem gray-code dos pointers entre domínios de clock?",
  "hold.path.sgdma01":
    "HELD-OUT (scatter-gather DMA): Devices frequentemente fazem DMA via um descriptor ring de páginas não contíguas. Cite por que scatter-gather evita alocações contíguas enormes, e o que a CPU ainda deve pin/map.",
  "hold.path.cgat01":
    "HELD-OUT (clock gating): Células de clock gating integradas param o clock de flops ociosos para cortar potência dinâmica. Cite um risco de glitch se o enable não para latched, e por que power gating é uma técnica mais profunda (perda de estado).",
  "hold.path.uskew01":
    "HELD-OUT (useful skew): Skew deliberado de clock pode emprestar tempo de um path rápido para ajudar um path lento. Cite o ganho de setup, e um risco de hold se o skew para aplicado sem cuidado.",
  "hold.path.dsil01":
    "HELD-OUT (dark silicon): Limites de densidade de potência significam que nem todos os transistors podem comutar ao mesmo tempo na frequência de pico. Cite uma implicação para chips many-core, e uma técnica que ainda usa silicon ocioso de forma útil (especialização / aceleradores).",
  "hold.path.irdrop01":
    "HELD-OUT (IR drop / EM): Alta corrente de switching causa IR drop na power grid e electromigration ao longo da vida. Cite um impacto de timing do IR drop, e uma resposta de physical design (straps mais largos / decap).",
  "prac.iommu": "O que um IOMMU protege durante DMA de device?",
  "prac.clock_gating": "Como clock gating reduz potência dinâmica sem perder estado dos flops?",
  "prac.dark_silicon":
    "Por que nem todos os transistors de um chip moderno podem comutar na frequência de pico ao mesmo tempo?",
  "hold.path.bht01":
    "HELD-OUT (BHT): Uma branch history table guarda contadores saturantes indexados por PC (e frequentemente história global). Cite o que um contador de 2 bits resiste vs 1 bit, e um custo de mispredict em um pipeline profundo.",
  "hold.path.btb01":
    "HELD-OUT (BTB): Um branch target buffer cacheia PCs-alvo de branches taken para redirect de fetch. Cite o que acontece em um BTB miss para um branch taken, e por que RAS ainda é usado para returns.",
  "hold.path.cow01":
    "HELD-OUT (copy-on-write): Forks do OS frequentemente marcam páginas read-only e compartilham frames até um write. Cite a ação de page-fault no primeiro write, e um benefício para processos filhos de curta duração.",
  "hold.path.emig01":
    "HELD-OUT (electromigration): Densidade de corrente alta sustentada move átomos de metal e pode abrir ou curto interconnect ao longo da vida. Cite uma unidade de confiabilidade (classe FIT/MTTF), e um knob de design (largura / redundância de via).",
  "prac.bht":
    "O que um contador saturante de 2 bits na BHT resiste que um preditor de 1 bit não resiste?",
  "prac.cow": "Como copy-on-write torna fork barato até ocorrer um write?",
  "hold.path.haz01":
    "HELD-OUT (pipeline hazards): Cite as três classes clássicas de hazard (data, control, structural), e uma resposta de hardware a um data hazard RAW (forwarding ou stall).",
  "hold.path.raw01":
    "HELD-OUT (RAW vs WAR/WAW): Uma dependência read-after-write (true) precisa do valor do produtor. Cite como WAR/WAW diferem, e uma técnica que remove name dependences (register renaming).",
  "hold.path.fwd01":
    "HELD-OUT (forwarding): Paths de bypass EX/MEM ou MEM/WB alimentam resultados da ALU a instruções dependentes. Cite um caso que forwarding sozinho não resolve (load-use), e a resposta usual (stall de um ciclo / bubble).",
  "hold.path.acqrel01":
    "HELD-OUT (acquire/release): Release stores publicam writes anteriores; acquire loads observam uma visão consistente depois. Cite um uso em um par mutex unlock/lock, e como isso é mais fraco que sequential consistency completa.",
  "hold.path.stbuf01":
    "HELD-OUT (store buffer): Stores podem retirar para um store buffer antes de ficar globalmente visíveis. Cite um ganho de performance, e um problema de correção se um load posterior fizer bypass incorreto (regras de store-to-load forwarding).",
  "prac.hazard": "Cite uma resposta de hardware a um data hazard RAW em um pipeline de 5 estágios.",
  "prac.acquire": "Em um par mutex acquire/release, qual lado publica writes anteriores?",
  "hold.path.tage01":
    "HELD-OUT (TAGE): Preditores TAGE usam múltiplas tabelas de partial-tag em comprimentos de história diferentes. Cite o que uma tabela de história longa captura que um BHT curto perde, e um fallback quando nenhuma tabela dá hit.",
  "hold.path.llsc01":
    "HELD-OUT (LL/SC): Load-linked/store-conditional implementa atomics sem um único bus lock. Cite o que faz SC falhar, e por que um loop de CAS ainda pode precisar de caminho de retry.",
  "hold.path.miss01":
    "HELD-OUT (miss penalty): AMAT = hit time + miss rate × miss penalty. Cite uma forma de cortar miss penalty (critical-word-first / multi-level), e uma forma de cortar miss rate (maior / mais associativa).",
  "hold.path.vliw01":
    "HELD-OUT (VLIW): Very long instruction words empacotam ops independentes expostas pelo compilador. Cite um ônus do compilador vs um core superscalar OOO, e uma razão pela qual VLIW ainda pode vencer em DSP/embedded.",
  "prac.consensus": "Enuncie o teorema do consenso e por que ele simplifica lógica de dois níveis.",
  "prac.shannon": "O que a expansão de Shannon (cofactor) permite ao construir uma árvore de MUX?",
  "prac.transmission":
    "Cite uma força e uma fraqueza de um transmission gate CMOS vs um único pass transistor.",
  "prac.restoration":
    "Por que um buffer digital deve restaurar níveis degradados em direção aos rails?",
  "prac.fanout": "Como fanout excessivo ameaça tanto delay quanto margens de ruído?",
  "prac.moore_output":
    "De onde vêm as saídas de uma máquina de Moore, e por que isso pode adicionar um ciclo de latência?",
  "prac.mealy_glitch":
    "Por que saídas Mealy podem glitch quando inputs mudam de forma assíncrona ao clock?",
  "hold.path.xbar01":
    "HELD-OUT (crossbar / allocators): Um crossbar de router precisa de alocadores de VC e switch para casar inputs a outputs. Cite um passo de alocação separável, e uma razão pela qual alocação especulativa pode subir throughput.",
  "hold.path.vc01":
    "HELD-OUT (virtual channels): Múltiplos VCs multiplexam um canal físico com buffers separados. Cite como VCs mitigam head-of-line blocking, e um uso para evitar deadlock (escape VC / classes ordenadas).",
  "hold.path.perc01":
    "HELD-OUT (perceptron predictor): Preditores de branch perceptron aprendem pesos sobre bits de história. Cite uma vantagem vs um contador fixo de 2 bits, e um custo (latência de treino / armazenamento de pesos).",
  "hold.path.rocc01":
    "HELD-OUT (RoCC / custom accel): Uma porta de acelerador tightly coupled (estilo RoCC) compartilha o caminho de memória do core. Cite um ganho de latência vs um device PCIe, e um custo de integração (stalls de pipeline / MMIO vs ops custom).",
  "prac.vc": "Como virtual channels reduzem head-of-line blocking em um input de router?",
  "prac.perceptron":
    "O que um preditor de branch perceptron aprende que um contador de 2 bits não aprende?",
  "hold.path.sta01":
    "HELD-OUT (STA): Static timing analysis verifica setup/hold sem vetores. Cite o que é um endpoint de timing path, e um report que você lê quando um path falha (slack / violating path).",
  "hold.path.sdc01":
    "HELD-OUT (SDC): Constraints de timing declaram clocks, delays de input/output e exceções. Cite um caso de uso de false-path, e o significado de multicycle-path para setup.",
  "hold.path.cts01":
    "HELD-OUT (CTS): Clock tree synthesis balanceia skew e insertion delay. Cite uma razão pela qual clocks ideais no STA pré-CTS são otimistas, e um risco de hold pós-CTS.",
  "hold.path.dft01":
    "HELD-OUT (DFT / scan): Scan chains tornam flops controláveis/observáveis para teste de fabricação. Cite um objetivo de ATPG, e um custo de scan (área, timing no scan-enable, ou tempo de teste).",
  "hold.path.bist01":
    "HELD-OUT (BIST): Built-in self-test gera padrões on-chip (ex.: memory BIST). Cite um benefício de campo vs teste só com ATE externo, e uma coisa que MBIST ainda não substitui para lógica (bring-up completo do sistema).",
  "hold.path.sva01":
    "HELD-OUT (SVA): SystemVerilog Assertions expressam propriedades temporais (##, |->). Cite uma distinção immediate vs concurrent, e um uso de cover property na verificação.",
  "hold.path.formal01":
    "HELD-OUT (formal): Model checking prova ou falseia propriedades sem testes dirigidos. Cite uma força vs simulação, e um limite prático (espaço de estados / qualidade das constraints).",
  "hold.path.eqv01":
    "HELD-OUT (equivalence): Equivalence checking combinational/sequential compara RTL a netlist ou duas revs de RTL. Cite um uso típico após síntese, e o que um counterexample fornece.",
  "prac.sva": "Cite uma diferença entre uma assertion immediate e uma property concurrent SVA.",
  "prac.scan": "Por que scan chains melhoram a controlabilidade ATPG da lógica sequencial?",
  "hold.path.fp01":
    "HELD-OUT (floorplan): Floorplanning posiciona macros/blocos antes do placement detalhado. Cite um risco de timing de um floorplan ruim (nets críticos longos), e uma preocupação de power/grid (corredores de IR drop).",
  "hold.path.pnr01":
    "HELD-OUT (place & route): Placement global/detalhe e depois routing realizam o netlist em geometria. Cite um sintoma de congestion, e um loop de timing closure (resize / buffer / re-place do path crítico).",
  "hold.path.drc01":
    "HELD-OUT (DRC/LVS): DRC checa regras de geometria; LVS checa se o layout casa com o schematic/netlist. Cite uma classe típica de DRC (spacing/width), e o que significa um device mismatch de LVS.",
  "hold.path.upf01":
    "HELD-OUT (UPF power intent): UPF/CPF descrevem power domains, isolation e level shifters. Cite por que um sinal que cruza um domínio desligado precisa de isolation, e um papel de um level shifter.",
  "hold.path.iso01":
    "HELD-OUT (isolation/retention): Isolation prende saídas de um domínio desligado; retention flops guardam estado durante power gate. Cite um risco de corrupção sem isolation, e um custo de células de retention.",
  "hold.path.uvm01":
    "HELD-OUT (UVM): Testbenches UVM estruturam drivers, monitors, agents e scoreboards em torno de um DUT. Cite um benefício de reuso de um agent UVM, e o que um scoreboard compara.",
  "hold.path.fcover01":
    "HELD-OUT (functional coverage): Covergroups/coverpoints rastreiam se cenários interessantes ocorreram. Cite uma diferença vs code coverage, e por que 100% code coverage ainda pode deixar passar um bug.",
  "prac.upf":
    "Por que um sinal que sai de um domínio power-gated geralmente precisa de uma célula de isolation?",
  "prac.uvm": "O que um scoreboard UVM tipicamente compara durante um teste?",
  "prac.drc": "Cite uma diferença entre uma violação de DRC e um mismatch de LVS.",
  "hold.path.eye01":
    "HELD-OUT (eye diagram): Um eye diagram sobrepõe unit intervals para mostrar margem de tensão/timing. Cite o que um eye fechando indica, e um knob de equalização (CTLE/DFE/pre-emphasis) que pode reabri-lo.",
  "hold.path.cdr01":
    "HELD-OUT (CDR): Clock-data recovery extrai um clock de amostragem dos dados seriais. Cite um modo de falha quando o CDR perde lock, e por que limites de run-length (encoding) ajudam o CDR.",
  "hold.path.enc8b10b01":
    "HELD-OUT (8b/10b vs 64b/66b): Line coding adiciona overhead para DC balance e clock recovery. Cite um benefício do controle de disparity 8b/10b, e uma razão pela qual 64b/66b é preferido em taxas mais altas.",
  "hold.path.pam401":
    "HELD-OUT (PAM4 vs NRZ): PAM4 codifica dois bits por símbolo com quatro níveis de amplitude. Cite um ganho de bandwidth vs NRZ no mesmo baud, e um custo de SNR/eye-height.",
  "hold.path.secded01":
    "HELD-OUT (Hamming SECDED): Códigos Hamming estendidos adicionam um bit de parity geral para detecção de erro duplo. Cite a implicação de distância mínima, e por que scrubbing importa em DRAM grande.",
  "hold.path.ber01":
    "HELD-OUT (BER): Orçamentos de bit error rate dirigem escolhas de SerDes e FEC. Cite uma forma de FEC trocar latência/overhead por menor BER pós-FEC, e por que BER raw ainda importa pré-FEC.",
  "prac.eye": "O que um eye diagram fechando diz sobre um link serial?",
  "prac.pam4": "Cite uma vantagem e um custo de PAM4 versus NRZ na mesma taxa de baud.",
  "prac.secded": "O que SECDED pode corrigir, e o que só pode detectar?",
  "hold.path.fpga01":
    "HELD-OUT (FPGA vs ASIC): FPGAs reconfiguram LUTs/routing; ASICs fixam o silicon após tapeout. Cite um ganho de time-to-market da FPGA, e uma razão de power/performance para mover um produto para ASIC.",
  "hold.path.stdcell01":
    "HELD-OUT (standard cells): Uma biblioteca standard-cell fornece gates caracterizados com modelos Liberty de timing/power. Cite uma view usada na síntese (Liberty), e uma view física usada no PnR (LEF/GDS).",
  "hold.path.liberty01":
    "HELD-OUT (Liberty / timing arcs): Tabelas Liberty dão delay vs slew de input e load de output. Cite o que um timing arc conecta, e uma razão pela qual tabelas NLDM podem modelar mal nós avançados (waveform / Miller).",
  "hold.path.spef01":
    "HELD-OUT (SPEF/SDF): SPEF carrega parasitics extraídos; SDF anota delays de instância para sim. Cite quando STA com SPEF post-route é mais preciso que wire-load models, e um uso de SDF em sim gate-level.",
  "hold.path.bdd01":
    "HELD-OUT (BDD): Binary decision diagrams representam funções booleanas com nós de cofactor compartilhados. Cite uma sensibilidade à ordem de variáveis, e um uso formal/equivalence de BDDs.",
  "hold.path.glitch01":
    "HELD-OUT (logic hazards): Um hazard static-1 pode glitch quando um input muda se o cover não tem termo consensus de overlap. Cite um fix (adicionar consensus), e por que hazards importam para inputs async em flops.",
  "prac.fpga": "Cite uma razão para prototipar em FPGA antes de comprometer um tapeout ASIC.",
  "prac.liberty": "Quais dois eixos as tabelas clássicas de delay NLDM Liberty geralmente indexam?",
  "prac.static_hazard": "Como um hazard static-1 pode produzir um glitch quando só um input muda?",
  "hold.path.amdahl01":
    "HELD-OUT (Amdahl): Speedup é limitado pela fração serial. Cite a intuição da fórmula quando P→∞, e uma razão pela qual overhead paralelo pode deixar o speedup medido pior do que Amdahl prevê.",
  "hold.path.ilp01":
    "HELD-OUT (ILP vs MLP): Instruction-level parallelism sobrepõe ops independentes em uma thread; memory-level parallelism sobrepõe misses. Cite um mecanismo de microarch para cada (issue OOO vs MSHR/miss under miss).",
  "hold.path.little01":
    "HELD-OUT (Little's law): L = λW relaciona comprimento médio de fila, taxa de chegada e tempo de espera. Cite um uso em sistema de computador (ocupação de ROB / fila de miss), e o que acontece com L se a latência W sobe com throughput λ fixo.",
  "hold.path.vmem01":
    "HELD-OUT (virtual memory): Page tables mapeiam VPN→PFN com bits de permissão; TLBs cacheiam traduções. Cite uma causa de page-fault, e por que tags ASID/PCID evitam flush completo de TLB no context switch.",
  "hold.path.syscall01":
    "HELD-OUT (syscalls): Um syscall faz trap para uma entrada controlada do kernel com nível de privilégio maior. Cite uma razão de segurança para não deixar user code saltar para endereços arbitrários do kernel, e um custo (mode switch / efeitos de TLB/cache).",
  "prac.ilp": "Cite um mecanismo de hardware que explora ILP dentro de uma única thread.",
  "prac.vmem": "O que uma TLB cacheia em um sistema de memória virtual?",
  "hold.path.wallace01":
    "HELD-OUT (Wallace tree): Um multiplicador Wallace reduz partial products com camadas CSA e depois um CPA rápido. Cite um ganho de latência vs array multiply, e o que o CPA final ainda precisa terminar.",
  "hold.path.kogge01":
    "HELD-OUT (prefix adders): Kogge–Stone calcula generate/propagate em um grafo de parallel prefix. Cite uma vantagem de profundidade vs ripple-carry, e um custo (wiring / fanout de gate count).",
  "hold.path.ieee01":
    "HELD-OUT (IEEE-754): Floating point binário usa sinal, expoente enviesado e significando. Cite o que um NaN codifica vs infinity, e um papel do gradual underflow (subnormals).",
  "hold.path.fadd01":
    "HELD-OUT (FP add): Soma em floating-point alinha significandos pela diferença de expoente, soma e depois normaliza/arredonda. Cite um propósito do sticky-bit, e por que cancellation pode prejudicar a acurácia.",
  "hold.path.fma01":
    "HELD-OUT (FMA): Fused multiply-add calcula a*b+c com um único arredondamento. Cite um ganho de acurácia vs mul+add separados, e um custo de hardware (caminho intermediário mais largo).",
  "hold.path.div01":
    "HELD-OUT (restoring div): Divisão restoring subtrai o divisor e restaura no partial remainder negativo. Cite um contraste com non-restoring, e por que divisão costuma ser multi-cycle vs multiply.",
  "hold.path.round01":
    "HELD-OUT (FP rounding): Modos IEEE incluem RNE, RTZ, RUP, RDN. Cite o que round-to-nearest-even faz em empates, e uma razão pela qual RNE é o default para reprodutibilidade.",
  "prac.wallace": "O que uma Wallace tree reduz antes da soma carry-propagate final?",
  "prac.ieee754": "Cite os três campos de um número floating-point binário IEEE-754.",
  "prac.fma": "Por que um FMA pode ser mais preciso que um multiply e depois add separados?",
  "hold.path.edp01":
    "HELD-OUT (energy / EDP): Energia ≈ power × time; EDP multiplica energia pelo delay. Cite uma razão pela qual menor tensão pode cortar energia mais do que prejudica delay (CV²), e quando EDP é preferido à performance pura.",
  "hold.path.pvt01":
    "HELD-OUT (PVT corners): Cantos de process, voltage e temperature limitam delay/leakage. Cite um uso de slow corner (setup), e uma preocupação de fast corner (hold / min delay).",
  "hold.path.aocv01":
    "HELD-OUT (AOCV/POCV): AOCV aplica derates de delay por profundidade/contagem de estágios; POCV é estatístico. Cite um pessimismo que AOCV reduz vs OCV flat, e por que paths curtos ainda precisam de cuidado de hold.",
  "hold.path.finfet01":
    "HELD-OUT (FinFET): FinFETs envolvem o canal com controle de gate em múltiplos lados. Cite um ganho de leakage/controle vs bulk planar, e uma nova restrição (altura/largura de fin quantizada).",
  "hold.path.yield01":
    "HELD-OUT (yield): Yield do die cai com área e densidade de defeitos (ex.: modelos Poisson). Cite um papel de DFT/teste na qualidade de envio, e uma razão pela qual binning existe para partes de speed/leakage.",
  "hold.path.cpi02":
    "HELD-OUT (CPI stack): CPU time = IC × CPI × clock period. Cite um contribuidor que eleva CPI (cache miss / branch mispredict), e um que principalmente encurta o clock period (pipeline mais profundo / melhor design FO4).",
  "prac.edp": "Quais duas quantidades o energy-delay product combina?",
  "prac.pvt": "Cite as três letras de PVT e um check de timing que cada extremo pode estressar.",
  "prac.cpi": "Escreva a fórmula de CPU time usando IC, CPI e período de clock.",
  "hold.path.smt01":
    "HELD-OUT (SMT/HT): Simultaneous multithreading compartilha recursos do core entre hardware threads. Cite um ganho de throughput em workloads mistos, e uma razão pela qual um job single-thread pode ficar mais lento (contenção de cache/IQ).",
  "hold.path.warp01":
    "HELD-OUT (warp occupancy): Occupancy de GPU é limitada por registradores, shared memory e slots de warp. Cite uma razão pela qual maior occupancy pode esconder latência, e um caso em que mais occupancy prejudica (register spilling).",
  "hold.path.syst01":
    "HELD-OUT (systolic / TPU-style): Arrays sistólicos fazem stream de dados por uma grade de MACs com comunicação local entre vizinhos. Cite um ganho de data-movement vs uma GPU geral para matmul denso, e um custo de flexibilidade.",
  "hold.path.tensor01":
    "HELD-OUT (tensor cores): Unidades tensor/matrix aceleram pequenos tiles GEMM em mixed precision (ex.: FP16/BF16/TF32 accumulate). Cite um ganho de throughput, e um risco numérico vs matemática FP32.",
  "hold.path.moesi01":
    "HELD-OUT (MOESI Owned): O estado Owned deixa um sharer dirty fornecer dados sem writeback imediato. Cite um ganho de bandwidth vs forçar writeback Modified, e um custo de complexidade no protocolo.",
  "hold.path.truesh01":
    "HELD-OUT (true vs false sharing): True sharing é uso concorrente do mesmo dado; false sharing é dados diferentes na mesma linha. Cite um fix de software para cada (locks/algoritmo vs padding/alignment).",
  "prac.smt":
    "Cite um benefício e um inconveniente de SMT para uma thread single sensível a latência.",
  "prac.occupancy": "Quais recursos costumam limitar a occupancy de warps em GPU?",
  "prac.moesi": "Que estado extra o MOESI adiciona além do MESI, e por quê?",
  "hold.path.lpddr01":
    "HELD-OUT (LPDDR): Low-power DDR mira mobile com deep power-down e I/O dual-rail. Cite um ganho de energia vs DDR padrão em bandwidth semelhante, e um custo (latência / packaging de capacidade).",
  "hold.path.chipkill01":
    "HELD-OUT (chipkill): ECC classe chipkill pode sobreviver à falha de um device DRAM inteiro espalhando symbols. Cite um ganho de confiabilidade vs SECDED simples, e um overhead (canais mais largos / mais devices).",
  "hold.path.stt01":
    "HELD-OUT (STT-MRAM): Spin-transfer torque MRAM é non-volatile com tradeoffs de endurance/energia por bit-cell. Cite um ganho de persistência vs SRAM/DRAM, e uma razão pela qual não é drop-in grátis para todos os caches (energia/latência de write).",
  "hold.path.saf01":
    "HELD-OUT (store-and-forward vs cut-through): Store-and-forward bufferiza um packet completo antes de encaminhar; cut-through/wormhole começa mais cedo. Cite um ganho de latência do cut-through, e um ganho de isolamento de erro do store-and-forward.",
  "hold.path.cred02":
    "HELD-OUT (credit flow control): Credits rastreiam slots de buffer downstream para o sender nunca estourar. Cite um risco de deadlock se credits forem mal geridos, e como isso difere de backpressure on/off.",
  "hold.path.rh02":
    "HELD-OUT (RowHammer mitigations): Além de ECC, sistemas usam target row refresh, TRR e contagem de acessos. Cite uma razão pela qual ECC sozinho é insuficiente, e um custo de performance de mitigações agressivas de refresh.",
  "prac.lpddr": "Cite uma razão pela qual sistemas mobile preferem LPDDR a DDR de desktop.",
  "prac.chipkill":
    "Que classe de falha de DRAM o ECC estilo chipkill pode sobreviver e o SECDED pode não?",
  "hold.path.rv01":
    "HELD-OUT (RISC-V base ISA): RV32I é uma ISA load/store com instruções de 32 bits no conjunto base. Cite um benefício de uma base pequena + extensões padrão, e o que load/store significa para operandos da ALU.",
  "hold.path.rvc01":
    "HELD-OUT (RVC compressed): A extensão C adiciona encodings de 16 bits para ops comuns. Cite um ganho de densidade de I-cache, e um custo de complexidade de decode vs uma ISA pure fixed-length.",
  "hold.path.csr01":
    "HELD-OUT (RISC-V CSRs): Control and status registers configuram traps, counters e modos (ex.: mstatus, mtvec). Cite um CSR usado na entrada de trap, e por que o acesso a CSR é privilegiado ou restrito.",
  "hold.path.pmp01":
    "HELD-OUT (PMP): Physical memory protection define regiões que restringem acesso bare-metal/S-mode sem uma page table completa de OS. Cite um uso embedded, e como PMP difere de permissões de paging.",
  "hold.path.yosys01":
    "HELD-OUT (Yosys): Yosys é um suite open de síntese (RTL → gate-level). Cite um uso acadêmico/open-ASIC, e uma coisa que síntese não substitui (STA signoff / physical design).",
  "hold.path.verilator01":
    "HELD-OUT (Verilator): Verilator compila SystemVerilog sintetizável para modelos C++/SystemC cycle-accurate. Cite um ganho de velocidade vs sim event-driven, e uma classe de construct que pode não suportar por completo.",
  "hold.path.openlane01":
    "HELD-OUT (OpenLane / sky130): OpenLane automatiza fluxos RTL-to-GDS em PDKs abertos (ex.: sky130). Cite um ganho de educação/pesquisa, e um risco de tapeout que ainda é do designer (constraints / DRC-LVS clean).",
  "hold.path.chisel01":
    "HELD-OUT (Chisel/FIRRTL): Chisel gera hardware a partir de um HDL embutido em Scala, lowered via FIRRTL. Cite um ganho de generator/parameterization vs Verilog puro, e um custo de skill (host language + debug FIRRTL).",
  "prac.riscv": "O que significa RV32I ser uma ISA load/store?",
  "prac.yosys": "No que o Yosys transforma principalmente o RTL?",
  "prac.verilator":
    "Por que o Verilator pode simular designs grandes mais rápido que simuladores event-driven clássicos?",
  "prac.openlane": "Cite um PDK aberto comumente usado com tapeouts educacionais OpenLane.",
  "hold.path.uart01":
    "HELD-OUT (UART): Frames seriais async usam bits start/stop e parity opcional em um baud rate compartilhado. Cite uma causa de framing error, e por que mismatch de baud cria problemas de framing/overrun.",
  "hold.path.spi01":
    "HELD-OUT (SPI): SPI é um clock síncrono gerado pelo master com MOSI/MISO e chip-select. Cite uma preocupação de modo (CPOL/CPHA), e uma razão pela qual SPI full-duplex costuma vencer UART para flash.",
  "hold.path.i2c01":
    "HELD-OUT (I²C): I²C é um bus multi-drop open-drain com START/STOP e bits ACK. Cite uma vantagem vs SPI para muitos sensores, e uma limitação de speed/noise de pull-ups open-drain.",
  "hold.path.apb01":
    "HELD-OUT (APB): AMBA APB é um bus periférico simples com fases setup/access e sem bursts. Cite uma razão pela qual APB serve bem a programação de CSR, e uma razão pela qual DMA de alta bandwidth prefere AXI/AHB.",
  "hold.path.tl01":
    "HELD-OUT (TileLink): TileLink é um bus SoC livre e cache-coherent usado em sistemas estilo Rocket/Chipyard. Cite um papel de canal (A/D ou C), e uma razão pela qual um protocolo coerente aberto ajuda SoCs acadêmicos.",
  "hold.path.vrstream01":
    "HELD-OUT (valid/ready streams): Uma transferência ocorre só quando valid e ready estão ambos high. Cite um comportamento de backpressure, e por que ready não deve ser função combo de valid em alguns estilos (ou vice-versa) para evitar loops comb.",
  "hold.path.pwm01":
    "HELD-OUT (PWM): Pulse-width modulation codifica um duty cycle em uma onda quadrada de período fixo. Cite um uso quasi-analógico (motor/LED), e como maior frequência PWM troca resolução vs filterability.",
  "prac.uart":
    "Por que links UART precisam de baud rates combinados se não há fio de clock compartilhado?",
  "prac.spi": "Cite os quatro fios clássicos de SPI e qual lado dirige o SCLK.",
  "prac.i2c": "Por que I²C usa linhas open-drain com pull-ups?",
  "prac.tilelink":
    "Cite uma propriedade que torna TileLink atraente para SoCs coerentes acadêmicos.",
  "hold.path.dec01":
    "HELD-OUT (decoder / one-hot): Um decoder n-to-2^n asserta uma linha por código. Cite um uso habilitando write port de register file, e um risco se dois selects assertarem (violação one-hot).",
  "hold.path.prienc01":
    "HELD-OUT (priority encoder): Um priority encoder reporta o índice do request assertado de maior prioridade. Cite um uso em interrupt-controller, e o que acontece quando nenhum request está presente (encoding valid/idle).",
  "hold.path.mealy01":
    "HELD-OUT (Mealy vs Moore): Saídas Mealy dependem de estado e inputs; Moore só do estado. Cite uma diferença de latência em ciclos, e um risco de glitch quando saídas Mealy alimentam lógica async.",
  "hold.path.setup01":
    "HELD-OUT (setup/hold): Setup exige data estável antes da borda de captura por t_su; hold depois por t_h. Cite um fix para falha de setup (// paths, menor delay), e um fix para falha de hold (delay/buffer no data ou useful skew).",
  "hold.path.demorg01":
    "HELD-OUT (De Morgan / dual): De Morgan troca AND/OR com inversões de input/output. Cite um uso gate-level empurrando bubbles, e como redes duais aparecem em complex gates CMOS.",
  "hold.path.sop01":
    "HELD-OUT (SOP vs POS): Sum-of-products é OR de termos AND; product-of-sums é AND de termos OR. Cite um encaixe PLA/LUT para SOP, e quando POS é natural (covering de zeros por maxterms).",
  "hold.path.john01":
    "HELD-OUT (Johnson / ring): Um Johnson counter é um twisted ring com feedback invertido. Cite uma eficiência de contagem de estados vs flip-flops, e uma simplicidade de decode vs contadores binários.",
  "hold.path.parity01":
    "HELD-OUT (parity): Parity even/odd detecta erros de 1 bit mas não flips de 2 bits. Cite um uso em barramento, e por que RAID/ECC vão além de parity simples para falhas multi-bit.",
  "prac.sop_pos": "Contraste sum-of-products com product-of-sums em uma frase cada.",
  "prac.idempotent": "Enuncie as leis idempotentes de AND e OR e por que importam no covering.",
  "prac.pass_tx": "Por que um pass transistor nMOS sozinho entrega um 1 degradado?",
  "prac.body_effect": "Como body effect pode elevar V_t e atrasar um stack de dispositivos nMOS?",
  "prac.noise_margin": "Defina NML e NMH usando V_IL, V_OL, V_IH e V_OH.",
  "prac.regeneration":
    "O que um gate de lógica restoring faz com uma tensão intermediária degradada?",
  "prac.gray_fsm":
    "Por que atribuição de estado Gray-coded pode reduzir glitches em mudanças multi-bit de estado?",
  "prac.unreachable": "O que uma FSM robusta deve fazer se entrar em um estado unused/illegal?",
  "hold.q1.cmos04":
    "HELD-OUT: Em um CMOS NAND2, explique por que os nMOS estão em série para ground enquanto os pMOS estão em paralelo para VDD, relacionando a estrutura à tabela verdade do caso de saída 0.",
  "hold.q1.bool04":
    "HELD-OUT: Usando álgebra booleana, simplifique A·B + A·B' para um único literal e nomeie o teorema que justifica combinar os termos.",
  "hold.q1.abs05":
    "HELD-OUT: O V_OL de um gate é 0.1 V e V_IL é 0.8 V. Calcule NML e explique o que um NML positivo garante para um low válido na próxima entrada.",
  "hold.q1.seq05":
    "HELD-OUT: Um path tem clock-to-q 100 ps, lógica 400 ps, setup 80 ps e período 1 ns com skew zero. Fecha setup? Mostre a desigualdade e o slack.",
  "hold.q1.fsm05":
    "HELD-OUT: Compare encoding de estado binary vs one-hot para uma FSM de 6 estados: contagem de flip-flops, tendência da lógica de next-state, e uma implicação de glitch/debug.",
  "hold.q1.comb05":
    "HELD-OUT: Para um mux 4:1 feito de muxes 2:1, esboce o steering do select (como s1/s0 escolhem um path) e cite um custo de delay vs uma célula 4:1 flat.",
  "hold.path.tomo01":
    "HELD-OUT (Tomasulo): Reservation stations rastreiam operandos por tags e emitem quando ready. Cite um ganho vs issue in-order para stalls RAW, e o papel do common data bus (CDB).",
  "hold.path.rs01":
    "HELD-OUT (reservation stations): Uma entrada RS guarda op, tags/values e busy. Cite um stall estrutural quando stations estão full, e como wake no broadcast do CDB habilita issue.",
  "hold.path.rename01":
    "HELD-OUT (register renaming): Renaming mapeia registradores arch para tags físicos para remover WAR/WAW. Cite quais hazards o renaming mata, e qual dependência verdadeira permanece (RAW).",
  "hold.path.super01":
    "HELD-OUT (superscalar): Um superscalar de largura N pode fetch/issue até N ops por ciclo. Cite um limitador além de N (dependências / align de fetch / ports), e como difere de um core multi-threaded.",
  "hold.path.gshare01":
    "HELD-OUT (gshare): gshare faz XOR da história global com o PC para indexar uma pattern table. Cite um ganho vs um BHT bimodal simples, e um risco de aliasing quando history/PC colidem.",
  "hold.path.tourn01":
    "HELD-OUT (tournament predictor): Um chooser escolhe entre preditores local e global por branch. Cite uma razão pela qual hybrid ajuda comportamentos diversos de branch, e o que o chooser aprende.",
  "hold.path.five01":
    "HELD-OUT (5-stage classic): Pipeline IF/ID/EX/MEM/WB. Cite o estágio que resolve o data de um load, e qual hazard precisa de load-use stall mesmo com forwarding completo.",
  "prac.tomasulo": "Que estrutura no Tomasulo segura uma op até os operandos estarem ready?",
  "prac.gshare": "Como o gshare forma o índice da pattern-table a partir de PC e história?",
  "prac.five_stage": "Cite os cinco estágios clássicos do pipeline RISC em ordem.",
  "hold.path.wtwb01":
    "HELD-OUT (write-through vs write-back): Write-through atualiza níveis inferiores a cada store; write-back suja a linha. Cite um ganho de coerência/simplicidade do write-through, e um ganho de bandwidth do write-back.",
  "hold.path.assoc01":
    "HELD-OUT (set-associative): Um cache N-way set-associative mapeia um endereço a um set e compara N tags. Cite um ganho de conflict-miss vs direct-mapped, e um custo (comparators / replacement).",
  "hold.path.bank01":
    "HELD-OUT (DRAM bank conflicts): Acessos concorrentes a rows diferentes no mesmo bank serializam em tRC/tRCD. Cite uma forma de controllers reduzirem conflitos (bank interleave / page policy), e um sintoma (bubbles no data bus).",
  "hold.path.hugepg01":
    "HELD-OUT (huge pages): Páginas maiores (2MB/1GB) reduzem pressão de TLB. Cite um ganho de TLB-miss para working sets grandes, e um custo de fragmentação/latência versus páginas base.",
  "hold.path.walk01":
    "HELD-OUT (page-table walk): Em TLB miss, hardware/software percorre page tables multi-level. Cite uma razão pela qual walks são caros (memory refs), e um acelerador (page-walk cache / nested TLB).",
  "hold.path.stride01":
    "HELD-OUT (stride prefetch): Hardware detecta deltas constantes de endereço e faz prefetch à frente. Cite um ganho em arrays regulares, e um risco de pollution em código irregular/pointer-chasing.",
  "hold.path.snoopy01":
    "HELD-OUT (snoopy vs directory): Snooping faz broadcast do tráfego de coerência em um meio compartilhado; directories rastreiam sharers. Cite um ganho de simplicidade do snoopy em sistemas pequenos, e um ganho de escala dos directories.",
  "prac.writethrough": "Cite uma diferença de bandwidth entre caches write-through e write-back.",
  "prac.associativity":
    "Como aumentar a associatividade do cache tipicamente afeta conflict misses?",
  "prac.hugepage": "Por que huge pages podem reduzir TLB misses em arrays grandes?",
  "prac.stride": "Que padrão de acesso um stride prefetcher explora?",
  "hold.path.mesh01":
    "HELD-OUT (mesh vs torus): Um mesh 2D tem limites de radix nas bordas; um torus envolve links. Cite um ganho de hop-count do torus, e um custo (fios de wrap mais longos / mais links).",
  "hold.path.xbar02":
    "HELD-OUT (crossbar scaling): Um crossbar completo liga N inputs a N outputs com N² crosspoints. Cite um ganho de latência/throughput, e uma razão de área/power pela qual SoCs grandes usam multi-stage ou meshes NoC.",
  "hold.path.fattree01":
    "HELD-OUT (fat-tree): Uma fat-tree engrossa bandwidth em direção à raiz para links de borda não serem o único gargalo. Cite um ganho de datacenter vs um mesh 2D, e um custo (mais switches/cabos).",
  "hold.path.hyper01":
    "HELD-OUT (hypercube): Um n-cube liga 2^n nós com degree n e diameter n. Cite um ganho de simplicidade de routing (bit-flip de dimensões), e uma dor de escala versus meshes de baixo radix.",
  "hold.path.lefdef01":
    "HELD-OUT (LEF/DEF/GDS): LEF abstrai regras de cell/metal; DEF posiciona instâncias/nets; GDS é geometria de máscara. Cite qual arquivo o PnR escreve no handoff de layout, e o que foundries streamam no tapeout.",
  "hold.path.nvme01":
    "HELD-OUT (NVMe): NVMe mapeia filas sobre PCIe com rings de submission/completion. Cite um ganho de latência vs stacks legados AHCI/SATA, e por que muitas filas ajudam I/O paralelo.",
  "hold.path.mv01":
    "HELD-OUT (multi-voltage): Designs multi-Vdd precisam de level shifters entre domínios e isolation quando um domínio desliga. Cite um ganho de energia, e um custo de timing/verificação entre voltage islands.",
  "hold.path.cocotb01":
    "HELD-OUT (cocotb): cocotb dirige sims HDL a partir de corrotinas Python. Cite um ganho de produtividade vs testbenches Verilog puros, e uma razão pela qual UVM constrained-random ainda pode ser usado em escala.",
  "hold.path.lec01":
    "HELD-OUT (LEC/equivalence): Logic equivalence checking prova que RTL vs netlist (ou dois netlists) casam. Cite um uso de tapeout após síntese/ECO, e o que um counterexample fornece.",
  "prac.setup_hold":
    "Enuncie as desigualdades de setup e hold em palavras (data vs borda de clock).",
  "prac.power_gating": "O que power gating troca por menor leakage que clock gating não troca?",
  "prac.mtbf": "O que o MTBF mede para um sincronizador sob inputs async?",
  "prac.nvme": "Por que NVMe pode baixar latência de storage vs uma stack legada AHCI/SATA?",
  "prac.syscall": "Por que user code deve entrar no kernel por um gateway controlado de syscall?",
  "prac.amdahl_serial":
    "Se 10% de um programa é serial, qual é o speedup máximo de Amdahl com núcleos infinitos?",
  "prac.roofline_bound": "Em um plot roofline, o que significa um kernel ser memory-bound?",
  "prac.mesh_torus":
    "Cite uma diferença de hop-count entre um mesh 2D e um torus 2D do mesmo tamanho.",
  "prac.nvme_queue": "Quais dois tipos de ring o NVMe usa por par de fila de I/O?",
  "hold.path.usb01":
    "HELD-OUT (USB): USB é agendado pelo host com devices enumerados e transfers bulk/interrupt/isochronous. Cite uma diferença vs SPI/I²C bare, e por que isochronous serve áudio/vídeo.",
  "hold.path.eth01":
    "HELD-OUT (Ethernet MAC/PHY): Um MAC emoldura packets; um PHY serializa bits no meio. Cite um offload (checksum/TSO), e por que MDIO configura o PHY.",
  "hold.path.espresso01":
    "HELD-OUT (Espresso/QM): Espresso minimiza logicamente dois níveis além de K-maps manuais. Cite um ganho de escala vs métodos exatos Quine–McCluskey, e o que don't-cares permitem no covering.",
  "hold.path.false01":
    "HELD-OUT (false path): Um false path nunca é exercido funcionalmente mas pode parecer timing-critical estruturalmente. Cite um exemplo seguro (test mux / config estática), e um risco de over-false-path em um path real.",
  "prac.usb": "Cite um tipo de transfer USB adequado a streaming contínuo de áudio.",
  "prac.ethernet": "O que um PHY Ethernet faz que o MAC tipicamente não faz?",
  "prac.espresso":
    "Por que ferramentas usam Espresso em vez de K-maps manuais para covers grandes de dois níveis?",
  "prac.false_path": "Quando é seguro marcar um path de timing como false no SDC?",
  "hold.path.chiplet01":
    "HELD-OUT (chiplets): Packages multi-die dividem funções entre chiplets ligados por advanced packaging. Cite um ganho de yield/reuse vs um die monolítico gigante, e um custo (latência/bandwidth/power inter-die).",
  "hold.path.interposer01":
    "HELD-OUT (2.5D/3D): Interposers de silício (2.5D) e TSVs (3D) densificam links die-to-die. Cite um ganho de bandwidth perto de HBM, e um desafio térmico/de teste de stacks 3D.",
  "hold.path.xtalk01":
    "HELD-OUT (crosstalk/SI): Nets aggressor acoplam ruído em victims, deslocando delay e arriscando glitches. Cite um impacto de timing (delta delay), e uma mitigação (spacing / shielding / controle de slew).",
  "hold.path.pocv01":
    "HELD-OUT (POCV): Parametric OCV modela variação de delay de estágio estatisticamente em vez de derates flat. Cite um ganho de pessimismo vs OCV global, e o que um report de path sigma/slack comunica.",
  "hold.path.crand01":
    "HELD-OUT (constrained-random): Estímulo aleatório sob constraints explora grandes espaços de estado. Cite um loop coverage-driven (generate → simulate → measure), e por que um scoreboard é necessário além de functional coverage.",
  "prac.chiplet": "Cite uma razão de fabricação para dividir um SoC grande em chiplets.",
  "prac.crosstalk": "Como um net aggressor pode mudar o delay de um path victim?",
  "prac.scoreboard": "O que um scoreboard de verificação compara com o DUT?",
  "prac.crand":
    "O que mantém o estímulo constrained-random dentro do comportamento legal do protocolo?",
  "hold.path.hamming01":
    "HELD-OUT (Hamming SECDED): Códigos de Hamming colocam bits de parity em posições potência de dois. Cite o que single-error correction precisa, e o que um bit de parity overall adiciona para double-error detection.",
  "hold.path.viterbi01":
    "HELD-OUT (Viterbi): Viterbi decodifica códigos convolucionais via um trellis de survivor paths. Cite uma métrica que ele minimiza (distância Hamming/Euclidiana), e por que traceback/survivors importam.",
  "hold.path.ldpc01":
    "HELD-OUT (LDPC/Turbo): FEC moderno usa message-passing iterativo (LDPC) ou códigos convolucionais concatenados (Turbo). Cite uma razão de soft decisions vencerem bits hard, e onde o CRC ainda fica depois do FEC.",
  "hold.path.fec01":
    "HELD-OUT (FEC vs ARQ): Forward error correction adiciona símbolos redundantes para o receptor corrigir sem retry; ARQ retransmite. Cite um tradeoff latência/bandwidth, e um link que costuma combinar ambos (Wi-Fi/5G/storage).",
  "prac.hamming": "Onde bits de parity de Hamming são colocados na codeword?",
  "prac.fec": "Cite uma razão de um link usar FEC em vez de só retries ARQ.",
  "prac.viterbi": "Que estrutura um decodificador Viterbi busca para o melhor path?",
  "prac.ldpc": "Por que decodificadores LDPC preferem informação soft a bits hard?",
  "hold.path.atpg01":
    "HELD-OUT (ATPG/scan): Geração automática de padrões de teste mira faults stuck-at/transition via scan chains. Cite uma razão de full-scan melhorar controllability/observability, e um custo (área/timing/tempo de teste).",
  "hold.path.asyncfifo01":
    "HELD-OUT (async FIFO): FIFOs de CDC usam pointers gray-coded e sincronizadores multi-flop. Cite por que códigos gray mudam um bit por passo, e o que comparações dual-clock empty/full ainda devem tolerar.",
  "hold.path.meta01":
    "HELD-OUT (metastability): Um flip-flop amostrado perto da janela pode entrar em tensão metaestável e resolver tarde. Cite uma alavanca de MTBF (estágios FF / freq de clock), e por que um único flop não é CDC seguro.",
  "hold.path.ddr501":
    "HELD-OUT (DDR5): DDR5 divide channels, aumenta bank groups e move PMIC on-DIMM vs DDR4. Cite um ganho de bandwidth/eficiência, e uma nova complexidade de training/power vs DDR antigo.",
  "hold.path.boundary01":
    "HELD-OUT (boundary scan): Células IEEE 1149.1 JTAG boundary-scan observam/controlam pins sem bed-of-nails. Cite um ganho de board-test, e o que shifts IR/DR configuram no TAP.",
  "prac.atpg": "O que o ATPG gera padrões para detectar?",
  "prac.metastability": "Cite uma técnica que melhora o MTBF do sincronizador.",
  "prac.ddr5": "Cite uma mudança arquitetural que o DDR5 fez vs DDR4.",
  "hold.path.tomasulo01":
    "HELD-OUT (Tomasulo): Reservation stations rastreiam operandos por tag e fazem broadcast de resultados no common data bus. Cite um ganho vs issue só com scoreboard, e o que rename por tag evita (WAR/WAW).",
  "hold.path.roofline01":
    "HELD-OUT (roofline): Performance é limitada por pico de compute e pico de bandwidth dada a intensidade aritmética (flops/byte). Cite qual teto prende um kernel de baixa intensidade, e uma alavanca para subir intensidade (tiling/reuse).",
  "prac.rob": "Por que um ROB faz retire das instruções em program order?",
  "prac.bpred": "Cite uma estrutura que prevê endereços-alvo de branch.",
  "hold.path.lvs01":
    "HELD-OUT (LVS/PEX): Layout-versus-schematic confere paridade de device/conectividade; extração de parasitics (PEX/SPEF) alimenta timing. Cite uma classe de fail LVS (short/open/device mismatch), e por que SPEF importa após route.",
  "hold.path.clkgt01":
    "HELD-OUT (clock/power gating): Clock gates integrados param clocks de flops ociosos; power gates cortam Vdd de ilhas idle com cuidado de retention/isolation. Cite um ganho de power, e um risco (latência de wakeup / X-props de isolation).",
  "hold.path.coverg01":
    "HELD-OUT (covergroup/SVA): Covergroups amostram bins de cenários interessantes; cover/assert SVA separam hits estilo liveness de properties que devem valer. Cite uma estratégia de bin (cross/illegal), e por que coverage ≠ correctness.",
  "hold.path.skew01":
    "HELD-OUT (skew/jitter): Clock skew é diferença espacial de chegada; jitter é incerteza temporal. Cite como useful skew pode ajudar setup, e por que hold costuma piorar com short paths + skew.",
  "prac.lvs": "O que o LVS compara entre layout e schematic?",
  "prac.em_ir":
    "Cite um problema de confiabilidade causado por alta densidade de corrente no metal.",
  "prac.clock_gate": "O que o clock gating impede flops idle de fazer?",
  "prac.lec": "O que logic equivalence checking prova sobre dois netlists?",
  "prac.covergroup": "O que bins de covergroup medem na verificação?",
  "prac.skew": "Como clock skew difere de jitter?",
  "hold.path.hazard01":
    "HELD-OUT (pipeline hazards): Hazards estruturais, de dados (RAW/WAR/WAW) e de controle stallam ou squasam trabalho. Cite um fix clássico de RAW sem stall completo, e por que hazards de controle se ligam a preditores.",
  "hold.path.forward01":
    "HELD-OUT (forwarding/bypass): Muxes de bypass roteiam resultados de ALU/memória para ops dependentes mais jovens antes do writeback. Cite um stall residual (load-use), e o que ainda exige interlocking.",
  "hold.path.gds01":
    "HELD-OUT (GDS/LEF/DEF): GDSII/OASIS envia polígonos à mask shop; LEF abstrai abstracts de célula; DEF faz place/route do design. Cite um handoff que cada tipo de arquivo possui num fluxo estilo OpenROAD.",
  "hold.path.walloc01":
    "HELD-OUT (write policies): Write-allocate vs no-write-allocate; write-back vs write-through. Cite um ganho de tráfego de write-back+allocate em stores temporais, e quando write-through simplifica coerência.",
  "prac.forward": "Que stall residual costuma restar apesar de forwarding de ALU?",
  "prac.gds_def": "Qual arquivo tipicamente carrega células placed e routes para tools físicas?",
  "prac.amat": "Escreva a fórmula AMAT em palavras: hit time, miss rate, miss penalty.",
  "prac.write_policy": "Contraste write-back com write-through num store hit.",
  "hold.path.systolic01":
    "HELD-OUT (systolic/TPU): Arrays sistólicos fazem stream de partial sums por uma grade de MACs para matmul denso. Cite um ganho de data-reuse vs loop escalar de CPU, e um desafio de mapping (tiling/padding de shape).",
  "hold.path.sriov01":
    "HELD-OUT (SR-IOV/VFIO): SR-IOV expõe virtual functions de um PF; VFIO/IOMMU isola DMA aos address spaces do guest. Cite um ganho de latência vs emulação pure virtio, e por que um IOMMU é necessário para assignment seguro.",
  "hold.path.raft01":
    "HELD-OUT (Raft/Paxos): Consenso elege um leader e replica um log para state machines tolerantes a falha. Cite uma property de safety (election/term), e quando linearizability importa mais que caches eventual.",
  "hold.path.bloom01":
    "HELD-OUT (Bloom/cuckoo): Bloom filters testam membership de conjunto com erros one-sided; cuckoo hashing dá bounds de lookup no pior caso. Cite uma implicação de false-positive, e um uso em caches/redes (early reject).",
  "hold.path.quine01":
    "HELD-OUT (Quine–McCluskey/Petrick): Minimização exata de dois níveis enumera prime implicants e depois resolve covering. Cite uma parede de escala vs heurísticas Espresso, e o que o método de Petrick seleciona entre primes.",
  "prac.systolic": "Que célula aritmética é o workhorse de um array sistólico de matmul?",
  "prac.sriov": "Por que assignment SR-IOV precisa de um IOMMU para DMA do guest?",
  "prac.raft": "Que estrutura replicada o Raft usa para concordar em comandos de state machine?",
  "prac.bloom": "Que erro um Bloom filter pode cometer em testes de membership?",
  "prac.quine": "O que Quine–McCluskey enumera antes do covering?",
  "hold.path.spectre01":
    "HELD-OUT (Spectre/Meltdown): Execução especulativa pode deixar side effects microarquiteturais (timing de cache) que vazam segredos entre isolation. Cite uma classe de mitigação (fences/IBRS/retpoline/site isolation), e por que só flush é incompleto.",
  "hold.path.rowhammer01":
    "HELD-OUT (Rowhammer): Ativação repetida de row pode flipar bits em rows vizinhas de DRAM. Cite uma defesa (TRR/ECC/refresh), e por que ECC puro pode não parar faults multi-bit mirados.",
  "hold.path.sidechan01":
    "HELD-OUT (side-channels): Canais de timing, power, EM e contenção vazam segredos sem quebrar isolation de ISA. Cite um canal de recurso compartilhado (cache/TLB/porta SMT), e uma disciplina software constant-time.",
  "hold.path.firrtl01":
    "HELD-OUT (FIRRTL/MLIR): Chisel baixa para FIRRTL IR antes de Verilog; dialects estilo MLIR habilitam transforms. Cite uma razão de um IR ajudar (passes/inferência de width), e o que ainda deve ser verificado após emission.",
  "hold.path.llvm01":
    "HELD-OUT (LLVM/HDL flows): Compiladores de software (LLVM) e de hardware compartilham ideias de IR/pass mas diferem em timing/resources. Cite uma analogia (SSA≈nets), e uma preocupação só de hardware que IRs de software omitem (clocks/reset/area).",
  "prac.rowhammer": "Que modo de falha de DRAM flipa bits em rows vizinhas sob hammering?",
  "prac.sidechannel": "Cite uma regra constant-time usada para reduzir side-channels de timing.",
  "prac.firrtl": "Para que IR o Chisel tipicamente baixa antes de Verilog?",
  "hold.path.nbti01":
    "HELD-OUT (NBTI/HCI/TDDB): Instabilidade bias-temperature, hot-carrier injection e breakdown de óxido deslocam thresholds ao longo da vida. Cite um impacto de timing (erosão de setup slack), e uma resposta de guardband/monitor.",
  "hold.path.thermal01":
    "HELD-OUT (thermal/DVFS): Temperatura de junção e caps de power forçam DVFS/throttling. Cite um performance cliff sob thermal wall, e um loop sensor/policy (Tj → freq/voltage).",
  "hold.path.ssc01":
    "HELD-OUT (SSC/jitter): Spread-spectrum clocking modula a frequência para baixar picos de EMI; jitter é incerteza de timing. Cite um ganho de EMI, e um custo de análise de timing do SSC.",
  "hold.path.nvlink01":
    "HELD-OUT (NVLink/Infinity Fabric): Fabrics de scale-up de vendor oferecem maior bandwidth de coerência GPU/CPU que PCIe commodity. Cite um ganho de workload (all-reduce/model parallel), e um custo de portability vs CXL/PCIe aberto.",
  "hold.path.antenna01":
    "HELD-OUT (antenna rules): Metal longo ligado a um gate durante steps de processo pode carregar e danificar óxido. Cite um fix (diode/jumper), e quando checks de antenna DRC disparam no fluxo.",
  "prac.nbti": "Cite um mecanismo de aging de transistor que desloca threshold ao longo da vida.",
  "prac.dvfs": "Que dois knobs o DVFS tipicamente escala sob um cap térmico?",
  "prac.ssc": "Por que placas usam spread-spectrum clocking para EMI?",
  "prac.nvlink":
    "Cite um padrão de comunicação multi-GPU que se beneficia de bandwidth classe NVLink.",
  "prac.antenna": "De que risco de processo as regras DRC de antenna protegem o gate oxide?",
  "hold.path.sky13001":
    "HELD-OUT (Sky130/OpenLane): PDKs abertos + OpenLane/OpenROAD automatizam RTL-to-GDS. Cite uma liberdade (PDK/tooling aberto), e um passo ainda difícil (corner de signoff/limpeza de DRC).",
  "hold.path.nextpnr01":
    "HELD-OUT (nextpnr/Yosys): Yosys sintetiza; nextpnr faz place-and-route em fluxos FPGA abertos. Cite uma classe de arquivo de handoff (JSON/eblif), e por que timing ainda precisa de um device database.",
  "hold.path.euv01":
    "HELD-OUT (EUV/multi-patterning): EUV encurta o comprimento de onda para pitches mais finos; multi-patterning divide layouts quando a ótica limita. Cite um ganho de densidade, e um custo (contagem de máscaras/defeitos estocásticos).",
  "hold.path.asap701":
    "HELD-OUT (ASAP7/academic PDKs): PDKs preditivos habilitam pesquisa sem NDAs de foundry. Cite um uso de pesquisa (exploração de arch), e uma razão de a correlação com silício ainda ser limitada.",
  "prac.sky130": "Cite uma tool aberta de RTL-to-GDS frequentemente emparelhada com o PDK Sky130.",
  "prac.nextpnr": "O que o nextpnr faz depois da síntese Yosys em fluxos FPGA abertos?",
  "prac.finfet": "Que estilo de transistor 3D envolve um canal fin com o gate?",
  "prac.euv": "Que tecnologia de litografia usa luz ~13,5 nm para pitches finos?",
  "prac.cocotb": "Que linguagem dirige testbenches cocotb?",
  "hold.path.gaa01":
    "HELD-OUT (GAA/nanosheet/CFET): Gate-all-around nanosheets melhoram eletrostática além de FinFET; CFET empilha n/p. Cite um ganho de scaling, e um desafio de integração (R/C parasítico / complexidade de processo).",
  "hold.path.spice01":
    "HELD-OUT (SPICE/BSIM): Simuladores de circuito integram modelos de device (BSIM) para precisão analógica que STA abstrai. Cite uma pergunta que SPICE responde melhor que STA gate-level, e um custo (runtime/setup).",
  "hold.path.ptsta01":
    "HELD-OUT (PrimeTime/Tempus-class STA): Engines de STA de signoff consomem SDC + SPEF + libraries em corners. Cite um report em que você confia antes do tapeout (WNS/TNS/violators), e por que multi-corner multi-mode importa.",
  "hold.path.synthtool01":
    "HELD-OUT (Genus/DC-class synth): Síntese lógica mapeia RTL para gates sob constraints de timing/area/power. Cite um input de constraint (SDC), e uma razão de rodar LEC pós-synth antes do P&R.",
  "hold.path.jasper01":
    "HELD-OUT (Jasper/VC Formal-class): Property checking prova assertions SVA ou acha counters. Cite uma classe de bug que formal pega antes da sim random, e um limite (espaço de estados / constraints incompletas).",
  "prac.gaa": "O que significa GAA em stacks avançados de transistor?",
  "prac.spice": "Cite uma análise que SPICE faz e STA gate-level tipicamente não.",
  "prac.wns": "O que o WNS reporta num dashboard de signoff de timing?",
  "prac.cts": "O que o CTS constrói durante place-and-route?",
  "prac.synth_sdc":
    "Que classe de arquivo de constraint comumente dirige o timing da síntese lógica?",
  "prac.formal_prop": "O que um property checker formal tenta provar ou refutar?",
  "hold.path.rocket01":
    "HELD-OUT (Rocket/BOOM/CVA6/Ibex): Cores RISC-V abertos vão do Ibex 3-estágios ao BOOM OoO e CVA6 application-class. Cite um eixo que difere (in-order vs OoO / privilege), e uma razão de cores abertos ajudarem ensino/pesquisa.",
  "hold.path.circt01":
    "HELD-OUT (MLIR/CIRCT): CIRCT traz dialects MLIR para compilação de hardware (FIRRTL→HW→SV). Cite um ganho estilo pass compartilhado com compiladores de software, e uma preocupação só de hardware (clocks/resets).",
  "hold.path.cuda01":
    "HELD-OUT (CUDA/ROCm/OpenCL): Modelos de programação GPU expõem grids de threads/wavefronts sobre hardware SIMT. Cite uma alavanca de occupancy/hierarquia de memória, e uma tensão de portability entre CUDA vs ROCm/OpenCL.",
  "hold.path.mpi01":
    "HELD-OUT (MPI/OpenMP): OpenMP compartilha memória num nó; MPI passa mensagens entre ranks. Cite uma regra de quando usar cada um, e um padrão híbrido (OpenMP+MPI) em clusters multi-socket.",
  "hold.path.onnx01":
    "HELD-OUT (ONNX/TVM/XLA): Formatos de troca de ML e compiladores baixam graphs para kernels/aceleradores. Cite um ganho de handoff (graph portátil), e uma preocupação de lowering (layout/quantization/fusion).",
  "hold.path.tlbshoot01":
    "HELD-OUT (TLB shootdown): Depois de updates de page-table, CPUs remotos devem invalidar entradas TLB stale. Cite um papel de inter-processor interrupt, e por que shootdowns machucam a escalabilidade de mmap/munmap frequentes.",
  "prac.rocket": "Cite um gerador de core RISC-V aberto usado em ensino/pesquisa.",
  "prac.circt": "Que projeto baseado em MLIR mira dialects de compilação de hardware?",
  "prac.cuda": "Que modelo de hardware paralelo o CUDA mira principalmente?",
  "prac.mpi": "O MPI mira principalmente threads de memória compartilhada ou ranks distribuídos?",
  "prac.onnx": "O que o ONNX troca entre tools de ML?",
  "prac.tlb_shootdown":
    "Por que CPUs remotos devem fazer flush de entradas TLB após alguns updates de page-table?",
  "hold.path.rat01":
    "HELD-OUT (RAT/freelist): A register alias table mapeia regs arch para tags físicas; freelists reciclam temps. Cite um ganho de rename (WAR/WAW), e o que acontece com a RAT num restore de mispredict.",
  "hold.path.tilelink01":
    "HELD-OUT (TileLink/CHI/ACE): Protocolos cache-coherent on-chip (TileLink, AMBA CHI/ACE) carregam permissions, não só beats. Cite uma classe de mensagem de coerência (Acquire/Release/Probe), e uma diferença vs AXI4 non-coherent.",
  "hold.path.wishbone01":
    "HELD-OUT (Wishbone/AHB/APB): Barramentos on-chip simples trocam features por facilidade. Cite um uso clássico Wishbone/AHB em SoCs MCU, e quando APB é preferido para peripherals.",
  "hold.path.storeset01":
    "HELD-OUT (store sets/memory disambig): Preditores advinham se um load faz alias com store mais antigo para evitar stalls conservadores. Cite um custo de mispredict, e por que disambiguation estática perfeita é difícil.",
  "hold.path.scoreboard01":
    "HELD-OUT (scoreboard scheduling): Scoreboards estilo CDC 6600 rastreiam readiness de ops sem rename completo. Cite uma limitação vs tags Tomasulo, e uma classe de hazard ainda enforced.",
  "prac.lsq": "Que estrutura rastreia loads e stores in-flight num core OoO?",
  "prac.rat": "Que tabela mapeia registradores arquiteturais para tags físicas de rename?",
  "prac.apb":
    "Qual barramento AMBA é tipicamente usado para registradores de peripheral de baixa bandwidth?",
  "prac.store_set": "O que preditores store-set tentam adivinhar sobre loads e stores?",
  "prac.scoreboard_sched":
    "Que estrutura clássica de issue rastreia readiness de operandos sem rename completo?",
  "hold.path.victim01":
    "HELD-OUT (victim/inclusive/exclusive): Victim caches guardam linhas recentemente evicted; hierarquias inclusive vs exclusive mudam comportamento de snoop/filter. Cite um ganho de conflict-miss de victim cache, e uma implicação de directory/filter da inclusivity.",
  "hold.path.dircoh01":
    "HELD-OUT (directory vs snoop): Directories rastreiam sharers; broadcast snoops perguntam a todos. Cite um ganho de escala de directories, e um custo de latência/storage vs snooping de sistema pequeno.",
  "hold.path.perceptron01":
    "HELD-OUT (perceptron predictor): Preditores de branch perceptron aprendem correlações de history com pesos. Cite um ganho de long-history vs bimodal simples, e um custo de training (storage/latência de weights).",
  "hold.path.btbras01":
    "HELD-OUT (BTB+RAS): O BTB faz cache de PCs-alvo; o RAS empilha endereços de return. Cite um desafio de branch indireto para BTBs, e o que corrompe a profundidade do RAS num mismatch call/return.",
  "prac.tage": "O que o TAGE varia entre suas tabelas de preditor?",
  "prac.ras": "Que estrutura prevê endereços-alvo de return de função?",
  "prac.stride_pref": "Que padrão de endereço um stride prefetcher procura?",
  "prac.btb": "O que um BTB faz cache para branches taken?",
  "hold.path.celem01":
    "HELD-OUT (C-element/Muller): Um Muller C-element espera os inputs concordarem antes de comutar — o coração de handshake do async QDI. Cite um hazard que ele evita vs um AND simples, e um uso em pipelines async.",
  "hold.path.bundled01":
    "HELD-OUT (bundled-data vs QDI): Async bundled-data casa delays com paths matched; QDI tolera delays arbitrários de gate. Cite uma assunção de timing que bundled-data ainda precisa, e um custo de área da codificação QDI.",
  "hold.path.adc01":
    "HELD-OUT (ADC/DAC): Conversores ligam tensões contínuas a códigos digitais. Cite uma métrica (ENOB/SNR/INL/DNL), e um papel de filtro anti-alias ou de reconstrução.",
  "hold.path.vco01":
    "HELD-OUT (PLL/VCO/DLL): PLLs travam um VCO a uma referência; DLLs fazem delay-lock sem loop de VCO. Cite uma fonte de jitter dentro de um PLL, e um uso de sistema (clock multiply vs deskew).",
  "hold.path.ldo01":
    "HELD-OUT (LDO/buck/bandgap): Reguladores entregam rails limpos; bandgaps fazem referências PTAT/CTAT. Cite um tradeoff eficiência vs ruído (buck vs LDO), e por que blocos digitais ainda se importam com PSRR/IR drop.",
  "prac.celement": "Quando um Muller C-element muda sua saída?",
  "prac.qdi": "Que classe de delay o QDI é desenhado para tolerar em gates?",
  "prac.enob": "O que o ENOB mede num ADC além da largura nominal em bits?",
  "prac.vco": "Que bloco oscilador fica dentro de um PLL charge-pump típico?",
  "prac.ldo":
    "Cite uma razão para escolher um LDO em vez de um buck para um rail analógico silencioso.",
  "hold.path.ret01":
    "HELD-OUT (retention/always-on): Retention flops salvam estado através de power gate; ilhas always-on mantêm controle crítico vivo. Cite um ganho de energia, e um fardo de verificação (sequências save/restore).",
  "hold.path.nrz01":
    "HELD-OUT (NRZ vs PAM4): NRZ é dois níveis; PAM4 empacota dois bits/symbol com SNR mais apertado. Cite uma razão de reach/power para ficar em NRZ, e um custo de DSP/FEC que chega com PAM4.",
  "prac.isolation": "Por que inserir isolation cells nas saídas de um domain desligado?",
  "prac.retention": "O que retention flops preservam através de power gating?",
  "prac.level_shift": "Quando level shifters são necessários entre ilhas de lógica?",
  "prac.scan_chain": "Que estrutura de teste de fabricação costura flops num path de shift?",
  "prac.nrz": "Quantos níveis de tensão o signaling NRZ clássico usa por UI?",
  "hold.path.wormhole01":
    "HELD-OUT (wormhole vs store-and-forward): Wormhole encaminha flits conforme chegam; store-and-forward espera o packet inteiro. Cite um ganho de latência/buffer do wormhole, e um risco de blocking sem VCs suficientes.",
  "hold.path.deadlock01":
    "HELD-OUT (deadlock/livelock): Deadlock é espera circular em buffers/canais; livelock é progresso sem entrega útil. Cite um método de prevenção (turn model/VC escape), e uma preocupação de fairness sob misrouting propenso a livelock.",
  "hold.path.alloc01":
    "HELD-OUT (VC/SW allocators): Routers alocam virtual channels e depois ports de switch a cada ciclo. Cite um estágio de allocator separável, e uma alavanca de QoS (priority/age) em conflitos.",
  "prac.noc":
    "Que fabric on-chip substitui grandes barramentos compartilhados por routers e links?",
  "prac.wormhole": "O wormhole switching espera o packet inteiro antes de encaminhar flits?",
  "prac.xy":
    "Que política deadlock-free de mesh roteia uma dimensão por completo antes da próxima?",
  "prac.deadlock": "Que falha de espera circular pode congelar uma rede de routers com buffer?",
  "prac.sw_alloc": "Que estágio do router concede ports do crossbar depois da alocação de VC?",
  "hold.path.adaptive01":
    "HELD-OUT (adaptive routing): Routers adaptativos escolhem entre ports produtivos usando congestion. Cite um ganho de load-balance vs XY puro, e um risco de deadlock se a adaptivity para irrestrita.",
  "hold.path.turn01":
    "HELD-OUT (turn models): Odd-even e west-first proíbem turns que fecham ciclos de dependência de canal. Cite uma liberdade que eles mantêm vs DOR puro, e que property eles preservam.",
  "hold.path.credit01":
    "HELD-OUT (credit-based flow control): O upstream rastreia buffers livres downstream via credits. Cite um overrun que isso previne, e como credits interagem com virtual channels.",
  "hold.path.offer01":
    "HELD-OUT (offered load/saturation): Throughput sobe com injection rate até a saturação; hotspots colapsam cedo. Cite uma feature da curva (knee), e um padrão de tráfego que satura antes do uniform random.",
  "hold.path.headflit01":
    "HELD-OUT (head/body/tail flits): Head flits carregam info de rota e reservam resources; body/tail seguem. Cite um estado que um head instala no router, e o que um tail libera.",
  "prac.adaptive":
    "Que sinal local routers adaptativos costumam usar para escolher entre ports produtivos?",
  "prac.turn_model":
    "O que modelos de turn odd-even proíbem para manter dependências de canal acíclicas?",
  "prac.saturation":
    "O que acontece com a latência quando offered load passa o knee de saturação da rede?",
  "prac.fattree": "Cite uma topologia hierárquica com rica path diversity usada em datacenters.",
  "prac.head_flit": "Que tipo de flit carrega informação de rota e reserva estado do path?",
  "hold.path.rvstream01":
    "HELD-OUT (ready/valid): Uma transferência só dispara quando valid∧ready no mesmo ciclo. Cite um ganho de backpressure, e o que um skid buffer absorve quando ready cai tarde.",
  "hold.path.skid01":
    "HELD-OUT (skid/elastic buffer): Skid buffers registram payload quando ready downstream cai depois do upstream já ter committed. Cite um ganho de timing closure, e como elastic pipelines implementam design latency-insensitive.",
  "hold.path.axis01":
    "HELD-OUT (AXI-Stream/Avalon-ST): Protocolos streaming carregam beats de dados com ready/valid e sidebands opcionais (TLAST/TKEEP). Cite um sideband de packetizing, e um uso em pipelines DSP/vídeo.",
  "hold.path.rowbuf01":
    "HELD-OUT (row buffer): Rows abertas de DRAM acertam nos sense amps; conflitos fecham/reabrem rows. Cite um ganho de locality de row hits, e uma policy de scheduler que equilibra fairness vs throughput.",
  "prac.ready_valid": "Quando um handshake ready/valid completa a transferência de um beat?",
  "prac.skid": "Que problema um skid buffer resolve quando ready cai um ciclo tarde?",
  "prac.axis": "Cite um sideband opcional de AXI-Stream usado para marcar fim de packet.",
  "prac.row_buffer": "Que estrutura on-DRAM torna acessos consecutivos à mesma row mais baratos?",
  "prac.numa": "Em NUMA, por que acessos de memória remote podem custar mais que locais?",
  "hold.path.atomic01":
    "HELD-OUT (atomics/LL-SC/CAS): LL/SC e CAS implementam updates lock-free; SC fails espúrios precisam de loops de retry. Cite um risco ABA, e uma estrutura microarch envolvida (store buffer/cache line lock).",
  "hold.path.smmu01":
    "HELD-OUT (IOMMU/SMMU/VT-d): DMA de device é traduzido/isolado como memória virtual de CPU. Cite um ganho de segurança para passthrough/VFIO, e um imposto de performance (IOTLB misses).",
  "hold.path.hugepage01":
    "HELD-OUT (huge pages/THP): Pages maiores cortam pressão de TLB e profundidade de walk. Cite um ganho de TLB-miss, e um risco de fragmentação/latência de transparent huge pages.",
  "prac.llsc": "Que condição faz um store-conditional falhar depois de um load-linked?",
  "prac.asid":
    "Que tag de TLB reduz a necessidade de flush de todas as translations no context switch?",
  "prac.huge_page": "Cite um benefício de TLB de usar huge pages.",
  "hold.path.ltl01":
    "HELD-OUT (LTL/CTL safety/liveness): Lógicas temporais especificam properties always/eventually; safety é refutável por prefixo finito, liveness precisa de comportamento infinito. Cite um exemplo safety vs liveness, e uma ideia de engine de model-checking (Buchi/fix).",
  "hold.path.robdd01":
    "HELD-OUT (ROBDD): BDDs ordered reduzidos são canônicos para uma ordem fixa de variáveis. Cite um ganho de equivalence-checking, e um risco de blow-up por ordem ruim.",
  "hold.path.shannon01":
    "HELD-OUT (Shannon expansion): f = x·f_x + x'·f_x' decompõe funções Booleanas. Cite um uso em construção de BDD/decomposição mux, e como cofatores se relacionam à identidade.",
  "hold.path.safety01":
    "HELD-OUT (safety vs liveness proofs): Bugs de safety têm counterexamples finitos; liveness precisa de paths infinitos fair. Cite um estilo de assertion para cada, e por que BMC é naturalmente mais forte em safety.",
  "hold.path.petri01":
    "HELD-OUT (Petri nets): Places/transitions modelam concurrency e dependência causal além de FSMs. Cite um padrão de concurrency mais fácil em Petri nets que num FSM único, e uma pergunta de análise (reachability/deadlock).",
  "prac.shannon_bool": "Escreva a expansão de Shannon de f na variável x.",
  "prac.ratioed": "Por que famílias de lógica ratioed são sensíveis ao sizing dos devices?",
  "prac.noise_margin2": "Como VIL/VIH se relacionam com noise margins NML/NMH?",
  "prac.mealy_moore2": "Onde uma saída Mealy é função de estado e input?",
  "prac.state_encoding": "Cite um tradeoff de encoding one-hot versus binário de estado.",
  "prac.sat": "Que forma normal os solvers SAT clássicos recebem como input?",
  "prac.ltl_safety": "'always not error' é uma property de safety ou de liveness?",
  "hold.path.si01":
    "HELD-OUT (signal integrity/crosstalk): Switching de aggressor acopla em nets vítimas, deslocando delay e noise. Cite um risco de delay-pushout, e um fix (spacing/shielding/buffering).",
  "hold.path.lbist01":
    "HELD-OUT (LBIST/ATPG/fault sim): Logic BIST gera patterns on-chip; ATPG mira faults stuck-at/transition. Cite uma métrica de coverage, e uma razão de precisar fault simulation após gerar patterns.",
  "hold.path.pr01":
    "HELD-OUT (place & route/floorplan): Floorplan define macros/power; PnR legaliza cells e roteia metals sob congestion/timing. Cite um sintoma de congestion, e um loop com STA após route.",
  "prac.sta": "O que a static timing analysis checa sem vetores de input?",
  "prac.ir_drop": "Como IR drop na power grid pode afetar o delay de um gate?",
  "prac.lbist": "Onde patterns de LBIST são tipicamente gerados para teste in-system?",
  "prac.place_route": "Cite um objetivo da legalization durante place and route.",
  "hold.path.ahb01":
    "HELD-OUT (AMBA AHB/APB vs AXI): AHB é single-layer pipelined; APB é peripheral simples; AXI tem canais independentes. Cite um uso de APB, e um recurso AXI que AHB não tem (burst out-of-order/canais ready-valid).",
  "hold.path.chi01":
    "HELD-OUT (AMBA CHI/ACE): ACE estende AXI com coherency; CHI é protocolo coerente em camadas para interconnects escaláveis. Cite uma classe de mensagem de coherency, e uma razão de CHI servir multi-chip/mesh melhor que ACE-Lite clássico.",
  "hold.path.tlm01":
    "HELD-OUT (SystemC/TLM): TLM-2.0 modela transactions acima de RTL para performance cedo. Cite um uso de transport blocking vs non-blocking, e um tradeoff de accuracy vs RTL cycle-accurate.",
  "prac.cdr": "Que bloco recupera um clock de amostragem a partir de um stream SERDES?",
  "prac.ahb": "Qual bus AMBA é tipicamente usado para peripherals simples de baixa banda?",
  "prac.chi": "Que problema ACE/CHI resolvem além de moves básicos de dados AXI?",
  "prac.tlm": "Que abstração o TLM usa em vez de togglear cada fio RTL?",
  "hold.path.issue01":
    "HELD-OUT (issue/RS): Reservation stations guardam ops até operandos ready; a largura de issue limita ILP. Cite uma razão de stall (port/operand), e uma diferença entre terminologia de issue e dispatch.",
  "hold.path.fpu01":
    "HELD-OUT (FPU pipeline): FP add/mul precisam align/normalize/round; div/sqrt são long-latency. Cite uma preocupação de rounding IEEE, e uma razão de FP ter pipes/RS separados do integer.",
  "hold.path.vector01":
    "HELD-OUT (SIMD/vector): SIMD empacotado e vetores longos amortizam fetch em muitas lanes. Cite uma preocupação de strip-mining/vl, e uma diferença versus ILP OOO escalar.",
  "prac.rename": "Quais false dependencies o register renaming elimina?",
  "prac.issue_rs": "Onde ops esperam operandos antes da execução numa máquina estilo Tomasulo?",
  "prac.cla": "Que dois sinais o carry-lookahead calcula para acelerar adição?",
  "prac.fpu": "Cite um passo extra que FP add precisa além de integer add.",
  "prac.vector": "O que um registrador de vector length controla numa unidade vetorial?",
  "hold.path.aes01":
    "HELD-OUT (AES/SHA accelerators): Engines de crypto trocam área por throughput constant-time; chaves devem ficar fora de buses gerais. Cite uma ideia de estrutura de round AES (SubBytes/MixColumns), e uma razão de isolamento DMA/key-vault importar.",
  "hold.path.trng01":
    "HELD-OUT (TRNG/PUF): TRNGs colhem entropia física; PUFs derivam chaves únicas por device a partir de variação de processo. Cite uma preocupação de health test de entropia, e um uso de PUF (key storage sem NVM).",
  "hold.path.trustzone01":
    "HELD-OUT (TrustZone/TEE/SGX-class): Secure worlds isolam código/dados trusted do rich OS. Cite um papel de world-switch/monitor, e um risco residual (side channel/peripheral comprometido).",
  "hold.path.amaranth01":
    "HELD-OUT (Amaranth/MyHDL/Spinal-class generators): HDLs em Python/Scala geram RTL com tooling de software. Cite um benefício versus Verilog à mão (parameterization/tests), e um deliverable ainda necessário para silício (Verilog/VHDL sintetizável).",
  "hold.path.cordic01":
    "HELD-OUT (CORDIC): Shift-add iterativo calcula rotate/transcendentals sem multipliers completos. Cite um modo (rotation/vectoring), e um ganho de recurso versus LUT/multiplier grande.",
  "prac.side_channel":
    "Cite um canal físico ou microarquitetural que pode vazar timing dependente de segredo.",
  "prac.aes":
    "Por que material de chave AES deve ficar fora de um memory bus general-purpose quando possível?",
  "prac.trng": "O que um true random number generator colhe que um PRNG não colhe?",
  "prac.tee": "O que um trusted execution environment isola do rich OS?",
  "prac.amaranth":
    "Cite uma razão de times gerarem RTL a partir de um HDL de alto nível como Amaranth ou Chisel.",
  "prac.cordic":
    "Que estilo aritmético o CORDIC usa em vez de multipliers grandes para rotate/transcendentals?",
  "hold.path.plru01":
    "HELD-OUT (cache replacement/PLRU): Pseudo-LRU aproxima LRU com menos bits; thrashing ainda dói. Cite um tradeoff PLRU vs true-LRU, e um sintoma de workload de uma bad replacement policy.",
  "hold.path.prefetch01":
    "HELD-OUT (prefetch/stride): Prefetchers de hardware aprendem strides/streams para esconder latência de memória. Cite um padrão útil, e um risco de pollution quando o prefetch erra.",
  "hold.path.directory01":
    "HELD-OUT (directory coherence): Directories rastreiam sharers para evitar broadcast snoops em escala. Cite um ganho de scalability versus snooping, e um custo de storage/latency do directory.",
  "prac.kmap_pair": "O que o emparelhamento de 1s adjacentes num K-map elimina de um product term?",
  "prac.duality": "Enuncie o dual de X + (Y · Z) sob dualidade Booleana.",
  "prac.xor_parity": "Por que XOR é um bloco natural para parity e adders?",
  "prac.transmission_gate": "Por que um transmission gate CMOS passa strong 0 e strong 1?",
  "prac.dynamic_logic":
    "Que risco de precharge/evaluate torna dynamic logic sensível a charge sharing?",
  "prac.forbidden_zone": "O que dá errado se Vin fica na região proibida entre VIL e VIH?",
  "prac.fanout_rc": "Como fanout grande atrasa uma edge mesmo com noise margins OK?",
  "prac.logic_family":
    "Por que famílias de lógica misturadas devem respeitar thresholds com cuidado?",
  "prac.glitch_hazard":
    "Que spike momentâneo de saída é um hazard static-1/0 durante mudança de input?",
  "prac.output_registered":
    "Cite um benefício de registrar saídas de FSM versus outs Mealy combinacionais puras.",
  "prac.async_reset": "Que preocupação de recovery/removal aparece com resets assíncronos de FSM?",
  "prac.onehot_safe": "Por que um estado one-hot multi-hot pode ser perigoso sem recovery safe?",
  "prac.cdc": "Por que um único flip-flop costuma ser inseguro ao amostrar um input async?",
  "prac.plru": "O que o pseudo-LRU aproxima com menos bits de status?",
  "prac.prefetch": "Cite um risco quando um prefetcher de hardware puxa lines inúteis.",
  "hold.path.tsv01":
    "HELD-OUT (2.5D/3D/TSV/HBM): HBM empilha DRAM com TSVs ao lado de um logic die num interposer/RDL. Cite um ganho de bandwidth/energy, e um desafio térmico ou de repair de stacks 3D.",
  "hold.path.pim01":
    "HELD-OUT (processing-in-memory): PIM/near-memory compute corta energia de data movement em kernels memory-bound. Cite um ganho de bandwidth, e uma dificuldade de programming/coherence versus caches do host CPU.",
  "hold.path.roce01":
    "HELD-OUT (RDMA/RoCE): Remote direct memory access contorna cópias de kernel; RoCE roda RDMA sobre Ethernet/UDP/IP. Cite um ganho de latency, e uma preocupação de reliability (lossless PFC/congestion).",
  "hold.path.approx01":
    "HELD-OUT (approximate/stochastic compute): Trocar bit-exactness por energy/area em apps tolerantes a erro (ML/media). Cite uma técnica (reduced precision/voltage overscaling), e um guardrail de correctness.",
  "hold.path.photonic01":
    "HELD-OUT (silicon photonics): Links ópticos prometem alta BW-density e reach versus SERDES elétrico. Cite um custo de conversão E/O, e um desafio de alignment de packaging.",
  "prac.hbm_tsv": "Que interconnect vertical é central em stacks HBM de DRAM?",
  "prac.pim": "Que custo de energia o processing-in-memory tenta evitar?",
  "prac.roce": "O que o RoCE carrega sobre fabrics Ethernet?",
  "prac.approx": "Cite uma classe de aplicação que pode tolerar aritmética aproximada.",
  "prac.photonic":
    "Cite um passo de conversão que chips elétricos ainda precisam para links silicon-photonic.",
  "hold.path.decap01":
    "HELD-OUT (tap/decap/filler): Well taps amarram bulk; decap combate IR drop di/dt; fillers satisfazem density. Cite uma razão de reliability para taps, e uma razão de power-integrity para cells de decap.",
  "hold.path.rvv01":
    "HELD-OUT (RISC-V Vector): RVV usa strip-mining com vl/vtype em vez de larguras SIMD fixas. Cite um knob vl/SEW/LMUL, e uma razão de comportamento tail/mask agnostic importar para kernels portáteis.",
  "hold.path.pdk01":
    "HELD-OUT (open PDKs): sky130/gf180/asap7 fornecem rules, libs e primitives para tapeouts abertos. Cite um deliverable de PDK que um fluxo digital consome, e um risco foundry-specific ao portar RTL.",
  "hold.q1.bool07":
    "HELD-OUT: Simplifique F = A·B + A·B' com álgebra Booleana. Qual literal único resta, e que lei remove B?",
  "hold.q1.bool08":
    "HELD-OUT: Por que XOR pode implementar odd parity de muitos bits com uma árvore de XORs de 2 entradas?",
  "hold.q1.cmos07":
    "HELD-OUT: Num NAND CMOS estático, por que a rede pull-up é dois PMOS em paralelo?",
  "hold.q1.cmos08":
    "HELD-OUT: O que acontece com Vout de um pass gate NMOS tentando passar um nível high sem restoration?",
  "hold.q1.abs07":
    "HELD-OUT: Como um logic-1 válido ainda pode falhar timing mesmo quando VOH > VIH do próximo gate?",
  "hold.q1.abs08": "HELD-OUT: Por que noise margins encolhem se VOL sobe mais perto de VIL?",
  "hold.q1.fsm07":
    "HELD-OUT: Por que uma saída Mealy pode glitch quando inputs mudam mesmo com estado estável?",
  "hold.q1.fsm08":
    "HELD-OUT: Cite uma razão de FSMs one-hot simplificarem next-state logic ao custo de mais flip-flops.",
  "hold.q1.seq07":
    "HELD-OUT: Que risco de hold-time aparece quando um short path quase não tem delay entre flops de launch e capture?",
  "hold.q1.seq08":
    "HELD-OUT: Por que clock skew pode roubar do budget de setup num data path multi-cycle?",
  "hold.q1.comb07":
    "HELD-OUT: Por que um bloco always_comb puramente combinacional deve evitar assignments incompletos a latches inferidos?",
  "hold.q1.comb08":
    "HELD-OUT: Que risco de síntese aparece se você mistura blocking e nonblocking assignments descuidadamente num always block?",
  "prac.lef_def": "Que arquivo tipicamente carrega coordenadas de cells placed após PnR?",
  "prac.decap": "Que problema de power-integrity cells de decap on-die ajudam a reduzir?",
  "prac.rvv": "Que registrador configura quantos elementos vetoriais estão ativos em RVV?",
  "prac.pdk": "Cite um PDK aberto comumente usado com fluxos educacionais de open tapeout.",
  "hold.path.fusa01":
    "HELD-OUT (FuSa/ISO 26262/ASIL): Functional safety classifica hazards e exige controles de faults systematic + random. Cite uma ideia ASIL (severity/exposure/controllability), e um diagnostic de hardware (lockstep/BIST/ECC).",
  "hold.path.lockstep01":
    "HELD-OUT (lockstep/redundant compute): Dual cores executam em lockstep e comparam; diversificar clocks/layout para pegar common-mode faults. Cite uma resposta a compare-fail, e um custo (area/power/determinism).",
  "hold.path.faultsim01":
    "HELD-OUT (fault sim/coverage): Fault simulation avalia patterns ATPG/BIST contra models stuck-at/transition. Cite uma métrica de coverage, e uma razão de 100% stuck-at ainda perder alguns defects de silício.",
  "hold.path.reedsol01":
    "HELD-OUT (RS/LDPC codes): Reed-Solomon corrige burst symbol errors; LDPC aproxima capacity com decode iterativo. Cite um uso storage/link de RS, e um custo de latency/power de decode FEC forte.",
  "prac.fusa":
    "Que família de standard de safety automotiva introduz níveis ASIL para hazards eletrônicos?",
  "prac.lockstep": "O que cores em lockstep comparam para detectar faults de compute?",
  "prac.ecc": "Que classe de erros de memória o SECDED pode corrigir?",
  "prac.crc": "Um CRC puro tipicamente corrige erros ou só detecta?",
  "prac.boundary_scan": "Que estrutura board-level o JTAG boundary scan testa primariamente?",
  "prac.fault_sim": "O que a fault simulation estima para um conjunto de test patterns?",
  "prac.reed_solomon":
    "Que classe de padrão de erro o Reed-Solomon é especialmente bom em corrigir?",
  "hold.path.bspdn01":
    "HELD-OUT (backside power/BSPDN): Entregar Vdd/Vss pela backside do wafer libera tracks de routing na frontside. Cite um ganho de IR-drop/density, e um desafio de manufacturing (wafer thin, alignment de power via).",
  "hold.path.cowos01":
    "HELD-OUT (CoWoS/EMIB advanced packaging): Interposers/bridges de silício conectam HBM e logic chiplets em alta densidade. Cite um ganho de BW versus substrate orgânico sozinho, e uma preocupação de cost/yield.",
  "hold.path.nanosheet01":
    "HELD-OUT (GAA/nanosheet): Nanosheets gate-all-around melhoram eletrostática além de FinFET em nós avançados. Cite um ganho de short-channel, e um desafio de integração de processo (sheet stacking/CFET).",
  "hold.path.mram01":
    "HELD-OUT (MRAM/RRAM/PCM NVM): Memórias não voláteis embarcadas trocam endurance/retention/write energy de forma diferente de SRAM/Flash. Cite um uso (storage-class/embedded NVM), e uma métrica de reliability a observar.",
  "hold.path.neuro01":
    "HELD-OUT (neuromorphic/spiking): Spikes event-driven podem cortar energia em workloads sensoriais esparsos versus arrays MAC densos. Cite uma ideia de spike coding, e um desafio de programming/tooling versus aceleradores DNN padrão.",
  "hold.path.mixedsig01":
    "HELD-OUT (mixed-signal SoC): ADCs/PLLs/SERDES compartilham substrate com digital; isolation e noise de referência importam. Cite um path de coupling (substrate/supply), e uma tática de isolation (deep N-well/domains separados).",
  "hold.path.hardfloat01":
    "HELD-OUT (hard-float vs soft-float): FPU/vector FP em hardware bate soft-float emulado de libgcc em throughput/latency. Cite uma preocupação de flag ABI/extension, e uma razão de área para MCUs minúsculos ainda usarem soft-float.",
  "prac.bspdn": "Que recurso de routing a entrega de power pela backside libera na frontside?",
  "prac.cowos":
    "Cite uma abordagem de packaging avançado que coloca HBM ao lado da lógica num interposer de silício.",
  "prac.nanosheet":
    "Que estilo de transistor envolve o channel de todos os lados além das fins FinFET?",
  "prac.mram":
    "Cite uma candidata de memória não volátil usada como NVM embarcada ao lado da lógica.",
  "prac.neuro":
    "Que representação esparsa de eventos chips neuromórficos podem usar em vez de frames densos?",
  "prac.mixed_signal": "Cite um path de noise do switching digital para blocos analógicos on-die.",
  "prac.hardfloat":
    "Por que um MCU minúsculo pode omitir FPU de hardware mesmo se o software precisa de floats?",
  "hold.path.clkgate01":
    "HELD-OUT (clock gating): Integrated clock gates param o clock de flops ociosos para cortar dynamic power. Cite um risco de glitch no enable, e uma razão de cells ICG baterem AND gates ad-hoc no clock.",
  "hold.path.pwrgate01":
    "HELD-OUT (power gating): Switches header/footer cortam leakage em domains idle; rush current e isolation importam no wake. Cite uma preocupação de inrush, e uma estratégia de state retention.",
  "hold.path.isolation01":
    "HELD-OUT (isolation/level shifters): Outputs powered-down precisam ser clamped; multi-voltage precisa de level shifters. Cite uma escolha de polaridade de clamp, e uma regra de placement de level-shifter entre domains.",
  "hold.path.retention01":
    "HELD-OUT (retention flops): Flops balloon/save-restore guardam estado enquanto o rail primário é gated. Cite uma necessidade de supply always-on, e um tradeoff de wake latency versus reload completo da memória.",
  "hold.path.multivt01":
    "HELD-OUT (multi-Vt / multi-channel): Cells HVT cortam leakage em paths não críticos; LVT aceleram critical paths ao custo de leakage. Cite um tradeoff STA/leakage, e uma razão de libraries terem vários sabores de Vt.",
  "hold.path.bodybias01":
    "HELD-OUT (body bias / AVS): Forward/reverse body bias modula Vt em runtime; adaptive voltage scaling acompanha workload. Cite um knob leakage vs delay, e um risco (latch-up/noise) de FBB agressivo.",
  "hold.path.subthresh01":
    "HELD-OUT (near/subthreshold): Vdd ultra-baixo corta energy/op mas explode delay e variability. Cite um ganho IoT/sensor, e uma razão de functional yield precisar de margins maiores ou cells especializadas.",
  "prac.multi_vt":
    "Qual sabor de Vt é tipicamente usado em paths não críticos para cortar leakage?",
  "prac.body_bias":
    "Que bias de terminal de transistor pode subir ou baixar Vt efetivo em runtime?",
  "prac.subthreshold":
    "O que acontece com delay e variability quando Vdd entra na região subthreshold?",
  "hold.path.fir01":
    "HELD-OUT (FIR/IIR DSP): FIR é sempre estável com opções de fase linear; IIR é mais barato mas poles exigem cuidado. Cite uma estrutura de convolution/MAC, e uma preocupação de quantização fixed-point.",
  "hold.path.fft01":
    "HELD-OUT (FFT/NCO): FFT fatora DFTs em butterflies; NCOs/DDS sintetizam tons via phase accumulators. Cite uma ideia radix-2, e um problema de spur/phase-truncation em DDS.",
  "hold.path.sigmadelta01":
    "HELD-OUT (ΣΔ ADC/DAC): Oversampling + noise shaping empurram quantization noise para fora de banda; decimation segue. Cite um benefício de OSR, e uma razão de filtros digitais dominarem área após o modulator.",
  "hold.path.can01":
    "HELD-OUT (CAN/CAN-FD): Bus diferencial multi-master com arbitragem por prioridade de ID; FD sobe payload/bitrate. Cite uma ideia dominant/recessive, e uma razão de CRC/ACK existirem na data-link layer.",
  "hold.path.montgomery01":
    "HELD-OUT (Montgomery/modexp): Forma de Montgomery acelera modular multiply para RSA/ECC sem trial division a cada passo. Cite um overhead de transform, e uma razão de side-channel para modexp constant-time.",
  "prac.fir": "Por que um filtro FIR é incondicionalmente estável se os coeficientes são finitos?",
  "prac.fft": "Que algoritmo de rede butterfly fatora um DFT em transforms menores?",
  "prac.sigma_delta":
    "Que combinação deixa conversores ΣΔ empurrarem quantization noise para fora de banda?",
  "prac.can": "Como o CAN clássico decide qual nó vence a arbitragem do bus?",
  "prac.pwm": "Que quantidade de timer define a potência média entregue por um switcher PWM?",
  "prac.montgomery":
    "Que transform de aritmética modular acelera mul-mod repetido sem division a cada passo?",
  "hold.path.ltssm01":
    "HELD-OUT (PCIe LTSSM/PHY): LTSSM percorre detect→polling→config→L0; recovery trata erros. Cite um papel de ordered-set, e uma razão de um link quicar por Recovery.",
  "hold.path.tlp01":
    "HELD-OUT (PCIe TLP/DLLP): TLPs carregam tráfego memory/IO/config/message; DLLPs fazem ACK/NAK/flow control. Cite um tipo de TLP, e uma razão de credits importarem para posted vs non-posted.",
  "hold.path.ace01":
    "HELD-OUT (ACE/CHI coherency): ACE estende AXI com canais de snoop; CHI é protocolo coerente em camadas para meshes escaláveis. Cite uma classe de transação snoop, e uma razão de scalability de CHI bater ACE broadcast clássico em SoCs grandes.",
  "hold.path.brent01":
    "HELD-OUT (Brent-Kung/Kogge-Stone): Adders parallel-prefix trocam profundidade de lógica vs wiring/fanout. Cite um ganho de área/wiring de Brent-Kung vs Kogge-Stone, e uma razão de latency para ainda escolher Kogge-Stone.",
  "hold.path.avalon01":
    "HELD-OUT (Avalon-MM/ST): Interfaces Avalon memory-mapped e streaming da Intel/Altera aparecem em subsystems FPGA. Cite um uso MM vs ST, e uma razão de ready/valid ainda aparecer conceitualmente em streams.",
  "prac.ltssm": "Que state machine PCIe leva um link por detect, polling e L0?",
  "prac.tlp": "Que classe de packet PCIe carrega payloads de memory read/write?",
  "prac.ace_chi": "Que problema canais ACE/CHI resolvem além de moves básicos de dados AXI?",
  "prac.csa": "Que estilo de adder adia resolução de carry ao somar muitos partial products?",
  "prac.brent_kung":
    "Qual adder parallel-prefix é conhecido por menos wiring/área que Kogge-Stone?",
  "prac.avalon": "A que ecossistema de vendor FPGA Avalon-MM/ST está mais associado?",
  "hold.path.bmc01":
    "HELD-OUT (BMC/k-induction): Bounded model checking desenrola k passos procurando violações de property; k-induction tenta provar safety além do bound. Cite um uso de counterexample, e uma lacuna de completeza do BMC puro.",
  "hold.path.ic301":
    "HELD-OUT (IC3/PDR): Property-directed reachability constrói frames indutivos bloqueando bad states sem unrolling profundo. Cite uma ideia de frame/clause, e uma razão de IC3 escalar em algumas provas de hardware melhor que BMC profundo.",
  "hold.path.seqequiv01":
    "HELD-OUT (sequential equivalence): Retiming/pipelining quebram LEC combo puro; seq-equiv usa miter+formal/simulation com state mapping. Cite um desafio de retiming, e uma saída quando designs diferem (counterexample trace).",
  "hold.path.coverage01":
    "HELD-OUT (coverage-driven verify): Coverage de código/funcional/assertion guia estímulo; UCIS mescla databases. Cite um loop de hole-filling, e uma razão de 100% line coverage ainda perder bugs.",
  "hold.path.resetsync01":
    "HELD-OUT (reset synchronizers): Async assert/sync deassert é comum; reset sync multi-flop evita surpresas de recovery/removal. Cite uma razão de async release ser perigoso, e uma preocupação de distribuição de reset multi-bit.",
  "hold.path.assertion01":
    "HELD-OUT (SVA/PSL assertions): Assertions concorrentes capturam intent temporal de protocolo para sim+formal. Cite uma property estilo always/eventually, e um uso de bind/cover além de assert.",
  "hold.path.pyuvm01":
    "HELD-OUT (pyuvm/cocotb): Testbenches Python estilo UVM e cocotb dirigem DUTs sem compilers de TB SystemVerilog. Cite um benefício de reuse, e um tradeoff de performance/debug vs SV UVM nativo.",
  "prac.bmc": "O que bounded model checking procura dentro de uma profundidade finita de unroll?",
  "prac.ic3":
    "Que engine de frames indutivos também é conhecida como property-directed reachability?",
  "prac.seq_equiv": "Por que pipelines retimed podem quebrar um setup LEC puramente combinacional?",
  "prac.coverage": "Cite um tipo de coverage usado para guiar estímulo constrained-random.",
  "prac.reset_sync":
    "Por que a release de reset assíncrono é frequentemente sincronizada no clock de destino?",
  "prac.sva_assert":
    "Que família de linguagem temporal é comumente usada para assertions concorrentes SystemVerilog?",
  "prac.pyuvm": "Que linguagem hospeda testbenches pyuvm que ainda falam com um DUT HDL?",
  "hold.path.qosnoc01":
    "HELD-OUT (NoC QoS/arbitration): Arbiters priority/WRR e classes de VC protegem flows latency-critical. Cite um risco de starvation, e uma forma de credits imporem backpressure.",
  "hold.path.router01":
    "HELD-OUT (router pipeline): Route compute → VC alloc → switch alloc → switch traversal é um pipeline NoC clássico. Cite um estágio, e uma diferença wormhole vs store-and-forward.",
  "hold.path.plic01":
    "HELD-OUT (PLIC/GIC interrupts): Controllers platform-level priorizam IRQs externas para harts/CPUs. Cite uma ideia de priority/threshold, e um papel do handshake claim/complete.",
  "hold.path.clint01":
    "HELD-OUT (CLINT/mtime/mtimecmp): O interruptor core-local RISC-V fornece timer e IPIs de software via mtime memory-mapped. Cite um uso de timer compare, e uma diferença vs IRQs externas do PLIC.",
  "hold.path.dma01":
    "HELD-OUT (DMA/IOMMU): Engines DMA movem bulk data sem cópias de CPU; IOMMU traduz/isola endereços de device. Cite um ganho de bandwidth, e uma razão de security para colocar IOMMU na frente de devices untrusted.",
  "hold.path.watchdog01":
    "HELD-OUT (watchdog timers): WDTs de hardware resetam software travado se não forem kicked a tempo; WDTs com janela pegam kicks early e late. Cite um uso de safety, e uma razão de windowed WDT bater um timeout free-running simples.",
  "prac.noc_qos":
    "Cite uma política de arbitragem usada para proteger tráfego NoC latency-critical.",
  "prac.plic": "Que bloco de platform RISC-V prioriza interrupts externos para harts?",
  "prac.clint": "Qual registrador de timer compare memory-mapped RISC-V emparelha com mtime?",
  "prac.dma": "Que engine move tráfego bulk de memória para a CPU não precisar copiar cada byte?",
  "prac.watchdog": "Que timer de hardware reseta um sistema se o software parar de kická-lo?",
  "hold.path.bimodal01":
    "HELD-OUT (bimodal/gshare predictors): Contadores saturating bimodais rastreiam histórico per-branch; gshare faz XOR do global history com o PC. Cite um problema de aliasing, e uma razão de history mais longo ajudar branches correlacionados.",
  "hold.path.tournament01":
    "HELD-OUT (tournament/hybrid predictors): Um chooser escolhe entre predictors local e global por branch. Cite um benefício de meta-predictor, e um custo de cold-start de hybrids.",
  "hold.path.indirect01":
    "HELD-OUT (indirect branches/iBTB): Virtual calls e switches precisam de target prediction além de taken/not-taken. Cite uma ideia iBTB/target-cache, e uma razão de mispredicts serem caros em OOOs.",
  "hold.path.memdep01":
    "HELD-OUT (memory dependence/store sets): Loads podem fazer issue antes de stores anteriores se predictors disserem que não há conflito; violations fazem squash. Cite uma ideia store-set/MDPT, e uma ação de correctness num dependence mispredict.",
  "hold.path.valuepred01":
    "HELD-OUT (value prediction): Predizer values de load/result pode cortar stalls de true dependence se a confidence para alta. Cite um mecanismo de confidence, e uma razão de o custo de recovery de mispredict precisar ficar baixo.",
  "hold.path.dispatch01":
    "HELD-OUT (dispatch/issue/retire): Rename/dispatch alocam ROB/RS/LQ/SQ; issue acorda ops ready; retire faz commit in-order. Cite um structural stall, e uma razão de retire ficar in-order para exceptions precisas.",
  "hold.path.squash01":
    "HELD-OUT (squash/replay): Mispredicts e memory-order violations fazem flush de ops younger e restauram maps. Cite uma estrutura de checkpoint/map-repair, e um imposto de pipeline de squashes frequentes.",
  "prac.bimodal":
    "Que tabela simples per-branch de contadores saturating se chama predictor bimodal?",
  "prac.tournament": "Que componente de predictor hybrid escolhe entre predictions local e global?",
  "prac.indirect_br":
    "Por que virtual calls precisam de mais do que uma prediction taken/not-taken?",
  "prac.mem_dep": "O que acontece num core OOO quando um predictor de dependência load-store erra?",
  "prac.value_pred":
    "Que check extra de confidence impede value prediction de thrashar o pipeline?",
  "prac.retire":
    "Por que o retire de instruções costuma ficar em program order mesmo se execute é out-of-order?",
  "prac.absorption": "Simplifique A + A·B e nomeie a lei Booleana usada.",
  "prac.stick_diagram": "O que um stick diagram abstrai mantendo a topologia de diffusion/poly?",
  "prac.euler_path": "Por que Euler paths em redes duais ajudam a compactar layout de cell CMOS?",
  "prac.unit_interval": "Em signaling, o que um unit interval mede num link serial?",
  "prac.eye_diagram": "Que região aberta num eye diagram indica margin de timing/voltage?",
  "prac.overlap_seq":
    "Por que detectores de sequência muitas vezes permitem matches sobrepostos (ex.: 11 em 111)?",
  "prac.reset_state":
    "O que um FSM deve fazer no reset se um estado ilegal para latchado após SEU?",
  "hold.path.writepol01":
    "HELD-OUT (write-back/through/allocate): Write-back suje lines; write-through atualiza níveis inferiores; write-allocate busca no miss. Cite um tradeoff de bandwidth, e uma implicação de coherence de caches write-back.",
  "hold.path.inclusive01":
    "HELD-OUT (inclusive vs exclusive caches): L3 inclusive guarda lines de L2 (simplifica snoop filters); exclusive maximiza capacity. Cite um ganho de snoop-filter de inclusive, e um ganho de capacity de exclusive.",
  "hold.path.nested01":
    "HELD-OUT (nested paging/EPT/NPT): Hypervisors usam walks bidimensionais (guest + host) em vez de shadow page tables. Cite um custo de TLB/walk, e uma razão de ASIDs/VMIDs reduzirem flushes em world switches.",
  "hold.path.hypervisor01":
    "HELD-OUT (hypervisor traps/exits): Ops sensíveis do guest fazem trap para o VMM; exits são caros. Cite uma causa de exit (MMIO/hypercall/interrupt), e uma razão de device passthrough precisar de IOMMU.",
  "hold.path.waypred01":
    "HELD-OUT (way prediction/skewed assoc): Way predictors adivinham qual way dá hit para poupar energy; skewed associativity reduz conflict via hashes diferentes. Cite um custo de mispredict, e um benefício de conflict do skewing.",
  "hold.path.ccnuma01":
    "HELD-OUT (ccNUMA fabrics): Cache-coherent NUMA mantém uma única imagem de OS entre sockets via directory/links tipo QPI/UPI. Cite um efeito de latency de remote-memory, e uma otimização de locality (first-touch/interleave).",
  "prac.write_back": "Qual write policy mantém dados dirty no cache até eviction?",
  "prac.inclusive": "Que propriedade significa que toda line de L2 também está presente em L3?",
  "prac.victim_cache":
    "Que cache pequeno guarda lines recentemente evicted para combater thrashing de conflict?",
  "prac.nested_page":
    "Que esquema de translation de dois níveis hypervisors modernos usam em vez de shadow page tables?",
  "prac.vmexit":
    "Que evento caro ocorre quando um guest encontra uma instrução sensível tratada pelo VMM?",
  "prac.ccnuma": "Que estilo de multiprocessor shared-memory mantém coherence entre nós NUMA?",
  "hold.path.hls01":
    "HELD-OUT (HLS): High-level synthesis agenda C/C++/OpenCL em pipelines com tradeoffs de II/latency. Cite um papel de pragma/directive (pipeline/unroll), e uma razão de a verificação ainda precisar de checks em nível RTL.",
  "hold.path.cgra01":
    "HELD-OUT (CGRA overlays): Arrays reconfiguráveis coarse-grained mapeiam DFGs em meshes de PE com menos overhead bit-level que LUTs de FPGA. Cite um ganho de energy/area vs FPGA, e uma perda de flexibilidade vs CPUs gerais.",
  "hold.path.mlir01":
    "HELD-OUT (MLIR/CIRCT): IRs multi-level baixam dialects de software/hardware por passes progressivos. Cite uma ideia de dialect/pass, e uma razão de IRs compartilhadas ajudarem toolchains HLS+RTL a interoperar.",
  "hold.path.bluespec01":
    "HELD-OUT (Bluespec/BH): Transações atômicas baseadas em rules sintetizam para hardware concorrente com scheduling. Cite uma ideia de rule/method, e uma preocupação de conflict/scheduling que o compiler resolve.",
  "hold.path.systemc01":
    "HELD-OUT (SystemC/TLM): Library de classes C++ modela modules/channels de TLM untimed a cycle-accurate. Cite um uso de TLM-2.0, e uma razão de empresas manterem SystemC ao lado de RTL para exploração de arquitetura.",
  "hold.path.spinal01":
    "HELD-OUT (SpinalHDL/Amaranth generators): HDLs Scala/Python geram Verilog com metaprogramação de software. Cite um benefício de generator, e um deliverable ainda necessário para silício (netlist sintetizável).",
  "hold.path.karatsuba01":
    "HELD-OUT (Karatsuba multiply): Divide multiplies grandes em três products half-size mais shifts/adds. Cite um ganho assintótico vs grade-school, e um overhead que dói em widths pequenos.",
  "prac.hls": "O que initiation interval (II) significa num pipeline HLS?",
  "prac.cgra":
    "Que tipo de mesh de PE mapeia dataflow graphs com ops mais coarse que LUTs de FPGA?",
  "prac.mlir": "Que infraestrutura de compiler multi-level hospeda dialects de hardware CIRCT?",
  "prac.bluespec": "Que construct atômico o Bluespec sintetiza a partir de rules com guard?",
  "prac.systemc": "Que library de classes C++ é comumente usada para models de arquitetura TLM?",
  "prac.spinal": "Cite uma família de generator HDL em linguagem de software além de Chisel.",
  "prac.karatsuba": "Quantos multiplies half-size o Karatsuba clássico usa em vez de quatro?",
  "hold.q1.bool09":
    "HELD-OUT: Usando consensus, simplifique F = xy + x'z + yz. Que termo é redundante?",
  "hold.q1.bool10":
    "HELD-OUT: Por que XOR não é funcionalmente completo sozinho, e que gate restaura completeza com XOR?",
  "hold.q1.cmos09":
    "HELD-OUT: Por que o pull-down de um NAND2 coloca NMOS em série enquanto o pull-up coloca PMOS em paralelo?",
  "hold.q1.cmos10":
    "HELD-OUT: Cite uma razão de designers alargarem PMOS em relação a NMOS num inverter CMOS estático.",
  "hold.q1.abs09": "HELD-OUT: O que um noise margin positivo garante ao cascatear dois gates?",
  "hold.q1.abs10":
    "HELD-OUT: Por que uma rising edge lenta ainda pode ser um logic-1 válido e mesmo assim falhar um setup check?",
  "hold.q1.fsm09":
    "HELD-OUT: Contraste Mealy vs Moore para uma saída que precisa ser glitch-free na edge de clock.",
  "hold.q1.fsm10":
    "HELD-OUT: Por que um FSM pode incluir um arco explícito illegal-state → reset em designs de safety?",
  "hold.q1.seq09":
    "HELD-OUT: Como useful skew intencionalmente rouba de um path para ajudar outro?",
  "hold.q1.seq10":
    "HELD-OUT: Por que um synchronizer 2-FF é insuficiente ao cruzar um counter multi-bit gray-coded sem handshake?",
  "hold.q1.comb09":
    "HELD-OUT: Que bug aparece se um case em lógica combinacional always omite um default?",
  "hold.q1.comb10":
    "HELD-OUT: Por que flops resettable devem usar nonblocking assignments num bloco always_ff clocked?",
  "hold.path.ctle01":
    "HELD-OUT (CTLE/DFE/FFE equalization): TX FFE faz pre-emphasis; RX CTLE reforça alta frequência; DFE cancela ISI post-cursor. Cite um sintoma de ISI, e uma razão de PAM4 precisar de EQ mais forte que NRZ.",
  "hold.path.jitter01":
    "HELD-OUT (jitter types): RJ é Gaussian unbounded; DJ inclui DDJ/PJ; SSC espalha espectro para aliviar EMI. Cite um limite de tracking do CDR, e uma razão de EMI para habilitar SSC com cuidado.",
  "hold.path.gpio01":
    "HELD-OUT (GPIO/pad control): Pads definem direction, pull, drive strength e schmitt; open-drain precisa de pull-ups externos. Cite um risco elétrico de dois drivers push-pull brigando, e um uso de GPIO interrupt-capable.",
  "hold.path.i2s01":
    "HELD-OUT (I²S audio): BCLK/LRCLK/SDATA carregam samples stereo; o master fornece clocks. Cite um papel de clocking, e uma razão de mismatch de sample-rate causar dropouts sem ASRC.",
  "hold.path.saradc01":
    "HELD-OUT (SAR vs pipeline vs flash ADC): SAR faz binary-search com um DAC; pipeline refina em stages; flash é comparators em paralelo. Cite um tradeoff latency/power, e um use case que favorece SAR em MCUs.",
  "prac.ctle":
    "Qual equalizer de RX reforça conteúdo de alta frequência para combater perda de canal?",
  "prac.dfe": "Que equalizer de feedback cancela ISI post-cursor usando symbols já decididos?",
  "prac.prbs":
    "Que sequência pseudo-aleatória é comumente usada para estressar links seriais de alta velocidade?",
  "prac.gpio": "Por que pins GPIO open-drain precisam de um resistor pull-up externo?",
  "prac.i2s": "Qual clock I²S seleciona canais de áudio left vs right?",
  "prac.sar": "Que estratégia de busca um SAR ADC usa com seu DAC e comparator?",
  "hold.path.cfet01":
    "HELD-OUT (CFET/forksheet): FETs complementares empilhados / variantes forksheet sobem density além de cells nanosheet planares. Cite um ganho de área, e um risco de integração de processo (thermal budget n/p, middle dielectric).",
  "hold.path.dtco01":
    "HELD-OUT (DTCO/STCO): Design-technology co-optimization ajusta juntos standard cells, routing tracks e knobs de processo; system-technology sobe até arquitetura. Cite um tradeoff cell/track, e uma razão de scaling PPAC puro precisar de DTCO.",
  "hold.path.multipat01":
    "HELD-OUT (multi-patterning/SADP): LELE/SADP dividem patterns densos entre máscaras ou spacers. Cite uma ideia de pitch-splitting, e uma constraint de overlay/coloring que designers devem obedecer.",
  "hold.path.lpddr501":
    "HELD-OUT (LPDDR5/5X): DRAM mobile sobe data rates com WCK, deep sleep e truques de bank-group mantendo foco em power. Cite um feature de power, e uma razão de SoCs de phone escolherem LPDDR em vez de HBM.",
  "hold.path.cim01":
    "HELD-OUT (compute-in-memory): CIM analógico/digital faz MAC dentro de arrays para cortar data movement. Cite um ganho de energy, e um desafio de precision/noise versus arrays sistólicos digitais.",
  "hold.path.optical01":
    "HELD-OUT (co-packaged optics): Trazer optics para o package encurta o reach elétrico de switch ASICs. Cite um ganho de power/reach, e um desafio de integração packaging/thermal.",
  "prac.cfet":
    "Que estilo de transistor empilhado coloca devices n e p verticalmente para cells CMOS mais densas?",
  "prac.dtco":
    "Que co-optimization ajusta juntos knobs de processo e arquitetura de standard-cell/track?",
  "prac.multipattern":
    "Que abordagem de patterning divide uma layer densa entre múltiplas máscaras ou spacers?",
  "prac.lpddr5":
    "Qual família de DRAM mobile é comumente emparelhada com processadores de phone/application por baixo power?",
  "prac.cim":
    "Que estilo de compute faz operações MAC dentro do array de memória para cortar data movement?",
  "prac.cpo":
    "Que abordagem de packaging coloca optics ao lado de switch ASICs para encurtar reach elétrico?",
  "hold.path.pipeline01":
    "HELD-OUT (classic 5-stage pipeline): IF/ID/EX/MEM/WB sobrepõe trabalho de instruções; hazards forçam stalls ou forwards. Cite um fix de data hazard (forwarding), e um custo de control-hazard de um branch taken sem prediction.",
  "hold.path.exception01":
    "HELD-OUT (precise exceptions): Num fault, o estado arquitetural deve bater com o PC faulting como se fosse in-order. Cite um papel do ROB/commit, e uma diferença entre exceptions síncronas e interrupts assíncronos.",
  "hold.path.interrupt01":
    "HELD-OUT (interrupt handling): IRQs externas são priorizadas, masked e vetoradas para handlers; IRQs nested precisam de disciplina de stack. Cite uma ideia de mask/priority, e uma razão de ISRs longas doerem na latency real-time.",
  "hold.path.litmus01":
    "HELD-OUT (litmus tests): Pequenos programs multi-thread expõem reorderings permitidos sob um memory model (ex.: store buffering). Cite um outcome litmus que TSO permite e SC proíbe, e um fence que restaura ordem tipo SC.",
  "hold.path.relacq01":
    "HELD-OUT (release/acquire): Release stores publicam writes anteriores; acquire loads sincronizam com um release correspondente. Cite um padrão message-passing, e um benefício weaker-than-SC para performance.",
  "hold.path.weakmem01":
    "HELD-OUT (weak memory / ARM/RISC-V): Modelos mais fracos que TSO permitem mais reordering load/store a menos que fenced. Cite uma ISA mais fraca que x86-TSO, e uma razão de compilers também emitirem fences para atomics.",
  "hold.path.pagetable01":
    "HELD-OUT (page tables/PTE flags): Tables multi-level mapeiam VPN→PPN com bits R/W/X/U e accessed/dirty. Cite um permission fault, e uma razão de TLB shootdown após uma mudança de permission.",
  "prac.pipeline5": "Nomeie os cinco estágios clássicos de pipeline em ordem começando em fetch.",
  "prac.forwarding":
    "Que técnica faz bypass de results de ALU para instruções younger para cortar stalls de data-hazard?",
  "prac.precise_exc":
    "O que uma precise exception garante sobre o estado arquitetural no PC faulting?",
  "prac.irq_mask":
    "Por que software pode mascarar IRQs de prioridade menor enquanto roda um handler crítico?",
  "prac.litmus":
    "Que pequenos programs concorrentes são usados para sondar reorderings permitidos do memory model?",
  "prac.release_acquire":
    "No idioma message-passing, qual atomic store publica dados para um acquire load em espera?",
  "prac.weak_mem":
    "Cite uma família ISA mainstream cujo memory model default é mais fraco que x86 TSO.",
  "prac.pte_perm":
    "Qual bit de permission de page-table tipicamente distingue acesso user vs supervisor?",
  "hold.path.lvlshft01":
    "HELD-OUT (level shifters): Islands multi-voltage precisam de shifters high↔low explícitos nas crossings. Cite um risco de omitir um shifter, e uma razão de shifters low-to-high serem mais difíceis que high-to-low.",
  "hold.path.muller01":
    "HELD-OUT (Muller C-element): C-elements sincronizam wires de handshake em pipelines async (output sobe só quando todos os inputs sobem). Cite um uso de handshake, e uma razão de C-elements resistirem hazards melhor que AND sozinho.",
  "hold.path.ooo01":
    "HELD-OUT (out-of-order execution): Rename + issue queues + ROB deixam ops independentes passar as stalled preservando estado preciso no retire. Cite um resource estrutural que limita ILP, e uma razão de memory disambiguation ser difícil.",
  "hold.path.dragon01":
    "HELD-OUT (Dragon/update protocols): Coherence update-based escreve through para sharers em vez de invalidar. Cite um ganho de traffic vs invalidates MESI em producer-consumer, e uma razão de protocolos de invalidation ganharem no geral.",
  "hold.path.hybond01":
    "HELD-OUT (hybrid bonding): Hybrid bonds Cu-Cu habilitam interconnect 3D/stack de pitch ultra-fino vs microbumps. Cite um ganho de density/bandwidth, e um desafio de yield/thermal do stacking.",
  "hold.path.bspd01":
    "HELD-OUT (backside power delivery): Mover power rails para o backside do wafer libera tracks de routing no frontside. Cite um ganho de IR-drop/routing, e um risco de integração de processo (wafer thin, alignment).",
  "prac.power_gate":
    "Que técnica usa sleep transistors para cortar leakage em power domains não usados?",
  "prac.level_shifter": "Que cell traduz níveis lógicos entre voltage islands diferentes?",
  "prac.muller_c":
    "Qual gate async sobe sua saída só depois que todos os inputs subiram, usado em handshakes?",
  "prac.ooo":
    "Que estilo de execução deixa instruções independentes passar as stalled enquanto retira in-order?",
  "prac.uop":
    "Em que operações internas mais simples instruções CISC complexas costumam ser quebradas?",
  "prac.dragon":
    "Qual classe de protocolo de coherence atualiza sharers em writes em vez de invalidá-los?",
  "prac.hybrid_bond":
    "Que método de stacking Cu-Cu de pitch fino supera microbumps em density de interconnect 3D?",
  "prac.backside_pdn":
    "Que esquema de power de nó avançado move rails para o backside do wafer para liberar tracks no frontside?",
  "hold.path.seu01":
    "HELD-OUT (SEU/soft errors): Raios cósmicos e partículas alfa do package flipam bits; SER sobe com density. Cite uma técnica de detection/correction, e uma razão de scrubbing importar em SRAMs grandes.",
  "hold.path.esd01":
    "HELD-OUT (ESD/latch-up): Pads precisam de clamps ESD; paths SCR parasitários causam latch-up sob overstress. Cite uma classe de estrutura ESD on-die, e uma prática de layout que reduz risco de latch-up.",
  "hold.path.openroad01":
    "HELD-OUT (OpenROAD/open PDK flow): OpenROAD automatiza RTL-to-GDS com PDKs abertos (ex.: SKY130). Cite um estágio de place-and-route que ele cobre, e uma razão de signoff DRC/LVS ainda precisar de checks separados.",
  "hold.path.kinduct01":
    "HELD-OUT (k-induction): Prove uma safety property por base cases mais um passo indutivo em k frames. Cite uma diferença de plain BMC, e uma razão de invariants mais fortes ajudarem a indução a funcionar.",
  "hold.path.pdr01":
    "HELD-OUT (PDR/IC3): Property-directed reachability constrói frames de clauses bloqueando bad states sem unrolling completo. Cite uma força vs BMC profundo, e um artefato que produz (inductive invariant).",
  "hold.path.retire01":
    "HELD-OUT (retire/commit width): Retire in-order do ROB libera physical registers e torna exceptions precise. Cite um resource liberado no retire, e uma razão de retire width poder ser bottleneck de IPC mesmo com issue largo.",
  "hold.path.mipi01":
    "HELD-OUT (MIPI CSI/DSI): Interfaces seriais de camera/display usam lanes high-speed mais modos low-power. Cite um split de papel CSI vs DSI, e uma razão de SoCs mobile preferirem MIPI a RGB paralelo.",
  "hold.path.latchup01":
    "HELD-OUT (latch-up): Paths p-n-p-n parasitários podem fazer crowbar das supplies após um trigger. Cite uma fonte de trigger, e uma regra de foundry (tap spacing / guard rings) que mitiga.",
  "hold.path.emir01":
    "HELD-OUT (EM/IR signoff): Flows static/dynamic vectorless ou vector-based checam voltage drop e reliability de metal. Cite uma diferença entre análise IR static e dynamic, e um blocker de tapeout por violação EM.",
  "prac.seu":
    "Como se chamam bit flips transitórios por partículas, e que código costuma corrigi-los em DRAM/SRAM?",
  "prac.esd":
    "Que proteção on-die nos pads de I/O desvia discharge eletrostático perigoso longe dos transistors do core?",
  "prac.em": "Que falha de reliability move átomos de metal sob current density alta sustentada?",
  "prac.openroad":
    "Qual framework open-source RTL-to-GDS é comumente emparelhado com flows open PDK SKY130?",
  "prac.k_induction":
    "Que método formal prova safety com base cases mais um passo indutivo em k time frames?",
  "prac.pdr":
    "Qual engine formal (também chamado IC3) bloqueia bad states com frames de clauses sem unrolling BMC completo?",
  "prac.mipi": "Qual família de interface mobile cobre links seriais de camera CSI e display DSI?",
  "hold.path.encoding01":
    "HELD-OUT (FSM state encoding): Encodings binary, gray e one-hot trocam contagem de flip-flops vs lógica de next-state. Cite um benefício de one-hot, e uma razão de gray codes ajudarem em transitions quase adjacentes.",
  "hold.path.seqdet01":
    "HELD-OUT (sequence detectors): Patterns com overlap (ex.: 11011) precisam reutilizar estados de partial-match com cuidado. Cite uma diferença entre detecção overlapping e non-overlapping, e uma forma de desenhar os estados de progresso parcial.",
  "hold.path.onehot01":
    "HELD-OUT (safe one-hot FSMs): Estados multi-hot ilegais por SEUs ou resets precisam de recovery. Cite um default seguro (forçar idle), e uma razão de encoding plain binary counter não ser automaticamente mais seguro.",
  "hold.path.unreachable01":
    "HELD-OUT (unreachable/dead states): Buracos de spec deixam estados sem arcs de entrada ou sem saída. Cite uma abordagem de verification para achá-los, e um risco de produto de um absorbing state não intencional.",
  "hold.path.fsmreset01":
    "HELD-OUT (FSM reset strategy): Async reset vs sync reset vs reset synchronizers afetam recovery e timing arcs. Cite uma razão de sincronizar o release de async reset, e um risco de uma árvore longa de async reset.",
  "hold.path.handshake01":
    "HELD-OUT (req/ack handshake FSMs): Handshakes four-phase bundled-data precisam de estados explícitos idle/req/data/ack. Cite uma sequência de input ilegal a guardar, e uma razão de outputs serem registered antes de cruzar clock domains.",
  "hold.path.fsmcdc01":
    "HELD-OUT (FSM across CDC): Estado multi-bit não deve ser amostrado direto noutro clock; use gray codes ou qualifiers de handshake. Cite um hazard de multi-bit CDC, e um padrão seguro de transferência.",
  "hold.path.outputreg01":
    "HELD-OUT (registered FSM outputs): Registrar outputs quebra paths de timing Mealy para o próximo bloco. Cite um benefício de STA, e um tradeoff de latency funcional vs decode Mealy combinacional puro.",
  "hold.path.fsmcover01":
    "HELD-OUT (FSM coverage): Coverage de state, transition e sequence acha arcs não testados. Cite uma métrica de coverage além de line coverage, e uma classe de bug que transition coverage pega e statement coverage perde.",
  "prac.fsm_mealy_moore":
    "Saídas Mealy dependem de inputs além do estado, ao contrário de saídas Moore clássicas?",
  "prac.fsm_onehot_safe":
    "Por que um FSM one-hot pode detectar e recuperar explicitamente de estados ilegais multi-hot?",
  "prac.fsm_overlap":
    "Num sequence detector overlapping para 1011, por que os últimos bits podem iniciar um novo match?",
  "prac.fsm_gray":
    "Por que estados FSM gray-coded podem reduzir toggles multi-bit simultâneos em transitions adjacentes?",
  "prac.fsm_handshake":
    "Num handshake four-phase req/ack, qual par de wires coordena validity dos dados?",
  "prac.fsm_cdc_gray":
    "Ao enviar um estado FSM multi-bit entre clocks, por que um gray code é frequentemente usado?",
  "prac.fsm_cover_trans":
    "Qual métrica de coverage verifica que cada transition legal de estado foi exercitada em simulação?",
  "prac.fsm_dead_state":
    "Como chamamos um estado que pode ser entrado mas não tem path de volta à operação útil?",
  "hold.path.lin01":
    "HELD-OUT (LIN bus): Bus master/slave single-wire com schedule para body electronics de baixo custo. Cite uma razão de LIN ser mais barato que CAN, e uma responsabilidade do master-schedule.",
  "hold.path.flexray01":
    "HELD-OUT (FlexRay): TDMA time-triggered mais segmento dinâmico opcional para chassis/x-by-wire. Cite um ganho de determinismo vs CAN, e uma razão de custo/complexidade de Ethernet o estar substituindo em novas arquiteturas EE.",
  "hold.path.i3c01":
    "HELD-OUT (I3C): I²C melhorado MIPI com data rates maiores, in-band interrupts e addressing dinâmico mantendo feeling 2-wire. Cite um feature além do I²C clássico, e uma razão de sensor hubs o adotarem.",
  "hold.path.qdi01":
    "HELD-OUT (QDI async): Circuitos quasi-delay-insensitive assumem forks isochronic mas toleram delays de gate no resto. Cite uma ideia de handshake/encoding de dados (dual-rail), e uma razão de timing closure diferir de bundled-data.",
  "hold.path.riscvvec01":
    "HELD-OUT (RISC-V vector): Extensão V usa strip-mining com vsetvl e LMUL/SEW para mapear código vetorial portátil em VLENs diferentes. Cite uma razão de vsetvl importar para portability, e uma diferença vs packs SIMD de largura fixa.",
  "prac.can_arb":
    "Como bits dominant e recessive deixam IDs CAN arbitrar sem destruir o frame vencedor?",
  "prac.lin_master": "Quem dono da schedule table que chama frames slave num cluster LIN?",
  "prac.flexray_tdma":
    "Que método de acesso time-triggered dá ao FlexRay timing de slot determinístico?",
  "prac.i3c_ibi": "Que feature I3C deixa um sensor sinalizar o controller sem um fio IRQ separado?",
  "prac.qdi_dualrail":
    "Qual encoding async de dados costuma combinar com handshakes QDI usando wires true/false por bit?",
  "prac.riscv_vsetvl":
    "Qual instrução vetorial RISC-V configura application vector length para loops de strip-mining?",
  "hold.path.bool01":
    "HELD-OUT (Boolean algebra axioms): Leis idempotent, complement e distributive reescrevem lógica sem mudar a função. Cite uma lei que remove um termo redundante, e uma que empurra inversão por um operador (De Morgan).",
  "hold.path.demorgan02":
    "HELD-OUT (De Morgan forms): NOT(A AND B) = NOT A OR NOT B; dual para OR. Cite um uso de bubble-pushing num schematic de gates, e uma razão de NAND/NOR serem functionally complete com De Morgan.",
  "hold.path.kmap02":
    "HELD-OUT (K-map minimization): Agrupe 1s (ou 0s para POS) em potências de dois que wrap nas bordas para dropar variáveis. Cite um tamanho de grupo ilegal, e uma razão de don't-cares poderem ampliar groups com segurança.",
  "hold.path.xorparity01":
    "HELD-OUT (XOR/parity): XOR é odd parity; árvores de XOR computam parity multi-bit. Cite uma identidade algébrica (A⊕A=0), e uma razão de XOR ser seu próprio inverso para recovery.",
  "hold.path.muxbool01":
    "HELD-OUT (MUX as Boolean universal): Um mux 2:1 implementa cofatores de Shannon F = S·F1 + S'·F0. Cite uma função montada só com muxes, e uma razão de árvores de mux se relacionarem a BDDs.",
  "hold.path.cmosinv01":
    "HELD-OUT (CMOS inverter): pMOS pull-up e nMOS pull-down nunca ficam ambos strongly on em steady state para saída rail-to-rail. Cite um path de static power quando ambos estão off, e uma razão de sizing ratioed definir o switching threshold.",
  "hold.path.cmosnand01":
    "HELD-OUT (CMOS NAND/NOR stacks): nMOS em série no NAND atrasam fall; pMOS em série no NOR atrasam rise. Cite uma razão de mobility para designers alargarem pMOS, e um limite de stack-height em standard cells.",
  "hold.path.passgate01":
    "HELD-OUT (pass transistor / TG): nMOS passa 0 forte e 1 fraco; transmission gates restauram níveis full com enables complementares. Cite um problema de threshold-drop, e um uso de TG num mux.",
  "hold.path.stick01":
    "HELD-OUT (stick diagrams/Euler path): Sticks coloridos planejam diffusion sharing antes do layout. Cite um objetivo de um Euler path no grafo de pull-down, e um benefício de diffusion sharing.",
  "hold.path.dynamic01":
    "HELD-OUT (dynamic logic): Precharge depois conditional discharge avalia uma função com menos devices; precisa de regras cuidadosas de race/charge-share. Cite um papel do device de precharge, e uma razão de footed domino ser comum.",
  "hold.path.noisemargin01":
    "HELD-OUT (noise margins): NML = VIL − VOL e NMH = VOH − VIH quantificam quanto noise um nível tolera. Cite um ponto da VTC que define VIL/VIH, e uma razão de gates regenerating restaurarem níveis.",
  "hold.path.forbidden01":
    "HELD-OUT (forbidden voltage band): Entre VIL e VIH o nível lógico é undefined para interpretação confiável. Cite uma causa de ficar na banda (slow edge), e um fix (buffering/regeneration).",
  "hold.path.fanout01":
    "HELD-OUT (fanout & RC delay): Cada load adiciona C; delay cresce com RC e logical effort. Cite uma razão de bufferizar um net pesado ajudar, e uma métrica (fanout-of-4) usada como unidade de delay.",
  "hold.path.restore01":
    "HELD-OUT (level restoration): VTCs não lineares de gates comprimem voltages inválidas de volta aos rails. Cite uma rede passiva que NÃO restaura (RC ladder), e uma propriedade de gate ativo que restaura.",
  "hold.path.glitchabs01":
    "HELD-OUT (glitches vs hazards): Static hazards podem pulsar uma saída quando inputs mudam numa função que deveria ficar constante. Cite um cover-fix que remove um static-1 hazard, e uma razão de janelas de timing importarem mais que pure Boolean minimization.",
  "prac.bool_idempotent": "Qual lei Boolean diz A OR A = A (e A AND A = A)?",
  "prac.bool_complement": "O que é A AND NOT A sob as leis de complement?",
  "prac.demorgan_nand": "Aplique De Morgan: NOT(A AND B) equivale a qual forma OR?",
  "prac.kmap_power2": "Groups de K-map devem conter quantas cells em relação a potências de dois?",
  "prac.cmos_complementary": "Em CMOS estático, que rede dual emparelha com o cone nMOS pull-down?",
  "prac.tg_fullswing": "Que par de devices passa 0 forte e 1 forte sem threshold drop?",
  "prac.noise_nml": "Noise margin low é VIL menos qual nível de saída?",
  "prac.forbidden_vih":
    "Acima de qual threshold de input um nível é lido confiavelmente como high?",
  "prac.fo4_delay":
    "Que unidade canônica de delay de inversor dirige uma cópia quatro vezes maior que ele?",
  "hold.path.sdf01":
    "HELD-OUT (SDF back-annotation): Standard Delay Format anota delays de gate/net na simulação após STA/extraction. Cite um uso em sim gate-level, e uma razão de o SDF ter de bater com o corner usado no signoff.",
  "hold.path.def01":
    "HELD-OUT (DEF placement/routing): Design Exchange Format carrega placement de components, rows e nets roteadas entre tools. Cite uma diferença vs LEF (geometria de library), e um handoff que precisa de DEF após P&R.",
  "hold.path.gds02":
    "HELD-OUT (GDSII/OASIS tapeout): Layers de máscara em stream são o handoff da foundry; DRC/LVS tem de estar clean antes. Cite um conteúdo de um stream GDS, e uma razão de OASIS muitas vezes encolher o file size vs GDSII.",
  "hold.path.klayout01":
    "HELD-OUT (KLayout/open DRC): Viewers/decks abertos inspecionam GDS e rodam rule checks ao lado de flows comerciais Calibre. Cite um uso de KLayout num flow open PDK, e uma razão de foundries ainda exigirem decks certificados para production.",
  "hold.path.ngspice01":
    "HELD-OUT (SPICE/ngspice): Sims device-level transient/DC validam comportamento analógico de cells digitais. Cite um plot que você extrai de um inversor (VTC ou delay), e uma razão de SPICE ser mais lento que sim gate-level.",
  "hold.path.absorb01":
    "HELD-OUT (absorption/consensus): A + AB = A absorve; o teorema consensus remove hazards reconvergentes. Cite um rewrite de absorption, e um uso de termo consensus em covers two-level.",
  "hold.path.duality01":
    "HELD-OUT (Boolean duality): Troque AND↔OR e 0↔1 para obter o teorema dual. Cite um dual de uma identidade conhecida, e uma razão de duality reduzir pela metade as identidades que você precisa memorizar.",
  "hold.path.pos01":
    "HELD-OUT (POS vs SOP): Product-of-sums combina com NOR-NOR; sum-of-products com NAND-NAND após bubbles. Cite uma diferença de grouping no map (0s vs 1s), e uma razão de tecnologia para preferir uma forma.",
  "hold.path.bodyfx01":
    "HELD-OUT (body effect): VSB sobe |Vt|, atrasando devices stacked. Cite um stack onde body effect dói, e um process/feature (body tie / SOI) que muda a história.",
  "hold.path.ratioed01":
    "HELD-OUT (ratioed logic): Pseudo-nMOS e outros estilos ratioed trocam static power por density/speed. Cite um custo de pull-up always-on, e uma razão de static CMOS ser preferido para low standby power.",
  "hold.path.unitint01":
    "HELD-OUT (unit interval / eye): Em links seriais o UI é um symbol time; eye opening mostra margem de timing+voltage. Cite um eixo de um eye diagram, e um impairment que fecha o eye.",
  "hold.path.logicfam01":
    "HELD-OUT (logic families): TTL, CMOS, LVCMOS definem VOH/VOL/thresholds e padrões de I/O diferentes. Cite um risco de misturar families sem level shifting, e uma razão de LVCMOS dominar on-chip.",
  "hold.path.regener01":
    "HELD-OUT (regeneration): Alto ganho small-signal em torno do switch point estala voltages mid-level para os rails. Cite um feature da VTC (slope íngreme), e uma cascata de stages só-RC que falha em regenerar.",
  "hold.path.hbm301":
    "HELD-OUT (HBM3): DRAM empilhada num silicon interposer/base die entrega enorme bandwidth com alta power density. Cite um ingrediente de packaging (interposer/TSV), e uma razão térmica de HBM ficar ao lado, não só sob, GPUs/accelerators.",
  "hold.path.rram01":
    "HELD-OUT (RRAM/ReRAM): Cells de resistance-switching guardam dados em estado de filament/oxide para memória nonvolatile densa. Cite um desafio de endurance/variability, e um apelo compute-in-memory vs SRAM.",
  "prac.sdc_clock": "Qual comando SDC tipicamente declara um clock period e source pin?",
  "prac.sdf_backanno":
    "Que formato de arquivo de delay é comumente back-annotated na simulação gate-level?",
  "prac.def_place":
    "Qual arquivo de interchange carrega components placed e nets roteadas após P&R?",
  "prac.oasis_gds":
    "Qual formato mais novo de mask stream costuma comprimir melhor que GDSII clássico?",
  "prac.klayout_drc":
    "Qual viewer/tool open de GDS é frequentemente usado para visualização de DRC em flows open PDK?",
  "prac.ngspice_vtc":
    "Qual engine SPICE open é comumente usado para varrer a VTC de um inversor CMOS?",
  "prac.absorb_law": "Simplifique A OR (A AND B) usando absorption.",
  "prac.duality_swap": "Boolean duality troca AND com OR e também troca quais constants?",
  "prac.pos_nor": "A forma two-level product-of-sums mapeia naturalmente para qual estilo de gate?",
  "prac.pseudo_nmos": "Qual estilo ratioed mantém um pMOS pull-up fraco always enabled?",
  "prac.eye_ui": "Num eye diagram, que largura de tempo um unit interval representa?",
  "prac.lvcmos":
    "Qual família comum de I/O on-chip usa níveis CMOS em voltages de supply reduzidas?",
  "prac.regen_gain":
    "Por que um slope íngreme da VTC perto do switch point restaura níveis degradados?",
  "prac.hbm3": "Qual padrão de DRAM empilhada fica num interposer para bandwidth de accelerator?",
  "prac.rram": "Qual memória nonvolatile guarda dados como um estado de resistência ajustável?",
  "hold.path.setupfix01":
    "HELD-OUT (setup fix / timing ECO): Setup falha quando o data path é lento demais vs o cycle time. Cite um fix físico (upsizing/buffering), e um fix lógico (pipeline/retiming) que pode recuperar setup.",
  "hold.path.holdfix01":
    "HELD-OUT (hold fix): Hold falha quando o data é rápido demais no próximo flop. Cite uma ideia de delay-cell/buffer insertion, e uma razão de hold ser muitas vezes fixado após CTS no corner de data mais lento.",
  "hold.path.falsepath01":
    "HELD-OUT (false paths): set_false_path exclui arcs de timing static-impossible ou don't-care do STA. Cite um false path legítimo, e um perigo de over-false-pathing um arc funcional real.",
  "hold.path.cppr01":
    "HELD-OUT (CPPR/CRPR): Common-path pessimism removal credita uncertainty compartilhada do clock-path para o STA não double-contar OCV no trunk comum. Cite um segmento comum que recebe credit, e uma razão de CPPR importar mais com clock trees profundas.",
  "hold.path.genclk01":
    "HELD-OUT (generated clocks): create_generated_clock modela dividers/PLLs derivados de um master clock. Cite uma relação de divider que você deve declarar, e um bug de STA por esquecer um generated clock.",
  "hold.path.retff01":
    "HELD-OUT (retention flops): Flops save/restore guardam estado enquanto um domain está power-gated. Cite um pin/rail extra geralmente necessário, e uma razão de isolation ainda ser required nas outputs com o domain off.",
  "hold.path.pwrsw01":
    "HELD-OUT (power switches): Header/footer switches em daisy-chain limitam inrush ao acordar um domain. Cite uma preocupação de inrush/rush-current, e um uso de always-on buffer perto do controle do switch.",
  "hold.path.aon01":
    "HELD-OUT (always-on islands): Lógica AON permanece powered para controlar wakes, RTC e isolation clamps. Cite um signal que deve permanecer vivo, e uma razão de leakage para a área AON ser mantida pequena.",
  "hold.path.upfiso01":
    "HELD-OUT (UPF isolation strategy): UPF/CPF especificam clamp values e isolation enables em crossings de domain. Cite uma razão de escolha clamp-to-0 vs clamp-to-1, e um mismatch sim vs silicon se enables estiverem errados.",
  "prac.cts_skew": "Que métrica da clock-network o CTS tenta principalmente balancear entre sinks?",
  "prac.setup_upsize":
    "Cite um movimento de cell-sizing comumente usado para fixar uma violação de setup num data path lento.",
  "prac.hold_delay_cell":
    "Que tipo de cell é frequentemente inserida num path rápido demais para fixar hold?",
  "prac.mcp_n": "Qual construct SDC intencionalmente permite a um path N cycles para setup?",
  "prac.cppr":
    "Que credit de STA evita double-counting de OCV na porção compartilhada dos clocks launch/capture?",
  "prac.useful_skew":
    "Atrasar intencionalmente um capture clock para ajudar setup é exemplo de que técnica?",
  "prac.gen_clock": "Qual comando SDC declara um clock derivado de um master (divider/PLL)?",
  "prac.retention_ff":
    "Qual estilo de flop guarda estado durante power-gating com controles save/restore?",
  "prac.power_switch": "Que device header/footer corta Vdd/Vss de um power domain comutável?",
  "prac.always_on":
    "Que pequena island permanece powered para gerir wake e isolation quando cores estão off?",
  "prac.upf_clamp":
    "Em isolation UPF, por que um designer pode clampar um bus em 0 em vez de 1 com um domain off?",
  "hold.path.stuckat01":
    "HELD-OUT (stuck-at faults): Modelos clássicos SA0/SA1 assumem um node permanentemente amarrado. Cite uma razão de stuck-at ser incompleto para CMOS moderno, e um goal de ATPG (detect/propagate/observe).",
  "hold.path.tfault01":
    "HELD-OUT (transition/path-delay faults): Modelos slow-to-rise/fall e path-delay pegam defeitos de timing que stuck-at perde. Cite uma ideia de launch com two-vector, e uma razão de at-speed test precisar de clocking cuidadoso.",
  "hold.path.bscan01":
    "HELD-OUT (boundary scan / IEEE 1149.1): TAP board-level faz shift de EXTEST/SAMPLE por pin cells sem bed-of-nails. Cite um uso de teste de interconnect de board, e um uso de debug on-chip do mesmo TAP.",
  "hold.path.edt01":
    "HELD-OUT (scan compression/EDT): Decompressors/compactors on-chip cortam channel count de tester e tempo de ATE. Cite um benefício de compression, e um desafio de X-masking/care-bit para compactors.",
  "hold.path.ijtag01":
    "HELD-OUT (IJTAG / IEEE 1687): Instruments on-chip ligam a uma network reconfigurável acessada pelo TAP. Cite um exemplo de instrument (sensors/MBIST), e uma razão de segment insertion bits importarem.",
  "hold.path.controll01":
    "HELD-OUT (controllability/observability): Métricas tipo SCOAP estimam quão difícil é setar ou ver um node. Cite uma estrutura DFT que sobe as duas, e uma razão de lógica sequential profunda doer nelas sem scan.",
  "hold.path.bridgef01":
    "HELD-OUT (bridging faults): Shorts entre nets criam comportamento wired-AND/OR ou dominant-driver. Cite uma causa física de defect, e uma razão de testes IDDQ ou at-speed poderem pegar bridges que stuck-at perde.",
  "hold.path.cellaw01":
    "HELD-OUT (cell-aware faults): Modelos de defect em nível de library dentro de standard cells pegam opens/shorts que ATPG só em pins perde. Cite uma classe de defect intra-cell, e um custo de pattern-volume do cell-aware ATPG.",
  "hold.path.diag01":
    "HELD-OUT (fault diagnosis/yield): Failing bits + diagnosis layout-aware localizam sítios prováveis de defect para FA. Cite um uso de volume-diagnosis no yield ramp, e uma razão de assumptions perfect single-fault quebrarem no silicon real.",
  "hold.path.lbistdft01":
    "HELD-OUT (LBIST in the field): Logic BIST roda patterns PRPG→scan→MISR sem vectors externos de ATE. Cite um benefício de in-system test, e um desafio de coverage/X-state vs ATPG determinístico.",
  "hold.path.mbistdft01":
    "HELD-OUT (MBIST algorithms): March C-/outras sequences stressam coupling e stuck cells de SRAM at speed. Cite uma classe de fault que March tests miram, e uma razão de repair/redundancy muitas vezes combinar com MBIST.",
  "prac.stuck_at": "Que modelo clássico de fault amarra um node permanentemente a 0 ou 1?",
  "prac.transition_fault":
    "Qual modelo de fault mira defeitos slow-to-rise e slow-to-fall com testes two-vector?",
  "prac.scan_shift":
    "Em scan DFT, qual mode carrega flops serialmente antes de um capture paralelo?",
  "prac.scan_compress":
    "Que feature DFT on-chip reduz channel count de ATE usando decompressors e compactors?",
  "prac.ijtag": "Qual padrão conecta instruments on-chip ao TAP para embedded instruments?",
  "prac.controllability":
    "Que métrica DFT estima quão difícil é dirigir um node a 0 ou 1 a partir de primary inputs?",
  "prac.bridge_fault":
    "Que classe de fault modela um short não intencional entre duas signal nets?",
  "prac.cell_aware": "Qual estilo ATPG usa modelos de defect intra-cell da standard-cell library?",
  "prac.diagnosis":
    "Que processo mapeia failing bits de tester de volta a locais prováveis de defect para failure analysis?",
  "prac.lbist_misr": "Em LBIST, que signature register compacta responses de scan-out on chip?",
  "prac.march_c":
    "Qual família de algoritmos MBIST percorre cells com patterns sequenciados de read/write?",
  "hold.path.crossbar01":
    "HELD-OUT (crossbar switch): Fabric nonblocking N×N conecta qualquer input livre a qualquer output livre num hop. Cite uma preocupação de scaling de area/energy quando N cresce, e uma razão de existir speculative switch allocation.",
  "hold.path.islip01":
    "HELD-OUT (iSLIP): Matching iterative round-robin para switches input-queued aproxima maximum matching com hardware baixo. Cite um round request-grant-accept, e uma razão de múltiplas iterations ajudarem sob load.",
  "hold.path.cutthru01":
    "HELD-OUT (cut-through vs store-and-forward): Cut-through encaminha assim que o header é parseado; store-and-forward espera o packet inteiro. Cite um ganho de latency de cut-through, e um ganho de error-containment de store-and-forward.",
  "hold.path.torus01":
    "HELD-OUT (mesh vs torus): Links wrap de torus cortam hop count vs mesh ao custo de links mais longos e folding. Cite um ganho de average-hop, e um desafio de packaging/layout de channels wrap-around.",
  "hold.path.routerpipe01":
    "HELD-OUT (router pipeline): Stages BW → RC → VA → SA → ST → LT sobrepõem handling de flit; speculation colapsa cycles. Cite um stage que você pode especular, e um custo de mis-speculation (bubble/kill).",
  "hold.path.clos01":
    "HELD-OUT (Clos/Beneš): Networks multi-stage montam fabrics rearrangeably nonblocking a partir de crossbars menores. Cite um ganho de scalability vs um crossbar monolítico, e um custo de complexidade de path-setup/control.",
  "prac.virtual_channel": "Que estrutura NoC multiplexa várias flit queues num physical link?",
  "prac.xy_routing":
    "Qual política determinística de mesh roteia todos os hops X antes de qualquer hop Y?",
  "prac.credit_flow":
    "Qual flow control devolve tokens de free-buffer upstream para senders nunca darem overrun?",
  "prac.switch_alloc":
    "Que stage do router casa requests de input a ports livres de output do crossbar?",
  "prac.crossbar":
    "Que fabric nonblocking pode conectar qualquer input livre a qualquer output livre num hop?",
  "prac.islip":
    "Qual algoritmo iterative round-robin é clássico para matching de switch input-queued?",
  "prac.cut_through":
    "Qual mode de forwarding começa a enviar após o header chegar, antes do packet inteiro ser buffered?",
  "prac.torus":
    "Qual topologia adiciona links wrap-around a um mesh para reduzir average hop count?",
  "prac.noc_deadlock":
    "Que failure mode congela um NoC quando packets esperam uns pelos outros numa dependência cíclica?",
  "prac.router_pipe": "Cite um stage clássico de router pipeline após route compute (VA/SA/ST).",
  "prac.clos":
    "Qual família de network multi-stage monta fabrics nonblocking grandes a partir de crossbars menores?",
  "hold.path.ittage01":
    "HELD-OUT (ITTAGE / indirect targets): History geométrica tagged prevê targets de branch/call indiretos além de um BTB simples. Cite um exemplo de controle indireto (vtables/switches), e uma razão de target prediction ser mais difícil que direction.",
  "hold.path.looppred01":
    "HELD-OUT (loop predictors): Conta iterações taken e depois prevê o exit. Cite um pattern de loop que captura bem, e uma razão de loops nested/variable-bound ainda mispredictarem.",
  "hold.path.stridepf01":
    "HELD-OUT (stride prefetchers): Detectam deltas constantes de address e buscam à frente. Cite um ganho em array-scan, e um pattern irregular de pointer-chasing que quebra pure stride.",
  "hold.path.streampf01":
    "HELD-OUT (stream prefetchers): Rastreiam runs sequenciais numa line/page e puxam os próximos blocks. Cite um ganho de bandwidth sequencial, e um risco de pollution em streams curtos ou random.",
  "hold.path.ghb01":
    "HELD-OUT (GHB/AML prefetch): Global history buffers ligam miss addresses para capturar patterns irregulares mas repetitivos. Cite um ganho estilo linked-list, e um custo de table-size/aliasing.",
  "hold.path.runahead01":
    "HELD-OUT (runahead execution): Quando stalled num miss de longa latency, executa especulativamente à frente para aquecer caches e depois faz roll back. Cite um ganho side-effect de prefetch, e uma razão de o estado arquitetural ter de ser checkpointed.",
  "hold.path.btbcap01":
    "HELD-OUT (BTB capacity/aliasing): Entries finitas de BTB colidem; targets cold missam. Cite uma mitigação set-associative, e uma razão de bubbles de taken-branch ainda doerem na fetch bandwidth.",
  "hold.path.conddir01":
    "HELD-OUT (conditional direction basics): Counters saturating de 2 bits enviesam taken/not-taken; global history captura correlação. Cite um uso de local-history, e uma razão de um único counter de 2 bits falhar em patterns fortemente alternating.",
  "prac.tournament_bp":
    "Qual estilo de predictor usa um meta-chooser entre experts local e global?",
  "prac.perceptron_bp":
    "Qual branch predictor aprende uma soma ponderada de history bits contra um threshold?",
  "prac.ittage":
    "Qual família tagged-history é comumente usada para prediction de target de branch indireto?",
  "prac.loop_pred": "Que predictor conta iterações de loop e depois prevê o branch de exit?",
  "prac.stride_pf":
    "Qual prefetcher aprende um delta constante de address e busca à frente por esse stride?",
  "prac.stream_pf":
    "Qual prefetcher segue runs sequenciais de line/page para puxar os próximos blocks?",
  "prac.ghb_pf":
    "Que estrutura de history de miss-address ajuda a fazer prefetch de patterns irregulares mas repetitivos?",
  "prac.runahead":
    "Que técnica executa especulativamente durante um stall de longa latency para aquecer caches e depois faz roll back?",
  "prac.mem_dep_pred":
    "Que predictor decide se um load pode fazer bypass com segurança de um store earlier unresolved?",
  "prac.btb_alias": "Por que dois branches diferentes podem colidir num set finito de BTB?",
  "hold.path.freelist01":
    "HELD-OUT (free list / phys regs): Entries do physical register file são alocadas no rename e liberadas no retire. Cite uma razão de free-list empty stallar decode, e um benefício de precise-exception ao atrasar free até o retire.",
  "hold.path.wakeup01":
    "HELD-OUT (wakeup/select): Ops que completam fazem broadcast de tags; entries ready competem na select logic por issue ports. Cite uma ideia CAM/tag-match, e uma razão de select ter de escolher entre muitas ops ready de forma fair/crítica.",
  "hold.path.bypass01":
    "HELD-OUT (bypass/forwarding network): Results fazem forward para ops dependentes antes do writeback para cortar stalls RAW. Cite um par de pipeline que precisa de um bypass mux, e uma razão de full bypass ser caro em cores OOO wide.",
  "hold.path.mshr01":
    "HELD-OUT (MSHRs): Miss status holding registers rastreiam misses outstanding e fazem merge de secondary hits na mesma line. Cite um ganho de MLP, e um stall estrutural quando MSHRs se esgotam.",
  "hold.path.lqsq01":
    "HELD-OUT (load/store queues): LQ/SQ bufferizam ops de memória para age order, forwarding e checks de violation. Cite um caso store-to-load forward, e uma causa de flush quando um load later fez issue cedo demais.",
  "hold.path.exclusive01":
    "HELD-OUT (exclusive/non-inclusive): Lines vivem num nível para subir effective capacity. Cite um ganho de capacity, e um tradeoff de complexidade coherence/snoop vs inclusivity estrita.",
  "hold.path.srrip01":
    "HELD-OUT (SRRIP/DRRIP): Insertion/promotion por re-reference interval prediction supera LRU em scans. Cite uma ideia scan-resistant, e uma razão de RRIP precisar de poucos bits por line e não de uma stack full.",
  "hold.path.sb01":
    "HELD-OUT (store buffer): Stores retired drenam assincronamente para cache/memory enquanto loads younger fazem snoop nele. Cite um ganho de latency-hiding, e uma razão de consistency para loads checarem o store buffer.",
  "prac.res_station": "Que estrutura segura ops renamed até os operands estarem ready para issue?",
  "prac.free_list": "Que estrutura rastreia physical registers livres para o renamer?",
  "prac.wakeup_select":
    "Qual par de steps da issue-window faz broadcast de results e depois escolhe ops ready?",
  "prac.bypass_net":
    "Que network faz forward de results de ALU para ops dependentes antes do register writeback?",
  "prac.mshr": "Que tabela rastreia cache misses outstanding e faz merge de hits na mesma line?",
  "prac.inclusive_l3":
    "Que propriedade de hierarchy significa que um cache outer deve conter todas as lines do cache inner?",
  "prac.exclusive_cache":
    "Que estilo de hierarchy mantém uma line em só um nível para aumentar effective capacity?",
  "prac.srrip":
    "Qual família de replacement usa re-reference interval prediction em vez de stacks LRU?",
  "prac.store_buffer":
    "Que buffer post-retire deixa stores drenar para memory enquanto loads younger fazem snoop nele?",
  "hold.path.minterm01":
    "HELD-OUT (minterms/maxterms): Cada minterm é um product que é 1 para uma row de input; maxterms são sums que são 0 para uma row. Cite uma forma de escrever SOP a partir de minterms do ON-set, e um dual para POS a partir de maxterms do OFF-set.",
  "hold.path.unate01":
    "HELD-OUT (unate/binate): Uma função é unate em x se é monótona em x ou x'. Cite uma razão de synthesis pela qual unateness ajuda, e um exemplo de variável binate que aparece tanto true quanto complemented.",
  "hold.path.hazardbool01":
    "HELD-OUT (static-1 hazard cover): Quando dois minterms ON adjacentes estão em product terms diferentes, um glitch momentâneo a 0 pode aparecer. Cite um fix de consensus/cover term, e uma razão de pure minimal SOP ainda poder ser hazardous.",
  "hold.path.shannonexp01":
    "HELD-OUT (Shannon expansion): F = x·F_x + x'·F_x' decompõe qualquer função Boolean. Cite uma realização com mux, e um uso recursivo dentro da construção de BDD.",
  "hold.path.nmospass01":
    "HELD-OUT (nMOS pass strength): Um nMOS passa 0 bem mas degrada 1 por Vt. Cite um fix de nível restored (TG/restoring inverter), e uma razão de bootstrap/TG aparecer em muxes densos.",
  "hold.path.leakage01":
    "HELD-OUT (leakage components): Leakage subthreshold, gate e junction dominam standby em nós avançados. Cite um knob (Vt/L/stack) que corta subthreshold leak, e uma razão de power gating vencer pure high-Vt everywhere.",
  "hold.path.logicaleff01":
    "HELD-OUT (logical effort): Stage effort = GH; path effort guia sizing de gates. Cite uma definição de logical effort G, e uma razão de FO4 ser uma unidade de delay conveniente.",
  "hold.path.miller01":
    "HELD-OUT (Miller capacitance): Cgd parece maior quando o drain swinga oposto ao gate. Cite um impacto de delay na input capacitance, e um lugar onde Miller aparece num switch de inversor.",
  "hold.path.elmore01":
    "HELD-OUT (Elmore delay): Delay de RC tree soma R_i·C_downstream ao longo do path. Cite uma intuição de wire-sizing, e uma razão de Elmore ser um estimate útil estilo upper-bound cedo no fluxo.",
  "hold.path.rent01":
    "HELD-OUT (Rent's rule): Terminals T ≈ t·G^p relacionam gates a pins e demanda de wire. Cite um insight de wireability, e uma razão de designs high-p estressarem resources de routing.",
  "hold.path.encodingabs01":
    "HELD-OUT (digital encoding): Bits mapeiam voltages contínuas para symbols discretos com noise margins. Cite uma razão de multi-level signaling subir pressão de SNR, e um benefício de binary rails para regeneration.",
  "hold.path.synchron01":
    "HELD-OUT (synchronizers): Dois flops cortam metastability mean-time-between-failure ao cruzar domains. Cite um risco residual (MTBF ainda nonzero), e uma razão de um único flop não bastar em high toggle rates.",
  "prac.minterm": "Como chamamos um product term que é 1 para exatamente uma combinação de input?",
  "prac.maxterm": "Como chamamos um sum term que é 0 para exatamente uma combinação de input?",
  "prac.unate":
    "Se uma variável aparece só true ou só complemented numa função, essa função é o quê nessa variável?",
  "prac.static1_hazard":
    "Que glitch momentâneo pode aparecer quando minterms ON adjacentes ficam em products SOP diferentes?",
  "prac.shannon_mux": "A Shannon expansion F=xFx+x'Fx' mapeia diretamente para qual component 2:1?",
  "prac.nmos_weak1": "Por que um pass transistor nMOS sozinho entrega um high level degradado?",
  "prac.subthresh_leak":
    "Qual componente de leakage flui drain-to-source mesmo com Vgs abaixo de Vt?",
  "prac.miller_c":
    "Qual capacitance gate-drain é amplificada por swings opostos durante switching?",
  "prac.elmore":
    "Qual estimate de delay de RC-tree soma cada resistance vezes a capacitance downstream?",
  "prac.rent_rule": "Qual regra empírica relaciona gate count de módulo a terminal/pin count?",
  "prac.two_flop_sync": "Que estrutura de dois flops melhora MTBF ao amostrar um input async?",
  "hold.path.trap01":
    "HELD-OUT (trap entry): Em exception/interrupt, PC→xEPC, cause→xCAUSE, privilege cai, depois jump para xtvec. Cite uma diferença entre modes mtvec direct e vectored, e uma razão de mepc ter de ser aligned.",
  "hold.path.satp01":
    "HELD-OUT (satp/ASID): satp seleciona root page table e ASID; SFENCE.VMA sincroniza TLB após mudanças de map. Cite um benefício de ASID (evitar full TLB flush), e uma razão de walkers se importarem com bits MODE de satp.",
  "hold.path.sfence01":
    "HELD-OUT (SFENCE.VMA): Após stores em page-table, software faz fence de entries TLB stale por ASID/address. Cite um bug de stale-entry se omitido, e uma razão de HFENCE/IPI remoto existir em systems multi-hart.",
  "hold.path.vectored01":
    "HELD-OUT (vectored interrupts): mtvec MODE=Vectored salta para base+4×cause em interrupts assíncronos. Cite um ganho de latency vs um handler shared único, e uma razão de exceptions ainda usarem a entry base.",
  "hold.path.wfi01":
    "HELD-OUT (WFI): Wait-for-interrupt deixa um hart idle até um interrupt enabled ficar pending. Cite um ganho de power, e uma razão de spurious wakeups ainda exigirem um loop em torno de WFI.",
  "hold.path.aia01":
    "HELD-OUT (AIA/IMSIC): Advanced Interrupt Architecture adiciona incoming MSI controllers per-hart além do PLIC clássico. Cite um ganho de scalability para muitos harts, e uma diferença vs lines PLIC wired.",
  "hold.path.timer01":
    "HELD-OUT (mtime/mtimecmp): Timer memory-mapped do CLINT compara mtime a mtimecmp para subir timer interrupts. Cite um uso de OS scheduling, e uma razão de mtime ser shared enquanto mtimecmp é per-hart.",
  "hold.path.mealy02":
    "HELD-OUT (Mealy timing closure): Decode Mealy combinational coloca paths input→output no STA; registrar outputs alonga a reação em um ciclo. Cite um risco de critical-path, e um caso de protocol que ainda quer velocidade pure Mealy.",
  "hold.path.onehot02":
    "HELD-OUT (one-hot area/speed): Um flip-flop por estado simplifica a estrutura OR de next-state mas cresce area sequential. Cite um ganho de speed na lógica de next-state, e uma razão SEU para multi-hot ilegal ter de ser trapped.",
  "prac.csr_mstatus":
    "Qual família de CSR RISC-V guarda interrupt enables, privilege stack e status bits como MIE?",
  "prac.trap_epc":
    "Num trap, qual classe de register salva o PC interrupted para return posterior?",
  "prac.pmp": "Que feature RISC-V impõe regions físicas R/W/X mesmo sem virtual memory?",
  "prac.satp_asid":
    "Qual field de satp marca translations para entries TLB de outros processes poderem ser retained?",
  "prac.sfence_vma":
    "Qual instrução fence RISC-V invalida estado TLB stale após updates de page-table?",
  "prac.vectored_irq":
    "No mode mtvec vectored, como o address do interrupt handler é computado a partir da base?",
  "prac.wfi": "Qual instrução espera até um interrupt enabled ficar pending?",
  "prac.imsic": "Que component AIA entrega message-signaled interrupts per hart?",
  "prac.mtimecmp":
    "Qual register CLINT é programado per hart para agendar o próximo timer interrupt?",
  "prac.mealy_sta":
    "Por que decode pure Mealy de output pode alongar paths de timing input-to-output vs outputs Moore registered?",
  "prac.onehot_seu": "Por que FSMs one-hot safe devem detectar estados multi-hot após soft errors?",
  "hold.path.validrdy01":
    "HELD-OUT (valid/ready): Transfer ocorre só quando valid∧ready no mesmo ciclo; qualquer lado pode stall. Cite um risco de deadlock se ambos esperam um pelo outro sem skid/elastic buffer, e uma razão de ready não depender combinationalmente de valid em alguns styles.",
  "hold.path.axi4full01":
    "HELD-OUT (AXI4 channels): Cinco channels (AR/R/AW/W/B) desacoplam address, data e write response. Cite um benefício de outstanding-transaction, e uma razão de write data poder interleave antes de BRESP com cuidado.",
  "hold.path.burst01":
    "HELD-OUT (burst types): Bursts INCR/FIXED/WRAP amortizam overhead de address entre beats. Cite um uso de WRAP de cache-line, e uma boundary rule que masters não devem cruzar (4KB).",
  "hold.path.outstanding01":
    "HELD-OUT (outstanding IDs): Múltiplas transactions AXI in-flight usam IDs; responses podem reorder por ID. Cite um ganho de MLP/bandwidth, e um dever de scoreboard para casar B/R ao request correto.",
  "hold.path.grayptr01":
    "HELD-OUT (gray code pointers): Só um bit muda por increment para samples multi-bit CDC ficarem coherent. Cite uma razão de counters binary serem unsafe entre clocks, e um uso de threshold almost-full.",
  "hold.path.elastic01":
    "HELD-OUT (elastic pipeline): Stages registered com valid/ready propagam backpressure sem combo loops. Cite um ganho de STA, e um tradeoff bubble/throughput sob ready esparso.",
  "hold.path.tilelink2":
    "HELD-OUT (TileLink vs AXI): Channels priorizados do TileLink e messages de coherence built-in diferem do memory map five-channel do AXI. Cite uma razão cache-coherent SoC para escolher TileLink, e uma razão de ecosystem de o AXI ainda dominar IP.",
  "prac.valid_ready": "Num handshake valid/ready, quando um beat transfer completa?",
  "prac.skid_buffer":
    "Que elastic stage de uma entry quebra ready combinational loops mantendo upstream registered?",
  "prac.axis_tlast": "Qual signal AXI-Stream marca o last beat de um packet?",
  "prac.axi_channels": "Quantos channels independentes o AXI4 full usa para address/data/response?",
  "prac.axi_wrap":
    "Qual tipo de burst AXI faz wrap dentro de uma region aligned power-of-two, comum para cache lines?",
  "prac.axi_id":
    "Que field AXI deixa múltiplas outstanding transactions reordenarem responses com segurança?",
  "prac.gray_ptr":
    "Por que pointers de FIFO são frequentemente gray-coded antes de cruzar para outro clock?",
  "prac.elastic_pipe":
    "Que estilo de pipeline registered valid/ready propaga backpressure sem combo loops?",
  "prac.tilelink_coh":
    "Qual família open de protocol SoC inclui messages de cache-coherence first-class ao contrário do AXI básico?",
  "hold.path.crand01b":
    "HELD-OUT (constrained-random): Stimulus random sob constraints explora espaços enormes melhor que pure directed tests. Cite um papel de solver/constraint, e uma razão de coverage feedback guiar as próximas seeds.",
  "hold.path.toggle01":
    "HELD-OUT (toggle/code coverage): Métricas line/toggle/FSM mostram o que executou, não o que foi checked. Cite um risco de false confidence, e uma razão de assertion/functional coverage ainda serem required.",
  "hold.path.crosscov01":
    "HELD-OUT (cross coverage): Crossing bins pega combinações illegal/interesting de múltiplas variáveis. Cite um ganho de corner-case, e um risco de explosion precisando de ignores/illegal bins.",
  "hold.path.equiv01":
    "HELD-OUT (combinational equivalence): Prove que duas netlists implementam a mesma função Boolean após synthesis/ECO. Cite um uso golden-vs-revised, e uma razão de key points/phase maps importarem.",
  "hold.path.rdc01":
    "HELD-OUT (RDC — reset domain crossing): Async resets liberados em domains diferentes criam hazards parecidos com CDC. Cite um fix synchronizer/reset-tree, e uma razão de RDC lint complementar checks CDC.",
  "hold.path.cdclint01":
    "HELD-OUT (CDC lint/protocol): Checks estruturais marcam multi-bit crossings sem gray/handshake e sync depth missing. Cite uma classe de violação multi-bit, e uma razão de protocol checks ainda precisarem de simulation/formal.",
  "hold.path.lint01":
    "HELD-OUT (RTL lint): Rules de style/semantic pegam width mismatches, latches e buracos de FSM antes do sim. Cite um lint finding high-value, e uma razão de lint ser necessary but not sufficient para correctness.",
  "hold.path.assertion01b":
    "HELD-OUT (SVA assert/assume/cover): Assert checa DUT; assume constrange environment; cover busca reachability. Cite um uso formal de assume, e um uso sim de cover para guiar stimulus.",
  "hold.path.fcover01b":
    "HELD-OUT (formal coverage): Cover points unreachable e bounded proofs quantificam buracos de verification. Cite um risco de vacuity, e uma razão de bounded proof depth ter de ser justificada.",
  "prac.toggle_cov": "Qual métrica structural de coverage rastreia activity 0→1 e 1→0 em signals?",
  "prac.cross_cov":
    "Que feature de coverage checa bins joint across multiple variables de uma vez?",
  "prac.comb_equiv": "Que proof mostra que duas netlists computam a mesma função Boolean?",
  "prac.rdc": "Que classe de checks mira hazards de async resets cruzando clock domains?",
  "prac.cdc_lint":
    "Que análise structural marca multi-bit CDC unsafe sem gray coding ou handshakes?",
  "prac.rtl_lint":
    "Que early static check pega width mismatches, latches inferred e bad FSM styles?",
  "prac.sva_assume":
    "Em formal, qual diretiva SVA constrange o environment em vez de checar o DUT?",
  "prac.formal_vacuity":
    "Que problema ocorre quando uma assertion passa só porque seu antecedent nunca fica true?",
  "prac.lec_cex":
    "Que artefato de debug o LEC tipicamente devolve quando dois designs não são equivalent?",
  "hold.q1.org01":
    "HELD-OUT: Num datapath RISC-V single-cycle, por que o write do register-file tem de acontecer na borda oposta ou late phase em relação ao decode read da mesma instrução?",
  "hold.q1.org02":
    "HELD-OUT: Um hazard load-use stalla um ciclo num pipeline 5-stage. Por que um hazard ALU-use costuma ser fixado só com forwarding enquanto load-use não?",
  "hold.q1.org03":
    "HELD-OUT: Explique por que um branch mispredict faz flush de instruções younger e como um BTB+direction predictor reduz essa penalty.",
  "hold.q1.org04":
    "HELD-OUT: Distinga exceptions de interrupts, e cite uma razão de precise exceptions precisarem de commit in-order (ex.: ROB).",
  "hold.q1.org05":
    "HELD-OUT: Que problema um TLB resolve em todo memory access, e o que software deve fazer após mudar uma page-table entry (SFENCE/ASID)?",
  "hold.q1.org06":
    "HELD-OUT: Em RISC-V machine mode, cite os papéis de mepc, mcause e mtvec durante trap entry.",
  "hold.q1.org07":
    "HELD-OUT: Por que virtual memory usa multi-level page tables em vez de uma flat table para um espaço VA de 64-bit?",
  "hold.q1.org08":
    "HELD-OUT: Um device DMA escreve physical memory. Por que um IOMMU pode ser required para safety, e qual é uma concern de IOTLB após unmap?",
  "hold.q1.org09":
    "HELD-OUT: Compare memory-mapped I/O com port-mapped I/O: como a CPU addressa um device register em cada model?",
  "hold.q1.org10":
    "HELD-OUT: Por que um write-back cache pode atrasar o update DRAM de um store, e que problema de coherence aparece com multiple cores?",
  "hold.q1.mem01":
    "HELD-OUT: Um cache direct-mapped tem mais conflict misses que um set-associative do mesmo size. Por quê, e qual é um custo de maior associativity?",
  "hold.q1.mem02":
    "HELD-OUT: Distinga compulsory, capacity e conflict misses. Dê uma mitigation para cada.",
  "hold.q1.mem03":
    "HELD-OUT: Em MESI, quando uma line entra em Modified, e o que deve acontecer antes de outro core poder lê-la?",
  "hold.q1.mem04":
    "HELD-OUT: Por que write-allocate caches costumam combinar com write-back, e o que é um dirty-evict?",
  "hold.q1.mem05":
    "HELD-OUT: O que um MSHR rastreia, e como miss merging melhora memory-level parallelism?",
  "hold.q1.mem06":
    "HELD-OUT: Um victim cache é small e fully associative. Qual miss class ele mira principalmente, e por que fully associative?",
  "hold.q1.mem07":
    "HELD-OUT: Inclusive vs exclusive last-level caches: cite um benefício coherence/snoop de inclusivity e um benefício de capacity de exclusivity.",
  "hold.q1.mem08":
    "HELD-OUT: Por que LRU pode falhar em scanning workloads, e que ideia o SRRIP usa em vez disso?",
  "hold.q1.mem09":
    "HELD-OUT: DRAM row-buffer hits são mais rápidos que row misses. Cite uma implication de scheduling e um risco de fairness.",
  "hold.q1.mem10":
    "HELD-OUT: Como ECC detecta/corrige DRAM soft errors, e por que scrubbing importa em large memories?",
  "hold.q1.uarch01":
    "HELD-OUT: Que problema register renaming resolve num core OOO, e quando physical registers são freed?",
  "hold.q1.uarch02":
    "HELD-OUT: Descreva wakeup e select numa issue window. O que acontece quando muitas ops ficam ready no mesmo ciclo?",
  "hold.q1.uarch03":
    "HELD-OUT: Por que existe um path store-to-load forward, e que recovery é needed se um load fez issue cedo demais?",
  "hold.q1.uarch04":
    "HELD-OUT: Um counter saturating de 2 bits prevê branch direction. Quando ele mispredicta duas vezes seguidas num simple loop exit?",
  "hold.q1.uarch05":
    "HELD-OUT: O que um return-address stack prevê melhor que um BTB, e cite um failure mode do RAS?",
  "hold.q1.uarch06":
    "HELD-OUT: Stride vs stream prefetchers: que pattern cada um captura, e um risco de pollution.",
  "hold.q1.uarch07":
    "HELD-OUT: Por que useful skew pode ajudar setup mas doer hold, e onde é applied (launch vs capture)?",
  "hold.q1.uarch08":
    "HELD-OUT: Numa reservation station, o que causa um structural stall quando todas as entries estão full?",
  "hold.q1.uarch09":
    "HELD-OUT: Explique runahead execution: o que é checkpointed, e que useful work acontece durante um long miss stall?",
  "hold.q1.uarch10":
    "HELD-OUT: Uma bypass network faz forward de results de ALU antes do writeback. Cite um ganho RAW e uma razão de full bypass ser costly em wide issue.",
  "hold.q1.ic01":
    "HELD-OUT: Num handshake valid/ready, quando um beat transfere, e que deadlock pode ocorrer se ambos os lados esperam sem skid/elastic buffer?",
  "hold.q1.ic02":
    "HELD-OUT: Por que pointers de async FIFO são frequentemente gray-coded antes de cruzar clocks, e que hazard full/empty aparece com pointers binary raw?",
  "hold.q1.ic03":
    "HELD-OUT: Nomeie os cinco channels AXI4 e um benefício de outstanding transaction IDs.",
  "hold.q1.ic04":
    "HELD-OUT: O que é um virtual channel num NoC, e como ele reduz head-of-line blocking?",
  "hold.q1.ic05":
    "HELD-OUT: Por que XY (dimension-order) routing num mesh é deadlock-free, e que path diversity ele sacrifica?",
  "hold.q1.ic06":
    "HELD-OUT: Credit-based flow control: quem devolve credits, e o que um credit count zero significa para o sender?",
  "hold.q1.ic07":
    "HELD-OUT: Cut-through vs store-and-forward switching: qual tem menor latency, e qual contém errors melhor?",
  "hold.q1.ic08":
    "HELD-OUT: APB vs AXI: por que APB é preferred para low-bandwidth CSRs, e que feature de bulk-transfer o AXI adiciona?",
  "hold.q1.ic09":
    "HELD-OUT: Na arbitragem CAN, como bits dominant/recessive deixam o menor ID vencer sem destruir seu frame?",
  "hold.q1.ic10":
    "HELD-OUT: O que é NoC deadlock, uma prevention (turn model / escape VC), e como livelock difere.",
  "hold.path.xorbool01":
    "HELD-OUT (XOR identities): A⊕B = AB'+A'B e A⊕A=0. Cite um uso de parity-check, e uma razão de XOR sozinho não ser functionally complete.",
  "hold.path.nandcomplete01":
    "HELD-OUT (NAND completeness): Monte NOT/AND/OR só com NAND. Cite a construção de NOT, e uma razão de foundries favorecerem libraries NAND/NOR.",
  "hold.path.implicant01":
    "HELD-OUT (prime implicants): Um prime implicant não pode dropar outro literal e continuar válido. Cite um passo Quine–McCluskey, e um papel de essential prime num minimal cover.",
  "hold.path.dontcare01":
    "HELD-OUT (don't-cares): Entries X podem ser tratadas como 1 ou 0 para ampliar groups. Cite um uso illegal (forçar um X que deve ser observed), e um ganho de area em K-maps.",
  "hold.path.tripoin01":
    "HELD-OUT (switching threshold): Vm onde Vin=Vout na VTC. Cite um knob de sizing que desloca Vm, e um tradeoff de noise-margin de um inversor asymmetric.",
  "hold.path.contcap01":
    "HELD-OUT (diffusion/contact cap): Diffusion drain/source e contacts adicionam load além de gate C. Cite uma escolha de layout que corta diffusion area, e um impacto de delay num net heavily contacted.",
  "hold.path.stackeff01":
    "HELD-OUT (stack effect): Transistors em série sobem effective resistance e body effect. Cite um impacto no fall-time de NAND, e uma resposta de sizing (widen bottom/top devices).",
  "hold.path.keeper01":
    "HELD-OUT (keepers): Feedback fraco segura dynamic nodes contra leakage. Cite um risco de ratio (fight during evaluate), e uma razão de keepers aparecerem em long hold times.",
  "hold.path.snrmargin01":
    "HELD-OUT (SNR vs margins): Noise margin é budget determinístico de level; SNR é signal/noise power estatístico. Cite um lugar onde cada métrica domina, e uma razão de gates regenerating restaurarem levels.",
  "hold.path.latencybw01":
    "HELD-OUT (latency vs bandwidth): Pipelining sobe throughput sem encolher single-op latency da mesma forma. Cite um ganho de pipeline, e uma razão de wire delay ainda doer na latency.",
  "hold.path.metatime01":
    "HELD-OUT (setup/hold abstraction): Setup é data stable before clock; hold after. Cite um fix para setup (speed path) e um para hold (add delay).",
  "hold.path.isoabs01":
    "HELD-OUT (isolation/level shift abs): Cruzar voltage domains precisa de clamps/shifters para receivers verem legal levels. Cite uma ideia clamp-to-safe, e um risco de omitir um low-to-high shifter.",
  "hold.path.mealy03":
    "HELD-OUT (Mealy glitch): Mudança de input pode glitchar outputs Mealy mesmo se next state para stable. Cite um fix registered-output, e um protocol que ainda quer reação Mealy zero-cycle.",
  "hold.path.moore02":
    "HELD-OUT (Moore latency): Outputs só atualizam depois do state settle, adicionando até um ciclo vs Mealy. Cite um benefício de interface em block boundaries, e um caso onde essa latency é unacceptable.",
  "hold.path.grayfsm01":
    "HELD-OUT (Gray FSM encoding): States adjacentes diferem por um bit para facilitar multi-bit CDC e reduzir simultaneous toggles. Cite um ganho CDC, e uma razão de FSMs dense random ainda usarem one-hot.",
  "hold.path.fsmassert01":
    "HELD-OUT (FSM assertions): Assert illegal states e required transition properties em sim/formal. Cite um check multi-hot illegal, e um cover estilo liveness de um handshake path.",
  "prac.xor_complete":
    "Por que XOR não é functionally complete sozinho, e que constant restaura completeness com XOR?",
  "prac.nand_not": "Como você monta um gate NOT usando só um NAND?",
  "prac.prime_imp":
    "O que é um prime implicant, e por que essential primes são required num SOP minimal?",
  "prac.dont_care": "Como entries don't-care podem encolher um two-level cover num K-map?",
  "prac.vm_threshold": "O que é o switching threshold Vm do inversor numa VTC?",
  "prac.diff_cap":
    "Por que capacitance de drain diffusion carrega um gate mesmo com o channel off?",
  "prac.stack_r":
    "Por que o pull-down de um NAND de 3 inputs é mais lento que um nMOS de inversor unit de equal width?",
  "prac.keeper": "Que device fraco luta contra leakage num dynamic node entre evaluates?",
  "prac.snr_vs_nm": "Como noise margin difere de SNR como métrica de robustness?",
  "prac.pipe_bw": "Como pipelining pode subir throughput sem reduzir single-operation latency?",
  "prac.level_shift_need":
    "Por que um block 0.8V deve usar um level shifter antes de dirigir um input 1.8V?",
  "prac.moore_cycle":
    "Por que outputs Moore podem atrasar Mealy em até um clock para a mesma state machine?",
  "prac.fsm_assert":
    "Cite uma assertion útil para pegar estados one-hot multi-hot ilegais em simulation.",
  "hold.path.lvlshft02":
    "HELD-OUT (level shifter types): High-to-low é mais fácil que low-to-high; alguns shifters precisam de ambos os rails. Cite um risco de contention em low-to-high, e um lugar onde UPF insere shifters automáticos.",
  "hold.path.aonbuf01":
    "HELD-OUT (always-on buffers): Controle de power switches e isolation enables deve permanecer vivo quando um domain está off. Cite um signal que precisa de AON buffering, e uma razão de leakage para AON logic ser minimized.",
  "hold.path.pst01":
    "HELD-OUT (power state table): PST enumera combinações legais de estados de domain (ON/OFF/RET). Cite uma combo illegal a forbid, e um uso de verification do PST em power-aware sim.",
  "hold.path.corrupt01":
    "HELD-OUT (corruption semantics): Power-aware sim pode X-corrupt outputs de domains off unless isolation clamps. Cite um ganho de debug da corruption, e um false failure se clamps estiverem missing no UPF.",
  "hold.path.secpower01":
    "HELD-OUT (secondary power): Retention flops e AON cells precisam de um rail que fica up enquanto VDD é gated. Cite uma ideia de naming de pin/rail, e uma concern de IR-drop no always-on grid.",
  "hold.path.halfcyc01":
    "HELD-OUT (half-cycle paths): Launch e capture em opposite edges deixam só half a period. Cite um uso comum (de flop to negedge flop), e uma sensitivity a duty-cycle.",
  "hold.path.cgcheck01":
    "HELD-OUT (clock-gating checks): Enable deve estar stable cobrindo o clock pulse (setup/hold to ICG). Cite um risco de glitch no enable, e um par de STA checks para integrated clock gates.",
  "prac.single_cycle_rf":
    "Num CPU single-cycle, por que o register file deve suportar write after read da same-instruction?",
  "prac.load_use": "Por que um hazard load-use precisa de stall mesmo com forwarding present?",
  "prac.branch_flush":
    "Que ação de pipeline descarta instruções younger após um branch mispredict?",
  "prac.tlb_role":
    "Que structure cacheia translations VA→PA para evitar page-table walk em todo access?",
  "prac.mtvec_role": "Qual CSR RISC-V guarda a trap vector base (e mode vectored opcional)?",
  "prac.multilevel_pt":
    "Por que multi-level page tables são preferred over one flat table para VAs 64-bit sparse?",
  "prac.iommu_dma":
    "Como um IOMMU impede um device malicious de DMA-writing arbitrary physical memory?",
  "prac.writeback_coh":
    "Por que write-back caches criam coherence traffic quando outro core lê uma dirty line?",
  "prac.pmp_fw": "Que feature RISC-V deixa firmware M-mode isolar physical regions before paging?",
  "prac.wfi_idle": "Que instrução deixa um hart idle until an enabled interrupt is pending?",
  "prac.upf_intent": "Que side-file standard declara power domains e isolation separate de RTL?",
  "prac.pst": "Que tabela UPF lista combinações legais ON/OFF/RET across domains?",
  "prac.half_cycle": "Que path class faz launch e capture em opposite clock edges?",
  "prac.icg_enable":
    "Por que um clock-gate enable deve estar stable em torno do pulso ativo do clock?",
  "hold.path.dfe01":
    "HELD-OUT (DFE): Decision-feedback equalization cancela post-cursor ISI usando decisions anteriores. Cite um risco de error-propagation, e uma razão de DFE combinar com CTLE/FFE.",
  "hold.path.ffe01":
    "HELD-OUT (FFE): Taps feed-forward TX/RX pré-distorcem o waveform para lutar contra channel loss. Cite um papel de tap pre-cursor vs post-cursor, e um custo de peak-power de strong emphasis.",
  "hold.path.prbs01":
    "HELD-OUT (PRBS/BERT): Pseudo-random bit sequences stressam equalizers; BERTs contam errors over time. Cite um tradeoff de PRBS length, e uma razão de long runs importarem para DFE training.",
  "hold.path.iloss01":
    "HELD-OUT (insertion loss): Channel S21 loss vs frequency força EQ e limita reach. Cite uma contribuição de package/via, e uma razão de Nyquist frequency importar para NRZ/PAM4.",
  "hold.path.z0imp01":
    "HELD-OUT (controlled impedance): Trace geometry mira Z0 (muitas vezes 50/100Ω diff) para limitar reflections. Cite um knob de geometry (w/h/spacing), e um risco de discontinuity stub/via.",
  "hold.path.pciegen01":
    "HELD-OUT (PCIe gens): Cada generation sobe GT/s e complexidade de EQ (CTLE/DFE/FEC). Cite um papel de LTSSM link-training, e uma razão de retimers aparecerem em long channels.",
  "hold.path.nvmesq01":
    "HELD-OUT (NVMe queues): Submission/completion queues na host memory são acionadas via doorbells over PCIe. Cite um ganho de parallelism de many queues, e uma concern de DMA/coherency.",
  "prac.mux_tree":
    "Como um wide mux pode ser montado de muxes 2:1, e o que cresce com select width?",
  "prac.priority_enc":
    "O que um priority encoder outputa quando multiple request inputs estão high?",
  "prac.decoder_oh": "Quantos outputs um binary decoder n-to-2^n ativa para one legal code?",
  "prac.ripple_cla":
    "Por que um carry-lookahead adder é mais rápido que uma long ripple-carry chain?",
  "prac.booth_why": "Que speedup de multiplication o Booth encoding fornece em runs of 1s?",
  "prac.wallace_tree": "Que structure reduz many partial products before a final CPA?",
  "prac.haz_static1":
    "Como um consensus term pode remover um static-1 hazard between two product terms?",
  "prac.rom_pla": "Quando uma implementação PLA/ROM truth-table é preferred over random logic?",
  "prac.tri_state_bus": "Por que um single driver enable é required num shared tri-state bus?",
  "prac.param_width":
    "Cite um bug que só aparece depois de widening uma ALU correta de 4 bits para 8 bits.",
  "prac.ffe": "Que feed-forward equalizer usa taps to pre-distort a serial waveform?",
  "prac.pll_lock": "Que loop locks an on-chip oscillator phase to a reference clock?",
  "prac.ber": "Que rate metric counts bit errors over transmitted bits on a link?",
  "prac.z0": "Que characteristic impedance target limits reflections on PCB traces?",
  "prac.direct_mapped":
    "Por que dois addresses que mapeiam para o mesmo conjunto podem thrash num cache direct-mapped?",
  "prac.three_cs": "Nomeie as três classes clássicas de cache miss e um fix para conflict misses.",
  "prac.mesi_m": "Em MESI, o que um cache deve fazer before another core reads a line in Modified?",
  "prac.write_allocate":
    "O que uma política write-allocate faz num write miss before storing data?",
  "prac.mshr_merge": "Como MSHRs fazem merge de múltiplos misses para a mesma linha de cache?",
  "prac.victim_why": "Por que um victim cache é mantido pequeno e fully associative?",
  "prac.inclusive_snoop": "Como inclusivity simplifica filtering snoops to inner caches?",
  "prac.exclusive_cap":
    "Como hierarchies exclusive podem subir effective capacity versus inclusive ones?",
  "prac.srrip_scan": "Por que SRRIP resiste melhor a scan pollution than classic LRU?",
  "prac.ecc_scrub": "Por que ECC scrubbing periódico reduz multi-bit error risk over long uptimes?",
  "prac.way_pred_energy": "Como way prediction pode poupar L1 energy on hits?",
  "prac.dir_coher": "O que um directory rastreia that a pure snoop bus não scale as well para?",
  "prac.amo_atomic":
    "Por que atomics precisam de read-modify-write that appears indivisible to other cores?",
  "prac.rename_war":
    "Que false dependence o register renaming elimina that true RAW still respects?",
  "prac.rob_retire": "Por que um core OOO deve retire instructions in program order de the ROB?",
  "prac.rs_full": "O que stalla when every reservation-station entry is occupied?",
  "prac.wakeup_cam": "Que match estilo CAM acorda dependent ops when a result tag broadcasts?",
  "prac.select_port":
    "Que step da issue-window escolhe among ready ops para limited execution ports?",
  "prac.lsq_age": "Por que load/store queues mantêm memory ops in age order?",
  "prac.stlf": "Quando um younger load pode take data de an older store in the store queue?",
  "prac.sb_drain":
    "Que structure post-retire deixa stores drain asynchronously while loads snoop it?",
  "prac.btb_taken": "O que um BTB prevê para avoid a taken-branch bubble at fetch?",
  "prac.tage_geom":
    "Que ideia de geometric history lengths deixa TAGE capturar both short and long correlations?",
  "prac.indirect_btb":
    "Por que indirect branches são harder para um simple BTB than direct branches?",
  "prac.pref_pollute":
    "Cite uma forma de um aggressive prefetcher doer performance via cache pollution.",
  "prac.mdp_store_set":
    "Que predictor estilo tabela adivinha whether a load depends on an earlier store?",
  "prac.free_list_stall": "Por que uma free list de physical-register vazia stalla rename?",
  "prac.bypass_raw": "Como uma bypass network corta RAW stalls before register writeback?",
  "hold.path.uop02":
    "HELD-OUT (µop cache/trace): Cachear µops decoded pode pular o frontend legacy. Cite um ganho de bandwidth em hot loops, e uma razão de capacity/aliasing ainda importar.",
  "hold.path.testpt01":
    "HELD-OUT (test points): Control/observe points sobem ATPG coverage em hard faults. Cite um insert de observability, e um custo de area/timing de too many test points.",
  "hold.path.pdfault01":
    "HELD-OUT (path-delay faults): Um path específico deve cumprir um delay bound sob um two-vector test. Cite uma diferença de transition faults, e uma razão de robust tests serem hard.",
  "hold.path.bridgef02":
    "HELD-OUT (bridging dominance): Wired-AND/OR vs stronger-driver dominance depende de strengths. Cite uma causa de layout de bridges, e um sintoma IDDQ.",
  "hold.path.cellaw02":
    "HELD-OUT (cell-aware volume): Modelos de defect de library explodem pattern count. Cite uma classe de defect inside a standard cell, e uma razão de pattern compression ainda importar.",
  "hold.path.ocv02":
    "HELD-OUT (AOCV/POCV): Advanced OCV derates variam por path depth/stage count; parametric OCV usa stats. Cite um corte de pessimism vs flat OCV, e uma need de library/characterization.",
  "hold.path.mcp02":
    "HELD-OUT (MCP hold relationship): Setup pode ser N cycles while hold often stays single-cycle unless adjusted. Cite um sintoma de wrong-MCP, e um check pair to review com design.",
  "prac.setup_slack": "O que negative setup slack significa para um timing path?",
  "prac.hold_slack": "O que negative hold slack significa right after a clock edge?",
  "prac.skew_launch": "Como clock skew between launch and capture flops pode doer setup?",
  "prac.crpr_credit":
    "Que common-path credit evita double-counting de OCV na shared clock network?",
  "prac.false_path_risk": "Por que um set_false_path overly broad é dangerous no signoff?",
  "prac.mcp_hold": "Por que hold ainda pode ser checked as single-cycle when setup is multicycle?",
  "prac.gen_clk_div":
    "O que create_generated_clock deve declarar about a clock divider relationship?",
  "prac.cts_latency": "Além de skew, que clock insertion latency o CTS also manage?",
  "prac.icg_glitch": "Como um glitchy enable into an ICG pode corromper the gated clock?",
  "prac.half_duty": "Por que half-cycle paths são sensitive to clock duty cycle?",
  "prac.upf_iso_en": "Que construct UPF clampa signals leaving a powered-down domain?",
  "prac.retention_save": "Que extra controls retention flops need across power-gating?",
  "prac.aocv": "Como AOCV reduz flat OCV pessimism on deep logic paths?",
  "prac.sdf_corner": "Por que SDF back-annotation must match the STA corner used para signoff?",
  "prac.sdc_io": "O que set_input_delay e set_output_delay modelam at chip boundaries?",
  "prac.smt_share": "O que SMT compartilha across threads to hide memory latency on one core?",
  "prac.uop_cache": "Que cache de decoded micro-ops pode bypass the legacy decode frontend?",
  "prac.test_point": "Que insert DFT sobe observability of a hard-to-see internal node?",
  "prac.path_delay_fault": "Que delay fault model mira a specific structural path meeting a bound?",
  "hold.path.emib01":
    "HELD-OUT (EMIB/embedded bridge): Small silicon bridges under package connect adjacent dies without a full interposer. Cite um density win vs organic package, e um risco thermal/assembly.",
  "hold.path.foveros01":
    "HELD-OUT (Foveros 3D): Face-to-face stacking com TSVs/micro-bumps stacks logic tiers. Cite um ganho de bandwidth/area, e um desafio de power-delivery ou yield.",
  "hold.path.voq01":
    "HELD-OUT (VOQ): Virtual output queues per destination cortam HOL blocking em input-buffered switches. Cite um memory cost, e um scheduling benefit.",
  "hold.path.drrip01":
    "HELD-OUT (DRRIP): Dynamically mixes SRRIP insert policies to handle scan vs thrash. Cite uma policy que ele blends, e uma ideia de set-dueling.",
  "hold.path.hawkeye01":
    "HELD-OUT (Hawkeye): Aprende de decisões OPT-like Belady on sampled history. Cite um training signal, e uma razão de bater LRU on mixed workloads.",
  "hold.path.vcd01":
    "HELD-OUT (VCD/FST): Value change dumps capturam waveform activity para debug and power. Cite um size problem de naive VCD, e uma razão de FST/FSDB ajudarem.",
  "hold.path.saif01":
    "HELD-OUT (SAIF): Switching Activity Interchange Format resume toggle rates para power estimation. Cite um advantage vs full VCD para average power, e um accuracy caveat.",
  "hold.path.magic01":
    "HELD-OUT (Magic VLSI): Open-source layout editor com DRC/extract para PDKs like sky130. Cite um extract output used downstream, e um role beside KLayout.",
  "hold.path.netgen01":
    "HELD-OUT (Netgen LVS): Compara extracted netlist to schematic/source. Cite uma mismatch class that it catches, e uma razão de black-box cells need careful setup.",
  "hold.path.gf18001":
    "HELD-OUT (GF180 MCU PDK): GlobalFoundries 180nm open PDK targets MCU/mixed-signal. Cite uma diferença vs sky130 node intent, e um open-tool flow still required.",
  "hold.path.ccix01":
    "HELD-OUT (CCIX): Cache-coherent interconnect para accelerators over PCIe-like links. Cite um coherence goal vs plain DMA, e uma razão de CXL later dominated mindshare.",
  "hold.path.rvv02":
    "HELD-OUT (RVV strip-mining): Vector length agnostic code loops com vsetvl. Cite um portability win vs fixed SIMD width, e uma razão de tail/mask handling still matters.",
  "hold.path.npu01":
    "HELD-OUT (NPU/TPU-class): Dataflow engines favor matrix/tensor ops over general ILP. Cite um data-reuse advantage of systolic arrays, e um host-offload interface concern.",
  "prac.isa_vs_uarch":
    "Qual a diferença entre um contrato ISA e uma implementação de microarquitetura?",
  "prac.endian":
    "O que little-endian significa para o endereço do byte menos significativo de um inteiro multi-byte?",
  "prac.abi_call":
    "Cite uma regra de calling-convention que uma ABI deve definir além do encoding da ISA.",
  "prac.exception_precise": "O que uma precise exception garante sobre instruções older e younger?",
  "prac.interrupt_mask": "Por que uma critical section pode temporariamente mascarar interrupts?",
  "prac.syscall_trap": "Como uma syscall faz a transição de user mode para kernel mode via trap?",
  "prac.tlb_miss": "O que acontece num TLB miss before the translation can complete?",
  "prac.page_fault": "Quando um page fault handler tipicamente carrega dados da secondary storage?",
  "prac.virt_phys": "O que uma page table mapeia de virtual addresses to?",
  "prac.dma_coher":
    "Por que devices DMA-capable devem coordenar com CPU caches para coherent data?",
  "prac.simd_width": "Como wider SIMD pode melhorar throughput on data-parallel loops?",
  "prac.simt_mask": "O que uma máscara SIMT rastreia across lanes in a warp/wavefront?",
  "prac.rvv_vl": "O que vsetvl configura em código vetorial RISC-V para length-agnostic loops?",
  "prac.npu_offload":
    "Por que NPUs often need explicit host-device memory transfers or shared pools?",
  "prac.privilege":
    "Cite um resource that higher privilege levels can access that user mode cannot.",
  "prac.atomic_rmw": "Por que um compare-and-swap must appear atomic to other cores?",
  "prac.fence_order": "Que memory-ordering problem fences/barriers constrain across cores?",
  "prac.boot_reset":
    "O que o reset must initialize before the first instruction fetch is meaningful?",
  "hold.path.mesif01":
    "HELD-OUT (MESIF): Forward state deixa um sharer responder snoop para cortar memory hops. Cite como F difere de plain Shared, e uma razão de clean owners still matter.",
  "hold.path.cxlmem01":
    "HELD-OUT (CXL.mem): Host CPUs podem cache-map device-attached memory com opções de coherence. Cite um tradeoff latency/bandwidth vs local DRAM, e uma preocupação NUMA-like software-visible.",
  "hold.path.trr01":
    "HELD-OUT (TRR / Rowhammer mitigations): Target row refresh tenta refresh neighbors of hot rows. Cite uma pressão de attack that still challenges TRR, e um papel complementar de ECC/scrub.",
  "hold.path.refresh01":
    "HELD-OUT (DRAM refresh / tRFC): Carga do capacitor must be restored; refresh steals bank bandwidth. Cite uma família de timing parameter, e um impacto QoS on latency-sensitive traffic.",
  "hold.path.bankgrp01":
    "HELD-OUT (bank groups): DDR4/5 bank groups sobem parallel activate/precharge com timing rules. Cite um parallelism win, e um scheduling constraint across groups.",
  "hold.path.chipkill02":
    "HELD-OUT (chipkill / symbol ECC): Espalhar symbols across devices sobrevive a whole-DRAM-chip fail. Cite uma diferença de SECDED on a single device, e uma parceria com scrub.",
  "hold.path.patrol01":
    "HELD-OUT (patrol scrub): Background reads correct latent soft errors before multi-bit pileup. Cite um availability win, e um bandwidth tax to budget.",
  "hold.path.sva02":
    "HELD-OUT (SVA liveness/safety): Safety says bad never happens; liveness says good eventually happens. Cite um exemplo de cada, e uma razão de liveness needs fairness assumptions.",
  "hold.path.iverilog01":
    "HELD-OUT (Icarus Verilog): Simulador open event-driven common in class flows. Cite um contraste vs estilo cycle synthesis do Verilator, e um use de VCD debug.",
  "hold.path.ghdl01":
    "HELD-OUT (GHDL/NVC): Simulação VHDL open (e synthesis paths via yosys plugins em alguns flows). Cite um use case VHDL-centric, e uma need de interoperability com Verilog TB.",
  "hold.path.ihp01":
    "HELD-OUT (IHP open PDK): PDK open SG13G2-class BiCMOS/RF expande opções acadêmicas de tapeout. Cite uma diferença vs pure CMOS MCU PDKs, e um open-tool flow still required.",
  "hold.path.xschem01":
    "HELD-OUT (Xschem+ngspice): Flows schematic-driven analog/mixed pair com open SPICE. Cite um role beside digital PnR, e uma skill de netlist/sim loop students need.",
  "prac.mesif_fwd": "Que extra job a cache MESIF Forward pode fazer num snoop versus plain Shared?",
  "prac.cxl_mem":
    "Que modelo de memory expansion deixa o host fazer cache de device-attached memory over CXL?",
  "prac.trr":
    "Que mitigação de Rowhammer faz refresh dos neighbors of aggressively activated rows?",
  "prac.dram_refresh":
    "Por que DRAM must periodically refresh row charge, e que bandwidth isso rouba?",
  "prac.bank_group": "Como DDR bank groups aumentam command parallelism com extra timing rules?",
  "prac.patrol_scrub":
    "Por que patrol scrubbing lê memory in the background even without a demand miss?",
  "prac.dir_owner":
    "O que uma directory entry tipicamente rastreia about a cache line's sharers or owner?",
  "prac.writeback_mod":
    "Quando uma linha Modified é evicted, para onde must its data go before the frame is reused?",
  "prac.false_sharing":
    "Por que two cores podem thrash a line when they write different fields of one cache line?",
  "prac.numa_local":
    "Por que local-node memory usually has lower latency than remote memory on NUMA?",
  "prac.uvm_agent": "Que componente UVM tipicamente drives a DUT interface under a sequencer?",
  "prac.bmc_depth":
    "Que completeness limit o bounded model checking aceita to find shallow bugs fast?",
  "prac.sva_safety":
    "Dê um exemplo de safety property that should never occur in correct hardware.",
  "prac.sva_live":
    "Dê um exemplo de liveness property that should eventually occur under fairness.",
  "prac.icarus": "Nomeie um open event-driven Verilog simulator often used in coursework.",
  "prac.ghdl": "Nomeie um open-source VHDL simulator used in academic flows.",
  "prac.xschem": "Que open schematic tool is often paired com ngspice para analog/mixed labs?",
  "prac.ihp_pdk": "O que um open BiCMOS/RF PDK such as IHP adds beyond pure digital CMOS PDKs?",
  "hold.path.axil01":
    "HELD-OUT (AXI4-Lite): AXI simplificado para register files drops bursts/IDs. Cite uma signal class still required, e uma razão de full AXI still wins para bulk DMA.",
  "hold.path.backpres01":
    "HELD-OUT (backpressure): Ready/valid ou credits param overrun when sinks stall. Cite uma falha de design FIFO-less incorreto, e um latency cost of deep elastic buffers.",
  "hold.path.qspi01":
    "HELD-OUT (QSPI/OSPI): Quad/octal SPI multiplica data pins para flash bandwidth. Cite um tradeoff pin/throughput vs classic SPI, e um use case XIP.",
  "hold.path.canfd01":
    "HELD-OUT (CAN FD): Flexible data-rate sobe payload/bitrate after arbitration. Cite um fit automotive vs classic CAN, e um error-handling trait still required.",
  "hold.path.tsn01":
    "HELD-OUT (TSN/AVB): Time-sensitive networking adds scheduled traffic classes on Ethernet. Cite um goal de latency/jitter, e uma dependência de time-sync (e.g. gPTP).",
  "hold.path.mdio01":
    "HELD-OUT (MDIO): Management data I/O configura PHY registers beside MAC data planes. Cite um use típico (link/speed), e uma razão de ser slow vs RGMII data.",
  "hold.path.rgmii01":
    "HELD-OUT (RGMII): Interface paralela reduced-gigabit MAC–PHY com DDR data. Cite um pin-count win vs GMII, e um timing skew risk on the board.",
  "hold.path.swd01":
    "HELD-OUT (SWD): Serial wire debug reduz JTAG pins para Cortex-class MCUs. Cite um pin advantage, e uma capability still needed para boundary scan vs SWD.",
  "hold.path.fec02":
    "HELD-OUT (FEC vs BER): Forward error correction troca latency/power por usable BER on harsh links. Cite uma ideia de code family, e uma razão de some control paths stay uncorrected or lightly protected.",
  "prac.axi_lite":
    "O que AXI4-Lite remove em relação ao AXI completo e ainda mantém MMIO de registradores viável?",
  "prac.ace_snoop":
    "Que tráfego extra lado snoop o ACE adiciona para masters com cache ficarem coerentes?",
  "prac.chi_home": "Por que um home node CHI importa para rastrear ownership de linhas em escala?",
  "prac.backpressure":
    "Como ready/valid ou créditos impedem uma fonte rápida de overrun em um sink lento?",
  "prac.qspi": "Como QSPI sobe bandwidth de flash versus SPI clássico de 1 bit?",
  "prac.can_fd": "O que melhora no CAN FD após arbitragem comparado com frames CAN clássicos?",
  "prac.tsn": "Que goal de traffic-shaping o TSN adiciona over best-effort Ethernet?",
  "prac.ptp": "O que o IEEE 1588 PTP tenta alinhar across networked devices?",
  "prac.mdio": "Que bus lento de management configura registradores PHY Ethernet ao lado do MAC?",
  "prac.rgmii": "Como RGMII corta pins versus GMII still carrying gigabit-class MAC–PHY data?",
  "prac.swd": "Que alternativa de debug two-wire shrinks pins versus full JTAG on many MCUs?",
  "prac.fec_ber": "O que FEC troca para improve effective BER on a noisy high-speed link?",
  "prac.skid_buf": "Por que um skid buffer ajuda when ready falls late in a ready/valid pipeline?",
  "prac.elastic": "Que rate mismatch problem elastic buffers absorb in link designs?",
  "prac.dont_care_kmap":
    "Como células don't-care podem enlarge prime implicants on a K-map without changing on-set care minterms?",
  "prac.mux_logic": "Como um mux can implement an arbitrary Boolean function of its select lines?",
  "prac.decoder_en":
    "Por que usar um pino de habilitação ao combinar decodificadores em um decodificador one-hot maior?",
  "prac.priority_nest":
    "Por que um priority encoder must define which active input wins when several assert together?",
  "prac.adder_cout": "O que carry-out representa when adding two n-bit unsigned numbers?",
  "prac.sub_borrow":
    "Como binary subtraction is commonly built de an adder com invert and carry-in?",
  "prac.alu_op": "O que seleciona which arithmetic/logic result an ALU drives onto its output bus?",
  "prac.eq_cmp": "Como bitwise XNOR-and-reduce detecta equality of two vectors?",
  "prac.barrel_rot":
    "O que um barrel shifter faz in one cycle that a single-bit shifter needs many cycles para?",
  "prac.hazard_cover":
    "Como um consensus term cobre a static-1 hazard between two overlapping product terms?",
  "prac.bus_keep":
    "Por que multi-driver buses need exactly one active driver or a keeper/pull when idle?",
  "prac.param_overflow":
    "O que dá errado if a parameterized adder width is narrower than the values it must hold?",
  "prac.case_full":
    "Por que um case always_comb combinacional should include a default or be full/parallel-case clean?",
  "prac.synth_loop":
    "Que risco de synthesis aparece if a for-loop bound is not static/elaboration-time constant?",
  "hold.path.occ01":
    "HELD-OUT (OCC): On-chip clock controller alterna between shift and capture clocks para at-speed test. Cite uma razão de PLL/internal clocks at capture, e um hazard if OCC is mis-sequenced.",
  "hold.path.ijtag02":
    "HELD-OUT (IEEE 1687 IJTAG): Instrument access networks retargetam tests to embedded instruments. Cite uma diferença vs plain 1149.1 boundary scan, e um retargeting benefit.",
  "hold.path.ieee1500":
    "HELD-OUT (IEEE 1500): Core wrappers standardizam test access para SoC blocks. Cite uma ideia de wrapper serial/parallel port, e uma razão de hierarchical SoC test needs wrappers.",
  "hold.path.hdrswt01":
    "HELD-OUT (header/footer switches): Sleep transistors desconectam VDD/VSS to cut leakage. Cite uma preocupação IR-drop/rush-current at wake, e uma razão de switch sizing is a tradeoff.",
  "hold.path.razor01":
    "HELD-OUT (Razor/timing speculation): Shadow flip-flops detectam late arrivals so voltage/frequency can push margins. Cite uma recovery action on error, e uma razão de metastability still matters.",
  "hold.path.avfs01":
    "HELD-OUT (AVFS): Adaptive voltage/frequency scaling usa sensors/monitors, not only static tables. Cite um monitor input (temp/aging/critical path), e uma safety margin still kept.",
  "hold.path.aging01":
    "HELD-OUT (device aging): NBTI/HCI deslocam thresholds and mobility over lifetime. Cite uma system-level margin response, e uma razão de mission-profile matters in reliability signoff.",
  "hold.path.slm01":
    "HELD-OUT (silicon lifecycle management): Monitores in-field + dados IJTAG/MBIST track health after tapeout. Cite um in-field use (fail prediction), e uma data/security concern.",
  "hold.path.cpf01":
    "HELD-OUT (CPF vs UPF): CPF antigo e IEEE 1801 UPF both capture power intent. Cite uma razão de flows standardized on UPF/1801, e um artifact still verified (isolation/retention).",
  "prac.axis_stream": "Como AXI-Stream difere do AXI memory-mapped no tratamento de endereço?",
  "prac.occ": "Que controller alterna clocks between scan shift and at-speed capture?",
  "prac.ieee1500": "Que padrão de wrapper dá a each SoC core a consistent test access interface?",
  "prac.header_switch": "O que header/footer sleep transistors disconnect to cut leakage power?",
  "prac.razor": "Como um shadow flip-flop can detect a timing error para speculative DVFS?",
  "prac.avfs": "Como adaptive voltage/frequency scaling difere de fixed DVFS tables?",
  "prac.aging_nbti": "Que long-term device shifts o NBTI primarily causes in PMOS-heavy paths?",
  "prac.slm": "O que silicon lifecycle management coleta in the field to track chip health?",
  "prac.upf_vs_cpf":
    "Em qual power-intent standard (UPF/1801 vs CPF) a indústria largely standardized?",
  "prac.capture_at_speed":
    "Por que transition-fault capture often uses functional/PLL clocks rather than slow scan clocks?",
  "prac.iso_clamp": "O que um isolation clamp faz when the driving power domain is off?",
  "prac.ret_save": "Que sequência save/restore retention registers need across power-gating?",
  "hold.path.rmo01":
    "HELD-OUT (RMO/weak models): Modelos relaxed reorder loads/stores more aggressively than TSO. Cite um software cost (fences/atomics), e um hardware win (bandwidth/ILP).",
  "hold.path.mob01":
    "HELD-OUT (memory order buffer / LSQ): Rastreia loads/stores in-flight para forwarding and violation checks. Cite um store-to-load forward case, e um nuke/replay cause on order violation.",
  "hold.path.llsc02":
    "HELD-OUT (LR/SC vs CAS): Load-reserved/store-conditional can implement lock-free updates without a wide CAS. Cite um spurious-fail cause, e um progress concern versus strong CAS loops.",
  "hold.path.macrofus01":
    "HELD-OUT (macro/micro-fusion): Decoders fuse common pairs (e.g. cmp+jcc) or keep load+op fused in the ROB. Cite um bandwidth win, e uma razão de fusion is pattern-limited.",
  "hold.path.dsb01":
    "HELD-OUT (DSB / uop cache streaming): Delivering cached uops skips the legacy decode pipeline on hot code. Cite um throughput win, e uma razão de cold/giant basic blocks still miss.",
  "hold.path.microcode01":
    "HELD-OUT (microcode assists): Complex ops expand into uop sequences de a microcode ROM/sequencer. Cite uma ISA class that often traps to microcode, e um performance cliff versus simple ops.",
  "hold.path.meltdown01":
    "HELD-OUT (Meltdown-class): Speculative permission bypass can touch kernel data before fault squashes architecturally. Cite um microarchitectural residue (cache), e uma OS/hardware mitigation family.",
  "hold.path.retpoline01":
    "HELD-OUT (retpoline/IBRS-class): Indirect-branch speculation barriers slow Spectre v2 gadgets. Cite um performance cost, e uma razão de hardware IBT/CET later complements software mitigations.",
  "hold.path.smt02":
    "HELD-OUT (SMT contention): Sibling threads share execution ports, ROB capacity, and caches. Cite um throughput win on mixed workloads, e uma isolation/side-channel concern.",
  "prac.tso": "Que relaxation de store-order o TSO permite compared com sequential consistency?",
  "prac.rmo": "Por que modelos weak/RMO usually need more explicit fences in concurrent software?",
  "prac.mob_lsq": "Que structure in-flight rastreia loads/stores para forwarding and order checks?",
  "prac.macro_fusion":
    "Que frontend win comes de fusing a compare com a dependent conditional branch?",
  "prac.dsb": "Que cache de decoded uops can stream hot code without re-entering legacy decode?",
  "prac.ssb": "Que speculative store-bypass behavior can create a load-side covert channel?",
  "prac.meltdown":
    "Que problema classe Meltdown lets speculative execution touch privileged data before squash?",
  "prac.retpoline":
    "Que sequência de mitigação software slows indirect-branch Spectre gadgets at a performance cost?",
  "prac.cet_ibt": "O que CET/IBT rastreiam to harden control-flow integrity in hardware?",
  "prac.stlf_fail": "Quando store-to-load forwarding fails and force a pipeline replay?",
  "prac.fence_why": "Que programmer-visible guarantee memory fences restore on weak hardware?",
  "hold.path.adaptroute01":
    "HELD-OUT (adaptive routing): Paths may change com congestion while avoiding deadlock. Cite um throughput win vs pure DOR, e um deadlock-avoidance constraint still required.",
  "hold.path.dllp01":
    "HELD-OUT (PCIe DLLP): Data link layer packets carregam ACK/NAK and flow control, not transaction payloads. Cite um DLLP job, e uma razão de TLPs still need link-layer reliability.",
  "hold.path.e2ecredit01":
    "HELD-OUT (end-to-end credits): Credits rastreiam buffer occupancy across a hop or virtual channel. Cite um overrun prevented, e uma razão de credit return latency shapes throughput.",
  "hold.path.scratchpad01":
    "HELD-OUT (scratchpad/TCM): Software-managed local memories skip tag lookups of hardware caches. Cite um predictability win, e um programmer burden versus automatic caches.",
  "prac.adaptive_route":
    "Que deadlock risk adaptive NoC routing still must avoid while chasing free VCs?",
  "prac.dllp": "Que camada PCIe usa DLLPs para ACK/NAK and flow control separate de TLPs?",
  "prac.e2e_credit":
    "Por que credit-return latency limita throughput even when peak link rate is high?",
  "prac.scratchpad": "Como um scratchpad software-managed difere de um automatic hardware cache?",
  "prac.vc_hol": "Como virtual channels reduzem head-of-line blocking at a NoC router input?",
  "hold.path.rstsync01":
    "HELD-OUT (reset synchronizer): Async assert / sync deassert evita recovery/removal issues on release. Cite uma ideia de two-flop reset release, e uma razão de async assert still is used.",
  "hold.path.glitchmux01":
    "HELD-OUT (glitch-free clock mux): Switching clocks without a glitch-free mux can pulse a runt clock. Cite uma safe switch condition, e um failure mode of a plain data mux on clocks.",
  "hold.path.usefulskew01":
    "HELD-OUT (useful skew): Intentionally delaying capture or launching clocks can fix setup/hold. Cite uma setup borrow idea, e um hold risk if skew is overdone.",
  "hold.path.recrem01":
    "HELD-OUT (recovery/removal): Async reset release relative to clock has recovery/removal checks akin to setup/hold. Cite which check guards release-to-clock, e um fix when it fails.",
  "hold.path.minpulse01":
    "HELD-OUT (min pulse width): Flops need a minimum high/low clock pulse. Cite uma cause of pulse erosion (skew/duty/jitter), e um check STA reports para it.",
  "hold.path.emir02":
    "HELD-OUT (EM/IR signoff): Electromigration limits current density; IR drop steals voltage margin. Cite um reliability fail mode, e um timing impact of excessive IR drop.",
  "hold.path.xtalk02":
    "HELD-OUT (SI crosstalk delta delay): Aggressor switching can speed or slow a victim net. Cite uma timing windowing idea, e um physical fix (spacing/shielding).",
  "hold.path.cdc_fifo02":
    "HELD-OUT (async FIFO hardens): Gray pointers + multi-flop sync close most CDC cases para buses. Cite uma remaining full/empty race to reason about, e uma razão de data is not gray-coded word-wise.",
  "prac.rst_sync":
    "Por que async-assert / sync-deassert é uma estratégia comum de release de reset?",
  "prac.glitch_clk_mux": "O que dá errado se um mux de dados comum alterna entre dois clocks?",
  "prac.recovery":
    "O que um check de recovery verifica sobre o release de reset async versus o clock?",
  "prac.min_pulse": "Por que flops especificam largura mínima de pulso de clock em high e low?",
  "prac.xtalk_delay": "Como a comutação de um net agressor pode mudar o delay de um net vítima?",
  "prac.async_fifo_gray":
    "Por que ponteiros de async FIFO costumam ser Gray-coded entre domínios de clock?",
  "prac.thermal_corner":
    "Por que bibliotecas de timing incluem corners quentes e frios de temperatura?",
  "hold.path.sv3901":
    "HELD-OUT (Sv39): Three-level virtual pages com 39-bit VA. Cite uma implication TLB/page-walk, e uma razão de ASID fields matter para context switch cost.",
  "hold.path.bitmanip01":
    "HELD-OUT (Zba/Zbb bitmanip): Extensões de bit-manipulation aceleram addressing and bit ops without full vectors. Cite um addressing win (shNadd), e uma software portability concern.",
  "hold.path.rocc02":
    "HELD-OUT (custom/RoCC-class accelerators): Coprocessors tightly coupled share the core's memory path. Cite um latency win vs PCIe offload, e um ISA/decoding integration cost.",
  "hold.path.opensbi01":
    "HELD-OUT (OpenSBI/M-mode runtime): Supervisor binary interface services run in M-mode under the OS. Cite uma SBI call class, e uma razão de firmware stays below the kernel.",
  "hold.path.rvdmi01":
    "HELD-OUT (RISC-V debug DMI): Debug module interface reaches hart CSRs/halts via a debug transport. Cite uma halt/resume capability, e uma diferença vs purely invasive printf debugging.",
  "hold.path.coresight01":
    "HELD-OUT (CoreSight-class trace): Embedded trace funnels PC/data streams off-chip or to buffers. Cite um bandwidth problem, e um use in post-silicon bring-up.",
  "hold.path.devicetree01":
    "HELD-OUT (device tree): Hardware description blobs tell the OS about MMIO, interrupts, and clocks. Cite um boot-time consumer, e uma razão de discovery beats hard-coded addresses.",
  "hold.path.hyp01":
    "HELD-OUT (H-extension / two-stage translate): Hypervisor mode adds VS-stage translation under G-stage. Cite um isolation win para guests, e um TLB cost of two-stage walks.",
  "prac.sv39": "Quantos níveis de page table o Sv39 usa para um VA de 39 bits?",
  "prac.bitmanip": "Que classe de operações as extensões Zba/Zbb aceleram sem unidade vetorial?",
  "prac.rocc": "Qual é um benefício de um acelerador custom tightly coupled versus uma placa PCIe?",
  "prac.opensbi": "Onde o OpenSBI costuma rodar em relação ao kernel supervisor?",
  "prac.virtio": "Como filas virtio reduzem overhead frente a devices totalmente emulados?",
  "prac.dmi":
    "Que caminho de debug permite a uma probe externa haltar um hart RISC-V e acessar CSRs?",
  "prac.device_tree": "Que blob de boot descreve MMIO e interrupts ao OS em muitas placas RISC-V?",
  "prac.two_stage":
    "Que estágio extra de tradução um hypervisor adiciona sob as page tables do guest?",
  "prac.store_forward_sw": "Como store-and-forward difere de cut-through no tratamento de erros?",
  "prac.hol_input":
    "Por que um head flit bloqueado pode stallar outros packets atrás dele no input buffer?",
  "prac.vc_credit":
    "Como créditos por VC impedem uma classe de tráfego de overrun nos buffers de outra?",
  "prac.tlp_vs_dllp": "Qual é um papel dos TLPs PCIe que os DLLPs não carregam?",
  "prac.priority_arb":
    "Que risco de starvation aparece se o switch sempre atende a entrada de maior prioridade?",
  "hold.path.lut02":
    "HELD-OUT (FPGA LUT mapping): K-input LUTs cover SOP cubes; packing and fracturable LUTs change utilization. Cite uma razão de two small functions share one LUT, e um timing cost of poor packing.",
  "hold.path.bram02":
    "HELD-OUT (Block RAM inference): Width/depth cascading and dual-port modes map to BRAM tiles. Cite um inference style pitfall (asynchronous read), e uma razão de byte-enables matter.",
  "hold.path.dsp01":
    "HELD-OUT (DSP slices): Hard multipliers/accumulators beat soft logic para MAC chains. Cite uma pipeline register reason inside DSP, e uma quantization/overflow concern.",
  "hold.path.floorplan01":
    "HELD-OUT (floorplan): Regioning macros and channels guides place/route congestion. Cite um timing win de keeping a critical bus short, e um pin/blockage tradeoff.",
  "hold.path.congestion01":
    "HELD-OUT (routing congestion): Overflow detours lengthen nets and hurt setup. Cite um early metric (GCells), e um fix (restructure/floorplan/layer directives).",
  "hold.path.drc02":
    "HELD-OUT (DRC vs LVS roles): DRC checks geometry rules; LVS checks connectivity versus schematic. Cite um fail unique to each, e uma razão de both gate tapeout.",
  "hold.path.dummyfill01":
    "HELD-OUT (dummy fill / CMP): Density fill planarizes metal/poly para manufacturing. Cite um electrical side-effect (cap), e uma rule-driven reason fill is inserted late.",
  "hold.path.efuse01":
    "HELD-OUT (eFuse/OTP): One-time programmable bits store keys, trimming, and configuration. Cite uma irreversibility property, e uma secure-provisioning concern.",
  "hold.path.secboot01":
    "HELD-OUT (secure boot / root of trust): ROM verifies signed images before handoff. Cite um cryptographic check, e uma razão de the first immutable stage matters.",
  "hold.path.faultinj01":
    "HELD-OUT (fault injection): Clock/voltage glitches can skip checks in secure engines. Cite uma countermeasure class (redundancy/sensors), e um verification mindset beyond functional tests.",
  "prac.lut_pack":
    "Por que duas funções lógicas pequenas podem ser empacotadas numa única LUT de FPGA?",
  "prac.bram_infer": "Que estilo de código costuma impedir as tools de inferir block RAM?",
  "prac.dsp_mac": "Por que DSP slices de FPGA vencem a fabric de LUTs em cadeias longas de MAC?",
  "prac.partial_reconfig":
    "O que continua rodando no static shell durante partial reconfiguration de FPGA?",
  "prac.floorplan": "Como floorplanar um data path crítico pode reduzir detours de rota?",
  "prac.congestion":
    "O que acontece com o setup slack when routers detour around congestion hotspots?",
  "prac.drc_vs_lvs": "O que o LVS verifica que o DRC não verifica?",
  "prac.dummy_fill": "Por que dummy metal fill é inserido para regras de densidade CMP?",
  "prac.efuse": "Que propriedade irreversível torna eFuse atraente para provisionamento de chaves?",
  "prac.secure_boot":
    "O que a boot ROM imutável tipicamente verifica before running the next stage?",
  "prac.fault_glitch":
    "Que ataque perturba brevemente clock ou tensão para pular um security check?",
  "prac.removal":
    "O que um check de removal verifica sobre um reset async que permanece assertado após a borda de clock?",
  "prac.useful_skew2": "Quando atrasar o capture clock pode corrigir setup without a logic change?",
  "prac.ssc_margin":
    "Por que as margens de STA devem considerar a modulação spread-spectrum do clock?",
  "prac.ir_drop_setup": "Como IR drop na power grid pode piorar setup num critical path?",
  "hold.path.clflush01":
    "HELD-OUT (CLFLUSH/CLWB): Software can write back/invalidate lines para persistence or I/O coherency. Cite uma diferença between flush and write-back-without-invalidate, e um ordering fence still required para durability.",
  "hold.path.nontemp01":
    "HELD-OUT (non-temporal stores): Streaming stores bypass or minimize cache pollution. Cite um bandwidth win para large copies, e um coherency/visibility caveat.",
  "hold.path.snoopfilt01":
    "HELD-OUT (snoop filter): A filter tracks which lines a cache might hold to cut broadcast snoops. Cite um false-positive cost, e um scalability win versus pure broadcast.",
  "hold.path.cxlcache01":
    "HELD-OUT (CXL.cache/.mem roles): .mem expands host-attached memory; .cache lets devices cache host lines. Cite uma agent asymmetry, e um coherency challenge across the link.",
  "hold.path.tee01":
    "HELD-OUT (TEE): Trusted execution environments isolate secrets de a rich OS. Cite um hardware root (keys/PMP/TZ), e um residual side-channel risk.",
  "hold.path.trustz01":
    "HELD-OUT (TrustZone-class split): Secure vs non-secure worlds partition memory and peripherals. Cite uma NS-bit idea, e uma razão de world switches need careful monitor code.",
  "hold.path.sevtdx01":
    "HELD-OUT (SEV/TDX-class VM isolation): Memory encryption and attestation protect guests de a malicious host. Cite um threat model shift vs ordinary VMs, e um performance cost class.",
  "hold.path.spdm01":
    "HELD-OUT (SPDM/IDE-class link security): Device authentication and optional traffic encryption on PCIe/CXL-class links. Cite um spoofing threat it addresses, e um handshake/latency cost.",
  "hold.path.homeagent01":
    "HELD-OUT (home agent / CHA-class): A home rastreia ownership e completa transações coerentes para um address slice. Cite um directory-like duty, e uma razão de slicing homes aids mesh scale.",
  "prac.clflush": "O que uma instrução de flush de cache line força para uma linha dirty?",
  "prac.clwb": "Como write-back-without-invalidate ajuda programação de persistent memory?",
  "prac.nontemporal":
    "Por que non-temporal stores reduzem poluição de cache em cópias streaming enormes?",
  "prac.snoop_filter": "Como um snoop filter corta broadcasts de coerência desnecessários?",
  "prac.cxl_cache": "O que CXL.cache permite a um device fazer com lines de memória do host?",
  "prac.write_combining": "O que buffers write-combining mesclam before sending to device memory?",
  "prac.home_agent": "Que papel de coerência um home agent desempenha para um address slice?",
  "prac.trustzone": "Como secure e non-secure worlds diferem num split classe TrustZone?",
  "prac.sev_tdx":
    "Que proteção extra VMs classe SEV/TDX claim against a malicious hypervisor/host?",
  "prac.spdm": "Que problema de spoofing a autenticação de device num link (classe SPDM) address?",
  "prac.persist_fence":
    "Por que stores para persistent memory must be fenced/flushed before a commit is durable?",
  "hold.path.sram6t01":
    "HELD-OUT (6T SRAM): Cross-coupled inverters + access FETs store a bit. Cite uma tensão read-stability vs write-ability, e uma razão de bitline precharge matters.",
  "hold.path.snm01":
    "HELD-OUT (SNM): Static noise margin quantifies how much noise a cell tolerates before flipping. Cite uma butterfly-curve idea, e um read-upset risk when access devices are strong.",
  "hold.path.sram8t01":
    "HELD-OUT (8T/decoupled read): Separate read port improves read stability versus 6T. Cite um area cost, e um use in register files or low-voltage caches.",
  "hold.path.cam01":
    "HELD-OUT (CAM/TCAM): Content-addressable memory matches keys in parallel. Cite um TLB/router use, e um power cost of wide parallel compare.",
  "hold.path.domino01":
    "HELD-OUT (domino CMOS): Dynamic precharge/evaluate footed logic com keepers. Cite um speed win vs static CMOS, e um charge-sharing/noise risk.",
  "hold.path.chargeshare01":
    "HELD-OUT (charge sharing): Intermediate nodes steal charge de a dynamic output during evaluate. Cite uma topology cause, e uma mitigation (keeper/precharge internals).",
  "hold.path.pulsesync01":
    "HELD-OUT (pulse/toggle synchronizers): Narrow pulses can vanish across slow clocks; toggle sync expands events. Cite um lost-pulse failure, e um handshake alternative para data.",
  "hold.path.d2d02":
    "HELD-OUT (D2D PHY training): Die-to-die links train equalization and alignment like serial PHYs at short reach. Cite um training goal, e uma razão de BER targets still matter on-package.",
  "hold.path.gddr701":
    "HELD-OUT (GDDR7-class): Graphics DRAMs push very high pin bandwidth com PAM-like signaling generations. Cite um bandwidth-per-pin goal, e um power/thermal packaging constraint.",
  "hold.path.secdec01":
    "HELD-OUT (SECDED): Single-error correct, double-error detect codes protect DRAM/cache lines. Cite uma syndrome idea, e uma razão de silent double errors are worse than detected uncorrectable.",
  "prac.sram6t": "Que seis transistors formam a topologia clássica da bitcell SRAM?",
  "prac.snm": "O que a static noise margin mede para uma célula SRAM?",
  "prac.sram8t": "Por que adicionar um read port decoupled numa célula 8T versus 6T?",
  "prac.cam": "Como uma CAM encontra uma entrada sem varrer endereços sequencialmente?",
  "prac.charge_share": "Como capacitância intermediária pode roubar carga de um nó dinâmico?",
  "prac.pulse_sync":
    "Por que um pulso de um ciclo pode se perder ao cruzar para um clock bem mais lento?",
  "prac.d2d_train": "O que um PHY die-to-die tipicamente treina antes do tráfego funcional?",
  "prac.gddr": "Que mercado empurra DRAM classe GDDR para bandwidth extrema por pino?",
  "prac.priority_break":
    "O que acontece se a ordem de prioridade de um priority encoder para ligada ao contrário?",
  "prac.adder_pg": "Defina generate e propagate para o bit i de um CLA.",
  "prac.overflow_signed": "Quando a adição em complemento de dois overflow mesmo com carry-out 0?",
  "prac.latch_infer": "Que padrão de assignment incompleto infere latch em always combinacional?",
  "prac.x_prop": "Por que a propagação de X pode esconder bugs se mal modelada na sim?",
  "hold.path.tomasulo02":
    "HELD-OUT (Tomasulo tags): Reservation stations track operand readiness by tag, not architectural names. Cite um WAR/WAW win, e um broadcast/CDB bottleneck.",
  "hold.path.physreg01":
    "HELD-OUT (physical register file): Rename maps arch regs to a larger PRF; free list recycles at retire. Cite uma squash recovery need, e uma razão de PRF ports are expensive.",
  "hold.path.issueq01":
    "HELD-OUT (issue queue): Wakeup matches tags; select picks ready ops under port limits. Cite uma age/priority policy, e uma razão de a full IQ stalls dispatch.",
  "hold.path.interlock01":
    "HELD-OUT (interlock/stall bubbles): Hardware detects hazards and inserts bubbles when forwarding cannot fix timing. Cite um load-use case, e um CPI cost of frequent stalls.",
  "hold.path.pipeflush01":
    "HELD-OUT (pipeline flush): Mispredicts and traps squash younger ops. Cite um state that must roll back, e uma razão de precise exceptions need in-order retire.",
  "hold.path.delayslot01":
    "HELD-OUT (branch delay slot): Older ISAs expose a delay slot so the compiler fills the bubble. Cite um software scheduling duty, e uma razão de modern designs prefer hardware prediction instead.",
  "hold.path.clint02":
    "HELD-OUT (CLINT timer/IPI): Core-local interruptor provides timer and software interrupts. Cite um mtimecmp use, e um multi-hart IPI role.",
  "hold.path.vectirq01":
    "HELD-OUT (vectored interrupts): Hardware vectors to per-cause entries instead of one shared handler prologue. Cite um latency win, e um table-size software cost.",
  "hold.path.amo01":
    "HELD-OUT (AMOs): Atomic memory operations perform RMW in the memory system. Cite um lock-free use, e uma razão de AMOs still need a coherent interconnect path.",
  "prac.tomasulo_tag":
    "O que uma reservation station Tomasulo casa para saber que um operando está pronto?",
  "prac.prf":
    "Por que um physical register file é maior que o conjunto de registradores arquiteturais?",
  "prac.issue_select":
    "Que dois passos transformam uma op em espera numa op em execução numa issue queue?",
  "prac.pipe_flush": "Que instruções younger são descartadas num flush por mispredict de branch?",
  "prac.clint_timer": "Que comparação do CLINT tipicamente arma um timer interrupt?",
  "prac.nmi": "Por que bits comuns de enable de interrupt não mascaram um NMI?",
  "prac.amo": "Que propriedade read-modify-write um AMO deve apresentar a outros agentes?",
  "prac.ipi": "Para que se usa um IPI entre harts num sistema multi-core?",
  "prac.cdb":
    "Que barramento compartilhado de resultado os Tomasulo clássicos usavam para broadcast de completions?",
  "hold.path.htree01":
    "HELD-OUT (H-tree/mesh clocks): Balanced trees equalize insertion delay; meshes average skew. Cite um skew win of H-trees, e um power/route cost of dense meshes.",
  "hold.path.dll01":
    "HELD-OUT (DLL deskew): Delay-locked loops align edges without multiplying frequency like a PLL. Cite um deskew use, e uma diferença versus a multiplying PLL.",
  "hold.path.fracpll01":
    "HELD-OUT (frac-N PLL): Fractional-N synthesis hits fine frequency grids at a spur/jitter cost. Cite um frequency-flexibility win, e uma spectral purity concern.",
  "hold.path.mcp03":
    "HELD-OUT (set_multicycle_path discipline): Wrong path groups silently hide real setup fails. Cite um review checklist item com design, e um hold relationship trap.",
  "hold.path.caseana01":
    "HELD-OUT (set_case_analysis / modes): Constants and modes prune impossible paths. Cite um valid use (scan enable), e um danger of over-constraining functional modes.",
  "hold.path.lvf01":
    "HELD-OUT (LVF/POCV-class variation): Liberty Variation Format carries slew/load-dependent sigma. Cite um accuracy win vs flat OCV, e um library characterization cost.",
  "hold.path.glitchcons01":
    "HELD-OUT (glitch consumption): Receivers may filter narrow SI glitches; width/height matter. Cite um noise metric, e uma razão de functional fails still need SI signoff.",
  "hold.path.inrush01":
    "HELD-OUT (inrush/rush current): Waking a power domain spikes supply current through switches. Cite uma sequencing/soft-start idea, e um IR/EMI symptom if unmanaged.",
  "hold.path.por01":
    "HELD-OUT (POR/BOD): Power-on reset and brown-out detectors hold logic until rails are valid. Cite um unsafe boot symptom without POR, e um BOD trip use in the field.",
  "hold.path.liveness01":
    "HELD-OUT (liveness/fairness): Eventually properties need fairness assumptions or they false-fail. Cite um grant-eventually example, e um unfair scheduler counterexample shape.",
  "hold.path.icg02":
    "HELD-OUT (integrated clock gating cell): Latch+AND style ICGs freeze clocks glitch-free when enable is stable. Cite um enable-timing requirement, e um power win versus datapath mux gating.",
  "hold.path.jitterbud01":
    "HELD-OUT (jitter budget): Period jitter eats setup margin; allocation spans PLL, supply, and SI. Cite um budget line item, e um measurement vs model mismatch risk.",
  "prac.htree":
    "Que forma de distribuição de clock equaliza o atraso de inserção com ramos espelhados?",
  "prac.dll":
    "Como um DLL faz deskew de clocks de forma diferente de um PLL que multiplica frequência?",
  "prac.frac_pll":
    "Que custo de spur/jitter vem com passos finos de frequência de um PLL fractional-N?",
  "prac.mcp_review":
    "Por que exceções multicycle path devem ser revisadas junto com checks de hold?",
  "prac.case_analysis": "O que set_case_analysis faz com constantes ao podar paths de STA?",
  "prac.lvf": "Que dado extra de variation o LVF adiciona além de um único número de derate?",
  "prac.glitch_consume":
    "Por que um glitch SI estreito pode não flipar um flop mesmo com pico de ruído grande?",
  "prac.inrush":
    "Que evento de supply acontece quando um grande power domain acorda via sleep transistors?",
  "prac.por": "O que um circuito POR impede até a VDD ser válida no boot?",
  "prac.bod": "Que evento de campo um brown-out detector tipicamente força quando a tensão cai?",
  "prac.liveness":
    "Que assunção de fairness impede uma propriedade de liveness de falhar com request eternamente starved?",
  "prac.jitter_budget": "Que check de timing perde margem primeiro quando o period jitter cresce?",
  "prac.clock_mesh":
    "Como um clock mesh pode reduzir skew local versus uma árvore pura, com custo de potência?",
  "prac.false_path_doc": "Que documentação deve acompanhar cada set_false_path no signoff?",
  "prac.mode_sta":
    "Por que rodar STA em múltiplos modes funcionais e de teste em vez de um default só?",
  "hold.path.8b10b01":
    "HELD-OUT (8b/10b): Maps bytes to 10-bit symbols para DC balance and comma alignment. Cite um disparity/run-length win, e um bandwidth overhead cost versus raw 8-bit.",
  "hold.path.64b66b01":
    "HELD-OUT (64b/66b): Low-overhead block coding com sync headers replaces heavy 8b/10b on fast Ethernet-class links. Cite um overhead win, e um scrambler role para transitions.",
  "hold.path.scrambl01":
    "HELD-OUT (scrambling): Self-synchronous or additive scramblers whiten long runs para CDR. Cite um transition-density win, e um error-propagation caveat of self-synchronous designs.",
  "hold.path.gbn01":
    "HELD-OUT (Go-Back-N vs selective repeat): On NAK, GBN rewinds the window; SR retransmits only bad frames. Cite um buffer cost of SR, e um simplicity win of GBN on short RTT links.",
  "hold.path.wrr01":
    "HELD-OUT (WRR/DRR scheduling): Weighted round-robin shares link bandwidth by class without pure strict priority starvation. Cite um fairness win, e um latency cost para um heavy class.",
  "hold.path.tcvc01":
    "HELD-OUT (TC→VC mapping): Traffic classes map onto virtual channels para ordered flows. Cite um ordering rule within a TC, e uma razão de too few VCs recreate HOL blocking.",
  "hold.path.elastic02":
    "HELD-OUT (clock compensation): Elastic buffers insert/delete skip ordered sets to absorb ppm drift. Cite um underrun/overrun fail, e um LTSSM recovery symptom when drift exceeds design.",
  "hold.path.ltssm02":
    "HELD-OUT (LTSSM recovery/hot reset): Links retrain through Recovery; hot reset is a directed in-band reset. Cite uma razão de Recovery is not a full cold boot, e um software-visible effect of hot reset.",
  "hold.path.ats01":
    "HELD-OUT (ATS/PRI): Address Translation Services let devices cache IOMMU translations; page request interface handles faults. Cite um latency win, e uma security reason the IOMMU remains the authority.",
  "hold.path.pasid01":
    "HELD-OUT (PASID): Process Address Space IDs tag DMA com multiple application contexts behind one device. Cite um shared-virtual-memory use, e um isolation requirement in the IOMMU.",
  "hold.path.flitcrc01":
    "HELD-OUT (flit CRC/retry): NoC/link layers protect flits and replay on error. Cite um end-to-end vs hop-by-hop choice, e um latency cost of store-and-forward retry buffers.",
  "prac.8b10b": "Por que o 8b/10b expande cada byte se o payload é só 8 bits?",
  "prac.64b66b":
    "Que vantagem de overhead o 64b/66b tem sobre o 8b/10b em links de alta velocidade?",
  "prac.scrambler":
    "Como o scrambling ajuda um CDR a travar em longas sequências de bits idênticos?",
  "prac.gbn": "O que o Go-Back-N retransmite após um NAK comparado com selective repeat?",
  "prac.wrr": "Como weighted round-robin reduz starvation versus arbitragem de prioridade estrita?",
  "prac.tc_vc":
    "O que o mapeamento de uma traffic class num virtual channel preserva para transactions ordenadas?",
  "prac.clock_comp": "Por que elastic buffers inserem ou apagam skip symbols num link serial?",
  "prac.hot_reset": "Como um hot reset PCIe difere de um cold power cycle completo?",
  "prac.ats": "Que ganho de latência o ATS dá a um device que faz DMA repetido nas mesmas pages?",
  "prac.pasid": "O que uma tag PASID identifica para DMA a partir de um device físico?",
  "prac.flit_crc": "O que um CRC por flit permite a um router NoC fazer num erro detectado?",
  "prac.comma": "Que marco de alinhamento as commas 8b/10b fornecem a um receptor?",
  "prac.drr":
    "Que ideia de deficit deixa o DRR aproximar compartilhamento justo em bytes entre tamanhos de packet?",
  "prac.ack_nak":
    "Que par de feedback de link-layer aciona replay buffers em muitos links confiáveis?",
  "hold.path.mdp02":
    "HELD-OUT (memory dependence prediction): Predict whether a load collides com an older store to issue early. Cite um replay/nuke cost on mispredict, e um store-set style idea.",
  "hold.path.loadreplay01":
    "HELD-OUT (load replay/nuke): Failed store-to-load forward or order violation replays the load pipeline. Cite um common fail cause (size/align), e uma razão de younger dependents also squash.",
  "hold.path.ittage02":
    "HELD-OUT (ITTAGE): Indirect-target TAGE variants use geometric histories para multi-target branches. Cite um vtable/switch win, e uma razão de capacity still limits accuracy.",
  "hold.path.moveelim01":
    "HELD-OUT (move elimination / zero idioms): Rename tricks map mov/zeroing without an execution unit. Cite um physical-register win, e um case that still needs a real uop.",
  "hold.path.valpred01":
    "HELD-OUT (value prediction): Speculatively supply a load/ALU result to cut RAW latency. Cite um validation requirement, e uma razão de confidence filtering matters.",
  "hold.path.memdis01":
    "HELD-OUT (memory disambiguation): Allow loads past unknown older stores when predicted safe. Cite um correctness check at address resolve, e um pipeline action on a bad bet.",
  "hold.path.branchconf01":
    "HELD-OUT (branch confidence): Low-confidence predictions may take a slower safe path or limit speculation. Cite um energy/recovery win, e um throughput tradeoff.",
  "prac.load_replay": "Que ação de pipeline segue um store-to-load forward falho?",
  "prac.move_elim": "Como o register renaming pode eliminar um uop MOV register-to-register?",
  "prac.zero_idiom":
    "Por que XOR de um registrador consigo mesmo é um idiom especial de zeroing em muitos cores x86?",
  "prac.lsd":
    "Que estrutura de frontend pode fazer stream de um loop minúsculo sem refetch de bytes?",
  "prac.val_pred": "O que um core deve fazer se uma value prediction estiver errada?",
  "prac.mem_disambig":
    "Que check acontece quando um load emitido além de um store desconhecido finalmente vê o endereço do store?",
  "prac.branch_conf":
    "O que um core pode fazer de diferente numa branch prediction de baixa confiança?",
  "prac.pref_pollute2": "Cite uma métrica que mostra que um prefetcher está thrashing a cache.",
  "prac.btb_miss":
    "Que penalidade de fetch permanece com direção corretamente prevista se o BTB erra o target?",
  "hold.path.skewed01":
    "HELD-OUT (skewed-associative): Different hash functions per way reduce systematic conflict misses. Cite um conflict win versus standard set-assoc, e um complexity cost at lookup.",
  "hold.path.noninc01":
    "HELD-OUT (non-inclusive / mostly-exclusive): Outer caches need not contain all inner lines. Cite um capacity win, e um snoop/back-invalidate complexity versus strict inclusivity.",
  "hold.path.sector01":
    "HELD-OUT (sectored cache): A tag covers multiple sectors com separate valid bits. Cite um tag-area win, e um false-sharing/bandwidth risk when only one sector is hot.",
  "hold.path.frfcfs01":
    "HELD-OUT (FR-FCFS): First-ready first-come-first-served prefers row-buffer hits over older conflicting commands. Cite um throughput win, e um fairness problem para threads com poor locality.",
  "hold.path.parbs01":
    "HELD-OUT (PAR-BS / batch scheduling): Form batches to bound unfairness while still exploiting row hits. Cite um latency-bound win para interactive threads, e um batching overhead.",
  "hold.path.critword01":
    "HELD-OUT (critical-word first / early restart): Deliver the demanded beat before the rest of the line fills. Cite um load-to-use latency win, e um bus-ordering constraint.",
  "hold.path.xorhash01":
    "HELD-OUT (channel/bank XOR mapping): Hash address bits across channels/banks to spread stride traffic. Cite um hotspot reduction, e uma razão de OS page coloring still interacts.",
  "hold.path.firsttouch01":
    "HELD-OUT (first-touch NUMA): Pages bind to the node of the first writer/fault. Cite um locality win, e um pitfall when an init thread touches everything first.",
  "hold.path.writedrain01":
    "HELD-OUT (write drain / read priority): Controllers drain write queues in bursts so reads are not always blocked. Cite um read-latency win, e um bursty write traffic side-effect.",
  "hold.path.rrip02":
    "HELD-OUT (RRIP family): Re-reference interval prediction inserts lines as distant unless promoted. Cite um scan-resistance win versus LRU, e uma razão de dynamic policies duel inserts.",
  "prac.skewed_assoc": "O que um cache skewed-associative muda por way para combater conflitos?",
  "prac.noninclusive":
    "Que regra de contenção um outer cache non-inclusive relaxa versus inclusive?",
  "prac.sectored": "Que bits valid extras aparecem quando uma tag cobre múltiplos sectors?",
  "prac.fr_fcfs": "O que FR-FCFS prefere quando um row-buffer hit e um miss older competem?",
  "prac.par_bs": "Como agrupar memory requests em batches melhora fairness sem matar row hits?",
  "prac.critical_word": "Por que devolver a word pedida de uma cache line antes do resto do fill?",
  "prac.xor_map": "Como XOR de bits de endereço entre channels reduz hotspots de stride?",
  "prac.first_touch": "Onde first-touch NUMA coloca uma page no seu first fault?",
  "prac.write_drain": "Por que drenar write queues em bursts em vez de sempre preferir cada read?",
  "prac.rrip": "Onde o RRIP tipicamente insere uma linha nova no espectro de re-reference?",
  "prac.karnaugh":
    "Que regra de adjacência no K-map deixa dois minterms fundirem num implicant maior?",
  "prac.hazard_static0": "Quando um hazard static-0 pode gerar glitch numa rede sum-of-products?",
  "prac.dup_logic":
    "Por que a síntese pode manter cones lógicos duplicados em vez de sempre fazer CSE?",
  "hold.path.srtdiv01":
    "HELD-OUT (SRT division): Digit recurrence com redundant partial remainders. Cite uma quotient-digit selection idea, e uma razão de higher radix cuts iterations at table cost.",
  "hold.path.ieee75401":
    "HELD-OUT (IEEE-754 essentials): Formats, rounding modes, NaN/Inf, and signed zero. Cite um default rounding mode, e uma razão de subnormals complicate hardware.",
  "hold.path.subnorm01":
    "HELD-OUT (subnormals): Gradual underflow fills the gap near zero com leading-zero mantissas. Cite um numerical win, e uma razão de designs trap or flush-to-zero in hot paths.",
  "hold.path.bfloat01":
    "HELD-OUT (bfloat16/block float): Narrow formats trade precision para range/bandwidth in ML. Cite um range win versus IEEE fp16, e uma accumulation strategy (F32 acc).",
  "hold.path.cordic02":
    "HELD-OUT (CORDIC rotate/vector): Iterative shift-add approximates trig/hyperbolic ops. Cite um hardware simplicity win, e uma convergence/range limitation.",
  "hold.path.fixed01":
    "HELD-OUT (Q-format fixed-point): Fractional bits are implicit scaling. Cite uma overflow policy (wrap/saturate), e uma razão de alignment shifts matter before add.",
  "hold.path.nrdiv01":
    "HELD-OUT (Newton–Raphson / Goldschmidt): Iteração multiplicativa refina o reciproco/divisão. Cite uma quadratic convergence idea, e um seed-table role.",
  "hold.path.nanprop01":
    "HELD-OUT (NaN propagation): Quiet NaNs flow through; signaling NaNs raise invalid. Cite um default quieting behavior, e uma razão de payload/canonical NaN rules matter para reproducibility.",
  "prac.booth": "Como a recodificação de Booth reduz o número de partial products?",
  "prac.srt":
    "Que tipo de algoritmo de divisão seleciona dígitos de quociente a partir de um remainder redundante?",
  "prac.subnormal":
    "Que problema perto de zero os subnormals suavizam comparado com underflow abrupto?",
  "prac.bfloat": "O que bfloat16 mantém parecido com fp32 que o fp16 encurta?",
  "prac.fixed_q": "O que o comprimento fracionário num formato Qm.n representa?",
  "prac.newton_div": "Como iterações multiplicativas de divisão refinam um seed de reciprocal?",
  "prac.nan": "Qual a diferença entre quiet NaN e signaling NaN no uso?",
  "prac.rob_capacity": "O que stalla quando o ROB está cheio mesmo com execution units livres?",
  "prac.iq_ports": "Por que uma issue queue nem sempre pode emitir toda op ready a cada ciclo?",
  "prac.store_fwd_size": "Quando um mismatch de size/alignment bloqueia store-to-load forwarding?",
  "prac.bp_override":
    "O que acontece quando um predictor de branch rápido é sobrescrito por um mais lento e preciso?",
  "prac.uop_cache_miss": "Para onde o fetch cai quando o uop cache/DSB missa?",
  "prac.smt_tlb": "Cite um issue de contenção TLB/cache único de siblings SMT.",
  "prac.ld_order":
    "Que regra de memory model pode forçar um load especulativo a replay em algumas ISAs?",
  "prac.alloc_stall":
    "Que interface frontend/backend stalla quando rename não obtém um physical register livre?",
  "hold.path.maxterm01":
    "HELD-OUT (maxterms/POS): A maxterm is zero para exactly one input combination. Cite how POS is built de maxterms, e um De Morgan dual to SOP minterms.",
  "hold.path.petrick01":
    "HELD-OUT (Petrick's method): After essentials, enumerate prime-implicant covers com a Boolean product-of-sums. Cite um use when multiple minimal covers exist, e um cost versus K-maps on many variables.",
  "hold.path.dynhaz01":
    "HELD-OUT (dynamic hazards): Multiple transitions on one output para um single input change. Cite uma multi-level cause, e uma razão de static hazard covers alone may not fix it.",
  "hold.path.contam01":
    "HELD-OUT (contamination delay): Minimum path delay de clock/data to output change. Cite how it pairs com hold checks, e uma diferença versus propagation (max) delay.",
  "hold.path.inertial01":
    "HELD-OUT (inertial vs transport delay): Inertial models reject pulses narrower than delay; transport shifts the waveform. Cite um glitch-filtering effect, e um HDL/sim use of each.",
  "hold.path.fourval01":
    "HELD-OUT (4-value logic): 0/1/X/Z model unknowns and undriven nets. Cite um sim use of X, e uma resolution need when multiple drivers meet.",
  "hold.path.strength01":
    "HELD-OUT (drive strength model): Strong/weak/high-Z resolve bus fights in sim. Cite um pull-up versus strong-0 outcome, e uma razão de real silicon still needs electrical analysis.",
  "hold.path.wiredor01":
    "HELD-OUT (wired-OR/open-drain): Multiple open-drain drivers share a pulled-up net. Cite um bus-protocol use, e uma contention rule if a push-pull driver is wrongly attached.",
  "hold.path.delta02":
    "HELD-OUT (delta cycles): Zero-delay event iterations order same-time updates in event-driven sim. Cite um race they expose, e uma razão de #0 delays are a code smell.",
  "hold.path.fsmenc02":
    "HELD-OUT (FSM encoding tradeoffs): Binary vs one-hot vs Gray affect area, speed, and glitch. Cite um one-hot decode win, e um binary code density win.",
  "prac.petrick":
    "Quando você precisa do método de Petrick depois de achar essential prime implicants?",
  "prac.dyn_hazard": "Como um dynamic hazard difere de um static-1 hazard na waveform de saída?",
  "prac.contamination":
    "Que número de min-delay se emparelha com hold time num check de flip-flop?",
  "prac.inertial": "O que acontece com um pulso mais estreito que um inertial delay na simulação?",
  "prac.transport":
    "Como o transport delay trata um pulso de entrada comparado com inertial delay?",
  "prac.four_value": "O que X e Z representam na simulação digital de quatro valores?",
  "prac.strength":
    "O que vence quando um strong 0 luta com um weak pull-up num modelo de strength?",
  "prac.wired_or": "Como vários drivers open-drain implementam uma linha de bus shared active-low?",
  "prac.delta_cycle":
    "Por que assignments de zero-delay ainda criam iterações ordenadas dentro de um time step?",
  "prac.fsm_encode":
    "Cite uma razão de área ou velocidade para escolher one-hot em vez de binary denso.",
  "prac.prop_delay":
    "Que número max-delay de clock-to-Q alimenta a análise de setup no próximo estágio?",
  "prac.skew_hold": "Como skew positivo útil que ajuda setup pode doer hold na mesma borda?",
  "prac.sdc_create_clock": "O que create_clock deve declarar para um primary clock em SDC?",
  "hold.path.tgate01":
    "HELD-OUT (transmission gate): Parallel nMOS/pMOS pass both strong 0 and 1. Cite um full-swing win versus a single nMOS pass transistor, e um enable pairing requirement.",
  "hold.path.passn01":
    "HELD-OUT (nMOS pass transistor): Passes strong 0 but degraded 1 (Vdd-Vt). Cite um level-restore need, e uma razão de body effect worsens the high level.",
  "hold.path.pseudon01":
    "HELD-OUT (pseudo-nMOS): Ratioed logic com pMOS load always weakly on. Cite um area/speed win versus complementary CMOS, e um static power cost when the output is low.",
  "hold.path.senseamp01":
    "HELD-OUT (sense amplifier): Amplifies small bitline differentials after limited discharge. Cite um energy win versus full-rail swing, e um offset/timing sensitivity.",
  "hold.path.subvth01":
    "HELD-OUT (subthreshold leakage): Off devices still conduct exponentially com Vgs-Vt. Cite um stack-effect mitigation, e uma razão de low-Vt cells leak more at the same Vdd.",
  "hold.path.mtcmos01":
    "HELD-OUT (MTCMOS): High-Vt sleep transistors cut leakage while low-Vt logic runs fast when on. Cite um wake sequencing need, e uma data retention strategy when rails collapse.",
  "hold.path.svif01":
    "HELD-OUT (SystemVerilog interface/modport): Bundles signals com directional views para DUT/TB. Cite um connectivity win versus port lists, e um modport role para driver vs monitor.",
  "hold.path.svclking01":
    "HELD-OUT (clocking block): Samples/drives TB signals at defined clock skews to avoid races. Cite um race it prevents com the DUT, e um input skew versus output skew idea.",
  "hold.path.crv01":
    "HELD-OUT (constrained-random): Randomize legal stimulus under constraints; coverage guides closing holes. Cite um legal-space win versus pure directed tests, e uma razão de constraints can over-bias.",
  "hold.path.assume01":
    "HELD-OUT (assume-guarantee): Assumptions constrain the environment; assertions check the DUT. Cite um over-constraining risk, e um composition use across units.",
  "prac.tgate": "Por que emparelhar nMOS e pMOS num transmission gate para passagem full-swing?",
  "prac.pass_nmos": "Que tensão um pass transistor nMOS falha em passar com força na saída?",
  "prac.sense_amp": "Que small signal um sense amp de memória amplifica nos bitlines?",
  "prac.mtcmos": "Que tipo de device tipicamente se usa como sleep transistor MTCMOS?",
  "prac.sv_if": "Que construct SystemVerilog empacota sinais relacionados do DUT para reuso no TB?",
  "prac.clocking_blk": "Como um clocking block ajuda a evitar races TB/DUT em sinais síncronos?",
  "prac.crv": "O que fecha buracos depois que o estímulo constrained-random está rodando?",
  "prac.assume_guar": "Qual a diferença entre assume e assert no uso formal?",
  "prac.carry_lookahead":
    "O que generate e propagate permitem a um CLA calcular mais cedo que ripple?",
  "prac.priority_enc2":
    "Que saída indica que pelo menos um request está presente num priority encoder?",
  "prac.barrel2":
    "Como uma árvore de mux logarítmica implementa um shift amount arbitrário num ciclo?",
  "prac.gray_inc": "Por que um contador Gray muda só um bit por passo?",
  "prac.inclusive_filter":
    "Como inclusivity ajuda um outer cache a filtrar snoops para inner caches?",
  "prac.write_allocate2":
    "O que write-allocate faz num write miss antes de mesclar os dados do store?",
  "prac.no_write_alloc":
    "Quando no-write-allocate pode ser melhor que write-allocate para streaming stores?",
  "prac.mshr_full":
    "O que stalla quando todas as entradas MSHR estão ocupadas por misses outstanding?",
  "prac.pref_degree": "O que o grau de prefetch controla, e o que dá errado se para alto demais?",
  "prac.row_hit_rate": "Por que alta taxa de hit no row-buffer DRAM melhora a bandwidth efetiva?",
  "prac.tRCD": "O que tRCD limita entre ACTIVATE e um comando de coluna seguinte?",
  "prac.refresh_fair": "Como o scheduling de refresh pode roubar bandwidth do tráfego de demanda?",
  "prac.ecc_sec_ded": "O que SECDED corrige e o que apenas detecta?",
  "prac.directory_ack":
    "Por que um protocolo directory pode coletar acks de invalidação antes de completar um write?",
  "prac.false_share2": "Como padding pode separar dois campos quentes em cache lines diferentes?",
  "hold.path.scancomp01":
    "HELD-OUT (scan compression): Decompressor/compactor on-chip corta custo de pinos/tempo de ATE. Cite uma necessidade de X-masking no compactor, e uma razão de o pattern count ainda crescer com o número de cores.",
  "hold.path.mbist02":
    "HELD-OUT (MBIST repair): Redundancy + BIRA podem remapear rows/cols falhos. Cite uma diferença soft versus hard repair, e uma razão de MBIST at-speed ainda precisar de timing closure no wrapper BIST.",
  "hold.path.pwrint01":
    "HELD-OUT (power intent UPF): Isolation, level shifters e retention são especificados separados do RTL. Cite um risco de corrupção se isolation faltar num boundary powered-down→on, e um check de consistência sim versus implementation.",
  "hold.path.isol02":
    "HELD-OUT (isolation cells): Clamp ou AND/OR isolam saídas de um domínio desligado. Cite uma escolha de clamp-value que evita acordar receivers, e um pitfall de polaridade do enable.",
  "hold.path.ret02":
    "HELD-OUT (retention flops): Save/restore de estado across power collapse. Cite um estilo balloon versus master-slave, e uma razão de clocks/resets precisarem estar estáveis na sequência de save.",
  "hold.path.crpr01":
    "HELD-OUT (CRPR): Common-path pessimism removal credita uncertainty compartilhada launch/capture. Cite um path onde CRPR se aplica, e uma razão de CRPR excessivo poder esconder hold risk real se mal modelado.",
  "hold.path.uvm02":
    "HELD-OUT (UVM agent): Trio sequencer-driver-monitor plus config. Cite um ganho de reuse de um agent padrão, e uma razão de o monitor ser passive/analysis-port based.",
  "hold.path.seqitem01":
    "HELD-OUT (UVM sequence item): Transaction object randomizado e depois driven. Cite um field that belongs no item versus na sequence, e uma razão de do_copy/do_compare para scoreboards.",
  "hold.path.factory01":
    "HELD-OUT (UVM factory): type_id::create e overrides trocam components without rewriting parents. Cite um uso de override no nível de test, e um pitfall de override after build_phase.",
  "hold.path.cfgdb01":
    "HELD-OUT (config_db): set/get hierárquico de virtual interfaces e knobs. Cite um risco de wildcard path, e uma razão de a ordem set-before-get importar across phases.",
  "prac.x_mask":
    "Por que valores unknown de scan precisam ser mascarados antes de um signature compactor?",
  "prac.mbist_repair": "O que a BIRA calcula quando o MBIST acha um mapa de falhas reparável?",
  "prac.upf_iso":
    "Que estratégia UPF impede um bloco desligado de injetar lixo num domínio ligado?",
  "prac.crpr": "Que pessimismo de caminho de clock compartilhado o CRPR remove no STA?",
  "prac.seq_item": "Que objeto UVM carrega campos de transaction randomizados até o driver?",
  "prac.uvm_factory": "Como a UVM factory deixa um test trocar um driver sem editar o agent?",
  "prac.config_db": "Que serviço UVM passa um handle de virtual interface pela hierarquia?",
  "prac.chi_flit": "Que unidade de packet em camadas o AMBA CHI usa em links de mesh coerente?",
  "prac.irq_nest":
    "Que estado de hardware deve ser salvo quando um IRQ de prioridade maior preempta um handler?",
  "prac.iommu_map": "Que translation um IOMMU aplica para um endereço DMA de device?",
  "prac.mmio_order":
    "Por que stores MMIO podem precisar de barriers antes de um doorbell ficar visível ao device?",
  "hold.path.rv32i01":
    "HELD-OUT (RV32I base): Encodings fixos de 32 bits, 32 GPRs (x0 hardwired 0). Cite um benefício de x0, e uma razão de load/store ser a única classe de acesso à memória na ISA base.",
  "hold.path.trap02":
    "HELD-OUT (RISC-V traps): Exceptions e interrupts vetoram via mtvec com mcause/mepc. Cite uma distinção synchronous versus asynchronous, e uma razão de mepc apontar ao faulting ou next PC dependendo do tipo.",
  "hold.path.lrsc01":
    "HELD-OUT (LR/SC): Load-reserved/store-conditional implementa updates lock-free. Cite uma causa de invalidate do reservation-set, e um risco de forward-progress sob contenção (livelock).",
  "hold.path.place01":
    "HELD-OUT (placement): Localizações de células trocam wirelength, congestion e timing. Cite uma razão de timing-driven place aproximar células críticas, e uma necessidade de legalization after global place.",
  "hold.path.cts02":
    "HELD-OUT (CTS balance): Clock tree synthesis mira skew/latency sob OCV. Cite um useful-skew intencional, e um custo de power de over-buffering da tree.",
  "hold.path.fill01":
    "HELD-OUT (density fill): Dummy metal/poly atende janelas de densidade CMP. Cite um side effect de timing/parasitic de fill perto de nets sensíveis, e uma razão de foundries mandarem min/max density.",
  "hold.path.ssn01":
    "HELD-OUT (SSN/ground bounce): Muitos IOs switching compartilham indutância de package. Cite um sintoma de simultaneous-switching noise num pino quiet, e um fix de decap/return-path.",
  "prac.rv32i_x0": "Por que o registrador x0 do RISC-V hardwired a zero é útil para codegen?",
  "prac.rvc_size": "Que benefício de code-size os encodings RVC de 16 bits dão em I-caches?",
  "prac.csr_side": "Por que uma instrução de read de CSR ainda pode ter write side effects?",
  "prac.mtvec": "Qual CSR guarda a base do trap vector para exceptions em machine-mode?",
  "prac.lr_sc": "O que um SC falho indica sobre o reservation set?",
  "prac.placement_wl": "Que trade wirelength versus timing o placement timing-driven otimiza?",
  "prac.em_width": "Como alargar um power strap ajuda o lifetime de electromigration?",
  "prac.density_fill": "Por que foundries exigem metal density fill em regiões vazias do layout?",
  "prac.ssn": "Que efeito de package causa ground bounce when many IOs switch together?",
  "prac.eye_isi": "Como inter-symbol interference fecha um eye serial de alta velocidade?",
  "prac.hold_fix":
    "Por que useful skew intencional pode corrigir hold without resizing data logic?",
  "prac.ocv_derate": "Contra o que fatores de derate OCV protegem across on-chip variation?",
  "prac.reconvergence":
    "Por que fanout reconvergente é lugar clássico para análise de glitch/hazard?",
  "prac.clock_gating_lat": "Por que uma integrated clock-gating cell deve dar latch no enable?",
  "hold.path.cover01":
    "HELD-OUT (two-level cover): Prime implicants formam um cover; covers mínimos trocam product count vs literals. Cite um caso de cyclic core que Petrick aborda, e uma heurística que Espresso usa instead of exact minimum.",
  "hold.path.noisem01":
    "HELD-OUT (noise margins): NML=VIL-VOL e NMH=VOH-VIH quantificam imunidade a ruído DC. Cite uma razão de NML/NMH desiguais ainda funcionarem, e um caso de ruído dinâmico que margens estáticas perdem.",
  "hold.path.disc01":
    "HELD-OUT (discrete abstraction): Bandas valid/invalid escondem detalhe analógico para Boolean reasoning. Cite um link invalid-band↔metastability, e uma razão de X não ser um third stable rail voltage.",
  "hold.path.safefsm01":
    "HELD-OUT (safe FSM): Códigos ilegais devem recuperar para um estado conhecido. Cite uma ajuda de encoding por Hamming-distance, e um padrão default/others em HDL that still needs timing-safe reset paths.",
  "hold.path.statemin01":
    "HELD-OUT (state minimization): Estados equivalentes merge se future outputs batem para all input sequences. Cite uma ideia de partition-refinement, e uma razão de don't-cares complicarem exact minimization.",
  "hold.path.xyroute01":
    "HELD-OUT (XY routing): Dimension-order routing é deadlock-free em meshes without turns that close cycles. Cite um custo de path-diversity versus adaptive routing, e uma ideia de turn-model that still avoids cycles.",
  "hold.path.graycdc01":
    "HELD-OUT (Gray CDC pointers): Ponteiros multi-bit de async FIFO cruzam domínios em Gray so only one bit changes. Cite uma razão de binary pointers serem unsafe raw, e uma sutileza full/empty compare after Gray sync.",
  "prac.bdd_order": "Por que o tamanho de um BDD pode explodir com uma má variable order?",
  "prac.prime_cover": "O que é um prime implicant num cover SOP de dois níveis?",
  "prac.nml_nmh": "Como NML e NMH são calculados a partir de VIL/VOL e VOH/VIH?",
  "prac.restorative":
    "Por que um estágio de lógica deve fornecer voltage gain em torno do threshold?",
  "prac.valid_band": "O que bandas de tensão valid high/low permitem na abstração digital?",
  "prac.safe_fsm": "O que uma safe FSM deve fazer ao observar um código de estado ilegal?",
  "prac.virtual_ch": "Como virtual channels reduzem head-of-line blocking num link?",
  "prac.xy_route": "Por que XY dimension-order routing puro é deadlock-free num mesh 2D?",
  "prac.demorgan2": "Como De Morgan reescreve um NAND de somas numa forma produto mais simples?",
  "hold.path.clb01":
    "HELD-OUT (FPGA CLB/slice): LUTs + carry + FFs formam um configurable logic block. Cite uma razão de carry chains vencerem soft adders no fabric, e uma constraint de packing when a design is FF-heavy versus LUT-heavy.",
  "hold.path.bram03":
    "HELD-OUT (block RAM modes): Simple dual-port versus true dual-port trocam concurrent access. Cite um comportamento collision/read-during-write a especificar, e uma razão de memórias shallow wide queimarem more BRAMs than deep narrow ones.",
  "hold.path.bitstream01":
    "HELD-OUT (FPGA bitstream): Configuration memory programa LUTs, routes e BRAMs no boot. Cite uma necessidade de power-up em FPGA SRAM volátil, e um risco de segurança de um bitstream unencrypted at rest.",
  "hold.path.slack01":
    "HELD-OUT (timing slack): Slack = required − arrival (setup) ou arrival − required (hold), dependente do signo da tool. Cite um significado de positive-slack, e uma razão de fixar o worst negative slack path poder expor o next critical path.",
  "hold.path.setup02":
    "HELD-OUT (setup closure knobs): Logic rewrite, upsizing, useful skew e multicycle podem fechar setup. Cite um risco de blind cell upsizing (hold/power), e uma razão de um multicycle exception precisar de matching functional guarantee.",
  "hold.path.hold02":
    "HELD-OUT (hold closure): Delay buffers, downsizing launch data, ou intentional capture skew corrigem hold. Cite uma razão de hold ser checked often at best-case/min delay, e um risco de overfix that breaks setup on the same path.",
  "hold.path.xdc01":
    "HELD-OUT (XDC/SDC constraints): create_clock, set_input_delay e exceptions guiam o STA. Cite um perigo de set_false_path over-broad, e uma razão de generated clocks precisarem follow PLL/MMCM topology.",
  "hold.path.dsp02":
    "HELD-OUT (DSP48-style slices): Hard multiply-add blocks vencem LUT multipliers na largura. Cite uma pipeline latency que você must budget, e uma razão de inferred DSP mapping falhar se resets/ce are styled poorly.",
  "hold.path.ila01":
    "HELD-OUT (on-chip logic analyzer): ILA/VIO capturam nets internas post-place. Cite um tradeoff BRAM/sample-depth, e uma razão de trigger design importar more than dumping every net.",
  "hold.path.timingw01":
    "HELD-OUT (timing windows): Anotações early/late sob OCV montam janelas setup/hold. Cite um link de clock reconvergence pessimism ao CRPR, e uma razão de IO delays precisarem de board flight-time numbers.",
  "hold.path.fpgaio01":
    "HELD-OUT (FPGA IO standards): LVCMOS/SSTL/LVDS escolhem voltage, termination e uso diferencial. Cite uma constraint de bank voltage, e uma razão de unterminated high-speed single-ended IO rings.",
  "prac.clb_carry": "Por que carry chains de FPGA superam soft LUT adders na largura?",
  "prac.bram_rdw":
    "Que comportamentos read-during-write você deve especificar para true dual-port BRAM?",
  "prac.bitstream_vol": "Por que uma FPGA SRAM deve recarregar o bitstream após perda de energia?",
  "prac.slack_def": "Como setup slack é definido a partir de required time e arrival time?",
  "prac.setup_knob":
    "Cite um risco de hold/power de upsizar cegamente cada célula num path de setup.",
  "prac.hold_min": "Por que checks de hold costumam rodar em corners best-case/min-delay?",
  "prac.dsp_pipe": "Por que o RTL deve orçar pipeline latency ao inferir DSP multiply-add?",
  "prac.ila_trigger": "Por que um bom trigger de ILA importa mais do que probear every net?",
  "prac.xdc_clock": "Que comando SDC/XDC declara um primary clock para STA?",
  "prac.fpga_bank": "Por que IO standards num bank de FPGA devem compartilhar um VCCO compatível?",
  "prac.period_constraint":
    "Como uma constraint de clock period define o setup required time entre flops?",
  "prac.data_check": "Quando você usaria set_data_check em vez de um setup flop-to-flop normal?",
  "prac.remove_from":
    "O que set_max_delay -datapath_only ignora comparado com um full setup check?",
  "hold.path.legeff01":
    "HELD-OUT (logical effort): Stage effort G·H·B e path effort F guiam sizing de gates. Cite um effort unitless de um inverter, e uma razão de branching effort B importar num path com fork.",
  "hold.path.domino02":
    "HELD-OUT (domino logic): Evaluate dinâmico + estágio estático inversor. Cite uma razão de só lógica non-inverting entrar na árvore dinâmica, e um papel do keeper contra charge sharing/leakage.",
  "hold.path.npdom01":
    "HELD-OUT (np-domino / zipper): Estágios dinâmicos N e P alternados evitam inverters extras. Cite um tradeoff footed versus footless evaluate, e uma sensitividade a ruído versus static CMOS.",
  "hold.path.elmore02":
    "HELD-OUT (Elmore delay): Soma Ri·Cdownstream estima delay de árvore RC. Cite uma razão de ser upper bound de first-moment para step response, e um fix de buffering when intermediate capacitance dominates.",
  "hold.path.lsq02":
    "HELD-OUT (load/store queue): Rastreia program order, ages e dependências de memória para OOO memory. Cite uma violation that forces a load squash/replay, e uma razão de stores usually commit in order de the queue.",
  "hold.path.hazard02":
    "HELD-OUT (static-1 hazard): Glitch momentâneo em 0 when one product turns off before another turns on covering the same onset. Cite um fix de consensus-term cover, e uma razão de hazards matter para unclocked SR inputs.",
  "hold.path.vmrest01":
    "HELD-OUT (unity-gain points): VIL/VIH often taken where dVout/dVin = −1 on the VTC. Cite um link desses pontos às noise margins, e uma razão de shallow VTC slope destruir restorative behavior.",
  "hold.path.asyncrace01":
    "HELD-OUT (async FSM races): Dois state bits mudando juntos can take a wrong intermediate code. Cite uma distinção critical-race versus noncritical-race, e uma mitigação de encoding single-bit-change.",
  "prac.domino_keeper": "Que failure modes um weak keeper combate num nó dinâmico domino?",
  "prac.np_domino": "Por que alternar estágios N-dynamic e P-dynamic em np-domino/zipper?",
  "prac.elmore_sum": "Que termos de produto o Elmore delay soma ao longo de um path de árvore RC?",
  "prac.lsq_squash": "Quando um load OOO deve squash e replay a partir do LSQ?",
  "prac.static1_haz": "Que glitch momentâneo define um static-1 hazard num SOP de dois níveis?",
  "prac.kmap_dc": "Como don't-care cells podem ser usadas ao circular grupos no K-map?",
  "prac.unity_gain": "Onde na VTC VIL/VIH costumam ser definidos usando unity voltage gain?",
  "prac.fanout_buf": "Por que inserir uma buffer chain when one gate drives a huge fanout?",
  "prac.async_race": "O que é uma critical race numa state assignment assíncrona?",
  "prac.pos_unate": "Se subir x never decreases f, que unateness f tem em x?",
  "prac.dual_fn": "Como se obtém o dual de uma expressão Booleana a partir de +/* e constants?",
  "prac.transfer_char": "Que plot relaciona Vin a Vout no comportamento DC de um único gate?",
  "prac.invalid_region":
    "Por que saídas lógicas válidas devem evitar a intermediate invalid voltage band?",
  "hold.path.rename02":
    "HELD-OUT (register rename): Mapeia regs arquiteturais para físicos to break WAR/WAW. Cite um papel de RAT/free-list, e uma razão de um branch mispredict must restore the rename map.",
  "hold.path.rob02":
    "HELD-OUT (reorder buffer commit): Bufferiza resultados until oldest-ready para in-order architected state. Cite um ganho exception/precise-state, e um stall when the head is not yet complete.",
  "hold.path.issuew01":
    "HELD-OUT (issue width): N-way issue needs N ready ops and N FU ports. Cite um custo de complexidade de select-logic, e uma razão de front-end fetch/decode must match backend issue width.",
  "hold.path.sscalar02":
    "HELD-OUT (superscalar limits): ILP walls de true deps, branches, and memory. Cite uma dependency that rename cannot remove, e uma razão de wider issue shows diminishing returns without better prediction.",
  "hold.path.vliw02":
    "HELD-OUT (VLIW): Compiler packs independent ops into a long instruction word. Cite uma simplificação de hardware versus dynamic OOO, e um custo binary-compatibility / stall-NOP on cache misses.",
  "hold.path.simd02":
    "HELD-OUT (SIMD/vector): One instruction drives many parallel lanes on packed data. Cite uma distinção DLP versus ILP, e uma razão de gather/scatter or predication appears in real ISAs.",
  "hold.path.nbassign01":
    "HELD-OUT (nonblocking <=): NBA updates schedule after the active region—right para sequential flop coding. Cite um race if blocking = is used para flop-to-flop, e uma razão de combo logic often uses blocking in always_comb.",
  "hold.path.genblk01":
    "HELD-OUT (generate/parameters): Elaboration-time replication and sizing of hardware. Cite uma diferença de runtime loops in simulation testbenches, e uma razão de generate if must be constant-elaborated.",
  "hold.path.asmchart01":
    "HELD-OUT (ASM charts): State boxes, decision diamonds, and conditional outputs link control to datapath. Cite uma colocação Moore-in-state versus Mealy-on-arc, e uma razão de ASM beats a bare state bubble para RTL handoff.",
  "hold.path.dpathctrl01":
    "HELD-OUT (datapath+controller split): Controller emits enables/mux selects; datapath holds regs/ALUs. Cite um ganho de testability do split, e um interface contract you must freeze early (ready/valid or start/done).",
  "hold.path.soppos01":
    "HELD-OUT (SOP vs POS duality): Minterm SOPs and maxterm POSs implement the same f com dual networks. Cite uma ponte De Morgan between them, e uma razão de technology AOI/OAI gates match factored forms.",
  "prac.rs_wakeup": "Como uma reservation station sabe que um operando chegou pelo CDB?",
  "prac.rob_commit": "Por que o ROB costuma fazer commit só a partir da entrada head?",
  "prac.issue_width": "Que dois recursos precisam estar livres para issue N-way num ciclo?",
  "prac.ilp_wall":
    "Cite uma dependência verdadeira que limita ILP mesmo com rename/issue infinitos.",
  "prac.vliw_pack":
    "Quem decide quais ops compartilham um bundle VLIW — OOO em hardware ou o compiler?",
  "prac.simd_lane": "Que tipo de paralelismo as lanes SIMD exploram em dados packed?",
  "prac.nba_flop": "Por que codificar flops edge-triggered com nonblocking assignments em Verilog?",
  "prac.generate_for":
    "Quando um generate for-loop é avaliado — elaboration ou todo timestep de sim?",
  "prac.asm_box": "Que três elementos de ASM chart descrevem estado, branch e saída condicional?",
  "prac.dpath_ctrl": "O que o controller tipicamente dirige para o datapath a cada ciclo?",
  "prac.cdb_broadcast":
    "Que bus faz broadcast de results e tags para reservation stations à espera?",
  "prac.front_end_width":
    "Por que a largura de fetch/decode precisa acompanhar a issue width do backend?",
  "prac.predication": "Como predication pode reduzir branches em regiões curtas if-converted?",
  "hold.path.mesi02":
    "HELD-OUT (MESI transitions): Modified/Exclusive/Shared/Invalid track write permission and cleanliness. Cite um path BusRdX/upgrade into M, e uma razão de Silent E→M be allowed without a bus data transfer.",
  "hold.path.moesi02":
    "HELD-OUT (MOESI Owned): Owned lets a dirty sharer supply data without writing back first. Cite um ganho de bandwidth versus forcing writeback-to-Shared, e um custo de complexidade no probe response path.",
  "hold.path.winv01":
    "HELD-OUT (write-invalidate vs update): Invalidate sharers on write versus push updates. Cite um ganho de traffic de invalidate para migratory writes, e um caso where update protocols waste less bandwidth.",
  "hold.path.dir02":
    "HELD-OUT (directory vs snoopy): Directories scale sharer tracking beyond broadcast buses. Cite um overhead de memória de full bitvectors, e um tradeoff sparse/coarse directory approximation.",
  "hold.path.pagewalk02":
    "HELD-OUT (page-table walk): Multi-level walks turn a VA into a PA on TLB miss. Cite uma razão de radix trees beat a single flat table in memory size, e um benefício de cacheability of storing PTEs in normal memory.",
  "hold.path.wbwt01":
    "HELD-OUT (write-back vs through): WB dirty lines defer memory writes; WT updates memory each store. Cite um ganho de bandwidth de WB, e um ganho de simplicity/coherence sometimes claimed para WT.",
  "hold.path.twos02":
    "HELD-OUT (two's complement): Negation is bitwise not plus one; MSB has negative weight. Cite uma razão de adders need no separate subtract unit, e uma overflow rule when adding two same-sign values.",
  "hold.path.signmag01":
    "HELD-OUT (sign-magnitude vs two's): Sign bit plus magnitude is human-friendly but hurts arithmetic. Cite um double-zero annoyance, e uma razão de two's dominates ALU hardware.",
  "hold.path.bias01":
    "HELD-OUT (biased exponents): IEEE exponents store E+bias so magnitude compares work as unsigned. Cite um par all-0/all-1 reserved meaning, e uma razão de bias simplifies float sort hardware.",
  "hold.path.secded02":
    "HELD-OUT (SECDED codes): Extra parity over Hamming distance-3 yields distance-4. Cite um split single-error correct / double-error detect, e uma razão de silent double corruption is worse than a detected scrub.",
  "hold.path.crc02":
    "HELD-OUT (CRC strength): Polynomial division residual catches burst errors on links. Cite uma razão de CRC is weaker than ECC para random bit flips in DRAM, e uma ideia de implementação hardware LFSR.",
  "prac.moesi_o": "O que o estado Owned permite a um dirty sharer fazer num snoop read?",
  "prac.write_inv":
    "O que um protocolo write-invalidate faz às cópias dos outros caches num store?",
  "prac.dir_scale": "Por que multicores grandes preferem directories a snooping broadcast puro?",
  "prac.cow_fork": "Como copy-on-write adia a duplicação de page física depois do fork?",
  "prac.twos_neg": "Como negar um número two's-complement com not e add?",
  "prac.sign_mag": "Que representação duplicada chata sign-magnitude pode ter para zero?",
  "prac.exp_bias": "Por que armazenar expoentes IEEE em forma biased para compares de magnitude?",
  "prac.crc_burst": "Que classe de erros de link os CRCs são especialmente bons em detectar?",
  "prac.exclusive_l2": "O que um L2 exclusive evita armazenar que um L2 inclusive mantém?",
  "prac.tlb_asid": "Como uma tag ASID reduz flushes de TLB across process switches?",
  "prac.dirty_bit": "Que bit da page-table registra that a mapped page was written?",
  "hold.path.dhaz01":
    "HELD-OUT (data hazard): RAW true dependence can stall or forward in a pipeline. Cite um caso EX/MEM→EX forward, e um load-use hazard that still needs a bubble.",
  "hold.path.chaz01":
    "HELD-OUT (control hazard): Branches change the PC after younger fetches. Cite uma política simples predict-not-taken, e um custo de pipeline flush on mispredict.",
  "hold.path.shaz01":
    "HELD-OUT (structural hazard): Two stages want one memory or FU port. Cite uma mitigação Harvard I/D split, e um stall when a single-port DMEM is used para IF and MEM.",
  "hold.path.credit02":
    "HELD-OUT (credit-based flow control): Sender tracks free receiver buffers via credits. Cite um efeito de round-trip credit delay on throughput, e uma razão de credits beat pure ready stall across long links.",
  "hold.path.syncrel01":
    "HELD-OUT (sync release / async set): Prefer async preset only at POR then sync operation. Cite um timing arc that async resets add to STA, e uma razão de software soft-reset often uses sync clear.",
  "hold.path.essential01":
    "HELD-OUT (essential prime implicant): A prime that uniquely covers some minterm must appear in every minimal cover. Cite um chart mark that reveals essentials, e um cyclic core case com no essential left.",
  "hold.path.demux01":
    "HELD-OUT (demux vs decoder): Demux steers one data input to 2^n outputs; decoder activates one-hot de a select. Cite um wiring win of demux para bus fanout, e uma razão de decoder outputs are not data-bearing.",
  "prac.data_haz": "Que problema de pipeline uma dependência RAW entre instruções próximas cria?",
  "prac.ctrl_haz":
    "Que hazard branches não resolvidos criam para o fetch de instruções mais jovens?",
  "prac.struct_haz": "Que hazard aparece quando IF e MEM precisam do mesmo memory port?",
  "prac.credit_fc": "O que o sender decrementa ao lançar um flit sob credit flow control?",
  "prac.essential_pi": "O que torna um prime implicant essential num cover chart?",
  "prac.onehot_ff": "Quantos flip-flops de estado um encoding one-hot puro usa para N estados?",
  "prac.demux":
    "O que um demultiplexer desvia a partir de uma entrada com base nos bits de select?",
  "prac.reset_fanout":
    "Por que liberar uma árvore larga de async reset num ciclo ainda pode criar races?",
  "hold.path.cla02":
    "HELD-OUT (CLA generate/propagate): G=ab, P=a⊕b (or a+b) build carry look-ahead. Cite um ganho log-depth versus ripple, e um custo de area/wire de wide CLA trees.",
  "hold.path.lzc01":
    "HELD-OUT (leading-zero count): Priority encode the top 1 para normalize/shift. Cite um uso FP normalize, e uma ideia tree-reduction versus linear scan.",
  "hold.path.sra01":
    "HELD-OUT (SRA vs SRL): Arithmetic right shift copies the sign; logical fills zeros. Cite um uso two's-division-by-two de SRA, e um bug if SRL is used on signed values.",
  "hold.path.endian01":
    "HELD-OUT (endianness): Byte order in a word—LE stores LSB at low address. Cite uma razão de convenção network big-endian, e um bug when casting int* across mixed-endian devices.",
  "hold.path.ben01":
    "HELD-OUT (byte enables): Sub-word stores mark which bytes are written. Cite um issue de unaligned store split, e uma razão de peripherals decode BE alongside address.",
  "hold.path.dma02":
    "HELD-OUT (DMA descriptors): Engine walks memory-resident descriptor rings. Cite uma necessidade cache-coherence/ownership handoff, e uma razão de IOMMU maps matter para device addresses.",
  "hold.path.uart02":
    "HELD-OUT (UART framing): Start/data/parity/stop bits plus baud sampling. Cite uma ideia 16× oversample center-sample, e uma causa de framing-error de baud mismatch.",
  "hold.path.invol01":
    "HELD-OUT (involution/De Morgan): ¬¬x=x and dualizes AND/OR com complement. Cite um uso bubble-pushing on gate networks, e uma razão de dual forms preserve evaluation.",
  "hold.path.vtc02":
    "HELD-OUT (VTC regions): Low/transition/high map to valid 0, invalid, valid 1. Cite uma definição switching-threshold near mid-rail, e uma razão de cascaded stages sharpen the effective transfer.",
  "prac.cla_gp": "O que generate e propagate significam num bit de carry-lookahead adder?",
  "prac.saturate": "O que saturating add faz em vez de wrapping on overflow?",
  "prac.lzc": "O que um leading-zero counter reporta sobre uma word binária?",
  "prac.sra_srl": "Como arithmetic right shift difere de logical right shift em dados signed?",
  "prac.byte_en": "O que byte-enable strobes indicam num ciclo de sub-word store?",
  "prac.dma_desc": "Onde um DMA engine tipicamente acha o próximo transfer descriptor?",
  "prac.plic_claim": "Por que um controller estilo PLIC usa registradores claim e complete?",
  "prac.uart_frame": "Que bits emolduram um caractere UART clássico além do data payload?",
  "prac.absorb": "O que a absorption law diz sobre x OR (x AND y)?",
  "prac.involute": "Qual é a involution law para o complemento Booleano?",
  "prac.vtc_region": "Que três regiões de Vin aparecem numa VTC típica de inverter?",
  "prac.mid_threshold":
    "Aproximadamente onde fica o switching threshold numa VTC de inverter CMOS simétrico?",
  "prac.ripple_vs_cla":
    "Por que o delay de CLA é less sensitive to bit-width than pure ripple carry?",
  "hold.path.jk02":
    "HELD-OUT (JK toggle): J=K=1 toggles; otherwise set/reset/hold. Cite um uso toggle-counter, e uma razão de edge-triggering avoids the level JK race of the classic latch.",
  "hold.path.lfsr02":
    "HELD-OUT (LFSR maximal): A primitive polynomial yields period 2^n−1 excluding all-zero. Cite um estilo Fibonacci versus Galois tap, e um lockup risk if the all-zero state is reachable.",
  "hold.path.johnson01":
    "HELD-OUT (Johnson counter): Inverted serial feedback on a shift register. Cite 2n distinct states de n flops, e uma simplicidade de decoding versus a binary counter.",
  "hold.path.enflop01":
    "HELD-OUT (enabled flop): Sync enable recirculates or uses ICG rather than gating the clock naively. Cite um risco glitchy-clock de AND-gating clk com en, e um benefício hold/shift de a clock-enable pin.",
  "hold.path.vsat01":
    "HELD-OUT (velocity saturation): Carriers stop speeding linearly com E at high fields. Cite uma dependência Idsat weaker than long-channel L, e uma razão de thin-oxide short devices still need reliable models beyond Shockley.",
  "hold.path.gidl01":
    "HELD-OUT (GIDL): Gate-induced drain leakage rises com high Vdg in off devices. Cite uma preocupação low-power memory, e um knob voltage/oxide that worsens GIDL.",
  "hold.path.hci01":
    "HELD-OUT (hot-carrier injection): Energetic carriers damage oxide near the drain over life. Cite uma preocupação AC stress versus DC, e uma mitigação length/voltage derating.",
  "hold.path.overlap01":
    "HELD-OUT (overlapping covers): Shared onset between products can hide static hazards. Cite um intentional overlap that removes a static-1 glitch, e um area cost of adding the consensus term.",
  "prac.master_slave": "Como duas latches em série criam um flip-flop edge-triggered?",
  "prac.jk_toggle": "O que um JK flip-flop faz quando J=K=1 na borda ativa?",
  "prac.lfsr_max": "Que período um LFSR maximal-length de n bits pode atingir excluindo all-zero?",
  "prac.johnson": "Quantos estados um Johnson counter de n bits percorre?",
  "prac.seq_overlap":
    "Por que sequence detectors overlapping precisam reutilizar um prefix state correto?",
  "prac.en_flop": "Por que gatear o clock com AND cru do enable é arriscado versus um sync enable?",
  "prac.stick_diag": "O que stick diagrams abstraem before detailed geometry is drawn?",
  "prac.latchup": "Que estrutura parasitária pode dar latch up e crowbar as supplies em CMOS?",
  "prac.vsat": "O que acontece com a velocity dos carriers em high lateral electric fields?",
  "prac.gidl": "Que leakage off-state sobe com large drain-to-gate voltage?",
  "prac.hci": "Que mecanismo de reliability injeta hot carriers no gate oxide perto do drain?",
  "prac.cover_overlap": "Como product terms overlapping podem eliminar um static-1 hazard?",
  "prac.galois_lfsr": "Onde ficam os XOR taps num Galois LFSR versus um Fibonacci LFSR?",
  "prac.well_tap": "Por que colocar well/substrate taps frequentes num layout CMOS?",
  "prac.t_ff": "Que único input faz um T flip-flop toggle when asserted?",
  "prac.mealy_overlap":
    "Por que um sequence detector Mealy pode assertar earlier than a Moore version?",
  "hold.path.assoc02":
    "HELD-OUT (associativity): Direct-mapped vs set-associative vs fully-associative trade conflict misses vs compare cost. Cite um ganho conflict-miss de higher associativity, e um custo tag/comparator area.",
  "hold.path.mshr02":
    "HELD-OUT (MSHR/nonblocking): Miss status holding registers track outstanding misses so the cache stays lockup-free. Cite um ganho secondary-miss merge, e um structural stall when MSHRs are exhausted.",
  "hold.path.vipt01":
    "HELD-OUT (VIPT): Virtually indexed, physically tagged L1 overlaps TLB com set index. Cite um risco synonym/alias if index bits leave the page offset, e uma restrição page-coloring or anti-alias.",
  "hold.path.pref02":
    "HELD-OUT (stride prefetch): Hardware learns constant strides and issues ahead. Cite um uso stream-buffer para sequential scans, e um risco pollution when strides are mispredicted.",
  "hold.path.walloc02":
    "HELD-OUT (write-allocate vs no-write-allocate): On write miss, fetch line first or write around. Cite uma interação RFO/coherence com allocate, e um caso streaming-store para no-allocate.",
  "hold.path.jtag02":
    "HELD-OUT (JTAG/1149.1): TAP FSM plus IR/DR shift paths para boundary scan and debug. Cite um conjunto TCK/TMS/TDI/TDO, e uma razão de boundary-scan cells sit between pin and core logic.",
  "hold.path.spi02":
    "HELD-OUT (SPI modes): CPOL/CPHA define idle clock level and sample edge. Cite um ganho full-duplex MOSI/MISO versus I2C, e uma necessidade chip-select fanout para multi-drop devices.",
  "hold.path.i2c02":
    "HELD-OUT (I2C open-drain): Wired-AND SDA/SCL com pull-ups enable multi-master. Cite um comportamento clock-stretching slave, e uma definição start/stop on SDA while SCL is high.",
  "hold.path.shannon02":
    "HELD-OUT (Shannon expansion): f = x·f_x + x'·f_x'. Cite uma interpretação BDD node, e uma visão mux-based decomposition hardware.",
  "hold.path.ashen01":
    "HELD-OUT (functional decomposition): Ashenhurst–Curtis style splits f(X,Y)=g(h(X),Y) when the decomposition chart allows. Cite um ganho simple disjoint decomposition para multilevel logic, e uma ideia chart column-compatibility.",
  "hold.path.imptbl01":
    "HELD-OUT (implication table): Pairwise state compatibility para incomplete machines. Cite uma implied-pair chain that forces incompatibility, e um uso merger-class after the table closes.",
  "hold.path.statdisc01":
    "HELD-OUT (static discipline): Valid output levels must sit inside receiver valid input levels com margin. Cite um mapping forbidden-zone to the VTC transition region, e uma razão de cascaded gates can still fail under noise without meeting the discipline.",
  "prac.assoc": "Como aumentar a associatividade do cache reduz conflict misses?",
  "prac.vipt": "O que significa VIPT no design de cache L1?",
  "prac.write_alloc": "O que write-allocate faz num write miss antes de mesclar os dados do store?",
  "prac.jtag_pins": "Nomeie os quatro pinos JTAG clássicos usados em boundary scan.",
  "prac.spi_mode": "O que CPOL e CPHA controlam num barramento SPI?",
  "prac.i2c_od": "Por que SDA e SCL do I2C são open-drain com pull-ups?",
  "prac.shannon_exp": "Escreva a expansão de Shannon de f em torno da variável x.",
  "prac.decomp": "O que é uma decomposição funcional disjunta simples de f(X,Y)?",
  "prac.impl_table": "O que uma implication table verifica entre pares de estados de FSM?",
  "prac.static_disc":
    "O que saídas válidas do transmitter devem satisfazer em relação aos níveis de input do receiver?",
  "prac.synonym":
    "Que problema de synonym de cache pode aparecer com indexação virtual across page mappings?",
  "prac.boundary_cell": "Onde ficam as células JTAG de boundary-scan em relação ao pino e ao core?",
  "prac.mux_shannon": "Como um mux 2:1 pode implementar a expansão de Shannon em torno de x?",
  "hold.path.synccnt01":
    "HELD-OUT (sync vs ripple counters): All flops share one clock in synchronous designs. Cite um risco decode-glitch de ripple, e um custo enable-chain on a wide sync binary counter.",
  "hold.path.updown01":
    "HELD-OUT (up/down counter): Direction input selects increment vs decrement next-state. Cite um uso terminal-count, e uma razão de load/preset pins matter para arbitrary modulo.",
  "hold.path.prescale01":
    "HELD-OUT (prescaler/baud gen): Divide a fast clock to tick timers or UART baud. Cite um ganho de power de ticking peripherals slower, e uma preocupação jitter/edge when resyncing to the fast domain.",
  "hold.path.debounce01":
    "HELD-OUT (switch debounce): Mechanical bounce makes multiple edges. Cite um fix digital counter/shift stable-sample, e uma razão de raw async pin into multi-bit FSM state is unsafe.",
  "hold.path.oneshot01":
    "HELD-OUT (one-shot/edge pulse): Stretch or pulse a single-cycle request across domains. Cite uma ideia rising-edge detector FF pair, e um risco missing-ack if the receiver is busy.",
  "hold.path.wdt01":
    "HELD-OUT (watchdog timer): Must be kicked before timeout or it resets the system. Cite um ganho stuck-software recovery, e uma razão de separate clock domain improves dependability.",
  "hold.path.pmp02":
    "HELD-OUT (PMP regions): Physical memory protection matches address ranges com R/W/X and locking. Cite um uso M-mode lockdown, e uma ideia TOR/NAPOT encoding para region bounds.",
  "hold.path.fence02":
    "HELD-OUT (FENCE/barrier): Orders prior memory ops before later ones in weak models. Cite uma sequência I/O device programming that needs a fence before a status poll, e um custo of over-fencing on ILP.",
  "hold.path.aoi01":
    "HELD-OUT (AOI/OAI complex gates): Series/parallel networks realize AND-OR-INVERT in one stage. Cite um ganho literal/stage-count versus discrete NANDs, e um custo stack-height delay/body-effect.",
  "hold.path.odrain01":
    "HELD-OUT (open-drain/wired logic): Pull-down only plus external pull-up enables wire-OR/AND buses. Cite um ganho I2C-style multi-driver, e um custo rise-time/RC versus push-pull CMOS.",
  "hold.path.schmitt01":
    "HELD-OUT (Schmitt trigger): Hysteresis separates rising/falling thresholds. Cite um ganho slow/noisy input cleanup, e uma razão de hysteresis width trades noise immunity versus delay.",
  "hold.path.xnor01":
    "HELD-OUT (XOR/XNOR algebra): Parity and equality tests use ⊕ / ⊙. Cite uma expansão a⊕b = a'b + ab', e uma razão de XOR is not associative com AND the same way AND/OR distribute.",
  "prac.sync_counter": "Por que contadores síncronos clockam todos os flops na mesma borda?",
  "prac.up_down": "Que controle extra transforma um contador binário em up/down?",
  "prac.prescaler": "O que um prescaler de clock produz para timers e geradores de baud?",
  "prac.debounce":
    "Por que uma entrada de switch mecânico precisa de debounce antes de um edge counter?",
  "prac.one_shot": "Que circuito emite um único pulso em cada rising input edge?",
  "prac.fence": "O que uma memory fence força entre ops de memória earlier e later?",
  "prac.aoi": "Que forma Booleana um complex gate AOI implementa num único estágio?",
  "prac.open_drain": "Como uma saída open-drain depende de um pull-up externo?",
  "prac.schmitt": "Como a histerese de um Schmitt trigger limpa inputs lentos e ruidosos?",
  "prac.xnor": "O que o XNOR gera quando ambas as entradas são iguais?",
  "prac.ripple_glitch":
    "Por que estados intermediários de um ripple counter podem glitchar um decode?",
  "prac.tor_pmp": "O que uma entrada PMP TOR usa como limite da região?",
  "prac.oai": "Como OAI difere de AOI na ordem das redes series/parallel?",
  "prac.hysteresis":
    "Como se chama a diferença de tensão entre thresholds rising e falling do Schmitt?",
  "hold.path.round02":
    "HELD-OUT (IEEE rounding): RNE ties-to-even; other modes include toward zero/±∞. Cite um ganho statistical bias de ties-to-even, e um uso directed-rounding in interval arithmetic.",
  "hold.path.qnan01":
    "HELD-OUT (qNaN vs sNaN): Quiet NaNs propagate; signaling NaNs raise invalid. Cite uma ideia default-result payload propagation, e uma razão de libraries prefer qNaN para missing data.",
  "hold.path.flit02":
    "HELD-OUT (head/body/tail flits): Packets split into flow-control digits. Cite um papel head-flit route allocation, e uma responsabilidade tail-flit resource free.",
  "hold.path.sidech01":
    "HELD-OUT (side channels): Timing/power/EM leak secrets without breaking crypto math. Cite uma mitigação constant-time coding, e uma razão de shared caches enable cross-tenant attacks.",
  "hold.path.dualrail01":
    "HELD-OUT (dual-rail async): 01/10 encode 0/1 com spacer nulls para delay-insensitive handshakes. Cite um ganho completion-detection, e um tradeoff wire-cost vs single-rail bundled-data.",
  "hold.path.esop01":
    "HELD-OUT (ESOP): Exclusive-sum-of-products uses XOR of products. Cite um fit parity/arith circuit, e uma razão de ESOP minimization differs de ordinary SOP covers.",
  "prac.rne": "O que o IEEE default round-ties-to-even faz num caso halfway exato?",
  "prac.qnan": "Como um quiet NaN costuma diferir de um signaling NaN na operação?",
  "prac.dual_rail": "Como o encoding dual-rail async representa lógica 0 e 1 mais um spacer?",
  "prac.esop": "Que operador combina product terms numa expressão ESOP?",
  "prac.robdd":
    "Por que ROBDDs são úteis para checagem de equivalência sob ordem fixa de variáveis?",
  "prac.store_forward": "O que store-and-forward espera antes de enviar um packet adiante?",
  "prac.rollback": "Por que cadeias de secure boot rastreiam versões monotônicas de firmware?",
  "prac.constant_time":
    "Que disciplina de coding evita branches e indexes de memória dependentes de segredo?",
  "prac.gradual_uf": "Que benefício subnormals dão perto de zero versus flush-to-zero?",
  "hold.path.syncch01":
    "HELD-OUT (sync chain depth): Extra flops buy MTBF but add latency. Cite uma alternativa multi-bit gray/handshake to syncing a whole bus bit-wise, e uma razão de control pulses need pulse synchronizers not bare multi-FF.",
  "hold.path.fifo03":
    "HELD-OUT (async FIFO full/empty): Pointer compare after Gray sync sets flags. Cite um style where full uses one-slot waste, e uma diferença FWFT versus standard latency.",
  "hold.path.bingray01":
    "HELD-OUT (binary↔Gray): g = b ⊕ (b>>1); recover com prefix XORs. Cite um ganho async interface de single-bit change, e uma razão de adjacent Gray codes differ by one bit.",
  "hold.path.truthtbl01":
    "HELD-OUT (canonical forms): Minterm SOP lists onset rows; maxterm POS lists offset. Cite uma liberdade don't-care in covers, e uma razão size explosion truth tables fail para wide n.",
  "hold.path.alwaysff01":
    "HELD-OUT (always_ff/always_comb): SystemVerilog intent procs catch mistaken clocks/latches. Cite um uso NBA inside always_ff, e uma razão de blocking is preferred para combo in always_comb.",
  "hold.path.uniqcase01":
    "HELD-OUT (unique/priority case): SV unique checks overlap; priority encodes first-match. Cite um risco full_case in old Verilog synthesizers, e uma causa latched-output de incomplete case without default.",
  "hold.path.carry02":
    "HELD-OUT (FPGA carry chain): Hard carry muxes accelerate adders/counters in fabric. Cite uma necessidade inferability in HDL, e uma razão de soft LUT-only adders lose at width.",
  "hold.path.muxtree01":
    "HELD-OUT (mux tree encode): Binary select trees implement wide mux/priority. Cite um tradeoff one-hot mux area/timing, e um bubble-pushing De Morgan rewrite on inverted selects.",
  "prac.sync_chain": "Por que bit-blasting de um bus multi-bit por 2FF por bit é inseguro?",
  "prac.fifo_flags": "Como flags full/empty de async FIFO são derivadas de ponteiros Gray?",
  "prac.bin_gray": "Como converter binary para Gray com shift e XOR?",
  "prac.canonical": "O que uma SOP canônica de minterms lista a partir da truth table?",
  "prac.always_ff": "Qual proc always do SystemVerilog é destinado a flops clockados?",
  "prac.unique_case": "O que unique case verifica que o case simples não verifica?",
  "prac.pla": "Que dois planos programáveis formam uma PLA clássica?",
  "prac.carry_chain": "Por que carry chains hard de FPGA vencem adders soft de LUT na largura?",
  "prac.pri_enc": "O que um priority encoder gera além do índice vencedor?",
  "prac.fwft": "Como a latency de FIFO first-word fall-through difere do modo standard?",
  "prac.incomplete_case":
    "Que storage indesejado um case combo incompleto without default pode inferir?",
  "prac.gray_adj": "Quantos bits mudam between two adjacent Gray codes?",
  "prac.dont_care_tt": "Como rows X numa truth table ajudam a minimização de dois níveis?",
  "hold.path.ctxsw01":
    "HELD-OUT (context switch): Save/restore GPRs, PC, and status across threads. Cite um privilege drop on return-to-user, e uma razão TLB/ASID de switches can be expensive.",
  "hold.path.pgfault01":
    "HELD-OUT (page fault): MMU traps on missing/forbidden PTE; OS may allocate, COW-copy, or signal. Cite uma distinção major vs minor fault, e uma necessidade restartable-instruction after the handler.",
  "hold.path.ipi01":
    "HELD-OUT (IPI): Inter-processor interrupts poke remote harts para TLB shootdown or reschedule. Cite uma necessidade shootdown acknowledgement, e um risco spam if IPIs are not coalesced.",
  "hold.path.cas01":
    "HELD-OUT (CAS/RMW): Compare-and-swap builds locks and lock-free updates. Cite um sketch do ABA problem, e uma diferença LL/SC forward-progress under contention.",
  "hold.path.spinlock01":
    "HELD-OUT (spinlock): Busy-wait mutex para short critical sections. Cite um custo cache-line ping-pong, e uma razão de disabling preemption or using ticket locks can matter.",
  "hold.path.hlsm01":
    "HELD-OUT (HLSM): High-level state machine mixes control states com datapath RTL actions. Cite um padrão wait-until-ready state, e uma razão de HLSMs beat flat bubble diagrams para multi-cycle ops.",
  "hold.path.lambda01":
    "HELD-OUT (lambda rules): Scalable design rules in units of λ abstract process geometry. Cite um ganho migration across nodes, e uma razão de foundry DRC still needs absolute nm checks.",
  "hold.path.antenna02":
    "HELD-OUT (antenna effect): Plasma etch charges long metal on thin gates. Cite um fix diode/jumpers, e uma ideia ratio metal-area/gate-area rule.",
  "hold.path.booldiff01":
    "HELD-OUT (Boolean difference): ∂f/∂x = f_x ⊕ f_x' detects x-sensitivity. Cite um uso test-generation, e um caso unate where the difference is 0 or 1 constantly.",
  "hold.path.consensus02":
    "HELD-OUT (consensus theorem): xy + x'z = xy + x'z + yz. Cite um uso hazard-cover do termo yz, e uma visão multilevel factoring of consensus.",
  "prac.ctx_switch": "Que estado do processador um context switch deve salvar além do PC?",
  "prac.cas": "O que compare-and-swap verifica antes de escrever um novo valor?",
  "prac.spinlock": "Por que spinlocks são mau encaixe para critical sections longas e bloqueantes?",
  "prac.hlsm": "O que um HLSM anexa aos estados além de um bubble bare de next-state?",
  "prac.lambda": "Que unidade escalável as regras estilo Mead–Conway usam para geometria?",
  "prac.bool_diff": "Como a diferença Booleana de f em relação a x se escreve com cofatores?",
  "prac.consensus_thm": "Que produto extra o teorema do consensus adiciona a xy + x'z?",
  "prac.aba": "Que armadilha de CAS ocorre quando um valor muda A→B→A sem ser notado?",
  "prac.minor_fault": "Que tipo de page fault se resolve without disk I/O (ex.: COW fill)?",
  "prac.user_ptr": "Por que o kernel deve validar user pointers before dereference?",
  "prac.binate": "Como chamamos uma variável that appears both true and complemented in f?",
  "hold.path.fundmode01":
    "HELD-OUT (fundamental mode): Async machines assume one input changes and settles before the next. Cite uma restrição fundamental-mode, e um hazard critical-race if two state bits race.",
  "hold.path.racefree01":
    "HELD-OUT (race-free assignment): Encode so simultaneous bit flips cannot reach a wrong stable state. Cite uma ajuda single-bit-change adjacency, e uma técnica state-variable insertion when adjacency is impossible.",
  "hold.path.fanout02":
    "HELD-OUT (fanout/unit load): DC fanout limits how many inputs one output may drive. Cite uma ideia TTL unit-load, e uma razão de AC/timing fanout is stricter than pure DC current budgets.",
  "hold.path.levels01":
    "HELD-OUT (TTL vs CMOS levels): Families define VOL/VIL/VIH/VOH differently. Cite um risco 5 V TTL → 3.3 V CMOS input-high without translation, e uma razão de open-drain pull-ups must match the receiver rail.",
  "hold.path.diffio01":
    "HELD-OUT (differential I/O): LVDS-style pairs reject common-mode noise. Cite um ganho swing/power versus single-ended full-rail CMOS, e uma razão de matched trace length/termination matter.",
  "hold.path.factor02":
    "HELD-OUT (multilevel factoring): Extract common cubes to cut literals/levels. Cite um trade area/delay when adding a level, e uma razão technology-mapping de factored forms beat flat SOP.",
  "hold.path.techmap01":
    "HELD-OUT (technology mapping): Cover subject graph com library cells under delay/area. Cite uma ideia dynamic-programming tree-cover, e uma razão de cell drive strength choices affect both delay and power.",
  "hold.path.pass02":
    "HELD-OUT (pass-transistor logic): Network of passes steers values com fewer devices. Cite uma necessidade threshold-drop restore, e uma técnica ratioed/swing restoration (keeper/tgate).",
  "hold.path.npcmos01":
    "HELD-OUT (np-CMOS/zipper logic): Alternating dynamic n/p stages without static inverters between. Cite uma ideia footed evaluate control, e uma fragilidade noise versus static CMOS.",
  "prac.fund_mode":
    "Que restrição de mudança de input define FSMs assíncronas em fundamental mode?",
  "prac.burst_mode": "Como a especificação burst-mode async difere do fundamental mode puro?",
  "prac.race_free": "Que objetivo de encoding evita critical races em assignments async de estado?",
  "prac.unit_load": "O que um rating TTL unit-load limita na saída de um gate?",
  "prac.ttl_cmos": "Por que um high TTL 5 V pode ser marginal numa entrada CMOS 3.3 V?",
  "prac.diff_io": "Que ruído um par diferencial rejeita em primeiro lugar?",
  "prac.factoring": "O que o factoring multinível extrai para reduzir a contagem de literais?",
  "prac.tech_map": "Com o que o technology mapping cobre o grafo do circuito?",
  "prac.spef": "O que o SPEF carrega para análise de timing pós-route?",
  "prac.pass_logic": "Que problema de queda de tensão redes pass só-nMOS criam nos highs?",
  "prac.np_cmos": "Como pipelines np-CMOS/zipper alternam estágios dinâmicos?",
  "prac.critical_race": "O que pode dar errado se dois bits de estado async mudam ao mesmo tempo?",
  "prac.nldm": "O que tabelas Liberty NLDM interpolam para delay de célula?",
  "prac.wireload": "Por que modelos wire-load pré-route são só estimativas grosseiras de net?",
  "hold.path.legeff02":
    "HELD-OUT (logical effort sizing): Stage effort ρ≈4 is near-optimal; path effort F=GBH. Cite um papel electrical effort H=Cout/Cin, e um branching effort B on a forked net.",
  "hold.path.pardly01":
    "HELD-OUT (parasitic delay p): Diffusion/self-load adds p·τ even at zero electrical effort. Cite uma referência inverter p≈1, e uma razão de wide NOR stacks raise p.",
  "hold.path.flowtab01":
    "HELD-OUT (flow table): Primitive flow tables list total states before merging stable compatibles. Cite uma notação stable-state circle, e uma race condition visible as multi-bit unstabilized transitions.",
  "hold.path.primecl01":
    "HELD-OUT (prime closed covers): Maximal compatible classes closed under next-state implications. Cite um goal prime-compatible selection, e uma closure violation if a next-state leaves the chosen set.",
  "hold.path.unatecov01":
    "HELD-OUT (unate covering): When the covering matrix is unate, greedy/exact methods simplify. Cite um caso binate matrix harder, e um papel Petrick/exact cover on cyclic cores.",
  "hold.path.espresso02":
    "HELD-OUT (Espresso heuristics): Expand/reduce/irredundant iterate toward minimal SOP. Cite uma razão de Espresso is incomplete versus exact Quine–McCluskey, e um ganho don't-care exploitation.",
  "hold.path.pjitter01":
    "HELD-OUT (period vs c2c jitter): Period jitter is long-term; cycle-to-cycle is adjacent-edge. Cite um hit setup budget de period jitter, e um trade PLL bandwidth versus input jitter tracking.",
  "hold.path.isi01":
    "HELD-OUT (ISI): Dispersive channels smear symbols into neighbors. Cite uma alavanca DFE/FFE equalization, e uma assinatura eye-height closing of residual ISI.",
  "hold.path.elmore03":
    "HELD-OUT (Elmore vs moments): First-moment Elmore is fast but optimistic/pessimistic by topology. Cite uma ideia higher-moment/AWE para better waveforms, e um caso buffered-tree where Elmore guides tap points.",
  "hold.path.staticii01":
    "HELD-OUT (static IR drop): Average current · grid R lowers local Vdd. Cite um path timing slowdown, e uma mitigação decap/grid-density.",
  "hold.path.dynii01":
    "HELD-OUT (dynamic IR/L di/dt): Simultaneous switching rings the supply. Cite um papel package inductance, e uma interação on-die decap versus slow-corner timing.",
  "prac.stage_effort": "Que produto dos efforts lógico, elétrico e de branching é o stage effort?",
  "prac.electrical_h":
    "Como o electrical effort H se define a partir de load e capacitância de entrada?",
  "prac.parasitic_p": "O que o parasitic delay captura mesmo com electrical effort zero?",
  "prac.flow_table": "O que uma flow table primitiva enumera antes do merge de estados?",
  "prac.prime_closed": "O que uma coleção fechada de compatibles deve satisfazer para next states?",
  "prac.unate_cover": "Por que matrizes de covering unate são mais fáceis que binate?",
  "prac.period_jitter": "Como o period jitter corrói o setup budget de um flip-flop?",
  "prac.isi": "Que efeito de canal espalha energia de um símbolo no seguinte?",
  "prac.elmore_moment": "Que ordem de momento RC o delay clássico de Elmore usa?",
  "prac.di_dt": "Que termo de ruído indutivo de supply escala com L·di/dt?",
  "prac.branching_b": "O que o branching effort B contabiliza num path lógico?",
  "prac.c2c_jitter": "Que métrica de jitter compara comprimentos de períodos de clock adjacentes?",
  "prac.shield_wire": "Como um shield wire a ground pode reduzir crosstalk capacitivo?",
  "hold.path.indbp01":
    "HELD-OUT (indirect branch pred): iBTB/targets para virtual calls and switches. Cite uma razão de RAS alone fails on indirect calls, e uma ideia context/path hashing para target selection.",
  "hold.path.trcd01":
    "HELD-OUT (DRAM tRCD/tRP/tRAS): ACT-to-READ, precharge, and active window constraints. Cite uma serialização bank conflict, e um ganho row-buffer hit bandwidth.",
  "hold.path.cdcl01":
    "HELD-OUT (CDCL SAT): Conflict-driven clause learning + VSIDS-like activity. Cite um ganho watched-literal unit-prop, e um papel restart/clause-delete heuristic.",
  "hold.path.ohvbin01":
    "HELD-OUT (one-hot vs binary encoding): Speed/area trade and illegal-state handling. Cite uma simplicidade next-state logic de one-hot, e um ganho FF-count de binary on large N.",
  "hold.path.outenc01":
    "HELD-OUT (output encoding): Choose state codes to simplify output logic (sometimes gray/adjacency). Cite uma ideia output-dominant assignment, e um conflito com race-free async constraints.",
  "hold.path.bufins01":
    "HELD-OUT (buffer insertion): Repeaters restore slew on long RC wires. Cite uma ideia critical-length beyond which delay grows quadratically, e uma constraint polarity/inverter-pair.",
  "hold.path.wiresz01":
    "HELD-OUT (wire sizing/taper): Wider near-driver segments cut Elmore delay. Cite uma intuição tapering, e uma razão congestion/via resistance you cannot widen unboundedly.",
  "hold.path.hamenc01":
    "HELD-OUT (Hamming encoding): Place parity at power-of-two positions para SEC. Cite uma localização syndrome→bit, e um passo extra overall parity to reach SECDED.",
  "prac.indirect_bp": "Por que uma return stack sozinha não prevê targets de virtual calls?",
  "prac.trcd": "Que parâmetro de timing DRAM limita de ACTIVATE até o column command?",
  "prac.refresh": "Por que células DRAM precisam ser refreshed periodicamente?",
  "prac.cdcl": "O que o CDCL aprende de uma assignment conflitante em SAT?",
  "prac.oh_vs_bin": "Qual o trade de contagem de FFs de one-hot versus encoding binário de estado?",
  "prac.out_enc":
    "Por que códigos de estado podem ser escolhidos para simplificar equações de saída?",
  "prac.buf_insert": "Por que inserir repeaters em fios RC longos on-chip?",
  "prac.wire_taper": "Onde um fio taperado costuma ser mais largo no path driver→load?",
  "prac.hamming_pos": "Onde os bits de parity Hamming ficam num codeword SEC clássico?",
  "prac.row_hit": "O que é um row-buffer hit de DRAM versus um miss que exige ACT/PRE?",
  "prac.watched_lit": "O que watched literals aceleram durante unit propagation?",
  "prac.bank_conflict":
    "O que acontece quando dois requests precisam de rows diferentes no mesmo bank DRAM?",
  "prac.critical_len":
    "O que acontece ao delay RC do fio além do critical length de buffer insertion?",
  "hold.path.stset01":
    "HELD-OUT (store sets): Predict which stores a load may depend on to cut false memory stalls. Cite um ganho dependence-prediction, e um custo recovery on a memory-order violation.",
  "hold.path.lhs01":
    "HELD-OUT (load-hit-store): Younger load reads de an older store in the buffer/queue. Cite um ganho forwarding path, e uma complicação size/alignment mismatch.",
  "hold.path.nandonly01":
    "HELD-OUT (NAND universality): {NAND} is functionally complete (Sheffer stroke). Cite uma construção NOT-as-NAND-tie, e uma razão de NOR is likewise a universal singleton basis.",
  "hold.path.muxuniv01":
    "HELD-OUT (mux as universal): ITE/mux com constants implements any Boolean f via Shannon. Cite uma visão 2:1 mux as ITE(x,f1,f0), e uma leitura BDD-node hardware.",
  "hold.path.horizuc01":
    "HELD-OUT (horizontal vs vertical microcode): Wide weakly encoded vs narrow highly encoded control words. Cite um ganho parallelism de horizontal, e um ganho ROM-size de vertical encoding.",
  "hold.path.ctrlrom01":
    "HELD-OUT (control ROM/PLA): Tabulate next-state/outputs instead of random logic. Cite um ganho change-friendly, e um custo critical-path ROM access versus hardwired gates.",
  "hold.path.skewlog01":
    "HELD-OUT (skewed CMOS): Size para fast critical transition, slow opposite. Cite um uso HI-skew vs LO-skew inverter on critical paths, e um downside hold/noise of extreme skew.",
  "hold.path.cvsl01":
    "HELD-OUT (CVSL): Cascode voltage switch logic uses dual n-trees and cross-coupled p loads. Cite uma necessidade dual-rail completeness, e um custo power/area versus static CMOS.",
  "hold.path.linkbud01":
    "HELD-OUT (link budget): Launch power minus losses/penalties must exceed receiver sensitivity. Cite um contributor insertion-loss, e um termo ISI/crosstalk penalty.",
  "hold.path.peirce01":
    "HELD-OUT (Peirce arrow NOR): ↓ is universal like NAND. Cite uma ponte De Morgan duality NAND↔NOR, e uma forma two-level NOR–NOR dual to NAND–NAND.",
  "prac.load_hit_store":
    "Quando um load pode fazer forward de um store mais antigo no store buffer?",
  "prac.nand_univ": "Por que o conjunto {NAND} é funcionalmente completo sozinho?",
  "prac.mux_ite": "Como um mux 2:1 expressa if-then-else numa variável de select?",
  "prac.horiz_micro": "Qual é um traço típico de palavras de controle de microcode horizontal?",
  "prac.ctrl_rom": "O que um control ROM guarda para cada microaddress/estado?",
  "prac.hi_skew": "Que transição um inverter HI-skew acelera de propósito?",
  "prac.cvsl": "Que estruturas duais aparecem na topologia clássica de gate CVSL?",
  "prac.link_budget": "Que desigualdade um link budget deve satisfazer no receiver?",
  "prac.peirce": "Que conectivo binário é a seta de Peirce, e ele é universal?",
  "prac.stall_vs_flush": "Como um stall de pipeline difere de um flush por mispredict?",
  "prac.vertical_micro":
    "Por que microcode vertical pode usar um control store menor que o horizontal?",
  "prac.insertion_loss": "O que a insertion loss mede ao longo de um canal passivo?",
  "prac.sheffer": "Qual outro nome do conectivo NAND como base única?",
  "hold.path.latchff01":
    "HELD-OUT (latch vs FF): Level-sensitive latch is transparent while enable is high; edge FF samples only on a clock edge. Cite um uso cycle-stealing de latches, e um risco hold-time de long transparent windows.",
  "hold.path.setup03":
    "HELD-OUT (setup/hold checklist): Tclk ≥ Tcq+Tlogic+Tsetup (+skew); hold uses Tcq+Tlogic ≥ Thold−skew terms. Cite uma direção intentional useful-skew para setup, e um min-delay pad para hold.",
  "hold.path.clkskew03":
    "HELD-OUT (clock skew sign): Positive skew (capture late) helps setup, hurts hold. Cite um goal CTS balance, e um crédito CRPR when launch/capture share a prefix.",
  "hold.path.comboloop01":
    "HELD-OUT (combo loops): Cyclic combinational paths make sim/synthesis ill-defined. Cite uma causa accidental latch-de-incomplete-case, e uma lint rule that forbids combinational cycles.",
  "hold.path.demorgan03":
    "HELD-OUT (De Morgan push): ¬(ab)=(¬a)+(¬b) and dual; bubble-pushing rewrites gate networks. Cite um passo NAND-only conversion, e uma razão de pushing bubbles preserves the Boolean function.",
  "hold.path.kmap03":
    "HELD-OUT (K-map grouping): Power-of-two rectangles; don't-cares may enlarge groups. Cite um essential prime spotted as a 1 covered only once, e uma wrap-around adjacency on the map torus.",
  "hold.path.duality02":
    "HELD-OUT (Boolean duality): Swap +/· and 0/1 to get the dual theorem. Cite um dual of absorption, e uma razão de proving one form yields the dual free.",
  "hold.path.mealymoore02":
    "HELD-OUT (Mealy vs Moore timing): Mealy outputs can change com inputs same cycle; Moore waits para state. Cite um ganho latency de Mealy, e um risco glitch/async-input de Mealy outputs.",
  "hold.path.statemin02":
    "HELD-OUT (state minimization drill): Merge states com identical future I/O behavior. Cite uma chave partition-refinement split, e um incompletely specified compatible that is not equivalence.",
  "hold.path.ttlcm02":
    "HELD-OUT (TTL/CMOS thresholds): Classic 5 V TTL VIH is lower than many 5 V CMOS VIH specs imply when interfacing down. Cite um risco pull-up to 5 V into 3.3 V-tolerant, e uma ideia series-resistor/clamp.",
  "hold.path.staticdisc02":
    "HELD-OUT (static discipline chain): Each stage must restore levels into the next valid band com noise margin. Cite um mapping forbidden-zone, e um requisito cascade gain near the threshold.",
  "hold.path.pseudo02":
    "HELD-OUT (pseudo-nMOS ratio): Weak pMOS load vs strong nMOS pull-down sets VOL. Cite um static power when out=0, e um trade noise-margin vs speed on the ratio.",
  "prac.latch_vs_ff": "Quando uma latch fica transparente comparado com um flop edge-triggered?",
  "prac.setup_ineq":
    "Escreva a desigualdade básica de setup de ciclo único com Tcq, Tlogic, Tsetup.",
  "prac.pos_skew": "Como skew de capture atrasado afeta setup versus hold?",
  "prac.combo_loop": "Por que loops combinacionais são ilegais em RTL síncrono padrão?",
  "prac.kmap_group": "Que tamanho deve ter um grupo retangular válido no K-map?",
  "prac.state_merge": "Quando dois estados podem ser merged na minimização?",
  "prac.ttl_vih": "Por que highs nível TTL podem ser problemáticos para alguns Vih CMOS a 3.3 V?",
  "prac.static_chain":
    "O que cada estágio restorative deve fazer para a banda valid de input do próximo gate?",
  "prac.pseudo_ratio": "O que define VOL na lógica ratioed pseudo-nMOS?",
  "prac.cycle_steal": "Como uma latch pode borrow time across a half-cycle boundary?",
  "prac.bubble_push": "O que bubble pushing implementa numa rede de gates?",
  "prac.incomplete_if": "Que storage um if/case incompleto without else/default pode inferir?",
  "hold.path.rrarb01":
    "HELD-OUT (round-robin arbiter): Rotating priority avoids permanent starvation. Cite uma ideia pointer-update after grant, e uma unfairness fixed-priority it fixes under continuous high-priority traffic.",
  "hold.path.ahbapb01":
    "HELD-OUT (AHB/APB): AHB para pipelined peers; APB para simple peripherals. Cite uma ideia APB PSEL/PENABLE setup/access phase, e uma razão de bridges isolate clock/bandwidth domains.",
  "hold.path.b8b10b01":
    "HELD-OUT (8b/10b): Maps bytes to 10-bit symbols com disparity control. Cite um ganho run-length/DC-balance para CDR, e um custo bandwidth overhead versus 64b/66b.",
  "hold.path.ringosc01":
    "HELD-OUT (ring oscillator): Odd inverter chain oscillates; period ≈ 2N·tp. Cite um uso process/voltage/temperature monitor, e uma razão de enable/gating must avoid illegal short states.",
  "hold.path.soi01":
    "HELD-OUT (SOI/FD-SOI): Insulating buried oxide cuts junction cap and latchup paths. Cite um ganho soft-error/parasitic, e um risco self-heating or floating-body history effect.",
  "hold.path.tokring01":
    "HELD-OUT (token-ring arbiter): A circulating token grants exclusive access. Cite uma guarantee mutual-exclusion, e um custo latency proportional to ring size under light load.",
  "hold.path.satnp01":
    "HELD-OUT (2-SAT vs 3-SAT): 2-SAT is poly-time via implication graphs; 3-SAT is NP-complete. Cite uma ideia strongly-connected-component para 2-SAT, e uma razão de CDCL still matters in practice para 3-SAT.",
  "hold.path.horn01":
    "HELD-OUT (Horn-SAT): Clauses com ≤1 positive literal are P-time. Cite uma ideia unit-propagation completeness, e um uso knowledge-base/forward-chaining.",
  "hold.path.sync02":
    "HELD-OUT (synchronizer cookbook): 2FF para single-bit controls; Gray/handshake para multi-bit. Cite um illegal bare multi-bit 2FF bus sync, e um trade MTBF vs latency depth.",
  "prac.round_robin": "Como um arbiter round-robin evita starvation permanente?",
  "prac.apb_phase": "Que duas fases APB o PENABLE distingue depois do PSEL?",
  "prac.ring_osc": "Por que um ring oscillator CMOS precisa de um número ímpar de inverters?",
  "prac.soi": "Que camada isolante define CMOS silicon-on-insulator?",
  "prac.token_ring": "Como um arbiter token-ring garante que só um client recebe grant?",
  "prac.sat_2_3": "Qual é solúvel em tempo polinomial: 2-SAT ou 3-SAT geral?",
  "prac.horn": "Que restrição sobre literais positivos define cláusulas Horn?",
  "prac.sync_cookbook": "Quando um synchronizer 2FF é insuficiente para um bus multi-bit?",
  "prac.fixed_prio": "Que problema de fairness um arbiter fixed-priority puro pode criar?",
  "prac.fin_quant": "Como a width efetiva de FinFET tipicamente se quantiza no layout?",
  "prac.2sat_scc": "Que estrutura de grafo decide satisfatibilidade 2-SAT via SCCs?",
  "hold.path.retime01":
    "HELD-OUT (retiming): Move registers across combo logic to balance stages without changing function. Cite um ganho min-period, e uma constraint initial-state/reset that retiming must respect.",
  "hold.path.wavepipe01":
    "HELD-OUT (wave pipelining): Multiple data waves in flight in combo logic without mid registers. Cite uma necessidade clocking precision, e um risco PVT sensitivity versus ordinary pipelining.",
  "hold.path.mousetrap01":
    "HELD-OUT (mousetrap/async pipeline): Transition-signaling stages com local handshakes. Cite uma ideia bubble/token flow, e um ganho elasticity versus a global clock.",
  "hold.path.aig01":
    "HELD-OUT (AIG): And-inverter graphs represent multi-level logic compactly. Cite um ganho structural hashing, e um path technology-mapping de AIG cuts to LUTs/gates.",
  "hold.path.mig01":
    "HELD-OUT (MIG/XAG): Majority-inverter and XOR-AND graphs target arithmetic-friendly optimization. Cite uma identidade majority = (ab)+(ac)+(bc), e um ganho XOR-rich rewrite versus pure AIG.",
  "hold.path.lutmap01":
    "HELD-OUT (LUT mapping): Cover AIG/subject graph com k-input LUTs. Cite uma ideia cut enumeration, e um trade depth vs area when choosing larger cuts.",
  "hold.path.odt01":
    "HELD-OUT (ODT/on-die termination): Controllable terminators sit inside the DRAM/SoC pin. Cite um ganho reflection reduction, e uma necessidade calibration/ZQ across PVT.",
  "hold.path.sstl01":
    "HELD-OUT (SSTL/HSTL): Stub-series terminated logic para mid-rail referenced DDR-class I/O. Cite um papel Vref, e uma razão de series R + parallel term tame stubs.",
  "hold.path.dj01":
    "HELD-OUT (DJ/RJ/TJ): Deterministic vs random jitter; total closes the eye. Cite uma ideia dual-Dirac DJ model, e um uso BER extrapolation of RJ sigma.",
  "hold.path.davio01":
    "HELD-OUT (Davio expansions): Positive/negative Davio relate to Reed–Muller forms com XOR. Cite uma identidade f = f0 ⊕ x(f0⊕f1) style, e um fit AND-XOR circuit.",
  "hold.path.click01":
    "HELD-OUT (CLICK/async controllers): Phase-decoding templates build QDI-ish controllers de standard cells. Cite um papel click-element handshake, e uma razão de templates ease timing closure vs ad-hoc async.",
  "prac.retiming": "O que o retiming de registradores move através da lógica combinacional?",
  "prac.wave_pipe": "Como wave pipelining mantém múltiplas waves de dados without mid-stage flops?",
  "prac.mousetrap": "Que mecanismo local substitui um global clock num estágio mousetrap?",
  "prac.aig": "Que dois tipos de nó dominam um And-Inverter Graph?",
  "prac.lut_map": "O que o mapping k-LUT cobre num fluxo de síntese FPGA?",
  "prac.odt": "Onde a on-die termination coloca o terminator em relação ao pino?",
  "prac.sstl": "Que tensão de referência o signaling estilo SSTL tipicamente usa?",
  "prac.dj_rj": "Como jitter determinístico e aleatório diferem num eye diagram?",
  "prac.petri": "Que dois tipos de elemento formam um grafo de rede de Petri?",
  "prac.davio": "Que família de operadores as expansões Davio/Reed–Muller enfatizam?",
  "prac.click": "O que templates async estilo CLICK padronizam para controllers?",
  "prac.retime_reset": "Por que o retiming deve respeitar constraints de reset/estado inicial?",
  "prac.aig_hash": "O que o structural hashing evita ao construir um AIG?",
  "prac.zq_cal": "Por que PHYs DDR rodam calibração ZQ para ODT/drive strength?",
  "prac.petri_bound": "O que a boundedness de uma rede de Petri garante para contagens de tokens?",
  "hold.path.mesi03":
    "HELD-OUT (MESI silent upgrade): E→M needs no bus data if the line is exclusive clean. Cite um path BusRdX/upgrade into M de S, e uma razão de silent E→M saves bandwidth.",
  "hold.path.fshare02":
    "HELD-OUT (false sharing fix): Independent fields on one line thrash under write-invalidate. Cite um fix padding/alignment, e um sintoma performance (ping-pong / high bus traffic).",
  "hold.path.tso02":
    "HELD-OUT (TSO litmus): Store buffer allows load→earlier-store reorder visibility to others. Cite um exemplo store-load reordering, e um fix fence/x86 MFENCE-style when sequential consistency is required.",
  "hold.path.rvwmo01":
    "HELD-OUT (RISC-V WMO): Weaker than TSO; FENCE and R/W predecessor/successor bits order ops. Cite uma necessidade I/O device programming para um fence, e uma ideia acquire/release mapping onto RV atomics.",
  "hold.path.esshaz01":
    "HELD-OUT (essential hazard): Even com race-free codes, inertial delays can take a wrong path after an input change. Cite uma distinção delay-hazard vs critical-race, e uma intuição HOG/d-trio style fix.",
  "hold.path.hazfree02":
    "HELD-OUT (hazard-free cover): Required cubes must include transitions to kill static hazards. Cite um required cube para um 1→1 transition, e um privilege of don't-cares in covering required cubes.",
  "hold.path.vtc03":
    "HELD-OUT (VTC unity-gain): VIL/VIH often at |dVout/dVin|=1. Cite uma fórmula noise-margin using those points, e uma razão de low gain near threshold destroys regenerative switching.",
  "hold.path.regen02":
    "HELD-OUT (regeneration): Cascaded restoring stages sharpen edges toward rails. Cite uma valid-band contraction without gain, e um requisito static-discipline chain.",
  "hold.path.taut01":
    "HELD-OUT (tautology/contradiction): A formula always-1 vs always-0. Cite um link SAT (UNSAT of ¬f proves tautology), e um reconhecimento BDD constant-1 terminal.",
  "hold.path.binate02":
    "HELD-OUT (binate vs unate): x appears both true and complemented → binate. Cite um teste cofactor para unateness, e um jump covering hardness when the matrix becomes binate.",
  "hold.path.chargesh01":
    "HELD-OUT (charge sharing): Internal dynamic nodes steal charge de the evaluate node. Cite um fix precharge-internal, e um papel weak keeper against share/leak.",
  "hold.path.vcut01":
    "HELD-OUT (virtual cut-through): Forward when the next hop has buffer para the whole packet. Cite um ganho latency vs store-and-forward, e uma diferença buffer occupancy vs pure wormhole.",
  "prac.silent_em":
    "Por que o MESI pode fazer upgrade silencioso Exclusive→Modified sem transfer de data no bus?",
  "prac.false_share_pad": "Como o padding de cache line reduz false sharing entre cores?",
  "prac.tso_sl": "Que reordering store→load um store buffer TSO pode tornar visível?",
  "prac.rv_fence": "O que um FENCE RISC-V ordena entre ops de memória earlier e later?",
  "prac.essential_haz": "Que tipo de hazard async permanece mesmo com assignment race-free?",
  "prac.req_cube": "O que um cover SOP hazard-free deve incluir para cada transição de input 1→1?",
  "prac.unity_vtc": "Onde na VTC VIL/VIH costumam ser definidos usando unity gain?",
  "prac.regen":
    "Por que estágios digitais devem fornecer voltage gain perto do switching threshold?",
  "prac.tautology": "Como o SAT pode provar que f é tautologia usando ¬f?",
  "prac.vct":
    "Quando o virtual cut-through pode começar a encaminhar em relação à chegada do packet?",
  "prac.busrdx":
    "Que request de bus de coerência tipicamente faz upgrade de Shared em direção a Modified?",
  "prac.sc_fence":
    "Que ordem mais forte que TSO puro ainda pode precisar de fence/barrier explícito?",
  "prac.d_trio": "Que padrão de essential hazard sensível a delay envolve três path delays?",
  "prac.nml_formula": "Como o NML é calculado a partir de VIL e VOL?",
  "hold.path.wallace02":
    "HELD-OUT (Wallace/Dadda): CSA trees compress partial products before a final CPA. Cite um ganho depth versus array multiplier, e um custo wiring/area of the reduction tree.",
  "hold.path.srt01":
    "HELD-OUT (SRT division): Redundant digit sets allow overlap of quotient select and residual update. Cite uma ideia radix-4 digit set, e uma razão de partial remainder stays in redundant form mid-loop.",
  "hold.path.fma02":
    "HELD-OUT (FMA pipeline): Align addend com product before a single round. Cite um papel sticky/guard/round bit, e um trade latency vs two-op mul-add throughput.",
  "hold.path.fillbuf01":
    "HELD-OUT (fill/write buffers): Miss fills assemble lines; write buffers retire stores. Cite um ganho merge/coalesce, e um structural stall when buffers fill under burst misses.",
  "hold.path.body02":
    "HELD-OUT (body effect): Vsb raises |Vt| in bulk MOS. Cite um link pass-transistor high-level degradation, e uma diferença SOI/FinFET body-tie.",
  "hold.path.fourval02":
    "HELD-OUT (0/1/X/Z resolution): Strength + X contamination rules resolve multi-driver nets. Cite uma distinção Z vs X, e uma razão de X must poison downstream unknowns in sim.",
  "hold.path.wried02":
    "HELD-OUT (wired-OR/AND): Open-drain/open-collector nets need pull-ups and strength rules. Cite um uso bus-keeper, e um contention X when two strong drivers fight.",
  "hold.path.ashen02":
    "HELD-OUT (Ashenhurst chart): Column compatibility decides simple disjoint decomposition. Cite um split bound-set free-set, e um when decomposition fails (incompatible columns).",
  "hold.path.skid02":
    "HELD-OUT (skid + backpressure): Extra data register absorbs ready drops without combo ready loops. Cite um ganho bubble-free transfer, e um custo latency/area of the skid stage.",
  "hold.path.axis02":
    "HELD-OUT (AXI-Stream): TVALID/TREADY/TLAST(+TKEEP) move packets without addresses. Cite um uso sideband (TUSER), e uma regra backpressure when TREADY is low.",
  "hold.path.asm02":
    "HELD-OUT (ASM→RTL): State boxes become sequential; decision diamonds become combo next-state; conditional outputs become Mealy/Moore RTL. Cite um ganho registered-output timing, e uma placement ready/valid handshake in an ASM.",
  "prac.fma_align": "O que um FMA deve alinhar antes do único add com rounding?",
  "prac.fill_buf": "Que estrutura monta os dados de miss que retornam numa cache line?",
  "prac.stack_effect": "Como empilhar transistores off reduz leakage subthreshold?",
  "prac.four_val": "O que X e Z representam na simulação digital de quatro valores?",
  "prac.ashen_chart": "O que a compatibilidade de colunas num chart Ashenhurst decide?",
  "prac.skid_bp": "Como um skid buffer ajuda when TREADY/ready cai no meio da transferência?",
  "prac.tlast": "O que TLAST marca num beat AXI-Stream?",
  "prac.asm_rtl": "Que elemento de ASM chart tipicamente vira lógica de next-state registrada?",
  "prac.dadda": "Como a redução Dadda difere em agressividade do Wallace clássico?",
  "prac.guard_bit": "O que bits guard/round/sticky preservam durante shifts de alinhamento FP?",
  "prac.x_poison":
    "Por que o unknown X deve contaminar a lógica downstream na sim de quatro valores?",
  "prac.bound_set": "O que é o bound set numa decomposição funcional disjunta simples?",
  "hold.path.exctab01":
    "HELD-OUT (excitation tables): Map present→next state to FF inputs (D/T/JK). Cite uma simplicidade D excitation (D=Q+), e um par JK para um 0→1 transition.",
  "hold.path.transtab01":
    "HELD-OUT (transition/output tables): Rows are present state; columns are inputs; cells hold next/outputs. Cite um conteúdo Mealy cell vs Moore, e um uso don't-care next-state in minimization.",
  "hold.path.anf01":
    "HELD-OUT (ANF/Reed–Muller): Unique XOR-of-ANDs algebraic normal form over GF(2). Cite uma ideia Möbius/transform de truth table to ANF, e um uso crypto/S-box analysis.",
  "hold.path.restore02":
    "HELD-OUT (level restore): Keepers/half-latches restore degraded pass levels to full rails. Cite um conflict com a strong opposite driver, e um trade static-power vs noise-margin on keeper strength.",
  "hold.path.tristate02":
    "HELD-OUT (tri-state bus): Enable high-Z releases the net para another driver. Cite um papel bus-keeper when all are Z, e um outcome X/contention if two enables overlap.",
  "hold.path.stackfr01":
    "HELD-OUT (stack frame): Spill slots, FP/RA save, outgoing args region. Cite um trade frame-pointer vs SP-only, e uma regra red-zone or alignment ABI example.",
  "hold.path.addr01":
    "HELD-OUT (addressing modes): Reg, imm, base+offset, PC-relative, scaled-index. Cite uma discipline RISC load/store-only, e um ganho CISC memory-operand encoding density.",
  "hold.path.align01":
    "HELD-OUT (alignment): Natural alignment avoids split-line penalties/exceptions. Cite um custo unaligned load HW assist, e uma regra ABI stack 16-byte example on common ISAs.",
  "hold.path.tffexc01":
    "HELD-OUT (T excitation): T = Q ⊕ Q+ toggles only when next differs. Cite um uso counter-bit, e um don't-care when Q is unused in a state assignment.",
  "hold.path.keeper02":
    "HELD-OUT (bus keeper): Weak feedback holds last value when all drivers are Z. Cite um fight against a strong new driver, e uma razão leakage/noise keepers beat pure float.",
  "prac.d_exc": "Qual a equação de excitação D em termos do próximo estado Q+?",
  "prac.jk_01": "Que entradas JK forçam uma transição 0→1?",
  "prac.trans_table": "O que as colunas representam numa transition table clássica de FSM?",
  "prac.anf": "Que dois operadores aparecem na forma normal algébrica sobre GF(2)?",
  "prac.level_restore":
    "Que device fraco restaura um nível degradado de pass-gate em direção ao rail?",
  "prac.tristate": "Que terceiro estado de saída um driver tri-state adiciona além de 0/1?",
  "prac.abi_args": "Onde um ABI RISC típico passa os primeiros argumentos inteiros?",
  "prac.stack_frame": "Que localização de return address faz parte de um stack frame padrão?",
  "prac.addr_mode": "Que addressing mode soma um base de registrador a um offset constante?",
  "prac.align": "Por que preferir loads/stores naturalmente aligned no design HW/ABI?",
  "prac.t_exc": "Como T é calculado a partir de Q presente e Q+ seguinte?",
  "prac.bus_keeper": "O que um bus keeper faz quando todo driver está high-Z?",
  "prac.callee_saved":
    "Quem deve salvar registradores callee-saved ao longo de uma call se os usar?",
  "prac.deficit_rr": "O que o deficit round-robin carrega entre rounds para uma fila?",
  "prac.pc_rel": "Que addressing mode computa targets a partir de PC mais um displacement?",
  "hold.path.s1haz01":
    "HELD-OUT (static-1 hazard): For F=1 steady, a single input change can glitch 1→0→1 if covers don't overlap. Cite um fix consensus term, e um when a cover is already hazard-free.",
  "hold.path.s0haz01":
    "HELD-OUT (static-0 hazard): Dual of static-1 on product-of-sums / 0-covers. Cite uma ideia dual consensus, e uma razão de two-level SOP often focuses on static-1 first.",
  "hold.path.dynhaz02":
    "HELD-OUT (dynamic hazard): Intended 0→1 (or 1→0) transitions can triple-switch under multi-level paths. Cite uma causa path-reconvergence, e uma razão de eliminating static hazards is necessary but not sufficient.",
  "hold.path.isochr01":
    "HELD-OUT (isochronic forks): Some wire forks are assumed timing-matched under QDI. Cite uma assumption weak vs strong isochronic, e um risco silicon if the fork is badly skewed.",
  "hold.path.dualrail02":
    "HELD-OUT (dual-rail DI): Each bit uses true/false wires; spacer/NULL separates tokens. Cite um ganho completeness of input detection, e um custo wire-count vs bundled data.",
  "hold.path.scanch02":
    "HELD-OUT (scan chain): Shift-muxed flops form a long serial path para ATPG patterns. Cite uma distinction capture vs shift mode, e um custo timing/area of scan muxes.",
  "hold.path.stuckat02":
    "HELD-OUT (stuck-at faults): sa0/sa1 model permanent line faults para ATPG. Cite uma need controllability vs observability, e uma real defect class poorly modeled by stuck-at alone.",
  "hold.path.tap01":
    "HELD-OUT (JTAG TAP): TMS/TCK walk a 16-state FSM controlling IR/DR shifts. Cite um uso boundary-scan cell, e uma razão de TAP stays independent of functional clocks.",
  "hold.path.tdfault01":
    "HELD-OUT (transition/path-delay faults): At-speed tests catch slow-to-rise/fall and long-path defects stuck-at misses. Cite uma ideia launch-on-capture, e uma razão de false paths confuse delay ATPG.",
  "hold.path.obsctrl01":
    "HELD-OUT (SCOAP-ish DFT metrics): Controllability/observability guide testpoint insertion. Cite um symptom hard-to-control node, e um papel observation point vs control point.",
  "prac.s1_haz": "Que padrão de glitch define um hazard static-1 num 1 estável pretendido?",
  "prac.s0_haz": "Que estilo de cover é o foco dual ao eliminar hazards static-0?",
  "prac.dyn_haz":
    "Por que reconvergência multi-nível pode criar hazards dinâmicos após fixes estáticos?",
  "prac.c_elem": "Quando um Muller C-element muda a saída?",
  "prac.isochronic": "Que assunção de timing forks isochronic fazem sobre ramos de fio?",
  "prac.misr": "Que bloco BIST comprime respostas de saída numa signature?",
  "prac.tap_tms": "Que pino JTAG dirige a state machine do TAP controller?",
  "prac.trans_fault": "Que classe de defeito transition faults miram além de stuck-at?",
  "prac.observability": "Que métrica DFT mede a facilidade de ver uma falha de nó nas saídas/scan?",
  "prac.scan_capture": "Que modo scan deixa o circuito responder a um padrão lançado at speed?",
  "prac.aliasing": "Que risco de MISR faz um circuito falho casar a good signature?",
  "hold.path.onehot03":
    "HELD-OUT (one-hot counters/FSMs): Exactly one bit set; next state often a rotate. Cite uma need illegal-state recovery, e um trade LUT/FF area vs binary encoding.",
  "hold.path.johns01":
    "HELD-OUT (Johnson counter): Inverted last-bit feedback into a shift register yields 2N states. Cite um uso decoded self-timed state, e um risco stuck-bit lockup without correction.",
  "hold.path.asyncfifo02":
    "HELD-OUT (async FIFO pointers): Gray-coded pointers cross domains; full/empty compare in local binary. Cite um two-flop sync on the pointer bus, e uma razão de binary ripples are unsafe across CDC.",
  "hold.path.togglesync01":
    "HELD-OUT (toggle/pulse synchronizers): Level toggles cross com 2FF; edge detect restores a pulse. Cite um risco back-to-back pulse loss, e um when a ready/valid credit CDC is safer.",
  "hold.path.metav2":
    "HELD-OUT (MTBF stacking): Each synchronizer stage multiplies settle time exp. Cite uma intuição de fórmula (T0, τ, fclk, fdata), e uma razão de deeper chains help MTBF but add latency.",
  "hold.path.tdpbram01":
    "HELD-OUT (true dual-port BRAM): Two independent clocks/addrs. Cite uma policy same-address write collision, e um trade SDP vs TDP port-use on FPGAs.",
  "hold.path.rwmode01":
    "HELD-OUT (BRAM read modes): write-first, read-first, no-change define same-port RW collision data. Cite um use case forwarding vs old-data, e um risco sim/synth mismatch if ignored.",
  "hold.path.lutram01":
    "HELD-OUT (distributed/LUT RAM): SRL/LUT memory para shallow asymmetric tables. Cite um ganho async-read vs BRAM, e uma razão depth/bit-width to spill to block RAM.",
  "hold.path.debounce02":
    "HELD-OUT (switch debounce): Mechanical bounce is ms-scale multi-edge noise. Cite uma ideia counter/saturate digital filter, e uma razão de bare 2FF sync is not a debounce.",
  "hold.path.bcdcnt01":
    "HELD-OUT (BCD decade counters): Count 0–9 then roll; cascade decades com TC. Cite um recovery illegal 1010–1111, e um uso display nibble mapping.",
  "hold.path.byteen02":
    "HELD-OUT (byte enables): Partial-word writes mask BRAM/SRAM bytes. Cite um hazard RMW without byte enables, e uma interaction ECC when only some bytes change.",
  "prac.onehot_cnt": "Quantos bits ficam set em um estado legal de contador one-hot?",
  "prac.updown": "Que controle seleciona incremento vs decremento num contador up/down?",
  "prac.toggle_sync": "Como um toggle synchronizer recria um pulso de um ciclo após CDC?",
  "prac.tdp": "O que true dual-port BRAM permite nas duas ports ao mesmo tempo?",
  "prac.write_first":
    "No modo write-first de BRAM, o que um read same-port devolve durante um write?",
  "prac.lut_ram": "Quando distributed LUT RAM é preferida em relação a block RAM?",
  "prac.bcd_cnt": "Após qual dígito um contador BCD decade volta para 0?",
  "prac.fifo_full":
    "Como full de async FIFO é tipicamente detectado a partir da diferença de ponteiros?",
  "prac.read_first": "No modo read-first, que dados aparecem num read same-port colidente?",
  "prac.illegal_oh":
    "Por que FSMs one-hot devem planejar recovery de estados ilegais multi-bit-set?",
  "prac.no_change": "O que o modo no-change de BRAM mantém na saída durante um write?",
  "hold.path.prech02":
    "HELD-OUT (bitline precharge): Equalize/precharge BL/BLB before access. Cite um ganho sense-amp differential start, e um custo power of full-swing bitlines vs hierarchical/low-swing.",
  "hold.path.rowdec01":
    "HELD-OUT (row decoder / wordline): One-hot WL drives a row of cells. Cite um ganho predecode tree area, e uma razão RC delay WLs are heavily buffered.",
  "hold.path.dram1t01":
    "HELD-OUT (1T1C DRAM): Cap stores charge; access FET connects to BL. Cite uma need destructive-read restore, e um link leakage/refresh interval.",
  "hold.path.tras01":
    "HELD-OUT (tRAS/tRP/tRC): Row active time, precharge, cycle. Cite uma razão de tRC ≥ tRAS+tRP, e um ganho bank parallelism while one bank is precharging.",
  "hold.path.serdes02":
    "HELD-OUT (SerDes PMA/PCS): Serialize, drive channel, recover clock, deserialize. Cite uma concern CDR lock, e um papel PCS para encoding/scrambling above the PMA.",
  "hold.path.scram01":
    "HELD-OUT (line scramblers): Self-sync polynomials whiten long runs para CDR. Cite um risco error multiplication, e uma razão de sync headers still need protection (64b/66b).",
  "hold.path.sense02":
    "HELD-OUT (sense amplifier): Regenerative latch amplifies tiny BL delta. Cite um timing enable vs develop window, e um risco offset/mismatch fail-to-latch.",
  "prac.precharge": "O que as bitlines fazem antes de começar um read diferencial de SRAM?",
  "prac.wordline": "Que linha one-hot liga os access FETs de uma row de memória?",
  "prac.dram1t": "Que elemento passivo armazena carga numa célula DRAM 1T1C?",
  "prac.trc": "Como tRC se relaciona com tRAS e tRP no timing de DRAM?",
  "prac.serdes_pcs": "Qual subcamada SerDes tipicamente cuida do encoding acima do PMA analógico?",
  "prac.destructive": "Por que a DRAM deve restaurar a row depois de um read?",
  "prac.syndrome": "Que vetor ECC aponta a posição do bit a corrigir no Hamming SEC?",
  "hold.path.stateenc01":
    "HELD-OUT (state assignment): Binary vs Gray vs one-hot change next-state/output logic. Cite um ganho adjacent-transition Gray, e um pattern safe illegal-state trap para one-hot.",
  "hold.path.safefsm02":
    "HELD-OUT (safe FSM recovery): SEU/illegal codes must not wedge outputs. Cite uma ideia default-next-state to IDLE, e uma choice Hamming-distance encoding that limits multi-bit flips.",
  "hold.path.vtc04":
    "HELD-OUT (VTC trip/gain): Switching threshold VM where Vin=Vout; gain is slope. Cite um shift skewed-P/N VM, e um link noise-margin to unity-gain points VIL/VIH.",
  "hold.path.nmos02":
    "HELD-OUT (NML/NMH): NML=VIL−VOL, NMH=VOH−VIH. Cite um asymmetric margin when VM is skewed, e uma requirement cascade-of-gates regeneration (|gain|>1 in transition).",
  "hold.path.disamb01":
    "HELD-OUT (memory disambiguation): Predict load/store independence to issue loads early. Cite um predictor store-set style, e um custo squash when the prediction is wrong.",
  "hold.path.bypass02":
    "HELD-OUT (result bypass): Forward ALU results before writeback to kill load-use-like EX hazards. Cite um custo bypass mux network, e um multi-cycle op that still needs a stall/scoreboard.",
  "hold.path.hamstate01":
    "HELD-OUT (Hamming state codes): Space states so 1-bit flips land in detectable illegal set. Cite uma ideia SEC-on-state-register, e um custo area vs dense binary encoding.",
  "prac.rename_rat":
    "Que tabela mapeia registradores arquiteturais para tags físicas após o rename?",
  "prac.wakeup":
    "Que broadcast avisa entradas da reservation-station que um result produtor está ready?",
  "prac.lsq_fwd":
    "Que feature da LSQ pode satisfazer um load a partir de um store older overlapping?",
  "prac.state_assign":
    "Que encoding de estado costuma minimizar bit flips em transições adjacentes?",
  "prac.vm_trip": "Que ponto da VTC é definido por Vin = Vout?",
  "prac.nml": "Como a low noise margin NML é calculada a partir de VIL e VOL?",
  "prac.disambig":
    "Que predição deixa um load ir para issue antes de endereços de stores mais velhos serem conhecidos?",
  "prac.bypass": "Que rede encaminha um resultado ALU recém-produzido para um EX input dependente?",
  "prac.ham_state": "Por que espaçar códigos de estado FSM com Hamming distance >1 sob risco SEU?",
  "prac.mov_replay":
    "O que acontece quando uma violação de ordem load-store é detectada após early issue?",
  "hold.path.quine02":
    "HELD-OUT (Quine–McCluskey): Tabular prime implicant generation then covering. Cite um papel don't-care in PI generation, e um step Petrick/mincover after the PI table.",
  "hold.path.bdd02":
    "HELD-OUT (ROBDD): Reduced ordered BDDs are canonical para um fixed variable order. Cite um risco variable-order blowup, e um uso apply/ITE para Boolean operations on BDDs.",
  "hold.path.tseitin01":
    "HELD-OUT (Tseitin CNF): Introduce vars per gate para linear-size CNF. Cite um caveat equisatisfiability (not equivalence), e um benefit CDCL of the sparse CNF shape.",
  "hold.path.fpgalut01":
    "HELD-OUT (FPGA LUT/CLB): K-LUT truth tables + optional carry chain. Cite um uso fracturable LUT, e uma razão de arithmetic maps to dedicated carry rather than general LUT fabric.",
  "hold.path.sta02":
    "HELD-OUT (STA slack): Slack = required − arrival (setup). Cite uma class negative-slack fix (pipeline/retimed/logic), e uma razão de hold is checked on min paths com different corners.",
  "hold.path.unate02":
    "HELD-OUT (unate covering): Min PI cover reduces to unate set cover when the table is unate. Cite uma difficulty bimate table, e um papel branch-and-bound / heuristic solver.",
  "hold.path.critpath02":
    "HELD-OUT (critical path report): Worst negative slack path pins the clock. Cite um uso cell vs net delay breakdown, e uma razão de fixing a near-critical path can expose the next WNS path.",
  "hold.path.iodelay01":
    "HELD-OUT (I/O delay constraints): set_input_delay/set_output_delay model external paths. Cite uma relation board trace + peer-chip clock, e uma difference system-synchronous vs source-synchronous.",
  "prac.tseitin": "Que encoding CNF adiciona uma variável por gate para tamanho linear?",
  "prac.k_lut": "Que bloco FPGA implementa uma truth table arbitrária de K inputs?",
  "prac.pnr": "Que estágio de backend legaliza lógica nos sites e depois liga nets?",
  "prac.slack": "Como setup slack é definido a partir de required e arrival times?",
  "prac.gen_clk": "Que objeto SDC modela um clock derivado de PLL a partir de um master clock?",
  "prac.input_delay": "Que constraint modela o path externo de arrival até um input do chip?",
  "prac.multicycle": "Como uma exceção multicycle path muda o setup requirement?",
  "prac.src_sync": "Que estilo de timing de I/O encaminha um clock com o bundle de data?",
  "hold.path.hlsm02":
    "HELD-OUT (HLSM/datapath+controller): Split algorithm into datapath ops and control states. Cite uma choice register-transfer binding, e um state ready/valid stall in the controller.",
  "hold.path.gcdfsm01":
    "HELD-OUT (GCD HLSM): Subtract/compare loop until equal. Cite uma razão de registers hold A/B across cycles, e um terminal state when A=B (result ready).",
  "hold.path.strength02":
    "HELD-OUT (Verilog strengths): supply/strong/pull/weak/highz resolve multi-drivers. Cite um winner strong0 vs weak1, e um when equal-strength 0/1 fight yields X.",
  "hold.path.wor01":
    "HELD-OUT (wor/wand nets): Wired-OR/AND resolution kinds beyond plain wire. Cite um mapping open-drain bus to wor-like behavior, e uma razão de design usually prefers explicit logic over wor.",
  "hold.path.passcmos01":
    "HELD-OUT (CMOS transmission gate): Parallel n+p pass full swing both ways. Cite um problem n-only threshold drop it fixes, e uma razão body/leakage TGs still need careful stacking.",
  "hold.path.prefix01":
    "HELD-OUT (prefix adders): Parallel (G,P) trees (BK/KS/HC) cut CLA depth. Cite um ganho Brent–Kung wire/area, e um custo Kogge–Stone minimum-depth fanout.",
  "hold.path.csa02":
    "HELD-OUT (carry-save reuse): CSA compresses 3→2 without waiting on carry. Cite um uso multi-operand addition, e uma requirement final CPA still required to finish a binary sum.",
  "hold.path.csel01":
    "HELD-OUT (carry-select): Dual ripple blocks + mux on carry-in. Cite um trade area vs RCA, e uma ideia sqrt-select / unequal block sizing para delay balance.",
  "hold.path.force01":
    "HELD-OUT (force/release & deposit): Testbench overrides outrank design drivers until released. Cite um uso debug, e uma razão de force must not ship in synthesizable RTL.",
  "hold.path.npass01":
    "HELD-OUT (nMOS pass logic): Fast fall/weak rise; VT drop on high. Cite um fix bootstrap/restorer, e um custo ratioed / pseudo-nMOS static power if used para restore.",
  "prac.seq_det": "Que FSM reconhece um padrão de bits alvo num input serial?",
  "prac.gcd_rtl":
    "Quais dois registradores de datapath um GCD HLSM subtrativo atualiza a cada passo?",
  "prac.strong0": "Quem vence quando strong0 e weak1 dirigem o mesmo net?",
  "prac.wor": "Que tipo de net Verilog resolve múltiplos drivers como um wired-OR?",
  "prac.prefix_add": "Que família de adders computa group (G,P) numa parallel prefix tree?",
  "prac.ks_adder":
    "Que prefix adder mira profundidade lógica mínima com alto custo de wire/fanout?",
  "prac.csa_reuse": "O que um carry-save adder evita propagar até o CPA final?",
  "prac.csel": "Como carry-select esconde o delay de carry dentro de um bloco?",
  "prac.force_tb": "Que comando de testbench sobrescreve um net até o release?",
  "prac.npass_vt":
    "Que queda de tensão prejudica um nível high através de um pass transistor nMOS?",
  "prac.bk_adder": "Que prefix adder é conhecido por menor wiring que Kogge–Stone?",
  "prac.mealy_accept":
    "Quando um sequence detector Mealy pode assertar detect um ciclo antes que Moore?",
  "prac.equal_strength_x":
    "Que valor resulta quando 0 e 1 de igual strength brigam num net resolvido?",
  "hold.path.sva03":
    "HELD-OUT (SVA assert/assume/cover): Assert checks DUT; assume constrains environment; cover seeks reachability. Cite um split formal vs sim use, e um risco vacuity when assumptions are too strong.",
  "hold.path.kind02":
    "HELD-OUT (k-induction): Base BMC + inductive step over k frames. Cite uma need strengthening/invariant when plain induction fails, e uma completeness relative vs pure BMC.",
  "hold.path.lec02":
    "HELD-OUT (LEC/combinational EQ): Prove two netlists match under keypoint maps. Cite um uso non-equivalent debug (CEX), e um case sequential/retimed needing extra setup beyond combo LEC.",
  "hold.path.seqeq01":
    "HELD-OUT (sequential equivalence): Match retimed/pipelined machines, not just combo cones. Cite um symptom broken keypoint map, e um papel induction/unrolling style engine.",
  "hold.path.isol01":
    "HELD-OUT (isolation & level shift): Clamp signals leaving a powered-down domain; shift between rails. Cite um risco X-propagation without isolation, e um gotcha enable polarity on iso cells.",
  "prac.k_ind": "Que método de prova emparelha um base case BMC com um passo indutivo de k frames?",
  "prac.icg": "Que célula gateia um clock para parar toggling sequencial ocioso?",
  "prac.pll_jitter": "Que não-idealidade de PLL consome margem setup/hold como incerteza de borda?",
  "prac.seq_eq": "Que sabor de equivalence lida com retiming e state machines pipelined?",
  "prac.cover_prop": "Que tipo de property pergunta se um cenário pode alguma vez acontecer?",
  "prac.vacuity": "Por que assumptions fortes demais podem fazer um assert passar vacuously?",
  "hold.path.spectre02":
    "HELD-OUT (Spectre-style): Speculative exec leaves microarch footprints (cache/BTB). Cite uma observation flush/reload or prime/probe, e uma ideia barrier/serialization mitigation.",
  "hold.path.consttime01":
    "HELD-OUT (constant-time coding): No secret-dependent branches/indexes. Cite uma razão de secret-dependent load leaks via cache, e uma alternative cmov/bitwise select to a branch.",
  "hold.path.rowham01":
    "HELD-OUT (Rowhammer): Repeated row activate disturbs neighbors via coupling. Cite uma mitigation TRR/target-row refresh, e uma razão de ECC alone is an incomplete defense.",
  "hold.path.puf01":
    "HELD-OUT (PUF): Exploit manufacturing variation as a device fingerprint. Cite uma ideia SRAM power-up PUF, e um trade reliability vs uniqueness enrollment/helper-data.",
  "hold.path.aessbox01":
    "HELD-OUT (AES S-box HW): Composite-field or LUT S-boxes; SubBytes is the nonlinear core. Cite um trade area vs LUT, e uma need masking against 1st-order DPA on S-box transitions.",
  "hold.path.dpa01":
    "HELD-OUT (DPA/power analysis): Correlate power traces com hypothetical intermediate values. Cite um model Hamming-weight/distance leakage, e uma class hiding/masking countermeasure.",
  "hold.path.memenc01":
    "HELD-OUT (memory encryption): Inline AES-XTS/similar on the memory controller. Cite uma ideia tweak/address binding anti-relocation, e uma need integrity-tree (e.g. Merkle) beyond confidentiality.",
  "hold.path.enclave01":
    "HELD-OUT (enclave/TEE): Hardware-isolated execution com sealed memory. Cite um boundary world-switch / monitor call, e um residual risk side-channel even inside an enclave.",
  "hold.path.masked01":
    "HELD-OUT (boolean masking): Split secrets into random shares; recombine at the end. Cite uma ideia non-completeness / probing-model, e uma need refresh against averaging over time.",
  "hold.path.tagged01":
    "HELD-OUT (tagged/capability memory): Pointers carry bounds/permissions in HW. Cite um ganho spatial safety vs bare addresses, e uma hardness revocation / garbage-collection.",
  "prac.const_time": "Por que crypto deve evitar índices de memória dependentes de segredo?",
  "prac.puf": "Que primitiva transforma variation de fabricação num segredo per-chip?",
  "prac.aes_sbox": "Que transform AES é a principal não-linearidade byte-wise em HW?",
  "prac.dpa": "Que ataque correlaciona muitas power traces com hipóteses de key?",
  "prac.sec_boot": "Que estágio de boot verifica firmware assinado antes de passar o controle?",
  "prac.mem_enc": "Onde a encriptação inline de DRAM tipicamente fica na hierarquia de memória?",
  "prac.enclave": "Que feature de HW isola um contexto de execução selado do rich OS?",
  "prac.fault_inj":
    "Que ataque físico faz glitch de clocks/voltage para induzir estados falhos de cifra?",
  "prac.masking": "Como boolean masking esconde um valor intermediário secreto?",
  "prac.capability": "O que uma hardware capability adiciona a um ponteiro nu?",
  "prac.flush_reload":
    "Que par de cache attack cronometra reloads depois de fazer flush de uma linha compartilhada?",
  "prac.merkle_mem": "Por que emparelhar memory encryption com uma integrity tree?",
  "prac.attestation":
    "Que relatório assinado convence uma parte remota de um estado de measured boot?",
  "hold.path.pagetbl01":
    "HELD-OUT (page tables): Multi-level PTE walks translate VA→PA. Cite um custo TLB miss walk, e um trade huge-page (TLBreach vs internal fragmentation).",
  "hold.path.ept01":
    "HELD-OUT (EPT/NPT): Hardware nested page tables avoid shadow-PT traps. Cite um custo 2D walk (guest+host) latency, e uma razão de shadow PT caused more VM exits historically.",
  "hold.path.vmexit01":
    "HELD-OUT (VM exit/entry): Sensitive ops trap to the hypervisor. Cite uma class exit reason (I/O, CPUID, EPT fault), e uma razão de exit latency dominates oversubscribed I/O.",
  "hold.path.hazdata01":
    "HELD-OUT (data hazards): RAW/WAR/WAW in a pipeline. Cite um path forwarding that kills a RAW stall, e um case load-use that still needs a bubble.",
  "hold.path.hazctrl01":
    "HELD-OUT (control hazards): Branches delay the next fetch PC. Cite uma approach predict-and-squash, e uma alternative delay-slot historical.",
  "hold.path.hazstruct01":
    "HELD-OUT (structural hazards): Two ops need one resource (mem port, FU). Cite um fix dual-port / separate I$ D$, e um stall issue when an FU is busy.",
  "hold.path.precise01":
    "HELD-OUT (precise exceptions): Architectural state matches the faulting PC. Cite um papel ROB/commit, e uma razão de imprecise interrupts complicate restart.",
  "hold.path.asid01b":
    "HELD-OUT (ASID/PCID): Tag TLB entries by address space to skip full shootdowns. Cite um ganho context-switch, e um when a global shootdown is still required.",
  "hold.path.sriov02":
    "HELD-OUT (SR-IOV): PF spawns VFs com their own config/BARs. Cite um bypass datapath of the hypervisor, e uma razão de IOMMU is still required para isolation.",
  "hold.path.loaduse01":
    "HELD-OUT (load-use hazard): ALU needing a just-loaded value can't forward de EX. Cite uma insertion interlock bubble, e um schedule compiler that hides the slot.",
  "prac.ept": "Que feature de HW percorre page tables de guest e host para VMs?",
  "prac.raw": "Que data hazard é uma verdadeira dependência read-after-write?",
  "prac.vf": "Que objeto SR-IOV parece uma função PCIe leve para um guest?",
  "prac.issue_w": "Que parâmetro superscalar limita quantas ops podem começar a cada ciclo?",
  "prac.shadow_pt": "Que esquema de PT em software trapava mais antes de EPT/NPT em HW?",
  "hold.path.fpadd01":
    "HELD-OUT (FP add pipeline): Align exponents, add significands, normalize, round. Cite um papel sticky/guard on right-shifts, e um risco cancellation when subtracting close values.",
  "hold.path.denorm01":
    "HELD-OUT (denormals/NaN): Subnormals fill the gap near zero; NaNs poison. Cite um ganho gradual-underflow, e uma razão de many HW paths flush-to-zero or slow-path denorms.",
  "hold.path.traffic01":
    "HELD-OUT (traffic-light FSM): Timed color phases + pedestrian request. Cite um split timer datapath vs pure FSM, e um default safe on illegal/power-up state.",
  "hold.path.uartfsm01":
    "HELD-OUT (UART bit FSM): Start/data/stop sampling at baud ticks. Cite uma ideia 16× oversample center-bit sample, e um detect framing-error on missing stop.",
  "hold.path.vga01":
    "HELD-OUT (VGA timing): H/V counters generate sync + blanking; pixel color in active video. Cite uma razão de counters live in datapath, e um purpose porch/sync pulse region.",
  "hold.path.r2rdac01":
    "HELD-OUT (R-2R DAC): Ladder of R and 2R com digital switches. Cite um ganho impedance regularity, e um limit matching/resistor-tolerance linearity.",
  "hold.path.graylab01":
    "HELD-OUT (Gray code): Adjacent values differ by one bit. Cite um ganho rotary-encoder bounce, e uma razão de async pointer CDC prefers Gray over binary.",
  "hold.path.satarith01":
    "HELD-OUT (saturating arithmetic): Clamp to max/min on overflow instead of wrap. Cite um uso DSP/SIMD, e uma still-need para exact modular wrap in address math.",
  "prac.q_format": "O que o n conta na notação fixed-point Qm.n?",
  "prac.fp_align": "O que um somador FP deve fazer aos significands antes de somar?",
  "prac.denorm": "Que valores IEEE preenchem gaps de magnitude logo abaixo do menor normal?",
  "prac.traffic_fsm":
    "Que input extra costuma estender um FSM de semáforo além das fases temporizadas?",
  "prac.uart_start": "Que bit UART tira a linha do idle-high para marcar um frame?",
  "prac.vga_sync": "Que sinais de timing VGA emolduram a região ativa de pixels?",
  "prac.pwm_duty":
    "Que registrador é comparado a um counter free-running para definir o high time do PWM?",
  "prac.r2r": "Que padrão de razão de resistores monta um ladder DAC clássico?",
  "prac.gray_cdc": "Por que ponteiros CDC multi-bit costumam ser codificados em Gray?",
  "prac.fp_cancel": "Que perda de precisão acontece ao subtrair valores FP quase iguais?",
  "prac.stop_bit": "Que erro de framing UART é sinalizado quando o nível de stop está errado?",
  "prac.sample_hold": "Que front-end congela a entrada analógica durante os bit trials do SAR?",
  "prac.signed_add_ovf": "Quando a soma em complemento de dois de dois positivos pode overflow?",
  "hold.path.nba01":
    "HELD-OUT (blocking vs nonblocking): = is procedural immediate; <= is NBA scheduled. Cite uma razão de seq logic should use <= in always_ff, e um race sim when mixing = on shared vars across always blocks.",
  "hold.path.latchinf01":
    "HELD-OUT (inferred latches): Incomplete if/case in comb processes keep prior values. Cite um fix default assignment, e uma razão de always_comb still warns on latch intent.",
  "hold.path.fullcase01":
    "HELD-OUT (full/parallel_case & unique/priority): Directives promise completeness/one-hot. Cite um risco synth vs sim mismatch if the promise is false, e um benefit SystemVerilog unique case check.",
  "hold.path.logicw01":
    "HELD-OUT (logic vs wire/reg): SV logic is a 4-state net/var hybrid com single-driver checks. Cite um case multi-driver wire still needed, e uma razão de reg no longer means flip-flop.",
  "hold.path.enumfsm01":
    "HELD-OUT (enum FSM styles): Typed states beat raw bits para readability. Cite um benefit unique case on enum, e uma still-need para explicit illegal/X handling in safe FSMs.",
  "hold.path.casex01":
    "HELD-OUT (casex/casez): X/Z wildcards in case items. Cite um risco X-optimism mismatch in casex, e uma razão de casez com ? is often preferred para decode don't-cares.",
  "hold.path.concat01":
    "HELD-OUT (concat/replicate/reduce): {} and {{n{}}} build buses; &/|/ ^ reduce. Cite um uso reduction-XOR parity, e um pattern replication para sign-extend.",
  "hold.path.alwaysl01":
    "HELD-OUT (always_ff/comb/latch): Intent-checked process kinds in SV. Cite um error tool if you write a flop in always_comb, e um still intentional latch uses always_latch.",
  "hold.path.stream01":
    "HELD-OUT (streaming operators): Bit-stream pack/unpack com {<<{}}/{>>{}}. Cite um uso endian/byte-reorder, e um ganho packed-struct serialization on interfaces.",
  "prac.nba": "Que operador de assignment os blocos always_ff sequenciais devem usar?",
  "prac.inf_latch": "Que storage é inferida quando um case comb omite o próximo valor?",
  "prac.generate": "Que construto elabora hardware em loop/condicional em compile time?",
  "prac.modport": "Que view de interface declara direções de sinal para um módulo conectado?",
  "prac.width_ctx": "O que determina como o Verilog estende operandos num contexto de expressão?",
  "prac.logic_type": "Que tipo SV de 4 estados costuma substituir reg em RTL single-driver?",
  "prac.enum_fsm": "Por que preferir enum typedefs a magic bit patterns para estados de FSM?",
  "prac.casez": "Que variante de case trata Z/? como wildcard don't-care de decode?",
  "prac.reduce_xor": "Que operador de reduction computa parity sobre um bus?",
  "prac.always_comb": "Que kind de process SV é destinado a lógica combinacional pura?",
  "prac.stream_op": "Que operadores SV fazem pack/unpack de bitstreams com {<<{}} / {>>{}}?",
  "prac.blocking_race":
    "Que classe de bug de sim aparece quando dois always blocks compartilham vars com =?",
  "prac.sign_extend": "Como a replication monta um bus sign-extended a partir do MSB?",
  "prac.full_case_risk": "Por que uma diretiva full_case falsa pode esconder mismatches sim/synth?",
  "prac.wire_multi": "Quando você ainda precisa de um net wire em vez de uma variável logic?",
  "hold.path.pkg01":
    "HELD-OUT (packaging): Wirebond vs flip-chip vs interposer/3D stack. Cite um custo loop-inductance SI of long bonds, e um ganho TSV/microbump density on 2.5D.",
  "hold.path.pwrgrid01":
    "HELD-OUT (power grid signoff): Static/dynamic IR + EM on straps/vias. Cite um placement decap near hot blocks, e uma redundancy via-array para EM.",
  "hold.path.dpt01":
    "HELD-OUT (multi-patterning): Split dense colors across masks (LELE/SADP). Cite um conflict odd-cycle coloring, e uma razão de pin access gets harder at tight pitches.",
  "hold.path.floor01":
    "HELD-OUT (floorplan): Macro placement, channels, power rings before stdcell PnR. Cite um risco long-wire timing de bad macro abutment, e um uso keepout/halo near hard IPs.",
  "hold.path.bodyb01":
    "HELD-OUT (body/back-bias): Vbb/Vbb modulates Vt on bulk; limited on FinFET. Cite um ganho reverse-bias leakage, e um ganho forward-bias performance com risk of junction leakage.",
  "prac.ocv": "Que margem de timing leva em conta spread on-chip de process/voltage/temperature?",
  "prac.xtalk": "Que ruído acopla o switch de um net agressor no delay da vítima?",
  "prac.flipchip": "Que attach de package coloca bumps do die diretamente no substrate?",
  "prac.em_via": "Por que arrays de via são preferidos em power straps de alta corrente?",
  "prac.metal_fill": "Por que foundries exigem densidade mínima de metal com dummy fill?",
  "prac.dpt": "Que abordagem de patterning divide uma layer densa em múltiplas masks?",
  "prac.interposer": "Que substrate 2.5D roteia microbumps entre múltiplos chiplets?",
  "hold.path.ssa01":
    "HELD-OUT (SSA form): Each value assigned once; φ-nodes merge at joins. Cite um ganho sparse dataflow, e um custo register-pressure after many live ranges.",
  "hold.path.regalloc01":
    "HELD-OUT (register allocation): Graph coloring / linear scan assign physical regs. Cite um spill to stack when chromatic number exceeds K, e uma interaction callee-saved vs caller-saved ABI.",
  "hold.path.pltgot01":
    "HELD-OUT (PLT/GOT): Lazy dynamic linking stubs and global offset table. Cite um path first-call resolver, e uma razão PIE/ASLR addresses stay relative.",
  "hold.path.canary01":
    "HELD-OUT (stack canary/NX/CFI): Cookie before return addr; non-executable stacks; control-flow integrity. Cite um bypass canary via info leak, e um assist shadow-stack / CET hardware.",
  "hold.path.tcp01":
    "HELD-OUT (TCP offload hints): Seq/ack, windows, checksums often in HW. Cite um offload TSO/GSO segmentation, e uma razão de RDMA/RoCE still needs congestion/loss care.",
  "hold.path.isel01":
    "HELD-OUT (instruction selection): Lower IR tiles to ISA ops (DAG/combine). Cite um rewrite peephole local, e um step legalize when types exceed native width.",
  "hold.path.tail01":
    "HELD-OUT (tail calls): Reuse caller frame when last act is a call. Cite uma optimization sibling-call, e uma razão de must match ABI/stack cleanup to be safe.",
  "hold.path.dwarf01":
    "HELD-OUT (DWARF unwind): CFI tables describe CFA/register restore para stack walks. Cite um uso exception-handling, e uma razão de optimized code still needs accurate unwind info.",
  "hold.path.aslr01":
    "HELD-OUT (ASLR/PIE): Randomize load base of images and stacks. Cite um path info-leak defeat, e uma requirement PIC/PIE relocation para shared objects.",
  "hold.path.arp01":
    "HELD-OUT (ARP): Map IPv4→MAC on a LAN; cache replies. Cite um risco spoofing without authentication, e um uso gratuitous ARP after migration.",
  "hold.path.varargs01":
    "HELD-OUT (varargs ABI): Overflow args spill to stack in defined slots; va_list walks them. Cite uma razão de FP/vector regs may need separate save areas, e um risco prototype mismatch UB.",
  "prac.ssa":
    "Que propriedade de IR diz que cada registrador virtual é assigned exatamente uma vez?",
  "prac.spill": "O que um register allocator faz quando acaba os registradores físicos?",
  "prac.got": "Que tabela guarda endereços resolvidos de símbolos linkados dinamicamente?",
  "prac.canary": "Que cookie de stack detecta muitos overwrites sequenciais do return address?",
  "prac.tso_offload":
    "Que offload de NIC segmenta payloads TCP grandes em frames do tamanho do MTU?",
  "prac.fcs": "Que campo trailer Ethernet é um CRC sobre o frame?",
  "prac.isel": "Que fase do compilador abaixa operações de IR para instruções da ISA alvo?",
  "prac.tail_call":
    "Que otimização de call reutiliza o frame atual quando a call está em posição de cauda?",
  "prac.dwarf":
    "Que formato de debug/unwind descreve como restaurar registradores ao caminhar frames?",
  "prac.aslr": "Que defesa randomiza os base addresses de stacks e imagens carregadas?",
  "prac.arp": "Que protocolo resolve um endereço IPv4 para um MAC no link local?",
  "prac.varargs":
    "Como um ABI típico passa argumentos além do conjunto de registradores em varargs?",
  "prac.nx": "Que permissão de page impede pages de dados comuns de executarem como código?",
  "prac.phi": "Que nó SSA faz merge de valores de predecessores diferentes num join de CFG?",
  "prac.vlan": "Que campo 802.1Q marca um frame Ethernet para uma virtual LAN?",
  "prac.shadow_stack":
    "Que estrutura de HW guarda uma cópia protegida de return addresses para CFI?",
  "hold.path.lepath01":
    "HELD-OUT (logical effort path): F = GBH; stage effort ρ ≈ 4 is near-optimal. Cite um papel branching effort H/b, e uma chain tapered buffer when driving huge Cload.",
  "hold.path.domino03":
    "HELD-OUT (domino/NP-domino): Dynamic footed evaluate + static inverter; NP domains alternate. Cite um risco charge-sharing, e uma need keeper against leakage during evaluate.",
  "hold.path.cpl01":
    "HELD-OUT (CPL/pass-logic families): Complementary pass networks compute dual rails. Cite uma need swing restoration, e um custo wiring/area vs static CMOS SOP.",
  "hold.path.consen02":
    "HELD-OUT (consensus theorem): xy + x'z = xy + x'z + yz. Cite um uso static-1 hazard cover, e um when adding consensus não change the function.",
  "hold.path.nmargin02":
    "HELD-OUT (noise margins cascade): Each gate must restore levels (|gain|>1 in transition). Cite uma asymmetry NML/NMH under skewed VM, e uma razão de long RC wires erode margins before the next gate.",
  "hold.path.mealy04":
    "HELD-OUT (Mealy glitch audit): Combo outputs change com inputs asynchronously to the clock. Cite uma conversion registered-output, e um when a Mealy early detect is still preferred.",
  "hold.path.bufchain01":
    "HELD-OUT (tapered buffers): Scale each inverter ~ρ× to drive Cbig. Cite um wall too-few stages RC, e um penalty too-many stages self-load.",
  "hold.path.cofact01":
    "HELD-OUT (cofactors): f_x = f(x=1), f_x' = f(x=0). Cite um test unateness via cofactors, e uma Boolean difference f_x ⊕ f_x' para sensitivity.",
  "hold.path.invdrive01":
    "HELD-OUT (restoring logic abstraction): Digital gates must be nonlinear amplifiers of levels. Cite uma definition VTC unity-gain of VIL/VIH, e um when analog pass networks break the abstraction.",
  "prac.imptable": "Que tabela checa compatibilidade pairwise de estados na minimização?",
  "prac.path_effort": "No logical effort, como se chama o produto F = GBH?",
  "prac.domino_keep": "Que device fraco combate leakage num nó domino dinâmico durante evaluate?",
  "prac.cpl": "Que estilo pass-logic avalia redes true e complement juntas?",
  "prac.restore_gain": "Por que gates restoring devem fornecer |gain| > 1 na região de transição?",
  "prac.mealy_reg": "Como remover glitches de saída Mealy em relação ao clock?",
  "prac.taper": "Como inverters sucessivos devem escalar numa cadeia tapered buffer?",
  "prac.pass_abs":
    "Por que redes puras de pass-transistor podem violar a restauração de nível digital?",
  "prac.branch_effort": "Que fator de logical effort leva em conta side load fora do path?",
  "prac.merger": "Que cliques do grafo viram superestados merged após compatibilidade?",
  "prac.crit_race_free": "Que meta de assignment async evita races multi-bit simultâneos?",
  "hold.path.incl01":
    "HELD-OUT (inclusive vs exclusive): Inclusive L3 holds L1/L2 lines; exclusive avoids duplication. Cite um custo snoop-filter/back-invalidate of inclusive, e um ganho capacity of exclusive at more complexity.",
  "hold.path.miss3c01":
    "HELD-OUT (3C misses): Compulsory, capacity, conflict (+coherence). Cite um fix associativity para conflict, e um prefetch that only helps compulsory/stream patterns.",
  "hold.path.fshare03":
    "HELD-OUT (false vs true sharing): Same line, different words vs real producer-consumer. Cite um fix padding/align para false sharing, e uma razão de true sharing still needs sync/atomics.",
  "hold.path.pagecolor01":
    "HELD-OUT (page coloring): Align OS pages to cache-set bits to reduce conflict. Cite uma interaction physically indexed cache, e um custo fragmentation of strict coloring.",
  "prac.conflict_miss": "Que tipo de miss 3C é reduzido por maior associativity?",
  "prac.tlb_shoot": "Que ação multi-core invalida TLBs remotos após mudança de page table?",
  "prac.owned": "Que estado MOESI pode fornecer dirty data a peers sem escrever a memória antes?",
  "prac.page_color": "Que técnica de OS alinha pages a cache sets para cortar conflict misses?",
  "prac.compulsory": "Que miss acontece na primeira referência a uma line nunca vista?",
  "prac.exclusive_c": "Que policy de hierarquia evita manter a mesma line em L2 e L3 juntos?",
  "prac.true_share": "Que padrão de sharing precisa de sincronização real producer-consumer?",
  "prac.interleave_m": "Que placement NUMA espalha pages consecutivas entre nós?",
  "hold.path.simt02":
    "HELD-OUT (SIMT divergence): Warp/wavefront lanes take both branch paths serially when predicates differ. Cite uma ideia reconvergence stack, e um trade occupancy vs register-file.",
  "hold.path.shmem01":
    "HELD-OUT (shared memory banks): On-chip scratchpad multi-banked para warp access. Cite uma serialization bank conflict, e um fix padding stride para power-of-two arrays.",
  "hold.path.systol01":
    "HELD-OUT (systolic/GEMM arrays): Data rhythms through local PE registers (weight/input stationary). Cite uma reduction bandwidth vs all-to-all, e um tax pipeline fill/drain on small tiles.",
  "hold.path.cic01":
    "HELD-OUT (CIC decimate/interp): Integrator→rate change→comb; no multipliers. Cite uma need register-growth/bit-width, e uma razão droop you cascade a compensating FIR.",
  "hold.path.fourph01":
    "HELD-OUT (4-phase bundled data): Req/ack return-to-zero handshake com delay-matched data. Cite uma assumption isochronic fork, e um ganho 2-phase transition-signaling wire toggle.",
  "hold.path.ledr01":
    "HELD-OUT (LEDR/indication): Level-encoded dual-rail carries data+spacer in levels. Cite uma completeness strong vs weak indication, e uma razão de QDI needs validity detection.",
  "hold.path.ohsafe01":
    "HELD-OUT (safe one-hot): Illegal multi-hot/zero-hot must recover. Cite um default-next to IDLE, e uma alternative Hamming-distance-2 encoding under SEU.",
  "hold.path.hsfsm01":
    "HELD-OUT (ready/valid FSM): Transfer when both ready and valid; hold data while valid&&!ready. Cite uma need skid-buffer, e um hazard combo ready loop without registering.",
  "prac.divergence": "O que acontece a um warp quando threads tomam branch targets diferentes?",
  "prac.bank_conf": "Que problema de shared-memory serializa múltiplos acessos de lane a um bank?",
  "prac.fft_twid": "Que coeficientes complexos rotacionam pares dentro de um butterfly FFT?",
  "prac.cic":
    "Que filtro sem multiplicadores usa integrators e combs em torno de uma mudança de rate?",
  "prac.four_phase": "Que handshake bundled-data devolve req/ack a zero entre transfers?",
  "prac.ledr": "Que esquema dual-rail codifica data e spacers em nível sem fios return-to-zero?",
  "prac.tensor": "Que unidade de GPU multiplica tiles densos de matriz em mixed precision?",
  "prac.nco": "Que bloco acumula phase para sintetizar um sinusoid digital?",
  "prac.bitrev": "Que permutação de índices costuma seguir uma FFT radix-2 in-place?",
  "prac.linear_phase": "Por que coeficientes FIR simétricos preservam linear phase?",
  "hold.path.viterbi01b":
    "HELD-OUT (Viterbi/trellis): ACS survivors on a convolutional trellis; traceback. Cite um metric soft vs hard, e um custo constraint-length exponential state.",
  "hold.path.ldpc02":
    "HELD-OUT (LDPC): Sparse parity-check iterative belief propagation. Cite uma view bipartite Tanner graph, e um behavior floor/threshold vs dense classical codes.",
  "hold.path.prbs01b":
    "HELD-OUT (PRBS/LFSR): Maximal-length sequences de primitive polys. Cite um uso BERT/link stress, e uma ideia lock/correlation detect on the receiver.",
  "hold.path.icgglitch01":
    "HELD-OUT (glitch-free ICG): Latch-based integrated clock gate qualifies enable on the quiet phase. Cite um hazard AND-only gate, e uma need scan/test enable override.",
  "hold.path.edge01":
    "HELD-OUT (edge detect/single pulser): Rise/fall one-shots de level inputs. Cite um 2FF sync before edge on async buttons, e uma razão de debounce ≠ edge detect.",
  "hold.path.vending01":
    "HELD-OUT (vending HLSM): Coin total datapath + dispense/change control. Cite um clamp overflow/max-credit, e um style Mealy dispense pulse vs Moore lamp.",
  "hold.path.elev01":
    "HELD-OUT (elevator controller): Floor requests, direction, door timer. Cite uma policy pending-request queue priority, e um interlock sensor before motion.",
  "hold.path.clken01":
    "HELD-OUT (clock enable vs gated clock): CE flops keep a free-running clock; ICG stops toggles. Cite uma simplicity timing-analysis of CE, e um ganho power of true gating on huge domains.",
  "hold.path.interlv01":
    "HELD-OUT (interleaving): Spread burst errors across many codewords. Cite um interleaver block vs convolutional, e um custo latency of deep interleave depth.",
  "hold.path.synd01":
    "HELD-OUT (syndrome decode): H·r marks error pattern; zero means valid codeword. Cite um locate SEC single-bit, e um case DED nonzero-but-uncorrectable.",
  "prac.rs": "Que código nonbinary sobre símbolos GF é famoso por correção de burst?",
  "prac.icg_latch": "Que estilo de ICG faz latch do enable para evitar glitches de enable no clk?",
  "prac.edge_det": "Que circuito emite um pulso de um ciclo numa rising input edge?",
  "prac.vending": "Que quantidade de datapath uma FSM de vending de moedas costuma acumular?",
  "prac.elevator": "Que estrutura pending guarda floor requests de um controller de elevador?",
  "prac.clock_en": "Que pino de flop congela updates sem parar a árvore de clock?",
  "prac.interleave": "Que técnica espalha um erro burst por muitos codewords de ECC?",
  "prac.soft_met": "Por que Viterbi soft-decision pode superar métricas hard bit?",
  "prac.scan_icg": "Por que test/scan deve poder override functional clock enables?",
  "prac.debounce_vs_edge": "Por que debouncing não é o mesmo que gerar um single clean edge pulse?",
  "hold.path.can02":
    "HELD-OUT (CAN): Differential dominant/recessive; CSMA/CR arbitration by ID. Cite um uso error frame, e uma razão de lower ID wins the bus without collision damage.",
  "hold.path.pcie02b":
    "HELD-OUT (PCIe layers): TLPs over data link/ACK DLLPs on a SERDES PHY. Cite um flow control credit-based, e um papel LTSSM link-training.",
  "hold.path.swd01b":
    "HELD-OUT (SWD/CoreSight): 2-wire debug access port; ITM/ETM/SWO trace. Cite um ganho fewer-pin vs JTAG, e um uso real-time trace bandwidth in bring-up.",
  "hold.path.wdt01b":
    "HELD-OUT (watchdog): Kick/pet a down-counter or it resets the SoC. Cite um WDT windowed against early kicks, e uma razão independent clock domain.",
  "hold.path.dma02b":
    "HELD-OUT (descriptor DMA): Linked-list/scatter-gather blocks offload the CPU. Cite uma need cache-coherency / clean-invalidate, e um ganho IOMMU isolation para untrusted devices.",
  "hold.path.mdio01b":
    "HELD-OUT (MDIO/RGMII): PHY management bus + reduced GMII DDR nibble data. Cite um access clause-22/45 register, e um care source-sync timing skew on RGMII.",
  "hold.path.nvme01b":
    "HELD-OUT (NVMe): SQ/CQ doorbells over PCIe; many deep queues. Cite um uso PRP/SGL data pointer, e uma razão de polling CQs can beat interrupt latency.",
  "hold.path.bod01b":
    "HELD-OUT (BOD/LVD): Brown-out detectors freeze or reset when VDD sags. Cite uma need threshold hysteresis, e uma razão de BOD pairs com POR on noisy supplies.",
  "hold.path.crchw01":
    "HELD-OUT (HW CRC engines): Parallel LFSR folds bytes per cycle para Ethernet/CAN/storage. Cite um parameter init/xorout/reflected poly, e um uso streaming DMA+CRC offload.",
  "prac.i2c_ack": "Que bit open-drain um receiver I²C puxa a low para acknowledge um byte?",
  "prac.pcie_credit":
    "Que mecanismo PCIe impede um transmitter de overrun nos buffers do receiver?",
  "prac.wdt": "Que timer reseta o sistema se o software parar de dar kick nele?",
  "prac.sg_dma": "Que modo DMA encadeia regiões de memória via descriptors sem cópia da CPU?",
  "prac.usb_enum": "Que processo do host USB lê descriptors e assigna um device address?",
  "prac.nvme_sq": "Que fila NVMe o software toca um doorbell para submitar commands?",
  "prac.crc_hw": "Que bloco HW dobra um byte stream com um polinômio para frame checks?",
  "prac.clock_stretch": "Como um slave I²C pode pausar o bus no meio da transfer?",
  "prac.cs_spi": "Que sinal SPI seleciona qual slave pode dirigir MISO?",
  "prac.itm": "Que porta de stimulus CoreSight costuma servir para printf trace de baixo overhead?",
  "hold.path.pfd01":
    "HELD-OUT (PFD/CP PLL): Phase-freq detector steers a charge pump into the loop filter driving the VCO. Cite um issue dead-zone / reset-delay, e uma ideia type-II lock (zero steady phase error).",
  "hold.path.fracn01":
    "HELD-OUT (frac-N PLL): Multi-modulus divider + ΔΣ modulates N para fine steps. Cite um risco fractional spur, e um trade integer-N simplicity vs resolution.",
  "hold.path.flashadc01":
    "HELD-OUT (flash ADC): 2^N−1 comparators + thermometer→binary. Cite um risco bubble-error, e um wall area/power vs SAR at high N.",
  "hold.path.dsadc01":
    "HELD-OUT (ΔΣ ADC): Oversample + noise shape + decimate. Cite um ganho OSR vs SNR, e uma razão de digital filter dominates area after the modulator.",
  "hold.path.csdac01":
    "HELD-OUT (current-steering DAC): Binary/thermometer current sources switch to OUT/OUTB. Cite um glitch/energy at midcode, e um ganho segmentation (thermo MSBs) linearity.",
  "hold.path.bandgap01":
    "HELD-OUT (bandgap/LDO): PTAT+CTAT → ~1.2 V reference; LDO regulates a quiet rail. Cite uma need PSRR on digital noise, e um limit dropout headroom.",
  "hold.path.diffpair01":
    "HELD-OUT (diff pair / tail current): gm·vid/2 small-signal; tail sets bias. Cite um slew limited by Itail/C, e um mirror load turning Vid into Vout.",
  "hold.path.swcap01":
    "HELD-OUT (switched-cap): MOS switches + caps realize precise ratios. Cite um floor kT/C noise, e uma need nonoverlapping clock to avoid charge steal.",
  "hold.path.pipeadc01":
    "HELD-OUT (pipeline ADC): Cascaded low-res stages com MDAC residue amp. Cite uma redundancy digital error correction, e um ganho latency vs sample-rate over pure SAR.",
  "hold.path.lockdet01":
    "HELD-OUT (lock detect): Monitor PFD UP/DN duty or cycle slip counters. Cite um risco false-lock near harmonics, e um uso unlock interrupt in SoC clocking.",
  "prac.pfd": "Que bloco do PLL compara bordas de referência e feedback para dirigir UP/DN?",
  "prac.frac_n":
    "Que estilo de PLL faz dither do modulus do divider para passos finos de frequência?",
  "prac.flash_adc": "Que ADC compara o input a todos os thresholds em um passo?",
  "prac.ds_adc": "Que ADC faz oversample e noise-shape antes da decimação digital?",
  "prac.cs_dac": "Que DAC desvia fontes de corrente unitárias entre saídas complementares?",
  "prac.bandgap": "Que referência cancela termos PTAT e CTAT perto de 1.2 V?",
  "prac.diff_pair":
    "Que estágio de entrada converte uma tensão diferencial usando uma tail current?",
  "prac.swcap": "Que estilo de circuito usa switches MOS e caps para razões precisas?",
  "prac.pipe_adc": "Que ADC cascateia estágios de baixa resolução com amplificação de residue?",
  "prac.lock_det": "Que monitor declara um PLL locked ou sobe um unlock interrupt?",
  "prac.osr": "Que razão entre sampling rate e Nyquist define headroom de SNR no delta-sigma?",
  "prac.ktc": "Que variância de ruído limita a tensão amostrada num capacitor?",
  "prac.dropout": "Que VIN−VOUT mínimo um LDO deve manter para ficar em regulation?",
  "prac.thermo_enc": "Que código de um flash ADC precisa ser convertido para binary?",
  "hold.path.demorg02":
    "HELD-OUT (De Morgan duals): bubble-push NAND/NOR networks. Cite um ganho all-NAND synthesis, e uma razão de dualizing SOP↔POS preserves function under complement-of-sum/product.",
  "hold.path.paull01":
    "HELD-OUT (Paull–Unger): Maximal compatible classes → minimum-state covers. Cite uma need prime-closed cover, e um when compatibility is not transitive.",
  "hold.path.mmconv01":
    "HELD-OUT (Mealy↔Moore conversion): Split Mealy edges into states holding outputs. Cite um growth state-count, e um ganho latency/registered-output timing of Moore.",
  "hold.path.setuph02":
    "HELD-OUT (setup/hold/contamination): Tclk ≥ tcq+tlogic+tsetup; thold ≤ tcd+tlogic,min. Cite um borrow useful-skew on setup, e um fix hold by delay pad not speed-up.",
  "hold.path.stack02":
    "HELD-OUT (series stacks): n series nMOS ≈ n× resistance; body effect raises |Vt|. Cite um penalty logical-effort stack, e uma razão decode/wide-AND stacks get buffered.",
  "hold.path.clkq01":
    "HELD-OUT (tCQ library arcs): Clock-to-Q is a characterized cell delay, not ideal zero. Cite um spread multi-corner tCQ, e uma razão de hold uses min tCQ while setup uses max.",
  "prac.paull": "Que procedimento monta covers de mínimo estado a partir de maximais compatíveis?",
  "prac.mm_conv": "Que conversão costuma aumentar o número de estados para registrar saídas Mealy?",
  "prac.setup_eq": "Que desigualdade limita o período mínimo de clock para setup?",
  "prac.pseudo_n": "Que família ratioed usa um load pMOS fraco contra uma rede pull-down nMOS?",
  "prac.series_stack": "Como empilhar n nMOS em série afeta aproximadamente a resistência do path?",
  "prac.rent": "Que regra empírica relaciona contagem de terminais a gates dentro de um bloco?",
  "prac.pos": "Que forma normal é um produto de somas maxterm?",
  "prac.tcq": "Que arco de célula é o delay clock-to-Q usado nas equações de STA?",
  "prac.hold_pad": "Qual é um fix comum quando um path curto falha hold time?",
  "prac.all_nand": "Por que qualquer rede Booleana pode ser mapeada só para gates NAND?",
  "prac.nontransitive": "Por que A~B e B~C podem não implicar A~C na compatibilidade de estados?",
  "prac.pi_wire":
    "Que modelo concentrado parte a capacitância do fio em torno da resistência série?",
  "hold.path.uopcache01":
    "HELD-OUT (μop/trace cache): Cache already-decoded ops or hot traces to cut frontend energy. Cite um risco capacity thrash on diverse code, e um bottleneck decode-width it relieves.",
  "hold.path.fusion01":
    "HELD-OUT (macro/micro-fusion): Fuse cmp+br or load+op into fewer μops/RS entries. Cite um ganho issue bandwidth, e um case fusion must break (exceptions/interrupts).",
  "hold.path.tage02":
    "HELD-OUT (TAGE/indirect): Geometric history lengths + tagged tables; iBTB/ITTAGE para targets. Cite um allocate cold-tag miss, e uma specialization RAS para returns.",
  "hold.path.scoreb01":
    "HELD-OUT (scoreboard vs Tomasulo): Track WAW/WAR without renaming vs full tag rename. Cite um limit in-order issue of classic scoreboard, e um papel CDB broadcast in Tomasulo.",
  "hold.path.fgmt01":
    "HELD-OUT (fine/coarse MT): Switch threads every cycle vs on long stall. Cite um hide pipeline bubble, e uma razão de SMT needs more rename/ROB ports than FGMT.",
  "hold.path.indir01":
    "HELD-OUT (indirect branches): Targets vary (vtables/switch). Cite uma need iBTB multiple-target capacity, e uma razão de returns deserve a dedicated RAS.",
  "hold.path.robretire01":
    "HELD-OUT (ROB retire): In-order commit restores precise state; frees physical regs. Cite um block-on-head oldest unready, e um drain store buffer at retire.",
  "hold.path.stridev01":
    "HELD-OUT (stride value pred): Last value + delta predicts next. Cite um ganho loop induction, e uma razão de context/history predictors beat pure last-value on irregular codes.",
  "prac.macro_fuse": "Que fusão pode combinar um compare e um branch num issue slot?",
  "prac.fgmt": "Que multithreading troca threads a cada ciclo para esconder short stalls?",
  "prac.ibtb": "Que variante de BTB rastreia múltiplos targets para indirect branches?",
  "prac.decode_w":
    "Por que o decode x86 de length variável costuma ser mais estreito que o fetch RISC?",
  "prac.stride_val": "Que value predictor simples soma um delta aprendido ao last value?",
  "prac.ras_ret": "Que estrutura prediz return addresses de subroutine melhor que um BTB genérico?",
  "prac.trace_c": "Que cache guarda sequências dinamicamente montadas de basic blocks?",
  "prac.cgmt": "Que multithreading só troca em eventos de longa latência como misses?",
  "hold.path.sevenseg01":
    "HELD-OUT (7-seg / BCD): Map digit nibbles to segment patterns; time-mux digits. Cite um blanking/leading-zero suppress, e uma razão POV persistence para digit scan.",
  "hold.path.keypad01":
    "HELD-OUT (keypad matrix): Drive rows, sense columns; debounce + scan. Cite uma need ghosting/diode on multi-key, e uma queue rollover para multi-press.",
  "hold.path.rotary01":
    "HELD-OUT (rotary encoder): Quadrature A/B Gray edges encode direction. Cite um decode 4× on both edges, e uma razão de Gray beats binary on mechanical bounce.",
  "hold.path.i2s01b":
    "HELD-OUT (I²S/audio): BCLK/LRCLK/SDATA; left/right framed samples. Cite um clocking master vs slave, e uma razão de sample FIFO absorbs jitter between domains.",
  "hold.path.mipi01b":
    "HELD-OUT (MIPI CSI/DSI): Packetized lanes com HS/LP modes para camera/display. Cite um uso D-PHY so-term HS, e um escape LP para control when link is idle.",
  "hold.path.eq01":
    "HELD-OUT (SerDes EQ): TX pre-emphasis + RX CTLE/DFE open the eye. Cite um loss channel vs frequency, e um loop adaptation locking EQ taps.",
  "hold.path.barrel01":
    "HELD-OUT (barrel shifter): Log-depth mux stages para n-bit rotates/shifts. Cite um right-shift arithmetic vs logical, e um trick funnel-shifter double-width.",
  "hold.path.muxlogic01":
    "HELD-OUT (mux logic): Shannon expand f as MUX(x, f_x, f_x'). Cite um isomorphism BDD node, e um ganho area mapping irregular SOP to MUX trees on FPGAs.",
  "hold.path.lvds01b":
    "HELD-OUT (LVDS): Low-swing differential pairs reject common-mode noise. Cite uma need 100Ω termination, e uma razão de single-ended CMOS fails long cables.",
  "hold.path.pwm_aud01":
    "HELD-OUT (PWM audio / class-D): High-rate duty encodes sample; LC filters recover. Cite um noise quantization vs rate, e uma need click-pop para soft start/stop.",
  "prac.seven_seg": "Que display mapeia um dígito BCD para sete segmentos acesos?",
  "prac.keypad": "Como um keypad N×M costuma ser varrido em hardware de lab digital?",
  "prac.rotary": "Que sinais Gray de duas fases reportam a direção de um rotary encoder?",
  "prac.preemp": "Que equalização de TX reforça o conteúdo de alta frequência antes do canal?",
  "prac.barrel":
    "Que rede de mux em profundidade log realiza shifts/rotates arbitrários de n bits?",
  "prac.lvds": "Que padrão diferencial de baixo swing rejeita ruído common-mode em cabos?",
  "prac.pwm_audio": "Como PWM de alta taxa mais um filtro LC aproxima um sample de áudio?",
  "prac.digit_mux": "Por que displays 7-seg multi-dígito costumam ser time-multiplexed?",
  "prac.ghost_key": "Que artefato de keypad aparece quando três teclas fecham sem diodos?",
  "hold.path.xorcan01":
    "HELD-OUT (XOR canonical / ANF): Unique XOR-of-AND monomials over GF(2). Cite um link positive Davio expansion, e um read-off crypto S-box algebraic degree.",
  "hold.path.timediag01":
    "HELD-OUT (timing diagrams): Draw clk, D, Q com tsetup/thold/tcq windows. Cite uma region metastability X if D changes in the window, e uma arrow contamination para hold.",
  "hold.path.triabs01":
    "HELD-OUT (bus abstraction): Only one strong driver; others Z; keeper holds. Cite uma need enable-one-hot decode, e um X when two enables overlap.",
  "hold.path.asyncpat01":
    "HELD-OUT (async pattern rules): Single-input-change; avoid critical races; cover essential hazards. Cite uma assumption SIC, e um sketch d-trio essential hazard condition.",
  "hold.path.seqdet02":
    "HELD-OUT (overlapping 1101 detector): Self-overlap forces extra arcs de accept. Cite um reuse suffix=prefix, e um state Moore extra vs Mealy early out.",
  "hold.path.inputcap01":
    "HELD-OUT (pin capacitance): Cin loads the previous stage; Cout+wire is the load. Cite uma ideia logical effort g = Cin_ref ratio, e uma razão de upsizing helps receivers but hurts drivers upstream.",
  "hold.path.aocv02":
    "HELD-OUT (AOCV/POCV depth): Derates ease on deep paths; parametric models add random var. Cite uma ideia path-depth binning, e um credit CRPR on shared clock path.",
  "hold.path.nldm01":
    "HELD-OUT (NLDM vs CCS): Nonlinear delay model tables vs current-source models. Cite um ganho CCS accuracy on complex receivers, e uma razão de SI needs more than pure NLDM.",
  "prac.techmap": "Que passo de síntese cobre a rede Booleana com cells/LUTs de library?",
  "prac.anf_deg": "O que é o grau algébrico de um polinômio ANF?",
  "prac.time_diag":
    "Quais três números de timing aparecem como janelas em torno da borda de um flop no diagrama?",
  "prac.bus_en": "Por que enables de bus tri-state devem ser one-hot no nível de protocolo?",
  "prac.sic": "Que assunção de design async permite só um input mudar de cada vez?",
  "prac.overlap1101": "Para o padrão 1101, o que um detector overlapping reutiliza após um match?",
  "prac.drive_x": "O que os labels X1/X4/X16 costumam significar numa library stdcell?",
  "prac.cin": "Que propriedade de pino carrega o estágio lógico anterior numa cell library?",
  "prac.ccs": "Que modelo Liberty usa current sources em vez de tabelas NLDM puras?",
  "prac.essential_prime": "Que prime implicant é o único a cobrir algum minterm do onset?",
  "prac.lvt_hvt": "Que sabor de VT é tipicamente mais rápido mas mais leaky numa library multi-VT?",
  "prac.meta_window": "O que pode aparecer em Q se D transiciona dentro da janela setup/hold?",
  "hold.path.coverpt01":
    "HELD-OUT (covergroup/coverpoint): Sample bins of interesting values/transitions; crosses multiply axes. Cite um uso illegal_bins, e um feedback coverage hole into constrained random.",
  "hold.path.crv02":
    "HELD-OUT (constrained random): rand/randc + constraints; solve before order. Cite um uso dist weight, e uma razão de over-constraint causes solver fail / narrow stimulus.",
  "hold.path.clocking01":
    "HELD-OUT (clocking block): Sample/drive skew relative to a clocking event. Cite uma reduction testbench race, e um uso ## cycle delay in sequences.",
  "hold.path.vif01":
    "HELD-OUT (virtual interface): Class TB handle to a static interface instance. Cite uma razão de classes can't port-connect like modules, e um fail null-vif debug.",
  "hold.path.fork01":
    "HELD-OUT (fork-join*): join waits all; join_any first; join_none background. Cite um cleanup disable fork, e um uso wait fork barrier.",
  "hold.path.mailbox01":
    "HELD-OUT (mailbox/semaphore): Thread-safe queue and mutual exclusion para TB. Cite um put bounded mailbox blocking, e um key semaphore para shared resource.",
  "hold.path.dpi01":
    "HELD-OUT (DPI-C): Import/export C functions beside SV. Cite uma restriction pure function, e um care open-array / string marshaling.",
  "hold.path.scoreb02":
    "HELD-OUT (TB scoreboard): Predict expected vs monitor observed; TLM analysis exports. Cite uma queue in-order vs OOOcompare, e uma razão de end-of-test must drain predictors.",
  "hold.path.phase01":
    "HELD-OUT (UVM phases): build/connect/run/extract/check/report ordered. Cite um mechanism objection to extend run, e um risk phase jump rarity.",
  "hold.path.auto01":
    "HELD-OUT (automatic vs static): Per-call locals vs shared static lifetime in tasks/functions. Cite uma need re-entrant TB task, e um bug static when forking the same task.",
  "hold.path.event01":
    "HELD-OUT (SV events): -> trigger; @ wait; wait(ev.triggered). Cite um race if trigger before wait without triggered, e um uso event to sync TB threads.",
  "prac.coverpoint": "Que construct de functional coverage amostra bins de um sinal ou expressão?",
  "prac.randc": "Que sabor random SV cicla sem reposição até esgotar o conjunto?",
  "prac.clocking": "Que bloco SV define sample/drive skew do testbench versus um clock?",
  "prac.vif":
    "Que tipo de handle deixa um class testbench falar com uma instance de interface do DUT?",
  "prac.join_any": "Que variante de fork join retorna quando a primeira child thread termina?",
  "prac.mailbox": "Que objeto IPC SV é uma transaction queue thread-safe para testbenches?",
  "prac.dpi": "Que interface importa e exporta funções C ao lado de SystemVerilog?",
  "prac.tb_score":
    "Que component de TB compara expected values preditos ao tráfego monitorado do DUT?",
  "prac.objection":
    "Que mecanismo UVM mantém a run phase viva até todos os participants darem drop?",
  "prac.automatic": "Que lifetime de task/function dá a cada invocação seus próprios locals?",
  "prac.sv_event": "Que objeto SV é triggered com -> e waited com @ ou .triggered?",
  "prac.factory": "Que facility UVM faz override de tipos de component/object por nome no build?",
  "prac.semaphore": "Que objeto sync SV concede um número limitado de keys para exclusão mútua?",
  "hold.path.entropy01":
    "HELD-OUT (Shannon entropy): H(X)=−Σ p log p bits of uncertainty. Cite um fair-coin H=1 bit, e uma mutual information I(X;Y)=H(X)−H(X|Y) as shared surprise.",
  "hold.path.capacity01":
    "HELD-OUT (channel capacity): C = max I(X;Y) reliable rate. Cite um sketch BSC capacity (1−H(p)), e uma razão de practical codes aim near but below C.",
  "hold.path.huffman01":
    "HELD-OUT (Huffman coding): Greedy merge rarest symbols into a prefix code. Cite uma need Kraft inequality / prefix-free, e um when arithmetic coding beats Huffman on skewed streams.",
  "hold.path.landauer01":
    "HELD-OUT (Landauer limit): Erasing 1 bit costs ≥ kT ln2 energy in irreversible logic. Cite uma razão de CMOS still far above kT, e uma direction reversible/adiabatic research.",
  "hold.path.toffoli01":
    "HELD-OUT (Toffoli/Fredkin): Reversible universal gates (CCNOT / controlled-swap). Cite uma need garbage/ancilla management, e um trick Bennett uncompute to clean ancilla.",
  "hold.path.qubit01":
    "HELD-OUT (qubit/Bloch): State α|0⟩+β|1⟩ on the Bloch sphere; measure collapses. Cite uma superposition vs classical mix, e um obstacle no-cloning to copy-and-backup.",
  "hold.path.cnot01":
    "HELD-OUT (CNOT/Bell): Controlled-NOT entangles; H then CNOT makes Bell pairs. Cite um uso EPR correlation, e uma razão de local ops can't signal faster than light.",
  "hold.path.teleport01":
    "HELD-OUT (teleportation): Consume Bell pair + 2 classical bits to move a qubit. Cite uma razão de pre-shared entanglement is required, e uma intuition measurement destroy-and-rebuild.",
  "hold.path.surface01":
    "HELD-OUT (surface/stabilizer codes): Lattice stabilizers detect errors without revealing data. Cite uma ideia threshold error-rate, e uma need magic-state distillation beyond Clifford gates.",
  "hold.path.hambound01":
    "HELD-OUT (Hamming/sphere-packing bound): Packing radius-t balls limits code size. Cite um Hamming code meeting the bound (perfect), e uma intuition Singleton/MDS (d ≤ n−k+1).",
  "hold.path.adiabatic01":
    "HELD-OUT (adiabatic switching): Slow ramps recycle charge; energy ~CV²(RC/T). Cite um trade speed vs energy, e uma razão de fully adiabatic is hard in general CMOS SoCs.",
  "hold.path.nisq01":
    "HELD-OUT (NISQ era): Noisy intermediate-scale quantum — few qubits, no full FT. Cite um loop variational hybrid classical-quantum, e um limit decoherence/depth.",
  "prac.entropy": "O que a entropia de Shannon H(X) quantifica sobre uma variável aleatória?",
  "prac.capacity": "Que taxa máxima de comunicação confiável o channel capacity nomeia?",
  "prac.huffman":
    "Que algoritmo guloso monta um prefix code ótimo a partir de frequências de símbolos?",
  "prac.landauer": "Que lower bound termodinâmico se aplica à apagamento irreversível de 1 bit?",
  "prac.toffoli":
    "Que gate reversível de 3 bits é CCNOT e universal para lógica clássica reversível?",
  "prac.qubit": "Que objeto de duas amplitudes generaliza um bit clássico na esfera de Bloch?",
  "prac.cnot": "Que gate de dois qubits flipa o target quando o control é |1⟩?",
  "prac.teleport": "Que protocolo move um qubit usando um Bell pair e dois bits clássicos?",
  "prac.surface": "Que código topológico usa stabilizers em lattice para qubits fault-tolerant?",
  "prac.ham_bound": "Que argumento de sphere-packing limita quantos codewords corrigem t erros?",
  "prac.adiabatic":
    "Que estilo de switching faz ramp lento das supplies para reciclar energia de carga?",
  "prac.nisq":
    "Que era descreve devices quânticos ruidosos pequenos demais para full fault tolerance?",
  "prac.mutual_info": "Que quantidade I(X;Y) mede informação compartilhada entre X e Y?",
  "prac.no_clone": "Por que um estado quântico desconhecido não pode ser copiado perfeitamente?",
  "prac.bennett": "Que truque de uncompute limpa garbage de ancilla em circuitos reversíveis?",
  "prac.mds": "Que códigos que encontram o Singleton bound satisfazem d = n−k+1?",
  "hold.path.qmclus01":
    "HELD-OUT (Quine–McCluskey): Tabular prime-implicant generation then covering. Cite uma razão de scales poorly vs espresso, e um step Petrick/exact cover after PI table.",
  "hold.path.stathaz01":
    "HELD-OUT (static-1 hazard): Momentary 0 while function stays 1 de single input change. Cite um fix consensus term cover, e uma razão de K-map adjacency must include that implicant.",
  "hold.path.mullerc01":
    "HELD-OUT (Muller C-element): Output switches only when all inputs agree; holds otherwise. Cite um uso async pipeline join, e uma intuition majority/hysteresis.",
  "hold.path.ncl01":
    "HELD-OUT (NCL / dual-rail NULL): DATA and NULL wavefronts; completion detection. Cite um appeal DI delay-insensitive, e um cost wire/area vs sync CMOS.",
  "hold.path.eulerpath01":
    "HELD-OUT (Euler path layout): Find dual Euler paths in pull-up/pull-down graphs to share diffusion. Cite um benefit unbroken diffusion strip, e um when no common Euler path forces breaks/area.",
  "hold.path.drcpex01":
    "HELD-OUT (DRC/LVS/PEX): Geometry rules, schematic netlist match, then parasitic extract. Cite uma class LVS short/open, e uma razão de timing signoff needs PEX RC not just ideal nets.",
  "prac.qm": "Que método tabular enumera prime implicants antes de um passo de covering?",
  "prac.static_haz":
    "Que hazard é um glitch momentâneo enquanto o valor estável da função não muda?",
  "prac.ess_haz":
    "Que hazard de FSM async permanece mesmo com lógica combinacional livre de hazards?",
  "prac.ncl": "Que estilo async dual-rail alterna wavefronts DATA e NULL com completion?",
  "prac.stick": "Que sketch abstrato de camadas coloridas precede a geometria CMOS detalhada?",
  "prac.lambda_rule": "Que unidade Mead–Conway escala as design rules clássicas de MOS?",
  "prac.pex": "Que passo de extraction puxa parasitics R/C da geometria para timing?",
  "prac.completion":
    "Que detector async afirma quando uma palavra dual-rail está fully DATA ou fully NULL?",
  "hold.path.restdiv01":
    "HELD-OUT (restoring vs non-restoring div): Trial subtract; restore if negative, or keep running remainder com signed steps. Cite um difference mux/cycle cost, e uma razão de SRT adds quotient digit speculation.",
  "hold.path.fpfma01":
    "HELD-OUT (FMA): Single-rounding a*b+c. Cite um win error-bound vs separate mul-add, e uma razão de intermediate product width matters before add.",
  "hold.path.fpround01":
    "HELD-OUT (IEEE rounding): RNE default; RTZ/RUp/RDn/RMM modes. Cite uma triad guard/round/sticky, e uma rule tie-to-even on exact midpoint.",
  "hold.path.qformat01":
    "HELD-OUT (Q-format fixed-point): Qm.n has m integer and n fractional bits. Cite um mul bit-growth then rescale, e uma policy saturate-vs-wrap on overflow.",
  "hold.path.funnel01":
    "HELD-OUT (funnel/barrel shifter): Concatenate two words and extract a window; barrel rotates/shifts in log stages. Cite um uso multi-precision shift, e uma depth mux-tree vs shift amount bits.",
  "hold.path.lfsrhw01":
    "HELD-OUT (LFSR/PRBS HW): Linear feedback shift register; maximal taps de primitive polynomials. Cite um uso BIST/signature, e um care lock-up all-zero state (XNOR form).",
  "hold.path.rns02":
    "HELD-OUT (residue number system): Parallel mod-mi channels; CRT reconstructs. Cite um win mul/add speed without carry, e uma hardness comparison/division.",
  "prac.restoring":
    "Que algoritmo de divisão restaura o remainder após um trial subtract que falha?",
  "prac.goldschmidt":
    "Que divisão iterativa multiplica numerador e denominador em direção ao reciproco 1?",
  "prac.sticky": "Que rounding bit é o OR de todos os bits deslocados além do round bit?",
  "prac.qformat": "Que notação fixed-point Qm.n nomeia larguras inteira e fracionária?",
  "prac.clz": "Que bit op conta zeros antes do primeiro 1 a partir do MSB?",
  "prac.popcount": "Que bit op conta o número de bits 1 em uma palavra?",
  "prac.lfsr": "Que shift register usa taps XOR/XNOR de um polinômio primitivo?",
  "prac.crt": "Que teorema reconstrói um inteiro a partir de seus resíduos mod moduli coprimos?",
  "prac.ftz": "Que modo FP faz flush de resultados tiny para zero em vez de produzir subnormais?",
  "hold.path.falsesh01":
    "HELD-OUT (false sharing): Distinct variables on one cache line thrash ownership. Cite um fix padding/align, e um contrast true-sharing where the same word is actually contested.",
  "hold.path.pso01":
    "HELD-OUT (TSO/PSO/RMO spectrum): TSO allows store→load reorder; PSO also store→store; RMO freer. Cite uma fence needed when porting TSO assumptions to RMO, e um role store buffer.",
  "hold.path.lockfree01":
    "HELD-OUT (lock-free vs wait-free): Some thread makes progress; wait-free bounds every thread. Cite um pattern CAS loop retry, e um hazard ABA com tagged pointers/hazard pointers/RCU.",
  "hold.path.rcu01":
    "HELD-OUT (RCU): Readers run lockless; writers wait para um grace period after publish. Cite uma idea quiescent-state detection, e um risk use-after-free if reclaim is too early.",
  "hold.path.cow01b":
    "HELD-OUT (copy-on-write): Map shared read-only; fault+copy on first write. Cite um win fork speed, e uma need map-count / dirty-bit bookkeeping.",
  "hold.path.msiirq01":
    "HELD-OUT (MSI/MSI-X): Device writes a message to signal IRQ instead of a dedicated wire. Cite um win vector-table scale, e uma interaction IOMMU/ATS invalidation on DMA.",
  "hold.path.apic01":
    "HELD-OUT (APIC/GIC): Local + I/O interrupt controllers; IPIs between cores. Cite um uso affinity/routing, e um care nested/virtualized IRQ injection.",
  "prac.release": "Que ordem atômica publica writes anteriores para um acquire sincronizante?",
  "prac.lock_free":
    "Que garantia de progresso diz que alguma thread completa em passos limitados no sistema?",
  "prac.rcu":
    "Que estilo de sync deixa readers rodarem lockless até o grace period do writer acabar?",
  "prac.tlbi": "Que operação invalida traduções stale em CPUs remotos após mudança de PTE?",
  "prac.msi": "Que estilo de interrupt sinaliza IRQs escrevendo uma message em vez de um fio?",
  "prac.apic": "Que par de controllers x86 trata IRQs locais e inter-processor interrupts?",
  "prac.snoop":
    "Que método de bus deixa cada cache observar e filtrar transactions compartilhadas?",
  "prac.seq_cst":
    "Que ordem atômica user-facing mais forte aparece como um único interleaving global?",
  "hold.path.mlsynth01":
    "HELD-OUT (multi-level synthesis): Factor/share common subexpressions beyond two-level SOP. Cite uma distinction algebraic vs Boolean division, e uma intuition kernel/cokernel extraction.",
  "hold.path.abcflow01":
    "HELD-OUT (ABC-style script): rewrite/refactor/balance/resub/fraig passes on AIGs. Cite um trade area-delay per pass family, e uma razão de scripts are iterated not single-shot.",
  "hold.path.cutmap01":
    "HELD-OUT (cut enumeration / LUT map): K-feasible cuts cover the AIG into k-LUTs. Cite uma choice priority-cut depth vs area, e um follow-on FPGA packing/BLE cluster.",
  "hold.path.retimer01":
    "HELD-OUT (retiming): Move registers across combo logic to cut critical path without changing function. Cite uma constraint lag/lead, e um hazard initial-state / reset retiming.",
  "hold.path.miter01":
    "HELD-OUT (miter / CEC): XOR corresponding outputs of two circuits; SAT/BDD proves constant-0. Cite um speedup fraiging/SAT-sweeping, e um counterexample as distinguishing input.",
  "hold.path.pdr02":
    "HELD-OUT (IC3/PDR): Incremental inductive clauses over frames; relative induction. Cite um blocking cube of bad states, e uma razão de often scales past pure BMC para safety.",
  "hold.path.shannonx01":
    "HELD-OUT (Shannon expansion): f = x·f_x + x'·f_x'. Cite um BDD node as expansion, e um uso mux-based decomposition in synthesis.",
  "hold.path.factshare01":
    "HELD-OUT (factorization/sharing): Extract common cubes/kernels to cut literal count. Cite uma view rectangle-cover of cube-literal matrix, e um when sharing hurts depth.",
  "hold.path.satsweep01":
    "HELD-OUT (SAT sweeping / FRAIG): Merge nodes proven equivalent under simulation+SAT. Cite uma class candidate de random sim, e uma razão de CEC miters shrink dramatically after sweep.",
  "hold.path.treecov01":
    "HELD-OUT (tree-cover techmap): Dynamic program best matches on subject trees/DAGs. Cite um match library pattern, e um trade DAG mapping sharing vs tree duplication.",
  "prac.ml_synth":
    "Que estilo de synthesis fatia lógica compartilhada além de covers SOP de dois níveis?",
  "prac.abc_rewrite": "Que pass estilo ABC troca subgraphs AIG por equivalentes menores?",
  "prac.kcut": "Que enumeração acha cuts k-feasible para technology mapping em LUT?",
  "prac.retimer": "Que transform move registradores pela lógica para encurtar o critical path?",
  "prac.miter": "Que construção faz XOR das saídas de dois circuitos para checar equivalência?",
  "prac.kernel": "Que divisor primário cube-free é extraído no factoring multi-level?",
  "prac.fraig": "Que sweeping de AIG mescla nós provados iguais por sim+SAT?",
  "prac.tree_cover": "Que techmap DP cobre uma subject tree com padrões de library?",
  "prac.mig": "Que IR majority-inverter graph mira lógica baseada em majority?",
  "prac.balance": "Que pass AIG reduz profundidade lógica reestruturando árvores AND?",
  "prac.cec": "Que tarefa de verification prova que dois netlists implementam a mesma função?",
  "hold.path.impchart01":
    "HELD-OUT (implication chart): Mark state-pair compatibility; propagate incompatibilities. Cite um merger-graph clique = maximally compatible class, e um when incompletely specified machines allow extra merges.",
  "hold.path.stateasg01":
    "HELD-OUT (state assignment): Binary vs one-hot vs Gray adjacency. Cite um trade next-state logic cost, e um benefit async-adjacent Gray reducing bit flips.",
  "hold.path.asmhlsm01":
    "HELD-OUT (ASM / HLSM): Algorithmic state machine boxes link control to datapath ops. Cite um rectangular state vs diamond decision vs oval conditional output, e uma razão de HLSM beats flat gate soup para RTL.",
  "hold.path.ychart01":
    "HELD-OUT (Gajski–Kuhn Y-chart): Behavior/structure/physical × abstraction levels. Cite um path vertical refinement, e uma razão de skipping levels causes integration pain.",
  "hold.path.hazards01":
    "HELD-OUT (pipeline hazards): Structural (resource), data (RAW/WAR/WAW), control (branch). Cite um path forwarding that kills a RAW bubble, e um stall when forward can't help (load-use).",
  "hold.path.sscalar01":
    "HELD-OUT (superscalar): Multiple issue/execute/commit per cycle. Cite um limit dependency on IPC, e um bottleneck frontend fetch/decode bandwidth.",
  "hold.path.datapath01":
    "HELD-OUT (datapath+control split): Shared ALU/regfile/mem ports steered by control. Cite um example bus/mux steering, e uma razão de timing closure cares about control arrival vs datapath.",
  "hold.path.onehot02b":
    "HELD-OUT (one-hot deep dive): N FFs para N states; next-state often simple OR of arcs. Cite uma need illegal multi-hot recovery, e um win area on FPGAs com abundant FFs.",
  "prac.imp_chart": "Que tabela marca compatibilidade pairwise de estados para minimização?",
  "prac.asm":
    "Que tipo de chart usa caixas de state, decision e conditional-output para controle RTL?",
  "prac.y_chart":
    "Que diagrama Gajski–Kuhn cruza behavior/structure/physical com níveis de abstração?",
  "prac.superscalar": "Que pipeline emite mais de uma instrução por ciclo?",
  "prac.one_hot": "Que encoding usa um flip-flop por estado com ORs simples de next-state?",
  "prac.structural_haz": "Que hazard é um conflito de recurso como uma porta de mem para IF e MEM?",
  "hold.path.vtcnm01":
    "HELD-OUT (VTC / noise margins): Plot Vout vs Vin; NML=VIL−VOLmin, NMH=VOHmin−VIH. Cite uma definition unity-gain point of VIL/VIH, e uma razão de restoring logic needs gain >1 in transition.",
  "hold.path.logeff01":
    "HELD-OUT (logical effort): g = in-cap ratio vs inverter driving same current; h = Cout/Cin; GHBP path effort. Cite um sketch stage effort ρ≈4 optimum, e um term parasitic p delay.",
  "hold.path.gatesize01":
    "HELD-OUT (progressive sizing): Upsize along a path by ~ρ each stage; taper off-path. Cite um care inverted ladder / side-load, e um growth diffusion capacitance com width.",
  "hold.path.elmorew01":
    "HELD-OUT (Elmore / wire RC): τ ≈ Σ Ri · Cdownstream; repeaters restore edges. Cite um sketch sqrt(RC) optimal-repeater spacing, e um when inductance / transmission-line effects appear.",
  "hold.path.millerc01":
    "HELD-OUT (Miller / diffusion C): Cgd amplified by gain during switch; diffusion sidewall/bottom caps. Cite uma razão de input cap depends on activity, e um layout finger/split to cut parasitics.",
  "hold.path.velsat01":
    "HELD-OUT (velocity sat / CLM): Carriers saturate; Id no longer ∝ (Vgs−Vth)² long-channel. Cite um slope channel-length modulation Early-like output, e uma razão de short L hurts output resistance.",
  "hold.path.tpdcont01":
    "HELD-OUT (tpd vs tcd): Propagation max delay para setup; contamination min delay para hold. Cite uma razão de slow corner hits setup, e uma razão de fast/min-delay paths fail hold.",
  "prac.log_effort":
    "Que g adimensional compara a cap de entrada de um gate a um inversor de mesmo drive?",
  "prac.elec_effort": "Que razão h = Cout/Cin é o electrical effort de um estágio?",
  "prac.repeater": "Que gate inserido quebra fios longos para restaurar slew e cortar delay RC?",
  "prac.subth_leak": "Que corrente off-state flui exponentialmente com Vgs abaixo do threshold?",
  "prac.tpd": "Que número de max path delay é usado em checks de setup timing?",
  "prac.tcd": "Que número de min path delay é usado em checks de hold timing?",
  "hold.path.twos01":
    "HELD-OUT (2's complement): Negate by invert+1; range −2^(n−1)…2^(n−1)−1. Cite uma razão de adders need no separate subtractor, e uma distinction overflow vs carry on signed add.",
  "hold.path.grayj01":
    "HELD-OUT (Gray / Johnson / ring): Unit-distance Gray; Johnson twisted ring; one-hot ring. Cite um uso rotary-encoder of Gray, e uma need illegal-state recovery on counters.",
  "hold.path.biasbcd01":
    "HELD-OUT (excess/bias & BCD): Biased exponents para FP compare-as-int; BCD packs decimal digits. Cite um sketch bias = 2^(k−1)−1, e uma razão de BCD wastes codes vs pure binary.",
  "hold.path.boolax01":
    "HELD-OUT (Boolean axioms): Idempotent, involution, absorption, duality. Cite um dual of AND/OR form, e um uso consensus theorem covering a static hazard.",
  "hold.path.nandnor01":
    "HELD-OUT (universal NAND/NOR): Any Boolean fn de only NAND or only NOR. Cite um rewrite DeMorgan bubble-push, e um win AOI/OAI compound-gate area in CMOS.",
  "hold.path.tgpass01":
    "HELD-OUT (TG / pass transistor): Full TG passes both levels; nMOS pass weak-1. Cite uma need threshold drop restoration, e um risk charge-sharing on dynamic nodes.",
  "hold.path.domino01b":
    "HELD-OUT (domino / NP-domino): Precharge then evaluate; footed nMOS tree + keeper. Cite uma limitation monotonic non-inverting, e uma idea zipper/NP dual-rail footless variant.",
  "hold.path.complex01":
    "HELD-OUT (complex CMOS AOI/OAI): Series-parallel PUN/PDN duals. Cite um goal Euler-path diffusion share, e um limit stack-height / body-effect speed.",
  "hold.path.paritycrc01":
    "HELD-OUT (parity / CRC poly): Even/odd parity; CRC as poly mod over GF(2). Cite um limit single-bit detect of parity, e um degree generator-polynomial vs burst detect.",
  "hold.path.onescomp01":
    "HELD-OUT (1's complement / sign-mag): Two zeros; end-around carry. Cite uma razão de 2's won para HW add, e uma simplicity sign-magnitude compare vs arithmetic pain.",
  "prac.twos": "Que encoding com sinal nega com invert bitwise mais um?",
  "prac.ones": "Que encoding com sinal tem dois zeros e usa end-around carry?",
  "prac.gray": "Que código muda apenas um bit entre valores sucessivos?",
  "prac.bias": "Que encoding excess desloca expoentes para FP comparar como inteiros?",
  "prac.bcd": "Que encoding guarda cada dígito decimal no seu próprio nibble de 4 bits?",
  "prac.involution": "Que lei diz que o complemento duplo devolve a variável original?",
  "prac.universal_nand": "Por que qualquer função Booleana pode ser montada só com NANDs?",
  "hold.path.cmpalu01":
    "HELD-OUT (comparator / ALU slice): Magnitude via subtractor flags; ALU muxes add/logic/shift. Cite um care signed vs unsigned compare flag, e um trade barrel-shift vs iterative shift area.",
  "hold.path.sramcell01":
    "HELD-OUT (6T SRAM): Cross-coupled inverters + access nMOS; SNM read/write margins. Cite um role bitline precharge + sense amp, e uns knobs cell ratio / pull-up ratio sizing.",
  "hold.path.dramcell01":
    "HELD-OUT (1T1C DRAM): Capacitor stores charge; destructive read needs rewrite. Cite uma reason refresh interval, e uma organization row decoder + column mux.",
  "hold.path.ddrtim01":
    "HELD-OUT (DDR timing): tRCD/tRP/tCL/tRAS chain; bank groups hide latency. Cite uma constraint command bus schedule, e um link burst length / prefetch width to data rate.",
  "hold.path.multiport01":
    "HELD-OUT (multi-port regfile): Extra ports via more bitlines/decoders or banked cells. Cite uma need 3R1W CPU RF, e uma rule area ∝ ports² rough.",
  "hold.path.eccmem01":
    "HELD-OUT (ECC DIMM / chipkill): SECDED per beat; chipkill survives device fail. Cite um sketch check-bit overhead, e um uso scrubbing against soft-error accumulation.",
  "prac.kogge": "Que adder parallel-prefix minimiza profundidade lógica com alto custo de wiring?",
  "prac.brent": "Que prefix adder reduz wiring com mais níveis lógicos que KS?",
  "prac.decoder": "Que bloco transforma um índice binário numa linha select one-hot?",
  "prac.alu": "Que unidade de datapath faz mux de add, logic e shift sob controle de opcode?",
  "prac.dram_cap": "Que elemento passivo guarda carga numa célula DRAM 1T1C?",
  "prac.tcam": "Que variante de CAM guarda bits don't-care X na match line?",
  "prac.multiport": "Que feature de register file permite ports multi-read/write simultâneos?",
  "hold.path.srjk01":
    "HELD-OUT (SR/JK/T/D): SR forbidden 11; JK toggles on 11; T is toggle; D is data. Cite um uso excitation-table para state assignment, e uma razão de D dominates synthesizable RTL.",
  "hold.path.metamtbf01":
    "HELD-OUT (metastability / MTBF): Violating setup/hold can hang Q mid-rail; τ resolution time. Cite uma idea dual-FF synchronizer, e uma sensitivity MTBF exponential to τ and clock.",
  "hold.path.cdcfifo01":
    "HELD-OUT (async FIFO / Gray ptr): Cross clocks com dual-port mem; Gray pointers cross domains. Cite um compare full/empty conservative, e uma razão de binary ptrs multi-bit-sync fail.",
  "hold.path.handshk01":
    "HELD-OUT (req/ack handshake): 4-phase return-to-zero vs 2-phase transition signaling. Cite uma assumption bundled-data timing, e uma razão de it avoids a shared clock.",
  "hold.path.arbiter01":
    "HELD-OUT (arbiters): Mutex/ME element; round-robin, fixed priority, matrix/tree. Cite um risk starvation of fixed priority, e uma need grant-release handshake.",
  "hold.path.clkskew01":
    "HELD-OUT (skew / jitter): Useful skew can help setup; hold fails on short paths + positive skew. Cite um goal clock-tree balance, e uma margin jitter in period budget.",
  "hold.path.msedge01":
    "HELD-OUT (master-slave edge): Two latches opposite phases → edge FF. Cite uma alternative pulse-triggered, e uma razão de race-through is blocked when enables don't overlap.",
  "prac.latch": "Que elemento de storage fica transparente enquanto o nível de enable está ativo?",
  "prac.edge_ff": "Que elemento de storage amostra D só na borda do clock?",
  "prac.jk_ff": "Que FF faz toggle quando J e K estão ambos assertados?",
  "prac.dual_ff": "Que cadeia de dois flops é o sincronizador CDC de 1 bit usual?",
  "prac.req_ack": "Que protocolo async de dois fios transfere ownership de um item de data?",
  "prac.clock_mux":
    "Por que muxes de clock precisam de break-before-make em vez de um mux de data simples?",
  "prac.mutex": "Que elemento async concede exatamente um de dois requests em contenção?",
  "hold.path.littleq01":
    "HELD-OUT (Little's law / queues): L = λW; utilization ρ=λ/μ. Cite um blow-up M/M/1 wait as ρ→1, e um pipeline in-flight = throughput × latency.",
  "hold.path.ilpmlp01":
    "HELD-OUT (ILP vs MLP): Instruction-level parallelism vs memory-level multi-miss overlap. Cite um limit ROB/window on ILP, e um role MSHR para MLP.",
  "hold.path.walls01":
    "HELD-OUT (memory/power/dark silicon walls): BW and energy limit scale-out of logic. Cite uma fraction dark-silicon underclocked, e um trade DVFS latency vs watts.",
  "hold.path.workspan01":
    "HELD-OUT (work-span / Brent): Tp ≥ max(T1/p, T∞); span is critical path. Cite um bound parallelism T1/T∞, e um overhead scheduling that steals efficiency.",
  "hold.path.strongweak01":
    "HELD-OUT (strong vs weak scaling): Fixed problem vs fixed work-per-rank. Cite um drop efficiency de communication in strong scale, e um when weak scale still hits BW walls.",
  "hold.path.perfcnt01":
    "HELD-OUT (perf counters / RAPL): HW events para IPC, misses, joules. Cite uma razão de counters mislead without top-down attribution, e uma metric energy/op vs pure runtime.",
  "hold.path.latencyhide01":
    "HELD-OUT (latency hiding): Prefetch, OOO, multithreading cover miss latency. Cite um caveat bandwidth still-required, e uma idea occupancy on GPUs/warps.",
  "hold.path.loadbal01":
    "HELD-OUT (load balance): Static blocks vs dynamic work-stealing. Cite um effect tail-latency straggler, e um when oversubscription hurts cache locality.",
  "hold.path.pram01":
    "HELD-OUT (PRAM / circuit depth): Ideal shared-memory parallel steps; NC vs P intuition. Cite uma rule CRCW vs EREW conflict, e uma razão de depth ≈ span in circuits.",
  "hold.path.misscost01":
    "HELD-OUT (miss cost math): AMAT = hit + miss×penalty; multilevel inclusive. Cite uma choice write-allocate vs no-write-allocate, e uma razão de compulsory/capacity/conflict split guides fixes.",
  "prac.gustafson":
    "Que visão de scaling cresce o tamanho do problema com os processadores para a serial encolher?",
  "prac.little": "Que lei diz que jobs médios no sistema equalam taxa de chegada vezes espera?",
  "prac.utilization": "Que razão ρ = λ/μ é demanda de serviço sobre capacidade?",
  "prac.mlp": "Que paralelismo mantém múltiplos memory misses em voo?",
  "prac.work_span": "Que par (work total, span de critical path) limita o tempo paralelo?",
  "prac.strong_scale": "Que scaling mantém o tamanho do problema fixo ao adicionar processadores?",
  "prac.ridge": "Que joelho do roofline é peak flops dividido por peak bandwidth?",
  "prac.work_steal": "Que balancer dinâmico deixa workers ociosos pegarem tasks de filas ocupadas?",
  "prac.pram": "Que modelo ideal de máquina paralela conta passos síncronos de shared-memory?",
  "hold.path.esspi01":
    "HELD-OUT (essential prime implicants): PIs that uniquely cover some minterm must be in every minimum cover. Cite um cyclic core needing Petrick/branching, e um don't-care that can create/remove essentials.",
  "hold.path.fpgable01":
    "HELD-OUT (FPGA BLE/CLB): LUT+FF basic logic element; carry chains and fracturable LUTs. Cite um goal packing BLE density, e um uso hard DSP/BRAM block vs soft logic.",
  "hold.path.bitstream01b":
    "HELD-OUT (bitstream / partial reconfig): SRAM cells hold LUT/route config; frames load at boot. Cite um uso partial-reconfig region, e um risk integrity/CRC on config memory.",
  "hold.path.route01":
    "HELD-OUT (global/detailed route): Gcells then track assignment + vias. Cite um fabric layer-direction preferred-direction, e um fix via pillar / antenna jump.",
  "hold.path.mptn01":
    "HELD-OUT (multi-patterning / EUV): Split dense colors LELE/SADP; EUV single-expose. Cite um conflict coloring, e uma razão de pitch still needs decomposition at advanced nodes.",
  "hold.path.cellrow01":
    "HELD-OUT (track height / fin depop): 6T/7.5T/9T libraries; remove fins to tune drive. Cite um share power-rail in a row, e uma constraint multi-height cell placement.",
  "hold.path.carrych01":
    "HELD-OUT (FPGA carry chain): Hard dedicated propagate path beats soft LUT adders. Cite um win wide-adder mapping, e um when DSP cascade beats carry logic.",
  "hold.path.multout01":
    "HELD-OUT (multi-output minimization): Share product terms across functions; espresso -Dso. Cite um when separate single-output covers win area, e um extract cube commonality.",
  "hold.path.tdplace01":
    "HELD-OUT (timing-driven PnR): Net weights de slack; iterate place-route-STA. Cite um insert hold-fix buffer after CTS, e uma razão de congestion can thrash timing closure.",
  "prac.ess_pi":
    "Que prime implicant cobre unicamente um minterm e deve ficar em todo cover mínimo?",
  "prac.pal": "Que PLD tem AND plane programável mas OR plane fixo?",
  "prac.ble": "Que átomo de FPGA tipicamente emparelha uma LUT com um flip-flop?",
  "prac.bitstream": "Que imagem binária programa LUTs e interconnect da FPGA no boot?",
  "prac.placement": "Que estágio de PnR assinala cells a rows antes do routing?",
  "prac.global_route": "Que routing grosso assinala nets a gcells antes do detalhe de track?",
  "prac.detailed_route": "Que estágio assinala tracks e vias exatos obedecendo DRC?",
  "prac.lele": "Que estilo de double-patterning usa dois passos sequenciais litho-etch?",
  "prac.track_height": "Que métrica de library conta tracks de M1 na altura de uma row de stdcell?",
  "prac.multi_out": "Que minimização compartilha product terms across several output functions?",
  "prac.timing_pnr": "Que modo de PnR pesa nets por slack para fechar setup?",
  "prac.dsp_slice": "Que bloco hard de FPGA acelera multiply-add melhor que o fabric de LUT?",
  "hold.path.axilite01":
    "HELD-OUT (AXI4-Lite vs Stream): Lite drops bursts para simple MMIO; Stream is ready/valid dataflow without addresses. Cite uma razão de Lite suits CSR banks, e um uso backpressure of TREADY/TVALID.",
  "hold.path.axich01":
    "HELD-OUT (AXI channels): AW/W/B + AR/R independent; IDs reorder. Cite um uso outstanding transaction, e um risk interconnect deadlock if responses can block requests.",
  "hold.path.serdeseq01":
    "HELD-OUT (SerDes EQ): TX FFE/pre-emphasis; RX CTLE + DFE cancel ISI. Cite um goal eye opening, e um risk adaptation loop if DFE error propagates.",
  "hold.path.linecode01":
    "HELD-OUT (8b/10b & 64b/66b): DC balance + comma sync vs low-overhead sync header + scramble. Cite um win run-length limit, e um tax bandwidth of 8b/10b (~25%).",
  "hold.path.eyejit01":
    "HELD-OUT (eye / jitter budget): UI eye height/width; RJ+DJ+PJ mask. Cite um link bathtub curve BER, e um trade SSC spreading EMI vs RX margin.",
  "hold.path.cdrpll01":
    "HELD-OUT (CDR / PLL BW): Recover clock de data edges; loop BW tracks wander vs jitter. Cite um bang-bang vs linear PD, e um trade lock-time vs jitter peaking.",
  "hold.path.fecrs01":
    "HELD-OUT (FEC / RS): Reed–Solomon on symbols corrects bursts; fire code/CRC detect. Cite um trade latency vs coding-gain on links, e uma razão de RS pairs com high-speed SerDes.",
  "hold.path.vccredit01":
    "HELD-OUT (VC / credits): Multiple logical lanes share a wire; credits track free buffers. Cite uma class protocol-level deadlock avoided by VCs, e um sizing credit-return latency.",
  "hold.path.bert01":
    "HELD-OUT (PRBS/BERT): Pseudo-random patterns stress ISI/CDR; compare TX/RX bits. Cite um uso PRBS7/31, e uma razão de synchronized checkers need slip control.",
  "hold.path.pch01":
    "HELD-OUT (port/switch alloc): NoC VC/switch allocators; separable ishii/wavefront. Cite um speedup of speculative alloc, e um trade fairness vs matching quality.",
  "prac.axi_stream": "Que perfil AXI move data com TVALID/TREADY e sem endereços?",
  "prac.bert": "Que teste compara um PRBS conhecido com o bit stream recebido?",
  "prac.rs_fec":
    "Que FEC simbólico corrige bursts de erros de símbolo em links de alta velocidade?",
  "hold.path.rvisa01":
    "HELD-OUT (RISC-V base ISA): Fixed 32-bit encodings; rd/rs1/rs2; load-store only. Cite uma razão de immutability of base ops eases decoding, e um trade compressed C extension 16-bit.",
  "hold.path.callconv01":
    "HELD-OUT (calling convention / ABI): a0–a7 args; s0–s11 callee-saved; ra/sp. Cite uma optimization leaf function, e um reuse tail-call of the current frame.",
  "hold.path.priv01":
    "HELD-OUT (privilege modes): U/S/M; traps raise privilege. Cite uma razão de user cannot CSR-write satp freely, e um restore mret/sret of pc + mode.",
  "hold.path.sv39mmu01":
    "HELD-OUT (Sv39 MMU): 3-level VPN; satp MODE+ASID+PPN. Cite umas classes page-fault cause, e um role SFENCE.VMA / ASID after PTE edits.",
  "hold.path.pmp01b":
    "HELD-OUT (PMP/PMA): Physical memory protection before/without page tables; locked entries. Cite um uso M-mode firmware isolation, e um encoding TOR/NA4/NAPOT.",
  "hold.path.lrscamo01":
    "HELD-OUT (LR/SC + AMO): Load-reserved/store-conditional; atomic fetch-and-op. Cite um care reservation-set size, e uma razão de AMO avoids LL/SC livelock windows.",
  "hold.path.rvv01b":
    "HELD-OUT (RVV vectors): vl/vtype set strip-mining; LMUL groups registers. Cite uma razão de VLMAX depends on VLEN, e uma policy tail/mask agnostic.",
  "hold.path.fencei01":
    "HELD-OUT (FENCE/FENCE.I): Order device/memory observes; I$ sync after store-to-text. Cite uma need JIT self-mod, e um pairing multi-hart IPI shootdown.",
  "hold.path.ecall01":
    "HELD-OUT (ecall path): U→S/M environment call; a7 syscall number. Cite uma razão de return uses sret not plain jump, e um marshalling argument in a0–a5.",
  "prac.callee_save": "Que registradores um callee deve restaurar antes de retornar sob a ABI?",
  "prac.ra": "Que registrador RISC-V guarda o return address de JAL/JALR?",
  "prac.m_mode": "Que modo de privilégio RISC-V mais alto roda firmware e trata M-traps?",
  "prac.s_mode": "Que modo de privilégio tipicamente roda o kernel do OS com memória virtual?",
  "prac.ecall": "Que instrução pede uma environment call/syscall de privilégio mais alto?",
  "prac.mret": "Que instrução retorna de um trap M-mode restaurando pc e mode?",
  "prac.satp": "Que CSR guarda MODE, ASID e o PPN da page-table raiz?",
  "prac.vl": "Que CSR/setting RVV limita quantos elements uma op vetorial processa?",
  "prac.fence_i": "Que fence sincroniza instruction fetch após stores em texto executável?",
  "hold.path.pelgrom01":
    "HELD-OUT (Pelgrom mismatch): σ(ΔVth) ∝ 1/√(WL); area fights random mismatch. Cite um win common-centroid layout, e uma razão de systematic gradients need interdigitation/dummies.",
  "hold.path.cmirr01":
    "HELD-OUT (current mirror / diff pair): Matched devices copy Iref; tail sets gm. Cite um error channel-length modulation, e uma razão de cascode raises output resistance.",
  "hold.path.wpe01":
    "HELD-OUT (WPE/LOD stress): Well-proximity and length-of-diffusion shift Vth/mobility. Cite um fix dummy poly/OD fill, e uma razão de matched pairs keep identical OD neighborhoods.",
  "hold.path.sigdel01":
    "HELD-OUT (ΣΔ ADC): Over-sample + noise shape; decimate. Cite um trade order vs stability, e uma razão de digital filter dominates area/power at high OSR.",
  "hold.path.mcarlo01":
    "HELD-OUT (corners / Monte Carlo): PVT corners bound global; MC samples local mismatch. Cite uma razão de FF/SS corners ≠ random mismatch, e um estimate yield de σ specs.",
  "hold.path.guard01b":
    "HELD-OUT (guard rings / substrate): Tie wells/substrate to kill latchup and noise. Cite um split analog/digital domain, e um uso Kelvin sense on power bonds.",
  "prac.pelgrom":
    "Que lei diz que o sigma de mismatch de threshold cai com 1 sobre a raiz da área do device?",
  "prac.common_cent":
    "Que layout coloca devices matched em torno de um centro de massa compartilhado?",
  "prac.current_mirr":
    "Que bloco analógico copia uma corrente de referência para um branch matched?",
  "prac.hbm": "Que modelo ESD descarrega um capacitor human-body de 100 pF por 1.5 kΩ?",
  "prac.wpe":
    "Que efeito de layout desloca Vth perto das bordas do well por scattering de implant?",
  "prac.monte_carlo":
    "Que sim estatística sorteia mismatch aleatório de device para estimar yield?",
  "prac.pipeline_adc": "Que ADC cascateia estágios coarse e amplifica o residue?",
  "prac.guard_ring": "Que anel difundido amarra substrate/well para suprimir latchup e ruído?",
  "hold.path.ltlctl01":
    "HELD-OUT (LTL vs CTL): Linear traces (□◇p) vs branching (AG EF p). Cite um uso fairness constraint, e uma razão de BMC targets LTL safety/bounded liveness well.",
  "hold.path.bisim01":
    "HELD-OUT (bisimulation / sim relation): Matching steps preserve observations; sim is one-way. Cite um uso state-space collapse, e uma razão de bisim implies trace equivalence but not vice versa.",
  "hold.path.zdd01":
    "HELD-OUT (ZDD / combinational sets): Zero-suppressed DDs excel at sparse combination sets. Cite um vs ROBDD when solutions are sparse, e um uso family algebra (union/intersect).",
  "hold.path.satenc01":
    "HELD-OUT (SAT encodings): Tseitin CNF; cardinality / at-most-k. Cite um trade auxiliary var, e uma razão de bit-blasting RTL needs careful frame constraints in BMC.",
  "hold.path.smtbv01":
    "HELD-OUT (SMT bit-vectors): Theory BV + arrays para memories; quantifier-free fragments. Cite um vs pure SAT on word ops, e um when non-linear BV gets hard.",
  "hold.path.kmap4":
    "HELD-OUT (4-var K-map): Gray-code adjacencies; wrap edges/corners. Cite uma rule octet vs quad power-of-two, e um essential PI spotted as a cell in only one group.",
  "hold.path.switchth01":
    "HELD-OUT (switching theory): Shannon expansion + Boolean rings (XOR·AND). Cite um uso ANF/algebraic normal form, e uma duality that swaps +/· and 0/1.",
  "hold.path.equiv02":
    "HELD-OUT (sequential equivalence): Match flops after reset; break at cut-points. Cite um problem signal correspondence, e um induction/SEC vs pure comb CEC.",
  "hold.path.fairness01":
    "HELD-OUT (fairness): Weak/strong fairness so enabled events occur; avoids vacuous □◇. Cite uma need arbiter liveness spec, e uma razão de unfair schedulers break ◇grant.",
  "hold.path.invariant01":
    "HELD-OUT (inductive invariants): I ∧ T ⇒ I'; I⇒¬Bad. Cite um strengthening when plain reachability fails, e um link IC3/PDR clause learning.",
  "hold.path.property01":
    "HELD-OUT (SVA assert/assume/cover): Assert must hold; assume constrains env; cover seeks witness. Cite um risk over-constraint vacuity, e um workflow cover→bug hunt.",
  "hold.path.abduce01":
    "HELD-OUT (unsat cores / interpolation): Minimal unsat subset explains conflict; interpolants cut refutations. Cite um uso debug of cores, e um sketch CEGAR/abstraction-refinement.",
  "prac.ltl": "Que lógica temporal raciocina sobre traces lineares infinitos?",
  "prac.ctl": "Que lógica temporal quantifica sobre árvores de computação com branching?",
  "prac.bisim":
    "Que equivalência casa passos para observations ficarem alinhadas nos dois sentidos?",
  "prac.zdd": "Que decision diagram suprime nós cujo hi-edge é zero para conjuntos esparsos?",
  "prac.smt_bv": "Que teoria SMT modela palavras de largura fixa e extracts?",
  "prac.kmap4": "Que mapa agrupa minterms num toro Gray-coded de 4 variáveis?",
  "prac.sec": "Que check prova que dois designs sequenciais batem após reset?",
  "prac.fairness": "Que constraint força eventos enabled a ocorrer infinitas vezes?",
  "prac.invariant": "Que conjunto indutivo fica fechado sob transitions e exclui bad states?",
  "prac.assume": "Que diretiva SVA constrange o environment em vez de checar o DUT?",
  "prac.unsat_core": "Que subset mínimo de clauses ainda prova uma fórmula insatisfazível?",
  "prac.interpolant": "Que fórmula separa A de B num par unsat A∧B para CEGAR?",
  "prac.cover_sva": "Que diretiva SVA pede à tool para achar um witness trace?",
  "path.static1_hazard":
    "Hazard static-1 no Dispositivo Vivo: nomeie o glitch momentâneo enquanto F deveria ficar 1, e o conserto de consenso/cover em SOP.",
  "path.static0_hazard":
    "Hazard static-0 no Dispositivo Vivo: como é dual do static-1, e qual intuição POS/cobertura dual remove um 1 momentâneo?",
  "path.dynamic_hazard":
    "Hazard dinâmico no Dispositivo Vivo: como uma corrida multi-caminho faz um blip 0→1→0 enquanto F estável é constante?",
  "path.tri_state_bus":
    "Barramento tri-state no Dispositivo Vivo: qual valor de quatro estados é um driver desligado, e o que dois enables opostos leem?",
  "path.open_drain_pullup":
    "Open-drain + pull-up no Dispositivo Vivo: nomeie nível idle, sink em 0, e por que a linha compartilhada é wired-AND.",
  "path.noise_fanout":
    "Margens de ruído e fanout no Dispositivo Vivo: defina NMH/NML com VOH/VIH/VIL/VOL e por que carga pode quebrar níveis legais.",
  "path.branch_predict":
    "Predição de desvio no Dispositivo Vivo: como corta CPI de hazard de controle, e o que você ainda paga num mispredict?",
  "path.majority_sop":
    "Maioria de 3 entradas no Dispositivo Vivo: nomeie o cover SOP (três produtos aos pares) e por que vota dois-de-três.",
  "path.gray_async":
    "Códigos Gray em interfaces async no Dispositivo Vivo: por que mudança de um bit vence contadores binários entre domínios de clock?",
  "path.amat_miss":
    "AMAT no Dispositivo Vivo: escreva AMAT em termos de hit time, miss rate e miss penalty — e nomeie um botão que a reduz.",
  "path.writeback_mux":
    "Writeback de ciclo único no Dispositivo Vivo: entre o que o mux WD escolhe, e qual bit de controle o dirige?",
  "path.forward_ex":
    "Forwarding EX-EX no Dispositivo Vivo: quando você pode desviar o writeback do banco de registradores, e qual hazard isso corta?",
  "path.cdc_twoflop":
    "Cruzamento de domínio de clock no Dispositivo Vivo: por que um sincronizador de dois flops reduz risco de metastab numa entrada async de 1 bit?",
  "path.contamination_hold":
    "Atraso de contaminação no Dispositivo Vivo: como t_cd (ou t_clk-q min) protege hold time num caminho curto?",
  "path.ready_valid":
    "Handshake ready/valid no Dispositivo Vivo: quando uma transferência dispara, e o que é backpressure se ready fica 0?",
  "path.handshake_stall":
    "Valid sem ready no Dispositivo Vivo: quem espera, e por que isso não é o mesmo que hazard de dados de pipeline?",
  "path.cache_tag_hit":
    "Hit de tag de cache no Dispositivo Vivo: o que deve bater além da tag, e o que é miss compulsório?",
  "path.uart_shift":
    "Link shift estilo UART no Dispositivo Vivo: nomeie framing start/stop e por que a amostragem fica longe da borda.",
  "path.cmos_complement":
    "CMOS complementar no Dispositivo Vivo: por que uma porta CMOS estática precisa de rede pull-up dual à pull-down, e que nível é briga se ambas conduzem?",
  "path.cmos_ratioed":
    "Pseudo-nMOS ratioed no Dispositivo Vivo: o que define VOL, e por que isso é mais fraco que CMOS complementar para margens de ruído?",
  "path.cmos_pass":
    "Pass-transistor / transmission gate no Dispositivo Vivo: nomeie um problema de restauração de nível de um pass nMOS só e como a transmission gate ajuda.",
  "path.bus_enable_onehot":
    "Enables de barramento compartilhado no Dispositivo Vivo: por que enables tri-state devem ser one-hot no protocolo, e qual valor de quatro estados é briga?",
  "path.single_cycle_map":
    "Datapath de ciclo único no Dispositivo Vivo: nomeie o que o PC endereça, o que a IMEM devolve, e quando o WB escreve rd — uma coisa que este mapa NÃO é vs um núcleo gate-level.",
  "path.cpi_ideal":
    "CPI ideal de ciclo único no Dispositivo Vivo: por que CPI≈1 antes dos hazards, e qual imposto quebra essa história primeiro?",
  "path.next_pc_steer":
    "Steer de Next-PC no Dispositivo Vivo: quando o caminho de branch ganha de PC+4, e qual sinal de controle nomeia essa escolha?",
  "path.code_is_structure":
    "Código-é-estrutura no Dispositivo Vivo: por que pinos se movem com a expressão, e qual checagem honesta ainda roda nas lâmpadas após elaborar?",
  "path.regfile_we":
    "Write enable do regfile no Dispositivo Vivo: quando rd atualiza, e o que deve ficar estável na janela de escrita?",
  "path.compulsory_miss":
    "Miss compulsório de cache no Dispositivo Vivo: por que a primeira referência erra mesmo com preditor perfeito de reuso, e o que preenche depois?",
  "path.mem_bit_we":
    "WE da célula de bit no Dispositivo Vivo: o que acontece com WE=0 vs WE=1, e por que isso é o átomo sob regfiles e SRAMs?",
  "path.kmap_cover":
    "Cover de K-map no Dispositivo Vivo: por que grupos maiores em potência de dois vencem, e como um don't-care amplia um cover de consenso?",
  "path.pla_and_or":
    "Planos PLA no Dispositivo Vivo: nomeie os papéis do plano AND vs plano OR, e por que SOP mapeia limpo nesse tecido.",
  "path.mux_select":
    "Mux 2:1 no Dispositivo Vivo: escreva Y em termos de produtos S,A,B, e diga por que select é controle, não dado.",
  "path.mealy_glitch":
    "Glitch de saída Mealy no Dispositivo Vivo: por que Y pode mudar no mesmo ciclo que a entrada, e quando você preferiria Moore?",
  "path.mutex_onehot":
    "Lâmpada SAFE de mutex no Dispositivo Vivo: que invariante one-hot mantém ambos grants off, e o que multi-hot significa como bug?",
  "path.setup_window":
    "Janela de setup no Dispositivo Vivo: enuncie a desigualdade com t_clk-q, t_pdmax e t_setup, e nomeie o que a viola.",
  "path.cla_vs_ripple":
    "CLA vs ripple no Dispositivo Vivo: o que generate/propagate compra versus uma cadeia ripple pura, e o que ainda limita o período de clock?",
  "path.demorgan_push":
    "De Morgan no Dispositivo Vivo: reescreva NOT(A OR B) só com AND/NOT, e nomeie por que empurrar bolhas preserva a lei nas lâmpadas.",
  "path.karnaugh_group":
    "Agrupamento Karnaugh no Dispositivo Vivo: por que grupos devem ser potência de dois e adjacentes, e como isso vira um SOP mais simples?",
  "path.branch_resolve":
    "Timing de resolve de branch no Dispositivo Vivo: quando o caminho taken é conhecido em relação ao decode, e que imposto de CPI resta num mispredict?",
  "path.branch_delay_cost":
    "Custo de delay de branch no Dispositivo Vivo: que trabalho se perde entre predizer e resolver, e como delay slot ou flush muda a história de CPI?",
  "path.hold_short_path":
    "Caminho curto de hold no Dispositivo Vivo: por que um caminho rápido demais pode corromper o próximo flop, e qual atraso (t_cd / clk-to-q min) ajuda?",
  "path.scoreboard_intro":
    "Intro de scoreboard no Dispositivo Vivo: que hazards estruturais/WAR/WAW um scoreboard rastreia que forwarding simples não remove por completo?",
  "path.tomasulo_tag":
    "Rename por tag Tomasulo no Dispositivo Vivo: como tags de reservation station removem dependência de nome WAW/WAR sem esperar o banco de registradores?",
  "path.mesi_intro":
    "Intro MESI no Dispositivo Vivo: o que Modified/Exclusive/Shared/Invalid significam para uma linha de cache, e por que writeback é preciso em Modified?",
  "path.tlb_page":
    "TLB vs page table no Dispositivo Vivo: o que um hit de TLB evita, e o que deve acontecer num miss de TLB antes do acesso ao cache de dados?",
  "path.exception_epc":
    "Exception/EPC no Dispositivo Vivo: o que é salvo para o handler retomar, e por que isso difere de um branch comum?",
  "path.set_assoc_am":
    "AMAT set-associative no Dispositivo Vivo: como tamanho de conjunto, taxa de miss e penalidade trocam frente a fully associative e direct-mapped?",
  "path.write_policy":
    "Write-through vs write-back no Dispositivo Vivo: qual precisa de dirty bit, e quando write-allocate muda o caminho de miss?",
  "path.page_fault":
    "Page fault no Dispositivo Vivo: o que o SO restaura depois de um miss de TLB andar até um PTE inválido, e por que isso é mais lento que miss de cache?",
  "path.harvard_vs_vn":
    "Harvard vs von Neumann no Dispositivo Vivo: que acesso concorrente um caminho I/D separado habilita que um barramento unificado não habilita?",
  "path.ooo_rob":
    "ROB out-of-order no Dispositivo Vivo: o que um reorder buffer comita em ordem de programa, e como isso permite exceptions precisas após execute especulativo?",
  "path.three_c_miss":
    "Misses 3C no Dispositivo Vivo: nome compulsory, capacity e conflict, e qual a set-associativity reduz mais diretamente.",
  "path.lru_replace":
    "Substituição LRU no Dispositivo Vivo: o que least-recently-used rastreia num set, e como uma política ruim infla conflict misses?",
  "path.ready_valid_bp":
    "Backpressure ready/valid no Dispositivo Vivo: quem stall quando ready está baixo, e como isso difere de dropar beats num fio simples?",
  "path.credit_flow":
    "Fluxo por crédito no Dispositivo Vivo: o que um contador de crédito representa, e por que pode evitar deadlock melhor que buffering ilimitado?",
  "path.bus_fight_x":
    "Briga de barramento X no Dispositivo Vivo: quando dois drivers forçam valores opostos, que resultado four-state você vê, e como open-drain muda a história?",
  "path.ratioed_logic":
    "Lógica ratioed no Dispositivo Vivo: por que a razão pull-up fraco / pull-down forte importa para um '0' correto, e que custo de potência estática aparece?",
  "path.tgate_pass":
    "Pass transmission-gate no Dispositivo Vivo: que níveis um TG completo passa que um pass transistor só-nMOS distorce, e por quê?",
  "path.static_discipline":
    "Disciplina estática no Dispositivo Vivo: como margens VIL/VIH e VOL/VOH mantêm uma cadeia de portas restaurando níveis lógicos válidos?",
  "path.four_state_xz":
    "Four-state X/Z no Dispositivo Vivo: o que X significa vs Z num net, e qual é briga versus silêncio sem driver?",
  "path.onehot_illegal":
    "Códigos one-hot ilegais no Dispositivo Vivo: por que uma FSM deve definir comportamento para multi-hot ou all-zero, e o que falha se não definir?",
  "path.async_gray":
    "Contadores Gray assíncronos no Dispositivo Vivo: por que Gray reduz glitches multi-bit em cruzamentos de domínio assíncronos versus binário?",
  "path.fence_order":
    "Fence / ordenação de memória no Dispositivo Vivo: o que um fence força sobre loads/stores anteriores antes de ops posteriores ficarem visíveis, e por que cores relaxed precisam disso?",
  "path.latch_infer":
    "Inferência de latch no Dispositivo Vivo: que if/case incompleto em HDL combo cria latch, e por que isso costuma ser bug num bloco combo puro?",
  "path.multicycle_cpi":
    "CPI multicycle no Dispositivo Vivo: por que o CPI médio pode passar de 1 mesmo sem hazards, e o que um passo longo de memória custa?",
  "path.isa_vs_micro":
    "ISA vs microarquitetura no Dispositivo Vivo: o que a ISA promete ao software, e o que dois cores podem mudar por baixo sem quebrar binários?",
  "path.clk_skew_budget":
    "Orçamento de skew de clock no Dispositivo Vivo: como skew útil aperta ou relaxa setup num caminho, e que risco de hold aparece?",
  "path.bus_vs_network":
    "Barramento vs ponto-a-ponto no Dispositivo Vivo: que problemas de concorrência e arbitragem aparecem num barramento compartilhado que links dedicados evitam?",
  "path.mmio_vs_dma":
    "MMIO vs DMA no Dispositivo Vivo: quem move os bytes, e por que DMA pode liberar a CPU ainda precisando de visibilidade coerente?",
  "path.domino_logic":
    "CMOS domino no Dispositivo Vivo: o que as fases precharge/evaluate fazem, e por que keeper ou dual-rail costuma aparecer.",
  "path.stack_body_effect":
    "Efeito de corpo em stack série no Dispositivo Vivo: por que nMOS empilhados sobem Vth/resistência e atrasam o pull-down.",
  "path.restoration_gain":
    "Restauração e ganho no Dispositivo Vivo: como uma porta com ganho limpa um nível degradado de volta a um trilho digital válido.",
  "path.delay_uncertainty":
    "Incerteza de atraso no Dispositivo Vivo: nomeie duas fontes (processo/tensão/temperatura ou data-dependent) que esticam margens de timing.",
  "path.skid_buffer":
    "Skid buffer no Dispositivo Vivo: como um slot registrado extra preserva throughput ready/valid quando o downstream stall.",
  "path.cdc_fifo":
    "FIFO async CDC no Dispositivo Vivo: por que ponteiros Gray cruzam domínios e o que ainda falha se o reset não for sincronizado.",
  "path.priority_case":
    "Case prioritário no Dispositivo Vivo: como casex/casez ou if-else prioritário codifica don't-cares, e que risco de X-pessimism resta na sim.",
  "path.fsm_encoding_area":
    "Área/velocidade de encoding de FSM no Dispositivo Vivo: troque one-hot vs binário para tamanho de lógica next-state versus flops.",
  "path.generate_for_loop":
    "Generate for-loop no Dispositivo Vivo: o que deve ficar constante entre iterações ao carimbar N bit-slices idênticos, e o que quebra a parametrização?",
  "path.fsm_reset_safe":
    "FSM reset-safe no Dispositivo Vivo: por que a liberação de reset async deve ser sincronizada, e que risco de estado ilegal resta se next-state ignora a recuperação de reset?",
  "path.miller_cap":
    "Capacitância Miller no Dispositivo Vivo: por que C gate-drain multiplica sob ganho de tensão e atrasa a borda de um inversor CMOS.",
  "path.synchronous_discipline":
    "Disciplina síncrona no Dispositivo Vivo: que hipótese de uma única borda de clock deixa ignorar a maioria dos hazards analógicos entre flops?",
  "path.elastic_buffer":
    "Buffer elástico no Dispositivo Vivo: como o desacoplamento ready/valid absorve rajadas sem dropar beats quando as taxas médias batem.",
  "path.blocking_vs_nba":
    "Blocking vs nonblocking no Dispositivo Vivo: quando = vs <= na sim RTL cria race X que a síntese não mostra?",
  "path.superscalar_issue":
    "Issue superscalar no Dispositivo Vivo: o que limita emitir N ops/ciclo além da largura de fetch (dependências, portas, largura de decode)?",
  "path.reservation_station":
    "Reservation station no Dispositivo Vivo: o que espera na estação até os operandos chegarem, e como isso habilita issue out-of-order?",
  "path.store_buffer":
    "Store buffer no Dispositivo Vivo: retire no buffer depois drain. Nomeie forwarding de load a partir dele.",
  "path.ecall_privilege":
    "ecall/privilege no Dispositivo Vivo: o que muda quando código user faz trap para privilégio maior, e o que o handler deve restaurar?",
  "path.mem_disambig":
    "Desambiguação de memória no Dispositivo Vivo: quando um load pode contornar com segurança um store anterior, e o que acontece num conflito de endereço?",
  "path.rob_retire":
    "Retire de ROB no Dispositivo Vivo: o que o retire em ordem compra para exceptions precisas depois de execute out-of-order?",
  "path.snoop_vs_directory":
    "Snoop vs directory coherence no Dispositivo Vivo: como um directory evita broadcast de cada miss num multi-core grande?",
  "path.csr_interrupt":
    "CSR/interrupt no Dispositivo Vivo: que estado de status/controle um handler lê/escreve, e por que mascarar importa antes de interrupts aninhados.",
  "path.ilp_vs_tlp":
    "ILP vs TLP no Dispositivo Vivo: que paralelismo superscalar/OoO extrai dentro de uma thread versus escala multi-thread/core?",
  "path.simd_lane":
    "Lane SIMD no Dispositivo Vivo: como uma instrução governa muitas lanes de dados, e o que acontece num mask/predicate divergente?",
  "path.amo_lrsc":
    "AMO vs LR/SC no Dispositivo Vivo: o que um atomic read-modify-write garante, e como load-reserved/store-conditional detecta interferência?",
  "path.false_sharing":
    "False sharing no Dispositivo Vivo: por que dois cores escrevendo campos diferentes da mesma linha de cache thrasheiam coerência sem compartilhar o dado de verdade.",
  "path.mshr_miss":
    "MSHR no Dispositivo Vivo: o que o status de miss pendente rastreia, e como habilita hit-under-miss / miss-under-miss.",
  "path.syscall_trap":
    "Trap de syscall no Dispositivo Vivo: o que o SO deve salvar/restaurar num syscall, e como isso difere de uma chamada de função comum.",
  "path.tournament_predict":
    "Preditor tournament no Dispositivo Vivo: que históricos local vs global competem, e como um chooser escolhe o vencedor a cada branch?",
  "path.uop_cache":
    "Cache de micro-ops no Dispositivo Vivo: que uops decodificados ele guarda para pular decode do front-end, e quando um miss ainda custa largura de decode?",
  "path.prefetch_stream":
    "Prefetch de stream no Dispositivo Vivo: que padrão dispara um prefetcher, e como over-prefetch pode ferir bandwidth/poluição de cache?",
  "path.victim_cache":
    "Victim cache no Dispositivo Vivo: que linhas recentemente evicted ele guarda, e qual classe de miss (conflict) ele mais ajuda?",
  "path.vliw_bundle":
    "Bundle VLIW no Dispositivo Vivo: quem acha ops independentes em compile time, e que NOPs preenchem quando ILP é insuficiente?",
  "path.indirect_branch":
    "Branch indireto no Dispositivo Vivo: por que BTB/preditores de alvo sofrem mais que preditores condicionais, e no que uma return-address stack (RAS) se especializa.",
  "path.write_combining":
    "Write combining no Dispositivo Vivo: como combinar stores na mesma linha reduz tráfego de barramento, e que risco de ordenação aparece antes de um fence.",
  "path.capacity_miss":
    "Miss de capacidade no Dispositivo Vivo: como difere de misses compulsory e conflict, e o que o crescimento do working set faz à taxa de miss.",
  "path.critical_word":
    "Critical-word-first no Dispositivo Vivo: por que a palavra pedida retorna antes da linha inteira completar o fill num miss.",
  "path.way_prediction":
    "Way prediction no Dispositivo Vivo: que energia/latência economiza num cache set-associative, e o que custa um mispredict.",
  "path.moesi_owned":
    "MOESI Owned no Dispositivo Vivo: que problema Owned resolve versus MESI simples ao compartilhar uma linha dirty sem writeback imediato?",
  "path.write_allocate":
    "Write-allocate no Dispositivo Vivo: num write miss, quando a linha aloca no cache primeiro, e como isso difere de write-no-allocate?",
  "path.inclusive_exclusive":
    "Hierarquia inclusive vs exclusive no Dispositivo Vivo: o que L2 deve conter se for inclusive de L1, e que tradeoff de bandwidth o exclusive compra?",
  "path.load_buffer":
    "Load buffer no Dispositivo Vivo: que loads in-flight ele rastreia para ordenação/forwarding, e como interage com o store buffer num conflito?",
  "path.issue_width":
    "Issue width no Dispositivo Vivo: que limites estruturais (portas, rename, unidades de execução) limitam quantas ops emitem por ciclo mesmo com ILP presente?",
  "path.numa_locality":
    "Localidade NUMA no Dispositivo Vivo: por que latência de memória remote dói mais que local, e o que first-touch placement tenta otimizar?",
  "path.load_to_use":
    "Hazard load-to-use no Dispositivo Vivo: por que uma op ALU dependente logo após um load costuma stall de um ciclo mesmo com forwarding, e o que o pipeline insere?",
  "path.bypass_forward":
    "Caminho de bypass/forwarding no Dispositivo Vivo: quais estágios alimentam estágios anteriores para produtores não esperarem writeback, e que hazards ainda precisam de stall?",
  "path.structural_hazard":
    "Hazard estrutural no Dispositivo Vivo: nomeie um conflito de recurso compartilhado (porta de memória única, um ALU) que força stall mesmo sem dependência de dados.",
  "path.pipeline_bubble":
    "Bubble de pipeline no Dispositivo Vivo: que slot vazio um stall ou flush insere, e como isso custa throughput sem mudar estado arquitetural?",
  "path.precise_interrupt":
    "Interrupt preciso no Dispositivo Vivo: que estado arquitetural in-order deve aparecer na instrução com fault, e por que exceções imprecisas complicam o restart?",
  "path.memory_barrier":
    "Memory barrier/fence no Dispositivo Vivo: que reordenação uma fence proíbe entre cores ou devices, e quando semântica release/acquire precisa de uma?",
  "path.register_rename":
    "Register renaming no Dispositivo Vivo: como registradores físicos matam dependências falsas WAR/WAW para issue out-of-order seguir só com hazards RAW verdadeiros?",
  "path.store_queue":
    "Store queue no Dispositivo Vivo: que stores committed-mas-não-retired ela segura para forwarding de load e ordenação de memória antes de drenar para o cache?",
  "path.maxterm_pos":
    "Maxterm/POS no Dispositivo Vivo: como um maxterm produto-de-somas é dual a um minterm SOP, e quando uma cobertura de células 0 prefere POS?",
  "path.two_level_multilevel":
    "Lógica two-level vs multi-level no Dispositivo Vivo: que tradeoff de delay/área faz formas fatoradas multi-level vencerem SOP/POS plano?",
  "path.shannon_expand":
    "Expansão de Shannon no Dispositivo Vivo: como f = x·f_x + x'·f_x' justifica decomposição baseada em mux e fatoração estilo BDD?",
  "path.valid_drive_levels":
    "Níveis de drive válidos no Dispositivo Vivo: como limiares VIL/VIH e forças VOL/VOH definem 0/1 digital legal versus banda ilegal?",
  "path.timing_diagram_edges":
    "Bordas de diagrama de timing no Dispositivo Vivo: como você marca janelas de setup/hold relativas à borda de clock que captura na forma de onda?",
  "path.mealy_moore_latency":
    "Latência Mealy vs Moore no Dispositivo Vivo: qual estilo pode reagir no mesmo ciclo a entradas, e que risco de glitch de saída vem com isso?",
  "path.static_cmos_rail":
    "Static CMOS rail-to-rail no Dispositivo Vivo: por que redes complementares restauram níveis full VDD/GND e como isso supera incerteza VOL de ratioed?",
  "path.wire_rc_delay":
    "Delay RC de fio no Dispositivo Vivo: como resistência/capacitância distribuídas esticam edge rates e forçam repeaters em links longos on-chip?",
  "path.spatial_temporal":
    "Localidade spatial vs temporal no Dispositivo Vivo: que padrões de acesso cada uma explora, e como line size vs capacity trading as troca?",
  "path.write_through_back":
    "Write-through vs write-back no Dispositivo Vivo: quando cada um atualiza níveis inferiores, e que tradeoff dirty-bit/bandwidth o write-back compra?",
  "path.amat_equation":
    "Equação AMAT no Dispositivo Vivo: enuncie AMAT = hit time + miss rate × miss penalty, e nomeie um knob que move cada termo.",
  "path.cpi_equation":
    "Equação CPI no Dispositivo Vivo: como CPI ideal, ciclos de stall e stalls de memória compõem performance wall-clock com período de clock?",
  "path.compulsory_conflict":
    "Misses compulsory vs conflict no Dispositivo Vivo: o que são misses compulsory de cold-start, e como thrashing de associativity/conflict difere de capacity?",
  "path.hazard_detection_unit":
    "Unidade de detecção de hazard no Dispositivo Vivo: que compare de rs/rt vs destinos EX/MEM insere bubble para load-use antes do forwarding ajudar?",
  "path.prime_implicant":
    "Prime implicants no Dispositivo Vivo: o que torna um implicant primo, e por que primes essenciais devem aparecer em toda cobertura mínima?",
  "path.stuck_at_fault":
    "Falha stuck-at no Dispositivo Vivo: o que stuck-at-0/1 significa num net, e por que um modelo stuck-at único ainda guia ATPG mesmo quando defeitos reais diferem?",
  "path.sta_false_path":
    "False path de STA no Dispositivo Vivo: por que um caminho estruturalmente conectado pode ser timing-false, e o que acontece se você over-constrain como setup path real?",
  "path.multicycle_path":
    "Multicycle path no Dispositivo Vivo: quando um path pode legalmente levar N ciclos, e que disciplina enable/ready ainda deve proteger estado arquitetural?",
  "path.clock_gating":
    "Clock gating no Dispositivo Vivo: como um integrated clock gate para toggles inúteis, e que hazard de glitch/enable-timing a estrutura latch/ICG deve prevenir?",
  "path.direct_mapped_set":
    "Direct-mapped vs set-associative no Dispositivo Vivo: como index/tag/valid bits colocam uma linha, e que padrão de conflict-miss a associativity reduz?",
  "path.tag_valid_compare":
    "Compare tag/valid no Dispositivo Vivo: o que deve casar num hit além do index, e por que valid bit limpo força miss mesmo se tags colidem?",
  "path.lru_replacement":
    "Substituição LRU no Dispositivo Vivo: que stack de recência o LRU aproxima, e por que pseudo-LRU/random costuma substituir LRU verdadeiro em alta associativity?",
  "path.btb_ras":
    "BTB vs RAS no Dispositivo Vivo: qual prevê alvos de branch, qual liga call/return, e o que falha no under/overflow do RAS?",
  "path.sequential_consistency":
    "Sequential consistency no Dispositivo Vivo: que ordem total SC exige entre cores, e como TSO relaxa store→load ainda proibindo muitas surpresas?",
  "path.scan_chain_dft":
    "Scan chain DFT no Dispositivo Vivo: como shift de uma chain torna estado sequencial controlável/observável, e que tradeoff test-mode vs mission-mode permanece?",
  "path.signal_integrity_xtalk":
    "Signal integrity / crosstalk no Dispositivo Vivo: como acoplamento de aggressor pode glitchar um net vítima, e por que margens de timing/ruído encolhem em barramentos densos?",
  "path.power_gating":
    "Power gating no Dispositivo Vivo: como um sleep transistor header/footer corta leakage, e que retention flops ou save de estado devem sobreviver ao wake?",
  "path.ir_drop_em":
    "IR drop / electromigration no Dispositivo Vivo: por que switching denso colapsa VDD local e como densidade de corrente limita confiabilidade de fio a longo prazo?",
  "path.quine_mccluskey":
    "Quine–McCluskey no Dispositivo Vivo: como a geração tabular de prime implicants acha essenciais sem depender da geometria humana de K-map?",
  "path.jtag_boundary":
    "JTAG / boundary scan no Dispositivo Vivo: o que estados TAP e células de boundary-scan fazem para teste de interconnect de placa sem probes físicos em cada pino?",
  "path.lfsr_bist":
    "LFSR BIST no Dispositivo Vivo: como um linear-feedback shift register comprime respostas numa signature, e que risco de aliasing permanece?",
  "path.write_buffer":
    "Write buffer no Dispositivo Vivo: que stores ele absorve para a CPU não esperar memória, e quando um read deve fazer snoop/merge no buffer?",
  "path.vipt_alias":
    "Aliasing VIPT no Dispositivo Vivo: como caches virtually-indexed physically-tagged arriscam synonyms, e que page-coloring ou limites anti-alias previnem?",
  "path.true_sharing":
    "True vs false sharing no Dispositivo Vivo: quando dois cores escrevem a mesma variável (true) versus variáveis diferentes na mesma linha (false), e qual fix difere?",
  "path.loop_unroll_buffer":
    "Loop buffer / unrolling no Dispositivo Vivo: como um decoded-loop buffer ou unroll reduz pressão de fetch/branch, e que tradeoff de code-size/I$ permanece?",
  "path.ground_bounce":
    "Ground bounce no Dispositivo Vivo: como saídas switching simultâneas chutam indutância de terra compartilhada e corrompem margens de ruído de receivers próximos?",
  "path.safe_fsm_encoding":
    "Encoding seguro de FSM no Dispositivo Vivo: por que códigos ilegais/inalcançáveis precisam de arco de recovery definido, e como isso difere de assumir só estados happy-path?",
  "path.cla_generate_propagate":
    "Carry-lookahead no Dispositivo Vivo: defina generate e propagate, e por que CLA encurta a cadeia de carry versus ripple puro?",
  "path.twos_complement":
    "Complemento de dois no Dispositivo Vivo: como você nega um valor, e por que o hardware de adição também faz subtração?",
  "path.virtual_memory_pt":
    "Memória virtual no Dispositivo Vivo: o que o page-table walk faz num TLB miss, e como isso difere de um cache miss puro?",
  "path.ecc_secded":
    "ECC SECDED no Dispositivo Vivo: o que single-error correct / double-error detect compra, e por que parity sozinha é mais fraca?",
  "path.sign_extend_imm":
    "Sign-extend de immediate no Dispositivo Vivo: quando um immediate RISC-V deve sign-extend, e o que quebra se você zero-extend um offset negativo?",
  "path.mmio_byte_enable":
    "MMIO / byte enables no Dispositivo Vivo: como registradores memory-mapped usam byte enables para stores estreitos, e por que MMIO desalinhado dói?",
  "path.priority_encoder":
    "Priority encoder no Dispositivo Vivo: o que ele devolve quando vários bits de request estão altos, e por que isso não é um encoder binário simples?",
  "path.barrel_shifter":
    "Barrel shifter no Dispositivo Vivo: como camadas de mux fazem qualquer shift num passe combo, e que tradeoff área/delay vs shift iterativo?",
  "path.ieee754_round":
    "Arredondamento IEEE 754 no Dispositivo Vivo: nomeie um modo de rounding e o que acontece num tie, e por que NaN/denormal precisam de casos especiais?",
  "path.debounce_switch":
    "Debounce de switch no Dispositivo Vivo: por que bounce mecânico gera múltiplas bordas, e como um timer ou synchronizer limpa um press digital limpo?",
  "path.ring_johnson":
    "Contador ring vs Johnson no Dispositivo Vivo: quantos estados cada um dá com N flops, e que recovery de estado ilegal ainda precisa?",
  "path.parity_hamming":
    "Parity vs Hamming ECC no Dispositivo Vivo: o que uma parity simples detecta, e como a distância de Hamming habilita correção de erro único?",
  "path.mtbf_synchronizer":
    "MTBF de um synchronizer no Dispositivo Vivo: como estágios extras de flop elevam o mean time between failures de metastability, e o que ainda falha com estágios infinitos?",
  "path.setup_hold_slack":
    "Slack de setup/hold no Dispositivo Vivo: defina slack como tempo required menos arrival, e o que slack positivo significa para setup versus hold?",
  "path.clock_jitter_duty":
    "Jitter de clock / duty cycle no Dispositivo Vivo: como jitter de período come margem de setup, e por que duty cycle ruim dói nas duas bordas em paths estilo DDR?",
  "path.i2c_open_drain":
    "I2C open-drain no Dispositivo Vivo: por que SDA/SCL precisam de pull-ups, como ACK funciona puxando low, e no que a arbitragem multi-master se apoia?",
  "path.spi_modes":
    "Modos SPI no Dispositivo Vivo: o que CPOL/CPHA selecionam para clock idle e borda de sample, e por que mismatch dessincroniza MOSI/MISO?",
  "path.pwm_duty":
    "Duty cycle PWM no Dispositivo Vivo: como on-time versus período define potência/nível médio, e que resolução a largura do counter compra?",
  "path.booth_wallace":
    "Multiply Booth / Wallace no Dispositivo Vivo: o que a recoding Booth reduz, e como uma Wallace tree comprime partial products antes do add final?",
  "path.overflow_detect":
    "Detect de overflow no Dispositivo Vivo: num add em complemento de dois, que condição de sign-bit marca overflow, e por que só carry-out não basta?",
  "path.bcd_excess3":
    "BCD / excess-3 no Dispositivo Vivo: como dígitos BCD diferem de binary puro, e o que excess-3 compra para códigos decimais self-complementing?",
  "path.crc_lfsr":
    "CRC via LFSR no Dispositivo Vivo: como um polinômio de feedback divide um stream de bits, e que resíduo restante detecta erros de linha?",
  "path.unaligned_byte_lane":
    "Acesso unaligned / byte lanes no Dispositivo Vivo: por que uma word desalinhada pode precisar de dois beats, e como byte enables selecionam lanes dentro de uma word do barramento?",
  "path.schmitt_hysteresis":
    "Histerese de Schmitt trigger no Dispositivo Vivo: como limiares duais limpam uma borda lenta/ruidosa, e por que isso vence um buffer de limiar único em switches?",
  "path.jk_t_flipflop":
    "Flip-flop JK / T no Dispositivo Vivo: como JK faz toggle quando J=K=1, e como T é uma especialização toggle de JK?",
  "path.async_sync_reset":
    "Reset async vs sync no Dispositivo Vivo: quando cada um age em relação ao clock, e por que a soltura de reset async costuma precisar de synchronizers?",
  "path.edge_vs_level":
    "Sensível a edge vs level no Dispositivo Vivo: como um latch que passa com enable alto difere de um flip-flop que amostra só na borda de clock?",
  "path.reset_synchronizer":
    "Reset synchronizer no Dispositivo Vivo: por que soltar um reset async através de flops evita violações de recovery-time no domínio?",
  "path.restoring_divider":
    "Divisor restoring no Dispositivo Vivo: o que os passos de trial subtract e restore fazem em cada bit, e por que non-restoring vira o restore em escolhas add/sub?",
  "path.seven_segment":
    "Decode seven-segment no Dispositivo Vivo: como padrões ativos mapeiam dígitos BCD em segmentos, e por que blanking/códigos ilegais importam?",
  "path.sign_magnitude":
    "Sign-magnitude vs complemento de dois no Dispositivo Vivo: que problema de dual-zero o sign-magnitude tem, e por que adders preferem complemento de dois?",
  "path.saturation_arith":
    "Aritmética de saturação no Dispositivo Vivo: o que acontece no overflow em vez de wrap, e quando paths DSP/pixel preferem saturar a wrap modular?",
  "path.open_collector_wired_or":
    "Open-collector / wired-OR no Dispositivo Vivo: como vários sinks compartilham uma linha com pull-up, e que regras de idle e fight valem versus push-pull?",
  "path.watchdog_nmi":
    "Watchdog / NMI no Dispositivo Vivo: o que um watchdog timer faz num hang de software, e como um non-maskable interrupt difere de IRQs comuns?",
  "path.trap_vector_mret":
    "Trap vector / mret no Dispositivo Vivo: para onde um core RISC-V salta numa exception, e o que mret restaura que um branch simples não restaura?",
  "path.thermometer_code":
    "Código thermometer no Dispositivo Vivo: como um padrão unary/thermometer difere de binary/one-hot, e onde flash ADCs ou bubble-suppression o usam?",
  "path.master_slave_ff":
    "Flip-flop master-slave no Dispositivo Vivo: como duas latches level-sensitive em série fazem um flop edge-triggered, e que race uma latch única ainda permite?",
  "path.sr_latch_race":
    "Race de SR latch no Dispositivo Vivo: o que acontece quando S=R=1 e ambos soltam, e por que NOR/NAND cross-coupled precisa de disciplina de entrada proibida?",
  "path.d_latch_enable":
    "Enable de D latch no Dispositivo Vivo: quando Q é transparente a D, quando fica em hold, e como isso difere de um DFF edge-triggered?",
  "path.icg_glitch_clock":
    "ICG / gated clock no Dispositivo Vivo: como um integrated clock gate para toggles inúteis, e que hazard de glitch um AND ingênuo no clock cria?",
  "path.clock_tree_skew":
    "Skew de clock tree no Dispositivo Vivo: como delay desbalanceado de H-tree/mesh cria skew útil ou nocivo, e o que paths de hold mais temem?",
  "path.pll_lock":
    "Lock de PLL no Dispositivo Vivo: o que lock de fase/frequência significa para um clock gerado, e por que você deve gatear lógica até o lock ficar estável?",
  "path.store_to_load_forward":
    "Store-to-load forwarding no Dispositivo Vivo: quando um load mais jovem pega dados de um store buffer mais velho, e que mismatch de endereço força replay?",
  "path.issue_queue_wakeup":
    "Wakeup de issue queue no Dispositivo Vivo: como um resultado que completa faz broadcast de tags para uops à espera, e o que um scoreboard/issue queue cheio stall?",
  "path.axi_ready_valid":
    "Ready/valid estilo AXI no Dispositivo Vivo: quando um transfer bate, quem pode baixar ready para backpressure, e como isso mapeia para buffers skid/elastic?",
  "path.serdes_8b10b":
    "SerDes 8b/10b no Dispositivo Vivo: o que DC balance e alinhamento de comma compram num link serial, e por que um gearbox/elastic buffer ainda fica no PCS?",
  "path.directory_mesi":
    "Directory MESI no Dispositivo Vivo: o que uma entrada de directory rastreia que um snoop bus puro não escala, e como um upgrade shared→modified funciona?",
  "path.onehot_vs_binary_area":
    "Área one-hot vs binary de FSM no Dispositivo Vivo: quando lógica next-state one-hot é mais simples/rápida, e quando encoding binary vence em contagem de flops?",
  "path.logical_effort":
    "Logical effort no Dispositivo Vivo: defina logical effort g, electrical effort h e path effort F=GH, e como stage effort ajuda a dimensionar um path?",
  "path.charge_sharing":
    "Charge sharing no Dispositivo Vivo: como nós dinâmicos perdem tensão ao conectar a difusão não driven, e o que keepers/disciplina de precharge previnem?",
  "path.latchup_guard":
    "Latchup / guard rings no Dispositivo Vivo: que estrutura SCR parasitária dispara latchup, e como guard rings ou triple-well reduzem loops de corrente no substrate?",
  "path.time_borrowing":
    "Time borrowing no Dispositivo Vivo: como uma soft edge ou latch transparente deixa um estágio lento emprestar tempo do próximo, e o que hold ainda proíbe?",
  "path.decap_grid_noise":
    "Decap / grid noise no Dispositivo Vivo: como capacitância de decoupling on-die combate simultaneous switching noise, e o que a indutância de package ainda acopla?",
  "path.gshare_tage":
    "gshare vs TAGE no Dispositivo Vivo: como indexação XOR de global-history difere de históricos geométricos tagged do TAGE, e o que cada um vence?",
  "path.mispredict_recovery":
    "Recovery de mispredict no Dispositivo Vivo: o que frontend clear / ROB squash faz após um branch ruim, e por que checkpoints de rename aceleram o recovery?",
  "path.phys_reg_freelist":
    "Free list de physical register no Dispositivo Vivo: como rename mapeia regs arquiteturais para físicos, e o que uma free list / ROB cheia stall?",
  "path.mealy_moore_factor":
    "Fatoração Mealy/Moore no Dispositivo Vivo: quando empurrar lógica de saída para estados (Moore) vs combo de entrada (Mealy) muda critical path e risco de glitch?",
  "path.handshake_fsm":
    "FSM de handshake no Dispositivo Vivo: como protocolos req/ack four-phase ou two-phase evitam data races em fronteiras async sem clock compartilhado?",
  "path.termination_series":
    "Termination / series resistor no Dispositivo Vivo: como terminação source-series ou no fim amortece reflexões num net transmission-line?",
  "path.fo4_delay":
    "Delay FO4 no Dispositivo Vivo: o que o delay de inverter fanout-of-4 mede, e por que é um yardstick normalizado por processo para orçamentos de path?",
  "path.elmore_wire":
    "Delay Elmore no Dispositivo Vivo: como a soma de uma RC tree estima delay de fio, e quando repeaters vencem um run passivo?",
  "path.dibl_stack":
    "DIBL / stack effect no Dispositivo Vivo: como a tensão de dreno baixa Vth em canais curtos, e por que stacks em série vazam menos que um device largo único?",
  "path.ocv_crpr":
    "OCV / CRPR no Dispositivo Vivo: o que margens de on-chip variation fazem com setup/hold, e como clock reconvergence pessimism removal evita double-counting de path compartilhado?",
  "path.min_max_delay":
    "Min-delay vs max-delay no Dispositivo Vivo: qual check é hold versus setup, e o que exceções false/multicycle mudam no STA?",
  "path.contamination_tcd":
    "Contamination delay tcd no Dispositivo Vivo: por que t_cd (min clk-to-q + min logic) protege hold, e como difere de t_pd max usado para setup?",
  "path.lvds_diff_pair":
    "Par diferencial LVDS no Dispositivo Vivo: como corrente constante e low swing rejeitam ruído common-mode, e que resistência de termination fecha o loop?",
  "path.ttl_lvcmos_levels":
    "Níveis TTL vs LVCMOS no Dispositivo Vivo: por que limiares VOH/VIH diferem entre famílias, e o que acontece se você as mistura sem translation?",
  "path.fanout_of_4_budget":
    "Orçamento fanout-of-4 no Dispositivo Vivo: aproximadamente quantos delays FO4 cabem num ciclo de clock moderno normalizado em FO4, e por que isso guia cortes de estágio de pipeline?",
  "path.move_elim_zeroing":
    "Move elimination / zeroing idioms no Dispositivo Vivo: como rename pode dropar MOV ou XOR-zero sem unidade de execução, e que dependência isso quebra?",
  "path.rob_lsq_full":
    "ROB/LSQ full no Dispositivo Vivo: que hazard estrutural um reorder buffer ou load-store queue cheio cria, e como o frontend stall?",
  "path.soft_error_seu":
    "Soft error / SEU no Dispositivo Vivo: o que um single-event upset faz a um bit armazenado, e como ECC scrub ou TMR mitiga corrupção silenciosa?",
  "path.nbti_em_ttdb":
    "NBTI / EM / TDDB no Dispositivo Vivo: nomeie um mecanismo de aging ou wearout e como guardbanding ou derating mantém timing de lifetime honesto?",
  "path.lockstep_tmr":
    "Lockstep / TMR no Dispositivo Vivo: como cores redundantes ou triple modular redundancy votam um fault para fora, e que custo isso compra em área/potência?",
  "path.march_mbist":
    "March C / MBIST no Dispositivo Vivo: o que um teste March de memória percorre para células stuck, e por que built-in self-test vence só ATE externo em arrays grandes?",
  "path.transition_path_fault":
    "Fault transition / path-delay no Dispositivo Vivo: como um fault slow-to-rise/fall difere de stuck-at, e que padrões at-speed miram?",
  "path.metastability_window":
    "Janela / aperture de metastability no Dispositivo Vivo: que janela de timing em torno da borda de clock arrisca resolve longo, e como MTBF modela esse risco?",
  "path.iddq_test":
    "Teste IDDQ no Dispositivo Vivo: como screening de corrente quiescente pega bridging/shorts que vetores lógicos podem perder, e que pisos de leakage o limitam?",
  "path.antenna_diode":
    "Antenna diode / rule no Dispositivo Vivo: por que metal longo num gate durante etch precisa de path de descarga, e o que um antenna diode protege?",
  "path.design_rule_via":
    "Design rules / via enclosure no Dispositivo Vivo: o que minimum width/spacing e via enclosure previnem em yield killers, e por que dummy fill existe?",
  "path.watchdog_window":
    "Janela de watchdog no Dispositivo Vivo: por que um watchdog com janela rejeita kicks rápido demais e lento demais, e que fault isso pega?",
  "path.cml_lvds_swing":
    "Swing CML vs LVDS no Dispositivo Vivo: como swings de current-mode logic diferem de LVDS, e quando serial de alta velocidade prefere um ao outro?",
  "path.sar_adc":
    "SAR ADC no Dispositivo Vivo: como successive approximation faz binary-search de um código DAC, e o que sample-and-hold deve congelar durante a conversão?",
  "path.r2r_dac":
    "DAC R-2R ladder no Dispositivo Vivo: como só dois valores de resistor montam pesos binários, e o que erro de matching faz com INL/DNL?",
  "path.flash_thermometer_adc":
    "Flash thermometer ADC no Dispositivo Vivo: por que 2^n-1 comparators geram código thermometer, e o que bubble-suppression/ROM encode fazem em seguida?",
  "path.current_mirror":
    "Current mirror no Dispositivo Vivo: como devices casados copiam uma corrente de referência, e o que Early effect / channel-length modulation estraga a cópia ideal?",
  "path.miller_phase_margin":
    "Miller compensation / phase margin no Dispositivo Vivo: por que um cap de compensação separa polos para estabilidade do amplifier, e que phase margin evita ringing?",
  "path.sar_fsm_sequence":
    "Sequência FSM de SAR no Dispositivo Vivo: quais bit trials do MSB ao LSB, e que handshake done/valid encerra um ciclo de conversão?",
  "path.pipeline_adc_stages":
    "Estágios de pipeline ADC no Dispositivo Vivo: como residue amplification entre estágios compra velocidade, e que latência em ciclos permanece?",
  "path.row_hammer":
    "Row hammer no Dispositivo Vivo: como ativação repetida de row perturba células vizinhas, e que mitigações de refresh/TRR reduzem bit flips?",
  "path.chipkill_ecc":
    "ECC chipkill no Dispositivo Vivo: device/simbolo DRAM inteiro falha. Contraste com SECDED e nomeie taxa de capacidade.",
  "path.fpga_bitstream_scrub":
    "Scrub de bitstream FPGA no Dispositivo Vivo: por que configuration memory precisa de scrubbing contra SEU, e o que partial reconfig ainda arrisca?",
  "path.sample_hold_aperture":
    "Aperture de sample-and-hold no Dispositivo Vivo: o que aperture jitter faz com SNR numa borda amostrada, e por que hold droop ainda importa depois do sample?",
  "path.sstl_hstl_class":
    "Classe SSTL / HSTL no Dispositivo Vivo: como stub-series terminated logic define swing/termination para I/O classe memória versus LVCMOS simples?",
  "path.delta_sigma":
    "Delta-sigma ADC no Dispositivo Vivo: como oversampling + noise shaping empurram ruído de quantização para fora da banda, e que filtro de decimation permanece?",
  "path.current_steering_dac":
    "DAC current-steering no Dispositivo Vivo: como fontes de corrente comutadas montam um código rápido, e o que glitch/mismatch de segmento faz com SFDR?",
  "path.bandgap_reference":
    "Referência bandgap no Dispositivo Vivo: como correntes CTAT+PTAT fazem uma tensão estável em temperatura, e por que ADCs/LDOs precisam de uma?",
  "path.ldo_psrr":
    "LDO / PSRR no Dispositivo Vivo: o que dropout e power-supply rejection significam para um rail digital limpo, e quando um switcher ainda precisa de LDO post-reg?",
  "path.microcode_sequencer":
    "Sequencer de microcode no Dispositivo Vivo: quando uma op complexa expande em uops de uma ROM/sequencer, e que latência variável isso adiciona versus pipelines fixos?",
  "path.bimodal_local_hist":
    "Preditores bimodal vs local-history no Dispositivo Vivo: o que um counter per-PC aprende versus uma tabela de local history per-branch, e quando cada um thrash?",
  "path.value_prediction":
    "Value prediction no Dispositivo Vivo: o que um load-value predictor advinha para cortar stalls de dependência verdadeira de dados, e que custo o recovery de mispredict tem?",
  "path.useful_skew_opt":
    "Otimização de useful skew no Dispositivo Vivo: como skew intencional de clock empresta tempo para um estágio lento, e que paths de hold ainda devem fechar?",
  "path.cascode_gain":
    "Gain de cascode no Dispositivo Vivo: como empilhar um device common-gate sobe impedância/gain de saída, e que headroom de swing isso custa?",
  "path.parasitic_delay_cv":
    "Delay parasitário / CV/I no Dispositivo Vivo: como capacitância de difusão e self-loading adicionam delay além do effort delay de logical effort, e o que FO4 ainda esconde?",
  "path.logic_bist_xmask":
    "Logic BIST / compactors X-tolerant no Dispositivo Vivo: como geração de padrões + compactação on-chip testam lógica sem enorme memória de vetores ATE, e que estados X ainda estragam signatures?",
  "path.fsm_state_minimize":
    "Minimização de estados FSM no Dispositivo Vivo: quando dois estados são equivalentes, e o que fundi-los faz com o tamanho da lógica next-state/output?",
  "path.fsm_unreachable":
    "Estados FSM inalcançáveis no Dispositivo Vivo: como você prova que um estado não pode ser entrado a partir do reset, e por que ainda defini-lo ajuda recovery seguro?",
  "path.fsm_output_registered":
    "Saídas FSM registradas no Dispositivo Vivo: por que registrar saídas Mealy pode remover glitches combo ao custo de um ciclo de latência?",
  "path.fsm_two_always":
    "Estilo two-always de FSM no Dispositivo Vivo: o que vai no always sequencial versus o always combo next-state/output, e que bug os mistura?",
  "path.eye_diagram_jitter":
    "Eye diagram / orçamento de jitter no Dispositivo Vivo: o que um eye aberto mostra sobre margem de ruído/jitter, e como um jitter budget apertado fecha o eye?",
  "path.spread_spectrum_clock":
    "Clock spread-spectrum no Dispositivo Vivo: como modular a frequência do clock baixa EMI de pico, e que margem de timing ainda consome?",
  "path.otp_efuse":
    "OTP / eFuse no Dispositivo Vivo: o que fuses one-time programmable guardam (keys, config), e por que proteção de readout ainda importa após programar?",
  "path.slew_rate_unity_gain":
    "Slew rate / unity-gain bandwidth no Dispositivo Vivo: como slew large-signal difere de GBW small-signal, e qual limita uma borda rápida numa carga?",
  "path.comparator_offset_hyst":
    "Offset / histerese de comparator no Dispositivo Vivo: como offset referred à entrada desloca o trip point, e por que histerese para chatter em bordas lentas?",
  "path.trace_cache_perceptron":
    "Trace cache / preditor perceptron no Dispositivo Vivo: o que um trace cache guarda além de basic blocks, e como um perceptron usa históricos mais longos que um counter simples?",
  "path.retention_galloping":
    "Testes de memória retention / galloping no Dispositivo Vivo: o que uma pausa de retention checa para leakage, e o que um padrão galloping estressa em decoders de endereço?",
  "path.pulse_latch":
    "Pulse latch no Dispositivo Vivo: como um pulso curto de transparência rouba tempo como soft edge, e que risco de hold um pulso largo cria?",
  "path.pecl_cml":
    "PECL vs CML no Dispositivo Vivo: como swings emitter-coupled vs current-mode diferem, e quando links de alta velocidade escolhem um em vez de LVDS?",
  "path.segmented_dac":
    "DAC segmentado no Dispositivo Vivo: por que MSBs usam fontes thermometer enquanto LSBs ficam binary, e o que isso compra para DNL/glitch?",
  "path.wilson_folded_cascode":
    "Wilson mirror / folded cascode no Dispositivo Vivo: o que um Wilson mirror melhora versus um mirror simples, e o que folding compra em swing para um amp cascode?",
  "path.charge_pump_buck":
    "Charge pump / buck no Dispositivo Vivo: como capacitores ou indutores comutados fazem rails além do dropout de LDO, e que tradeoffs de ripple/EMI permanecem?",
  "path.hci_pbti_aging":
    "Aging HCI / PBTI no Dispositivo Vivo: nomeie um mecanismo hot-carrier ou bias-temperature e como ele desloca Vth/mobility ao longo da lifetime?",
  "path.cram_sefi":
    "CRAM / SEFI no Dispositivo Vivo: como upsets de configuration RAM viram single-event functional interrupts em FPGAs, e o que scrubbing ainda perde?",
  "path.checkerboard_ndetect":
    "Checkerboard / N-detect no Dispositivo Vivo: o que um padrão checkerboard pega em coupling, e por que ATPG N-detect melhora cobertura de defeitos além de single detect?",
  "path.fsm_hybrid_encoding":
    "Encoding híbrido de FSM no Dispositivo Vivo: quando um híbrido nearly-one-hot ou gray-ish vence pure binary ou pure one-hot em area×speed?",
  "path.dll_clock_mesh":
    "DLL / clock mesh no Dispositivo Vivo: como um delay-locked loop faz deskew versus um PLL, e o que um híbrido mesh/H-tree faz para skew em dies grandes?",
  "path.buffer_tree_hold":
    "Hold fixing com buffer tree no Dispositivo Vivo: como buffer trees dimensionadas equilibram fanout para max-delay enquanto delay cells intencionais fecham min-delay?",
  "path.cmrr_kickback":
    "CMRR / kickback no Dispositivo Vivo: como common-mode rejection ajuda receivers diferenciais, e o que kickback de comparator injeta num net quieto?",
  "path.wirebond_c4_bga":
    "Wirebond vs C4/BGA no Dispositivo Vivo: que indutância/área de loop cada estilo de package define, e como isso afeta simultaneous switching noise?",
  "path.thermal_foldback":
    "Thermal shutdown / foldback no Dispositivo Vivo: como um regulator se protege sob overload, e o que limitação de corrente foldback faz versus trip duro?",
  "path.boost_converter":
    "Boost converter no Dispositivo Vivo: como um indutor e switch elevam a tensão acima da entrada, e o que condução contínua vs descontínua muda?",
  "path.depletion_nmos_logic":
    "Lógica NMOS depletion-load no Dispositivo Vivo: como um pull-up de depletion define níveis ratioed, e por que static CMOS em grande parte a substituiu?",
  "path.swing_restore":
    "Swing restoration no Dispositivo Vivo: por que lógica pass-transistor precisa de restorers/keepers, e o que níveis degradados fazem com static power?",
  "path.transimpedance_tia":
    "Amp transimpedance no Dispositivo Vivo: como um TIA transforma corrente de photodiode em tensão, e que produto gain-bandwidth limita a borda?",
  "path.anti_alias_filter":
    "Filtro anti-alias no Dispositivo Vivo: por que sistemas sample-rate precisam limitar bandwidth antes do sampler, e como uma violação de Nyquist aparece?",
  "path.burnin_htol":
    "Burn-in / HTOL no Dispositivo Vivo: que stress elevado de temperatura-tensão elimina mortalidade infantil, e o que isso não prova sobre soft errors em campo?",
  "path.fuse_map_otp":
    "Fuse map / readout OTP no Dispositivo Vivo: como um fuse map programado configura trim/keys, e por que sense amps ainda precisam de margem após o blow?",
  "path.fsm_coverage_cross":
    "Coverage / cross products de FSM no Dispositivo Vivo: o que coverage state×input perde em arcos ilegais, e por que constrained-random ainda precisa de assertions de estado ilegal?",
  "path.pciex_serdes_eq":
    "Equalização SerDes PCIe no Dispositivo Vivo: o que CTLE/DFE fazem para loss de canal, e por que link training ainda negocia presets?",
  "path.smt_thread_select":
    "Select de thread SMT no Dispositivo Vivo: como um frontend escolhe entre hardware threads a cada ciclo, e que tradeoff fairness vs throughput permanece?",
  "path.gals_mesochronous":
    "GALS / mesochronous no Dispositivo Vivo: como domínios globally-async locally-sync diferem de links mesochronous mesma frequência fase desconhecida, e o que o FIFO ainda faz?",
  "path.source_sync_dqs":
    "DQS source-synchronous no Dispositivo Vivo: como um strobe encaminhado captura dados DDR, e por que centrar DQS no eye dos dados importa?",
  "path.odt_isi":
    "ODT / ISI no Dispositivo Vivo: como on-die termination amortece reflexões, e o que interferência inter-símbolo faz ao eye de um canal longo?",
  "path.cdr_prbs_ber":
    "CDR / PRBS / BER no Dispositivo Vivo: como clock-data recovery trava em transições, e o que um bathtub/BER floor de PRBS diz sobre margem do link?",
  "path.hbm_cxl_ucie":
    "HBM / CXL / UCIe no Dispositivo Vivo: que problema cada um mira (bandwidth de stack, memory pooling, die-to-die chiplet), e que custo a coerência ainda tem?",
  "path.chiplet_home_agent":
    "Home/caching agent de chiplet no Dispositivo Vivo: o que um home agent rastreia versus um caching agent num sistema multi-die coerente?",
  "path.snoop_filter":
    "Snoop filter no Dispositivo Vivo: como um filter evita broadcast de cada probe, e que risco há de falsos positivos versus drops silenciosos?",
  "path.ffe_preemphasis":
    "FFE / pre-emphasis no Dispositivo Vivo: como equalização feed-forward reforça transições antes do canal, e o que de-emphasis troca por ISI?",
  "path.finfet_gaa_backside":
    "FinFET / GAA / backside power no Dispositivo Vivo: o que devices fin/nanosheet compram para controle de leakage, e por que backside power delivery libera roteamento front-side?",
  "path.si_crosstalk_delay":
    "Delay de crosstalk SI-aware no Dispositivo Vivo: como switching de aggressor muda delay/ruído da vítima, e o que spacing/shielding faz nas margens de STA?",
  "path.bridging_fault":
    "Fault bridging no Dispositivo Vivo: como um short entre nets difere de stuck-at, e que comportamento wired-AND/OR o ATPG deve considerar?",
  "path.reed_muller":
    "Reed–Muller / XOR-SOP no Dispositivo Vivo: como uma forma Reed–Muller de polaridade positiva usa só AND/XOR, e quando isso vence um cover SOP convencional?",
  "path.bdd_ordering":
    "Ordenação de variáveis BDD no Dispositivo Vivo: por que ordens ruins explodem o tamanho do diagrama, e o que uma boa ordem faz para compartilhar subgrafos isomorfos?",
  "path.unate_covering":
    "Unate covering no Dispositivo Vivo: como tabelas de prime implicants reduzem a um set-cover unate, e o que o branching faz quando não resta prime essencial?",
  "path.consensus_theorem":
    "Teorema do consenso no Dispositivo Vivo: como xy + x'z implica consenso yz, e como isso remove hazards static-1 num cover?",
  "path.unit_interval_ber":
    "Unit interval / BER floor no Dispositivo Vivo: o que é um UI num link serial, e como um BER floor difere de uma curva bathtub inclinada?",
  "path.vmin_shmoo":
    "Vmin / shmoo no Dispositivo Vivo: o que um shmoo tensão-frequência mostra sobre guardband, e por que paredes de Vmin aparecem antes de fail funcional duro?",
  "path.transition_path_delay_fault":
    "Fault transition vs path-delay no Dispositivo Vivo: como slow-to-rise/fall num gate difere de path-delay ao longo de uma cadeia, e que padrões at-speed miram?",
  "path.mesif_token":
    "MESIF / token coherence no Dispositivo Vivo: o que o estado Forward adiciona além de MESI, e como contagem de tokens pode substituir snoops broadcast?",
  "path.nvlink_scaleup":
    "Scale-up classe NVLink no Dispositivo Vivo: o que um fabric GPU/acelerador de alta bandwidth compra versus PCIe, e que custo coerência/ordenação ainda tem?",
  "path.plesiochronous_link":
    "Link plesiochronous no Dispositivo Vivo: como clocks independentes quase iguais derivam, e o que buffering elástico absorve sem PLL compartilhado?",
  "path.fext_next":
    "FEXT / NEXT no Dispositivo Vivo: como crosstalk far-end versus near-end acopla diferente em pares diferenciais, e o que spacing/shielding corta em cada um?",
  "path.cfet_self_heat":
    "CFET / self-heat no Dispositivo Vivo: o que stacking complementary FET compra para densidade, e por que self-heating ainda derata mobility/timing?",
  "path.ijtag_p1687":
    "IJTAG / P1687 no Dispositivo Vivo: como redes de acesso a instrumentos estendem boundary scan, e o que um path segment-insertion-bit habilita sem um TAP IR enorme?",
  "path.lvf_socv":
    "LVF / SOCV no Dispositivo Vivo: como liberty variation format ou OCV estatístico derata delay de path além de tabelas AOCV, e o que cantos sigma significam?",
  "path.qfactor_bathtub":
    "Q-factor / bathtub no Dispositivo Vivo: como Q relaciona BER à abertura do eye, e o que uma parede vertical de bathtub versus floor diz sobre jitter determinístico vs aleatório?",
  "path.sparam_il_rl":
    "S-parameters IL/RL no Dispositivo Vivo: o que insertion loss e return loss dizem sobre um canal, e por que ambos importam antes do budget de EQ?",
  "path.loopback_prbs":
    "Loopback PRBS no Dispositivo Vivo: como loopback near-end ou far-end isola falhas de SERDES vs canal, e o que um PRBS conhecido pega?",
  "path.bspdn_backside":
    "BSPDN backside power no Dispositivo Vivo: como a rede de power delivery no backside libera tracks de sinal no front-side, e que resistência de via ainda queima IR drop?",
  "path.xfill_atpg":
    "X-fill ATPG no Dispositivo Vivo: como preencher bits don't-care após ATPG corta power ou sobe coverage, e o que random versus adjacent fill troca?",
  "path.hbm3_stack":
    "Stack HBM3 no Dispositivo Vivo: o que bandwidth de interposer 2.5D compra versus GDDR, e que restrições térmicas/TSV permanecem?",
  "path.cxl_mem_cache":
    "CXL.mem vs CXL.cache no Dispositivo Vivo: qual protocolo deixa um device hospedar memória versus cachear memória do host, e que tráfego de coerência cada um cria?",
  "path.fsm_assertion_cover":
    "Cover de assertion FSM no Dispositivo Vivo: como propriedades cover/assume/assert pegam arcos ilegais que testes funcionais perdem, e o que vacuity ainda esconde?",
  "path.baud_ui_channel":
    "Baud / UI channel budget no Dispositivo Vivo: como baud rate e unit interval definem largura do eye antes de ISI, e o que um channel budget aloca a package vs board?",
  "path.flight_time_ddr":
    "Flight time / strobe DDR no Dispositivo Vivo: como flight time da placa define budget de skew DQS-DQ, e o que write-leveling compensa?",
  "path.cdr_lock_time":
    "Tempo de lock de CDR no Dispositivo Vivo: o que um loop de clock-data recovery precisa antes de dados válidos, e por que lock longo dói em links bursty?",
  "path.chiplet_ucie_bump":
    "Bumps UCIe de chiplet no Dispositivo Vivo: o que bumps de packaging avançado compram para bandwidth/energia die-to-die, e que repair/redundancy ainda precisa?",
  "path.chiplets_partition":
    "Partição chiplet no Dispositivo Vivo: quando dividir um SoC entre dies vence limites de yield/reticle, e que latência de interface ainda taxa?",
  "path.fsm_safe_default":
    "FSM safe-default no Dispositivo Vivo: por que todo encoding não usado deve mapear para um estado de recovery, e como isso difere de X-optimism na sim?",
  "path.fsm_overlap_mealy":
    "Inputs Mealy sobrepostos no Dispositivo Vivo: o que encoding de prioridade faz quando dois inputs assertam juntos, e por que saídas Moore evitam esse hazard combo?",
  "path.noise_immunity_margin":
    "Margem de noise immunity no Dispositivo Vivo: como NMH/NML se relacionam a VOH/VIH/VIL/VOL, e o que load/crosstalk faz à margem utilizável?",
  "path.four_state_strength":
    "Drive strength four-state no Dispositivo Vivo: como 0/1 strong vence drives weak/resistive, e o que X significa quando strengths brigam?",
  "path.dont_care_x_prop":
    "X-propagation de don't-care no Dispositivo Vivo: quando X na sim é optimism versus pessimism, e como casez/casex escondem bugs reais?",
  "path.resource_sharing":
    "Resource sharing no Dispositivo Vivo: quando um ALU/multiplier pode ser mux-shared entre ops, e que tradeoff critical-path/área permanece?",
  "path.shannon_cofactor_bdd":
    "Shannon cofactor para BDD no Dispositivo Vivo: como cofactoring recursivo monta um decision diagram, e quando complement edges cortam nós?",
  "path.lsd_uop_cache":
    "LSD / uop cache no Dispositivo Vivo: como um loop-stream detector ou decoded-uop cache corta bandwidth do frontend, e que custo um capacity miss ainda tem?",
  "path.store_set_replay":
    "Store set / load replay no Dispositivo Vivo: como um preditor store-set rastreia dependências prováveis de memória, e que custo um load replay tem numa predição ruim?",
  "path.alias_predictor":
    "Preditor de alias de memória no Dispositivo Vivo: o que ele advinha sobre overlap load/store, e como isso habilita bypass especulativo sem endereço completo?",
  "path.spec_store_bypass":
    "Speculative store bypass no Dispositivo Vivo: que tensão segurança/correção existe quando loads mais jovens fazem bypass de stores mais velhos, e o que fencing faz?",
  "path.partial_reg_merge":
    "Merge de partial-register no Dispositivo Vivo: por que escrever AL depois de RAX cria um uop de merge, e como isso stall o frontend/rename?",
  "path.allocator_rename_stall":
    "Stall de allocator / rename no Dispositivo Vivo: que limites estruturais (ROB, free list PRF, filas load/store) param allocate mesmo com uops ready?",
  "path.footless_np_domino":
    "Footless / np-domino no Dispositivo Vivo: o que remover o device foot compra de velocidade, e como np-domino restaura níveis entre estágios dinâmicos?",
  "path.branching_effort":
    "Branching effort no Dispositivo Vivo: como logical effort conta fanout off-path, e por que branching multiplica path effort além do stage effort puro?",
  "path.bondwire_substrate":
    "Bond-wire / ruído de substrate no Dispositivo Vivo: como indutância de bond do package e acoplamento de substrate injetam bounce em ilhas quietas analógicas/digitais?",
  "path.deep_nwell_triple":
    "Deep n-well / triple-well no Dispositivo Vivo: como p-wells isolados cortam ruído de substrate em blocos sensíveis, e que tradeoffs de latchup permanecem?",
  "path.confidence_path_hist":
    "Confidence / path history no Dispositivo Vivo: como um counter de confidence gateia predição agressiva, e o que path history adiciona além de histórico global/local de branch?",
  "path.eol_via_rule":
    "End-of-line / via enclosure no Dispositivo Vivo: por que regras de spacing end-of-line de metal e via enclosure protegem yield, e o que dummy metal ainda corrige em CMP?",
  "path.fsm_one_hot_hazard":
    "Hazard de decode one-hot FSM no Dispositivo Vivo: como glitches multi-hot durante transição criam saídas falsas, e o que saídas registradas ou códigos grayish mitigam?",
  "path.return_stack_ras":
    "Return stack (RAS) no Dispositivo Vivo: como um call empurra um endereço de retorno e ret faz pop, e o que overflow/underflow faz à taxa de mispredict?",
  "path.indirect_target_btb":
    "Indirect target / BTB no Dispositivo Vivo: como um branch target buffer cacheia destinos de jumps indiretos, e por que polymorphism o thrash?",
  "path.checkpoint_rename_clear":
    "Checkpoint rename / pipeline clear no Dispositivo Vivo: o que um checkpoint de rename restaura após mispredict, e como um pipeline clear difere de um stall suave?",
  "path.flag_merge_partial":
    "Flag merge / partial flags no Dispositivo Vivo: por que updates parciais de flags forçam merges em ISAs estilo x86, e o que rename faz para escondê-los?",
  "path.nonly_pass_keeper":
    "N-only pass / keeper contention no Dispositivo Vivo: que degradação de nível um pass só-nMOS cria, e como um keeper luta contention sem lutar writes?",
  "path.litho_hotspot_eol":
    "Litho hotspot / end-of-line no Dispositivo Vivo: como hotspots de printability forçam regras de layout, e o que extensões end-of-line previnem de metal pullback?",
  "path.bpu_update_timing":
    "Timing de update BPU no Dispositivo Vivo: quando preditores de branch treinam relativos a retire vs execute, e que custo a poluição de wrong-path ainda tem?",
  "path.return_stack_security":
    "Segurança de RAS no Dispositivo Vivo: como ataques estilo ROP abusam predição de retorno, e o que shadow stacks ou checks estilo CET adicionam?",
  "path.return_loss_flight":
    "Return loss vs flight time no Dispositivo Vivo: como RL mostra mismatch de impedância enquanto flight time define delay; quando cada um domina a margem do link?",
  "path.unate_vs_binate":
    "Unate vs binate covering no Dispositivo Vivo: quando uma matriz de covering é unate (sem ambas polaridades), e por que binate covering precisa de branching?",
  "path.fsm_retimed_output":
    "Saídas FSM retimed no Dispositivo Vivo: como mover registradores através de lógica combo encurta critical path, e que contrato de latência/IO ainda vale?",
  "path.triple_well_isolation":
    "Isolamento triple-well no Dispositivo Vivo: como p-wells isolados em deep n-well cortam bounce digital no analógico, e o que contatos de well ainda devem fornecer?",
  "path.setup_hold_race":
    "Race setup vs hold no Dispositivo Vivo: por que o mesmo path curto que ajuda setup pode violar hold, e como delay pads corrigem um sem quebrar o outro?",
  "path.mealy_moore_io_contract":
    "Contrato I/O Mealy vs Moore no Dispositivo Vivo: qual estilo pode mudar saídas no mesmo ciclo que as entradas, e que latência de handshake isso implica num porto?",
  "path.sign_extend_vs_zero":
    "Sign-extend vs zero-extend no Dispositivo Vivo: quando um immediate RISC-V deve sign-extend, e que bug zero-extender um offset de branch negativo causa?",
  "path.demorgan_bubble_push":
    "Bubble-push De Morgan no Dispositivo Vivo: como empurrar bubbles através de um gate dualiza AND/OR, e por que isso preserva função mudando estrutura?",
  "path.byte_enable_store":
    "Byte enables em stores no Dispositivo Vivo: como um store estreito usa byte enables dentro de uma word do barramento, e o que acontece se a máscara de enable estiver errada?",
  "path.virt_phys_translate":
    "Translate virtual-to-physical no Dispositivo Vivo: o que um TLB hit devolve versus um page-table walk, e como isso difere de um path de cache miss puro?",
  "path.ready_valid_fire":
    "Regra de fire ready/valid no Dispositivo Vivo: quando um beat transfere, quem pode baixar ready para backpressure, e como isso não é hazard de dados de pipeline?",
  "path.static_noise_margin":
    "Static noise margin no Dispositivo Vivo: defina NMH e NML a partir de VOH/VIH/VIL/VOL, e o que load faz à margem utilizável numa cadeia longa?",
  "path.ratioed_vs_complementary":
    "CMOS ratioed vs complementary no Dispositivo Vivo: por que complementary restaura rails cheios enquanto VOL ratioed depende de razões de força?",
  "path.forwarding_vs_stall":
    "Forwarding vs stall no Dispositivo Vivo: quais hazards de dados o forwarding consegue limpar, e quais casos load-use ainda precisam de bubble?",
  "path.cla_gp_terms":
    "Termos generate/propagate de CLA no Dispositivo Vivo: defina G e P para um bit, e como eles encurtam carry versus ripple puro?",
  "path.mealy_moore_latency_port":
    "Latência de porto Mealy/Moore no Dispositivo Vivo: qual estilo reage no mesmo ciclo num porto de saída, e quando um handshake precisa de um beat registrado extra?",
  "path.kmap_prime_essential":
    "Primes essenciais de K-map no Dispositivo Vivo: como um minterm coberto por só um prime força esse implicant em toda cobertura mínima?",
  "path.sop_pos_dual":
    "Dual SOP/POS no Dispositivo Vivo: quando uma cobertura de células 0 prefere maxterms POS, e como dualizar troca a estrutura AND/OR?",
  "path.fsm_reset_release_sync":
    "Sync de soltura de reset FSM no Dispositivo Vivo: por que assert de reset async pode ser async mas a soltura deve ser sincronizada, e que estado ilegal isso evita?",
  "path.fsm_priority_arc":
    "Arcos de prioridade FSM no Dispositivo Vivo: como inputs simultâneos precisam de prioridade documentada, e o que um case incompleto cria de latch no next-state combo?",
  "path.full_case_parallel":
    "full_case / parallel_case no Dispositivo Vivo: que optimism de síntese cada diretiva habilita, e como isso pode discordar do comportamento X da simulação?",
  "path.operator_sharing_mux":
    "Árvore mux de operator sharing no Dispositivo Vivo: quando um adder é time-multiplexed entre statements, e que hazard de select aparece se enables se sobrepõem?",
  "path.vol_voh_chain":
    "Budget de cadeia VOL/VOH no Dispositivo Vivo: como gates sucessivos comem noise margin, e quando uma cadeia longa precisa de restoration ou hops mais curtos?",
  "path.z_state_pull":
    "Rede de pull em Z-state no Dispositivo Vivo: o que um net flutuante lê sem pull, e como pull-up/down fraco define idle sem lutar com drivers?",
  "path.multi_cycle_exception":
    "Exceção multicycle path no Dispositivo Vivo: quando STA pode permitir N ciclos para um path, e que disciplina de enable ainda deve proteger estado arquitetural?",
  "path.false_path_exception":
    "Exceção false path no Dispositivo Vivo: por que um path estruturalmente conectado pode ser timing-false, e o que over-constrain como setup real custa?",
  "path.transmission_gate_levels":
    "Níveis de transmission-gate no Dispositivo Vivo: o que um TG completo passa que nMOS-only não passa, e por que body effect ainda importa no stack?",
  "path.skid_elastic_slot":
    "Slot skid / elastic no Dispositivo Vivo: como um beat registrado extra preserva throughput ready/valid sob backpressure downstream?",
  "path.exam_transfer_loop":
    "Loop de transferência do exam no Dispositivo Vivo: como um path exam cronometrado falho mapeia domínios fracos para labs de rebuild e eletivas de especialidade sem hard lock?",
  "path.gate2_optional_depth":
    "Profundidade opcional Gate-2 no Dispositivo Vivo: por que itens avançados de microarch/memória ficam transferência opcional após honestidade do eixo, não uma parede de softlock?",
  "path.stranger_softlock_law":
    "Lei de softlock para estranhos no Dispositivo Vivo: o que tentar antes do escape de trava (Test structure, coach, FAQ de Suporte, exportar backup), e o que o escape não apaga?",
  "path.living_device_law":
    "Lei do Dispositivo Vivo no Dispositivo Vivo: por que lâmpadas e física four-state decidem a verdade sobre o texto do coach, e o que Transferência completa ainda exige?",
  "path.empty_endgame_physics":
    "Física de empty endgame no Dispositivo Vivo: por que free build após clear do eixo ainda exige lâmpadas honestas, e por que isso não é tela de créditos?",
  "path.deck_softlock_same":
    "Mesma lei de softlock no Deck no Dispositivo Vivo: por que o layout Steam Deck muda alvos mas não a lei de softlock, o FAQ de Suporte ou a física do Dispositivo Vivo?",
  "path.path_choice_depth":
    "Profundidade de path choice no Dispositivo Vivo: como escolhas de path de arquitetura aprofundam labs de factory após a cert sem substituir honestidade das lâmpadas?",
  "path.code_is_structure_law":
    "Lei code-is-structure no Dispositivo Vivo: por que movimentos de pinos seguem a expressão, e que checagem de honestidade ainda roda após edits de HDL?",
  "path.transfer_complete_optional":
    "Transferência completa opcional no Dispositivo Vivo: que badge de maestria Transferência completa marca, e por que fica opcional após rebuilds em labs vivos mais densos?",
  "path.support_faq_before_escape":
    "FAQ de Suporte antes do escape no Dispositivo Vivo: qual ordem de softlock (exportar backup → FAQ → coach/seed → escape) mantém arquivos de circuito seguros?",
  "path.closed_tool_not_softlock":
    "Mesa closed-tool não é softlock no Dispositivo Vivo: por que mesas escuras de CMOS/hazard/barramento são pressão de currículo, não motivo para apagar progresso?",
  "path.specialty_elective_handoff":
    "Handoff de eletiva de especialidade no Dispositivo Vivo: como domínios fracos do exam abrem labs vivos mais densos e eletivas closed-tool sem uma segunda parede?",
  "path.gray_code_encoding":
    "Encoding gray-code no Dispositivo Vivo: por que estados adjacentes diferem em um bit, e como isso corta hazards de transição multi-bit vs encoding binário?",
  "path.setup_slack_budget":
    "Budget de setup slack no Dispositivo Vivo: o que slack positivo significa após clock skew e jitter, e quando um path precisa de retiming vs célula mais rápida?",
  "path.hold_fix_buffer":
    "Buffer de hold-fix no Dispositivo Vivo: por que violação de min-delay precisa de inserção de delay, e como over-buffering pode roubar setup slack na mesma borda?",
  "path.clock_skew_budget":
    "Budget de clock-skew no Dispositivo Vivo: como useful skew pode ajudar setup mas machucar hold, e o que OCV/jitter ainda deve deixar na margem?",
  "path.write_leveling_train":
    "Write leveling no Dispositivo Vivo: como o training DQS-to-CK alinha bordas de write por rank, e o que falha se leveling for pulado em topologia fly-by?",
  "path.zq_calibration":
    "Calibração ZQ no Dispositivo Vivo: por que a DRAM recalibra periodicamente ODT/drive strength, e o que o drift de temperatura faz à integridade de sinal sem isso?",
  "path.bank_group_timing":
    "Timing de bank-group no Dispositivo Vivo: como tCCD_L vs tCCD_S muda o espaçamento CAS back-to-back, e por que schedulers preferem bank groups diferentes?",
  "path.hbm_tsv_stack":
    "Stack HBM TSV no Dispositivo Vivo: o que vias through-silicon compram em densidade de bandwidth, e que risco térmico/yield stacks multi-die adicionam?",
  "path.ucie_die_to_die":
    "UCIe die-to-die no Dispositivo Vivo: o que links standard de advanced package fornecem vs PHYs proprietários, e como isso habilita chiplets multi-vendor?",
  "path.quine_mccluskey_table":
    "Tabela Quine-McCluskey no Dispositivo Vivo: como charts de prime implicant marcam colunas essenciais, e quando covers cíclicos precisam de branching vs Petrick?",
  "path.dont_care_cover":
    "Cobertura don't-care no Dispositivo Vivo: quando entradas X podem ser tratadas como 1 para ampliar primes, e por que não devem forçar minterms do ON-set incorretamente?",
  "path.jitter_ssc_margin":
    "Margem jitter/SSC no Dispositivo Vivo: como period jitter e clock spread-spectrum comem budget de setup/hold, e o que a margem residual ainda deve cobrir?",
  "path.petrick_cyclic_cover":
    "Cover cíclico Petrick no Dispositivo Vivo: quando o chart de primes não tem coluna essencial, como Petrick/branching escolhe um cover irredundante mínimo?",
  "path.hazard_free_cover":
    "Cover hazard-free no Dispositivo Vivo: quais product terms de consenso matam hazards static-1, e por que um SOP mínimo nem sempre é hazard-free?",
  "path.one_hot_hazard":
    "Hazard de encoding one-hot no Dispositivo Vivo: que glitch multi-hot ilegal aparece nas transições, e como one-hot sincronizado ou gray coding reduz isso?",
  "path.async_assert_sync_deassert":
    "Reset async-assert / sync-deassert no Dispositivo Vivo: por que o assert pode ser assíncrono mas a soltura deve ser sincronizada, e o que o sincronizador dual-FF protege?",
  "path.wallace_dadda_tree":
    "Árvore Wallace/Dadda no Dispositivo Vivo: como a altura de redução de partial products cai antes do CPA final, e o que Dadda troca vs Wallace em contagem de compressores?",
  "path.carry_save_adder":
    "Adder carry-save no Dispositivo Vivo: por que CSA adia o propagate de carry num somatório multi-operando, e quando o CPA final ainda domina o delay?",
  "path.read_gate_training":
    "Read-gate training no Dispositivo Vivo: como janelas de read-enable DQS são centradas por rank, e como fica o colapso do eye quando o training está stale?",
  "path.refresh_steal":
    "Refresh steal no Dispositivo Vivo: como controladores escondem tRFC atrás de banks ociosos, e que penhasco de bandwidth aparece quando refresh não pode ser roubado?",
  "path.tlb_shootdown":
    "TLB shootdown no Dispositivo Vivo: apos write de PTE, nomeie por que cada hart pode precisar de invalidate e o que ASID ainda marca.",
  "path.load_queue_disambig":
    "Desambiguação load-queue no Dispositivo Vivo: como loads mais novos checam stores mais velhos por overlap de endereço, e o que o replay de memory-order violation repara?",
  "path.directory_coherence":
    "Coerência por diretório no Dispositivo Vivo: como um home node rastreia sharers sem broadcast snoopy completo, e o que overflow/evict de entry faz a sharers silenciosos?",
  "path.privilege_pmp":
    "Privilege / PMP no Dispositivo Vivo: como modos machine/supervisor/user mais physical memory protection isolam DMA e código untrusted de regiões secretas?",
  "path.satp_sv39_walk":
    "Walk satp / Sv39 no Dispositivo Vivo: como MODE+PPN selecionam a raiz, e o que um PTE folha de três níveis ainda deve checar em V/R/W/X/U?",
  "path.sfence_vma":
    "sfence.vma no Dispositivo Vivo: depois de um store de PTE folha, por que o software deve fazer fence de entradas TLB stale, e o que bits ASID/global mudam no raio de explosão?",
  "path.btb_alias_collision":
    "Colisão de alias BTB no Dispositivo Vivo: como dois branches compartilhando slot tag/index roubam predições, e o que aliasing de tag parcial custa na taxa de mispredict?",
  "path.ras_mispredict_recover":
    "Recuperação de mispredict RAS no Dispositivo Vivo: quando um call/return especulativo corrompe a stack, como checkpoint/rebuild restaura o caminho do endereço de retorno?",
  "path.mem_dep_predictor":
    "Preditor de dependência de memória no Dispositivo Vivo: como store-set/MD predictors adivinham ordem load-store, e o que acontece num replay de mispredict de dependência?",
  "path.inclusive_exclusive_cache":
    "Cache inclusive vs exclusive no Dispositivo Vivo: que inclusão garante para snoop filters, e que duplicação de capacidade hierarquias exclusive evitam?",
  "path.stack_sizing_ratio":
    "Ratio de sizing de stack CMOS no Dispositivo Vivo: por que nMOS em série num NAND precisam de devices mais largos para rise/fall iguais, e como o ratio de mobilidade entra na conta de width?",
  "path.np_domino_logic":
    "Lógica NP-domino no Dispositivo Vivo: como estágios dinâmicos N/P alternados removem inversores entre blocos domino, e que regras de foot/keeper ainda valem?",
  "path.keeper_ratio":
    "Keeper ratio no Dispositivo Vivo: como um half-keeper fraco luta contra leakage sem overpower no stack de evaluate, e que faixa de ratio é típica?",
  "path.stack_effect_leakage":
    "Leakage stack-effect no Dispositivo Vivo: por que devices series-off vazam menos que um único FET off, e como a tensão do nó intermediário habilita o efeito?",
  "path.booth_encoding":
    "Encoding Booth no Dispositivo Vivo: como a recodificação de partial products corta linhas, e que cuidado de sign-extension permanece na borda da árvore CSA?",
  "path.logical_effort_path":
    "Path de logical effort no Dispositivo Vivo: como G·H·B define stage effort, e quando adicionar estágios vence um único gate enorme em delay FO4?",
  "path.velocity_saturation":
    "Velocity saturation no Dispositivo Vivo: como carriers short-channel param de obedecer mobilidade linear, e o que isso faz às expectativas de Id vs overdrive?",
  "path.body_effect_vth":
    "Body effect Vth no Dispositivo Vivo: por que reverse bias source-body sobe o threshold, e como nMOS empilhados num NAND sentem isso nos nós intermediários?",
  "path.dibl_barrier":
    "Abaixamento de barreira DIBL no Dispositivo Vivo: como a tensão de dreno amolece a barreira de source em devices curtos, e o que isso faz a off-current e roll-off de Vth?",
  "path.fo4_inverter_delay":
    "Delay de inversor FO4 no Dispositivo Vivo: por que fanout-of-4 é uma régua portátil de tecnologia, e como path effort compara estágios em unidades FO4?",
  "path.miller_capacitance":
    "Capacitância Miller no Dispositivo Vivo: como Cgd gate-drain multiplica durante switching, e por que infla a carga efetiva além dos números Ciss do datasheet?",
  "path.crosstalk_victim":
    "Crosstalk vítima/agressor no Dispositivo Vivo: como switching simultâneo acopla ruído numa vítima quieta, e o que espaçamento/blindagem/return paths cortam?",
  "path.elmore_wire_delay":
    "Delay Elmore de fio no Dispositivo Vivo: como RC distribuído soma ri·Cdownstream, e quando inserção de repeater vence um net longo passivo?",
  "path.repeater_insertion":
    "Inserção de repeater no Dispositivo Vivo: por que o delay cresce ~L² em fios sem buffer, e como o espaçamento ótimo de repeater troca delay de buffer vs RC do fio?",
  "path.credit_flow_control":
    "Flow control credit-based no Dispositivo Vivo: como créditos downstream previnem overrun de buffer sem um fio de stall ready/valid em cada hop?",
  "path.virtual_channel_router":
    "Router de virtual-channel no Dispositivo Vivo: como múltiplos VCs multiplexam um link físico, e que HOL blocking uma única fila causaria?",
  "path.wormhole_routing":
    "Roteamento wormhole no Dispositivo Vivo: como flits avançam antes do pacote inteiro chegar, e que risco de deadlock vs store-and-forward isso troca?",
  "path.clock_mesh_tree":
    "Clock mesh vs tree no Dispositivo Vivo: o que shorting de skew uma mesh compra, e que custo de power/routing trees evitam em dies menores?",
  "path.pll_dll_lock":
    "Lock PLL/DLL no Dispositivo Vivo: como o alinhamento de fase gera ou deskew clocks, e que budgets de lock-time/jitter ainda batem em setup/hold?",
  "path.serdes_cdr_lock":
    "Lock SerDes CDR no Dispositivo Vivo: como clock-data recovery amostra mid-eye sem clock forwarded, e que offset PPM ele deve rastrear?",
  "path.srt_division_radix":
    "Radix de divisão SRT no Dispositivo Vivo: como dígitos de quociente redundantes sobrepõem partial remainders, e por que radix maior corta iterações ao custo de tabela?",
  "path.unate_recursive_cover":
    "Cover recursivo unate no Dispositivo Vivo: como recursão de cofator monta um cover, e quando blocking binate precisa de case splits vs simplify unate?",
  "path.snm_butterfly":
    "SNM butterfly no Dispositivo Vivo: como o maior quadrado aninhado na curva butterfly mede static noise margin, e o que low-Vdd faz ao SNM?",
  "path.subthreshold_leakage":
    "Leakage subthreshold no Dispositivo Vivo: por que Id não vai a zero abaixo de Vth, e como temperatura e escolha de Vth definem standby power?",
  "path.bti_aging":
    "Envelhecimento BTI no Dispositivo Vivo: como bias-temperature instability desloca Vth ao longo da vida, e que guardband ou adaptivity compensa timing?",
  "path.electromigration_rule":
    "Regra de electromigration no Dispositivo Vivo: por que densidade de corrente DC limita lifetime do fio, e como metais mais largos ou arrays de via sobem o budget EM?",
  "path.power_gating_header":
    "Header de power-gating no Dispositivo Vivo: como sleep transistors cortam domínios de leakage, e que custo de wake latency / rush current ainda resta?",
  "path.clock_gating_enable":
    "Enable de clock-gating no Dispositivo Vivo: como células AND/ICG param toggles inúteis, e que setup de enable até o gate ainda é exigido?",
  "path.dvfs_operating_point":
    "Ponto de operação DVFS no Dispositivo Vivo: como pares voltage-frequency trocam energia vs throughput, e o que timing/guardband ainda limita no bin mais baixo?",
  "path.dark_silicon":
    "Dark silicon no Dispositivo Vivo: por que power density impede todos os transistores de switchar ao mesmo tempo, e como specialization ou sparse activation responde?",
  "path.roofline_model":
    "Modelo roofline no Dispositivo Vivo: como arithmetic intensity fica sob tetos de compute e bandwidth, e o que move um kernel de memory-bound para compute-bound?",
  "path.amdahl_speedup":
    "Speedup de Amdahl no Dispositivo Vivo: como a fração serial limita o speedup paralelo, e por que otimizar só a parte paralela eventualmente achata?",
  "path.gustafson_scaled":
    "Speedup escalado de Gustafson no Dispositivo Vivo: como crescer o problema com os cores mantém a fração serial pequena, e quando esse modelo cabe melhor que Amdahl?",
  "path.littles_law_queue":
    "Fila da lei de Little no Dispositivo Vivo: como L=λW liga ocupação, taxa de chegada e latência no sizing de ROB/LQ/SQ, e o que acontece se λ excede o serviço?",
  "path.iron_law_cpi":
    "CPI iron-law no Dispositivo Vivo: como time = IC × CPI × Tclk decompõe performance, e qual termo ISA, microarch e circuito cada um possui?",
  "path.critical_word_first":
    "Critical-word-first no Dispositivo Vivo: como um fill de cache devolve a word do miss antes da linha inteira, e o que early-restart faz pela latência do load?",
  "path.write_allocate_policy":
    "Política write-allocate no Dispositivo Vivo: quando um write miss busca a linha vs write-no-allocate, e o que stores streaming preferem?",
  "path.fp_round_modes":
    "Modos de round FP no Dispositivo Vivo: como RNE vs RTZ/RU/RD mudam resultados sticky, e por que IEEE-754 exige default ties-to-even exato?",
  "path.jtag_tap_boundary":
    "JTAG TAP / boundary scan no Dispositivo Vivo: como TMS percorre a state machine do TAP, e o que células de boundary-scan habilitam sem probes no package?",
  "path.scan_chain_atpg":
    "Scan chain ATPG no Dispositivo Vivo: como shift/capture transforma lógica sequencial em padrões combinacionais, e o que cobertura stuck-at de ATPG ainda perde?",
  "path.mbist_lbist":
    "MBIST/LBIST no Dispositivo Vivo: como geradores de padrão on-chip testam arrays e lógica sem vetores ATE, e que caminhos de repair/signature retornam?",
  "path.dft_compression":
    "Compressão DFT no Dispositivo Vivo: como decompress/compactors on-chip cortam contagem de canais do tester, e o que X-masking ainda protege nas signatures?",
  "path.secded_ecc":
    "ECC SECDED no Dispositivo Vivo: como códigos Hamming de distância-4 corrigem erros single e detectam double, e onde o decode de syndrome fica no read path?",
  "path.soft_error_ser":
    "Soft-error SER no Dispositivo Vivo: como particle strikes alteram bits sem dano permanente, e o que ECC/scrubbing/hardening corta na taxa FIT?",
  "path.hot_carrier_injection":
    "Hot-carrier injection no Dispositivo Vivo: como carriers de alto campo danificam óxido ao longo da vida, e que regras de stress Vds / lifetime guardam contra HCI?",
  "path.charge_sharing_dynamic":
    "Charge sharing dinâmico no Dispositivo Vivo: como capacitância intermediária rouba nível de precharge, e o que keepers ou devices de precharge previnem de falha lógica?",
  "path.ir_drop_decap":
    "IR drop & decap no Dispositivo Vivo: como corrente de supply pela resistência do grid derruba Vdd, e o que capacitância de decoupling restaura de margem di/dt?",
  "path.crpr_cppr":
    "CRPR/CPPR no Dispositivo Vivo: por que pessimismo de common-path é removido de launch/capture, e o que reconvergência ainda mantém como skew real?",
  "path.mcmm_corners":
    "Cantos MCMM no Dispositivo Vivo: como STA multi-corner multi-mode cobre matrizes PVT×mode, e por que um único canto de setup nunca basta?",
  "path.aocv_pocv":
    "AOCV/POCV no Dispositivo Vivo: como derates por contagem de estágios ou estatísticos substituem OCV flat, e o que a profundidade do path faz à tabela de derate?",
  "path.glitch_power":
    "Glitch power no Dispositivo Vivo: como hazards reconvergentes causam transitions extras, e o que balancing ou retiming corta de desperdício dinâmico?",
  "path.async_fifo_gray":
    "Ponteiros gray de async FIFO no Dispositivo Vivo: por que códigos gray cruzam clock domains com segurança, e o que full/empty ainda precisa de comparações sincronizadas?",
  "path.stuck_at_fault_model":
    "Modelo de fault stuck-at no Dispositivo Vivo: o que abstrações sa0/sa1 cobrem em ATPG, e quais faults de delay/bridge elas perdem sistematicamente?",
  "path.precise_exception":
    "Exceção precisa no Dispositivo Vivo: por que instruções mais antigas devem parecer totalmente completas e as mais novas de modo algum, e como o commit do ROB impõe essa ilusão?",
  "path.imprecise_exception":
    "Exceção imprecisa no Dispositivo Vivo: quando a máquina reporta fault sem um único PC de restart, e o que a recuperação em software fica mais difícil?",
  "path.interrupt_latency":
    "Latência de interrupt no Dispositivo Vivo: quantos ciclos passam do assert até a primeira instrução do handler, e quais drains de pipeline ou stalls de scoreboard dominam?",
  "path.plic_vector_interrupt":
    "Interrupt PLIC / vetorado no Dispositivo Vivo: como um controller de plataforma prioriza fontes, e o que uma base+cause vetorada compra vs um único entry point?",
  "path.page_walk_levels":
    "Níveis de page-walk no Dispositivo Vivo: como page tables multi-nível trocam memória por latência de walk, e o que um TLB miss ainda paga antes do acesso aos dados?",
  "path.asid_global_pte":
    "ASID / PTE global no Dispositivo Vivo: como address-space IDs evitam flush completo de TLB no context switch, e quando um mapping global ainda fica residente?",
  "path.iommu_device_walk":
    "Walk de device IOMMU no Dispositivo Vivo: por que masters DMA precisam de endereços traduzidos, e o que um device unbound ainda pode corromper sem isolamento IOMMU?",
  "path.mesi_protocol_states":
    "Estados do protocolo MESI no Dispositivo Vivo: o que Modified/Exclusive/Shared/Invalid cada um permite para reads e writes, e qual transição precisa de bus upgrade?",
  "path.false_sharing_line":
    "False sharing no Dispositivo Vivo: como variáveis não relacionadas numa cache line quicam ownership, e o que padding ou layout corrige no ping-pong?",
  "path.memory_model_rvwmo":
    "Modelo de memória RVWMO / TSO no Dispositivo Vivo: quais reorderings load/store são permitidos, e quando fence ou release/acquire é exigido para correção?",
  "path.lr_sc_reservation":
    "Reservação LR/SC no Dispositivo Vivo: como um load-reserved arma um watch numa line, e o que falha de store-conditional significa para progresso lock-free?",
  "path.aba_problem":
    "Problema ABA no Dispositivo Vivo: como um valor muda A→B→A sob um CAS, e por que tagged pointers ou hazard pointers derrotam o false success?",
  "path.watchdog_timeout":
    "Timeout de watchdog no Dispositivo Vivo: como um timer de hardware força recovery se o software para de petting, e que paths de interrupt stuck ele ainda não corrige sozinho?",
  "path.por_brownout":
    "POR / brownout no Dispositivo Vivo: por que power-on reset e detectores de brownout seguram a lógica até os rails serem válidos, e como fica boot metastable sem eles?",
  "path.shannon_expansion_cover":
    "Cover de expansão de Shannon no Dispositivo Vivo: como f = x·fx + x'·fx' monta uma decision tree, e quando compartilhar cofatores isomorfos comprime o BDD?",
  "path.lockstep_compare":
    "Compare lockstep no Dispositivo Vivo: como dual cores executam o mesmo stream e um comparator pega divergência, e que faults common-mode ainda escapam?",
  "path.wakeup_select_logic":
    "Lógica wakeup/select no Dispositivo Vivo: como um grant escolhe entre uops ready após tag match, e que regras de age/priority previnem starvation?",
  "path.bypass_network_forward":
    "Forward de bypass network no Dispositivo Vivo: como result buses pulam o writeback do RF para dependentes back-to-back, e que paths de meio ciclo ainda arriscam?",
  "path.load_hit_store":
    "Load-hit-store no Dispositivo Vivo: quando um load mais novo sobrepõe bytes de um store mais velho, e que stall ou forward do store buffer repara correção?",
  "path.in_order_commit":
    "Commit in-order no Dispositivo Vivo: por que a retirement do ROB é oldest-first mesmo com execute OOO, e como isso restaura exceções precisas?",
  "path.msi_protocol_states":
    "Estados do protocolo MSI no Dispositivo Vivo: o que Modified/Shared/Invalid permitem vs MESI, e que otimização exclusive clean o MESI adiciona?",
  "path.write_invalidate_vs_update":
    "Write-invalidate vs write-update no Dispositivo Vivo: como protocolos invalidate cortam bandwidth em lines clean amplamente shared, e quando update protocols vencem?",
  "path.stride_prefetcher":
    "Prefetcher stride no Dispositivo Vivo: como deltas constantes treinam streams, e que estruturas linked irregulares ainda thrasham com prefetch ruim?",
  "path.inclusive_l3_filter":
    "Filtro L3 inclusive no Dispositivo Vivo: como inclusion deixa snoop filters rastrear lines de níveis inferiores, e que duplicação de capacidade designs exclusive evitam?",
  "path.lsq_age_order":
    "Age order LSQ no Dispositivo Vivo: por que loads e stores guardam tags de program order mesmo com endereços desconhecidos, e o que replay corrige num guess errado?",
  "path.store_set_predictor":
    "Preditor store-set no Dispositivo Vivo: como PCs load/store colidentes aprendem dependência, e o que acontece num flush de memory-order violation?",
  "path.espresso_minimize":
    "Espresso minimize no Dispositivo Vivo: como expand/irredundant unate recursivo encolhe um cover, e quando don't-cares ampliam primes com segurança?",
  "path.noise_margin_snm_vs_dynamic":
    "SNM vs dynamic noise margin no Dispositivo Vivo: por que SNM butterfly estático difere da tolerância a ruído transitório no switching, e quando cada um limita?",
  "path.cycle_stealing_borrow":
    "Cycle stealing / time borrow no Dispositivo Vivo: como uma soft edge deixa um path pegar emprestado do próximo estágio, e o que hold/min-delay ainda proíbe?",
  "path.snoop_filter_directory":
    "Snoop filter / directory no Dispositivo Vivo: como rastrear presence bits evita broadcast de cada probe, e o que overflow faz a sharers silenciosos?",
  "path.scoreboard_vs_tomasulo":
    "Scoreboard vs Tomasulo no Dispositivo Vivo: que hazards WAW/WAR scoreboards stallam e renaming+RS eliminam, e onde cada um ainda espera RAW?",
  "path.rob_vs_retirement":
    "ROB vs retirement no Dispositivo Vivo: como o reorder buffer rastreia finish antes do estado arquitetado atualizar, e o que squash faz no mispredict?",
  "path.rvv_vector_ops":
    "Ops vetoriais RVV no Dispositivo Vivo: como LMUL/SEW definem o grupo de registradores vetoriais, e o que políticas tail/mask agnostic ainda significam para lanes parciais?",
  "path.rvc_compressed_fetch":
    "Fetch comprimido RVC no Dispositivo Vivo: por que parcels de 16 bits melhoram densidade de I$, e que checks de alignment/illegal-slot o decoder ainda precisa?",
  "path.bitmanip_zba_zbb":
    "Bitmanip Zba/Zbb no Dispositivo Vivo: quais ops de address-generation e bit-basic caem a contagem de instruções, e quando um acelerador custom ainda vence?",
  "path.m_extension_muldiv":
    "Mul/div extensão M no Dispositivo Vivo: como mul/div multi-cycle compartilha uma unidade de execute, e que paths de early-out ou remainder a ISA ainda exige?",
  "path.fpu_fma_subnormal":
    "FPU FMA / subnormais no Dispositivo Vivo: por que multiply-add fundido precisa de um único rounding, e o que flush-to-zero vs underflow gradual muda numericamente?",
  "path.clint_mtime_timer":
    "Timer CLINT mtime no Dispositivo Vivo: como mtime/mtimecmp disparam interrupts de timer, e o que o compartilhamento de memory-map entre harts ainda exige?",
  "path.cordic_rotate":
    "Rotação CORDIC no Dispositivo Vivo: como micro-rotações shift-add convergem ângulo/magnitude, e que fator de gain residual permanece?",
  "path.nco_dds_phase":
    "Fase NCO/DDS no Dispositivo Vivo: como um acumulador de fase + LUT monta um senóide sintonizado digitalmente, e que spurs a truncagem cria?",
  "path.fir_iir_cic":
    "Filtros FIR/IIR/CIC no Dispositivo Vivo: quando FIR de fase linear vence IIR, e o que decimação CIC compra antes de um FIR de cleanup?",
  "path.pulse_toggle_sync":
    "Sincronizador pulse/toggle no Dispositivo Vivo: como um CDC de nível perde pulses de um ciclo, e o que toggle ou handshake os recupera?",
  "path.reset_domain_crossing":
    "Cruzamento de domínio de reset no Dispositivo Vivo: por que async assert / sync deassert ainda precisa de sincronizadores por domínio, e que races de re-reset restam?",
  "path.glitch_free_clock_mux":
    "Mux de clock glitch-free no Dispositivo Vivo: como select break-before-make evita um runt pulse, e que casos com ambos os clocks parados ainda travam?",
  "path.integrated_clock_gate":
    "Clock gate integrado (ICG) no Dispositivo Vivo: como latch+AND param o clock sem glitch no enable, e que setup de enable até o latch ainda precisa?",
  "path.prbs_ber_link":
    "Link PRBS/BER no Dispositivo Vivo: como um PRBS conhecido estressa o eye de um SerDes, e o que o piso de BER diz sobre noise/jitter residual?",
  "path.usb_eth_mac":
    "MAC USB/Ethernet no Dispositivo Vivo: qual split PCS/MAC dono de framing vs line coding, e o que CRC/retry ainda fica acima do PHY?",
  "path.antenna_drc_lvs":
    "Antenna / DRC / LVS no Dispositivo Vivo: como carga de antenna de plasma arrisca óxido de gate, e o que DRC vs LVS cada um prova antes do tapeout?",
  "path.tilelink_chi_fabric":
    "Fabric TileLink/CHI no Dispositivo Vivo: como papéis coherent manager/client diferem de AXI cru, e o que canais probe/ack ainda carregam?",
  "path.axi_ahb_apb":
    "AXI/AHB/APB no Dispositivo Vivo: quando canais burst AXI completos vencem singles AHB, e o que APB ainda dono para periféricos lado CSR?",
  "path.noc_mesh_xy":
    "Roteamento XY de NoC mesh no Dispositivo Vivo: como rotas dimension-order evitam deadlocks, e que turns adaptativos ainda arriscam ciclos de dependência de canal?",
  "path.qos_weighted_rr":
    "QoS weighted RR no Dispositivo Vivo: como pesos compartilham bandwidth do link entre classes de tráfego, e que guards de starvation ainda valem sob flows high-priority bursty?",
  "path.huge_page_cow":
    "Huge page / COW no Dispositivo Vivo: como pages maiores cortam pressão de TLB, e o que copy-on-write ainda faz na primeira write após fork?",
  "path.spectre_constant_time":
    "Spectre / constant-time no Dispositivo Vivo: por que side channels especulativos vazam via timing de cache, e o que paths crypto constant-time recusam indexes data-dependent?",
  "path.hypervisor_h_ext":
    "Hypervisor H-extension no Dispositivo Vivo: como modos VS/VU adicionam camada guest sob HS, e o que walks two-stage ainda custam em TLB misses?",
  "path.iommu_ats_pri":
    "IOMMU ATS/PRI no Dispositivo Vivo: como address translation services cortam TLB misses de device, e o que page request interface ainda precisa de cooperação do host?",
  "path.patrol_scrub_ppr":
    "Patrol scrub / PPR no Dispositivo Vivo: como scrub ECC em background acha faults latentes de DRAM, e o que post-package repair ainda salva antes de falha em campo?",
  "path.lpddr_gddr":
    "LPDDR/GDDR no Dispositivo Vivo: como DRAMs low-power vs graphics trocam pin speed e energia, e o que refresh/training ainda difere de DDR?",
  "path.macro_micro_fusion":
    "Macro/micro-fusion no Dispositivo Vivo: como decoders colapsam cmp+branch ou store-address+data, e o que quebra fusion sob flags parciais ou limites de length?",
  "path.move_elimination":
    "Move elimination no Dispositivo Vivo: como renames de registrador pulam cópia de dados em mov/zero idioms, e o que ainda aloca physical register em side-effects de flags?",
  "path.useful_skew_mcp":
    "Useful skew / multi-cycle path no Dispositivo Vivo: como skew intencional ou exceções MCP pegam tempo emprestado, e o que hold/min-delay ainda proíbe na mesma borda?",
  "path.clock_uncertainty_budget":
    "Budget de clock uncertainty no Dispositivo Vivo: quais termos de jitter/skew/margin encolhem setup slack, e por que STA ainda adiciona uncertainty depois de CRPR?",
  "path.sar_pipeline_adc":
    "ADC SAR / pipeline no Dispositivo Vivo: como SAR binary-search troca latência por área vs estágios pipelined, e o que amplificação de residue ainda precisa?",
  "path.esd_latchup":
    "ESD / latchup no Dispositivo Vivo: como clamp diodes e guard rings protegem pads, e o que SCR parasitário ainda dispara sob corrente de substrate?",
  "path.pcie_tlp_dllp":
    "TLP/DLLP PCIe no Dispositivo Vivo: qual camada dona de headers de transaction vs crédito data-link ACK/NAK, e o que replay ainda recupera?",
  "path.axis_stream_backpressure":
    "Backpressure de stream AXIS no Dispositivo Vivo: como o handshake tValid/tReady stall beats sem dropar, e o que tLast ainda marca?",
  "path.voq_cut_through":
    "VOQ / cut-through no Dispositivo Vivo: como virtual output queues lutam contra HOL blocking, e quando cut-through vence latência store-and-forward?",
  "path.ffe_dfe_ctle":
    "FFE/DFE/CTLE no Dispositivo Vivo: como FIR de TX e EQ continuous-time/decision feedback de RX abrem o eye de um SerDes, e o que PAM4 ainda aperta?",
  "path.rs_fec_ethernet":
    "RS-FEC / FCS Ethernet no Dispositivo Vivo: o que Reed-Solomon compra em links high-loss, e o que CRC/FCS ainda detecta depois do decode?",
  "path.rdma_roce_tso":
    "RDMA/RoCE / TSO no Dispositivo Vivo: como kernel bypass e large-send offload cortam CPU, e o que retransmissão ainda precisa da stack?",
  "path.nvme_sq_cq":
    "SQ/CQ NVMe no Dispositivo Vivo: como filas de submission/completion emparelham doorbells com MSI-X, e o que a profundidade da fila ainda limita de I/O outstanding?",
  "path.virtio_sr_iov":
    "virtio / SR-IOV no Dispositivo Vivo: como virtqueues abstraem devices para guests, e o que multiplexação de VF ainda precisa do PF?",
  "path.smmu_gic_msix":
    "SMMU / GIC / MSI-X no Dispositivo Vivo: como um IOMMU + interrupt controller + vetores message-signaled completam um path de device em SoCs classe ARM?",
  "path.release_acquire_seqcst":
    "Release/acquire vs seq_cst no Dispositivo Vivo: quais reorderings cada memory order permite, e quando um fence completo ainda é exigido?",
  "path.uop_cache_lsd":
    "uop cache / LSD no Dispositivo Vivo: como um decoded-uop cache ou loop-stream detector pula o decoder legacy, e o que capacity misses ainda fazem fallback?",
  "path.branch_fusion_stack_engine":
    "Branch fusion / stack engine no Dispositivo Vivo: como jcc fusion e tracking de RSP cortam uops, e o que ainda quebra sob flags ou calls que modificam stack?",
  "path.write_combining_lfb":
    "Write-combining / LFB no Dispositivo Vivo: como buffers WC e line-fill coalescem tráfego, e que ordering ainda drena antes de um fence?",
  "path.flit_credit_state":
    "FSM de crédito de flit no Dispositivo Vivo: como contagens de crédito por VC gateiam launch de flit, e que leak off-by-one de crédito ainda deadlocks um canal?",
  "path.crc32_fcs_poly":
    "Polinômio CRC32/FCS no Dispositivo Vivo: por que FCS Ethernet usa um poly e check de remainder específicos, e que burst errors ele ainda pode perder vs RS-FEC?",
  "path.checksum_offload_fold":
    "Fold de checksum offload no Dispositivo Vivo: como folding de one's-complement implementa checksums IP/TCP em HW, e o que pseudo-header ainda precisa da stack?",
  "path.march_c_bist":
    "BIST MARCH C no Dispositivo Vivo: quais elementos march pegam faults stuck-at e de transição em arrays, e o que ainda precisa de cobertura separada de coupling?",
  "path.misr_lbist_signature":
    "Signature MISR LBIST no Dispositivo Vivo: como um multiple-input signature register compacta responses, e o que X-masking ainda protege contra poluição de unknowns?",
  "path.extest_ieee1500":
    "EXTEST / IEEE 1500 no Dispositivo Vivo: como boundary-scan EXTEST checa nets de board, e o que um wrapper serial 1500 ainda adiciona dentro de um core?",
  "path.adc_bist_histogram":
    "Histogram ADC BIST no Dispositivo Vivo: como histograms de code-density estimam INL/DNL sem um DAC perfeito, e o que ainda precisa de referência de precisão?",
  "path.dcls_lockstep":
    "Lockstep DCLS no Dispositivo Vivo: como dual cores executam em lockstep com um estágio de compare, e que faults common-mode ainda escapam da detecção?",
  "path.window_watchdog":
    "Watchdog com janela no Dispositivo Vivo: por que petting cedo demais ou tarde demais ambos faultam, e o que um ISR stuck-open ainda não prova sozinho?",
  "path.por_brownout_sequence":
    "Sequência POR/brownout no Dispositivo Vivo: quais thresholds de rail soltam reset, e o que re-brownout durante boot ainda corrompe state machines?",
  "path.lost_clock_monitor":
    "Monitor de lost-clock no Dispositivo Vivo: como uma referência detecta PLL/clock tree mortos, e que safe state o SoC entra antes do tráfego corromper?",
  "path.avfs_ro_aging":
    "AVFS / aging RO no Dispositivo Vivo: como voltage-frequency adaptativo usa sensores ring-oscillator, e que guardband ainda cobre corners de aging rápido?",
  "path.thermal_throttle_tj":
    "Thermal throttle / Tj no Dispositivo Vivo: como sensores de junction temperature cortam freq/voltage, e o que runaway ainda precisa de cooling no package?",
  "path.hybrid_bond_emib":
    "Hybrid bond / EMIB no Dispositivo Vivo: o que advanced packaging compra vs SoC monolítico, e que riscos térmicos/yield multi-die ainda adicionam?",
  "path.ucie_retimer_pam4":
    "Retimer UCIe / PAM4 no Dispositivo Vivo: quando um retimer regenera o eye die-to-die, e o que PAM4 ainda exige de EQ e FEC?",
  "path.moesi_owned_mlc":
    "MOESI Owned / MLC no Dispositivo Vivo: o que Owned adiciona vs MESI para dirty sharing, e como uma slice de mid-level cache ainda filtra snoops?",
  "path.rcu_hazard_pointer":
    "RCU / hazard pointer no Dispositivo Vivo: como readers evitam locks em estruturas shared, e o que grace periods ou retires de HP ainda liberam memória com segurança?",
  "path.sva_vfio":
    "SVA / VFIO no Dispositivo Vivo: como shared virtual addressing deixa devices usarem PTs de processo, e o que VFIO ainda isola do host?",
  "path.congestion_ecn_mark":
    "Marca ECN de congestion no Dispositivo Vivo: como explicit congestion notification marca packets antes do drop, e o que end hosts ainda devem reagir?",
  "path.secure_measured_boot":
    "Secure / measured boot no Dispositivo Vivo: como uma raiz ROM verifica cada estágio, e o que um extend de PCR TPM ainda prova depois do load?",
  "path.puf_trng_entropy":
    "Entropia PUF / TRNG no Dispositivo Vivo: como variação de manufatura ou ruído semeia keys, e que health tests ainda rejeitam fontes de entropia stuck?",
  "path.spdm_link_encrypt":
    "SPDM / link encryption no Dispositivo Vivo: como attestations de identidade de device amarram uma session key, e o que ainda fica acima da criptografia bulk do link?",
  "path.mte_pac_bti_cet":
    "MTE/PAC/BTI/CET no Dispositivo Vivo: quais proteções de tag/auth/branch de hardware param ataques espaciais e de control-flow, e o que o software ainda deve optar por usar?",
  "path.tee_sev_tdx":
    "TEE / SEV / TDX no Dispositivo Vivo: como VMs confidenciais isolam memória do hypervisor, e o que attestation ainda prova para uma parte remota?",
  "path.formal_bmc_sva":
    "Formal BMC / SVA no Dispositivo Vivo: como bounded model checking desenrola properties, e o que cover vs assert ainda significa para completeza?",
  "path.lec_equivalence":
    "Equivalência LEC no Dispositivo Vivo: como compare points provam RTL vs netlist, e que don't-cares não equivalentes ainda exigem waivers?",
  "path.cdc_rdc_lint":
    "Lint CDC/RDC no Dispositivo Vivo: quais checks estruturais pegam sincronizadores faltando ou cruzamentos de reset antes da sim, e o que ainda precisa de review funcional?",
  "path.xprop_gls_sdf":
    "X-prop / GLS / SDF no Dispositivo Vivo: como X-propagation e gate sim anotada com SDF pegam optimism, e o que ainda difere do silício?",
  "path.upf_isolation_retention":
    "UPF isolation / retention no Dispositivo Vivo: como power intent insere células ISO/LS e flops de retention, e que sequências save/restore o software ainda dono?",
  "path.aon_inrush_pdn":
    "AON / inrush / PDN no Dispositivo Vivo: por que islands always-on e power switches em estágios limitam inrush, e que ressonância mid-frequency do PDN ainda precisa de decap?",
  "path.pstate_cstate_rapl":
    "P-state / C-state / RAPL no Dispositivo Vivo: como estados de performance e idle trocam power, e o que caps de package power ainda throttle sob RAPL?",
  "path.droop_fivr_detect":
    "Droop / FIVR detect no Dispositivo Vivo: como sensores on-die pegam emergências de voltage, e o que adaptive clocking ainda faz antes de um hard crash?",
  "path.rowhammer_trr_mte":
    "Rowhammer TRR / MTE no Dispositivo Vivo: como target row refresh mitiga hammering, e o que memory tagging ainda adiciona para segurança espacial?",
  "path.cheri_capabilities":
    "Capabilities CHERI no Dispositivo Vivo: como capabilities com bounds substituem pointers inteiros, e o que compartmentalization ainda precisa da ABI?",
  "path.dpa_fault_glitch":
    "DPA / fault glitch no Dispositivo Vivo: como power traces e glitches de clock/voltage extraem segredos, e o que constant-time mais sensores ainda endurece?",
  "path.jtag_idcode_bypass":
    "JTAG IDCODE / BYPASS no Dispositivo Vivo: que instruções mandatórias todo TAP deve implementar, e como BYPASS ainda mantém a chain com um bit de largura?",
  "path.jtag_sample_intest":
    "JTAG SAMPLE / INTEST no Dispositivo Vivo: como SAMPLE/PRELOAD tira snapshot dos pinos sem perturbar a função, e o que INTEST ainda testa dentro do package?",
  "path.jtag_clamp_highz":
    "JTAG CLAMP / HIGHZ no Dispositivo Vivo: quando CLAMP segura valores de pino durante EXTEST dos vizinhos, e o que HIGHZ ainda arrisca em barramentos compartilhados?",
  "path.mbist_bisr_repair":
    "Reparo MBIST BISR no Dispositivo Vivo: como built-in self-repair desvia spares após falhas march, e o que fuse/soft repair ainda distingue?",
  "path.prpg_edt_compress":
    "Compressão PRPG / EDT no Dispositivo Vivo: como geradores de padrão pseudo-aleatório mais EDT cortam canais do tester, e o que X-control ainda protege nas signatures?",
  "path.transition_path_atpg":
    "ATPG transition / path-delay no Dispositivo Vivo: como launch-on-capture mira paths lentos, e o que padrões stuck-at ainda perdem?",
  "path.bridge_cell_aware":
    "Fault bridge / cell-aware no Dispositivo Vivo: como bridges wired-AND/OR diferem de stuck-at, e o que ATPG cell-aware ainda precisa dos models de library?",
  "path.iddq_quiescent":
    "Teste IDDQ quiescent no Dispositivo Vivo: como corrente de supply elevada marca defeitos em CMOS, e o que o scaling de leakage ainda limita na utilidade do IDDQ?",
  "path.sdpd_pocv":
    "SDPD / POCV no Dispositivo Vivo: como derates por estágio ou estatísticos refinam OCV, e o que a profundidade do path ainda muda na tabela?",
  "path.si_crosstalk_delta":
    "Delta-delay SI crosstalk no Dispositivo Vivo: como switching de aggressor rouba budget de delay da vítima, e o que espaçamento/blindagem ainda restaura de margem?",
  "path.signal_em_via_array":
    "Signal EM / via array no Dispositivo Vivo: por que densidade de corrente AC ainda limita lifetime em nets de sinal, e o que multiplicidade de vias compra?",
  "path.double_pattern_fill":
    "Double patterning / density fill no Dispositivo Vivo: como litografia multi-pattern e dummy fill batem densidade de DRC, e o que fill de coupling ainda adiciona?",
  "path.antenna_diode_cdm":
    "Diodo antenna / CDM no Dispositivo Vivo: como diodos drenam carga de plasma durante a fab, e que eventos do modelo charged-device ainda ameaçam packages?",
  "path.hbm_mm_esd":
    "Modelos ESD HBM / MM no Dispositivo Vivo: como pulses human-body vs machine-model diferem, e que estratégia de clamp ainda cobre ambos?",
  "path.spef_rc_ir_drop":
    "SPEF / RC / IR drop no Dispositivo Vivo: como parasitics extraídos alimentam STA e análise de rail, e o que IR estático vs dinâmico ainda distingue?",
  "path.em_signoff_black_wire":
    "Signoff EM / black-wire no Dispositivo Vivo: quando signoff de signal EM bloqueia tapeout, e que exceções black-wire ainda precisam de review explícito do owner?",
  "path.at_speed_loc_los":
    "At-speed LOC/LOS no Dispositivo Vivo: como launch-on-capture vs launch-on-shift temporizam transitions, e o que OCC ainda fornece on-chip?",
  "path.stuck_open_ndetect":
    "Stuck-open / N-detect no Dispositivo Vivo: por que opens CMOS precisam de testes de dois vetores, e o que N-detect ainda melhora sobre single detect?",
  "path.ijtag_sib_pdl":
    "IJTAG SIB / PDL no Dispositivo Vivo: como segment insertion bits montam uma rede on-chip, e o que PDL procedural ainda descreve para instruments?",
  "path.analog_boundary_loopback":
    "Analog boundary / loopback MS no Dispositivo Vivo: como ABMs acessam pinos analógicos digitalmente, e o que loopback ADC/DAC ainda prova sem ATE completo?",
  "path.internal_bert_eye":
    "BERT interno / eye scan no Dispositivo Vivo: como checkers PRBS on-die medem BER enquanto varrem o eye, e o que JTOL ainda caracteriza?",
  "path.ctle_ffe_tune":
    "Tune CTLE/FFE no Dispositivo Vivo: como presets de CTLE de RX e FFE de TX abrem eyes PAM4, e o que adaptation ainda rastreia de drift do canal?",
  "path.ssc_jitter_bathtub":
    "SSC / jitter bathtub no Dispositivo Vivo: como spread-spectrum corta o pico de EMI, e o que PJ/DJ/RJ ainda separam numa curva bathtub?",
  "path.pcs_pma_an_lt":
    "PCS/PMA AN/LT no Dispositivo Vivo: qual sublayer dono de coding vs analógico, e o que auto-negotiation mais link training ainda assenta antes do tráfego?",
  "path.cxl_io_mem":
    "CXL.io / CXL.mem no Dispositivo Vivo: como semantics io diferem de flits de protocolo memory, e o que coherency ainda opcional em devices type-3?",
  "path.mesh_home_agent":
    "Mesh stop / home agent no Dispositivo Vivo: como caching agents e home agents dividem ownership de snoop num mesh, e o que SF ainda filtra?",
  "path.directory_full_map":
    "Directory full-map no Dispositivo Vivo: como presence bits rastreiam sharers sem broadcast, e o que directories limitados ainda aproximam sob pressão?",
  "path.power_switch_header":
    "Header de power-switch no Dispositivo Vivo: como headers em daisy-chain limitam inrush num bloco, e o que a contagem daisy ainda troca de wake latency?",
  "path.level_shifter_iso":
    "Level-shifter / célula ISO no Dispositivo Vivo: quando cruzar domínios de voltage precisa de LS vs isolation clamp, e o que float durante power-down ainda arrisca?",
  "path.retention_save_restore":
    "Retention save/restore no Dispositivo Vivo: como flops balloon/clone guardam estado no power-gate, e que sequência de software ainda envolve isolation?",
  "path.cover_property_hole":
    "Cover property / hole no Dispositivo Vivo: como diretivas cover provam que um cenário é reachable, e o que coverage holes ainda significam para completeza de verificação?",
  "path.occ_pll_bypass_test":
    "OCC / teste PLL bypass no Dispositivo Vivo: como on-chip clock controllers lançam padrões at-speed, e o que bypass ainda faz quando o PLL funcional está unlocked?",
  "path.iso26262_fmeda":
    "ISO 26262 / FMEDA no Dispositivo Vivo: como alvos ASIL impulsionam diagnostic coverage, e o que FMEDA ainda quantifica para faults aleatórios de hardware?",
  "path.qspi_ospi_flash":
    "Flash QSPI/OSPI no Dispositivo Vivo: como modos multi-IO SDR/DDR sobem bandwidth, e que fases command/address ainda serializam antes dos dados?",
  "path.i3c_can_fd":
    "I3C / CAN-FD no Dispositivo Vivo: o que in-band interrupts e bit rates maiores compram vs I2C/CAN clássico, e o que arbitration ainda limita?",
  "path.jesd204_cpri":
    "JESD204 / CPRI no Dispositivo Vivo: como links de latência determinística ligam arrays ADC/DAC ou equipamentos de rádio, e o que subclass/sync ainda impõe?",
  "path.tsn_ptp_synce":
    "TSN / PTP / SyncE no Dispositivo Vivo: como time-sensitive networking mais 1588/SyncE alinham clocks, e o que latência limitada ainda precisa dos shapers?",
  "path.macsec_ipsec_tls":
    "MACsec / IPsec / TLS offload no Dispositivo Vivo: qual camada cada um protege, e o que engines de crypto inline ainda deixam para key management?",
  "path.dma_mailbox_ipc":
    "DMA / mailbox IPC no Dispositivo Vivo: como engines movem bulk data enquanto mailboxes sinalizam cores AMP, e o que coherency ainda precisa em torno de buffers shared?",
  "path.k_induction_ic3":
    "k-induction / IC3 no Dispositivo Vivo: como provas indutivas e PDR/IC3 reforçam BMC, e o que ainda pode precisar de lemmas para bugs profundos?",
  "path.abc_aig_yosys":
    "ABC/AIG / Yosys no Dispositivo Vivo: como AIGs reescrevem lógica para area/delay, e o que síntese aberta ainda entrega ao techmap/nextpnr?",
  "path.openroad_openlane":
    "OpenROAD / OpenLane no Dispositivo Vivo: quais estágios RTL-to-GDS o flow cobre, e o que liberty/LEF do PDK ainda deve fornecer?",
  "path.sky130_gf180_pdk":
    "PDK SKY130 / GF180 no Dispositivo Vivo: o que PDKs abertos habilitam para estudantes, e que decks DRC/LVS/PEX ainda gateiam um tapeout real?",
  "path.lef_def_gds":
    "LEF/DEF / GDS no Dispositivo Vivo: qual arquivo carrega geometria abstrata de library vs netlist placed vs dados finais de máscara, e o que OASIS ainda comprime?",
  "path.primetime_tempus_sta":
    "STA PrimeTime / Tempus no Dispositivo Vivo: como timers de signoff fecham setup/hold com SI, e o que ECO ainda itera após um cluster de violations?",
  "path.voltus_redhawk_power":
    "Power Voltus / RedHawk no Dispositivo Vivo: como análise de rail dinâmica/estática pega IR/EM, e o que cobertura de vectors ainda limita de confiança?",
  "path.flexray_lin_bus":
    "FlexRay / LIN no Dispositivo Vivo: quando FlexRay TDMA determinístico vence CAN event-triggered, e o que LIN ainda custa como sub-bus barato?",
  "path.sgx_tdx_cca":
    "SGX / TDX / CCA no Dispositivo Vivo: como enclaves e VMs confidenciais diferem em trust boundaries, e o que attestation ainda prova a um verifier remoto?",
  "path.mipi_csi_dsi":
    "MIPI CSI/DSI no Dispositivo Vivo: como lanes packetized de camera/display compartilham um D-PHY, e o que modos LP/HS ainda trocam por power?",
  "path.hdmi_displayport":
    "HDMI / DisplayPort no Dispositivo Vivo: qual link carrega TMDS vs micro-packets, e o que HDCP ainda adiciona acima do stream de pixels?",
  "path.i2s_tdm_audio":
    "Áudio I2S / TDM no Dispositivo Vivo: como word-select e frames multi-slot carregam canais, e o que master clocks ainda definem de sample rate?",
  "path.isp_pipeline":
    "Pipeline ISP no Dispositivo Vivo: quais estágios debayer demosaic, AWB e gamma antes de YUV, e o que ainda precisa de tabelas de tuning?",
  "path.npu_systolic_int8":
    "NPU sistólico / INT8 no Dispositivo Vivo: como arrays MAC streamam weights/activations, e o que quantização ainda troca por accuracy?",
  "path.winograd_attention_hw":
    "Winograd / attention HW no Dispositivo Vivo: como conv de multiply reduzido e blocos softmax/attention aceleram nets, e o que estabilidade numérica ainda precisa?",
  "path.kv_cache_flash_attn":
    "KV cache / flash attention no Dispositivo Vivo: como keys/values em cache evitam recompute, e o que tiling ainda mantém attention bound a SRAM rápida?",
  "path.autosar_someip_doip":
    "AUTOSAR / SOME-IP / DoIP no Dispositivo Vivo: como service discovery e diagnostic-over-IP ficam em Ethernet automotivo, e o que CAN clássico ainda coexiste?",
  "path.j1939_sent_psi5":
    "J1939 / SENT / PSI5 no Dispositivo Vivo: quais links de veículo pesado e sensores cabem onde, e o que schedule/CRC ainda protege nos payloads?",
  "path.uvm_agent_sequencer":
    "UVM agent / sequencer no Dispositivo Vivo: como sequencer→driver→monitor separa estímulo de checking, e o que factory overrides ainda habilitam de reuse?",
  "path.cocotb_verilator":
    "cocotb / Verilator no Dispositivo Vivo: como testbenches Python dirigem models C++ cycle-accurate, e o que ainda difere de full sim event-driven?",
  "path.symbiyosys_smt":
    "SymbiYosys / SMT no Dispositivo Vivo: como sby orquestra BMC/prove com Z3/Bitwuzla, e o que a profundidade ainda limita na busca de bugs?",
  "path.mutation_coverage_vplan":
    "Mutation / coverage vplan no Dispositivo Vivo: como fault injection pontua testes, e o que um verification plan ainda rastreia além de code coverage?",
  "path.retpoline_ibt_lvi":
    "Retpoline / IBT / LVI no Dispositivo Vivo: quais mitigações suavizam Spectre-v2 e load-value injection, e o que ainda custa de performance?",
  "path.lvds_fpd_link":
    "LVDS / FPD-Link no Dispositivo Vivo: como pares diferenciais carregam vídeo high-speed com low swing, e o que deskew ainda precisa entre lanes?",
  "path.int8_mac_array":
    "Array MAC INT8 no Dispositivo Vivo: como multipliers de precisão reduzida empacotam densidade, e que largura de accumulation ainda previne overflow?",
  "path.decoder_demux":
    "Decoder / demux no Dispositivo Vivo: como um decoder 2-para-4 faz one-hot de um endereço, e como um demux desvia um bit de dados para muitas linhas?",
  "path.mux_tree_priority":
    "Árvore mux / prioridade no Dispositivo Vivo: como muxes 2:1 em cascata montam selects largos, e por que priority encoders precisam de um vencedor definido quando muitos reqs assertam?",
  "path.radix_bcd_convert":
    "Radix / BCD no Dispositivo Vivo: converta um valor entre binary e BCD, e nomeie uma razão pela qual códigos decimais ainda aparecem em interfaces humanas?",
  "path.sr_d_latch":
    "Latch SR / D no Dispositivo Vivo: que input proibido quebra um latch SR NOR, e como um latch D gated fica transparente no enable?",
  "path.master_slave_edge":
    "Borda master-slave no Dispositivo Vivo: como dois latches fazem um FF edge-triggered, e o que ainda raceia se enable sobrepõe ambas as fases?",
  "path.counter_shift_reg":
    "Counter / shift register no Dispositivo Vivo: como um counter binário difere de um shift register SIPO, e o que rollover ainda precisa para terminal count?",
  "path.setup_hold_meta":
    "Setup / hold / metastability no Dispositivo Vivo: qual janela relativa à borda do clock viola cada um, e o que um sincronizador ainda faz para inputs async?",
  "path.sync_fifo_circular":
    "FIFO sync / circular buffer no Dispositivo Vivo: como full/empty usam distância de ponteiros num único clock, e o que ainda difere de um FIFO async gray?",
  "path.ripple_cla_adder":
    "Adder ripple / CLA no Dispositivo Vivo: por que o delay de carry ripple cresce com a largura, e o que generate/propagate ainda compra num CLA?",
  "path.hamming_parity_sec":
    "Hamming / parity SEC no Dispositivo Vivo: como bits de parity localizam um erro de um bit, e o que SEC ainda não corrige sem detecção extra?",
  "path.vga_hsync_vsync":
    "VGA hsync/vsync no Dispositivo Vivo: quais porches emolduram o vídeo ativo, e o que o pixel clock ainda define no timing da resolução?",
  "path.sram6t_dram1t":
    "SRAM 6T / DRAM 1T1C no Dispositivo Vivo: qual precisa de refresh, qual é mais densa, e o que sensing de bitline ainda faz num read?",
  "path.cmos_inverter_vtc":
    "VTC de inversor CMOS no Dispositivo Vivo: onde VIH/VIL ficam na curva de transferência, e o que noise margins ainda igualam a VOH−VIH e VIL−VOL?",
  "path.pass_transistor_logic":
    "Lógica pass-transistor no Dispositivo Vivo: que queda de threshold um pass gate nMOS sofre, e quando um transmission gate ainda restaura níveis cheios?",
  "path.single_multi_cycle_cpu":
    "CPU single-cycle vs multi-cycle no Dispositivo Vivo: o que um critical path longo custa no single-cycle, e como multi-cycle reutiliza unidades entre steps?",
  "path.harvard_stack_abi":
    "Harvard / stack ABI no Dispositivo Vivo: como espaços I/D separados diferem de von Neumann, e o que uma calling convention ainda coloca em stack frames?",
  "path.one_hot_vs_binary":
    "One-hot vs binary no Dispositivo Vivo: qual precisa de mais flops, qual simplifica a lógica de next-state, e que códigos ilegais ainda precisam de arco de recovery?",
  "path.state_min_encoding":
    "Minimização / encoding de estados no Dispositivo Vivo: quando estados equivalentes se fundem, e como a escolha de encoding ainda muda o custo da lógica após a minimização?",
  "path.lfsr_crc_serial":
    "LFSR / CRC serial no Dispositivo Vivo: como um shift register com taps faz um PRBS, e como a mesma estrutura ainda calcula o remainder de um CRC serial?",
  "path.pla_pal_rom":
    "PLA / PAL / ROM no Dispositivo Vivo: qual plano é programável em cada um, e quando uma truth-table em ROM ainda vence um SOP minimizado?",
  "path.debounce_sync_input":
    "Debounce / sync de input no Dispositivo Vivo: por que bounce mecânico precisa de tempo ou filtro de majority, e o que um sincronizador de dois flops ainda faz depois dos níveis limpos?",
  "path.pwm_uart_frame":
    "PWM / frame UART no Dispositivo Vivo: como duty cycle define potência média, e quais bits start/data/stop ainda emolduram um byte async?",
  "path.spi_cpol_cpha":
    "SPI CPOL/CPHA no Dispositivo Vivo: qual modo amostra em qual borda, e o que chip-select ainda faz para slaves multi-drop?",
  "path.i2c_start_ack":
    "I2C start / ACK no Dispositivo Vivo: como SDA caindo com SCL high inicia uma transferência, e quem dirige ACK no nono clock?",
  "path.mmio_ivt":
    "MMIO / tabela de vetores de interrupt no Dispositivo Vivo: como registradores de controle aparecem no mapa de endereços, e o que uma IVT ainda indexa no interrupt?",
  "path.stack_call_linker":
    "Stack call / linker no Dispositivo Vivo: o que o caller salva versus o callee, e como relocation ainda corrige endereços no link time?",
  "path.forward_stall_delay_slot":
    "Forward / stall / delay slot no Dispositivo Vivo: quando forwarding esconde um hazard RAW, quando um stall ainda é exigido, e o que um branch delay slot ainda expõe?",
  "path.microcoded_control":
    "Controle microcoded no Dispositivo Vivo: como um microstore sequencia ops multi-cycle, e o que ainda difere de controle hardwired para ISAs irregulares?",
  "path.cache_write_policy":
    "Write-through / write-back de cache no Dispositivo Vivo: qual atualiza memória a cada store, qual precisa de dirty bit, e o que write-allocate ainda faz num miss?",
  "path.tlb_miss_page_walk":
    "TLB miss / page walk no Dispositivo Vivo: o que o hardware faz num miss antes do acesso aos dados, e o que um page fault ainda entrega ao software?",
  "path.ps2_keyboard_scan":
    "Scan de teclado PS/2 no Dispositivo Vivo: como clock/data open-drain emolduram scan codes, e o que o host puxando clock low ainda faz para inibir o device?",
  "path.assembler_pseudo_ops":
    "Pseudo-ops de assembler no Dispositivo Vivo: como li/la expandem em instruções reais, e o que o assembler ainda não corrige sem o linker?",
  "path.mealy_vs_moore":
    "Mealy vs Moore no Dispositivo Vivo: timing de saida. Nomeie Mealy que combina input.",
  "path.edge_detector_enable":
    "Detector de borda / clock enable no Dispositivo Vivo: como um pulso marca rising edge sem um segundo domínio de clock, e o que clock-enable ainda faz versus gating da clock tree?",
  "path.gray_johnson_counter":
    "Contador Gray / Johnson / ring no Dispositivo Vivo: qual código flipa um bit por passo, como é a sequência Johnson twisted-ring, e quando um ring ainda gasta flops para timing one-hot?",
  "path.magnitude_comparator":
    "Comparador de magnitude no Dispositivo Vivo: como A>B / A=B / A<B cascateiam do MSB, e o que ainda difere de um subtrator com flags?",
  "path.priority_encoder_tree":
    "Priority encoder no Dispositivo Vivo: qual input vence quando vários estão high, como uma árvore ainda reduz delay, e o que um valid bit ainda significa quando todos os inputs são zero?",
  "path.noise_margin_vih_vil":
    "Noise margin / VIH/VIL no Dispositivo Vivo: o que são NMH e NML a partir de VOH/VIH e VOL/VIL, e por que um nível lógico válido ainda precisa de margem contra coupling noise?",
  "path.fanout_drive_strength":
    "Fanout / drive strength no Dispositivo Vivo: por que um gate não dirige loads ilimitados, como drivers mais fortes ainda custam área e energia de short-circuit, e o que uma buffer tree ainda corrige?",
  "path.pull_open_drain_schmitt":
    "Pull-up / open-drain / Schmitt no Dispositivo Vivo: quando um resistor define o nível high, como open-drain wired-OR ainda precisa de pull, e o que histerese ainda faz em bordas lentas?",
  "path.req_ack_handshake":
    "Handshake req/ack no Dispositivo Vivo: o que um handshake 4-phase garante, como um protocolo 2-phase por transição ainda transfere dados, e quando backpressure ainda trava o producer?",
  "path.async_fifo_pointers":
    "Ponteiros de async FIFO no Dispositivo Vivo: por que ponteiros Gray cruzam domínios de clock, o que full/empty ainda compara, e como um sync de dois flops ainda protege os bits do ponteiro?",
  "path.timing_diagram_setup_hold":
    "Diagrama de timing setup/hold no Dispositivo Vivo: como ler janelas de data valid contra uma borda de clock, onde setup é medido antes da borda, e onde hold ainda fica depois?",
  "path.xtal_watchdog_clock":
    "Crystal / watchdog no Dispositivo Vivo: por que um oscilador de quartz precisa de amp Pierce e load caps, e o que um watchdog timer ainda faz se o firmware trava?",
  "path.endian_alignment":
    "Endianness / alignment no Dispositivo Vivo: qual byte de uma word multi-byte fica no endereço mais baixo, e o que um alignment fault ainda significa para loads unaligned?",
  "path.dma_privilege_trap":
    "DMA / privilege / trap no Dispositivo Vivo: como DMA move blocos sem a CPU por word, o que user vs machine mode ainda restringe, e como um syscall trap ainda entra no kernel?",
  "path.booth_multiply_basics":
    "Booth multiply no Dispositivo Vivo: como a recodificação examina pares de bits para pular runs de 0/1, e o que ainda resta versus um multiplicador array shift-add simples?",
  "path.ieee754_float_basics":
    "Bases IEEE-754 no Dispositivo Vivo: o que significam os campos sign/exponent/mantissa, como o bias codifica o expoente, e o que NaN vs infinity ainda sinalizam?",
  "path.barrel_shifter_rotate":
    "Barrel shifter / rotate no Dispositivo Vivo: como uma árvore de mux em profundidade log desloca qualquer quantidade em um ciclo, e o que rotate ainda difere de shift lógico/aritmético?",
  "path.restoring_divide_basics":
    "Divisão restoring no Dispositivo Vivo: como subtract-and-restore monta um bit de quociente por passo, e o que non-restoring ainda muda no ciclo de correção?",
  "path.riscv_pmp":
    "PMP RISC-V no Dispositivo Vivo: uma entrada matching nega store. Nomeie TOR vs NAPOT e a história do trap.",
  "path.sv39_walk":
    "Sv39 no Dispositivo Vivo: conte níveis de VPN a partir de satp e diga quando um leaf PTE gera fault num load user.",
  "path.rvv_vector":
    "RVV no Dispositivo Vivo: VL e SEW/LMUL definem lanes. Nomeie mask/tail para lanes inativas ficarem limpas.",
  "path.debug_module":
    "Módulo de debug no Dispositivo Vivo: pare um hart e use comandos abstratos DMI. Por que isso não é biblioteca de breakpoint de app?",
  "path.chisel_hdl":
    "Chisel no Dispositivo Vivo: generators elaboram para FIRRTL e depois Verilog. Nomeie por que parâmetros expandem antes dos gates fixarem.",
  "path.raid_levels":
    "RAID no Dispositivo Vivo: contraste stripe vs mirror e como parity XOR reconstrói um disco ausente.",
  "path.sbom_supply":
    "SBOM no Dispositivo Vivo: inventário mapeia CVE para versão de pacote/bitstream enviada. Nomeie proveniência.",
  "path.wifi_ble_mac":
    "MAC Wi-Fi/BLE no Dispositivo Vivo: CSMA/CA e advertising BLE compartilham espectro. Nomeie limites de retries/link budget.",
  "path.spectre_fence":
    "Classe Spectre no Dispositivo Vivo: load transitório após predict ruim. Nomeie resíduo de cache e como fences encolhem a janela.",
  "path.rowhammer_trr":
    "Rowhammer no Dispositivo Vivo: ACT adjacente perturba row vítima. Nomeie TRR e por que ECC ainda pode perder flips multi-bit.",
  "path.cdc_reconverge":
    "Reconvergência CDC no Dispositivo Vivo: dois bits sincronizados formam par ilegal. Nomeie proteção Gray ou handshake.",
  "path.mbist_patterns":
    "MBIST no Dispositivo Vivo: MARCH lê/escreve SRAM. Nomeie faults estressados e como repair mapeia linhas ruins.",
  "path.boundary_scan":
    "Boundary scan no Dispositivo Vivo: EXTEST usa boundary cells via TAP. Nomeie papéis de SAMPLE/PRELOAD vs EXTEST.",
  "path.ic3_pdr":
    "IC3/PDR no Dispositivo Vivo: frames crescem indutividade relativa. Nomeie bloqueio/generalização de cube vs counterexample.",
  "path.cxl_mem":
    "CXL.mem no Dispositivo Vivo: HDM é alcançável por load/store. Contraste coerência .mem vs .cache/.io.",
  "path.absorb_idempotent":
    "Absorcao e idempotencia no Dispositivo Vivo: simplifique A OR (A AND B) e A AND A. Nomeie os resultados.",
  "path.fanout_budget":
    "Orcamento de fanout no Dispositivo Vivo: nomeie como capacitancia de carga e contagem de entradas ainda limitam bordas limpas.",
  "path.xor_as_neq":
    "XOR como not-equal no Dispositivo Vivo: escreva Y quando A difere de B e nomeie uso de parity.",
  "path.nand_functional_complete":
    "Completeza funcional NAND no Dispositivo Vivo: monte NOT e AND so com NAND.",
  "path.threshold_region":
    "Regiao de threshold no Dispositivo Vivo: nomeie por que tensoes intermediarias nao sao simbolos digitais legais.",
  "path.fsm_depth_0":
    "Item de profundidade path.fsm_depth_0 no Dispositivo Vivo: nomeie a lei que governa e um modo de falha.",
  "path.credit_based_flow":
    "Flow control baseado em creditos no Dispositivo Vivo: nomeie como creditos impedem overflow de buffer sem dropar a intencao ready/valid.",
  "path.lsq_store_fwd":
    "LSQ store-forward no Dispositivo Vivo: quando um load mais jovem pode pegar bytes de um store mais velho antes do fill de cache?",
  "path.iommu_translate":
    "IOMMU no Dispositivo Vivo: contraste IOVA vs VA de CPU e nomeie como DMA selvagem de device e bloqueado.",
  "path.tee_enclave":
    "Enclave TEE no Dispositivo Vivo: nomeie measurement e memoria sealed para um OS hostil ainda nao ler segredos.",
  "path.amba_chi":
    "AMBA CHI no Dispositivo Vivo: nomeie canais separados e o papel do home node na coerencia escalavel.",
  "path.microcode_seq":
    "Sequenciador de microcode no Dispositivo Vivo: opcode complexo expande em micro-ops ordenados. Nomeie restart preciso de excecao.",
  "path.retention_ff":
    "Flops de retention no Dispositivo Vivo: faca power-gate de uma island de logica mas mantenha estado. Nomeie clamp/isolate na fronteira.",
  "path.mesi_protocol":
    "MESI no Dispositivo Vivo: nomeie o que Modified pode fazer que Shared nao pode, e quando Invalid forca miss.",
  "path.directory_coher":
    "Coerencia directory no Dispositivo Vivo: home rastreia sharers. Nomeie por que mensagens miradas batem snoop full-chip.",
  "path.noc_qos":
    "QoS de NoC no Dispositivo Vivo: virtual channels e classes. Nomeie como starvation de um flow ainda e evitada.",
  "path.tilelink_uh":
    "TileLink UH no Dispositivo Vivo: contraste canais A vs D e UH vs UL para bursts/ops cached.",
  "path.serdes_eq":
    "EQ SerDes no Dispositivo Vivo: CTLE vs DFE contra perda de canal. Nomeie por que taps ainda adaptam no tempo.",
  "path.link_retry":
    "Link retry no Dispositivo Vivo: sequence numbers com ACK/NAK. Nomeie o que o sender bufferiza ate ACK.",
  "path.axi_stream":
    "AXI-Stream no Dispositivo Vivo: TVALID/TREADY transfere um beat. Nomeie TLAST e backpressure.",
  "path.dll_deskew":
    "DLL deskew no Dispositivo Vivo: delay-lock de fase vs PLL multiply. Nomeie por que links multi-lane ainda alinham por lane.",
  "path.apb_bridge":
    "APB no Dispositivo Vivo: setup depois access com PSEL/PENABLE. Nomeie completação PREADY sob uma ponte.",
  "path.wishbone_classic":
    "Wishbone classic no Dispositivo Vivo: CYC+STB ate ACK. Nomeie por que isso fica mais simples que AXI completo.",
  "path.flash_ftl":
    "FTL de flash no Dispositivo Vivo: remap de LBA e wear-level. Nomeie GC apos overwrite de uma page.",
  "path.rpmb_auth":
    "RPMB no Dispositivo Vivo: write counter mais MAC. Nomeie como rollback de uma imagem anterior e rejeitado.",
  "path.fault_inject":
    "Injecao de fault no Dispositivo Vivo: glitch de clock/tensao pula um check. Nomeie detect e redundancia.",
  "path.ddr5_train":
    "Treino DDR5 no Dispositivo Vivo: ajuste delays/Vref para eye de read. Nomeie por que cold boot ainda treina primeiro.",
  "path.ucie_retimer":
    "Retimer UCIe no Dispositivo Vivo: recover e retransmit. Nomeie quando reach precisa de mais que um PHY nu.",
  "path.t_ff":
    "T flip-flop no Dispositivo Vivo: Q+ = T XOR Q no posedge. Nomeie hold vs toggle e uso em contador.",
  "path.d_latch":
    "Latch D no Dispositivo Vivo: segue D com EN=1, segura com EN=0. Contraste com FF edge-triggered.",
  "path.parity3":
    "Paridade impar no Dispositivo Vivo: P=A⊕B⊕C. Nomeie deteccao de 1 bit e falha de 2 bits.",
  "path.majority3":
    "Maioria 3 entradas no Dispositivo Vivo: Y=AB∨AC∨BC. Nomeie ligacao com Cout do full-adder e voto TMR.",
  "path.xor2":
    "XOR no Dispositivo Vivo: Y=1 iff A difere de B. Nomeie Sum do half-adder e auto-inverso.",
  "path.nand2":
    "NAND no Dispositivo Vivo: Y=0 so quando ambas entradas sao 1. Nomeie NOT/AND so com NAND.",
  "path.nor2":
    "NOR no Dispositivo Vivo: Y=1 so quando ambas entradas sao 0. Nomeie uso de NOR no latch SR.",
  "path.valid_stall":
    "Stall de valid no Dispositivo Vivo: STALL=VALID∧¬READY. Nomeie quem segura dados sob backpressure.",
  "path.sel_oe_drive":
    "Drive de bus no Dispositivo Vivo: DRIVE=SEL∧OE. Nomeie Z vs fight se dois drivers habilitam.",
  "path.sipo2":
    "SIPO no Dispositivo Vivo: DIN caminha Q1 depois Q0 no posedge. Nomeie uso em receptor UART/SPI.",
  "path.piso2":
    "PISO no Dispositivo Vivo: LOAD captura bits paralelos depois SOUT faz shift. Nomeie uso em master SPI.",
  "path.demux12":
    "Demux 1:2 no Dispositivo Vivo: Y0=D∧¬S, Y1=D∧S. Contraste com mux e decode de endereco.",
  "path.arbiter2":
    "Arbiter 2 vias no Dispositivo Vivo: G0=R0, G1=R1∧¬R0. Nomeie grants one-hot e perda de fairness.",
  "path.glitch_filter":
    "Filtro de glitch no Dispositivo Vivo: AND de duas amostras de A. Contraste com sync CDC de 2 flops.",
  "path.pc_inc":
    "PC+1 no Dispositivo Vivo: N0=¬PC0, N1=PC0⊕PC1. Nomeie fetch e historia de adder mais largo.",
  "path.zero_detect": "Flag zero no Dispositivo Vivo: Z=¬(B1∨B0). Nomeie uso de Z em beq/bne.",
  "path.imm_mux": "Mux imm no Dispositivo Vivo: B=USEI?IMM:REG. Nomeie srcB ALU tipo I.",
  "path.bin2gray":
    "Bin→Gray no Dispositivo Vivo: G1=B1, G0=B1⊕B0. Nomeie uso em ponteiro de FIFO async.",
  "path.byte_we": "WE de byte no Dispositivo Vivo: WEout=WE∧SEL. Nomeie stores de lane sb/sh/sw.",
  "path.aoi21":
    "AOI21 no Dispositivo Vivo: Y=¬(A∨(B∧C)). Nomeie densidade de porta complexa vs AND/OR/NOT discretos.",
  "path.cmos_nor":
    "NOR CMOS no Dispositivo Vivo: pull-down nMOS paralelo. Contraste serie/paralelo com NAND.",
  "path.push_pull":
    "Buffer push-pull no Dispositivo Vivo: dois inversores restauram Y=A. Nomeie restore de nivel vs polaridade.",
  "path.lfsr3": "LFSR3 no Dispositivo Vivo: tap Q1⊕Q0. Nomeie lock all-zero e uso BIST/PRBS.",
  "path.slt_bit":
    "Bit SLT no Dispositivo Vivo: LT=¬A∧B unsigned. Contraste com A>B e uso em branch.",
  "path.cdc_pulse":
    "Pulso CDC no Dispositivo Vivo: toggle-sync depois borda XOR. Nomeie por que pulsos finos sao dificeis.",
  "path.pwm2":
    "PWM2 no Dispositivo Vivo: PWM high enquanto count < duty. Nomeie resolucao vs largura do contador.",
  "path.od_and":
    "Open-drain wired-AND no Dispositivo Vivo: pull-up faz 1, sinks fazem 0. Nomeie uso multi-drop.",
  "path.sign_ext":
    "Sign-extend no Dispositivo Vivo: copie o sinal para bits altos. Contraste zero-extend de negativos.",
  "path.rca2":
    "RCA2 no Dispositivo Vivo: Cout do bit0 e Cin do bit1. Nomeie path critico ripple vs CLA.",
  "path.rr_arb":
    "Arbiter RR no Dispositivo Vivo: estado lembra ultimo grant. Contraste fairness com prioridade fixa.",
  "path.hazard_or":
    "OR de hazards no Dispositivo Vivo: HZ=RAW∨WAW∨WAR. Nomeie por que OR combina pedidos de stall.",
  "path.edge_both":
    "Detect both-edge no Dispositivo Vivo: Y=A⊕prev(A). Contraste so-rise e uso DDR.",
  "path.moore_out":
    "Decode Moore no Dispositivo Vivo: OUT so do estado. Contraste latencia Mealy vs glitch.",
  "path.xnor2": "XNOR no Dispositivo Vivo: Y=1 iff A igual B. Nomeie arvores de igualdade e ¬XOR.",
  "path.parity_even":
    "Paridade par no Dispositivo Vivo: P=¬(A⊕B⊕C). Contraste polaridade da paridade impar.",
  "path.mealy_out":
    "Saida Mealy no Dispositivo Vivo: Z=f(estado,entrada). Contraste latencia/glitch Moore.",
  "path.onehot_ok":
    "One-hot OK no Dispositivo Vivo: exatamente um hot. Nomeie multi-hot ilegal de mutex.",
  "path.gray_inc":
    "Gray +1 no Dispositivo Vivo: 00→01→11→10. Nomeie caminhadas de ponteiro FIFO de um bit.",
  "path.byp_mux":
    "Mux bypass no Dispositivo Vivo: Y=FWD?EX:RF. Nomeie conserto RAW vs stall forcado.",
  "path.gp_bit": "G/P CLA no Dispositivo Vivo: G=A∧B, P=A⊕B. Nomeie prep de carry paralelo.",
  "path.tag_valid":
    "Tag+valid no Dispositivo Vivo: HIT=EQ∧V. Nomeie comportamento de linha fria apos power-on.",
  "path.dirty_bit":
    "Dirty bit no Dispositivo Vivo: seta em store hit. Nomeie writeback vs miss clean.",
  "path.wbuf_fire":
    "Stall de write-buffer no Dispositivo Vivo: STALL=ST∧FULL. Nomeie desacoplar pipe/DRAM.",
  "path.stack_ptr":
    "Stack pointer no Dispositivo Vivo: PUSH move SP para que lado? Nomeie crescimento ABI.",
  "path.branch_eq":
    "TAKE de BEQ no Dispositivo Vivo: TAKE=BEQ∧EQ. Nomeie controle de redirect de PC.",
  "path.mux41": "MUX4 no Dispositivo Vivo: arvore 2:1 por S1S0. Nomeie crescimento log do select.",
  "path.nand3": "NAND3 no Dispositivo Vivo: Y=¬(A∧B∧C). Nomeie custo de stack CMOS de gate larga.",
  "path.comp2":
    "Comparador no Dispositivo Vivo: GT=A∧¬B, EQ=¬(A⊕B). Nomeie cadeia de flags multi-bit.",
  "path.nor3": "NOR3 no Dispositivo Vivo: Y=¬(A∨B∨C). Nomeie dual all-zero de NAND3.",
  "path.pop2": "Popcount2 no Dispositivo Vivo: half-adder soma uns. Nomeie papeis de XOR/AND.",
  "path.skid":
    "Skid buffer no Dispositivo Vivo: R_I=¬FULL, V_O=FULL∨V_I. Nomeie elasticidade sob stall.",
  "path.credit":
    "Creditos no Dispositivo Vivo: GO=REQ∧NZ. Nomeie prevencao de overflow via retorno.",
  "path.gray_sync":
    "Gray sync no Dispositivo Vivo: amostra 2-FF do ptr Gray. Nomeie falha CDC binaria.",
  "path.prio3": "Prio3 no Dispositivo Vivo: grants em cascata one-hot. Nomeie starvation vs RR.",
  "path.store_fwd":
    "Store-forward no Dispositivo Vivo: FWD=ST_V∧TAG_EQ. Nomeie ordenacao por idade em multi-match.",
  "path.fifo_flag":
    "Flags de FIFO no Dispositivo Vivo: EMPTY/FULL a partir da contagem. Nomeie casos ilegais de push/pop.",
  "path.jal_link": "Link JAL no Dispositivo Vivo: L=PC+1 quando JAL. Nomeie como RET usa o link.",
  "path.rotate2": "Rotate2 no Dispositivo Vivo: wrap MSB→LSB. Nomeie perda rotate vs shift.",
  "path.mesi_m": "MESI M no Dispositivo Vivo: M=E∧W. Nomeie upgrade de Shared antes do write.",
  "path.cla_cout": "CLA Cout no Dispositivo Vivo: Cout=G∨(P∧Cin). Nomeie generate vs propagate.",
  "path.rob_ready":
    "Issue de scoreboard no Dispositivo Vivo: ISSUE=SRC_RDY∧¬BUSY. Nomeie retire em ordem.",
  "path.tri_read":
    "Tri-state no Dispositivo Vivo: DRV=OE, Y=D∧OE. Nomeie modo de briga multi-drop.",
  "path.maj3": "Majority3 no Dispositivo Vivo: Y=AB∨BC∨CA. Nomeie uso de voto TMR.",
  "path.wired_or": "Wired-OR no Dispositivo Vivo: Y=A∨B. Nomeie polaridade vs wired-AND.",
  "path.debounce2":
    "Debounce2 no Dispositivo Vivo: duas amostras estaveis. Nomeie bounce vs filtro de glitch.",
  "path.jk_tog": "Toggle JK no Dispositivo Vivo: J=K=1 alterna. Nomeie casos hold/set/reset.",
  "path.sr_hold": "Latch SR no Dispositivo Vivo: 00 segura, 11 ilegal. Nomeie NOR cruzado.",
  "path.uart_bit": "Bit UART no Dispositivo Vivo: SHIFT avanca SOUT. Nomeie framing de baud.",
  "path.beat_two":
    "Par de batida no Dispositivo Vivo: FIRE=V∧R, IDLE=¬(V∨R). Nomeie STALL entre eles.",
  "path.async_rst": "Reset async no Dispositivo Vivo: RSTn limpa sem CLK. Nomeie sync no release.",
  "path.por_sync":
    "Sync POR no Dispositivo Vivo: release 2-FF antes de RUN. Nomeie hazard de PORn cru.",
  "path.oai21": "OAI21 no Dispositivo Vivo: Y=¬((A∨B)∧C). Nomeie dual de AOI21.",
  "path.tg_en": "Enable TG no Dispositivo Vivo: Y=D∧EN. Nomeie necessidade de gate complementar.",
  "path.demux14": "DEMUX14 no Dispositivo Vivo: rota one-hot por S1S0. Nomeie dual de MUX.",
  "path.irq_mask": "Mascara IRQ no Dispositivo Vivo: TAKE=IRQ∧IE. Nomeie pilha de enable aninhado.",
  "path.sub_bin":
    "Half-subtract no Dispositivo Vivo: D=A⊕B, BO=¬A∧B. Nomeie path ALU de complemento de 2.",
  "path.eq_w2": "EQ larga no Dispositivo Vivo: AND de XNORs. Nomeie uso da flag BEQ.",
  "path.jalr_base":
    "JALR no Dispositivo Vivo: alvo da base em registrador. Nomeie idioma de return.",
  "path.lui_hi": "LUI no Dispositivo Vivo: IMM no high, low zerado. Nomeie diferenca de AUIPC.",
  "path.load_al": "Align de load no Dispositivo Vivo: OK=¬(WORD∧A0). Nomeie fault desalinhado.",
  "path.cache_repl":
    "Replace de cache no Dispositivo Vivo: VICT=MISS∧¬FREE. Nomeie gancho de politica de vitima.",
  "path.fwd_ab":
    "Forward dual no Dispositivo Vivo: FA/FB por porta, ANY=OR. Nomeie interacao com load-use.",
  "path.barrel2":
    "Barrel2 no Dispositivo Vivo: estagios mux por S1S0. Nomeie shift de profundidade log.",
  "path.auipc": "AUIPC no Dispositivo Vivo: PC+upper imm. Nomeie diferenca de LUI.",
  "path.kill_f": "Kill F no Dispositivo Vivo: KILL=TAKE∧F_V. Nomeie squash vs stall.",
  "path.haz_raw":
    "RAW no Dispositivo Vivo: MATCH∧OLDER_WR. Nomeie dependencia verdadeira + forward.",
  "path.haz_waw": "WAW no Dispositivo Vivo: SAME_RD∧BOTH_WR. Nomeie cura por rename.",
  "path.br_flush": "Flush de branch no Dispositivo Vivo: MISP∧IN_PIPE. Nomeie refetch de recovery.",
  "path.clk_en": "Clock enable no Dispositivo Vivo: Q←EN?D:Q. Nomeie evitar gated clock.",
  "path.store_sz":
    "Tamanho de store no Dispositivo Vivo: enables sb/sh sob WE. Nomeie sw em todas as lanes.",
  "path.axi_fire":
    "Fire addr AXI no Dispositivo Vivo: FIRE=AV∧AR. Nomeie split de canal vs ready/valid simples.",
  "path.credit_ret":
    "Retorno de credito no Dispositivo Vivo: INC=RET. Nomeie como NZ ainda porta envio.",
  "path.skid_full": "Skid FULL no Dispositivo Vivo: HOLD∧¬DRAIN. Nomeie queda de ready upstream.",
  "path.mesi_s":
    "MESI S no Dispositivo Vivo: E∧RREM. Nomeie rebaixamento de Exclusive no read remoto.",
  "path.tlb_hit": "Hit TLB no Dispositivo Vivo: VPN_EQ∧V. Nomeie page-walk no miss.",
  "path.mmio_sel": "Select MMIO no Dispositivo Vivo: A_HI∧ST. Nomeie janela de device vs DRAM.",
  "path.fanout2": "Fanout OK no Dispositivo Vivo: DRV∧¬OVER. Nomeie restore de margens por buffer.",
  "path.gray_bin":
    "Gray→bin no Dispositivo Vivo: B1=G1, B0=G1⊕G0. Nomeie uso de conversao em FIFO.",
  "path.sll2": "SLL no Dispositivo Vivo: shift left com zero-fill. Nomeie uso de << em endereco.",
  "path.srl2": "SRL no Dispositivo Vivo: shift right com zero-fill. Nomeie SRL vs SRA.",
  "path.wb_sel3": "WB sel3 no Dispositivo Vivo: mux ALU/MEM/PC+4. Nomeie caminho de link JAL.",
  "path.pred_t": "Pred T no Dispositivo Vivo: BR∧HIST. Nomeie gancho de flush em mispredict.",
  "path.btb_hit": "Hit BTB no Dispositivo Vivo: TAG_EQ∧V. Nomeie fallthrough PC+4 no miss.",
  "path.ecc_par":
    "ECC de paridade no Dispositivo Vivo: ERR=D⊕P. Nomeie limite de cobertura de 1 bit.",
  "path.pte_v": "PTE V/R no Dispositivo Vivo: OK=V∧R. Nomeie page-fault quando low.",
  "path.noc_route":
    "Rota NoC no Dispositivo Vivo: GO=MATCH∧V. Nomeie liberacao de credito apos virar.",
  "path.spi_fire":
    "Shift SPI no Dispositivo Vivo: ¬CSn∧SCK. Nomeie compartilhamento SCK multi-slave.",
  "path.johnson3":
    "Anel Johnson no Dispositivo Vivo: N0=¬Q1,N1=Q0. Nomeie ciclo de feedback twisted.",
  "path.series_n": "Series nMOS no Dispositivo Vivo: PD=A∧B. Nomeie atraso de stack NAND.",
  "path.clk_gate":
    "Clock gate no Dispositivo Vivo: GCLK=CLK∧EN. Nomeie risco de glitch vs latch EN.",
  "path.retain_en": "Retention no Dispositivo Vivo: HOLD=SAVE∧VRET. Nomeie keep no rail de sleep.",
  "path.schmitt_t": "Schmitt no Dispositivo Vivo: OUT=IN∧HI. Nomeie borda limpa por histerese.",
  "path.csr_we":
    "Write CSR no Dispositivo Vivo: WOK=CSR∧WE. Nomeie trap de side-effect privilegiado.",
  "path.mret_pc":
    "MRET no Dispositivo Vivo: next PC de MEPC. Nomeie queda de privilegio no return.",
  "path.mie_bit": "MIE no Dispositivo Vivo: TAKE=MIE∧IRQ. Nomeie enables globais vs por causa.",
  "path.mepc_sv":
    "Save MEPC no Dispositivo Vivo: EPC←PC no TRAP. Nomeie leitura posterior no MRET.",
  "path.i2c_ack": "ACK I2C no Dispositivo Vivo: ADDR∧SLV. Nomeie pull open-drain de SDA.",
  "path.apb_psel": "Xfer APB no Dispositivo Vivo: PSEL∧PENABLE. Nomeie SETUP vs ACCESS.",
  "path.uart_st": "Start UART no Dispositivo Vivo: IDLE∧¬RX. Nomeie amostra baud no meio do bit.",
  "path.sra2": "SRA no Dispositivo Vivo: shift right com fill de sinal. Nomeie SRA vs SRL.",
  "path.mesi_e": "MESI E no Dispositivo Vivo: FILL∧UNIQ. Nomeie caminho de upgrade para M.",
  "path.ahb_rdy": "Done AHB no Dispositivo Vivo: HSEL∧HREADY. Nomeie esticar wait-state.",
  "path.can_arb": "Arb CAN no Dispositivo Vivo: WIN=XNOR(TX,BUS). Nomeie regra de win dominant.",
  "path.dma_req":
    "Run DMA no Dispositivo Vivo: REQ∧GRANT. Nomeie stall da CPU com DMA dono do bus.",
  "path.tim_irq": "IRQ de timer no Dispositivo Vivo: MATCH∧IE. Nomeie clear de pending mtimecmp.",
  "path.ecall": "ECALL no Dispositivo Vivo: OP∧U. Nomeie vetoracao de handler mtvec.",
  "path.mtvec_b": "MTVEC no Dispositivo Vivo: BASE∧TRAP. Nomeie modo direct vs vectored.",

  "path.mesi_f": "MESI-F no Dispositivo Vivo: FWD∧HIT. Nomeie forwarder entregando linha shared.",

  "path.rob_ret": "ROB retire no Dispositivo Vivo: HEAD∧DONE. Nomeie commit do mais velho done.",

  "path.eye_m":
    "Eye mask no Dispositivo Vivo: OPEN∧MASK. Nomeie eye limpando mascara de compliance.",

  "path.spie": "SPIE no Dispositivo Vivo: TRAP∧SIE. Nomeie SIE previo salvo no trap.",

  "path.unreach": "Unreach no Dispositivo Vivo: ENC∧NREACH. Nomeie encoding nunca entrado.",

  "path.vipt_a": "VIPT alias no Dispositivo Vivo: VTAG∧PTAG. Nomeie mesmo index pagina diferente.",

  "path.bht_t": "BHT no Dispositivo Vivo: IDX∧TAKEN. Nomeie tabela predizendo taken.",

  "path.mcause": "MCAUSE no Dispositivo Vivo: TRAP∧CODE. Nomeie cause latchando no trap.",
  "path.misp_r": "Mispred resolve no Dispositivo Vivo: RESOLVE∧WRONG. Nomeie flush younger.",

  "path.leff": "Esforco logico no Dispositivo Vivo: CIN∧COUT. Nomeie topologia moldando G.",

  "path.cskew": "Clock skew no Dispositivo Vivo: LAUNCH∧CAPTURE. Nomeie diferenca de borda.",

  "path.nmh": "NMH no Dispositivo Vivo: VOH∧VIH. Nomeie margem alta de ruido.",

  "path.snp_f": "Snoop filter no Dispositivo Vivo: SNOOP∧FILTER. Nomeie filter passando snoop.",

  "path.strp": "Stride pref no Dispositivo Vivo: STRIDE∧HIT. Nomeie prefetch da proxima linha.",

  "path.mill": "Miller no Dispositivo Vivo: CGD∧GAIN. Nomeie ganho multiplicando Cgd.",

  "path.esp": "Espresso no Dispositivo Vivo: ON∨DC. Nomeie cover usando ON e don't-cares.",

  "path.flitq": "Flit queue no Dispositivo Vivo: FLIT∧SPACE. Nomeie slot livre enfileirando flit.",

  "path.mesio":
    "MESI Owned no Dispositivo Vivo: SHARED∧STORE. Nomeie store promovendo shared para owned.",

  "path.cyc": "CYCLE no Dispositivo Vivo: EN∧CLK. Nomeie contador cycle habilitado tickando.",

  "path.wall": "Wallace no Dispositivo Vivo: PP∧CSA. Nomeie produtos parciais reduzindo na arvore.",

  "path.sqsh":
    "Squash no Dispositivo Vivo: MISP∧YOUNG. Nomeie uops mais jovens morrendo no mispredict.",

  "path.vca": "VC alloc no Dispositivo Vivo: REQ∧FREE. Nomeie pedido vencendo VC livre.",

  "path.snpd": "Snoop data no Dispositivo Vivo: HIT∧OWNER. Nomeie owner fornecendo data de snoop.",

  "path.asidf":
    "ASID flush no Dispositivo Vivo: ASID∧MATCH. Nomeie ASID casado fazendo flush da TLB.",

  "path.glitchf": "Glitch filter no Dispositivo Vivo: PULSE∧WIDE. Nomeie so pulso largo passando.",

  "path.xyr": "XY route no Dispositivo Vivo: DX∧DONE. Nomeie virada Y apos X pronto.",

  "path.lsu2": "LSU port no Dispositivo Vivo: MEM∧FREE. Nomeie uop de mem emitindo para LSU livre.",

  "path.mealy2":
    "Mealy no Dispositivo Vivo: IN∧STATE. Nomeie saida dependendo de entrada e estado.",

  "path.cons": "Consensus no Dispositivo Vivo: A∧B. Nomeie termo de consenso de A e B.",

  "path.tsu": "Setup no Dispositivo Vivo: D∧EARLY. Nomeie D estavel cedo cumprindo setup.",

  "path.sth": "South turn no Dispositivo Vivo: DYNEG∧ROUTE. Nomeie dy negativo escolhendo south.",

  "path.ha": "Half adder no Dispositivo Vivo: A⊕B. Nomeie bit de soma de A e B.",

  "path.sat2": "Saturate no Dispositivo Vivo: OVF∧SIGN. Nomeie overflow clipando no rail.",

  "path.nm2": "Noise margin no Dispositivo Vivo: VOH∧VIH. Nomeie rail high limpando VIH.",
  "path.vil2": "VIL no Dispositivo Vivo: VIN∧LIM. Nomeie input sob VIL lendo low.",
  "path.vih2": "VIH no Dispositivo Vivo: VIN∧LIM. Nomeie input sobre VIH lendo high.",
  "path.vol2": "VOL no Dispositivo Vivo: OUT∧LOAD. Nomeie out low segurando sob carga.",
  "path.voh2": "VOH no Dispositivo Vivo: OUT∧LOAD. Nomeie out high segurando sob carga.",
  "path.fan3": "Fanout no Dispositivo Vivo: DRV∧N. Nomeie drive atendendo N cargas.",
  "path.tau2": "Tau no Dispositivo Vivo: R∧C. Nomeie R e C definindo tau.",
  "path.slew2": "Slew no Dispositivo Vivo: EDGE∧FAST. Nomeie edge atendendo orcamento de slew.",
  "path.cmp2": "Compare no Dispositivo Vivo: A_GT∧EN. Nomeie greater-than enabled afirmando.",
  "path.eq2": "Equality no Dispositivo Vivo: A⊙B. Nomeie bits iguais casando.",
  "path.neq2": "Inequality no Dispositivo Vivo: A⊕B. Nomeie bits desiguais diferindo.",
  "path.min2": "Min no Dispositivo Vivo: A_LT∧SEL. Nomeie less-than escolhendo caminho min.",
  "path.max2": "Max no Dispositivo Vivo: A_GT∧SEL. Nomeie greater-than escolhendo caminho max.",
  "path.clz2": "CLZ no Dispositivo Vivo: MSB0∧EN. Nomeie count leading-zero armando.",
  "path.rev2": "Reverse no Dispositivo Vivo: IN∧EN. Nomeie reverse enabled espelhando bits.",
  "path.lsq": "LSQ no Dispositivo Vivo: LD∧SLOT. Nomeie load entrando em slot livre da LSQ.",

  "path.bne2": "BNE no Dispositivo Vivo: EQ_N∧EN. Nomeie branch not-equal disparando.",

  "path.odor": "OD-OR no Dispositivo Vivo: A_OD∨B_OD. Nomeie qualquer OD puxando o bus.",

  "path.wbfill":
    "WBUF fill no Dispositivo Vivo: ST∧SLOT. Nomeie store entrando em slot livre do write-buffer.",

  "path.waw2": "WAW no Dispositivo Vivo: W1∧W2. Nomeie dois writes same-addr ordenando.",

  "path.dmorg2": "De Morgan no Dispositivo Vivo: A_N∨B_N. Nomeie NOT(A∧B) equals A'∨B'.",
  "path.absorp2": "Absorption no Dispositivo Vivo: Y follows A. Nomeie A∨(A∧B) colapsando para A.",
  "path.idem2": "Idempotent no Dispositivo Vivo: A∧A2. Nomeie A∧A equals A.",
  "path.ident2": "Identity no Dispositivo Vivo: A∧ONE. Nomeie A∧1 equals A.",
  "path.annul2": "Annihilator no Dispositivo Vivo: A∧ZERO. Nomeie A∧0 equals 0.",
  "path.dist2": "Distributive no Dispositivo Vivo: A∧B. Nomeie forma fator compartilhando A.",
  "path.compl2": "Complement no Dispositivo Vivo: A∨A_N. Nomeie A∨A' equals 1.",
  "path.xorid2": "XOR id no Dispositivo Vivo: A⊕ZERO. Nomeie A⊕0 equals A.",
  "path.slack2": "Slack no Dispositivo Vivo: REQ∧ARR. Nomeie required encontrando arrival.",
  "path.skew2": "Skew no Dispositivo Vivo: CLKA∧CLKB. Nomeie duas edges diferindo no tempo.",
  "path.mtbf2": "MTBF no Dispositivo Vivo: META∧RES. Nomeie metastabilidade resolvendo a tempo.",
  "path.sync2": "Sync no Dispositivo Vivo: ASYNC∧CLK. Nomeie async amostrando no clock.",
  "path.latch2": "Latch no Dispositivo Vivo: D∧EN. Nomeie transparente com enable high.",
  "path.recov2": "Recovery no Dispositivo Vivo: CLR∧CLK. Nomeie clear async encontrando recovery.",
  "path.duty2": "Duty no Dispositivo Vivo: HI∧LO. Nomeie fases high e low equilibrando.",
  "path.glitch2":
    "Glitch no Dispositivo Vivo: PULSE∧WIDE. Nomeie pulse largo sobrevivendo ao filtro.",
  "path.war2": "WAR no Dispositivo Vivo: RD∧WR. Nomeie read completando antes do write.",
  "path.snoop2": "Snoop no Dispositivo Vivo: BUS∧HIT. Nomeie snoop hit dirigindo response no bus.",
  "path.incl3": "Inclusive no Dispositivo Vivo: L1∧L2. Nomeie hit L1 exigindo L2 presente.",
  "path.owner2": "Owner no Dispositivo Vivo: DIRTY∧SHARE. Nomeie sharer dirty sendo owner.",
  "path.way2": "Way alloc no Dispositivo Vivo: MISS∧FREE. Nomeie miss preenchendo way livre.",
  "path.inv2": "Invalidate no Dispositivo Vivo: CMD∧HIT. Nomeie cmd invalidate limpando line hit.",
  "path.clean2":
    "Clean drop no Dispositivo Vivo: EVICT∧CLEAN. Nomeie victim clean dropando sem WB.",
  "path.skid2": "Skid no Dispositivo Vivo: VALID∧STALL. Nomeie skid segurando beat aceito.",

  "path.wake2": "Wake no Dispositivo Vivo: RDY∧MATCH. Nomeie tag ready acordando dependentes.",

  "path.age3": "Age pick no Dispositivo Vivo: OLD∧RDY. Nomeie oldest ready vencendo issue.",

  "path.hold2": "Hold no Dispositivo Vivo: D∧CLK. Nomeie data segura atraves do edge de clock.",

  "path.noise2":
    "Noise margin no Dispositivo Vivo: VIN∧MARGIN. Nomeie input dentro da margin ficando safe.",
  "path.noise3":
    "Noise margin SAFE=VIN∧MARGIN no Dispositivo Vivo — nomeie quando o input permanece valido.",
  "path.glitch4":
    "Hazard glitch GLITCH=HAZ∧TRANS no Dispositivo Vivo — nomeie hazard estatico na transicao.",
  "path.tri3": "Tri-state BUS=EN∧D no Dispositivo Vivo — nomeie quando enable dirige o bus.",
  "path.od3": "Open-drain WIRE=PULL∧IDLE no Dispositivo Vivo — nomeie pull-up idle flutuando alto.",
  "path.hyst3": "Histerese OUT=IN∧BAND no Dispositivo Vivo — nomeie comutacao limpa por banda.",
  "path.zdet3": "Detect Z Z=FLOAT∧SENSE no Dispositivo Vivo — nomeie sense flutuante undriven.",
  "path.maj4": "Maioria MAJ=A∧B no Dispositivo Vivo — nomeie par concordante dois-de-tres.",
  "path.schmitt3": "Schmitt CLEAN=SLOW∧EN no Dispositivo Vivo — nomeie limpeza de borda lenta.",

  "path.cla3": "CLA no Dispositivo Vivo: G∨P. Nomeie generate ou propagate armando carry.",
  "path.rot2": "Rotate no Dispositivo Vivo: IN∧SH. Nomeie input com shift rotacionando.",
  "path.pop3": "Popcount no Dispositivo Vivo: BIT∧EN. Nomeie one-bits enabled contando.",
  "path.lut2": "LUT no Dispositivo Vivo: ADDR∧EN. Nomeie address enabled lendo LUT.",
  "path.tri2": "Tri-state no Dispositivo Vivo: EN∧D. Nomeie data habilitada dirigindo o bus.",
  "path.hyst2": "Hysteresis no Dispositivo Vivo: IN∧BAND. Nomeie input alem da banda comutando.",
  "path.schmitt2": "Schmitt no Dispositivo Vivo: SLOW∧EN. Nomeie edge lento habilitado limpando.",
  "path.setup2": "Setup no Dispositivo Vivo: D∧CLK. Nomeie data estavel antes do clock.",
  "path.cdc2": "CDC no Dispositivo Vivo: SRC∧DST. Nomeie dominios async cruzando.",
  "path.meta2":
    "Metastability no Dispositivo Vivo: ASYNC∧CLK. Nomeie async no clock arriscando meta.",
  "path.stall3": "Load-use no Dispositivo Vivo: LOAD∧USE. Nomeie load-use forcando stall.",
  "path.moore4": "Moore no Dispositivo Vivo: STATE∧OUT. Nomeie saida seguindo so o estado.",
  "path.mealy4":
    "Mealy no Dispositivo Vivo: IN∧STATE. Nomeie saida dependendo de entrada e estado.",
  "path.bge2": "BGE no Dispositivo Vivo: GE∧EN. Nomeie branch greater-or-equal disparando.",
  "path.bltu2": "BLTU no Dispositivo Vivo: LTU∧EN. Nomeie branch unsigned less-than disparando.",
  "path.slti2": "SLTI no Dispositivo Vivo: LT∧IMM. Nomeie compare-immediate setando bit.",
  "path.andi2": "ANDI no Dispositivo Vivo: RS1∧IMM. Nomeie AND immediate mascarando bits.",
  "path.ori2": "ORI no Dispositivo Vivo: RS1∨IMM. Nomeie OR immediate setando bits.",
  "path.csrr2": "CSR read no Dispositivo Vivo: CSR∧EN. Nomeie CSR read retornando valor.",
  "path.csrw2": "CSR write no Dispositivo Vivo: WR∧EN. Nomeie CSR write atualizando campo.",
  "path.fence2": "Fence no Dispositivo Vivo: PRED∧SUCC. Nomeie fence ordenando pred antes de succ.",
  "path.raw2":
    "RAW no Dispositivo Vivo: USE∧PROD. Nomeie consumidor precisando de producer previo.",
  "path.onehot3":
    "One-hot no Dispositivo Vivo: STATE∧NEXT. Nomeie one-hot codificando estado exclusivo.",
  "path.safe3":
    "Safe FSM no Dispositivo Vivo: ILLEGAL∧RESET. Nomeie estado ilegal recuperando para reset.",
  "path.crd2": "Credit no Dispositivo Vivo: CRED∧REQ. Nomeie credit permitindo forward.",
  "path.rr2": "RR no Dispositivo Vivo: A∧TURN. Nomeie round-robin concedendo no turn.",
  "path.prio2": "Prio no Dispositivo Vivo: HI∧REQ. Nomeie alta prioridade vencendo grant.",
  "path.beat2": "Beat no Dispositivo Vivo: VALID∧READY. Nomeie handshake transferindo beat.",
  "path.stallv":
    "Valid stall no Dispositivo Vivo: VALID∧RDY_N. Nomeie valid esperando quando not ready.",
  "path.flit2": "Flit no Dispositivo Vivo: HEAD∧BODY. Nomeie head+body formando packet.",
  "path.qos2": "QoS no Dispositivo Vivo: QOS∧READY. Nomeie alto QoS passando primeiro.",
  "path.vicb":
    "Victim no Dispositivo Vivo: EVICT∧DIRTY. Nomeie victim dirty precisando de writeback.",
  "path.dirinv": "Dir inv no Dispositivo Vivo: GETM∧SHARER. Nomeie GetM invalidando sharers.",
  "path.mesi2": "MESI share no Dispositivo Vivo: HIT∧SNOOP. Nomeie snoop hit mantendo Shared.",
  "path.plru2": "PLRU no Dispositivo Vivo: MISS∧FULL. Nomeie set cheio escolhendo victim PLRU.",
  "path.mshr2":
    "MSHR merge no Dispositivo Vivo: MISS∧SAME. Nomeie miss same-line fazendo merge no MSHR.",
  "path.pref2":
    "Prefetch no Dispositivo Vivo: STRIDE∧TRAIN. Nomeie stride treinado emitindo prefetch.",
  "path.tlb2": "TLB miss no Dispositivo Vivo: LOOKUP∧MISS. Nomeie TLB miss iniciando page walk.",
  "path.wand": "Wired-AND no Dispositivo Vivo: A∧B. Nomeie net wired precisando dos dois em high.",
  "path.pup": "Pull-up no Dispositivo Vivo: FLOAT∧PU. Nomeie pull-up elevando net flutuante.",
  "path.pdn": "Pull-down no Dispositivo Vivo: FLOAT∧PD. Nomeie pull-down afundando net flutuante.",
  "path.hiz2": "Hi-Z no Dispositivo Vivo: EN_N∧DRV. Nomeie driver desabilitado flutuando.",
  "path.str0": "Strong-0 no Dispositivo Vivo: S0∧W1. Nomeie strong-0 vencendo weak-1.",
  "path.xdet": "X detect no Dispositivo Vivo: A∧B. Nomeie drives opostos gerando X.",
  "path.keep2": "Keeper no Dispositivo Vivo: BUS∧HOLD. Nomeie keeper segurando ultimo nivel.",
  "path.blt2": "BLT no Dispositivo Vivo: LT∧EN. Nomeie branch less-than disparando.",
  "path.aluctl": "ALU ctl no Dispositivo Vivo: F3∧DEC. Nomeie funct selecionando op da ALU.",
  "path.jtar": "Jump target no Dispositivo Vivo: J∧BASE. Nomeie jump usando target de base.",
  "path.ldsext": "Load sext no Dispositivo Vivo: LD∧SIGN. Nomeie load signed estendendo.",
  "path.stbe": "Store BE no Dispositivo Vivo: ST∧MASK. Nomeie store habilitando lane de byte.",
  "path.pchk": "Priv check no Dispositivo Vivo: PRIV∧EN. Nomeie privilegio permitindo acesso.",
  "path.trapg":
    "Trap gate no Dispositivo Vivo: EXC∧IE. Nomeie exception tomando quando habilitada.",
  "path.flsh2":
    "Pipe flush no Dispositivo Vivo: MISP∧PIPE. Nomeie mispredict fazendo flush do pipe.",
  "path.moore3": "Moore no Dispositivo Vivo: STATE∧CLK. Nomeie saida seguindo so o estado.",
  "path.mealy3":
    "Mealy no Dispositivo Vivo: IN∧STATE. Nomeie saida dependendo de entrada e estado.",
  "path.fa2": "Full adder no Dispositivo Vivo: A∧Cin. Nomeie carry quando A e Cin.",
  "path.rca": "Ripple no Dispositivo Vivo: Ci∧Gi. Nomeie carry de estagio propagando.",
  "path.cla2": "CLA no Dispositivo Vivo: G∨P. Nomeie carry look-ahead de G ou P.",
  "path.mux4": "Mux4 no Dispositivo Vivo: D∧SEL. Nomeie data selecionada passando.",
  "path.dec3": "Decoder no Dispositivo Vivo: EN∧A. Nomeie linha de endereco habilitada disparando.",
  "path.enc4": "Encoder no Dispositivo Vivo: I∧HI. Nomeie entrada ativa mais alta codificando.",
  "path.absv": "Abs no Dispositivo Vivo: NEG∧X. Nomeie negate quando o sinal esta setado.",
  "path.est": "East turn no Dispositivo Vivo: DXPOS∧ROUTE. Nomeie dx positivo escolhendo east.",
  "path.vcz": "VC0 no Dispositivo Vivo: REQ∧CLASS0. Nomeie pedido classe-0 pegando VC0.",
  "path.vco": "VC1 no Dispositivo Vivo: REQ∧CLASS1. Nomeie pedido classe-1 pegando VC1.",
  "path.cthru": "Cut-through no Dispositivo Vivo: HEAD∧FREE. Nomeie head avancando antes do tail.",
  "path.ageq": "Age queue no Dispositivo Vivo: PKT∧OLD. Nomeie pacote mais antigo indo a frente.",
  "path.priq": "Prio queue no Dispositivo Vivo: HI∧READY. Nomeie high-prio ready vencendo.",
  "path.wh":
    "Wormhole no Dispositivo Vivo: FLIT∧HOLD. Nomeie flits pipelinando com caminho segurado.",
  "path.thld": "Hold no Dispositivo Vivo: D∧LATE. Nomeie D segurando tarde apos a borda.",
  "path.tcq": "Clk-to-Q no Dispositivo Vivo: CLK∧Q. Nomeie Q atualizando apos clk-to-Q.",
  "path.jitt": "Jitter no Dispositivo Vivo: EDGE∧NOISE. Nomeie ruido movendo a borda em jitter.",
  "path.cdc": "CDC no Dispositivo Vivo: SRC∧DST. Nomeie cruzar dominios precisando de sync.",
  "path.pw": "Pulse width no Dispositivo Vivo: PULSE∧WIDE. Nomeie pulso cumprindo largura minima.",
  "path.asyn": "Async filter no Dispositivo Vivo: ASYNC∧FILT. Nomeie filtro limpando async.",
  "path.retim":
    "Retiming no Dispositivo Vivo: LOGIC∧MOVE. Nomeie mover regs equilibrando o caminho.",
  "path.prim": "Prime no Dispositivo Vivo: IMP∧MAX. Nomeie implicant maximal sendo primo.",
  "path.ess": "Essential no Dispositivo Vivo: PRIME∧ONLY. Nomeie unico cover tornando essencial.",
  "path.petr": "Petrick no Dispositivo Vivo: COL∧ROW. Nomeie produto de somas Petrick.",
  "path.cov2": "Cover min no Dispositivo Vivo: ON∧MIN. Nomeie cover minimo cobrindo o ON-set.",
  "path.impl": "Implicant no Dispositivo Vivo: CUBE∧F. Nomeie cube implicando F.",
  "path.qexp": "Quine expand no Dispositivo Vivo: M1∧M2. Nomeie mintermos adjacentes combinando.",
  "path.ucov": "Unate cover no Dispositivo Vivo: UNATE∧COVER. Nomeie cover unate valido.",
  "path.moore2": "Moore no Dispositivo Vivo: STATE∧VALID. Nomeie saida dependendo so do estado.",
  "path.brp": "BR port no Dispositivo Vivo: BR∧FREE. Nomeie branch emitindo para unidade BR livre.",
  "path.dcp": "D$ port no Dispositivo Vivo: REQ∧TAG. Nomeie pedido dcache com tag hit.",
  "path.icp": "I$ port no Dispositivo Vivo: FETCH∧HIT. Nomeie fetch hit icache devolvendo linha.",
  "path.ldf":
    "Load forward no Dispositivo Vivo: LOAD∧MATCH. Nomeie load fazendo forward de store casado.",
  "path.stl2":
    "STLF hit no Dispositivo Vivo: STORE∧SAME. Nomeie store-to-load forward no mesmo endereco.",
  "path.escp": "Escape VC no Dispositivo Vivo: BLOCK∧ESC. Nomeie fluxo bloqueado usando escape.",
  "path.metas":
    "Metastabilidade no Dispositivo Vivo: ASYNC∧EDGE. Nomeie async perto da borda metastabilizando.",
  "path.drives":
    "Drive strength no Dispositivo Vivo: STRONG∧WEAK. Nomeie drive forte vencendo fraco.",
  "path.floatz": "Float Z no Dispositivo Vivo: EN∧OFF. Nomeie driver desligado flutuando Z.",
  "path.pullw":
    "Pull weak no Dispositivo Vivo: ZBUS∧PULL. Nomeie pull definindo nivel do barramento flutuante.",
  "path.zprop": "Z propagate no Dispositivo Vivo: INZ∧PASS. Nomeie Z propagando pelo pass.",
  "path.contn": "Contention no Dispositivo Vivo: D0∧D1. Nomeie drives opostos contendendo para X.",
  "path.stren":
    "Strength resolve no Dispositivo Vivo: SUP∧INF. Nomeie strength superior resolvendo.",
  "path.tlbsf":
    "TLB SFENCE no Dispositivo Vivo: SFENCE∧LOCAL. Nomeie SFENCE local invalidando TLB.",
  "path.ecalu":
    "ECALL U no Dispositivo Vivo: ECALL∧UMODE. Nomeie ecall de usuario trapando para S.",
  "path.mretr": "MRET no Dispositivo Vivo: MRET∧MMODE. Nomeie mret restaurando modo previo.",
  "path.sretr": "SRET no Dispositivo Vivo: SRET∧SMODE. Nomeie sret restaurando modo previo.",
  "path.pmpr": "PMP read no Dispositivo Vivo: LOAD∧ALLOW. Nomeie PMP permitindo o load.",
  "path.pmpw": "PMP write no Dispositivo Vivo: STORE∧ALLOW. Nomeie PMP permitindo o store.",
  "path.satpm": "SATP mode no Dispositivo Vivo: MODE∧VALID. Nomeie modo valido habilitando VM.",
  "path.invk": "Inv ack no Dispositivo Vivo: INV∧LOCAL. Nomeie linha local confirmando invalidate.",
  "path.wbd":
    "WB data no Dispositivo Vivo: DIRTY∧EVICT. Nomeie eviction dirty escrevendo de volta.",
  "path.filq":
    "Fill queue no Dispositivo Vivo: MISS∧SLOT. Nomeie miss enfileirando slot livre de fill.",
  "path.l2h": "L2 hit no Dispositivo Vivo: TAG∧VALID. Nomeie tag valido casado acertando L2.",
  "path.l2m": "L2 miss no Dispositivo Vivo: REQ∧NOHIT. Nomeie pedido sem hit sendo miss.",
  "path.msha": "MSHR alloc no Dispositivo Vivo: MISS∧FREE. Nomeie miss pegando MSHR livre.",
  "path.mfull": "MSHR full no Dispositivo Vivo: MISS∧FULL. Nomeie MSHR cheio travando miss novo.",
  "path.swa": "SW alloc no Dispositivo Vivo: WIN∧OUTFREE. Nomeie vencedor pegando outport livre.",
  "path.xbac": "Xbar connect no Dispositivo Vivo: IN∧MATCH. Nomeie entrada casada cruzando.",
  "path.headh": "Head flit no Dispositivo Vivo: HEAD∧VALID. Nomeie head flit iniciando rota.",
  "path.bodyh": "Body flit no Dispositivo Vivo: BODY∧HOLD. Nomeie body seguindo caminho segurado.",
  "path.tailh": "Tail flit no Dispositivo Vivo: TAIL∧DONE. Nomeie tail liberando recursos.",
  "path.credr":
    "Credit return no Dispositivo Vivo: SLOT∧EMPTY. Nomeie slot vazio devolvendo credito.",
  "path.vcstl":
    "VC steal no Dispositivo Vivo: STARVE∧IDLE. Nomeie fluxo starving roubando VC idle.",
  "path.renm": "Rename no Dispositivo Vivo: ARCH∧FREE. Nomeie arch mapeando para phys livre.",
  "path.robc": "ROB commit no Dispositivo Vivo: HEAD∧SAFE. Nomeie head seguro se aposentando.",
  "path.iqs": "IQ select no Dispositivo Vivo: RDY∧OLDEST. Nomeie oldest ready vencendo.",
  "path.alu2": "ALU port2 no Dispositivo Vivo: UOP∧P1BUSY. Nomeie segunda ALU pegando overflow.",
  "path.mulp": "MUL port no Dispositivo Vivo: MUL∧FREE. Nomeie mul emitindo para pipe livre.",
  "path.divp": "DIV port no Dispositivo Vivo: DIV∧IDLE. Nomeie div comecando com unidade idle.",
  "path.agen": "AGEN no Dispositivo Vivo: BASE∧OFF. Nomeie base mais offset formando EA.",
  "path.dadd": "Dadda no Dispositivo Vivo: DOT∧MAX. Nomeie dots afinando ate altura max.",
  "path.hc": "Han-Carlson no Dispositivo Vivo: G∨P. Nomeie prefixo hibrido de carry.",
  "path.csa42": "CSA 4:2 no Dispositivo Vivo: A⊕B⊕Cin. Nomeie quatro bits comprimindo para dois.",
  "path.booth4":
    "Booth-r4 no Dispositivo Vivo: Y⊕Y2. Nomeie triplete sobreposto selecionando digito.",
  "path.arrm": "Array mul no Dispositivo Vivo: AI∧BJ. Nomeie produto de bit formando PP.",
  "path.rest": "Restoring div no Dispositivo Vivo: R∧D. Nomeie trial subtract definindo quociente.",
  "path.tzc": "Trailing zero no Dispositivo Vivo: LSB0∧REST. Nomeie zeros enquanto LSB limpo.",
  "path.instr": "INSTRET no Dispositivo Vivo: RET∧EN. Nomeie insn retired incrementando.",
  "path.timr": "TIME no Dispositivo Vivo: MTIME∧RD. Nomeie leitura CSR devolvendo mtime.",
  "path.hpme": "HPM no Dispositivo Vivo: EVT∧EN. Nomeie evento com enable contando.",
  "path.mhpme": "MHPMEVENT no Dispositivo Vivo: SEL∧EVT. Nomeie select de evento configurando HPM.",
  "path.sscof": "SSCOFPMF no Dispositivo Vivo: OF∧IE. Nomeie overflow com IE gerando IRQ.",
  "path.stcmp": "STIMECMP no Dispositivo Vivo: TIME∧CMP. Nomeie time encontrando compare.",
  "path.mtime": "mtime no Dispositivo Vivo: TICK∧RUN. Nomeie timer free-running avancando.",
  "path.moesif": "MOESI Forward no Dispositivo Vivo: FWD∧REQ. Nomeie forwarder respondendo snoop.",
  "path.setd": "Set duel no Dispositivo Vivo: A∨B. Nomeie politicas em duelo escolhendo vencedor.",
  "path.hitum": "Hit-under-miss no Dispositivo Vivo: HIT∧MISS. Nomeie hit avancando sob miss.",
  "path.filld": "Fill done no Dispositivo Vivo: DATA∧LAST. Nomeie ultimo beat completando fill.",
  "path.dinv":
    "Dir invalidate no Dispositivo Vivo: DIR∧INV. Nomeie invalidate de directory acknowledge.",
  "path.prefn": "Prefetch next no Dispositivo Vivo: NEXT∧CONF. Nomeie next confiante emitindo.",
  "path.vicw":
    "Victim writeback no Dispositivo Vivo: DIRTY∧EVICT. Nomeie victim dirty fazendo writeback.",
  "path.sah": "SA hold no Dispositivo Vivo: GNT∧BODY. Nomeie grant segurado pelo body.",
  "path.vah": "VA hold no Dispositivo Vivo: ALLOC∧KEEP. Nomeie VC alocada segura enquanto keep.",
  "path.xbarg": "Crossbar no Dispositivo Vivo: IN∧OUT. Nomeie portas casadas conectando.",
  "path.routet": "Route table no Dispositivo Vivo: DST∧HIT. Nomeie hit escolhendo porta de saida.",
  "path.inj": "Inject no Dispositivo Vivo: PKT∧READY. Nomeie NI injetando quando ready.",
  "path.ej": "Eject no Dispositivo Vivo: LOCAL∧TAIL. Nomeie tail local ejetando pacote.",
  "path.ordr": "Reorder no Dispositivo Vivo: SEQ∧BUF. Nomeie seq em ordem liberando buffer.",
  "path.bdd": "BDD no Dispositivo Vivo: VAR∧ORD. Nomeie var ordenada montando no.",
  "path.sop": "SOP no Dispositivo Vivo: T1∨T2. Nomeie soma de produtos.",
  "path.pos": "POS no Dispositivo Vivo: C1∧C2. Nomeie produto de somas.",
  "path.dmx": "Demux no Dispositivo Vivo: D∧SEL. Nomeie caminho selecionado recebendo dado.",
  "path.oh": "One-hot no Dispositivo Vivo: A⊕B. Nomeie exatamente um hot.",
  "path.gry": "Gray no Dispositivo Vivo: B0⊕B1. Nomeie codigos adjacentes diferindo em um.",
  "path.ham": "Hamming no Dispositivo Vivo: P⊕D. Nomeie paridade checando dado.",
  "path.slew": "Slew no Dispositivo Vivo: I∧C. Nomeie corrente em C definindo slew.",
  "path.ctle": "CTLE no Dispositivo Vivo: HF∧CH. Nomeie boost high-freq equalizando.",
  "path.ffe": "FFE no Dispositivo Vivo: TAP∧PRE. Nomeie tap pre-cursor moldando TX.",
  "path.dfe": "DFE no Dispositivo Vivo: PREV∧W. Nomeie bit previo com peso subtraido.",
  "path.cdr": "CDR no Dispositivo Vivo: EDGE∧PD. Nomeie phase detect travando clock.",
  "path.termz": "Term Z no Dispositivo Vivo: Z0∧RT. Nomeie terminacao casando com Z0.",
  "path.rcd": "RC delay no Dispositivo Vivo: R∧C. Nomeie produto R·C definindo atraso.",
  "path.sbuf": "Stream buffer no Dispositivo Vivo: SEQ∧MISS. Nomeie fill de miss sequencial.",
  "path.plru": "PLRU no Dispositivo Vivo: TREE∧MISS. Nomeie bits da arvore escolhendo victim.",
  "path.srrip": "SRRIP no Dispositivo Vivo: RRPV∧MAX. Nomeie victim de RRPV max.",
  "path.mshrc": "MSHR coalesce no Dispositivo Vivo: MISS∧SAME. Nomeie join da mesma linha.",
  "path.ks": "Kogge-Stone no Dispositivo Vivo: G∨P. Nomeie prefix carry combine.",
  "path.bk": "Brent-Kung no Dispositivo Vivo: G∨P. Nomeie prefix carry esparso.",
  "path.csa32": "CSA 3:2 no Dispositivo Vivo: A⊕B⊕Cin. Nomeie soma e carry out.",
  "path.be": "Booth encode no Dispositivo Vivo: Y0⊕Y1. Nomeie digito radix sobreposto.",
  "path.popc": "Popcount no Dispositivo Vivo: A∨B. Nomeie ones contribuindo na contagem.",
  "path.lzc": "Leading zero no Dispositivo Vivo: ¬MSB∧REST. Nomeie zeros ate o primeiro 1.",
  "path.satadd": "Saturate add no Dispositivo Vivo: SUM∨OV. Nomeie overflow grudando no trilho.",
  "path.ohmux": "One-hot mux no Dispositivo Vivo: OH∧D. Nomeie select quente portando dado.",
  "path.incl_l2": "Inclusive L2 no Dispositivo Vivo: L1∧L2. Nomeie L2 segurando toda linha de L1.",
  "path.excl_l2": "Exclusive L2 no Dispositivo Vivo: L1∧L2. Nomeie linha movendo entre niveis.",
  "path.wna":
    "Write-no-allocate no Dispositivo Vivo: MISS∧STORE. Nomeie store miss bypassando fill.",
  "path.vic_c":
    "Victim cache no Dispositivo Vivo: EVICT∧DIRTY. Nomeie eviction dirty segura por pouco.",
  "path.page_w": "Page walk no Dispositivo Vivo: MISS∧WALK. Nomeie walk devolvendo PTE.",
  "path.tlb_w": "TLB fill no Dispositivo Vivo: MISS∧FILL. Nomeie miss walk preenchendo TLB.",
  "path.sf_m":
    "Filter miss no Dispositivo Vivo: DIR∧SNOOP. Nomeie miss de directory descartando snoop.",
  "path.nml": "NML no Dispositivo Vivo: VIL∧VOL. Nomeie margem baixa de ruido.",
  "path.restore": "Restore no Dispositivo Vivo: DEG∧GATE. Nomeie gate restaurando nivel degradado.",
  "path.regen": "Regenerate no Dispositivo Vivo: IN∧GAIN. Nomeie ganho afiando niveis.",
  "path.vth_sw":
    "Switching threshold no Dispositivo Vivo: VIN∧MID. Nomeie Vin cruzando ponto medio.",
  "path.vtc": "VTC no Dispositivo Vivo: VIN∧INV. Nomeie inversor mapeando Vin para Vout.",
  "path.unity":
    "Unity gain no Dispositivo Vivo: SLOPE∧NEG1. Nomeie slope -1 limitando margens de ruido.",
  "path.low_sw":
    "Low swing no Dispositivo Vivo: SWING∧SENSE. Nomeie swing reduzido sensoriado valido.",
  "path.uskew": "Useful skew no Dispositivo Vivo: LATE∧SETUP. Nomeie capture tarde ajudando setup.",
  "path.borrow": "Time borrow no Dispositivo Vivo: TRANSP∧SLACK. Nomeie latch emprestando tempo.",
  "path.platch": "Pulse latch no Dispositivo Vivo: PULSE∧D. Nomeie latch pulsado amostrando.",
  "path.scen": "Scan enable no Dispositivo Vivo: SE∧CLK. Nomeie shift de scan armado.",
  "path.tck": "JTAG TCK no Dispositivo Vivo: TCK∧TMS. Nomeie TAP avancando no TCK.",
  "path.tdi": "JTAG TDI no Dispositivo Vivo: TDI∧SHIFT. Nomeie dados entrando na chain.",
  "path.mpw": "Pulso minimo no Dispositivo Vivo: HIGH∧LOW. Nomeie ambas fases cumprindo largura.",
  "path.geff": "Esforco eletrico no Dispositivo Vivo: FANOUT∧SIZE. Nomeie fanout sobre size.",
  "path.beff":
    "Esforco de branching no Dispositivo Vivo: BRANCH∧OFF. Nomeie branching fora do caminho.",
  "path.peff": "Esforco de caminho no Dispositivo Vivo: G∧H. Nomeie G vezes H virando F.",
  "path.seff": "Esforco de stage no Dispositivo Vivo: F∧N. Nomeie esforco dividido por N stages.",
  "path.tau": "Tau no Dispositivo Vivo: RC∧UNIT. Nomeie unidade de tempo de processo.",
  "path.dibl": "DIBL no Dispositivo Vivo: SHORT∧VDS. Nomeie leak de canal curto subindo.",
  "path.np_d": "NP domino no Dispositivo Vivo: EVAL∧PRE. Nomeie evaluate dual-rail.",
  "path.huge_p": "Huge page no Dispositivo Vivo: HUGE∧HIT. Nomeie uma PTE cobrindo muitas.",
  "path.pref_st": "Stream pref no Dispositivo Vivo: STREAM∧MISS. Nomeie prefetch da proxima line.",
  "path.wcomb":
    "Write combine no Dispositivo Vivo: STORE∧MERGE. Nomeie stores mergeando no buffer.",
  "path.nc_r": "NC region no Dispositivo Vivo: NC∧ACCESS. Nomeie bypass noncacheable.",
  "path.dir_sh": "Dir share no Dispositivo Vivo: SHARE∧READ. Nomeie directory registrando sharer.",
  "path.dir_own": "Dir owner no Dispositivo Vivo: OWN∧WRITE. Nomeie directory concedendo owner.",
  "path.tlb_f": "TLB fill no Dispositivo Vivo: WALK∧PTE. Nomeie walk instalando entry TLB.",
  "path.sect": "Sectored line no Dispositivo Vivo: SECTOR∧VALID. Nomeie hit de sector valid.",
  "path.stlf": "STLF no Dispositivo Vivo: ADDR∧OLDER. Nomeie forward store-to-load.",
  "path.pfwd":
    "Partial fwd no Dispositivo Vivo: OVERLAP∧PARTIAL. Nomeie stall de forward incompleto.",
  "path.memdep": "Mem dep no Dispositivo Vivo: LOAD∧STORE. Nomeie hold de dependencia ambigua.",
  "path.ldq_f": "LDQ full no Dispositivo Vivo: ALLOC∧FULL. Nomeie stall de fila de load cheia.",
  "path.preg": "Phys reg no Dispositivo Vivo: RENAME∧FREE. Nomeie allocate de dest fisico.",
  "path.tlb_m": "TLB miss no Dispositivo Vivo: LOOKUP∧MISS. Nomeie walk iniciando no miss.",
  "path.pg_flt": "Page fault no Dispositivo Vivo: WALK∧BAD. Nomeie trap em PTE ruim.",
  "path.fshare":
    "False share no Dispositivo Vivo: LINE∧CORE. Nomeie bounce mesma linha words diferentes.",
  "path.fillb": "Fill buffer no Dispositivo Vivo: MISS∧SLOT. Nomeie allocate de fill entry.",
  "path.walloc": "Write-allocate no Dispositivo Vivo: STORE∧MISS. Nomeie store miss alocando.",
  "path.pte_g": "PTE G no Dispositivo Vivo: GLOBAL∧SFENCE. Nomeie global sobrevivendo flush ASID.",
  "path.excl_c":
    "Exclusive cache no Dispositivo Vivo: L1∧L2. Nomeie ambos niveis reclamando linha.",
  "path.dead_st": "Dead state no Dispositivo Vivo: IN∧STUCK. Nomeie estado sem saida.",
  "path.lock_in": "Lock-in no Dispositivo Vivo: ERR∧HOLD. Nomeie fault segurando ate reset.",
  "path.cov_arc": "Cov arc no Dispositivo Vivo: FROM∧TO. Nomeie arco de transicao coberto.",
  "path.oh_dec": "Onehot decode no Dispositivo Vivo: BIN∧EN. Nomeie binary virando one-hot.",
  "path.def_x": "Default X no Dispositivo Vivo: UNK∧SAFE. Nomeie unknown mapeando para safe.",
  "path.min_h": "Min Hamming no Dispositivo Vivo: A∧B. Nomeie codigos adjacentes diferindo por um.",
  "path.sync_rel": "Sync release no Dispositivo Vivo: ASYNC∧CLK. Nomeie reset liberando no clock.",
  "path.mpie": "MPIE no Dispositivo Vivo: TRAP∧MIE. Nomeie MIE previo salvo no trap.",
  "path.spp": "SPP no Dispositivo Vivo: TRAP∧PREV. Nomeie privilegio previo salvo.",
  "path.mpp": "MPP no Dispositivo Vivo: TRAP∧PREV. Nomeie modo previo salvo para MRET.",
  "path.mprv": "MPRV no Dispositivo Vivo: MPRV∧LOAD. Nomeie load usando privilegio MPP.",
  "path.sum": "SUM no Dispositivo Vivo: SUM∧U. Nomeie S acessando paginas user.",
  "path.tvm": "TVM no Dispositivo Vivo: TVM∧SATP. Nomeie acesso SATP modo S trapando.",
  "path.tsr": "TSR no Dispositivo Vivo: TSR∧SRET. Nomeie SRET trapando com TSR set.",
  "path.isi": "ISI no Dispositivo Vivo: PREV∧CUR. Nomeie simbolo previo derramando no atual.",
  "path.ring": "Ringing no Dispositivo Vivo: EDGE∧LC. Nomeie borda excitando ring LC.",
  "path.over": "Overshoot no Dispositivo Vivo: FAST∧Z. Nomeie borda rapida overshootando rail.",
  "path.ber": "BER no Dispositivo Vivo: SNR∧EYE. Nomeie link atendendo budget de bit-error.",
  "path.pjit": "PJIT no Dispositivo Vivo: DATA∧EDGE. Nomeie jitter de borda dependente de data.",
  "path.xtalk": "Xtalk no Dispositivo Vivo: AGG∧COUP. Nomeie aggressor acoplando na victim.",
  "path.sso": "SSO no Dispositivo Vivo: N∧L. Nomeie muitos drivers bounceando ground.",
  "path.safe_f": "Safe FSM no Dispositivo Vivo: BAD∧RST. Nomeie recovery para estado inicial.",
  "path.ovlap": "Overlap Mealy no Dispositivo Vivo: CUR∧IN. Nomeie fire de sequencia overlapping.",
  "path.genc": "Gray encode no Dispositivo Vivo: BIN∧ENC. Nomeie bit binary-to-Gray.",
  "path.iq_w": "IQ wake no Dispositivo Vivo: SRC∧WAKE. Nomeie source ready apos wake.",
  "path.ldq_ord":
    "LDQ order no Dispositivo Vivo: LD∧OLDER. Nomeie load respeitando stores mais velhos.",
  "path.st_age": "Store age no Dispositivo Vivo: MATCH∧OLD. Nomeie store matching mais velho.",
  "path.wake_b":
    "Wake bus no Dispositivo Vivo: TAG∧COMP. Nomeie complete fazendo broadcast de wake.",
  "path.sel_age": "Age select no Dispositivo Vivo: RDY∧OLD. Nomeie issue do ready mais velho.",
  "path.br_free": "Br free no Dispositivo Vivo: MISP∧SNAP. Nomeie mispredict restaurando freelist.",
  "path.alu_p1": "ALU p1 no Dispositivo Vivo: RDY∧P1. Nomeie issue na segunda porta ALU.",
  "path.dir_inv": "Dir inv no Dispositivo Vivo: DIR∧INV. Nomeie directory invalidando sharers.",
  "path.tlb_sd": "TLB shoot no Dispositivo Vivo: SHOOT∧MATCH. Nomeie shootdown dropando matches.",
  "path.way_p": "Way pred no Dispositivo Vivo: PRED∧HIT. Nomeie way prevista batendo.",
  "path.nru": "NRU no Dispositivo Vivo: REF∧VICT. Nomeie vitima not-recently-used.",
  "path.rrpv": "RRPV no Dispositivo Vivo: MAX∧MISS. Nomeie vitima de max re-ref interval.",
  "path.incl2": "Incl L2 no Dispositivo Vivo: L1∧L2. Nomeie L2 inclusivo segurando L1.",
  "path.mshr_m": "MSHR merge no Dispositivo Vivo: MISS∧SAME. Nomeie merge de miss same-line.",
  "path.or_red": "OR-reduce no Dispositivo Vivo: ANY=A0∨A1. Nomeie dual de zero-detect.",
  "path.full_sub": "Full sub no Dispositivo Vivo: D=A⊕B⊕Bin. Nomeie cadeia de borrow Bout.",
  "path.qspi_cs":
    "CS QSPI no Dispositivo Vivo: ACTIVE=¬CSn∧CMD. Nomeie compartilhamento CS multi-IO.",
  "path.i2s_lr": "LR I2S no Dispositivo Vivo: L/R de LRCK∧V. Nomeie papel do BCLK.",
  "path.uart_sp": "Stop UART no Dispositivo Vivo: LAST∧RX. Nomeie frame error em stop low.",
  "path.wfi_wt": "WFI no Dispositivo Vivo: WAKE=WFI∧IRQ. Nomeie MIE ainda portando wake.",
  "path.cause_c": "Cause INT no Dispositivo Vivo: IRQ∧TRAP. Nomeie interrupt vs exception.",
  "path.mip_bit": "Fire MIP no Dispositivo Vivo: PEND∧EN. Nomeie mip encontra bit mie.",
  "path.and_red": "AND-reduce no Dispositivo Vivo: ALL=A0∧A1. Nomeie check de mask all-ones.",
  "path.pwm_dy":
    "Duty PWM no Dispositivo Vivo: HI=DUTY∧¬CNT. Nomeie janela contagem abaixo do duty.",
  "path.tag_way": "Way OR no Dispositivo Vivo: HIT=W0∨W1. Nomeie hit any-way set-assoc.",
  "path.tlb_ms": "Miss TLB no Dispositivo Vivo: ¬HIT∧WALK. Nomeie caminho de fill do walker.",
  "path.pfault": "Page fault no Dispositivo Vivo: ACC∧¬V. Nomeie trap de PTE invalid.",
  "path.ras_pu": "Push RAS no Dispositivo Vivo: CALL∧LINK. Nomeie risco de profundidade da stack.",
  "path.ras_po": "Pop RAS no Dispositivo Vivo: RET∧NZ. Nomeie check de stack nao vazia.",
  "path.fence_i": "FENCE.I no Dispositivo Vivo: FENCE∧I. Nomeie fetch ver stores novos.",
  "path.z_det": "Detect Z no Dispositivo Vivo: ¬OE∨¬DRV. Nomeie caso de bus flutuante.",
  "path.keeper":
    "Keeper no Dispositivo Vivo: DRV sobrescreve HOLD. Nomeie papel de retencao fraca.",
  "path.mshr_a": "MSHR no Dispositivo Vivo: MISS∧FREE. Nomeie slot de miss outstanding.",
  "path.victim":
    "WB de victim no Dispositivo Vivo: EVICT∧DIRTY. Nomeie caminho de writeback dirty.",
  "path.snoop_h": "Snoop hit no Dispositivo Vivo: SNP∧HIT. Nomeie resposta de probe do bus.",
  "path.inv_ack":
    "Ack inv no Dispositivo Vivo: INV∧DONE. Nomeie coleta de sharer antes de exclusive.",
  "path.lr_sc": "LR/SC no Dispositivo Vivo: SC∧RES. Nomeie condicao de sucesso da reserva.",
  "path.st_buf":
    "Store buffer no Dispositivo Vivo: ST∧DRAIN. Nomeie regra de fire de store pendente.",
  "path.sfence": "SFENCE.VMA no Dispositivo Vivo: SF∧ASID. Nomeie escopo de invalidate de TLB.",
  "path.gfree":
    "Mux glitch-free no Dispositivo Vivo: SEL escolhe A/B. Nomeie hazard de troca de clock.",
  "path.bank_cf":
    "Conflito de bank no Dispositivo Vivo: A∧B. Nomeie stall de serialize no mesmo bank.",
  "path.row_hit": "Hit de row no Dispositivo Vivo: OPEN∧MATCH. Nomeie reuse de page aberta.",
  "path.refresh": "Refresh no Dispositivo Vivo: TMO∧IDLE. Nomeie top-up de carga que vaza.",
  "path.ecc_cor": "Fix ECC no Dispositivo Vivo: ERR∧SGL. Nomeie caminho de correcao single-bit.",
  "path.amo_add": "AMO no Dispositivo Vivo: AMO∧LOCK. Nomeie grant exclusive de RMW.",
  "path.ipi": "IPI no Dispositivo Vivo: SEND∧TGT. Nomeie interrupt cross-hart.",
  "path.tlb_sh": "Shootdown TLB no Dispositivo Vivo: SF∧REMOTE. Nomeie IPI de invalidate remoto.",
  "path.wdt": "Watchdog no Dispositivo Vivo: TMO∧EN. Nomeie reset bite de core travado.",
  "path.por": "POR no Dispositivo Vivo: VOK∧DLY. Nomeie release de reset com energia limpa.",
  "path.bod": "Brownout no Dispositivo Vivo: VLOW∧EN. Nomeie trip de subtensao.",
  "path.sync_r": "Reset sync no Dispositivo Vivo: ASYNC∧CLK. Nomeie caminho de release limpo.",
  "path.pll_lk": "Lock PLL no Dispositivo Vivo: LOCK∧EN. Nomeie uso seguro de clock derivado.",
  "path.scan_e": "Scan enable no Dispositivo Vivo: SE∧SHIFT. Nomeie costura DFT de shift-chain.",
  "path.jtag_t": "JTAG TMS no Dispositivo Vivo: TMS∧CLK. Nomeie advance de estado TAP.",
  "path.noise_m": "Noise margin no Dispositivo Vivo: VIN∧VIH. Nomeie regiao high valida.",
  "path.term": "Terminacao no Dispositivo Vivo: EN∧LINE. Nomeie match Z0 sem reflect.",
  "path.nmi": "NMI no Dispositivo Vivo: NMI∧EN. Nomeie trap armado non-maskable.",
  "path.div2": "Clock div no Dispositivo Vivo: CLK∧EN. Nomeie caminho de toggle em borda enabled.",
  "path.bist_g": "BIST no Dispositivo Vivo: START∧IDLE. Nomeie start de march idle-safe.",
  "path.bscan_c": "Capture boundary no Dispositivo Vivo: CAP∧SE. Nomeie snapshot de pino na chain.",
  "path.pop_2": "Popcount no Dispositivo Vivo: A∧B. Nomeie tally high de ambos uns.",
  "path.prio_t": "Prioridade no Dispositivo Vivo: LO∧FREE. Nomeie grant low quando high free.",
  "path.s1_cov": "Cover static-1 no Dispositivo Vivo: T1∨T2. Nomeie termo overlap anti-glitch.",
  "path.skew":
    "Skew no Dispositivo Vivo: EARLY∧LATE. Nomeie risco de chegada desigual na mesma borda.",
  "path.aoi22": "AOI22 no Dispositivo Vivo: ¬((A∧B)∨(C∧D)). Nomeie cell complexa AND-OR-INVERT.",
  "path.oai22": "OAI22 no Dispositivo Vivo: ¬((A∨B)∧(C∨D)). Nomeie cell dual OR-AND-INVERT.",
  "path.tg_ps": "Pass TG no Dispositivo Vivo: EN∧ENB. Nomeie enable complementar de transmission.",
  "path.weak_1": "Weak-1 no Dispositivo Vivo: PU∧Z. Nomeie high de pull-up so em float.",
  "path.gray_n": "Bit Gray no Dispositivo Vivo: B0⊕B1. Nomeie encode XOR de binary adjacente.",
  "path.bin_oh": "Bin→OH no Dispositivo Vivo: A∧B. Nomeie linha one-hot do code 3.",
  "path.bcd_cy": "Carry BCD no Dispositivo Vivo: GE10∨CIN. Nomeie overflow de digito decimal.",
  "path.hyst":
    "Histerese no Dispositivo Vivo: HI∧LO. Nomeie banda anti-chatter de dois thresholds.",
  "path.lvds": "LVDS no Dispositivo Vivo: EN∧PAIR. Nomeie enable de par diferencial.",
  "path.diff_rx":
    "RX diff no Dispositivo Vivo: P⊕N. Nomeie compare de pernas com reject de common-mode.",
  "path.xor_rd": "XOR-reduce no Dispositivo Vivo: A⊕B. Nomeie folha de fold de paridade.",
  "path.therm": "Thermometer no Dispositivo Vivo: ¬T1∨T0. Nomeie legalidade unary sem buraco.",
  "path.s0_cov": "Cover static-0 no Dispositivo Vivo: T1∧T2. Nomeie termo consensus anti-spike.",
  "path.crc_n": "CRC no Dispositivo Vivo: DIN⊕TAP. Nomeie XOR de feedback do poly.",
  "path.lfsr_t": "Tap LFSR no Dispositivo Vivo: Q0⊕Q2. Nomeie XOR de feedback Fibonacci.",
  "path.hold_x":
    "Hold fix no Dispositivo Vivo: MARGIN∧CAP. Nomeie janela de hold fechada por delay.",
  "path.pmp_en": "PMP no Dispositivo Vivo: MATCH∧EN. Nomeie hit de regiao armada.",
  "path.asid_t": "Tag ASID no Dispositivo Vivo: TAG∧ASID. Nomeie hit TLB de VPN+ASID.",
  "path.way_pr": "Way pred no Dispositivo Vivo: PRED∧V. Nomeie steer de way so se valid.",
  "path.dir_ow": "Dir own no Dispositivo Vivo: REQ∧FREE. Nomeie grant exclusive de directory.",
  "path.mtcmp": "mtimecmp no Dispositivo Vivo: GE∧EN. Nomeie fire de compare de timer.",
  "path.msip": "MSIP no Dispositivo Vivo: MSIP∧MIE. Nomeie unmask de IPI software.",
  "path.plic_c": "Claim PLIC no Dispositivo Vivo: PEND∧EN. Nomeie claim de pending enabled.",
  "path.sat_ad": "Sat add no Dispositivo Vivo: COUT∨SIGN. Nomeie flag de clamp em overflow.",
  "path.ham_sy": "Syndrome Hamming no Dispositivo Vivo: S0∨S1. Nomeie flag de erro OR-reduce.",
  "path.secded": "SECDED no Dispositivo Vivo: SYN∧PZ. Nomeie padrao de detect de double-error.",
  "path.raid_p": "Paridade RAID no Dispositivo Vivo: D0⊕D1. Nomeie rebuild XOR de disco faltante.",
  "path.setup_x": "Setup fix no Dispositivo Vivo: MARGIN∧LAUNCH. Nomeie path dados-antes-da-borda.",
  "path.eq_fd": "Eq fold no Dispositivo Vivo: E0∧E1. Nomeie fold AND de equality larga.",
  "path.ssip": "SSIP no Dispositivo Vivo: SSIP∧SIE. Nomeie unmask de IPI software supervisor.",
  "path.stip": "STIP no Dispositivo Vivo: STIP∧SIE. Nomeie unmask de timer supervisor pending.",
  "path.mirror": "Write mirror no Dispositivo Vivo: WR∧BOTH. Nomeie commit de dual-copy.",
  "path.meip": "MEIP no Dispositivo Vivo: MEIP∧MIE. Nomeie unmask de external machine.",
  "path.mtip": "MTIP no Dispositivo Vivo: MTIP∧MIE. Nomeie unmask de timer machine.",
  "path.seip": "SEIP no Dispositivo Vivo: SEIP∧SIE. Nomeie unmask de external supervisor.",
  "path.mret_e": "MRET no Dispositivo Vivo: MRET∧M. Nomeie return de trap so em M-mode.",
  "path.clz_b": "CLZ no Dispositivo Vivo: HI0∧LO0. Nomeie detect hierarquico all-zero.",
  "path.csa": "CSA no Dispositivo Vivo: XOR3+majority. Nomeie compress Wallace 3:2.",
  "path.fclass": "FClass no Dispositivo Vivo: EXP0∧FRAC0. Nomeie class zero IEEE.",
  "path.afifo_f":
    "Async FIFO full no Dispositivo Vivo: WR∧FULL. Nomeie drop de write no lado full.",
  "path.gray_f": "Gray full no Dispositivo Vivo: WEQ∧MSB. Nomeie detect full de bit de wrap.",
  "path.gray_e": "Gray empty no Dispositivo Vivo: EQ∧SYNC. Nomeie empty de ponteiro sincronizado.",
  "path.uart_rx": "UART RX no Dispositivo Vivo: MID∧RX. Nomeie enable de sample mid-bit.",
  "path.spi_mo": "SPI MOSI no Dispositivo Vivo: SCK∧BIT. Nomeie launch de bit clocked.",
  "path.i2c_st": "I2C start no Dispositivo Vivo: SCL∧SDAF. Nomeie start de queda de SDA.",
  "path.ctz_b": "CTZ no Dispositivo Vivo: LO0∧HI0. Nomeie fold trailing all-zero.",
  "path.lt2": "LT no Dispositivo Vivo: ¬A∧B. Nomeie less-than unsigned de um bit.",
  "path.sret": "SRET no Dispositivo Vivo: SRET∧S. Nomeie gate de return de trap S-mode.",
  "path.bus_h": "Bus hold no Dispositivo Vivo: KE∧Z. Nomeie retain de keeper so em float.",
  "path.noise_l": "Noise low no Dispositivo Vivo: VIN∧VIL. Nomeie regiao low valida.",
  "path.uart_tx": "UART TX no Dispositivo Vivo: EN∧BIT. Nomeie drive de bit enquadrado.",
  "path.i2c_sp": "I2C stop no Dispositivo Vivo: SCL∧SDAR. Nomeie stop de subida de SDA.",
  "path.spi_mi": "SPI MISO no Dispositivo Vivo: SCK∧BIT. Nomeie sample clocked do slave.",
  "path.ge2": "GE no Dispositivo Vivo: A∨¬B. Nomeie greater-or-equal de um bit.",
  "path.pass_n": "Pass nMOS no Dispositivo Vivo: EN∧D. Nomeie path strong-0 enabled.",
  "path.weak_0": "Weak-0 no Dispositivo Vivo: PD∧Z. Nomeie low de pull-down so em float.",
  "path.ld_use": "Load-use no Dispositivo Vivo: LOAD∧USE. Nomeie fire de stall de interlock.",
  "path.fwd_m": "Fwd MEM no Dispositivo Vivo: MATCH∧M_WB. Nomeie enable de bypass MEM/WB.",
  "path.br_mis": "Branch mis no Dispositivo Vivo: PRED⊕ACT. Nomeie discordancia de direcao.",
  "path.btb_ms": "BTB miss no Dispositivo Vivo: BR∧NH. Nomeie miss de branch sem alvo.",
  "path.rob_rt": "ROB retire no Dispositivo Vivo: HEAD∧DONE. Nomeie fire de commit do mais antigo.",
  "path.iq_fl": "IQ full no Dispositivo Vivo: DISP∧FULL. Nomeie backpressure de dispatch.",
  "path.lsq_o": "LSQ order no Dispositivo Vivo: YOUNG∧OLDER. Nomeie wait ordenado por idade.",
  "path.d_en": "D enable no Dispositivo Vivo: EN∧D. Nomeie gate de next-state com load-enable.",
  "path.pwm_f": "Fire PWM no Dispositivo Vivo: LT∧EN. Nomeie saida enable sob duty.",
  "path.amo_an": "AMO.AND no Dispositivo Vivo: AMO∧LOCK. Nomeie go de AND atomico locked.",
  "path.div0": "Div0 no Dispositivo Vivo: DIV∧B0. Nomeie trap de divide-por-zero.",
  "path.mul_s": "Sign mul no Dispositivo Vivo: SA⊕SB. Nomeie XOR de sign do produto.",
  "path.cdc_h": "CDC HS no Dispositivo Vivo: REQ∧NACK. Nomeie busy ate ack.",
  "path.stk_pu": "Push de stack no Dispositivo Vivo: PUSH∧ROOM. Nomeie push checado por espaco.",
  "path.norm_l": "Norm FP no Dispositivo Vivo: LEAD0∧NZ. Nomeie normalize por left-shift.",
  "path.rnd_s": "Round sticky no Dispositivo Vivo: G∧S. Nomeie round-up de guard+sticky.",
  "path.w_last": "AXI WLAST no Dispositivo Vivo: WVALID∧WLAST. Nomeie ultimo beat de write.",
  "path.b_fire": "AXI B no Dispositivo Vivo: BVALID∧BREADY. Nomeie fire de resposta de write.",
  "path.ar_fire": "AXI AR no Dispositivo Vivo: ARVALID∧ARREADY. Nomeie fire de endereco de read.",
  "path.r_last": "AXI RLAST no Dispositivo Vivo: RVALID∧RLAST. Nomeie ultimo beat de read.",
  "path.pull_u": "Pull-up no Dispositivo Vivo: PU∧OD. Nomeie release OD para high.",
  "path.drv_ok": "Drive OK no Dispositivo Vivo: STR∧LOAD. Nomeie strength cobrindo fanout.",
  "path.od_w": "OD wired-AND no Dispositivo Vivo: A∧B. Nomeie net shared low-wins.",
  "path.bnce": "Debounce no Dispositivo Vivo: S0∧S1. Nomeie press estavel de duas amostras.",
  "path.aw_fire": "AXI AW no Dispositivo Vivo: AWVALID∧AWREADY. Nomeie fire de endereco de write.",
  "path.w_fire": "AXI W no Dispositivo Vivo: WVALID∧WREADY. Nomeie fire de beat de write data.",
  "path.r_fire": "AXI R no Dispositivo Vivo: RVALID∧RREADY. Nomeie fire de beat de read data.",
  "path.c_wb": "Cache WB no Dispositivo Vivo: DIRTY∧EVICT. Nomeie writeback de victim dirty.",
  "path.c_inv": "Cache inv no Dispositivo Vivo: HIT∧INV. Nomeie drop de invalidate em hit.",
  "path.way_l": "Way LRU no Dispositivo Vivo: OLD∧MISS. Nomeie escolha de victim least-recent.",
  "path.pte_r": "PTE R no Dispositivo Vivo: V∧R. Nomeie check de leaf valid legivel.",
  "path.pref": "Prefetch no Dispositivo Vivo: MISS∧STRIDE. Nomeie fire de next-line de stride.",
  "path.wstrb": "WSTRB no Dispositivo Vivo: WSTRB∧WVALID. Nomeie arm de byte-enable vivo.",
  "path.bid_m": "BID match no Dispositivo Vivo: EQ∧BVALID. Nomeie hit de ID de resposta de write.",
  "path.rid_m": "RID match no Dispositivo Vivo: EQ∧RVALID. Nomeie hit de ID de data de read.",
  "path.excl_ok": "Exclusive OK no Dispositivo Vivo: EXCL∧OK. Nomeie pass do monitor exclusive.",
  "path.resp_s": "SLVERR no Dispositivo Vivo: SLV∧BVALID. Nomeie erro de slave em beat B.",
  "path.resp_d": "DECERR no Dispositivo Vivo: DEC∧BVALID. Nomeie erro de decode em beat B.",
  "path.apb_e": "APB enable no Dispositivo Vivo: PSEL∧PENABLE. Nomeie complete da fase access.",
  "path.ahb_t": "AHB HTRANS no Dispositivo Vivo: NSEQ∧HREADY. Nomeie accept NONSEQ.",
  "path.bimod": "Bimodal no Dispositivo Vivo: SAT∧BR. Nomeie predicao taken saturante.",
  "path.gshare": "Gshare no Dispositivo Vivo: IDX∧BR. Nomeie indice PHT historia⊕PC.",
  "path.rename": "Rename no Dispositivo Vivo: DST∧FREE. Nomeie allocate de phys reg.",
  "path.flist": "Free-list no Dispositivo Vivo: EMPTY∧NEED. Nomeie stall de rename vazia.",
  "path.rat_m": "RAT map no Dispositivo Vivo: SRC∧VALID. Nomeie lookup phys de source arch.",
  "path.snap": "Snapshot no Dispositivo Vivo: BR∧ALLOC. Nomeie checkpoint RAT de branch.",
  "path.nuke": "Nuke no Dispositivo Vivo: MIS∧YOUNG. Nomeie squash younger de mispredict.",
  "path.replay": "Replay no Dispositivo Vivo: NACK∧ISS. Nomeie replay de issue apos NACK.",
  "path.vih": "VIH no Dispositivo Vivo: VIN∧VIH. Nomeie limiar alto de input atingido.",

  "path.elmore": "Elmore no Dispositivo Vivo: R∧C. Nomeie crescimento de delay RC do fio.",

  "path.axi_b": "AXI B no Dispositivo Vivo: BVALID∧BREADY. Nomeie fire de write response.",

  "path.rob_f": "ROB cheio no Dispositivo Vivo: DISP∧FULL. Nomeie stall de rename com ROB cheio.",

  "path.consen": "Consensus no Dispositivo Vivo: XY∧X'Y. Nomeie termo de consensus Y.",

  "path.casex": "Casex no Dispositivo Vivo: PAT∧X. Nomeie wild-match de bit X.",

  "path.medeleg": "MEDELEG no Dispositivo Vivo: EXC∧DELEG. Nomeie exception para modo S.",
  "path.mideleg": "MIDELEG no Dispositivo Vivo: IRQ∧DELEG. Nomeie interrupt para modo S.",
  "path.stvec": "STVEC no Dispositivo Vivo: BASE∧S. Nomeie vetor de trap modo S.",
  "path.sepc": "SEPC no Dispositivo Vivo: TRAP∧PC. Nomeie save de return PC.",
  "path.scause": "SCAUSE no Dispositivo Vivo: TRAP∧CODE. Nomeie write de cause code.",
  "path.sie": "SIE no Dispositivo Vivo: PEND∧SIE. Nomeie enable de interrupt modo S.",
  "path.stval": "STVAL no Dispositivo Vivo: TRAP∧BAD. Nomeie capture de badaddr.",
  "path.uif": "Unique if no Dispositivo Vivo: A∧B. Nomeie conflito de duas branches.",
  "path.pif": "Priority if no Dispositivo Vivo: FIRST∧EN. Nomeie primeira branch true.",
  "path.infl": "Latch inferido no Dispositivo Vivo: IF∧MISS. Nomeie hold de if incompleto.",
  "path.block": "Blocking no Dispositivo Vivo: SEQ∧SAME. Nomeie update imediato de =.",
  "path.nba": "NBA no Dispositivo Vivo: CLK∧D. Nomeie update adiado de <=.",
  "path.alwc": "always_comb no Dispositivo Vivo: SENS∧FULL. Nomeie combo completo.",
  "path.genv": "genvar no Dispositivo Vivo: GEN∧N. Nomeie elaborate de loop generate.",
  "path.shannon": "Shannon no Dispositivo Vivo: X∧FX. Nomeie expansao por cofator.",
  "path.quine": "Quine no Dispositivo Vivo: M1∧M2. Nomeie merge de implicant primo.",
  "path.absorb": "Absorb no Dispositivo Vivo: A∨AB. Nomeie absorption para A.",
  "path.distrib": "Distribute no Dispositivo Vivo: A∧(B∨C). Nomeie AND sobre OR.",
  "path.dmorg": "DeMorgan no Dispositivo Vivo: A'∧B'. Nomeie forma NAND com barra.",
  "path.dual": "Dual no Dispositivo Vivo: AND∧SWAP. Nomeie troca dual AND/OR.",
  "path.unate": "Unate no Dispositivo Vivo: F∧MONO. Nomeie monotona na variavel.",
  "path.iq_e": "IQ vazio no Dispositivo Vivo: SCHED∧EMPTY. Nomeie idle do scheduler com IQ vazio.",
  "path.lsq_f": "LSQ cheio no Dispositivo Vivo: MEM∧FULL. Nomeie stall de mem com LSQ cheio.",
  "path.st_fwd": "Store forward no Dispositivo Vivo: LD∧MATCH. Nomeie load pegando store matching.",
  "path.ld_kill": "Load kill no Dispositivo Vivo: LD∧VIOL. Nomeie kill por violacao de ordem.",
  "path.tage_a": "TAGE alloc no Dispositivo Vivo: MISS∧ALLOC. Nomeie allocate de entrada tagged.",
  "path.btb_f": "BTB cheio no Dispositivo Vivo: BR∧FULL. Nomeie eviction de way do BTB.",
  "path.ras_f": "RAS cheio no Dispositivo Vivo: CALL∧FULL. Nomeie drop de call com RAS cheio.",
  "path.axi_r": "AXI R no Dispositivo Vivo: RVALID∧RREADY. Nomeie fire de read data.",
  "path.axi_ex": "AXI exclusive no Dispositivo Vivo: EXCL∧MATCH. Nomeie monitor exclusive OK.",
  "path.tl_c": "TileLink C no Dispositivo Vivo: CVALID∧CREADY. Nomeie fire de probe-ack.",
  "path.chi_snp": "CHI snoop no Dispositivo Vivo: SNP∧CRED. Nomeie snoop com credit.",
  "path.noc_vc": "NoC VC no Dispositivo Vivo: FLIT∧VC. Nomeie admit de virtual channel.",
  "path.id_cam": "ID CAM no Dispositivo Vivo: ID∧TAG. Nomeie hit de ID de response.",
  "path.wrap_b": "WRAP no Dispositivo Vivo: WRAP∧BOUND. Nomeie boundary de burst wrap.",
  "path.miller_c": "Miller no Dispositivo Vivo: CGD∧GAIN. Nomeie Cgd multiplicado por gain.",
  "path.trip_p": "Trip no Dispositivo Vivo: VIN∧MID. Nomeie comutacao no midpoint do inversor.",
  "path.fo4": "FO4 no Dispositivo Vivo: DRV∧FO4. Nomeie delay unitario fanout-of-4.",
  "path.nbud": "Budget de ruido no Dispositivo Vivo: NMH∧NML. Nomeie ambas margens positivas.",
  "path.vil_n": "VIL noise no Dispositivo Vivo: LOW∧NOISE. Nomeie low ainda sob VIL.",
  "path.vih_n": "VIH noise no Dispositivo Vivo: HIGH∧NOISE. Nomeie high ainda sobre VIH.",
  "path.vsat": "Rail sat no Dispositivo Vivo: DRIVE∧SAT. Nomeie saida alcancando o rail.",
  "path.vil": "VIL no Dispositivo Vivo: VIN∧VIL. Nomeie limiar baixo de input atingido.",
  "path.voh": "VOH no Dispositivo Vivo: OUT1∧VOH. Nomeie minimo de saida alta atingido.",
  "path.vol": "VOL no Dispositivo Vivo: OUT0∧VOL. Nomeie maximo de saida baixa atingido.",
  "path.fan_i":
    "Fan-in no Dispositivo Vivo: LOADS∧BUDGET. Nomeie orcamento de contagem de inputs OK.",
  "path.cont_x": "Contencao no Dispositivo Vivo: D0∧D1. Nomeie X de bus com dois drivers.",
  "path.wire_o": "Wire-OR no Dispositivo Vivo: A∧B. Nomeie release high de bus compartilhado.",
  "path.pd_en": "Pull-down no Dispositivo Vivo: FLOAT∧PD. Nomeie enable de hold low fraco.",
  "path.mesi_i":
    "MESI-I no Dispositivo Vivo: INV∧HIT. Nomeie entrada em Invalid em invalidate hit.",
  "path.l2_h": "L2 hit no Dispositivo Vivo: TAG∧V. Nomeie hit de tag L2 inclusivo.",
  "path.l2_m":
    "L2 miss no Dispositivo Vivo: MISS1∧MISS2. Nomeie miss dos dois niveis para memoria.",
  "path.line_f": "Line fill no Dispositivo Vivo: MISS∧DATA. Nomeie install da linha retornada.",
  "path.crit_w": "Critical word no Dispositivo Vivo: FIRST∧NEED. Nomeie beat de desbloqueio cedo.",
  "path.pte_w": "PTE W no Dispositivo Vivo: V∧W. Nomeie check de leaf valid gravavel.",
  "path.pte_x": "PTE X no Dispositivo Vivo: V∧X. Nomeie check de leaf valid executavel.",
  "path.i_hit": "I-cache no Dispositivo Vivo: TAG∧V. Nomeie hit de fetch de instrucao.",
  "path.awlen":
    "AWLEN no Dispositivo Vivo: LEN∧AW. Nomeie latch de comprimento de burst no fire de AW.",
  "path.awbrst": "AWBURST no Dispositivo Vivo: INCR∧AW. Nomeie accept de burst incremental.",
  "path.axsize": "AxSIZE no Dispositivo Vivo: SIZE∧AW. Nomeie largura de beat legal no fire.",
  "path.qos": "QoS no Dispositivo Vivo: HI∧REQ. Nomeie vitoria de arbitragem high-priority.",
  "path.narrow": "Narrow no Dispositivo Vivo: NARR∧W. Nomeie pack de beat fino na lane.",
  "path.wb_c": "Wishbone no Dispositivo Vivo: CYC∧STB. Nomeie strobe de ciclo classic vivo.",
  "path.tl_a": "TileLink A no Dispositivo Vivo: AVALID∧AREADY. Nomeie fire do canal de request.",
  "path.lock_ax": "AXI LOCK no Dispositivo Vivo: LOCK∧AW. Nomeie inicio de sequencia locked.",
  "path.tl_d": "TileLink D no Dispositivo Vivo: DVALID∧DREADY. Nomeie fire do canal de response.",
  "path.chi_r": "CHI req no Dispositivo Vivo: REQ∧CRED. Nomeie avanco de request com credito.",
  "path.axc": "AxCACHE no Dispositivo Vivo: CACHE∧AW. Nomeie latch de attrs de cache no fire.",
  "path.axp": "AxPROT no Dispositivo Vivo: PROT∧AW. Nomeie attrs de privilegio/secure no fire.",
  "path.region": "Regiao no Dispositivo Vivo: HIT∧AW. Nomeie decode de regiao de slave no fire.",
  "path.upsz": "Upsizer no Dispositivo Vivo: NARR∧FULL. Nomeie gather de narrow para wide.",
  "path.dnsz": "Downsizer no Dispositivo Vivo: WIDE∧NEED. Nomeie split de wide para narrow.",
  "path.awc": "AWCACHE no Dispositivo Vivo: BUF∧AW. Nomeie attr de write bufferable no fire.",
  "path.tage": "TAGE no Dispositivo Vivo: TAG∧BR. Nomeie predicao taken tagged geometrica.",
  "path.iss_p": "Porta de issue no Dispositivo Vivo: RDY∧PORT. Nomeie claim de porta por op ready.",
  "path.lsq_l": "Load LSQ no Dispositivo Vivo: LD∧ADDR. Nomeie allocate na fila de load.",
  "path.ras_m": "RAS mis no Dispositivo Vivo: RET∧MIS. Nomeie reparo da pilha de return.",
  "path.safe_onehot":
    "One-hot seguro no Dispositivo Vivo: so codigos legais. Nomeie detect de estado ilegal.",
  "path.vending_fsm_lock":
    "Trava de vending no Dispositivo Vivo: coin∧select. Nomeie fire de next-state travado.",
  "path.prio":
    "Case priority no Dispositivo Vivo: HIT∧EN. Nomeie select do primeiro arm habilitado.",
  "path.uniq": "Unique-case no Dispositivo Vivo: A∧B. Nomeie flag de conflito de dois matches.",
  "path.fullc": "Full-case no Dispositivo Vivo: COV∧EN. Nomeie OK de cobertura completa de bins.",
  "path.dcx": "Dont-care no Dispositivo Vivo: DC∧USE. Nomeie assign livre em caminho usado.",
  "path.xprop": "X-prop no Dispositivo Vivo: XIN∧SENS. Nomeie X ao longo de caminho sensivel.",
  "path.cloop": "Comb-loop no Dispositivo Vivo: FB∧EN. Nomeie flag de feedback combinacional.",
  "path.synth": "Synth-OK no Dispositivo Vivo: RTL∧RULE. Nomeie check de construto sintetizavel.",
  "path.casez": "Casez no Dispositivo Vivo: PAT∧Z. Nomeie match de padrao com wildcard Z.",
  "path.ratio": "Ratioed no Dispositivo Vivo: PD∧PU. Nomeie pull-down que vence carga fraca.",
  "path.pseudo": "Pseudo-nMOS no Dispositivo Vivo: N∧LOAD. Nomeie nMOS que luta com load para low.",
  "path.domino": "Domino no Dispositivo Vivo: EVAL∧PD. Nomeie discharge dinamico de evaluate.",
  "path.chrg": "Charge share no Dispositivo Vivo: SHARE∧FLOAT. Nomeie droop de no dinamico.",
  "path.leak": "Leak no Dispositivo Vivo: OFF∧STACK. Nomeie corrente de stack subthreshold.",
  "path.stackp": "Stack pMOS no Dispositivo Vivo: A∧B. Nomeie caminho de pull-up pMOS em serie.",
  "path.passp": "Pass pMOS no Dispositivo Vivo: EN∧IN. Nomeie enable de pass strong-1.",
  "path.foot": "Footer no Dispositivo Vivo: CLK∧PD. Nomeie enable de stack domino com footer.",
  "path.safe_f_rec": "FSM safe no Dispositivo Vivo: BAD∧EN. Nomeie fire de recovery ilegal.",
  "path.illeg_mh": "Multi-hot ilegal no Dispositivo Vivo: A∧B. Nomeie estado ilegal de dois bits.",
  "path.vend_disp": "Vending no Dispositivo Vivo: COIN∧SEL. Nomeie dispense de select pago.",
  "path.ufsm_start": "FSM UART no Dispositivo Vivo: START∧IDLE. Nomeie saida de idle no start.",
  "path.hamp_pair": "Hamming no Dispositivo Vivo: D0∧D1. Nomeie subida de distancia de dois bits.",
  "path.rst_init": "Estado de reset no Dispositivo Vivo: RST∧GO. Nomeie entrada inicial forcada.",
  "path.genc_bit": "Encode Gray no Dispositivo Vivo: B∧SH. Nomeie bit Gray de par binario.",
  "path.ovlap_mealy":
    "Mealy overlap no Dispositivo Vivo: IN∧ST. Nomeie fire de sequencia no mesmo ciclo.",
  "path.minp": "Periodo minimo no Dispositivo Vivo: TCO∧LOGIC. Nomeie piso de periodo de clock.",
  "path.jit": "Jitter no Dispositivo Vivo: EDGE∧NOISE. Nomeie vagueio de borda com ruido.",
  "path.mcyc": "Multi-cycle no Dispositivo Vivo: PATH∧N. Nomeie allow de path em N ciclos.",
  "path.fpath": "False path no Dispositivo Vivo: EXC∧TIMED. Nomeie drop de excecao no STA.",
  "path.slack": "Slack no Dispositivo Vivo: REQ∧ARR. Nomeie slack de setup positivo.",
  "path.unc": "Uncertainty no Dispositivo Vivo: JIT∧SKEW. Nomeie budget de margem de clock.",
  "path.duty": "Duty cycle no Dispositivo Vivo: HI∧LO. Nomeie OK de pulso nos dois meios.",
  "path.reconv": "CRPR no Dispositivo Vivo: A∧B. Nomeie remocao de pessimismo de common-path.",
  "path.moesi_o": "MOESI-O no Dispositivo Vivo: DIRTY∧SHARE. Nomeie owned shared dirty.",
  "path.dir_o": "Directory no Dispositivo Vivo: HOME∧REQ. Nomeie track de owner no home.",
  "path.stlb_m": "STLB no Dispositivo Vivo: L1M∧ST. Nomeie hit de TLB de segundo nivel.",
  "path.g_bit": "G-bit no Dispositivo Vivo: G∧V. Nomeie PTE global que pula ASID.",
  "path.pte_u": "PTE U no Dispositivo Vivo: V∧U. Nomeie allow de acesso user-mode.",
  "path.pte_a": "PTE A no Dispositivo Vivo: ACC∧V. Nomeie update do bit accessed.",
  "path.pte_d": "PTE D no Dispositivo Vivo: WR∧V. Nomeie bit dirty em store.",
  "path.mshr_f": "MSHR cheio no Dispositivo Vivo: FULL∧MISS. Nomeie stall de miss sem slot.",
};

export function quizPromptCopy(
  item: { id?: string; bankId?: string; prompt: string },
  locale: LocaleId,
): string {
  if (locale !== "pt-BR") return item.prompt;
  const key = item.bankId || item.id || "";
  if (key && PT[key]) return PT[key]!;
  return item.prompt;
}

export function quizPromptCoverageIds(): string[] {
  return Object.keys(PT);
}
