/** Locale overlays for lab-coach face title/blurb strings (Steam BR dock). */
import type { LocaleId } from "./i18n";

const PT: Record<string, string> = {
  "Even on x86, the friendly case collapses to one µop on Living Device — complexity hides in the other forms.":
    "Mesmo no x86, o caso amigável vira um µop no Dispositivo Vivo — a complexidade se esconde nas outras formas.",
  "Mesmo no x86, o caso amigável vira um µop no Dispositivo Vivo — a complexidade se esconde nas outras formas.":
    "Mesmo no x86, o caso amigável vira um µop no Dispositivo Vivo — a complexidade se esconde nas outras formas.",
  "CISC surface ≠ CISC execute when the frontend rewrites to RISC-like µops on Living Device.":
    "Superfície CISC ≠ execução CISC quando o frontend reescreve em µops estilo RISC no Dispositivo Vivo.",
  "Superfície CISC ≠ execução CISC quando o frontend reescreve em µops estilo RISC no Dispositivo Vivo.":
    "Superfície CISC ≠ execução CISC quando o frontend reescreve em µops estilo RISC no Dispositivo Vivo.",
  "One x86 instruction became load→add on Living Device. Variable forms force decode/rename work RV pays in the asm.":
    "Uma instrução x86 virou load→add no Dispositivo Vivo. Formas variáveis forçam decode/rename; no RV o asm já nomeia a divisão.",
  "Uma instrução x86 virou load→add no Dispositivo Vivo. Formas variáveis forçam decode/rename; no RV o asm já nomeia a divisão.":
    "Uma instrução x86 virou load→add no Dispositivo Vivo. Formas variáveis forçam decode/rename; no RV o asm já nomeia a divisão.",
  "Memory operands explode into multi-µop sequences on Living Device — decode cost is real.":
    "Operandos de memória explodem em sequências multi-µop no Dispositivo Vivo — custo de decode é real.",
  "Operandos de memória explodem em sequências multi-µop no Dispositivo Vivo — custo de decode é real.":
    "Operandos de memória explodem em sequências multi-µop no Dispositivo Vivo — custo de decode é real.",
  "x86 splits flag write and redirect; RV often folds compare into the branch opcode on Living Device.":
    "x86 separa escrita de flags e redirect; RV costuma fundir o compare no opcode de branch no Dispositivo Vivo.",
  "x86 separa escrita de flags e redirect; RV costuma fundir o compare no opcode de branch no Dispositivo Vivo.":
    "x86 separa escrita de flags e redirect; RV costuma fundir o compare no opcode de branch no Dispositivo Vivo.",
  "ISA shape moves complexity between software, decode, and the Living Device branch unit.":
    "A forma da ISA move complexidade entre software, decode e a unidade de branch do Dispositivo Vivo.",
  "A forma da ISA move complexidade entre software, decode e a unidade de branch do Dispositivo Vivo.":
    "A forma da ISA move complexidade entre software, decode e a unidade de branch do Dispositivo Vivo.",
  "Datapath reuse on Living Device — width grows the buses, not the number of OP stories.":
    "Reúso do caminho de dados no Dispositivo Vivo — a largura cresce os barramentos, não o número de histórias de OP.",
  "Reúso do caminho de dados no Dispositivo Vivo — a largura cresce os barramentos, não o número de histórias de OP.":
    "Reúso do caminho de dados no Dispositivo Vivo — a largura cresce os barramentos, não o número de histórias de OP.",
  "Clocks don't forgive — Living Device timing is an edge neighborhood contract.":
    "Clocks não perdoam — timing do Dispositivo Vivo é contrato da vizinhança da borda.",
  "Clocks não perdoam — timing do Dispositivo Vivo é contrato da vizinhança da borda.":
    "Clocks não perdoam — timing do Dispositivo Vivo é contrato da vizinhança da borda.",
  "Forwarding isn't magic on Living Device — some producer→consumer gaps are structural.":
    "Encaminhamento não é mágica no Dispositivo Vivo — alguns gaps produtor→consumidor são estruturais.",
  "Encaminhamento não é mágica no Dispositivo Vivo — alguns gaps produtor→consumidor são estruturais.":
    "Encaminhamento não é mágica no Dispositivo Vivo — alguns gaps produtor→consumidor são estruturais.",
  "The signature is the pinout on Living Device. Body is the combinational rule — no hand-drawn AND required.":
    "A assinatura é o pinout no Dispositivo Vivo. O corpo é a regra combinacional — não precisa de AND desenhado à mão.",
  "A assinatura é o pinout no Dispositivo Vivo. O corpo é a regra combinacional — não precisa de AND desenhado à mão.":
    "A assinatura é o pinout no Dispositivo Vivo. O corpo é a regra combinacional — não precisa de AND desenhado à mão.",
  "Args before -> are inputs; tuple after -> are outputs. Names become labels on the Living Device block.":
    "Args antes de -> são entradas; a tupla depois de -> são saídas. Nomes viram rótulos no bloco do Dispositivo Vivo.",
  "Args antes de -> são entradas; a tupla depois de -> são saídas. Nomes viram rótulos no bloco do Dispositivo Vivo.":
    "Args antes de -> são entradas; a tupla depois de -> são saídas. Nomes viram rótulos no bloco do Dispositivo Vivo.",
  "Adding en grows the left side of the box on Living Device. Wires that targeted old pins must be re-aimed.":
    "Adicionar en cresce o lado esquerdo da caixa no Dispositivo Vivo. Fios que miravam pinos antigos precisam ser reapontados.",
  "Adicionar en cresce o lado esquerdo da caixa no Dispositivo Vivo. Fios que miravam pinos antigos precisam ser reapontados.":
    "Adicionar en cresce o lado esquerdo da caixa no Dispositivo Vivo. Fios que miravam pinos antigos precisam ser reapontados.",
  "Edit code → ports move on Living Device. Structure is not a separate drawing.":
    "Edite o código → portas se movem no Dispositivo Vivo. Estrutura não é um desenho separado.",
  "Edite o código → portas se movem no Dispositivo Vivo. Estrutura não é um desenho separado.":
    "Edite o código → portas se movem no Dispositivo Vivo. Estrutura não é um desenho separado.",
  "If the def lists c, a pin appears on Living Device — even if the body is trivial.":
    "Se o def lista c, aparece um pino no Dispositivo Vivo — mesmo se o corpo for trivial.",
  "Se o def lista c, aparece um pino no Dispositivo Vivo — mesmo se o corpo for trivial.":
    "Se o def lista c, aparece um pino no Dispositivo Vivo — mesmo se o corpo for trivial.",
  "Code refactors are schematic refactors on Living Device — that's the point of C-CODE.":
    "Refactors de código são refactors de esquemático no Dispositivo Vivo — esse é o ponto do C-CODE.",
  "Refactors de código são refactors de esquemático no Dispositivo Vivo — esse é o ponto do C-CODE.":
    "Refactors de código são refactors de esquemático no Dispositivo Vivo — esse é o ponto do C-CODE.",
  "Integer/sign-magnitude bit compare can rank −1 above +1 on Living Device. IEEE compare uses signed magnitude of fields — negatives are less.":
    "Comparar bits como int/sign-magnitude pode ranquear −1 acima de +1 no Dispositivo Vivo. IEEE usa magnitude com sinal dos campos — negativos são menores.",
  "Comparar bits como int/sign-magnitude pode ranquear −1 acima de +1 no Dispositivo Vivo. IEEE usa magnitude com sinal dos campos — negativos são menores.":
    "Comparar bits como int/sign-magnitude pode ranquear −1 acima de +1 no Dispositivo Vivo. IEEE usa magnitude com sinal dos campos — negativos são menores.",
  "Among negatives, larger magnitude is more negative → smaller in IEEE order on Living Device. Don't sort floats as raw ints.":
    "Entre negativos, maior magnitude é mais negativo → menor na ordem IEEE no Dispositivo Vivo. Não ordene floats como ints crus.",
  "Entre negativos, maior magnitude é mais negativo → menor na ordem IEEE no Dispositivo Vivo. Não ordene floats como ints crus.":
    "Entre negativos, maior magnitude é mais negativo → menor na ordem IEEE no Dispositivo Vivo. Não ordene floats como ints crus.",
  "IEEE: +0 and −0 compare equal (==) on Living Device, but bit patterns differ (sign). totalOrder can still distinguish.":
    "IEEE: +0 e −0 comparam iguais (==) no Dispositivo Vivo, mas os padrões de bits diferem (sinal). totalOrder ainda pode distinguir.",
  "IEEE: +0 e −0 comparam iguais (==) no Dispositivo Vivo, mas os padrões de bits diferem (sinal). totalOrder ainda pode distinguir.":
    "IEEE: +0 e −0 comparam iguais (==) no Dispositivo Vivo, mas os padrões de bits diferem (sinal). totalOrder ainda pode distinguir.",
  "NaN: exp all-1s, frac≠0. Comparisons are unordered on Living Device — (NaN < x) is false and (NaN == x) is false.":
    "NaN: exp tudo-1s, frac≠0. Comparações são unordered no Dispositivo Vivo — (NaN < x) é falso e (NaN == x) é falso.",
  "NaN: exp tudo-1s, frac≠0. Comparações são unordered no Dispositivo Vivo — (NaN < x) é falso e (NaN == x) é falso.":
    "NaN: exp tudo-1s, frac≠0. Comparações são unordered no Dispositivo Vivo — (NaN < x) é falso e (NaN == x) é falso.",
  "Inf: exp all-1s, frac=0. +∞ is greater than all finites on Living Device; −∞ less. Still not a raw int sort.":
    "Inf: exp tudo-1s, frac=0. +∞ é maior que todos os finitos no Dispositivo Vivo; −∞ menor. Ainda não é sort de int cru.",
  "Inf: exp tudo-1s, frac=0. +∞ é maior que todos os finitos no Dispositivo Vivo; −∞ menor. Ainda não é sort de int cru.":
    "Inf: exp tudo-1s, frac=0. +∞ é maior que todos os finitos no Dispositivo Vivo; −∞ menor. Ainda não é sort de int cru.",

  "Direct-mapped: index picks the only line; tag compare decides hit on Living Device.":
    "Mapeamento direto: o índice escolhe a única linha; o compare de tag decide hit no Dispositivo Vivo.",
  "Mapeamento direto: o índice escolhe a única linha; o compare de tag decide hit no Dispositivo Vivo.":
    "Mapeamento direto: o índice escolhe a única linha; o compare de tag decide hit no Dispositivo Vivo.",
  "Digital levels are a contract on Living Device: receivers define VIL/VIH; drivers promise VOL/VOH.":
    "Níveis digitais são um contrato no Dispositivo Vivo: receptores definem VIL/VIH; drivers prometem VOL/VOH.",
  "Níveis digitais são um contrato no Dispositivo Vivo: receptores definem VIL/VIH; drivers prometem VOL/VOH.":
    "Níveis digitais são um contrato no Dispositivo Vivo: receptores definem VIL/VIH; drivers prometem VOL/VOH.",
  "AMAT = hit + missRate×penalty on Living Device — run accesses to measure.":
    "AMAT = hit + missRate×penalidade no Dispositivo Vivo — rode acessos para medir.",
  "AMAT = hit + missRate×penalidade no Dispositivo Vivo — rode acessos para medir.":
    "AMAT = hit + missRate×penalidade no Dispositivo Vivo — rode acessos para medir.",

  "ROM/LUT: address selects a row; data out is wired truth on Living Device — FPGA fabric is LUTs.":
    "ROM/LUT: endereço escolhe a linha; data out é verdade fio no Dispositivo Vivo — fabric FPGA é LUTs.",
  "ROM/LUT: endereço escolhe a linha; data out é verdade fio no Dispositivo Vivo — fabric FPGA é LUTs.":
    "ROM/LUT: endereço escolhe a linha; data out é verdade fio no Dispositivo Vivo — fabric FPGA é LUTs.",
  "Decode is a control mux on Living Device: opcode/funct pick the datapath operation.":
    "Decode é um mux de controle no Dispositivo Vivo: opcode/funct escolhe a operação do datapath.",
  "Decode é um mux de controle no Dispositivo Vivo: opcode/funct escolhe a operação do datapath.":
    "Decode é um mux de controle no Dispositivo Vivo: opcode/funct escolhe a operação do datapath.",

  "No hazards → CPI ≈ 1.0 once the pipe is full (ignore fill/drain). Living Device throughput is cycles per instruction.":
    "Sem riscos → CPI ≈ 1.0 com o pipe cheio. Throughput do Dispositivo Vivo = ciclos por instrução.",
  "Sem riscos → CPI ≈ 1.0 com o pipe cheio. Throughput do Dispositivo Vivo = ciclos por instrução.":
    "Sem riscos → CPI ≈ 1.0 com o pipe cheio. Throughput do Dispositivo Vivo = ciclos por instrução.",
  "If 1/5 of insts are load-use needing one bubble, stalls ≈ 20 on 100 insts — Living Device pays idle cycles.":
    "Se 1/5 das insts são load-use com uma bolha, pausas ≈ 20 em 100 insts — o Dispositivo Vivo paga ciclos ociosos.",
  "Se 1/5 das insts são load-use com uma bolha, pausas ≈ 20 em 100 insts — o Dispositivo Vivo paga ciclos ociosos.":
    "Se 1/5 das insts são load-use com uma bolha, pausas ≈ 20 em 100 insts — o Dispositivo Vivo paga ciclos ociosos.",
  "Mispredict penalty × rate dominates control CPI. 8×3=24 extra cycles — wrong-path work on Living Device is waste.":
    "Penalidade de erro de predição × taxa domina o CPI de controle. 8×3=24 ciclos extras — caminho errado no Dispositivo Vivo é desperdício.",
  "Penalidade de erro de predição × taxa domina o CPI de controle. 8×3=24 ciclos extras — caminho errado no Dispositivo Vivo é desperdício.":
    "Penalidade de erro de predição × taxa domina o CPI de controle. 8×3=24 ciclos extras — caminho errado no Dispositivo Vivo é desperdício.",
  "Hazards add. CPI = 1 + stalls/insts — Living Device performance is a first-class digital outcome.":
    "Riscos somam. CPI = 1 + pausas/insts — desempenho do Dispositivo Vivo é resultado digital de primeira classe.",
  "Riscos somam. CPI = 1 + pausas/insts — desempenho do Dispositivo Vivo é resultado digital de primeira classe.":
    "Riscos somam. CPI = 1 + pausas/insts — desempenho do Dispositivo Vivo é resultado digital de primeira classe.",
  "Keep forwarding + predict healthy; schedule independent work on Living Device paths.":
    "Mantenha encaminhamento + predição saudáveis; agende trabalho independente nos caminhos do Dispositivo Vivo.",
  "Mantenha encaminhamento + predição saudáveis; agende trabalho independente nos caminhos do Dispositivo Vivo.":
    "Mantenha encaminhamento + predição saudáveis; agende trabalho independente nos caminhos do Dispositivo Vivo.",
  "Forwarding can't always hide load-use — interlock + compiler schedule on Living Device data paths.":
    "Encaminhamento nem sempre esconde load-use — interlock + agenda do compilador nos caminhos do Dispositivo Vivo.",
  "Encaminhamento nem sempre esconde load-use — interlock + agenda do compilador nos caminhos do Dispositivo Vivo.":
    "Encaminhamento nem sempre esconde load-use — interlock + agenda do compilador nos caminhos do Dispositivo Vivo.",
  "Better predictors, shorter front-end, delayed branch effects — protect Living Device fetch.":
    "Melhores preditores, front-end mais curto, efeitos de branch atrasados — proteja o fetch do Dispositivo Vivo.",
  "Melhores preditores, front-end mais curto, efeitos de branch atrasados — proteja o fetch do Dispositivo Vivo.":
    "Melhores preditores, front-end mais curto, efeitos de branch atrasados — proteja o fetch do Dispositivo Vivo.",
  "Attack the biggest stall source first (profile the Living Device pipe).":
    "Ataque primeiro a maior fonte de pausa (perfil do pipe do Dispositivo Vivo).",
  "Ataque primeiro a maior fonte de pausa (perfil do pipe do Dispositivo Vivo).":
    "Ataque primeiro a maior fonte de pausa (perfil do pipe do Dispositivo Vivo).",
  "One beat on Living Device: fetch, read two regs, ALU, write rd. No DMEM.":
    "Um ciclo no Dispositivo Vivo: busca, lê dois regs, ALU, escreve rd. Sem DMEM.",
  "Um ciclo no Dispositivo Vivo: busca, lê dois regs, ALU, escreve rd. Sem DMEM.":
    "Um ciclo no Dispositivo Vivo: busca, lê dois regs, ALU, escreve rd. Sem DMEM.",
  "Single-cycle still has five jobs on Living Device — they just share one clock.":
    "Ciclo único ainda tem cinco trabalhos no Dispositivo Vivo — só compartilham um clock.",
  "Ciclo único ainda tem cinco trabalhos no Dispositivo Vivo — só compartilham um clock.":
    "Ciclo único ainda tem cinco trabalhos no Dispositivo Vivo — só compartilham um clock.",
  "ALU makes the address; memory returns data; RF writeback from DMEM lights Living Device path.":
    "ALU faz o endereço; memória devolve o dado; writeback do RF do DMEM ilumina o caminho no Dispositivo Vivo.",
  "ALU faz o endereço; memória devolve o dado; writeback do RF do DMEM ilumina o caminho no Dispositivo Vivo.":
    "ALU faz o endereço; memória devolve o dado; writeback do RF do DMEM ilumina o caminho no Dispositivo Vivo.",
  "Load uses every major Living Device block — critical path often through memory.":
    "Load usa todos os blocos grandes do Dispositivo Vivo — caminho crítico muitas vezes pela memória.",
  "Load usa todos os blocos grandes do Dispositivo Vivo — caminho crítico muitas vezes pela memória.":
    "Load usa todos os blocos grandes do Dispositivo Vivo — caminho crítico muitas vezes pela memória.",
  "No RF writeback. Living Device data path splits: address vs store data.":
    "Sem writeback no RF. O caminho do Dispositivo Vivo se divide: endereço vs dado de store.",
  "Sem writeback no RF. O caminho do Dispositivo Vivo se divide: endereço vs dado de store.":
    "Sem writeback no RF. O caminho do Dispositivo Vivo se divide: endereço vs dado de store.",
  "Store is a side exit on Living Device — control must not also write the regfile.":
    "Store é saída lateral no Dispositivo Vivo — o controle não pode também escrever no regfile.",
  "Store é saída lateral no Dispositivo Vivo — o controle não pode também escrever no regfile.":
    "Store é saída lateral no Dispositivo Vivo — o controle não pode também escrever no regfile.",
  "Same RF+ALU compare as datapath; control steers Living Device fetch for the *next* beat.":
    "Mesmo compare RF+ALU do caminho de dados; o controle direciona a busca do *próximo* ciclo no Dispositivo Vivo.",
  "Mesmo compare RF+ALU do caminho de dados; o controle direciona a busca do *próximo* ciclo no Dispositivo Vivo.":
    "Mesmo compare RF+ALU do caminho de dados; o controle direciona a busca do *próximo* ciclo no Dispositivo Vivo.",
  "Branch is why Next-PC is a mux on Living Device — control hazard root before pipelining.":
    "Branch explica o mux de Próx.-PC no Dispositivo Vivo — raiz do risco de controle antes do pipeline.",
  "Branch explica o mux de Próx.-PC no Dispositivo Vivo — raiz do risco de controle antes do pipeline.":
    "Branch explica o mux de Próx.-PC no Dispositivo Vivo — raiz do risco de controle antes do pipeline.",

  reset: "reset",
  armed: "armado",
  sampled: "amostrado",
  pulsed: "pulso",
  held: "segurou",

  "Mux Next-PC": "Mux de Próx.-PC",
  "Next-PC mux": "Mux de Próx.-PC",
  "Mux de Next-PC": "Mux de Próx.-PC",
  "Mux Próx.-PC": "Mux Próx.-PC",
  "Mux de Próx.-PC": "Mux de Próx.-PC",
  "RV32I single-cycle": "RV32I ciclo único",
  "RV32I ciclo único": "RV32I ciclo único",
  "Hazard de pipe": "Risco de pipe",
  "Risco de pipe": "Risco de pipe",
  "Din carregado na posedge": "Din carregado na borda de subida",
  "Q seguro na posedge": "Q seguro na borda de subida",
  "Din carregado na borda de subida": "Din carregado na borda de subida",
  "Q seguro na borda de subida": "Q seguro na borda de subida",
  "Forwarding não é mágica — alguns gaps produtor→consumidor são estruturais.":
    "Encaminhamento não é mágica — alguns gaps produtor→consumidor são estruturais.",
  "Encaminhamento não é mágica — alguns gaps produtor→consumidor são estruturais.":
    "Encaminhamento não é mágica — alguns gaps produtor→consumidor são estruturais.",
  compose: "composição",
  composição: "composição",
  ok: "ok",
  warn: "aviso",
  aviso: "aviso",
  ON: "LIG",
  LIG: "LIG",
  des: "des",
  "<<1": "<<1",
  pass: "pass",
  EQ: "EQ",
  GT: "GT",
  taken: "tomado",
  tomado: "tomado",
  seq: "seq",
  "AND como função": "AND como função",
  "Conte os pinos": "Conte os pinos",
  "Refatore pinos": "Refatore pinos",
  "Compare IEEE · campos": "Compare IEEE · campos",
  "A assinatura é o pinout. O corpo é a regra combinacional — não precisa de AND desenhado à mão.":
    "A assinatura é o pinout. O corpo é a regra combinacional — não precisa de AND desenhado à mão.",
  "Edite o código → portas se movem. Estrutura não é um desenho separado.":
    "Edite o código → portas se movem. Estrutura não é um desenho separado.",
  "Args antes de -> são entradas; a tupla depois de -> são saídas. Nomes viram rótulos no bloco.":
    "Args antes de -> são entradas; a tupla depois de -> são saídas. Nomes viram rótulos no bloco.",
  "Se o def lista c, aparece um pino — mesmo se o corpo for trivial.":
    "Se o def lista c, aparece um pino — mesmo se o corpo for trivial.",
  "Adicionar en cresce o lado esquerdo da caixa. Fios que miravam pinos antigos precisam ser reapontados.":
    "Adicionar en cresce o lado esquerdo da caixa. Fios que miravam pinos antigos precisam ser reapontados.",
  "Refactors de código são refactors de esquemático — esse é o ponto do C-CODE.":
    "Refactors de código são refactors de esquemático — esse é o ponto do C-CODE.",
  "Core Lab runs a tiny RV32I subset — proof is register state, not a screenshot.":
    "Lab central roda um subconjunto minúsculo de RV32I — a prova é o estado dos regs, não uma captura de tela.",
  "Core Lab roda um subconjunto minúsculo de RV32I — a prova é o estado dos regs, não uma captura de tela.":
    "Lab central roda um subconjunto minúsculo de RV32I — a prova é o estado dos regs, não uma captura de tela.",
  "Sum 1..3: li three constants, add into x5. Success is x5=6 after halt.":
    "Soma 1..3: li três constantes, some em x5. Sucesso é x5=6 após halt.",
  "Soma 1..3: li três constantes, some em x5. Sucesso é x5=6 após halt.":
    "Soma 1..3: li três constantes, some em x5. Sucesso é x5=6 após halt.",
  "Pipe mode may stall on load-use — cycles > instructions, CPI > 1.":
    "Modo pipe pode pausar em load-use — ciclos > instruções, CPI > 1.",
  "Modo pipe pode pausar em load-use — ciclos > instruções, CPI > 1.":
    "Modo pipe pode pausar em load-use — ciclos > instruções, CPI > 1.",
  "Branches steer PC — count loop trips in x4.":
    "Branches direcionam o PC — conte voltas do loop em x4.",
  "Branches direcionam o PC — conte voltas do loop em x4.":
    "Branches direcionam o PC — conte voltas do loop em x4.",
  "Press Run on the teaching core — paper arithmetic doesn't count.":
    "Aperte Run no core de ensino — aritmética no papel não conta.",
  "Aperte Run no core de ensino — aritmética no papel não conta.":
    "Aperte Run no core de ensino — aritmética no papel não conta.",
  "Soma 1..3": "Soma 1..3",
  "Swap via XOR": "Swap via XOR",
  "Contagem com branch": "Contagem com branch",
  "Load-use no pipe": "Load-use no pipe",
  "−1 vs +1": "−1 vs +1",
  "Comparar bits como int/sign-magnitude pode ranquear −1 acima de +1. IEEE usa magnitude com sinal dos campos — negativos são menores.":
    "Comparar bits como int/sign-magnitude pode ranquear −1 acima de +1. IEEE usa magnitude com sinal dos campos — negativos são menores.",
  "−3 vs −1": "−3 vs −1",
  "Entre negativos, maior magnitude é mais negativo → menor na ordem IEEE. Não ordene floats como ints crus.":
    "Entre negativos, maior magnitude é mais negativo → menor na ordem IEEE. Não ordene floats como ints crus.",
  "+0 vs −0": "+0 vs −0",
  "IEEE: +0 e −0 comparam iguais (==), mas os padrões de bits diferem (sinal). totalOrder ainda pode distinguir.":
    "IEEE: +0 e −0 comparam iguais (==), mas os padrões de bits diferem (sinal). totalOrder ainda pode distinguir.",
  "NaN vs 1": "NaN vs 1",
  "NaN: exp tudo-1s, frac≠0. Comparações são unordered — (NaN < x) é falso e (NaN == x) é falso.":
    "NaN: exp tudo-1s, frac≠0. Comparações são unordered — (NaN < x) é falso e (NaN == x) é falso.",
  "+∞ vs 1e38": "+∞ vs 1e38",
  "Inf: exp tudo-1s, frac=0. +∞ é maior que todos os finitos; −∞ menor. Ainda não é sort de int cru.":
    "Inf: exp tudo-1s, frac=0. +∞ é maior que todos os finitos; −∞ menor. Ainda não é sort de int cru.",
  "Ring counter · 3": "Contador em anel · 3",
  "Contador em anel · 3": "Contador em anel · 3",
  "Serial shift · 3": "Shift serial · 3",
  "Shift serial · 3": "Shift serial · 3",
  "Encode de prioridade · A>B": "Encode de prioridade · A>B",
  "Ring: one token circulates on each posedge — seed 100 then walk.":
    "Anel: um token circula a cada borda de subida — semeie 100 e ande.",
  "Anel: um token circula a cada borda de subida — semeie 100 e ande.":
    "Anel: um token circula a cada borda de subida — semeie 100 e ande.",
  "Shift: each edge pulls SI into Q0 and walks bits deeper (UART sample).":
    "Shift: cada borda puxa SI em Q0 e anda bits mais fundo (amostra UART).",
  "Shift: cada borda puxa SI em Q0 e anda bits mais fundo (amostra UART).":
    "Shift: cada borda puxa SI em Q0 e anda bits mais fundo (amostra UART).",
  "Zero-hot — ring died. Reseed 100.": "Zero-hot — anel morreu. Resemeie 100.",
  "Zero-hot — anel morreu. Resemeie 100.": "Zero-hot — anel morreu. Resemeie 100.",
  "Multi-hot — corrupted ring; mutex broken. Reseed.":
    "Multi-hot — anel corrompido; mutex quebrado. Resemeie.",
  "Multi-hot — anel corrompido; mutex quebrado. Resemeie.":
    "Multi-hot — anel corrompido; mutex quebrado. Resemeie.",
  "A has priority over B. V says any request; Y is the winner index.":
    "A tem prioridade sobre B. V diz se há pedido; Y é o índice do vencedor.",
  "A tem prioridade sobre B. V diz se há pedido; Y é o índice do vencedor.":
    "A tem prioridade sobre B. V diz se há pedido; Y é o índice do vencedor.",
  "No request (A=B=0) — V=0, code invalid/don't-care.":
    "Sem pedido (A=B=0) — V=0, código inválido/don't-care (irrelevante).",
  "Sem pedido (A=B=0) — V=0, código inválido/don't-care.":
    "Sem pedido (A=B=0) — V=0, código inválido/don't-care (irrelevante).",
  "A wins even if B is also 1 — Y=10. Classic arbiter slice.":
    "A vence mesmo se B também for 1 — Y=10. Fatia clássica de árbitro.",
  "A vence mesmo se B também for 1 — Y=10. Fatia clássica de árbitro.":
    "A vence mesmo se B também for 1 — Y=10. Fatia clássica de árbitro.",
  "Only B — Y=01. Lower priority served when A idle.":
    "Só B — Y=01. Prioridade menor atendida quando A idle.",
  "Só B — Y=01. Prioridade menor atendida quando A idle.":
    "Só B — Y=01. Prioridade menor atendida quando A idle.",
  "4×1-bit regfile": "Banco de regs 4×1-bit",
  "Banco de regs 4×1-bit": "Banco de regs 4×1-bit",
  "2×1-bit regfile": "Banco de regs 2×1-bit",
  "Banco de regs 2×1-bit": "Banco de regs 2×1-bit",
  "ROM · LUT 2→1": "ROM · LUT 2→1",
  "ROM/LUT: address selects a row; data out is wired truth — FPGA fabric is LUTs.":
    "ROM/LUT: endereço escolhe a linha; data out é verdade fio — fabric FPGA é LUTs.",
  "ROM/LUT: endereço escolhe a linha; data out é verdade fio — fabric FPGA é LUTs.":
    "ROM/LUT: endereço escolhe a linha; data out é verdade fio — fabric FPGA é LUTs.",
  "SEL1,SEL0 pick one of four 1-bit cells. WE+CLK writes; Q is a 4:1 read mux.":
    "SEL1,SEL0 escolhem uma de quatro células 1-bit. WE+CLK escreve; Q é mux de leitura 4:1.",
  "SEL1,SEL0 escolhem uma de quatro células 1-bit. WE+CLK escreve; Q é mux de leitura 4:1.":
    "SEL1,SEL0 escolhem uma de quatro células 1-bit. WE+CLK escreve; Q é mux de leitura 4:1.",
  "RF = storage array + write enable + read mux. SEL picks the slot for Q and for writes.":
    "RF = array de armazenamento + habilitação de escrita + mux de leitura. SEL escolhe o slot de Q e de escrita.",
  "RF = array de armazenamento + habilitação de escrita + mux de leitura. SEL escolhe o slot de Q e de escrita.":
    "RF = array de armazenamento + habilitação de escrita + mux de leitura. SEL escolhe o slot de Q e de escrita.",
  "Bit com habilitação de escrita": "Bit com habilitação de escrita",
  "Mux de shift 2-bit": "Mux de shift 2-bit",
  "Left shift is wiring: high gets old low; low gets 0. No ALU add required.":
    "Shift left é fiação: alto recebe o low antigo; low recebe 0. Sem ADD na ALU.",
  "Shift left é fiação: alto recebe o low antigo; low recebe 0. Sem ADD na ALU.":
    "Shift left é fiação: alto recebe o low antigo; low recebe 0. Sem ADD na ALU.",
  "S=0 pass-through — same bits, identity path of the mux.":
    "S=0 pass-through — mesmos bits, caminho identidade do mux.",
  "S=0 pass-through — mesmos bits, caminho identidade do mux.":
    "S=0 pass-through — mesmos bits, caminho identidade do mux.",
  HIT: "ACERTO",
  MISS: "FALHA",
  PASS: "PASSOU",
  PASSOU: "PASSOU",
  FAIL: "FALHOU",
  FALHOU: "FALHOU",
  "B path": "caminho B",
  "caminho B": "caminho B",
  "A path": "caminho A",
  "caminho A": "caminho A",
  "1-bit OK": "1-bit OK",
  "multi-bit!": "multi-bit!",
  load: "carga",
  hold: "espera",
  "Pulso de subida e Q←A": "Pulso de subida e Q←A",
  "A amostrado em Q": "A amostrado em Q",
  "Limiares estilo TTL": "Limiares estilo TTL",
  "Limiares CMOS 5V": "Limiares CMOS 5V",
  "D=(WE∧Din)∨(¬WE∧Q)": "D=(WE∧Din)∨(¬WE∧Q)",
  "Mux 2:1": "Mux 2:1",
  "2-bit up-counter": "Contador up 2-bit",
  "Contador up 2-bit": "Contador up 2-bit",
  "4-bit up-counter": "Contador up 4-bit",
  "Contador up 4-bit": "Contador up 4-bit",
  "Select steers the B path — A is ignored this cycle.":
    "Select direciona o caminho B — A é ignorado neste ciclo.",
  "Select direciona o caminho B — A é ignorado neste ciclo.":
    "Select direciona o caminho B — A é ignorado neste ciclo.",
  "Select steers the A path — B waits off-path.":
    "Select direciona o caminho A — B espera fora do caminho.",
  "Select direciona o caminho A — B espera fora do caminho.":
    "Select direciona o caminho A — B espera fora do caminho.",
  "FSM resetada": "FSM resetada",
  "A invertido — observe tcd e depois tpd": "A invertido — observe tcd e depois tpd",
  "Caminhada one-hot legal": "Caminhada one-hot legal",
  "Bug multi-hot": "Bug multi-hot",
  "Próxima fase do tráfego": "Próxima fase do tráfego",
  "Ambos pedem — A ainda vence": "Ambos pedem — A ainda vence",
  "S=R=1 ilegal": "S=R=1 ilegal",
  "J=K=1 toggle armado": "J=K=1 toggle armado",
  "LUT A XOR B carregada": "LUT A XOR B carregada",
  "One-hot 100 semeado": "One-hot 100 semeado",
  "Ambos 1 — única linha que mata NAND": "Ambos 1 — única linha que mata NAND",
  "Modo alternado — rode de novo": "Modo alternado — rode de novo",
  "Contador resetado": "Contador resetado",
  "Armado no máx — próximo +1 envolve a 0": "Armado no máx — próximo +1 envolve a 0",
  "Detector de borda resetado": "Detector de borda resetado",
  "A subiu com Q=0 — Y deve pulsar": "A subiu com Q=0 — Y deve pulsar",
  "Nibble máx — observe Cout": "Nibble máx — observe Cout",
  "Tomado — NEXT deve igualar TGT": "Tomado — NEXT deve igualar TGT",
  "<<1 de 11 → Y=10 (zero preenche LSB)": "<<1 de 11 → Y=10 (zero preenche LSB)",
  "WE=0 · Din ignorado — próxima borda segura Q": "WE=0 · Din ignorado — próxima borda segura Q",
  "Pulso de borda de subida": "Pulso de borda de subida",
  "Mealy rise detect: pulse only on 0→1 of A. Level-high A alone must not keep Y=1.":
    "Detecção Mealy de subida: pulso só no 0→1 de A. A alto em nível não deve manter Y=1.",
  "Detecção Mealy de subida: pulso só no 0→1 de A. A alto em nível não deve manter Y=1.":
    "Detecção Mealy de subida: pulso só no 0→1 de A. A alto em nível não deve manter Y=1.",
  "Rise caught — A is 1 while Q still remembers 0. Next clock Q←A kills the pulse.":
    "Subida capturada — A é 1 enquanto Q ainda lembra 0. No próximo clock Q←A mata o pulso.",
  "Subida capturada — A é 1 enquanto Q ainda lembra 0. No próximo clock Q←A mata o pulso.":
    "Subida capturada — A é 1 enquanto Q ainda lembra 0. No próximo clock Q←A mata o pulso.",
  "A stayed high — Q already 1, so Y=0 (not a new edge).":
    "A ficou alto — Q já é 1, então Y=0 (não é borda nova).",
  "A ficou alto — Q já é 1, então Y=0 (não é borda nova).":
    "A ficou alto — Q já é 1, então Y=0 (não é borda nova).",
  "A fell — no rise. Q will clear on the next edge.":
    "A desceu — sem subida. Q limpa na próxima borda.",
  "A desceu — sem subida. Q limpa na próxima borda.":
    "A desceu — sem subida. Q limpa na próxima borda.",
  "Both low — quiet. Raise A to arm a rise pulse.":
    "Ambos baixos — quieto. Suba A para armar um pulso de subida.",
  "Ambos baixos — quieto. Suba A para armar um pulso de subida.":
    "Ambos baixos — quieto. Suba A para armar um pulso de subida.",
  "Both 1 → NAND 0. Only the all-true row kills the output.":
    "Ambos 1 → NAND 0. Só a linha tudo-verdadeiro mata a saída.",
  "Ambos 1 → NAND 0. Só a linha tudo-verdadeiro mata a saída.":
    "Ambos 1 → NAND 0. Só a linha tudo-verdadeiro mata a saída.",
  "At least one 0 → NAND 1. De Morgan bubble-push: OR of inverted inputs.":
    "Pelo menos um 0 → NAND 1. De Morgan empurra bolha: OR dos inputs invertidos.",
  "Pelo menos um 0 → NAND 1. De Morgan empurra bolha: OR dos inputs invertidos.":
    "Pelo menos um 0 → NAND 1. De Morgan empurra bolha: OR dos inputs invertidos.",
  "Y=¬(A∧B) = ¬A∨¬B": "Y=¬(A∧B) = ¬A∨¬B",
  idle: "idle",
  "Soma ripple 4-bit": "Soma ripple 4-bit",
  "Maioria · PLA SOP": "Maioria · PLA SOP",
  "Majority: at least two 1s. SOP cover is three products — PLA's AND plane loves this.":
    "Maioria: pelo menos dois 1s. Cobertura SOP são três produtos — o plano AND da PLA adora isso.",
  "Maioria: pelo menos dois 1s. Cobertura SOP são três produtos — o plano AND da PLA adora isso.":
    "Maioria: pelo menos dois 1s. Cobertura SOP são três produtos — o plano AND da PLA adora isso.",
  "Only one 1 — no product term ON. Need a second vote.":
    "Só um 1 — nenhum produto ON. Precisa de um segundo voto.",
  "Só um 1 — nenhum produto ON. Precisa de um segundo voto.":
    "Só um 1 — nenhum produto ON. Precisa de um segundo voto.",
  "All zero — silent plane. Flip two inputs to see AB/AC/BC light up.":
    "Tudo zero — plano silencioso. Vire dois inputs para ver AB/AC/BC acenderem.",
  "Tudo zero — plano silencioso. Vire dois inputs para ver AB/AC/BC acenderem.":
    "Tudo zero — plano silencioso. Vire dois inputs para ver AB/AC/BC acenderem.",
  "AB + AC + BC": "AB + AC + BC",
  "Fatia de bit da ALU": "Fatia de bit da ALU",
  "Select da ALU": "Select da ALU",
  "Contrato de timing": "Contrato de timing",
  "OP is a mux select across function lanes — same A/B, different algebra.":
    "OP é select de mux entre faixas de função — mesmos A/B, álgebra diferente.",
  "OP é select de mux entre faixas de função — mesmos A/B, álgebra diferente.":
    "OP é select de mux entre faixas de função — mesmos A/B, álgebra diferente.",
  "XOR lane — parity / add-without-carry / toggle detect.":
    "Faixa XOR — paridade / soma-sem-carry / detectar toggle.",
  "Faixa XOR — paridade / soma-sem-carry / detectar toggle.":
    "Faixa XOR — paridade / soma-sem-carry / detectar toggle.",
  "OR lane — set bits / combine enables.": "Faixa OR — setar bits / combinar enables.",
  "Faixa OR — setar bits / combinar enables.": "Faixa OR — setar bits / combinar enables.",
  "AND lane — mask / force zeros.": "Faixa AND — máscara / forçar zeros.",
  "Faixa AND — máscara / forçar zeros.": "Faixa AND — máscara / forçar zeros.",
  "ADD lane — sum bit + carry (slice of a ripple ALU).":
    "Faixa ADD — bit de soma + carry (fatia de ALU ripple).",
  "Faixa ADD — bit de soma + carry (fatia de ALU ripple).":
    "Faixa ADD — bit de soma + carry (fatia de ALU ripple).",
  "Y = A⊕B · Cout = A∧B (half-add lane)": "Y = A⊕B · Cout = A∧B (faixa meio-somador)",
  "Y = A⊕B · Cout = A∧B (faixa half-add)": "Y = A⊕B · Cout = A∧B (faixa meio-somador)",
  "How does a single OP/control bit choose XOR vs OR on the same A,B wires?":
    "Como um único bit OP/controle escolhe XOR vs OR nos mesmos fios A,B?",
  "OP steers a mux of function lanes. Same operands fan into XOR and OR; the mux picks which result becomes Y. Decode is control, not a second arithmetic unit.":
    "OP direciona um mux de faixas de função. Os mesmos operandos alimentam XOR e OR; o mux escolhe qual resultado vira Y. Decode é controle, não uma segunda unidade aritmética.",
  "Como um único bit OP/controle escolhe XOR vs OR nos mesmos fios A,B?":
    "Como um único bit OP/controle escolhe XOR vs OR nos mesmos fios A,B?",
  "OP direciona um mux de faixas de função. Os mesmos operandos alimentam XOR e OR; o mux escolhe qual resultado vira Y. Decode é controle, não uma segunda unidade aritmética.":
    "OP direciona um mux de faixas de função. Os mesmos operandos alimentam XOR e OR; o mux escolhe qual resultado vira Y. Decode é controle, não uma segunda unidade aritmética.",
  "Reúso de datapath — a largura cresce os barramentos, não o número de histórias de OP.":
    "Reúso do caminho de dados — a largura cresce os barramentos, não o número de histórias de OP.",
  "State one setup or hold constraint and what a longer clock period buys you.":
    "Cite uma restrição de setup ou hold e o que um período de clock maior te compra.",
  "Setup: D must be stable t_su before the rising edge so the FF samples the intended value. A longer period gives combinational logic more time to settle before that edge — it does not relax hold (hold is post-edge).":
    "Setup: D deve estar estável t_su antes da borda de subida para o FF amostrar o valor certo. Um período maior dá mais tempo à lógica combinacional assentar antes dessa borda — não relaxa hold (hold é pós-borda).",
  "Cite uma restrição de setup ou hold e o que um período de clock maior compra.":
    "Cite uma restrição de setup ou hold e o que um período de clock maior compra.",
  "Setup: D deve estar estável t_su antes da borda de subida para o FF amostrar o valor certo. Um período maior dá mais tempo à lógica combinacional assentarem antes dessa borda — não relaxa hold (hold é pós-borda).":
    "Setup: D deve estar estável t_su antes da borda de subida para o FF amostrar o valor certo. Um período maior dá mais tempo à lógica combinacional assentar antes dessa borda — não relaxa hold (hold é pós-borda).",
  "Clocks não perdoam — timing é contrato da vizinhança da borda.":
    "Clocks não perdoam — timing é contrato da vizinhança da borda.",
  "Why can a load followed by a dependent use force a bubble even with forwarding?":
    "Por que um load seguido de uso dependente pode forçar bolha mesmo com encaminhamento?",
  "Load data isn't available until late MEM. The next instruction needs it in EX one cycle earlier than forwarding can provide from MEM→EX for that pair. Interlock inserts a stall (bubble) so EX waits for the load result.":
    "O dado do load só fica disponível no fim de MEM. A próxima instrução precisa dele em EX um ciclo antes do que o encaminhamento MEM→EX consegue entregar nesse par. O interlock insere pausa (bolha) para EX esperar o resultado do load.",
  "Por que um load seguido de uso dependente pode forçar bolha mesmo com encaminhamento?":
    "Por que um load seguido de uso dependente pode forçar bolha mesmo com encaminhamento?",
  "O dado do load só fica disponível no fim de MEM. A próxima instrução precisa dele em EX um ciclo antes do que o encaminhamento MEM→EX consegue entregar nesse par. O interlock insere pausa (bolha) para EX esperar o resultado do load.":
    "O dado do load só fica disponível no fim de MEM. A próxima instrução precisa dele em EX um ciclo antes do que o encaminhamento MEM→EX consegue entregar nesse par. O interlock insere pausa (bolha) para EX esperar o resultado do load.",
  "OP is mux select / control": "OP é select do mux / controle",
  "A,B shared across lanes": "A,B compartilhados entre faixas",
  "Y is one selected function": "Y é uma função selecionada",
  "OP é select/controle do mux": "OP é select/controle do mux",
  "A,B compartilhados entre faixas": "A,B compartilhados entre faixas",
  "Setup is pre-edge stability": "Setup é estabilidade pré-borda",
  "Hold is post-edge stability": "Hold é estabilidade pós-borda",
  "Period helps setup, not hold": "Período ajuda o setup, não o hold",
  "Setup é estabilidade pré-borda": "Setup é estabilidade pré-borda",
  "Hold é estabilidade pós-borda": "Hold é estabilidade pós-borda",
  "Período ajuda setup, não hold": "Período ajuda setup, não hold",
  "Load result arrives in MEM": "Resultado do load chega em MEM",
  "Use needs it in EX earlier": "O uso precisa disso no EX antes",
  "Stall/bubble or schedule around it": "Pausa/bolha ou agende em volta",
  "Resultado do load chega em MEM": "Resultado do load chega em MEM",
  "Pausa/bolha ou agende em volta": "Pausa/bolha ou agende em volta",
  "RV brinquedo · decode e PC": "RV brinquedo · decode e PC",
  "Faixas de opcode RV": "Faixas de opcode RV",
  "Decode is a mux of control: opcode/funct pick the datapath operation.":
    "Decode é um mux de controle: opcode/funct escolhe a operação do caminho de dados.",
  "Decode é um mux de controle: opcode/funct escolhe a operação do datapath.":
    "Decode é um mux de controle: opcode/funct escolhe a operação do caminho de dados.",
  "Control hazard cousin: taken branch steers NEXT-PC to TARGET; else sequential PC+4.":
    "Primo do risco de controle: branch tomado direciona PRÓX.-PC ao ALVO; senão PC+4 sequencial.",
  "Primo do risco de controle: branch tomado direciona PRÓX.-PC ao ALVO; senão PC+4 sequencial.":
    "Primo do risco de controle: branch tomado direciona PRÓX.-PC ao ALVO; senão PC+4 sequencial.",
  "ALU ADD path selected — same idea as RV ADD without the full decoder ROM.":
    "Caminho ALU ADD selecionado — mesma ideia do ADD RV sem o ROM completo de decode.",
  "Caminho ALU ADD selecionado — mesma ideia do ADD RV sem o ROM completo de decode.":
    "Caminho ALU ADD selecionado — mesma ideia do ADD RV sem o ROM completo de decode.",
  "XOR lane — useful for compare/toggle slices in a toy core.":
    "Faixa XOR — útil para fatias de compare/toggle num core-brinquedo.",
  "Faixa XOR — útil para fatias de compare/toggle num core-brinquedo.":
    "Faixa XOR — útil para fatias de compare/toggle num core-brinquedo.",
  "Funct/select high steers the OR lane - same A,B wires, different ALU slice.":
    "Funct/select alto direciona a faixa OR — mesmos fios A,B, fatia ALU diferente.",
  "Funct/select alto direciona a faixa OR — mesmos fios A,B, fatia ALU diferente.":
    "Funct/select alto direciona a faixa OR — mesmos fios A,B, fatia ALU diferente.",
  "Funct/select low steers the XOR lane - decode is a mux of operations.":
    "Funct/select baixo direciona a faixa XOR — decode é um mux de operações.",
  "Funct/select baixo direciona a faixa XOR — decode é um mux de operações.":
    "Funct/select baixo direciona a faixa XOR — decode é um mux de operações.",
  "Gray code changes one bit per step — safer for async handoff and rotary encoding.":
    "Código Gray muda um bit por passo — mais seguro para handoff async e encoding rotativo.",
  "Código Gray muda um bit por passo — mais seguro para handoff async e encoding rotativo.":
    "Código Gray muda um bit por passo — mais seguro para handoff async e encoding rotativo.",
  "Mutex one-hot": "Mutex one-hot",
  "Fases do tráfego · Q→lâmpadas": "Fases do tráfego · Q→lâmpadas",
  "SAFE iff exactly one lamp is hot — mutex / one-hot encoding check.":
    "SAFE sse exatamente uma lâmpada acesa — checagem de mutex / one-hot.",
  "SAFE sse exatamente uma lâmpada acesa — checagem de mutex / one-hot.":
    "SAFE sse exatamente uma lâmpada acesa — checagem de mutex / one-hot.",
  "SAFE=0 · zero-hot — no phase driven (stuck / illegal).":
    "SAFE=0 · zero-hot — nenhuma fase dirigida (travado / ilegal).",
  "SAFE=0 · zero-hot — nenhuma fase dirigida (travado / ilegal).":
    "SAFE=0 · zero-hot — nenhuma fase dirigida (travado / ilegal).",
  "SAFE=0 · multi-hot — two greens class bug; catch with mutex logic.":
    "SAFE=0 · multi-hot — bug de classe “dois verdes”; pegue com lógica mutex.",
  "SAFE=0 · multi-hot — bug classe dois verdes; pegue com lógica mutex.":
    "SAFE=0 · multi-hot — bug de classe “dois verdes”; pegue com lógica mutex.",
  "G phase": "fase G",
  "fase G": "fase G",
  "Y phase": "fase Y",
  "fase Y": "fase Y",
  "R phase": "fase R",
  "fase R": "fase R",
  "Q=11 · check lamps": "Q=11 · confira lâmpadas",
  "Q=11 · confira lâmpadas": "Q=11 · confira lâmpadas",
  "g=A∧B generates carry; p=A⊕B propagates Cin. CLA computes carries from GP in parallel.":
    "g=A∧B gera carry; p=A⊕B propaga Cin. CLA calcula carries a partir de GP em paralelo.",
  "g=A∧B gera carry; p=A⊕B propaga Cin. CLA calcula carries a partir de GP em paralelo.":
    "g=A∧B gera carry; p=A⊕B propaga Cin. CLA calcula carries a partir de GP em paralelo.",
  "Bits iguais": "Bits iguais",
  "Maior que": "Maior que",
  "Meio somador": "Meio somador",
  "Somador completo": "Somador completo",
  "Match - XOR is 0, invert to EQ=1. Equality is zero difference.":
    "Iguais — XOR é 0, inverta para EQ=1. Igualdade é diferença zero.",
  "Iguais — XOR é 0, inverta para EQ=1. Igualdade é diferença zero.":
    "Iguais — XOR é 0, inverta para EQ=1. Igualdade é diferença zero.",
  "Mismatch - XOR is 1, EQ=0. Compare detects difference.":
    "Diferentes — XOR é 1, EQ=0. Compare detecta diferença.",
  "Diferentes — XOR é 1, EQ=0. Compare detecta diferença.":
    "Diferentes — XOR é 1, EQ=0. Compare detecta diferença.",
  "A is 1 and B is 0 - A greater on this bit.": "A é 1 e B é 0 — A maior neste bit.",
  "A é 1 e B é 0 — A maior neste bit.": "A é 1 e B é 0 — A maior neste bit.",
  "Not (A=1,B=0) - GT stays 0 for 1-bit unsigned.":
    "Não (A=1,B=0) — GT fica 0 para 1-bit sem sinal.",
  "Não (A=1,B=0) — GT fica 0 para 1-bit sem sinal.":
    "Não (A=1,B=0) — GT fica 0 para 1-bit sem sinal.",
  "Both 1 -> carry out. Sum bit is 0 - place-value moves left.":
    "Ambos 1 → carry/vai-um. Bit de soma é 0 — valor de posição vai à esquerda.",
  "Ambos 1 → carry/vai-um. Bit de soma é 0 — valor de posição vai à esquerda.":
    "Ambos 1 → carry/vai-um. Bit de soma é 0 — valor de posição vai à esquerda.",
  "Odd ones -> sum 1, no carry.": "Ímpares de uns → soma 1, sem carry/vai-um.",
  "Ímpares de uns → soma 1, sem carry/vai-um.": "Ímpares de uns → soma 1, sem carry/vai-um.",
  "Zero ones -> quiet sum and carry.": "Zero uns → soma e carry quietos.",
  "Zero uns → soma e carry quietos.": "Zero uns → soma e carry quietos.",
  "Two or three 1s among A/B/Cin -> Cout. Chain these for ripple width.":
    "Dois ou três 1s entre A/B/Cin → Cout. Encadeie para largura ripple.",
  "Dois ou três 1s entre A/B/Cin → Cout. Encadeie para largura ripple.":
    "Dois ou três 1s entre A/B/Cin → Cout. Encadeie para largura ripple.",
  "At most one 1 among A/B/Cin -> no Cout.": "No máximo um 1 entre A/B/Cin → sem Cout.",
  "No máximo um 1 entre A/B/Cin → sem Cout.": "No máximo um 1 entre A/B/Cin → sem Cout.",
  " All-1s is −1 in two's complement, not 'biggest negative'.":
    " Todos-1 é −1 em complemento de dois, não o 'negativo maior'.",
  " Todos-1 é −1 em complemento de dois, não o 'negativo maior'.":
    " Todos-1 é −1 em complemento de dois, não o 'negativo maior'.",
  " MSB-only is the most-negative value (asymmetric range).":
    " Só MSB é o valor mais negativo (faixa assimétrica).",
  " Só MSB é o valor mais negativo (faixa assimétrica).":
    " Só MSB é o valor mais negativo (faixa assimétrica).",
  " Unsigned max — next +1 wraps to 0.": " Máx sem sinal — próximo +1 envolve para 0.",
  " Máx sem sinal — próximo +1 envolve para 0.": " Máx sem sinal — próximo +1 envolve para 0.",
  "EQ = NOT(A XOR B)": "EQ = NOT(A XOR B)",
  "GT = A AND NOT B": "GT = A AND NOT B",
  "S=A XOR B · C=A AND B": "S=A XOR B · C=A AND B",
  "S=A XOR B XOR Cin · Cout=majority(A,B,Cin)": "S=A XOR B XOR Cin · Cout=maioria(A,B,Cin)",
  "Latch SR NOR": "Latch SR NOR",
  "Próximo estado JK": "Próximo estado JK",
  "Link ready/valid": "Elo ready/valid",
  "Cross-coupled NORs: S forces Q=1, R forces Q=0, 00 holds — never drive 11.":
    "NORs cruzados: S força Q=1, R força Q=0, 00 segura — nunca dirija 11.",
  "NORs cruzados: S força Q=1, R força Q=0, 00 segura — nunca dirija 11.":
    "NORs cruzados: S força Q=1, R força Q=0, 00 segura — nunca dirija 11.",
  "S=1 R=0 → set. Q driven 1 (async, no clock).":
    "S=1 R=0 → set. Q dirigido a 1 (async, sem clock).",
  "S=1 R=0 → set. Q dirigido a 1 (async, sem clock).":
    "S=1 R=0 → set. Q dirigido a 1 (async, sem clock).",
  "S=0 R=1 → reset. Q driven 0.": "S=0 R=1 → reset. Q dirigido a 0.",
  "S=0 R=1 → reset. Q dirigido a 0.": "S=0 R=1 → reset. Q dirigido a 0.",
  "S=R=1 illegal for NOR SR — both outputs fall; release race → metastability.":
    "S=R=1 ilegal no NOR SR — ambas saídas caem; soltar vira corrida → metaestabilidade.",
  "S=R=1 ilegal no NOR SR — ambas saídas caem; soltar vira corrida → metaestabilidade.":
    "S=R=1 ilegal no NOR SR — ambas saídas caem; soltar vira corrida → metaestabilidade.",
  "S=R=0 hold — memory without a clock edge.": "S=R=0 hold — memória sem borda de clock.",
  "S=R=0 hold — memória sem borda de clock.": "S=R=0 hold — memória sem borda de clock.",
  "Q=¬(R∨Q̄) · Q̄=¬(S∨Q)  (avoid S=R=1)": "Q=¬(R∨Q̄) · Q̄=¬(S∨Q)  (evite S=R=1)",
  "Q=¬(R∨Q̄) · Q̄=¬(S∨Q)  (evite S=R=1)": "Q=¬(R∨Q̄) · Q̄=¬(S∨Q)  (evite S=R=1)",
  "JK on posedge via D=(J∧¬Q)∨(¬K∧Q) — hold/set/reset/toggle in one cell.":
    "JK na borda de subida via D=(J∧¬Q)∨(¬K∧Q) — segurar/setar/resetar/alternar numa célula.",
  "JK na borda de subida via D=(J∧¬Q)∨(¬K∧Q) — segurar/setar/resetar/alternar numa célula.":
    "JK na borda de subida via D=(J∧¬Q)∨(¬K∧Q) — segurar/setar/resetar/alternar numa célula.",
  "J=K=1 → toggle. Next Q=¬Q on the rising edge.":
    "J=K=1 → toggle. Próximo Q=¬Q na borda de subida.",
  "J=K=1 → toggle. Próximo Q=¬Q na borda de subida.":
    "J=K=1 → toggle. Próximo Q=¬Q na borda de subida.",
  "J=1 K=0 → set on edge.": "J=1 K=0 → set na borda.",
  "J=1 K=0 → set na borda.": "J=1 K=0 → set na borda.",
  "J=0 K=1 → reset on edge.": "J=0 K=1 → reset na borda.",
  "J=0 K=1 → reset na borda.": "J=0 K=1 → reset na borda.",
  "J=K=0 → hold through the edge.": "J=K=0 → hold através da borda.",
  "J=K=0 → hold através da borda.": "J=K=0 → hold através da borda.",
  "Transfer when VALID∧READY in the same cycle — else backpressure holds data.":
    "Transferência quando VALID∧READY no mesmo ciclo — senão a contrapressão segura o dado.",
  "Transferência quando VALID∧READY no mesmo ciclo — senão backpressure segura o dado.":
    "Transferência quando VALID∧READY no mesmo ciclo — senão a contrapressão segura o dado.",
  "FIRE: both high — one beat of payload moves. Producer may drop VALID next.":
    "FIRE: ambos altos — um ciclo de payload se move. Produtor pode baixar VALID em seguida.",
  "FIRE: ambos altos — um ciclo de payload se move. Produtor pode baixar VALID em seguida.":
    "FIRE: ambos altos — um ciclo de payload se move. Produtor pode baixar VALID em seguida.",
  "STALL: VALID without READY — producer must hold data stable (backpressure).":
    "STALL: VALID sem READY — produtor deve manter o dado estável (contrapressão).",
  "STALL: VALID sem READY — produtor deve manter o dado estável (backpressure).":
    "STALL: VALID sem READY — produtor deve manter o dado estável (contrapressão).",
  "Consumer ready, producer quiet — no transfer (idle). Not an error.":
    "Consumidor pronto, produtor quieto — sem transferência (idle). Não é erro.",
  "Consumidor pronto, produtor quieto — sem transferência (idle). Não é erro.":
    "Consumidor pronto, produtor quieto — sem transferência (idle). Não é erro.",
  "Both low — link idle. Raise VALID when data is good; READY when sink can take it.":
    "Ambos baixos — link idle. Suba VALID com dado bom; READY quando o sink puder receber.",
  "Ambos baixos — link idle. Suba VALID com dado bom; READY quando o sink puder receber.":
    "Ambos baixos — link idle. Suba VALID com dado bom; READY quando o sink puder receber.",
  "Door · pattern 101": "Porta · padrão 101",
  "Porta · padrão 101": "Porta · padrão 101",
  "T flip-flop": "Flip-flop T",
  "Flip-flop T": "Flip-flop T",
  "Mealy · catch 10": "Mealy · pegar 10",
  "Mealy · pegar 10": "Mealy · pegar 10",
  "Traffic phases": "Fases do semáforo",
  "Fases do semáforo": "Fases do semáforo",
  "State is the bit(s) that remember what combinational logic forgets.":
    "Estado são o(s) bit(s) que lembram o que a lógica combinacional esquece.",
  "Estado são o(s) bit(s) que lembram o que a lógica combinacional esquece.":
    "Estado são o(s) bit(s) que lembram o que a lógica combinacional esquece.",
  "Only state can know 'we already saw 10' — gates on A alone cannot.":
    "Só o estado sabe 'já vimos 10' — portas só em A não conseguem.",
  "Só o estado sabe 'já vimos 10' — portas só em A não conseguem.":
    "Só o estado sabe 'já vimos 10' — portas só em A não conseguem.",
  "Q is state: next Q = T⊕Q at the clock edge, hold between edges.":
    "Q é estado: próximo Q = T⊕Q na borda do clock, hold entre bordas.",
  "Q é estado: próximo Q = T⊕Q na borda do clock, hold entre bordas.":
    "Q é estado: próximo Q = T⊕Q na borda do clock, hold entre bordas.",
  "Mealy Y depends on input+state; Moore would delay Y one cycle.":
    "Mealy: Y depende de entrada+estado; Moore atrasaria Y um ciclo.",
  "Mealy: Y depende de entrada+estado; Moore atrasaria Y um ciclo.":
    "Mealy: Y depende de entrada+estado; Moore atrasaria Y um ciclo.",
  "Phase counter state decodes to lamps — mutually exclusive codes.":
    "Estado do contador de fase decodifica lâmpadas — códigos mutuamente exclusivos.",
  "Estado do contador de fase decodifica lâmpadas — códigos mutuamente exclusivos.":
    "Estado do contador de fase decodifica lâmpadas — códigos mutuamente exclusivos.",
  "K-map 2 vars": "K-map 2 vars",
  "Click minterms ON, then read the SOP from largest power-of-two groups.":
    "Ligue minterms ON e leia o SOP dos maiores grupos potência-de-dois.",
  "Ligue minterms ON e leia o SOP dos maiores grupos potência-de-dois.":
    "Ligue minterms ON e leia o SOP dos maiores grupos potência-de-dois.",
  "Empty map → Y = 0. Paint the ON-set (1s).": "Mapa vazio → Y = 0. Pinte o ON-set (1s).",
  "Mapa vazio → Y = 0. Pinte o ON-set (1s).": "Mapa vazio → Y = 0. Pinte o ON-set (1s).",
  "All cells 1 → tautology Y = 1 (one group of 4).":
    "Todas as células 1 → tautologia Y = 1 (um grupo de 4).",
  "Todas as células 1 → tautologia Y = 1 (um grupo de 4).":
    "Todas as células 1 → tautologia Y = 1 (um grupo de 4).",
  "Classic: three 1s often group to Y = A + B (MIT kmap opener).":
    "Clássico: três 1s costumam agrupar em Y = A + B (abertura MIT de kmap).",
  "Clássico: três 1s costumam agrupar em Y = A + B (abertura MIT de kmap).":
    "Clássico: três 1s costumam agrupar em Y = A + B (abertura MIT de kmap).",
  S0: "S0",
  "Q=0": "Q=0",
  "0": "0",
  "Q=1": "Q=1",
  "1": "1",
  "—": "—",
  G: "G",
  Y: "Y",
  R: "R",
  "Cache DM · 4 linhas": "Cache DM · 4 linhas",
  "Direct-mapped: index picks the only line that may hold a block; tag compare decides hit.":
    "Mapeamento direto: o índice escolhe a única linha que pode guardar o bloco; o compare de tag decide hit.",
  "Mapeamento direto: o índice escolhe a única linha que pode guardar o bloco; o compare de tag decide hit.":
    "Mapeamento direto: o índice escolhe a única linha que pode guardar o bloco; o compare de tag decide hit.",
  "AMAT = hit + missRate×penalty — run accesses to measure.":
    "AMAT = hit + missRate×penalidade — rode acessos para medir.",
  "AMAT = hit + missRate×penalidade — rode acessos para medir.":
    "AMAT = hit + missRate×penalidade — rode acessos para medir.",
  "ADD reg-reg": "ADD reg-reg",
  "ADD mem-src": "ADD mem-src",
  "Mesmo no x86, o caso amigável vira um µop — a complexidade se esconde nas outras formas.":
    "Mesmo no x86, o caso amigável vira um µop — a complexidade se esconde nas outras formas.",
  "Superfície CISC ≠ execução CISC quando o frontend reescreve em µops estilo RISC.":
    "Superfície CISC ≠ execução CISC quando o frontend reescreve em µops estilo RISC.",
  "Uma instrução x86 virou load→add. Formas variáveis forçam decode/rename; no RV o asm já nomeia a divisão.":
    "Uma instrução x86 virou load→add. Formas variáveis forçam decode/rename; no RV o asm já nomeia a divisão.",
  "Operandos de memória explodem em sequências multi-µop — custo de decode é real.":
    "Operandos de memória explodem em sequências multi-µop — custo de decode é real.",
  "x86 separa escrita de flags e redirect; RV costuma fundir o compare no opcode de branch.":
    "x86 separa escrita de flags e redirect; RV costuma fundir o compare no opcode de branch.",
  "A forma da ISA move complexidade entre software, decode e a unidade de branch.":
    "A forma da ISA move complexidade entre software, decode e a unidade de branch.",
  "ALU inteira — um µop quando os operandos são registradores.":
    "ALU inteira — um µop quando os operandos são registradores.",
  "AGU + leitura de cache de [rbx+8].": "AGU + leitura de cache de [rbx+8].",
  "ALU usa resultado do load + rax.": "ALU usa resultado do load + rax.",
  "Flags de rax−0 (ou test).": "Flags de rax−0 (ou test).",
  "Branch nas flags — pode fundir com cmp em alguns cores.":
    "Branch nas flags — pode fundir com cmp em alguns cores.",
  "Sync de dois FF": "Sync de dois FF",
  "Async input into one FF can land in M (metastable). A second FF buys resolve time.":
    "Entrada async num FF pode cair em M (metaestável). O segundo FF compra tempo de resolução.",
  "Entrada async num FF pode cair em M (metaestável). O segundo FF compra tempo de resolução.":
    "Entrada async num FF pode cair em M (metaestável). O segundo FF compra tempo de resolução.",
  "Button/async edge present — not aligned to clk. Next sample may catch a clean level or M.":
    "Borda async/botão presente — não alinhada ao clk. A próxima amostra pode pegar nível limpo ou M.",
  "Borda async/botão presente — não alinhada ao clk. A próxima amostra pode pegar nível limpo ou M.":
    "Borda async/botão presente — não alinhada ao clk. A próxima amostra pode pegar nível limpo ou M.",
  "FF1 sampled during transition → M. Do not fan this into combo/control yet.":
    "FF1 amostrado na transição → M. Não espalhe isso em combo/controle ainda.",
  "FF1 amostrado na transição → M. Não espalhe isso em combo/controle ainda.":
    "FF1 amostrado na transição → M. Não espalhe isso em combo/controle ainda.",
  "Two-flop chain: FF2 outputs a stable domain-crossing bit. MTBF rises with resolve time.":
    "Cadeia de dois FF: FF2 entrega um bit estável no domínio do clock. MTBF sobe com tempo de resolução.",
  "Cadeia de dois FF: FF2 entrega um bit estável no domínio do clock. MTBF sobe com tempo de resolução.":
    "Cadeia de dois FF: FF2 entrega um bit estável no domínio do clock. MTBF sobe com tempo de resolução.",
  "One FF: risk of M into logic. Two FF: first may go M; second samples after settle.":
    "Um FF: risco de M na lógica. Dois FF: o primeiro pode ir a M; o segundo amostra depois do settle.",
  "Um FF: risco de M na lógica. Dois FF: o primeiro pode ir a M; o segundo amostra depois do settle.":
    "Um FF: risco de M na lógica. Dois FF: o primeiro pode ir a M; o segundo amostra depois do settle.",
  "Pipe ideal": "Pipe ideal",
  "Load-use a cada 5ª": "Load-use a cada 5ª",
  "Mispredict de branch": "Erro de predição de branch",
  "Sem hazards → CPI ≈ 1.0 com o pipe cheio (ignore fill/drain).":
    "Sem riscos → CPI ≈ 1.0 com o pipe cheio (ignore enchimento/esvaziamento).",
  "Keep forwarding + predict healthy; schedule independent work.":
    "Mantenha encaminhamento + predição saudáveis; agende trabalho independente.",
  "Mantenha encaminhamento + predição saudáveis; agende trabalho independente.":
    "Mantenha encaminhamento + predição saudáveis; agende trabalho independente.",
  "Se 1/5 das insts são load-use com uma bolha, stalls ≈ 20 em 100 insts.":
    "Se 1/5 das insts são load-use com uma bolha, pausas ≈ 20 em 100 insts.",
  "Forwarding can't always hide load-use — interlock + compiler schedule.":
    "Encaminhamento nem sempre esconde load-use — interlock + agenda do compilador.",
  "Encaminhamento nem sempre esconde load-use — interlock + agenda do compilador.":
    "Encaminhamento nem sempre esconde load-use — interlock + agenda do compilador.",
  "Penalidade de mispredict × taxa domina o CPI de controle. 8×3=24 ciclos extras aqui.":
    "Penalidade de erro de predição × taxa domina o CPI de controle. 8×3=24 ciclos extras aqui.",
  "Better predictors, shorter front-end, delayed branch effects.":
    "Melhores preditores, front-end mais curto, efeitos de branch atrasados.",
  "Melhores preditores, front-end mais curto, efeitos de branch atrasados.":
    "Melhores preditores, front-end mais curto, efeitos de branch atrasados.",
  "Hazards somam. CPI = 1 + stalls/insts — desempenho é resultado digital de primeira classe.":
    "Riscos somam. CPI = 1 + pausas/insts — desempenho é resultado digital de primeira classe.",
  "Attack the biggest stall source first (profile the pipe).":
    "Ataque primeiro a maior fonte de pausa (perfil do pipe).",
  "Ataque primeiro a maior fonte de pausa (perfil o pipe).":
    "Ataque primeiro a maior fonte de pausa (perfil o pipe).",
  "FF1 resolved to 0. FF2 still holds prior — one more edge to sync.":
    "FF1 resolveu para 0. FF2 ainda guarda o anterior — mais uma borda para sincronizar.",
  "FF1 resolveu para 0. FF2 ainda guarda o anterior — mais uma borda para sincronizar.":
    "FF1 resolveu para 0. FF2 ainda guarda o anterior — mais uma borda para sincronizar.",
  "FF1 resolved to 1. FF2 still holds prior — one more edge to sync.":
    "FF1 resolveu para 1. FF2 ainda guarda o anterior — mais uma borda para sincronizar.",
  "FF1 resolveu para 1. FF2 ainda guarda o anterior — mais uma borda para sincronizar.":
    "FF1 resolveu para 1. FF2 ainda guarda o anterior — mais uma borda para sincronizar.",
  "Sem writeback no RF. O caminho de dados se divide: endereço vs dado de store.":
    "Sem writeback no RF. O caminho de dados se divide: endereço vs dado de store.",
  "Control steers fetch to the target — later pipes pay a redirect / bubble cost.":
    "Controle redireciona a busca para o alvo — pipes depois pagam custo de redirect / bolha.",
  "Sequential fetch — same idea as RV fall-through until a taken branch.":
    "Fetch sequencial — mesma ideia da queda sequencial RV até um branch tomado.",
  "Um ciclo: busca, lê dois regs, ALU, escreve rd. Sem DMEM.":
    "Um ciclo: busca, lê dois regs, ALU, escreve rd. Sem DMEM.",
  "Ciclo único ainda tem cinco trabalhos — só compartilham um clock.":
    "Ciclo único ainda tem cinco trabalhos — só compartilham um clock.",
  "ALU faz o endereço; memória devolve o dado; writeback do RF vem do DMEM.":
    "ALU faz o endereço; memória devolve o dado; writeback do RF vem do DMEM.",
  "Load usa todos os blocos grandes — caminho crítico muitas vezes pela memória.":
    "Load usa todos os blocos grandes — caminho crítico muitas vezes pela memória.",
  "Store é saída lateral — o controle não pode também escrever no banco de regs.":
    "Store é saída lateral — o controle não pode também escrever no banco de regs.",
  "Branch explica o mux de Próx.-PC — raiz do risco de controle antes do pipeline.":
    "Branch explica o mux de Próx.-PC — raiz do risco de controle antes do pipeline.",
  "Controle redireciona o fetch para o alvo — pipes depois pagam custo de redirect / bolha.":
    "Controle redireciona a busca para o alvo — pipes depois pagam custo de redirect / bolha.",
  "Fetch sequencial — mesma ideia do fall-through RV até um branch tomado.":
    "Fetch sequencial — mesma ideia da queda sequencial RV até um branch tomado.",
  "ADD tipo R": "ADD tipo R",
  "NEXT = TGT (taken)": "NEXT = TGT (tomado)",
  "NEXT = TGT (tomado)": "NEXT = TGT (tomado)",
  "NEXT = PC+4 (fall-through)": "NEXT = PC+4 (queda sequencial)",
  "NEXT = PC+4 (queda sequencial)": "NEXT = PC+4 (queda sequencial)",
  "Setup: D stable t_su before rise · Hold: D stable t_h after rise":
    "Setup: D estável t_su antes da subida · Hold: D estável t_h depois da subida",
  Delay: "Atraso",
  Add: "Soma",
  Edge: "Borda",
  Rip: "Ripple",
  Core: "Núcleo",
  Run: "Core",
  Syn: "Path",
  Maj: "Maj",
  Seq: "Seq",
  "1-hot": "1-hot",
  "SR/JK": "SR/JK",
  Shl: "Shl",
  Bits: "Bits",
  "K-map": "K-map",
  Gray: "Gray",
  INVALID: "INVÁLIDO",
  "valid 0": "0 válido",
  "valid 1": "1 válido",
  Majority: "Maioria",
  Volt: "Níveis",
  Levels: "Níveis",
  Ring: "Anel",
  "CMOS inv": "CMOS INV",
  invalid: "inválido",
  "X / mushy": "X / mole",
  "Y = A ∧ ¬Q   (Q ← A on posedge)": "Y = A ∧ ¬Q   (Q ← A na borda de subida)",
  "Yellow → Red. Never two greens — illegal codes avoided.":
    "Amarelo → Vermelho. Nunca dois verdes — códigos ilegais evitados.",
  "0 breaks 101 — back to start.": "0 quebra 101 — volta ao início.",
  "AGU + cache read of [rbx+8].": "AGU + leitura de cache de [rbx+8].",
  "ALU uses load result + rax.": "ALU usa resultado do load + rax.",
  "Another 1; still in 'saw 1'.": "Outro 1; ainda em 'vi 1'.",
  "Branch is why Next-PC is a mux — control hazard root before pipelining.":
    "Branch explica o mux de Próx.-PC — raiz do risco de controle antes do pipeline.",
  "Branch on flags — may fuse with cmp on some cores.":
    "Desvio por flags — pode fundir com cmp em alguns núcleos.",
  "CISC surface ≠ CISC execute when the frontend rewrites to RISC-like µops.":
    "Superfície CISC ≠ execução CISC quando o front-end reescreve em µops estilo RISC.",
  "Code refactors are schematic refactors — that's the point of C-CODE.":
    "Refatorar código é refatorar o esquema — esse é o ponto do C-CODE.",
  "Edit code → ports move. Structure is not a separate drawing.":
    "Edite o código → portas se movem. Estrutura não é um desenho separado.",
  "Fast paths into D need delay or a later launch edge.":
    "Caminhos rápidos até D precisam de atraso ou borda de lançamento mais tarde.",
  "First 1 remembered — combo logic alone would forget.":
    "Primeiro 1 lembrado — só lógica combo esqueceria.",
  "Fix: shorter combo, better launch, or slower clock (more period).":
    "Correção: combo mais curta, melhor lançamento ou clock mais lento (mais período).",
  "Flags from rax−0 (or test).": "Flags de rax−0 (ou test).",
  "Green → Yellow. Binary phase advances as state.":
    "Verde → Amarelo. Fase binária avança como estado.",
  "Hold is a short post-edge window, not 'D frozen for the whole high'.":
    "Hold é uma janela curta pós-borda, não 'D congelado o high inteiro'.",
  "ISA shape moves complexity between software, decode, and the branch unit.":
    "Forma da ISA move complexidade entre software, decode e a unidade de branch.",
  "Idle beat · no fire": "Batida ociosa · sem disparo",
  "Idle on 0s.": "Ocioso em 0s.",
  "If the def lists c, a pin appears — even if the body is trivial.":
    "Se a def lista c, aparece um pino — mesmo com corpo trivial.",
  "Integer ALU — one µop when operands are registers.":
    "ALU inteira — um µop quando operandos são registradores.",
  "Load uses every major block — critical path often through memory.":
    "Load usa todos os blocos principais — caminho crítico costuma passar pela memória.",
  "Mealy hit: prev=1, now=0 → Y=1 on the transition.":
    "Acerto Mealy: prev=1, agora=0 → Y=1 na transição.",
  "Memory operands explode into multi-µop sequences — decode cost is real.":
    "Operandos de memória explodem em sequências multi-µop — custo de decode é real.",
  "Pattern 101 complete — state earned the unlock.":
    "Padrão 101 completo — o estado ganhou o unlock.",
  "Posedge is the only legal sample moment in this FF model.":
    "A borda de subida é o único momento legal de amostra neste modelo de FF.",
  "Red → Green. Lamps decode from state bits.":
    "Vermelho → Verde. Lâmpadas decodificam bits de estado.",
  "Remembered 1 (Mealy still Y=0).": "1 lembrado (Mealy ainda Y=0).",
  "Reset.": "Reset.",
  "Saw 10 — one more 1 opens.": "Vi 10 — mais um 1 abre.",
  "Setup asks: is D final *before* the sampling edge?":
    "Setup pergunta: D já é final *antes* da borda de amostra?",
  "Single-cycle still has five jobs — they just share one clock.":
    "Ciclo único ainda tem cinco trabalhos — só compartilham um clock.",
  "Stays unlocked in this toy machine.": "Permanece destravado nesta máquina-brinquedo.",
  "Still high; wait for falling 0.": "Ainda alto; espere o 0 de descida.",
  "Still waiting for leading 1.": "Ainda esperando o 1 inicial.",
  "Store is a side exit — control must not also write the regfile.":
    "Store é saída lateral — controle não deve também escrever o banco de regs.",
  "T=0 hold — Q is memory of previous edges.": "T=0 hold — Q é memória de bordas anteriores.",
  "T=1 · rising edge: Q ← ¬Q (was 0).": "T=1 · borda de subida: Q ← ¬Q (era 0).",
  "T=1 · rising edge: Q ← ¬Q (was 1).": "T=1 · borda de subida: Q ← ¬Q (era 1).",
  "Timing is about the edge neighborhood — not the whole high phase.":
    "Timing é a vizinhança da borda — não a fase high inteira.",
  "invalid / X": "inválido / X",
  LOW: "BAIXO",
  HIGH: "ALTO",
  MID: "MEIO",
  "near VOL": "perto de VOL",
  "mid / suspicious": "meio / suspeito",
  "family-dependent": "depende da família",
  "near rail": "perto do trilho",
  "RF hold (WE=0)": "RF em hold (WE=0)",
  pullup: "pull-up",
  pulldown: "pull-down",
  fight: "confronto",
  off: "off",
  "pMOS up, nMOS down — complementary paths restore full rails (restoring logic).":
    "pMOS em cima, nMOS embaixo — caminhos complementares restauram os trilhos (lógica restauradora).",
  "Vin in the forbidden band — outputs go mushy. Stay outside VIL…VIH for valid levels.":
    "Vin na faixa proibida — saídas ficam moles. Fique fora de VIL…VIH para níveis válidos.",
  "Vin low → pMOS ON, nMOS OFF → pull-up to VDD. Y driven valid 1.":
    "Vin baixo → pMOS ON, nMOS OFF → pull-up a VDD. Y em 1 válido.",
  "Vin high → nMOS ON, pMOS OFF → pull-down to GND. Y driven valid 0.":
    "Vin alto → nMOS ON, pMOS OFF → pull-down a GND. Y em 0 válido.",
  "Both devices partly on near midrail — crowbar / slow edge. Avoid holding Vin here.":
    "Ambos parcialmente ligados perto do meio — crowbar / borda lenta. Evite segurar Vin aqui.",
  "tcd: earliest Y may move (contamination). tpd: latest Y must be valid (propagation).":
    "tcd: mais cedo Y pode mudar (contaminação). tpd: mais tarde Y deve valer (propagação).",
  "Both request — A still wins": "Ambos pedem — A ainda vence",
  "Both 1 — only row that kills NAND": "Ambos 1 — única linha que mata o NAND",
  "Mode toggled — run again": "Modo alternado — rode de novo",
  "Armed at max — next +1 wraps to 0": "Armado no máximo — próximo +1 volta a 0",
  "A rose while Q=0 — Y should pulse": "A subiu com Q=0 — Y deve pulsar",
  "Max nibble — watch Cout": "Nibble no máximo — olhe Cout",
  "Taken — NEXT must equal TGT": "Tomado — NEXT deve igualar TGT",
  "WE=0 · Din ignored — next edge holds Q": "WE=0 · Din ignorado — próxima borda segura Q",
  Posedge: "Borda de subida",
  "<<1 of 11 → Y=10 (zero fill LSB)": "<<1 de 11 → Y=10 (LSB preenchido com 0)",
  "S=0 → Y must follow A (0), ignore B": "S=0 → Y deve seguir A (0), ignore B",
  "Loaded Din on posedge": "Din carregado na borda de subida",
  "Held Q on posedge": "Q seguro na borda de subida",
  "Model answer shown": "Resposta modelo mostrada",
  "Hide model": "Ocultar modelo",
  "0→1 on CLK samples D=1 into Q. After this, Q should ignore D until the next edge.":
    "0→1 no CLK amostra D=1 em Q. Depois disso, Q deve ignorar D até a próxima borda.",
  "2-bit shift mux": "Mux de shift de 2 bits",
  "2-var K-map": "Mapa-K de 2 vars",
  "2:1 Mux": "Mux 2:1",
  "4-bit ripple add": "Soma ripple de 4 bits",
  "ALU bit slice": "Fatia de bit da ALU",
  "ALU makes the address; memory returns data; RF writeback is from DMEM.":
    "A ALU faz o endereço; a memória devolve dados; o writeback do RF vem da DMEM.",
  "ALU select": "Select da ALU",
  "ALU→ALU RAW": "RAW ALU→ALU",
  "AND as a function": "AND como função",
  "Adding en grows the left side of the box. Wires that targeted old pins must be re-aimed.":
    "Adicionar en cresce o lado esquerdo da caixa. Fios que miravam pinos antigos precisam ser reapontados.",
  "Among negatives, larger magnitude is more negative → smaller in IEEE order. Don't sort floats as raw ints.":
    "Entre negativos, maior magnitude é mais negativo → menor na ordem IEEE. Não ordene floats como ints crus.",
  "Args before -> are inputs; tuple after -> are outputs. Names become labels on the block.":
    "Args antes de -> são entradas; a tupla depois de -> são saídas. Nomes viram rótulos no bloco.",
  "Both inputs must be 1": "Ambas as entradas devem ser 1",
  "Branch if equal": "Branch se igual",
  "Branch se igual": "Branch se igual",
  "Store (sw)": "Store (sw)",
  "Load (lw)": "Load (lw)",
  "Branch=1 · ALU=sub/xor · NPC = taken ? TGT : PC+4":
    "Branch=1 · ALU=sub/xor · NPC = tomado ? TGT : PC+4",
  "PC→IMEM→RF→ALU(compare) → NPC mux (PC+4 vs target)":
    "PC→IMEM→RF→ALU(compara) → mux NPC (PC+4 vs alvo)",
  "PC→IMEM→RF→ALU(addr)→DMEM(write rs2)": "PC→IMEM→RF→ALU(end)→DMEM(escreve rs2)",
  "PC→IMEM→RF→ALU(addr)→DMEM→RF(wb)": "PC→IMEM→RF→ALU(end)→DMEM→RF(wb)",
  "Branch mispredict": "Erro de predição de branch",
  "CLK low, D low, Q holds prior. No edge yet.":
    "CLK baixo, D baixo, Q mantém o anterior. Ainda sem borda.",
  "CLK still high, D falls — Q stays 1. Hold already satisfied just after the edge.":
    "CLK ainda alto, D cai — Q fica 1. Hold já satisfeito logo após a borda.",
  "CMOS INV · levels": "CMOS INV · níveis",
  "Clocks don't forgive — timing is an edge neighborhood contract.":
    "Clocks não perdoam — timing é um contrato na vizinhança da borda.",
  "Compare + branch": "Compare + desvio",
  "ADD com memória": "ADD com memória",
  "3 in · 1 out": "3 ent · 1 sai",
  "3 in · 2 out": "3 ent · 2 sai",
  "2 in · 1 out": "2 ent · 1 sai",
  "Control / branch": "Controle / branch",
  "Count the pins": "Conte os pinos",
  "D arrives with margin": "D chega com margem",
  "D moves after capture (legal)": "D muda após captura (legal)",
  "D rose while CLK still 0 — setup budget is being paid early. Good.":
    "D subiu com CLK ainda 0 — o orçamento de setup está sendo pago cedo. Bom.",
  "D snapped too soon after the rise — FF may capture garbage / metastability. Hold fail.":
    "D mudou cedo demais após a subida — o FF pode capturar lixo / metaestabilidade. Falha de hold.",
  "D was still changing into the edge — Q didn't reliably get the new value. Setup fail.":
    "D ainda mudava na borda — Q não recebeu o valor novo com confiança. Falha de setup.",
  "DM cache · 4 lines": "Cache DM · 4 linhas",
  "Datapath reuse — width grows the buses, not the number of OP stories.":
    "Reuso de caminho de dados — a largura cresce os barramentos, não o número de histórias de OP.",
  "Equal bits": "Bits iguais",
  "Even on x86, the friendly case collapses to one µop — complexity hides in the other forms.":
    "Mesmo em x86, o caso amigável colapsa para um µop — a complexidade esconde nas outras formas.",
  "Forwarding isn't magic — some producer→consumer gaps are structural.":
    "Encaminhamento não é mágica — alguns gaps produtor→consumidor são estruturais.",
  "Full adder": "Somador completo",
  "Gate delay · NOT": "Atraso de porta · NOT",
  "Greater than": "Maior que",
  "Half adder": "Meio-somador",
  "Hazards add. CPI = 1 + stalls/insts — performance is a first-class digital outcome.":
    "Riscos somam. CPI = 1 + pausas/insts — desempenho é resultado digital de primeira classe.",
  "Hold violation": "Violação de hold",
  "IEEE compare · fields": "Compare IEEE · campos",
  "IEEE: +0 and −0 compare equal (==), but bit patterns differ (sign). totalOrder can still distinguish.":
    "IEEE: +0 e −0 comparam iguais (==), mas os padrões de bits diferem (sinal). totalOrder ainda distingue.",
  "Ideal pipe": "Pipe ideal",
  "If 1/5 of insts are load-use needing one bubble, stalls ≈ 20 on 100 insts.":
    "Se 1/5 das insts são load-use com uma bolha, pausas ≈ 20 em 100 insts.",
  "Inf: exp all-1s, frac=0. +∞ is greater than all finites; −∞ less. Still not a raw int sort.":
    "Inf: exp todos-1, frac=0. +∞ é maior que todos os finitos; −∞ menor. Ainda não é ordenação de int cru.",
  "Integer/sign-magnitude bit compare can rank −1 above +1. IEEE compare uses signed magnitude of fields — negatives are less.":
    "Comparar bits inteiro/sinal-magnitude pode colocar −1 acima de +1. IEEE usa magnitude com sinal dos campos — negativos são menores.",
  "JK next-state": "Próximo estado JK",
  "Load word": "Load word (LW)",
  "Load-use": "Load-use",
  "Load-use + branches": "Load-use + branches",
  "Load-use every 5th": "Load-use a cada 5ª",
  "Majority · PLA SOP": "Maioria · PLA SOP",
  "Mem-src ADD": "ADD com memória",
  "bne x1, x0, L  (compare-and-branch fused in the ISA)":
    "bne x1, x0, L  (compare-e-desvio fundidos na ISA)",
  "ld + add  (two explicit RV ops; programmer names the split)":
    "ld + add  (duas ops RV explícitas; o asm nomeia a divisão)",
  "add x1, x1, x2  (fixed 32-bit, single simple op)":
    "add x1, x1, x2  (32 bits fixos, uma op simples)",
  "Mispredict penalty × rate dominates control CPI. 8×3=24 extra cycles here.":
    "Penalidade de erro de predição × taxa domina o CPI de controle. 8×3=24 ciclos extras aqui.",
  "NAND · De Morgan": "NAND · De Morgan",
  "NOR SR latch": "Latch SR NOR",
  "NaN: exp all-1s, frac≠0. Comparisons are unordered — (NaN < x) is false and (NaN == x) is false.":
    "NaN: exp todos-1, frac≠0. Comparações são não-ordenadas — (NaN < x) é falso e (NaN == x) é falso.",
  "No RF writeback. Data path splits: address vs store data.":
    "Sem writeback no RF. O caminho de dados se divide: endereço vs dado de store.",
  "No hazards → CPI ≈ 1.0 once the pipe is full (ignore fill/drain).":
    "Sem riscos → CPI ≈ 1.0 com o pipe cheio (ignore enchimento/esvaziamento).",
  "OP selects the lane": "OP escolhe a faixa",
  "One beat: fetch, read two regs, ALU, write rd. No DMEM.":
    "Um ciclo: busca, ler dois regs, ALU, escrever rd. Sem DMEM.",
  "One x86 instruction became load→add. Variable forms force decode/rename work RV pays in the asm.":
    "Uma instrução x86 virou load→add. Formas variáveis forçam decode/rename; RV paga isso no asm.",
  "One-hot mutex": "Mutex one-hot",
  "Pipe hazard": "Risco de pipe",
  "Predict first": "Preveja primeiro",
  "Priority encode · A>B": "Encode de prioridade · A>B",
  "Quiet before arm": "Quieto antes de armar",
  "R-type ADD": "ADD tipo-R",
  "ROM · 2→1 LUT": "ROM · LUT 2→1",
  "RV opcode lanes": "Faixas de opcode RV",
  "RV toy · decode & PC": "Brinquedo RV · decode e PC",
  "Ready/valid link": "Elo ready/valid",
  "Refactor pins": "Refatore pinos",
  "Reg-reg ADD": "ADD reg-reg",
  "Rising edge captures": "Borda de subida captura",
  "Rising-edge pulse": "Pulso de borda de subida",
  "Same RF+ALU compare as datapath; control steers fetch for the *next* beat.":
    "Mesmo compare RF+ALU do caminho de dados; o controle direciona a busca do *próximo* ciclo.",
  "Mesmo compare RF+ALU do caminho de dados; o controle direciona a busca do *próximo* ciclo.":
    "Mesmo compare RF+ALU do caminho de dados; o controle direciona a busca do *próximo* ciclo.",
  "Mesmo compare RF+ALU do caminho de dados; o controle dirige a busca do *próximo* ciclo.":
    "Mesmo compare RF+ALU do caminho de dados; o controle direciona a busca do *próximo* ciclo.",
  "Setup violation": "Violação de setup",
  "Store word": "Store word (SW)",
  "Structure first": "Estrutura primeiro",
  "Sum is XOR, carry is AND": "Soma é XOR, vai-um é AND",
  "The signature is the pinout. Body is the combinational rule — no hand-drawn AND required.":
    "A assinatura é o pinout. O corpo é a regra combinacional — sem AND desenhado à mão.",
  "Timing contract": "Contrato de timing",
  "Traffic phases · Q→lamps": "Fases de tráfego · Q→lâmpadas",
  "Two-flop sync": "Sincronizador de dois flops",
  "Write-enable bit": "Bit com habilitação de escrita",
  "x86 splits flag write and redirect; RV often folds compare into the branch opcode.":
    "x86 separa escrita de flags e redirect; RV muitas vezes dobra o compare no opcode de branch.",
  "FSM reset": "FSM resetada",
  "A flipped - watch tcd then tpd": "A alternado — veja tcd depois tpd",
  "TTL-like thresholds": "Limiares estilo TTL",
  "CMOS 5V thresholds": "Limiares CMOS 5V",
  "Legal one-hot walk": "Caminhada one-hot legal",
  "Multi-hot bug": "Bug multi-hot",
  "Next traffic phase": "Próxima fase de tráfego",
  "Illegal S=R=1": "Ilegal S=R=1",
  "J=K=1 toggle armed": "J=K=1 toggle armado",
  "Loaded A XOR B LUT": "LUT A XOR B carregada",
  "Seeded one-hot 100": "One-hot 100 semeado",
  "Counter reset": "Contador resetado",
  "Rise pulse then Q←A": "Pulso de subida depois Q←A",
  "Sampled A into Q": "A amostrado em Q",
  "Edge detector reset": "Detector de borda resetado",

  Fix: "Correção",

  "(no expect)": "(sem expect)",

  "(sem expect)": "(sem expect)",

  "Sem riscos → CPI ≈ 1.0 com o pipe cheio (ignore enchimento/esvaziamento).":
    "Sem riscos → CPI ≈ 1.0 com o pipe cheio (ignore enchimento/esvaziamento).",

  "Se 1/5 das insts são load-use com uma bolha, pausas ≈ 20 em 100 insts.":
    "Se 1/5 das insts são load-use com uma bolha, pausas ≈ 20 em 100 insts.",

  "Riscos somam. CPI = 1 + pausas/insts — desempenho é resultado digital de primeira classe.":
    "Riscos somam. CPI = 1 + pausas/insts — desempenho é resultado digital de primeira classe.",

  "Branch explains the Next-PC mux — control hazard root before pipelining.":
    "Branch explica o mux de Próx.-PC — raiz do risco de controle antes do pipeline.",

  "Branch explica o mux de Next-PC — raiz do hazard de controle antes do pipeline.":
    "Branch explica o mux de Próx.-PC — raiz do risco de controle antes do pipeline.",

  "hazard: nenhum": "risco: nenhum",

  "hazard: controle": "risco: controle",

  "hazard: RAW": "risco: RAW",

  "hazard: load-use": "risco: load-use",

  "risco: nenhum": "risco: nenhum",

  "risco: controle": "risco: controle",

  "risco: RAW": "risco: RAW",

  "risco: load-use": "risco: load-use",

  "RAW existe, mas o encaminhamento EX←MEM entrega x1 antes do WB. Sem bolha.":
    "RAW existe, mas o encaminhamento EX←MEM entrega x1 antes do WB. Sem bolha.",

  "RAW exists, but EX←MEM forwarding delivers x1 before WB. No bubble.":
    "RAW existe, mas o encaminhamento EX←MEM entrega x1 antes do WB. Sem bolha.",

  "Mantenha caminhos de encaminhamento; ainda documente a dependência.":
    "Mantenha caminhos de encaminhamento; ainda documente a dependência.",

  "Keep forwarding paths; still document the dependence.":
    "Mantenha caminhos de encaminhamento; ainda documente a dependência.",

  "Sem encaminhamento, sub espera o add chegar ao WB — insira pausas.":
    "Sem encaminhamento, sub espera o add chegar ao WB — insira pausas.",

  "Without forwarding, sub must wait until add reaches WB — insert stalls.":
    "Sem encaminhamento, sub espera o add chegar ao WB — insira pausas.",

  "Ative encaminhamento EX/MEM (ou pausa de scoreboard só quando preciso).":
    "Ative encaminhamento EX/MEM (ou pausa de scoreboard só quando preciso).",

  "Enable EX/MEM forwarding (or scoreboard stall only when needed).":
    "Ative encaminhamento EX/MEM (ou pausa de scoreboard só quando preciso).",

  "Encaminhamento ajuda RAW de ALU, mas o dado do load chega no fim de MEM — ainda uma pausa load-use.":
    "Encaminhamento ajuda RAW de ALU, mas o dado do load chega no fim de MEM — ainda uma pausa load-use.",

  "Forwarding helps ALU RAW, but load data arrives end of MEM — still one load-use stall.":
    "Encaminhamento ajuda RAW de ALU, mas o dado do load chega no fim de MEM — ainda uma pausa load-use.",

  "Sem encaminhamento: load-use espera mais. Interlock de hardware insere bolhas.":
    "Sem encaminhamento: load-use espera mais. Interlock de hardware insere bolhas.",

  "No forwarding: load-use waits longer. Hardware interlock inserts bubbles.":
    "Sem encaminhamento: load-use espera mais. Interlock de hardware insere bolhas.",

  "Adicione encaminhamento e detecção de risco load-use (interlock).":
    "Adicione encaminhamento e detecção de risco load-use (interlock).",

  "Add forwarding and a load-use hazard detect (interlock).":
    "Adicione encaminhamento e detecção de risco load-use (interlock).",

  "Por que um load seguido de uso dependente pode forçar bolha mesmo com forwarding?":
    "Por que um load seguido de uso dependente pode forçar bolha mesmo com encaminhamento?",

  "Stall/bolha ou agende em volta": "Pausa/bolha ou agende em volta",

  "O dado do load só fica disponível no fim de MEM. A próxima instrução precisa dele em EX um ciclo antes do que o encaminhamento MEM→EX consegue entregar nesse par. O interlock insere stall (bolha) para EX esperar o resultado do load.":
    "O dado do load só fica disponível no fim de MEM. A próxima instrução precisa dele em EX um ciclo antes do que o encaminhamento MEM→EX consegue entregar nesse par. O interlock insere pausa (bolha) para EX esperar o resultado do load.",

  "Bit com write-enable": "Bit com habilitação de escrita",

  "Posedge é o único momento legal de amostra neste modelo de FF.":
    "A borda de subida é o único momento legal de amostra neste modelo de FF.",

  "A borda de subida é o único momento legal de amostra neste modelo de FF.":
    "A borda de subida é o único momento legal de amostra neste modelo de FF.",

  "Anel: um token circula a cada posedge — semeie 100 e ande.":
    "Anel: um token circula a cada borda de subida — semeie 100 e ande.",

  "Fetch sequencial — mesma ideia da queda sequencial RV até um branch tomado.":
    "Fetch sequencial — mesma ideia da queda sequencial RV até um branch tomado.",

  "Reúso do caminho de dados — a largura cresce os barramentos, não o número de histórias de OP.":
    "Reúso do caminho de dados — a largura cresce os barramentos, não o número de histórias de OP.",

  "S=A XOR B XOR Cin · Cout=maioria(A,B,Cin)": "S=A XOR B XOR Cin · Cout=maioria(A,B,Cin)",

  "Y = A⊕B · Cout = A∧B (faixa meio-somador)": "Y = A⊕B · Cout = A∧B (faixa meio-somador)",

  "Erro de predição de branch": "Erro de predição de branch",

  "Penalidade de erro de predição × taxa domina o CPI de controle. 8×3=24 ciclos extras aqui.":
    "Penalidade de erro de predição × taxa domina o CPI de controle. 8×3=24 ciclos extras aqui.",

  "A shared bus needs enable discipline — name Z vs fight on Living Device.":
    "Um barramento compartilhado precisa de disciplina de enable — nomeie Z vs briga no Dispositivo Vivo.",
  "Law: tri-state enable drives 0/1; disabled floats Z — two drivers fight as X on Living Device.":
    "Lei: enable tri-state dirige 0/1; desligado flutua Z — dois drivers brigam como X no Dispositivo Vivo.",
  "Law: tri-state and bus enable are composition contracts on Living Device lamps.":
    "Lei: tri-state e enable de barramento são contratos de composição nas lâmpadas do Dispositivo Vivo.",
  "Disabled → Z (silence). Two opposite enables → X (fight/contention) · Living Device.":
    "Desligado → Z (silêncio). Dois enables opostos → X (briga/contenção) · Dispositivo Vivo.",
  "When EN=0 on a tri-state driver, what four-state value is Y? If two enabled drivers drive opposite levels on one net, what do you read and why? Name enable discipline as a composition contract on Living Device buses.":
    "Com EN=0 num driver tri-state, qual valor de quatro estados é Y? Se dois drivers habilitados dirigem níveis opostos num net, o que você lê e por quê? Nomeie disciplina de enable como contrato de composição em barramentos no Dispositivo Vivo.",
  "Multi-drop open-drain needs a pull-up — name the idle and driven lows on Living Device.":
    "Open-drain multi-drop precisa de pull-up — nomeie o idle e os lows dirigidos no Dispositivo Vivo.",
  "Law: open-drain/open-collector sinks 0; idle needs pull-up to 1 — wired-AND on Living Device.":
    "Lei: open-drain/open-collector afunda 0; idle precisa de pull-up em 1 — wired-AND no Dispositivo Vivo.",
  "Law: open-drain + pull-up is shared-line composition on Living Device.":
    "Lei: open-drain + pull-up é composição de linha compartilhada no Dispositivo Vivo.",
  "Idle = pull-up 1. Any sink forces 0 — wired-AND · Living Device.":
    "Idle = pull-up 1. Qualquer sink força 0 — wired-AND · Dispositivo Vivo.",
  "An open-drain/open-collector line idles high through a pull-up. What level when no device sinks? What level when any device sinks 0? Name wired-AND / 0-dominates as shared-line composition on Living Device.":
    "Uma linha open-drain/open-collector fica idle em alto por pull-up. Qual nível quando ninguém afunda? Qual nível quando qualquer dispositivo afunda 0? Nomeie wired-AND / 0-domina como composição de linha compartilhada no Dispositivo Vivo.",
  "A momentary 0 while the function should stay 1 — name the static-1 hazard on Living Device.":
    "Um 0 momentâneo enquanto a função deveria ficar 1 — nomeie o hazard static-1 no Dispositivo Vivo.",
  "Law: static-1 hazard is a momentary 0 during input change while F should stay 1 — cover consensus on Living Device.":
    "Lei: hazard static-1 é um 0 momentâneo na troca de entrada enquanto F deveria ficar 1 — consenso de cover no Dispositivo Vivo.",
  "Law: static-1 and dynamic hazards are real on Living Device even when the truth table is right.":
    "Lei: hazards static-1 e dinâmico são reais no Dispositivo Vivo mesmo com tabela-verdade certa.",
  "Same steady 1, brief 0 while covers hand off — add consensus term (e.g. B·C) · Living Device.":
    "Mesmo 1 estável, 0 breve na passagem de covers — adicione termo de consenso (ex.: B·C) · Dispositivo Vivo.",
  "What is a static-1 hazard? Give a two-product SOP (e.g. F=A·B + A'·C) that can glitch 1→0→1 when one input changes while F should stay 1, and name the consensus/cover term that removes it. Living Device fabric stays honest — lamps still decide after you rebuild.":
    "O que é um hazard static-1? Dê um SOP de dois produtos (ex.: F=A·B + A'·C) que pode glitchar 1→0→1 quando uma entrada muda enquanto F deveria ficar 1, e nomeie o termo de consenso/cover que remove. O tecido do Dispositivo Vivo fica honesto — lâmpadas ainda decidem depois de reconstruir.",
  "A momentary 1 while the function should stay 0 — name the static-0 hazard on Living Device.":
    "Um 1 momentâneo enquanto a função deveria ficar 0 — nomeie o hazard static-0 no Dispositivo Vivo.",
  "Law: static-0 hazard is a momentary 1 during input change while F should stay 0 — dual of static-1 on Living Device.":
    "Lei: hazard static-0 é um 1 momentâneo na troca de entrada enquanto F deveria ficar 0 — dual do static-1 no Dispositivo Vivo.",
  "Law: static-0 hazards are the dual cover problem on Living Device lamps.":
    "Lei: hazards static-0 são o problema dual de cobertura nas lâmpadas do Dispositivo Vivo.",
  "Steady 0, brief 1 while product/sum terms hand off — dual cover · Living Device.":
    "0 estável, 1 breve na passagem de termos produto/soma — cobertura dual · Dispositivo Vivo.",
  "What is a static-0 hazard? How is it dual to static-1 (POS vs SOP)? Name the dual consensus intuition that removes a momentary 1 while F should stay 0. Living Device fabric stays honest — rebuild on lamps after the closed-tool desk.":
    "O que é um hazard static-0? Como é dual do static-1 (POS vs SOP)? Nomeie a intuição de consenso dual que remove um 1 momentâneo enquanto F deveria ficar 0. O tecido do Dispositivo Vivo fica honesto — reconstrua nas lâmpadas após a mesa fechada.",
  "A 0→1→0 blip while F should stay 0 — name the dynamic hazard on Living Device.":
    "Um blip 0→1→0 enquanto F deveria ficar 0 — nomeie o hazard dinâmico no Dispositivo Vivo.",
  "Law: dynamic hazard is a momentary opposite pulse during multi-input change while F should stay steady on Living Device.":
    "Lei: hazard dinâmico é um pulso oposto momentâneo na troca multi-entrada enquanto F deveria ficar estável no Dispositivo Vivo.",
  "Law: dynamic hazards ride multi-path timing even when static covers look fine on Living Device.":
    "Lei: hazards dinâmicos vêm de timing multi-caminho mesmo quando covers estáticos parecem fine no Dispositivo Vivo.",
  "Steady F, opposite pulse from multi-path timing races · Living Device.":
    "F estável, pulso oposto por corridas multi-caminho · Dispositivo Vivo.",
  "What is a dynamic hazard? How does it differ from static-1/static-0? Give multi-path intuition for a 0→1→0 (or 1→0→1) blip while the steady function is constant — path races, not a wrong truth table. Living Device still decides after electives.":
    "O que é um hazard dinâmico? Como difere de static-1/static-0? Dê intuição multi-caminho para um blip 0→1→0 (ou 1→0→1) enquanto a função estável é constante — corrida de caminhos, não tabela errada. O Dispositivo Vivo ainda decide depois das eletivas.",
  "Outputs that depend on input+state vs state-only — name Mealy vs Moore on Living Device.":
    "Saídas que dependem de entrada+estado vs só estado — nomeie Mealy vs Moore no Dispositivo Vivo.",
  "Law: Mealy Y=f(state,input); Moore Y=f(state) — timing and glitch tradeoffs on Living Device.":
    "Lei: Mealy Y=f(estado,entrada); Moore Y=f(estado) — tradeoffs de timing e glitch no Dispositivo Vivo.",
  "Law: Mealy vs Moore is an output-timing contract on Living Device FSMs.":
    "Lei: Mealy vs Moore é contrato de timing de saída em FSMs no Dispositivo Vivo.",
  "Mealy same-cycle with input; Moore waits state update — output-timing contract · Living Device.":
    "Mealy no mesmo ciclo da entrada; Moore espera atualização de estado — contrato de timing de saída · Dispositivo Vivo.",
  "Define Mealy vs Moore outputs: Y=f(state,input) vs Y=f(state). Which can change in the same cycle as an input change? Name one glitch/timing reason to prefer Moore on a Living Device FSM, and when Mealy still wins latency.":
    "Defina saídas Mealy vs Moore: Y=f(estado,entrada) vs Y=f(estado). Qual pode mudar no mesmo ciclo que a entrada? Dê um motivo de glitch/timing para preferir Moore numa FSM no Dispositivo Vivo, e quando Mealy ainda ganha latência.",
  "Valid high/low is a contract — name noise margins and fanout load on Living Device.":
    "Alto/baixo válido é contrato — nomeie margens de ruído e carga de fanout no Dispositivo Vivo.",
  "Law: noise margins (VOH−VIH, VIL−VOL) and fanout limit legal composition on Living Device.":
    "Lei: margens de ruído (VOH−VIH, VIL−VOL) e fanout limitam composição legal no Dispositivo Vivo.",
  "Law: noise margin and fanout decide whether modules may connect on Living Device.":
    "Lei: margem de ruído e fanout decidem se módulos podem conectar no Dispositivo Vivo.",
  "NMH=VOH−VIH, NML=VIL−VOL. Fanout loads the driver · Living Device.":
    "NMH=VOH−VIH, NML=VIL−VOL. Fanout carrega o driver · Dispositivo Vivo.",
  "Define noise margins NMH and NML using VOH/VIH/VIL/VOL. What does fanout mean for a gate output, and why can legal levels still fail composition under load on Living Device?":
    "Defina margens de ruído NMH e NML com VOH/VIH/VIL/VOL. O que fanout significa para a saída de uma porta, e por que níveis legais ainda podem falhar composição sob carga no Dispositivo Vivo?",
  "Mispredicts cost bubbles — name why predictors attack control hazard on Living Device.":
    "Mispredicts custam bolhas — nomeie por que preditores atacam hazard de controle no Dispositivo Vivo.",
  "Law: branch predictors cut control-hazard CPI; mispredict still pays a bubble on Living Device.":
    "Lei: preditores de desvio cortam CPI de hazard de controle; mispredict ainda paga bolha no Dispositivo Vivo.",
  "Law: prediction is control-hazard depth, not magic IPC on Living Device.":
    "Lei: predição é profundidade de hazard de controle, não IPC mágico no Dispositivo Vivo.",
  "Correct predict → fewer bubbles; mispredict → redirect + flush cost · Living Device.":
    "Acerto → menos bolhas; mispredict → redirect + custo de flush · Dispositivo Vivo.",
  "Why do control hazards stall or flush a pipeline? How does a branch predictor reduce average CPI, and what do you still pay on a mispredict (redirect + bubble/flush)? Name why prediction is control-hazard depth — not magic IPC — on Living Device.":
    "Por que hazards de controle stallam ou flusham um pipeline? Como um preditor de desvio reduz o CPI médio, e o que você ainda paga num mispredict (redirect + bolha/flush)? Nomeie por que predição é profundidade de hazard de controle — não IPC mágico — no Dispositivo Vivo.",
};

function withCoachFaceLiving(text: string, locale: LocaleId): string {
  // Skip tiny tokens / labels — only teaching sentences.
  if (text.length < 28) return text;
  if (
    /^(reset|armed|sampled|pulsed|held|ok|warn|ON|LIG|des|pass|EQ|GT|taken|seq|compose)\b/i.test(
      text.trim(),
    )
  ) {
    return text;
  }
  const closed = /offline|static|Blueprint|esqueleto|sem sim|closed-tool|apagado/i.test(text);
  let out = text;
  if (closed) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(out))
        out = `${out.replace(/[.\s]+$/, "")} · Dispositivo Vivo apagado de propósito`;
    } else if (!/Living Device/i.test(out)) {
      out = `${out.replace(/[.\s]+$/, "")} · Living Device dark on purpose`;
    }
  } else if (locale === "pt-BR") {
    if (!/Dispositivo Vivo/i.test(out)) out = `${out.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
  } else if (!/Living Device/i.test(out)) {
    out = `${out.replace(/[.\s]+$/, "")} · Living Device`;
  }
  // MIT stranger coach: lead long teaching faces with Law:/Lei: once.
  if (out.length >= 40 && !/^(Law:|Lei:)/.test(out.trim())) {
    const teach =
      /Living Device|Dispositivo Vivo|hazard|setup|hold|mux|ALU|CMOS|NAND|NOR|De Morgan|one-hot|Gray|Mealy|Moore|pipeline|forward|stall|CPI|clk|edge|truth|predict|metastab|fanout|tri-state|open-drain|AMAT|handshake|valid|ready|X=|Z=|µop|decode|branch/i.test(
        out,
      );
    if (teach) {
      out = locale === "pt-BR" ? `Lei: ${out}` : `Law: ${out}`;
    }
  }
  return out;
}

export function localizeCoachFace(
  text: string | null | undefined,
  locale: LocaleId = "en",
): string {
  if (!text) return "";
  let out = text;
  if (locale !== "en") {
    if (PT[text]) out = PT[text]!;
    else {
      const wrote = /^wrote slot (\d+)$/i.exec(text.trim());
      if (wrote) out = `escreveu slot ${wrote[1]}`;
    }
  }
  return withCoachFaceLiving(out, locale);
}

export function coachFaceHasPt(text: string): boolean {
  return Object.prototype.hasOwnProperty.call(PT, text);
}

/** All EN keys shipped in the overlay (contract coverage). */
export const COACH_FACE_PT_KEYS = Object.keys(PT);
