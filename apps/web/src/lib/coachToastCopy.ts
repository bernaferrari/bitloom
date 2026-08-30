/** Locale overlays for coach/toast teaching strings embedded in the studio. */
import type { LocaleId } from "./i18n";
import { teachingCopy } from "./presentationCopy";

const PT: Record<string, string> = {
  "Blank Living Device": "Placa em branco",
  "Blank Living Device · Living Device": "Placa em branco",
  "Place parts or use the seed skeleton on the Living Device Living Device.":
    "Coloque peças ou use o esqueleto inicial na placa.",
  "Stall tax — place OR: EXTRA = LU ∨ BR · Living Device":
    "Imposto de stall — coloque OR: EXTRA = LU ∨ BR · Dispositivo Vivo",
  "Writeback mux — place MUX2: WD = MEMTOREG ? MEM : ALU · Living Device":
    "Mux de writeback — coloque MUX2: WD = MEMTOREG ? MEM : ALU · Dispositivo Vivo",
  "OR cover — place OR: Y = A ∨ B (off only at 00) · Living Device":
    "Cobertura OR — coloque OR: Y = A ∨ B (apagado só em 00) · Dispositivo Vivo",
  "Two-flop sync — place 2× REGISTER: ASYNC→S1→SYNC on shared CLK · Living Device":
    "Sync de dois flops — coloque 2× REGISTER: ASYNC→S1→SYNC no CLK compartilhado · Dispositivo Vivo",
  "Cache tag hit — place AND: HIT = TAG_EQ ∧ VALID · Living Device":
    "Hit de tag de cache — coloque AND: HIT = TAG_EQ ∧ VALID · Dispositivo Vivo",
  "Ready/valid — place AND: FIRE = VALID ∧ READY · Living Device":
    "Ready/valid — coloque AND: FIRE = VALID ∧ READY · Dispositivo Vivo",
  "Load-use stall — place AND: BUBBLE = LOAD ∧ USE · Living Device":
    "Stall load-use — coloque AND: BUBBLE = LOAD ∧ USE · Dispositivo Vivo",
  "Forward mux — place MUX2: Y = FWD ? EX : RF · Living Device":
    "Mux de forward — coloque MUX2: Y = FWD ? EX : RF · Dispositivo Vivo",
  "Sandbox is open on Living Device. First light teaches predict → build → test — start there before free-building machines.":
    "área livre aberta no Dispositivo Vivo. First light ensina prever → montar → testar — comece ali antes de montar máquinas livres.",
  "Build anything on Living Device. When you want the MIT-style loop, start Gate-1 with First light.":
    "Monte o que quiser no Dispositivo Vivo. Quando quiser o loop estilo MIT, comece Gate-1 com First light.",
  "Build machines freely, open electives, or re-run any lab on Living Device. Mission rail is optional now.":
    "Monte máquinas livremente, abra eletivas ou refaça labs no Dispositivo Vivo. O trilho da Missão agora é opcional.",
  "Spine cleared — sandbox open · Living Device free build":
    "Eixo limpo — área livre aberta · construção livre no Dispositivo Vivo",
  "Full-adder lab — place XOR/AND/OR network for Sum & Cout LEDs, then lock prediction · Living Device":
    "Lab somador completo — monte XOR/AND/OR para LEDs Sum e Cout, depois trave a previsão · Dispositivo Vivo",
  "Full-adder lab — place XOR/AND/OR network for Sum & Cout LEDs, then lock prediction":
    "Lab somador completo — monte XOR/AND/OR para LEDs Sum e Cout, depois trave a previsão · Dispositivo Vivo",
  "Half-adder lab — place XOR→Sum LED and AND→Carry LED, then lock prediction · Living Device":
    "Lab meio-somador — coloque XOR→LED Sum e AND→LED Carry, depois trave a previsão · Dispositivo Vivo",
  "Half-adder lab — place XOR→Sum LED and AND→Carry LED, then lock prediction":
    "Lab meio-somador — coloque XOR→LED Sum e AND→LED Carry, depois trave a previsão · Dispositivo Vivo",
  "Equality lab — place XNOR (or XOR→NOT), wire A·B → LED Y, lock prediction · Living Device":
    "Lab igualdade — coloque XNOR (ou XOR→NOT), ligue A·B → LED Y, trave a previsão · Dispositivo Vivo",
  "Equality lab — place XNOR (or XOR→NOT), wire A·B → LED Y, lock prediction":
    "Lab igualdade — coloque XNOR (ou XOR→NOT), ligue A·B → LED Y, trave a previsão · Dispositivo Vivo",
  "Mux lab — place 2:1 MUX, wire A/B/S → LED Y, then lock prediction · Living Device":
    "Lab mux — coloque MUX 2:1, ligue A/B/S → LED Y, depois trave a previsão · Dispositivo Vivo",
  "Mux lab — place 2:1 MUX, wire A/B/S → LED Y, then lock prediction":
    "Lab mux — coloque MUX 2:1, ligue A/B/S → LED Y, depois trave a previsão · Dispositivo Vivo",
  "OR playground — place OR from Gates, wire A+B → LED Y · Living Device":
    "área livre OR — coloque OR em Portas, ligue A+B → LED Y · Dispositivo Vivo",
  "OR playground — place OR from Gates, wire A+B → LED Y":
    "área livre OR — coloque OR em Portas, ligue A+B → LED Y · Dispositivo Vivo",
  "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction · Living Device":
    "Lab AND — coloque AND em Portas, ligue A·B → LED Y, depois trave a previsão · Dispositivo Vivo",
  "AND lab — place AND from Gates, wire A·B → LED Y, then lock prediction":
    "Lab AND — coloque AND em Portas, ligue A·B → LED Y, depois trave a previsão · Dispositivo Vivo",
  " · predict before run": " · preveja antes de rodar",
  " · Why? disabled": " · Por quê? desativado",
  "4-bit ALU written — testing… · Living Device":
    "ALU 4 bits escrita — testando… · Dispositivo Vivo",
  "4-bit ALU written — testing…": "ALU 4 bits escrita — testando… · Dispositivo Vivo",
  "4-bit counter — place 4×REGISTER + NOT/XOR/AND chain on shared CLK · Living Device":
    "Contador 4 bits — coloque 4×REGISTRADOR + cadeia NOT/XOR/AND no CLK compartilhado · Dispositivo Vivo",
  "4-bit counter — place 4×REGISTER + NOT/XOR/AND chain on shared CLK":
    "Contador 4 bits — coloque 4×REGISTRADOR + cadeia NOT/XOR/AND no CLK compartilhado · Dispositivo Vivo",
  "4-bit ripple written — testing… · Living Device":
    "Ripple 4 bits escrito — testando… · Dispositivo Vivo",
  "4-bit ripple written — testing…": "Ripple 4 bits escrito — testando… · Dispositivo Vivo",
  "8-bit ALU written — testing… · Living Device":
    "ALU 8 bits escrita — testando… · Dispositivo Vivo",
  "8-bit ALU written — testing…": "ALU 8 bits escrita — testando… · Dispositivo Vivo",
  "A,B → XOR → NOT → Y. Equal bits light Y on Living Device.":
    "A,B → XOR → NOT → Y. Bits iguais acendem Y no Dispositivo Vivo.",
  "A,B → XOR → NOT → Y. Equal bits light Y.":
    "A,B → XOR → NOT → Y. Bits iguais acendem Y no Dispositivo Vivo.",
  "add-w4 — edit CODE stub to implement the width equation · Living Device":
    "Soma 4 bits — edite o stub CODE para implementar a equação de largura · Dispositivo Vivo",
  "add-w4 — edit CODE stub to implement the width equation":
    "Soma 4 bits — edite o stub CODE para implementar a equação de largura · Dispositivo Vivo",
  "Add2 — edit CODE (or gates): A1A0+B1B0 → S1S0, Cout · Living Device":
    "Soma 2 bits — edite CODE (ou portas): A1A0+B1B0 → S1S0, Cout · Dispositivo Vivo",
  "Add2 — edit CODE (or gates): A1A0+B1B0 → S1S0, Cout":
    "Soma 2 bits — edite CODE (ou portas): A1A0+B1B0 → S1S0, Cout · Dispositivo Vivo",
  "ALU bit — place XOR + MUX2: Y = OP? B : (A⊕B) · Living Device":
    "Bit ALU — coloque XOR + MUX2: Y = OP? B : (A⊕B) · Dispositivo Vivo",
  "ALU bit — place XOR + MUX2: Y = OP? B : (A⊕B)":
    "Bit ALU — coloque XOR + MUX2: Y = OP? B : (A⊕B) · Dispositivo Vivo",
  "ALU OR path — place XOR+OR+MUX2: Y = OP ? (A∨B) : (A⊕B) · Living Device":
    "Caminho OR da ALU — coloque XOR+OR+MUX2: Y = OP ? (A∨B) : (A⊕B) · Dispositivo Vivo",
  "ALU OR path — place XOR+OR+MUX2: Y = OP ? (A∨B) : (A⊕B)":
    "Caminho OR da ALU — coloque XOR+OR+MUX2: Y = OP ? (A∨B) : (A⊕B) · Dispositivo Vivo",
  "alu-w4 — edit CODE stub to implement the width equation · Living Device":
    "ALU 4 bits — edite o stub CODE para implementar a equação de largura · Dispositivo Vivo",
  "alu-w4 — edit CODE stub to implement the width equation":
    "ALU 4 bits — edite o stub CODE para implementar a equação de largura · Dispositivo Vivo",
  "alu-w8 — edit CODE stub to implement the width equation · Living Device":
    "ALU 8 bits — edite o stub CODE para implementar a equação de largura · Dispositivo Vivo",
  "alu-w8 — edit CODE stub to implement the width equation":
    "ALU 8 bits — edite o stub CODE para implementar a equação de largura · Dispositivo Vivo",
  "AND is ready — wire the bridge · Living Device":
    "Ponte AND pronta — ligue os fios · Dispositivo Vivo",
  "AND is ready — wire the bridge": "Ponte AND pronta — ligue os fios · Dispositivo Vivo",
  "AND lab — place AND from Gates, wire A·B → Y, then lock prediction · Living Device":
    "Lab AND — coloque AND em Portas, ligue A·B → Y, depois trave a previsão · Dispositivo Vivo",
  "AND lab — place AND from Gates, wire A·B → Y, then lock prediction":
    "Lab AND — coloque AND em Portas, ligue A·B → Y, depois trave a previsão · Dispositivo Vivo",
  "Arch → Core lab: Run Sum 1..3 until x5=6 (one click runs it) on Living Device.":
    "Arq → Lab central: rode Soma 1..3 até x5=6 (um clique executa) no Dispositivo Vivo.",
  "Arch → Core lab: Run Sum 1..3 until x5=6 (one click runs it).":
    "Arq → Lab central: rode Soma 1..3 até x5=6 (um clique executa) no Dispositivo Vivo.",
  "Blank board · Living Device": "Placa em branco · Dispositivo Vivo",
  "Blank canvas · Living Device": "Placa em branco · Dispositivo Vivo",
  "Blank board": "Placa em branco · Dispositivo Vivo",
  "Blank canvas": "Placa em branco · Dispositivo Vivo",
  "Unknown starter seed: {kind} — blank board · Living Device":
    "Placa inicial desconhecida: {kind} — área em branco · Dispositivo Vivo",
  "Unknown starter seed: {kind} — blank board":
    "Placa inicial desconhecida: {kind} — área em branco · Dispositivo Vivo",
  "Boss living — NAND policy · Living Device": "Chefe ao vivo — política NAND · Dispositivo Vivo",
  "Boss living — NAND policy": "Chefe ao vivo — política NAND · Dispositivo Vivo",
  "Boss static finale · Living Device": "Final estático do chefe · Dispositivo Vivo",
  "Boss static finale": "Final estático do chefe · Dispositivo Vivo",
  "Branch PC — place MUX2: NEXT = TAKEN ? TGT : PC4 · Living Device":
    "Próx.-PC — coloque MUX2: NEXT = TAKEN ? TGT : PC4 · Dispositivo Vivo",
  "Branch PC — place MUX2: NEXT = TAKEN ? TGT : PC4":
    "Próx.-PC — coloque MUX2: NEXT = TAKEN ? TGT : PC4 · Dispositivo Vivo",
  "Build anything. When you want the MIT-style loop, start Gate-1 with First light on Living Device.":
    "Monte o que quiser. Quando quiser o ciclo estilo MIT, comece Gate-1 com Primeira luz no Dispositivo Vivo.",
  "Build anything. When you want the MIT-style loop, start Gate-1 with First light.":
    "Monte o que quiser no Dispositivo Vivo. Quando quiser o loop estilo MIT, comece Gate-1 com First light.",
  "Build full-adder · lock Sum=0 Cout=0 · Living Device":
    "Monte somador completo · trave Soma=0 Cout=0 · Dispositivo Vivo",
  "Build full-adder · lock Sum=0 Cout=0":
    "Monte somador completo · trave Soma=0 Cout=0 · Dispositivo Vivo",
  "Build machines freely, open electives, or re-run any lab. Mission rail is optional now on Living Device.":
    "Monte máquinas livremente, abra eletivas ou refaça qualquer lab. O trilho da Missão agora é opcional no Dispositivo Vivo.",
  "Build machines freely, open electives, or re-run any lab. Mission rail is optional now.":
    "Monte máquinas livremente, abra eletivas ou refaça labs no Dispositivo Vivo. O trilho da Missão agora é opcional.",
  "Build register hold · lock Q=0 · Living Device":
    "Monte retenção de registrador · trave Q=0 · Dispositivo Vivo",
  "Build register hold · lock Q=0": "Monte retenção de registrador · trave Q=0 · Dispositivo Vivo",
  "Build timed NOT · lock Y=1 · Living Device":
    "Monte NOT temporizado · trave Y=1 · Dispositivo Vivo",
  "Build timed NOT · lock Y=1": "Monte NOT temporizado · trave Y=1 · Dispositivo Vivo",
  "Clear a beat, then Advance to the next capsule on Living Device.":
    "Conclua um beat e avance para a próxima cápsula no Dispositivo Vivo.",
  "Clear a beat, then Advance to the next capsule.":
    "Conclua um beat e avance para a próxima cápsula no Dispositivo Vivo.",
  "Clear a Living Device beat, then Advance to the next capsule.":
    "Conclua uma batida do Dispositivo Vivo e avance para a próxima cápsula.",
  "CMOS depth open — pMOS up, nMOS down · Living Device":
    "Profundidade CMOS aberta — pMOS em cima, nMOS embaixo · Dispositivo Vivo",
  "CMOS depth open — pMOS up, nMOS down":
    "Profundidade CMOS aberta — pMOS em cima, nMOS embaixo · Dispositivo Vivo",
  "CMOS inverter path ready — open Design for pMOS/nMOS · Living Device":
    "Caminho do inversor CMOS pronto — abra Desenho para pMOS/nMOS · Dispositivo Vivo",
  "CMOS inverter path ready — open Design for pMOS/nMOS":
    "Caminho do inversor CMOS pronto — abra Desenho para pMOS/nMOS · Dispositivo Vivo",
  "CMOS lab — place NOT, wire A→Y, double-click NOT to open Devices/CMOS · Living Device":
    "Lab CMOS — coloque NOT, ligue A→Y, clique duas vezes no NOT para abrir Dispositivos/CMOS · Dispositivo Vivo",
  "CMOS lab — place NOT, wire A→Y, double-click NOT to open Devices/CMOS":
    "Lab CMOS — coloque NOT, ligue A→Y, clique duas vezes no NOT para abrir Dispositivos/CMOS · Dispositivo Vivo",
  "Code AND — edit block to y = a and b, lock prediction, Test structure · Living Device":
    "Código AND — edite o bloco para y = a and b, trave a previsão, Teste estrutura · Dispositivo Vivo",
  "Code AND — edit block to y = a and b, lock prediction, Test structure":
    "Código AND — edite o bloco para y = a and b, trave a previsão, Teste estrutura · Dispositivo Vivo",
  "Code block stub — write the AND · Living Device":
    "Bloco de código stub — escreva o AND · Dispositivo Vivo",
  "Code block stub — write the AND": "Bloco de código stub — escreva o AND · Dispositivo Vivo",
  "Code body set to y = a and b · Living Device":
    "Corpo do código definido como y = a and b · Dispositivo Vivo",
  "Code body set to y = a and b": "Corpo do código definido como y = a and b · Dispositivo Vivo",
  "Connect A and B into AND, AND out to Y — or one click below on Living Device.":
    "Ligue A e B no AND, saída do AND em Y — ou um clique abaixo no Dispositivo Vivo.",
  "Connect A and B into AND, AND out to Y — or one click below.":
    "Ligue A e B no AND, saída do AND em Y — ou um clique abaixo no Dispositivo Vivo.",
  "Connect A→NOT→Y (pin to pin), or use Wire A→NOT→Y below on Living Device.":
    "Ligue A→NOT→Y (pino a pino), ou use Ligar A→NOT→Y abaixo no Dispositivo Vivo.",
  "Connect A→NOT→Y (pin to pin), or use Wire A→NOT→Y below.":
    "Ligue A→NOT→Y (pino a pino), ou use Ligar A→NOT→Y abaixo no Dispositivo Vivo.",
  "Contract frame clear · Living Device": "Moldura de contrato limpa · Dispositivo Vivo",
  "Contract frame clear": "Moldura de contrato limpa · Dispositivo Vivo",
  "Core lab · open Arch → Run Sum 1..3 until x5=6 · Living Device":
    "Lab central · abra Arq → rode Soma 1..3 até x5=6 · Dispositivo Vivo",
  "Core lab · open Arch → Run Sum 1..3 until x5=6":
    "Lab central · abra Arq → rode Soma 1..3 até x5=6 · Dispositivo Vivo",
  "Core lab — run the sum · Living Device": "Lab central — rode a soma · Dispositivo Vivo",
  "Core lab — run the sum": "Lab central — rode a soma · Dispositivo Vivo",
  "Counter lab — place 2×REGISTER + NOT + XOR for binary up-count on CLK · Living Device":
    "Lab contador — coloque 2×REGISTRADOR + NOT + XOR para contagem binária no CLK · Dispositivo Vivo",
  "Counter lab — place 2×REGISTER + NOT + XOR for binary up-count on CLK":
    "Lab contador — coloque 2×REGISTRADOR + NOT + XOR para contagem binária no CLK · Dispositivo Vivo",
  "CPI defense pass — curriculum spine complete · Living Device":
    "Defesa de CPI ok — eixo do currículo completo · Dispositivo Vivo",
  "CPI defense pass — curriculum spine complete":
    "Defesa de CPI ok — eixo do currículo completo · Dispositivo Vivo",
  "Crystallized · Living Device": "Cristalizado · Dispositivo Vivo",
  Crystallized: "Cristalizado · Dispositivo Vivo",
  "D = T⊕Q into REGISTER, CLK on edge, Q out — or one click below on Living Device.":
    "D = T⊕Q no REGISTRADOR, CLK na borda, Q na saída — ou um clique abaixo no Dispositivo Vivo.",
  "D = T⊕Q into REGISTER, CLK on edge, Q out — or one click below.":
    "D = T⊕Q no REGISTRADOR, CLK na borda, Q na saída — ou um clique abaixo no Dispositivo Vivo.",
  "D and CLK into REGISTER, Q out — holds between edges on Living Device.":
    "D e CLK no REGISTRADOR, Q na saída — segura entre bordas no Dispositivo Vivo.",
  "D and CLK into REGISTER, Q out — holds between edges.":
    "D e CLK no REGISTRADOR, Q na saída — segura entre bordas no Dispositivo Vivo.",
  "Decoder lab — place 2×NOT + 4×AND for Y0..Y3 one-hot · Living Device":
    "Lab decodificador — coloque 2×NOT + 4×AND para Y0..Y3 one-hot · Dispositivo Vivo",
  "Decoder lab — place 2×NOT + 4×AND for Y0..Y3 one-hot":
    "Lab decodificador — coloque 2×NOT + 4×AND para Y0..Y3 one-hot · Dispositivo Vivo",
  "Door needs state — transfer pass · Living Device":
    "Porta precisa de estado — transferência ok · Dispositivo Vivo",
  "Door needs state — transfer pass":
    "Porta precisa de estado — transferência ok · Dispositivo Vivo",
  "Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down) · Living Device":
    "Clique duas vezes na porta NOT → abra a profundidade CMOS (pMOS em cima, nMOS embaixo) · Dispositivo Vivo",
  "Double-click the NOT gate → open CMOS depth (pMOS up, nMOS down)":
    "Clique duas vezes na porta NOT → abra a profundidade CMOS (pMOS em cima, nMOS embaixo) · Dispositivo Vivo",
  "Edge detect — place REGISTER+NOT+AND so Y pulses only on 0→1 of A · Living Device":
    "Detector de borda — coloque REGISTRADOR+NOT+AND para Y pulsar só no 0→1 de A · Dispositivo Vivo",
  "Edge detect — place REGISTER+NOT+AND so Y pulses only on 0→1 of A":
    "Detector de borda — coloque REGISTRADOR+NOT+AND para Y pulsar só no 0→1 de A · Dispositivo Vivo",
  "Equality lab — place XNOR (or XOR→NOT), wire A·B → Y, lock prediction · Living Device":
    "Lab igualdade — coloque XNOR (ou XOR→NOT), ligue A·B → Y e trave a predição · Dispositivo Vivo",
  "Equality lab — place XNOR (or XOR→NOT), wire A·B → Y, lock prediction":
    "Lab igualdade — coloque XNOR (ou XOR→NOT), ligue A·B → Y e trave a predição · Dispositivo Vivo",
  "Fan A/B into XOR→Sum and AND→Carry — or one click below on Living Device.":
    "Espalhe A/B em XOR→Soma e AND→Carry/vai-um — ou um clique abaixo no Dispositivo Vivo.",
  "Fan A/B into XOR→Sum and AND→Carry — or one click below.":
    "Espalhe A/B em XOR→Soma e AND→Carry/vai-um — ou um clique abaixo no Dispositivo Vivo.",
  "Fill K-map notes · submit · Living Device":
    "Preencha notas de K-map · enviar · Dispositivo Vivo",
  "Fill K-map notes · submit": "Preencha notas de K-map · enviar · Dispositivo Vivo",
  "First light — place NOT between A and LED Y, then toggle A · Living Device":
    "Primeira luz — coloque NOT entre A e Y, depois alterne A · Dispositivo Vivo",
  "First light — place NOT between A and LED Y, then toggle A":
    "Primeira luz — coloque NOT entre A e Y, depois alterne A · Dispositivo Vivo",
  "Focus Code block · Living Device": "Focar bloco Code · Dispositivo Vivo",
  "Focus Code block": "Focar bloco Code · Dispositivo Vivo",
  "Full adder — assemble the netlist · Living Device":
    "Somador completo — monte a netlist · Dispositivo Vivo",
  "Full adder — assemble the netlist": "Somador completo — monte a netlist · Dispositivo Vivo",
  "Full-adder lab — place XOR/AND/OR network for Sum & Cout, then lock prediction · Living Device":
    "Lab somador completo — coloque rede XOR/AND/OR para Soma & Cout, depois trave a previsão · Dispositivo Vivo",
  "Full-adder lab — place XOR/AND/OR network for Sum & Cout, then lock prediction":
    "Lab somador completo — coloque rede XOR/AND/OR para Soma & Cout, depois trave a previsão · Dispositivo Vivo",
  "Gate 1 boss living — place NAND (or AND+NOT), wire A·B → Y, lock prediction · Living Device":
    "Chefe vivo Gate 1 — coloque NAND (ou AND+NOT), ligue A·B → Y, trave a previsão · Dispositivo Vivo",
  "Gate 1 boss living — place NAND (or AND+NOT), wire A·B → Y, lock prediction":
    "Chefe vivo Gate 1 — coloque NAND (ou AND+NOT), ligue A·B → Y, trave a previsão · Dispositivo Vivo",
  "Gray2 — place 2×REGISTER + NOT: D0=¬Q1, D1=Q0 on CLK · Living Device":
    "Código Gray 2 bits — coloque 2×REGISTRADOR + NOT: D0=¬Q1, D1=Q0 no CLK · Dispositivo Vivo",
  "Gray2 — place 2×REGISTER + NOT: D0=¬Q1, D1=Q0 on CLK":
    "Código Gray 2 bits — coloque 2×REGISTRADOR + NOT: D0=¬Q1, D1=Q0 no CLK · Dispositivo Vivo",
  "GT flag — place NOT+AND: Y = A AND NOT B · Living Device":
    "Flag GT — coloque NOT+AND: Y = A AND NOT B · Dispositivo Vivo",
  "GT flag — place NOT+AND: Y = A AND NOT B":
    "Flag GT — coloque NOT+AND: Y = A AND NOT B · Dispositivo Vivo",
  "Half-adder lab — place XOR→Sum and AND→Carry, then lock prediction · Living Device":
    "Lab meio-somador — coloque XOR→Soma e AND→Carry/vai-um, depois trave a previsão · Dispositivo Vivo",
  "Half-adder lab — place XOR→Sum and AND→Carry, then lock prediction":
    "Lab meio-somador — coloque XOR→Soma e AND→Carry/vai-um, depois trave a previsão · Dispositivo Vivo",
  "Handshake transfer pass — structure stage clear · Living Device":
    "Transferência handshake ok — estágio structure limpo · Dispositivo Vivo",
  "Handshake transfer pass — structure stage clear":
    "Transferência handshake ok — estágio structure limpo · Dispositivo Vivo",
  "Hazard notes pass — CPI next · Living Device":
    "Notas de risco ok — CPI em seguida · Dispositivo Vivo",
  "Hazard notes pass — CPI next": "Notas de risco ok — CPI em seguida · Dispositivo Vivo",
  "Hit Test structure — green rows mean the bridge holds on Living Device.":
    "Aperte Testar estrutura — linhas verdes significam que a ponte segura no Dispositivo Vivo.",
  "Hit Test structure — green rows mean the bridge holds.":
    "Aperte Testar estrutura — linhas verdes significam que a ponte segura no Dispositivo Vivo.",
  "JK lab — place REGISTER + gates for D=(J∧¬Q)∨(¬K∧Q), wire CLK · Living Device":
    "Lab JK — coloque REGISTRADOR + portas para D=(J∧¬Q)∨(¬K∧Q), ligue CLK · Dispositivo Vivo",
  "JK lab — place REGISTER + gates for D=(J∧¬Q)∨(¬K∧Q), wire CLK":
    "Lab JK — coloque REGISTRADOR + portas para D=(J∧¬Q)∨(¬K∧Q), ligue CLK · Dispositivo Vivo",
  "Live values on · Living Device": "Valores ao vivo ligados · Dispositivo Vivo",
  "Live values on": "Valores ao vivo ligados · Dispositivo Vivo",
  "Lock Y=0 · assemble ALU · Living Device": "Trave Y=0 · monte a ALU · Dispositivo Vivo",
  "Lock Y=0 · assemble ALU": "Trave Y=0 · monte a ALU · Dispositivo Vivo",
  "Locked by curriculum stage · Living Device":
    "Travado pelo estágio do currículo · Dispositivo Vivo",
  "Locked by curriculum stage": "Travado pelo estágio do currículo · Dispositivo Vivo",
  "Mem bit — place NOT+2×AND+OR+REGISTER: D=(WE∧Din)∨(¬WE∧Q) · Living Device":
    "Bit de memória — coloque NOT+2×AND+OR+REGISTRADOR: D=(WE∧Din)∨(¬WE∧Q) · Dispositivo Vivo",
  "Mem bit — place NOT+2×AND+OR+REGISTER: D=(WE∧Din)∨(¬WE∧Q)":
    "Bit de memória — coloque NOT+2×AND+OR+REGISTRADOR: D=(WE∧Din)∨(¬WE∧Q) · Dispositivo Vivo",
  "MUX is ready — wire the lanes · Living Device":
    "Pistas do MUX prontas — ligue os fios · Dispositivo Vivo",
  "MUX is ready — wire the lanes": "Pistas do MUX prontas — ligue os fios · Dispositivo Vivo",
  "Mux lab — place 2:1 MUX, wire A/B/S → Y, then lock prediction · Living Device":
    "Lab mux — coloque MUX 2:1, ligue A/B/S → Y, depois trave a previsão · Dispositivo Vivo",
  "Mux lab — place 2:1 MUX, wire A/B/S → Y, then lock prediction":
    "Lab mux — coloque MUX 2:1, ligue A/B/S → Y, depois trave a previsão · Dispositivo Vivo",
  "No live board — write the transfer answer in Mission (teaching notes available) on Living Device.":
    "Sem placa ao vivo — escreva a resposta de transferência na Missão (notas disponíveis) no Dispositivo Vivo.",
  "No live board — write the transfer answer in Mission (teaching notes available).":
    "Sem placa ao vivo — escreva a resposta de transferência na Missão (notas disponíveis) no Dispositivo Vivo.",
  "NOT is ready — wire the bridge · Living Device":
    "Ponte NOT pronta — ligue os fios · Dispositivo Vivo",
  "NOT is ready — wire the bridge": "Ponte NOT pronta — ligue os fios · Dispositivo Vivo",
  "Offline desktop · Living Device": "Desktop offline · Dispositivo Vivo",
  "Offline desktop": "Desktop offline · Dispositivo Vivo",
  "Open Mission · boss static finale · Living Device":
    "Abrir Missão · final estático do boss · Dispositivo Vivo",
  "Open Quest · boss static finale · Living Device":
    "Abrir Missão · final estático do boss · Dispositivo Vivo",
  "Open Mission · boss static finale": "Abrir Missão · final estático do boss · Dispositivo Vivo",
  "Open Quest · boss static finale": "Abrir Missão · final estático do boss · Dispositivo Vivo",
  "Open Mission · static answer · Living Device":
    "Abrir Missão · resposta estática · Dispositivo Vivo",
  "Open Quest · static answer · Living Device":
    "Abrir Missão · resposta estática · Dispositivo Vivo",
  "Open Mission · static answer": "Abrir Missão · resposta estática · Dispositivo Vivo",
  "Open Quest · static answer": "Abrir Missão · resposta estática · Dispositivo Vivo",
  "Open the silicon under NOT · Living Device":
    "Abra o silício sob o NOT (profundidade CMOS) · Dispositivo Vivo",
  "Open the silicon under NOT": "Abra o silício sob o NOT (profundidade CMOS) · Dispositivo Vivo",
  "OR playground — place OR from Gates, wire A+B → Y · Living Device":
    "Área OR — coloque OR em Portas, ligue A+B → Y · Dispositivo Vivo",
  "OR playground — place OR from Gates, wire A+B → Y":
    "Área OR — coloque OR em Portas, ligue A+B → Y · Dispositivo Vivo",
  "Path synthesis pass · Living Device": "Síntese de caminho ok · Dispositivo Vivo",
  "Path synthesis pass": "Síntese de caminho ok · Dispositivo Vivo",
  "PLA majority — edit CODE: Y = AB + AC + BC (or build gates) · Living Device":
    "Maioria PLA — edite CODE: Y = AB + AC + BC (ou monte portas) · Dispositivo Vivo",
  "PLA majority — edit CODE: Y = AB + AC + BC (or build gates)":
    "Maioria PLA — edite CODE: Y = AB + AC + BC (ou monte portas) · Dispositivo Vivo",
  "Place parts or use the seed skeleton on the Living Device board.":
    "Coloque peças ou use o esqueleto da placa inicial no Dispositivo Vivo.",
  "Place/wire NOT, then open CMOS depth (pMOS pull-up, nMOS pull-down) on Living Device.":
    "Coloque/ligue NOT, depois abra a profundidade CMOS (pMOS pull-up, nMOS pull-down) no Dispositivo Vivo.",
  "Place/wire NOT, then open CMOS depth (pMOS pull-up, nMOS pull-down).":
    "Coloque/ligue NOT, depois abra a profundidade CMOS (pMOS pull-up, nMOS pull-down) no Dispositivo Vivo.",
  "Prediction required before testing — MIT-style commit then verify · Living Device":
    "Predição obrigatória antes de testar — estilo MIT: comprometa e depois verifique · Dispositivo Vivo",
  "Prediction required before testing — MIT-style commit then verify":
    "Predição obrigatória antes de testar — estilo MIT: comprometa e depois verifique · Dispositivo Vivo",
  "Priority enc — place NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B · Living Device":
    "Cod. prioridade — coloque NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B · Dispositivo Vivo",
  "Priority enc — place NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B":
    "Cod. prioridade — coloque NOT+AND+OR: Y1=A, Y0=¬A∧B, V=A∨B · Dispositivo Vivo",
  "Probes only — full bus values hidden · Living Device":
    "Só sondas — valores completos do bus ocultos · Dispositivo Vivo",
  "Probes only — full bus values hidden":
    "Só sondas — valores completos do bus ocultos · Dispositivo Vivo",
  "Properties or one click: set body to y = a and b (I/O already wired) on Living Device.":
    "Propriedades ou um clique: defina o corpo y = a and b (E/S já ligada) no Dispositivo Vivo.",
  "Properties or one click: set body to y = a and b (I/O already wired).":
    "Propriedades ou um clique: defina o corpo y = a and b (E/S já ligada) no Dispositivo Vivo.",
  "Mission rail holds your brief — predict Y before you test on Living Device.":
    "O trilho da Missão guarda o briefing — preveja Y antes de testar no Dispositivo Vivo.",
  "Mission rail holds your brief — predict Y before you test.":
    "O trilho da Missão guarda o briefing — preveja Y antes de testar no Dispositivo Vivo.",
  "Reg-w4 — place 4×REGISTER + MUX tree: SEL1/SEL0 pick slot, WE+CLK write · Living Device":
    "Banco 4 slots — coloque 4×REGISTRADOR + árvore MUX: SEL1/SEL0 escolhe slot, WE+CLK grava · Dispositivo Vivo",
  "Reg-w4 — place 4×REGISTER + MUX tree: SEL1/SEL0 pick slot, WE+CLK write":
    "Banco 4 slots — coloque 4×REGISTRADOR + árvore MUX: SEL1/SEL0 escolhe slot, WE+CLK grava · Dispositivo Vivo",
  "Regfile2 — place 2×REGISTER + decode/hold-mux: write SEL slot, read Q · Living Device":
    "Banco de regs 2 — coloque 2×REGISTRADOR + decode/hold-mux: grave slot SEL, leia Q · Dispositivo Vivo",
  "Regfile2 — place 2×REGISTER + decode/hold-mux: write SEL slot, read Q":
    "Banco de regs 2 — coloque 2×REGISTRADOR + decode/hold-mux: grave slot SEL, leia Q · Dispositivo Vivo",
  "Register hold — place REGISTER, wire D/CLK → Q, lock prediction · Living Device":
    "Hold de registrador — coloque REGISTRADOR, ligue D/CLK → Q, trave a previsão · Dispositivo Vivo",
  "Register hold — place REGISTER, wire D/CLK → Q, lock prediction":
    "Hold de registrador — coloque REGISTRADOR, ligue D/CLK → Q, trave a previsão · Dispositivo Vivo",
  "Register — capture and hold · Living Device":
    "Registrador — capture e segure · Dispositivo Vivo",
  "Register — capture and hold": "Registrador — capture e segure · Dispositivo Vivo",
  "Restore failed · Living Device": "Falha ao restaurar · Dispositivo Vivo",
  "Restore failed": "Falha ao restaurar · Dispositivo Vivo",
  "Review ghosts, then Accept or Reject — nothing hits the live board yet on Living Device.":
    "Revise os fantasmas e depois Aceite ou Rejeite — nada vai para a placa ao vivo ainda no Dispositivo Vivo.",
  "Review ghosts, then Accept or Reject — nothing hits the live board yet.":
    "Revise os fantasmas e depois Aceite ou Rejeite — nada vai para a placa ao vivo ainda no Dispositivo Vivo.",
  "Ring3 — place 3×REGISTER, circulate one-hot Q0→Q1→Q2→Q0 on CLK · Living Device":
    "Anel-3 — coloque 3×REGISTRADOR, circule one-hot Q0→Q1→Q2→Q0 no CLK · Dispositivo Vivo",
  "Ring3 — place 3×REGISTER, circulate one-hot Q0→Q1→Q2→Q0 on CLK":
    "Anel-3 — coloque 3×REGISTRADOR, circule one-hot Q0→Q1→Q2→Q0 no CLK · Dispositivo Vivo",
  "ROM LUT — place XOR or CODE (y=a xor b), wire A·B → Y · Living Device":
    "ROM/LUT — coloque XOR ou CODE (y=a xor b), ligue A·B → Y · Dispositivo Vivo",
  "ROM LUT — place XOR or CODE (y=a xor b), wire A·B → Y":
    "ROM/LUT — coloque XOR ou CODE (y=a xor b), ligue A·B → Y · Dispositivo Vivo",
  "Run Core lab Sum 1..3 · Living Device": "Rode Lab central Soma 1..3 · Dispositivo Vivo",
  "Run Core lab Sum 1..3": "Rode Lab central Soma 1..3 · Dispositivo Vivo",
  "RV decode — place XOR+OR+MUX2: Y = S ? (A∨B) : (A⊕B) · Living Device":
    "Decode RV — coloque XOR+OR+MUX2: Y = S ? (A∨B) : (A⊕B) · Dispositivo Vivo",
  "RV decode — place XOR+OR+MUX2: Y = S ? (A∨B) : (A⊕B)":
    "Decode RV — coloque XOR+OR+MUX2: Y = S ? (A∨B) : (A⊕B) · Dispositivo Vivo",
  "RV spine blocks placed — wire PC→…→WB_MUX and A→BUF→Y, then Core lab Sum 1..3 · Living Device":
    "Blocos do eixo RV colocados — ligue PC→…→WB_MUX e A→BUF→Y, depois Lab central Soma 1..3 · Dispositivo Vivo",
  "RV spine blocks placed — wire PC→…→WB_MUX and A→BUF→Y, then Core lab Sum 1..3":
    "Blocos do eixo RV colocados — ligue PC→…→WB_MUX e A→BUF→Y, depois Lab central Soma 1..3 · Dispositivo Vivo",
  "RV spine explained — Core lab next · Living Device":
    "Eixo RV explicado — Lab central em seguida · Dispositivo Vivo",
  "RV spine explained — Core lab next":
    "Eixo RV explicado — Lab central em seguida · Dispositivo Vivo",
  "RV32I mini ·  · Living Device": "Mini RV32I ·  · Dispositivo Vivo",
  "RV32I mini · ": "Mini RV32I ·  · Dispositivo Vivo",
  "Sandbox is open. First light teaches predict → build → test — start there before free-building machines on Living Device.":
    "A área livre está aberta. Primeira luz ensina prever → montar → testar — comece por aí antes de montar máquinas livres no Dispositivo Vivo.",
  "Sandbox is open. First light teaches predict → build → test — start there before free-building machines.":
    "área livre aberta no Dispositivo Vivo. First light ensina prever → montar → testar — comece ali antes de montar máquinas livres.",
  "Select end pin · Living Device": "Selecione o pino final · Dispositivo Vivo",
  "Select end pin": "Selecione o pino final · Dispositivo Vivo",
  "Selection cleared · Living Device": "Seleção limpa · Dispositivo Vivo",
  "Selection cleared": "Seleção limpa · Dispositivo Vivo",
  "Seq-10 — place REGISTER+NOT+AND: Y when prev was 1 and A is 0 · Living Device":
    "Sequência 10 — coloque REGISTRADOR+NOT+AND: Y quando prev era 1 e A é 0 · Dispositivo Vivo",
  "Seq-10 — place REGISTER+NOT+AND: Y when prev was 1 and A is 0":
    "Sequência 10 — coloque REGISTRADOR+NOT+AND: Y quando prev era 1 e A é 0 · Dispositivo Vivo",
  "Shift register — walk the bit · Living Device":
    "Registrador de deslocamento — faça o bit caminhar · Dispositivo Vivo",
  "Shift register — walk the bit":
    "Registrador de deslocamento — faça o bit caminhar · Dispositivo Vivo",
  "Shift-reg lab — place two registers, wire D→r0→r1 with shared CLK · Living Device":
    "Lab shift-reg — coloque dois registradores, ligue D→r0→r1 com CLK compartilhado · Dispositivo Vivo",
  "Shift-reg lab — place two registers, wire D→r0→r1 with shared CLK":
    "Lab shift-reg — coloque dois registradores, ligue D→r0→r1 com CLK compartilhado · Dispositivo Vivo",
  "Shift2 — place NOT+AND+MUX2: Y = S ? {A0,0} : {A1,A0} · Living Device":
    "Deslocador 2 bits — coloque NOT+AND+MUX2: Y = S ? {A0,0} : {A1,A0} · Dispositivo Vivo",
  "Shift2 — place NOT+AND+MUX2: Y = S ? {A0,0} : {A1,A0}":
    "Deslocador 2 bits — coloque NOT+AND+MUX2: Y = S ? {A0,0} : {A1,A0} · Dispositivo Vivo",
  "Sim frozen — multi-domain static review in Mission on Living Device.":
    "Sim congelada — revisão estática multi-domínio na Missão no Dispositivo Vivo.",
  "Sim frozen — multi-domain static review in Mission.":
    "Sim congelada — revisão estática multi-domínio na Missão no Dispositivo Vivo.",
  "Simulation frozen (static / closed-tool) · Living Device":
    "Simulação congelada (estático / ferramenta fechada) · Dispositivo Vivo",
  "Simulation frozen (static / closed-tool)":
    "Simulação congelada (estático / ferramenta fechada) · Dispositivo Vivo",
  "Single-cycle map pass — Next-PC next · Living Device":
    "Mapa de ciclo único ok — Próx.-PC em seguida · Dispositivo Vivo",
  "Single-cycle map pass — Next-PC next":
    "Mapa de ciclo único ok — Próx.-PC em seguida · Dispositivo Vivo",
  "Spine cleared — sandbox open · Living Device":
    "Eixo limpo — área livre aberta · Dispositivo Vivo",
  "Spine cleared — sandbox open":
    "Eixo limpo — área livre aberta · construção livre no Dispositivo Vivo",
  "SR latch — place two NORs, cross-couple, wire S/R → Q · Living Device":
    "Latch SR — coloque dois NORs, acoplamento cruzado, ligue S/R → Q · Dispositivo Vivo",
  "SR latch — place two NORs, cross-couple, wire S/R → Q":
    "Latch SR — coloque dois NORs, acoplamento cruzado, ligue S/R → Q · Dispositivo Vivo",
  "SR spark — place two NORs cross-coupled (S/R in, Q/Qb out) · Living Device":
    "Faísca SR — coloque dois NORs cruzados (S/R entrada, Q/Qb saída) · Dispositivo Vivo",
  "SR spark — place two NORs cross-coupled (S/R in, Q/Qb out)":
    "Faísca SR — coloque dois NORs cruzados (S/R entrada, Q/Qb saída) · Dispositivo Vivo",
  "Static design review · Living Device": "Revisão de projeto estática · Dispositivo Vivo",
  "Static design review": "Revisão de projeto estática · Dispositivo Vivo",
  "Static OR hazard transfer pass · Living Device":
    "Transferência de risco OR estático ok · Dispositivo Vivo",
  "Static OR hazard transfer pass": "Transferência de risco OR estático ok · Dispositivo Vivo",
  "T-FF — XOR feedback into the register · Living Device":
    "T-FF — feedback XOR no registrador · Dispositivo Vivo",
  "T-FF — XOR feedback into the register": "T-FF — feedback XOR no registrador · Dispositivo Vivo",
  "Textbook full-adder assembled · Living Device":
    "Somador completo clássico montado · Dispositivo Vivo",
  "Textbook full-adder assembled": "Somador completo clássico montado · Dispositivo Vivo",
  "Timing lab — place NOT, wire A→Y, lock prediction, then Test (feel delay) · Living Device":
    "Lab de timing — coloque NOT, ligue A→Y, trave a previsão, depois Teste (sinta o atraso) · Dispositivo Vivo",
  "Timing lab — place NOT, wire A→Y, lock prediction, then Test (feel delay)":
    "Lab de timing — coloque NOT, ligue A→Y, trave a previsão, depois Teste (sinta o atraso) · Dispositivo Vivo",
  "Toggle FF — place XOR+REGISTER so D=T⊕Q, wire CLK, lock prediction · Living Device":
    "FF T — coloque XOR+REGISTRADOR com D=T⊕Q, ligue CLK, trave a previsão · Dispositivo Vivo",
  "Toggle FF — place XOR+REGISTER so D=T⊕Q, wire CLK, lock prediction":
    "FF T — coloque XOR+REGISTRADOR com D=T⊕Q, ligue CLK, trave a previsão · Dispositivo Vivo",
  "Traffic decode — place NOTs+ANDs: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1 · Living Device":
    "Decode de tráfego — coloque NOTs+ANDs: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1 · Dispositivo Vivo",
  "Traffic decode — place NOTs+ANDs: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1":
    "Decode de tráfego — coloque NOTs+ANDs: G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1 · Dispositivo Vivo",
  "Transport delay is real · Living Device": "Atraso de transporte é real · Dispositivo Vivo",
  "Transport delay is real": "Atraso de transporte é real · Dispositivo Vivo",
  "Two half-adders + OR. Predict first, then assemble the textbook circuit on Living Device.":
    "Dois meio-somadores + OR. Preveja primeiro, depois monte o circuito clássico no Dispositivo Vivo.",
  "Two half-adders + OR. Predict first, then assemble the textbook circuit.":
    "Dois meio-somadores + OR. Preveja primeiro, depois monte o circuito clássico no Dispositivo Vivo.",
  "Two registers: D→r0→r1, shared CLK, probe Q0/Q1 — or one click below on Living Device.":
    "Dois registradores: D→r0→r1, CLK compartilhado, sonda Q0/Q1 — ou um clique abaixo no Dispositivo Vivo.",
  "Two registers: D→r0→r1, shared CLK, probe Q0/Q1 — or one click below.":
    "Dois registradores: D→r0→r1, CLK compartilhado, sonda Q0/Q1 — ou um clique abaixo no Dispositivo Vivo.",
  "Two-slot regfile assembled · Living Device":
    "Banco de regs de dois slots montado · Dispositivo Vivo",
  "Two-slot regfile assembled": "Banco de regs de dois slots montado · Dispositivo Vivo",
  "UART shift chain assembled · Living Device": "Cadeia de shift UART montada · Dispositivo Vivo",
  "UART shift chain assembled": "Cadeia de shift UART montada · Dispositivo Vivo",
  "UART shift — place 3×REGISTER: SI→Q0→Q1→Q2 on shared CLK · Living Device":
    "Deslocador UART — coloque 3×REGISTRADOR: SI→Q0→Q1→Q2 no CLK compartilhado · Dispositivo Vivo",
  "UART shift — place 3×REGISTER: SI→Q0→Q1→Q2 on shared CLK":
    "Deslocador UART — coloque 3×REGISTRADOR: SI→Q0→Q1→Q2 no CLK compartilhado · Dispositivo Vivo",
  "Unknown starter seed · Living Device": "Placa inicial desconhecida · Dispositivo Vivo",
  "Unknown starter seed": "Placa inicial desconhecida · Dispositivo Vivo",
  "Voltage levels transfer pass · Living Device":
    "Transferência de níveis de tensão ok · Dispositivo Vivo",
  "Voltage levels transfer pass": "Transferência de níveis de tensão ok · Dispositivo Vivo",
  "Wire A, B, S into the mux and Y out — or one click below on Living Device.":
    "Ligue A, B, S no mux e Y na saída — ou um clique abaixo no Dispositivo Vivo.",
  "Wire A, B, S into the mux and Y out — or one click below.":
    "Ligue A, B, S no mux e Y na saída — ou um clique abaixo no Dispositivo Vivo.",
  "Wire A/B/S→MUX→Y · Living Device": "Ligue A/B/S→MUX→Y · Dispositivo Vivo",
  "Wire A/B/S→MUX→Y": "Ligue A/B/S→MUX→Y · Dispositivo Vivo",
  "Wire A·B→AND→Y · Living Device": "Ligue A·B→AND→Y · Dispositivo Vivo",
  "Wire A·B→AND→Y": "Ligue A·B→AND→Y · Dispositivo Vivo",
  "Wire A→NOT→Y · Living Device": "Ligue A→NOT→Y · Dispositivo Vivo",
  "Wire A→NOT→Y": "Ligue A→NOT→Y · Dispositivo Vivo",
  "Wire boss NAND · Living Device": "Ligue NAND do chefe · Dispositivo Vivo",
  "Wire boss NAND": "Ligue NAND do chefe · Dispositivo Vivo",
  "Wire half-adder (XOR+AND) · Living Device": "Ligue meio-somador (XOR+AND) · Dispositivo Vivo",
  "Wire half-adder (XOR+AND)": "Ligue meio-somador (XOR+AND) · Dispositivo Vivo",
  "Wire NOT + open CMOS depth · Living Device":
    "Ligue NOT + abra profundidade CMOS · Dispositivo Vivo",
  "Wire NOT + open CMOS depth": "Ligue NOT + abra profundidade CMOS · Dispositivo Vivo",
  "Wire NOT A→Y; Test measures delay before Y flips on Living Device.":
    "Ligue NOT A→Y; o Teste mede o atraso antes de Y mudar no Dispositivo Vivo.",
  "Wire NOT A→Y; Test measures delay before Y flips.":
    "Ligue NOT A→Y; o Teste mede o atraso antes de Y mudar no Dispositivo Vivo.",
  "Wire shift chain (2×REG) · Living Device": "Ligue cadeia de shift (2×REG) · Dispositivo Vivo",
  "Wire shift chain (2×REG)": "Ligue cadeia de shift (2×REG) · Dispositivo Vivo",
  "Wire T-FF (XOR+REG) · Living Device": "Ligue T-FF (XOR+REG) · Dispositivo Vivo",
  "Wire T-FF (XOR+REG)": "Ligue T-FF (XOR+REG) · Dispositivo Vivo",
  "Wire XNOR (XOR→NOT→Y) · Living Device": "Ligue XNOR (XOR→NOT→Y) · Dispositivo Vivo",
  "Wire XNOR (XOR→NOT→Y)": "Ligue XNOR (XOR→NOT→Y) · Dispositivo Vivo",
  "Wire: pin → pin · Living Device": "Fio: pino → pino · Dispositivo Vivo",
  "Wire: pin → pin": "Fio: pino → pino · Dispositivo Vivo",
  "Write y = a and b · Living Device": "Escreva y = a and b · Dispositivo Vivo",
  "Write y = a and b": "Escreva y = a and b · Dispositivo Vivo",
  "XNOR ready — wire equality · Living Device":
    "XNOR pronto — ligue a igualdade · Dispositivo Vivo",
  "XNOR ready — wire equality": "XNOR pronto — ligue a igualdade · Dispositivo Vivo",
  "XOR+AND ready — wire sum & carry · Living Device":
    "XOR+AND prontos — ligue soma e carry/vai-um · Dispositivo Vivo",
  "XOR+AND ready — wire sum & carry":
    "XOR+AND prontos — ligue soma e carry/vai-um · Dispositivo Vivo",
  "Y=NOT(A∧B): place/wire NAND, then static finale unlocks on Living Device.":
    "Y=NOT(A∧B): coloque/ligue NAND; o final estático destrava no Dispositivo Vivo.",
  "Y=NOT(A∧B): place/wire NAND, then static finale unlocks.":
    "Y=NOT(A∧B): coloque/ligue NAND; o final estático destrava no Dispositivo Vivo.",
  "Mutex — edit CODE: SAFE iff exactly one of G/Y/R is hot · Living Device":
    "Mutex — edite CODE: SAFE sse exatamente uma de G/Y/R está acesa · Dispositivo Vivo",
  "Mutex — edit CODE: SAFE iff exactly one of G/Y/R is hot":
    "Mutex — edite CODE: SAFE sse exatamente uma de G/Y/R está acesa · Dispositivo Vivo",
  "Setup live — place REGISTER, wire D/CLK → Q, lock prediction · Living Device":
    "Setup ao vivo — coloque REGISTRADOR, ligue D/CLK → Q, trave a previsão · Dispositivo Vivo",
  "Setup live — place REGISTER, wire D/CLK → Q, lock prediction":
    "Setup ao vivo — coloque REGISTRADOR, ligue D/CLK → Q, trave a previsão · Dispositivo Vivo",
  "T flip-flop — place REGISTER + XOR so D=T⊕Q, wire CLK · Living Device":
    "T flip-flop — coloque REGISTER + XOR com D=T⊕Q, ligue CLK · Dispositivo Vivo",
  "D latch — build gated latch (follow D while EN=1, hold when EN=0) · Living Device":
    "Latch D — monte latch com enable (segue D com EN=1, segura com EN=0) · Dispositivo Vivo",
  "Parity lab — place XOR tree so P=A⊕B⊕C (odd parity) · Living Device":
    "Lab de paridade — coloque arvore XOR com P=A⊕B⊕C (paridade impar) · Dispositivo Vivo",
  "Majority lab — Y=1 when ≥2 of A/B/C are 1 (AND/OR cover) · Living Device":
    "Lab de maioria — Y=1 quando ≥2 de A/B/C sao 1 (cover AND/OR) · Dispositivo Vivo",
  "XOR lab — place XOR, wire A/B → LED Y, lock prediction · Living Device":
    "Lab XOR — coloque XOR, ligue A/B → LED Y, trave a previsao · Dispositivo Vivo",
  "NAND lab — place NAND, wire A/B → LED Y (universal gate) · Living Device":
    "Lab NAND — coloque NAND, ligue A/B → LED Y (gate universal) · Dispositivo Vivo",
  "NOR lab — place NOR, wire A/B → LED Y · Living Device":
    "Lab NOR — coloque NOR, ligue A/B → LED Y · Dispositivo Vivo",
  "Stall lab — STALL = VALID ∧ ¬READY under backpressure · Living Device":
    "Lab de stall — STALL = VALID ∧ ¬READY sob backpressure · Dispositivo Vivo",
  "Bus drive — DRIVE = SEL ∧ OE before the pin fights · Living Device":
    "Drive de bus — DRIVE = SEL ∧ OE antes da briga no pino · Dispositivo Vivo",
  "SIPO — place 2×REGISTER so bits walk DIN→Q1→Q0 on CLK · Living Device":
    "SIPO — coloque 2×REGISTER para bits andarem DIN→Q1→Q0 no CLK · Dispositivo Vivo",
  "PISO — LOAD captures A/B, then shift SOUT on CLK · Living Device":
    "PISO — LOAD captura A/B, depois shift SOUT no CLK · Dispositivo Vivo",
  "1:2 demux — route D to Y0/Y1 by S · Living Device":
    "Demux 1:2 — roteie D para Y0/Y1 por S · Dispositivo Vivo",
  "2-way arbiter — G0=R0, G1=R1∧¬R0 (fixed priority) · Living Device":
    "Arbiter 2 vias — G0=R0, G1=R1∧¬R0 (prioridade fixa) · Dispositivo Vivo",
  "Glitch filter — 2-flop agree: Y high only when both samples of A are 1 · Living Device":
    "Filtro de glitch — 2 flops concordam: Y alto so quando ambas amostras de A sao 1 · Dispositivo Vivo",
  "PC+1 — build 2-bit +1: N0=¬PC0, N1=PC0⊕PC1 · Living Device":
    "PC+1 — monte +1 de 2 bits: N0=¬PC0, N1=PC0⊕PC1 · Dispositivo Vivo",
  "Zero detect — Z=1 only when B1B0=00 (NOR of bits) · Living Device":
    "Detect zero — Z=1 so quando B1B0=00 (NOR dos bits) · Dispositivo Vivo",
  "Imm mux — B=IMM when USEI=1 else REG (ALU srcB) · Living Device":
    "Mux imm — B=IMM quando USEI=1 senao REG (ALU srcB) · Dispositivo Vivo",
  "Bin→Gray — G1=B1, G0=B1⊕B0 for safe async pointers · Living Device":
    "Bin→Gray — G1=B1, G0=B1⊕B0 para ponteiros async seguros · Dispositivo Vivo",
  "Byte WE — WEout=WE∧SEL qualifies store to one lane · Living Device":
    "WE de byte — WEout=WE∧SEL qualifica store em uma lane · Dispositivo Vivo",
  "AOI21 — Y=¬(A∨(B∧C)) complex CMOS gate · Living Device":
    "AOI21 — Y=¬(A∨(B∧C)) porta CMOS complexa · Dispositivo Vivo",
  "CMOS NOR — place NOR (parallel nMOS, series pMOS story) · Living Device":
    "NOR CMOS — coloque NOR (historia nMOS paralelo, pMOS serie) · Dispositivo Vivo",
  "Push-pull buffer — two NOTs so Y=A with restored levels · Living Device":
    "Buffer push-pull — dois NOTs para Y=A com niveis restaurados · Dispositivo Vivo",
  "LFSR3 — taps Q1⊕Q0 into DIN, shift on CLK (never all-zero lock) · Living Device":
    "LFSR3 — taps Q1⊕Q0 em DIN, shift no CLK (nunca lock all-zero) · Dispositivo Vivo",
  "SLT bit — LT=1 when A<B unsigned ( ¬A ∧ B ) · Living Device":
    "Bit SLT — LT=1 quando A<B unsigned ( ¬A ∧ B ) · Dispositivo Vivo",
  "CDC pulse — stretch/sync: toggle toggle-flop in A, XOR edge in B · Living Device":
    "Pulso CDC — stretch/sync: toggle no dominio A, borda XOR no B · Dispositivo Vivo",
  "PWM2 — counter vs duty D1D0, PWM high while count < duty · Living Device":
    "PWM2 — contador vs duty D1D0, PWM high enquanto count < duty · Dispositivo Vivo",
  "Open-drain AND — wired-AND story: Y low only if A and B allow · Living Device":
    "AND open-drain — historia wired-AND: Y low so se A e B permitem · Dispositivo Vivo",
  "Sign extend — replicate sign S into E1E0 (both = S) · Living Device":
    "Sign-extend — replique sinal S em E1E0 (ambos = S) · Dispositivo Vivo",
  "RCA2 — chain two full-adders: ripple Cout0 into Cin1 · Living Device":
    "RCA2 — encadeie dois full-adders: ripple Cout0 em Cin1 · Dispositivo Vivo",
  "RR arbiter — last-grant state flips priority fairly on CLK · Living Device":
    "Arbiter RR — estado de ultimo grant inverte prioridade com fairness no CLK · Dispositivo Vivo",
  "Hazard OR — HZ = RAW ∨ WAW ∨ WAR pipeline stall request · Living Device":
    "OR de hazards — HZ = RAW ∨ WAW ∨ WAR pedido de stall do pipeline · Dispositivo Vivo",
  "Both edges — Y pulses on rise or fall: A XOR prev(A) · Living Device":
    "Ambas bordas — Y pulsa na subida ou descida: A XOR prev(A) · Dispositivo Vivo",
  "Moore decode — OUT from state only (e.g. OUT=S1∧¬S0) · Living Device":
    "Decode Moore — OUT so do estado (ex. OUT=S1∧¬S0) · Dispositivo Vivo",
  "XNOR lab — place XNOR, wire A/B → LED Y (equality) · Living Device":
    "Lab XNOR — coloque XNOR, ligue A/B → LED Y (igualdade) · Dispositivo Vivo",
  "Even parity — P=¬(A⊕B⊕C) so even ones light · Living Device":
    "Paridade par — P=¬(A⊕B⊕C) para numero par de uns · Dispositivo Vivo",
  "Mealy out — Z from state and input (e.g. Z=S∧X) · Living Device":
    "Saida Mealy — Z de estado e entrada (ex. Z=S∧X) · Dispositivo Vivo",
  "One-hot OK — exactly one of A/B/C high (mutex legal) · Living Device":
    "One-hot OK — exatamente um de A/B/C alto (mutex legal) · Dispositivo Vivo",
  "Gray +1 — next Gray code from G1G0 (one-bit change) · Living Device":
    "Gray +1 — proximo codigo Gray de G1G0 (mudanca de um bit) · Dispositivo Vivo",
  "Bypass mux — Y=EX when FWD else RF (forwarded operand) · Living Device":
    "Mux bypass — Y=EX quando FWD senao RF (operando forwarded) · Dispositivo Vivo",
  "CLA GP — G=A∧B generate, P=A⊕B propagate · Living Device":
    "CLA GP — G=A∧B generate, P=A⊕B propagate · Dispositivo Vivo",
  "Tag+valid — HIT=EQ∧V (line must be valid) · Living Device":
    "Tag+valid — HIT=EQ∧V (linha tem que ser valid) · Dispositivo Vivo",
  "Dirty bit — set D on store hit (WE∧HIT), holds until replace · Living Device":
    "Dirty bit — seta D em store hit (WE∧HIT), segura ate replace · Dispositivo Vivo",
  "Write buffer — STALL=ST∧FULL when buffer can't take store · Living Device":
    "Write buffer — STALL=ST∧FULL quando o buffer nao aceita store · Dispositivo Vivo",
  "Stack ptr — PUSH? SP-1 : SP+1 (2-bit wrap toy) · Living Device":
    "Stack ptr — PUSH? SP-1 : SP+1 (toy 2 bits com wrap) · Dispositivo Vivo",
  "Branch EQ — TAKE=BEQ∧EQ redirects PC · Living Device":
    "Branch EQ — TAKE=BEQ∧EQ redireciona PC · Dispositivo Vivo",
  "MUX4 — tree of 2:1 muxes selects D0..D3 by S1S0 · Living Device":
    "MUX4 — arvore de mux 2:1 seleciona D0..D3 por S1S0 · Dispositivo Vivo",
  "NAND3 — Y=¬(A∧B∧C) wide gate · Living Device":
    "NAND3 — Y=¬(A∧B∧C) gate larga · Dispositivo Vivo",
  "Comparator — GT=A∧¬B, EQ=¬(A⊕B) · Living Device":
    "Comparador — GT=A∧¬B, EQ=¬(A⊕B) · Dispositivo Vivo",
  "NOR3 — Y=¬(A∨B∨C) wide gate · Living Device": "NOR3 — Y=¬(A∨B∨C) gate larga · Dispositivo Vivo",
  "Popcount2 — S1S0 = A+B as 2-bit sum · Living Device":
    "Popcount2 — S1S0 = A+B como soma 2 bits · Dispositivo Vivo",
  "Skid buffer — accept when !FULL; present when FULL∨V_I · Living Device":
    "Skid buffer — aceite quando !FULL; apresente quando FULL∨V_I · Dispositivo Vivo",
  "Credit go — GO=REQ∧NZ when credits remain · Living Device":
    "Credit go — GO=REQ∧NZ quando restam creditos · Dispositivo Vivo",
  "Gray sync — 2-FF sample of Gray ptr bits · Living Device":
    "Gray sync — amostra 2-FF dos bits do ptr Gray · Dispositivo Vivo",
  "Prio3 — G0=R0, G1=R1∧¬R0, G2=R2∧¬R0∧¬R1 · Living Device":
    "Prio3 — G0=R0, G1=R1∧¬R0, G2=R2∧¬R0∧¬R1 · Dispositivo Vivo",
  "Store-forward — FWD=ST_V∧TAG_EQ (younger load hits store buf) · Living Device":
    "Store-forward — FWD=ST_V∧TAG_EQ (load novo acerta store buf) · Dispositivo Vivo",
  "FIFO flags — EMPTY=¬CNT0, FULL=CNT0 (1-deep toy) · Living Device":
    "Flags de FIFO — EMPTY=¬CNT0, FULL=CNT0 (toy 1-deep) · Dispositivo Vivo",
  "JAL link — when JAL, L=PC+1 else hold 0 (toy link) · Living Device":
    "Link JAL — quando JAL, L=PC+1 senao 0 (link toy) · Dispositivo Vivo",
  "Rotate2 — R=0 pass; R=1 rotate left (wrap) · Living Device":
    "Rotate2 — R=0 passa; R=1 rotate left (wrap) · Dispositivo Vivo",
  "MESI M — enter Modified on exclusive write: M=E∧W · Living Device":
    "MESI M — entra Modified em write exclusive: M=E∧W · Dispositivo Vivo",
  "CLA Cout — Cout=G∨(P∧Cin) parallel carry · Living Device":
    "CLA Cout — Cout=G∨(P∧Cin) carry paralelo · Dispositivo Vivo",
  "ROB/scoreboard issue — ISSUE=SRC_RDY∧¬BUSY · Living Device":
    "Issue ROB/scoreboard — ISSUE=SRC_RDY∧¬BUSY · Dispositivo Vivo",
  "Tri-state read — DRV=OE; Y follows D only when OE · Living Device":
    "Leitura tri-state — DRV=OE; Y segue D so com OE · Dispositivo Vivo",
  "Majority3 — Y=1 when ≥2 of A,B,C are 1 · Living Device":
    "Majority3 — Y=1 quando ≥2 de A,B,C sao 1 · Dispositivo Vivo",
  "Wired-OR — Y=A∨B (either sink/assert pulls the net) · Living Device":
    "Wired-OR — Y=A∨B (qualquer assert puxa a rede) · Dispositivo Vivo",
  "Debounce2 — Y high only after two stable high samples · Living Device":
    "Debounce2 — Y high so apos duas amostras high estaveis · Dispositivo Vivo",
  "JK toggle — J=K=1 toggles Q on clock · Living Device":
    "Toggle JK — J=K=1 alterna Q no clock · Dispositivo Vivo",
  "SR hold — S sets, R resets, 00 holds (no 11) · Living Device":
    "Hold SR — S seta, R reseta, 00 segura (sem 11) · Dispositivo Vivo",
  "UART bit — shift register serial out on SHIFT·CLK · Living Device":
    "Bit UART — saida serial do shift register em SHIFT·CLK · Dispositivo Vivo",
  "Beat two — FIRE=V∧R, IDLE=¬(V∨R) quiet bus · Living Device":
    "Beat two — FIRE=V∧R, IDLE=¬(V∨R) bus quieto · Dispositivo Vivo",
  "Async reset — RSTn=0 forces Q=0 else D on CLK · Living Device":
    "Reset async — RSTn=0 forca Q=0 senao D no CLK · Dispositivo Vivo",
  "POR sync — release reset through 2-FF before RUN · Living Device":
    "Sync POR — liberte reset por 2-FF antes de RUN · Dispositivo Vivo",
  "OAI21 — Y=¬((A∨B)∧C) complex CMOS · Living Device":
    "OAI21 — Y=¬((A∨B)∧C) CMOS complexa · Dispositivo Vivo",
  "TG enable — Y=D∧EN (pass when enabled) · Living Device":
    "Enable TG — Y=D∧EN (passa quando habilitado) · Dispositivo Vivo",
  "DEMUX14 — one-hot route D by S1S0 · Living Device":
    "DEMUX14 — rota one-hot de D por S1S0 · Dispositivo Vivo",
  "IRQ mask — TAKE=IRQ∧IE (enable gates interrupt) · Living Device":
    "Mascara IRQ — TAKE=IRQ∧IE (enable porta interrupt) · Dispositivo Vivo",
  "Sub1 — D=A⊕B, BO=¬A∧B (1-bit borrow subtract) · Living Device":
    "Sub1 — D=A⊕B, BO=¬A∧B (subtracao 1 bit com borrow) · Dispositivo Vivo",
  "EQ-w2 — EQ=(A0⊙B0)∧(A1⊙B1) wide compare · Living Device":
    "EQ-w2 — EQ=(A0⊙B0)∧(A1⊙B1) compare largo · Dispositivo Vivo",
  "JALR target — when JALR, T=base else 0 (toy) · Living Device":
    "Alvo JALR — quando JALR, T=base senao 0 (toy) · Dispositivo Vivo",
  "LUI place — HI=IMM∧LUI, LO=0 when LUI · Living Device":
    "Place LUI — HI=IMM∧LUI, LO=0 quando LUI · Dispositivo Vivo",
  "Load align — OK=¬(WORD∧A0) (word needs even addr) · Living Device":
    "Align de load — OK=¬(WORD∧A0) (word precisa addr par) · Dispositivo Vivo",
  "Cache replace — VICT=MISS∧¬FREE (need victim when full miss) · Living Device":
    "Replace de cache — VICT=MISS∧¬FREE (precisa vitima no miss cheio) · Dispositivo Vivo",
  "Fwd A/B — FA=HA, FB=HB, ANY=HA∨HB dual-port forward · Living Device":
    "Fwd A/B — FA=HA, FB=HB, ANY=HA∨HB forward dual-port · Dispositivo Vivo",
  "Barrel2 — mux stages shift by S1S0 · Living Device":
    "Barrel2 — estagios mux deslocam por S1S0 · Dispositivo Vivo",
  "AUIPC — Y=PC⊕IMM when AU (toy sum bit) · Living Device":
    "AUIPC — Y=PC⊕IMM quando AU (bit de soma toy) · Dispositivo Vivo",
  "Kill F — KILL=TAKE∧F_V squashes wrong-path fetch · Living Device":
    "Kill F — KILL=TAKE∧F_V squash do fetch no caminho errado · Dispositivo Vivo",
  "RAW hazard — RAW=MATCH∧OLDER_WR true dependence · Living Device":
    "Hazard RAW — RAW=MATCH∧OLDER_WR dependencia verdadeira · Dispositivo Vivo",
  "WAW hazard — WAW=SAME_RD∧BOTH_WR output dependence · Living Device":
    "Hazard WAW — WAW=SAME_RD∧BOTH_WR dependencia de saida · Dispositivo Vivo",
  "Branch flush — FLUSH=MISP∧IN_PIPE clear wrong path · Living Device":
    "Flush de branch — FLUSH=MISP∧IN_PIPE limpa o caminho errado · Dispositivo Vivo",
  "Clock enable — capture D only when EN on CLK · Living Device":
    "Clock enable — capture D so quando EN no CLK · Dispositivo Vivo",
  "Store size — SB enables B0; SH enables B0∧B1 with WE · Living Device":
    "Tamanho de store — SB habilita B0; SH habilita B0∧B1 com WE · Dispositivo Vivo",
  "AXI fire — FIRE=AV∧AR (addr beat handshake) · Living Device":
    "Fire AXI — FIRE=AV∧AR (handshake de batida addr) · Dispositivo Vivo",
  "Credit return — INC=RET (restore token; NZ is status) · Living Device":
    "Retorno de credito — INC=RET (restaura token; NZ e status) · Dispositivo Vivo",
  "Skid full — FULL=HOLD∧¬DRAIN elastic occupancy · Living Device":
    "Skid full — FULL=HOLD∧¬DRAIN ocupacao elastica · Dispositivo Vivo",
  "MESI S — Exclusive demotes to Shared on remote read: S=E∧RREM · Living Device":
    "MESI S — Exclusive rebaixa para Shared em read remoto: S=E∧RREM · Dispositivo Vivo",
  "TLB hit — HIT=VPN_EQ∧V (valid translation) · Living Device":
    "Hit TLB — HIT=VPN_EQ∧V (traducao valida) · Dispositivo Vivo",
  "MMIO select — DEV=A_HI∧ST (store into device window) · Living Device":
    "Select MMIO — DEV=A_HI∧ST (store na janela de device) · Dispositivo Vivo",
  "Fanout OK — OK=DRV∧¬OVER (driver meets load budget) · Living Device":
    "Fanout OK — OK=DRV∧¬OVER (driver respeita orcamento de carga) · Dispositivo Vivo",
  "Gray→bin — B1=G1, B0=G1⊕G0 decode · Living Device":
    "Gray→bin — B1=G1, B0=G1⊕G0 decode · Dispositivo Vivo",
  "SLL — SH=1 → {A0,0}; else pass · Living Device":
    "SLL — SH=1 → {A0,0}; senao passa · Dispositivo Vivo",
  "SRL — SH=1 → {0,A1}; else pass · Living Device":
    "SRL — SH=1 → {0,A1}; senao passa · Dispositivo Vivo",
  "WB sel3 — choose ALU/MEM/PC+4 by S1S0 · Living Device":
    "WB sel3 — escolha ALU/MEM/PC+4 por S1S0 · Dispositivo Vivo",
  "Pred T — PRED=BR∧HIST (taken if history says so) · Living Device":
    "Pred T — PRED=BR∧HIST (taken se o historico diz) · Dispositivo Vivo",
  "BTB hit — HIT=TAG_EQ∧V predicted target valid · Living Device":
    "Hit BTB — HIT=TAG_EQ∧V alvo previsto valid · Dispositivo Vivo",
  "ECC parity — ERR=D⊕P single-bit check · Living Device":
    "Paridade ECC — ERR=D⊕P check de 1 bit · Dispositivo Vivo",
  "PTE V — OK=V∧R (valid readable leaf) · Living Device":
    "PTE V — OK=V∧R (leaf valid legivel) · Dispositivo Vivo",
  "NoC route — GO=MATCH∧V (dest hit with valid flit) · Living Device":
    "Rota NoC — GO=MATCH∧V (hit de dest com flit valid) · Dispositivo Vivo",
  "SPI fire — SHIFT=¬CSn∧SCK (selected clock edge) · Living Device":
    "Fire SPI — SHIFT=¬CSn∧SCK (borda de clock selecionada) · Dispositivo Vivo",
  "Johnson — N0=¬Q1, N1=Q0 twisted ring next · Living Device":
    "Johnson — N0=¬Q1, N1=Q0 proximo do anel twisted · Dispositivo Vivo",
  "Series nMOS — PD=A∧B (NAND pull-down conducts) · Living Device":
    "Series nMOS — PD=A∧B (pull-down NAND conduz) · Dispositivo Vivo",
  "Clock gate — GCLK=CLK∧EN (AND gate; prefer EN flop) · Living Device":
    "Clock gate — GCLK=CLK∧EN (porta AND; prefira flop EN) · Dispositivo Vivo",
  "Retention — HOLD=SAVE∧VRET keep state in sleep · Living Device":
    "Retention — HOLD=SAVE∧VRET guarda estado no sleep · Dispositivo Vivo",
  "Schmitt — OUT follows clean HI threshold (toy) · Living Device":
    "Schmitt — OUT segue limiar HI limpo (toy) · Dispositivo Vivo",
  "CSR write — WOK=CSR∧WE privileged write enable · Living Device":
    "Write CSR — WOK=CSR∧WE enable de write privilegiado · Dispositivo Vivo",
  "MRET — when MRET, next PC = MEPC else 0 (toy) · Living Device":
    "MRET — quando MRET, next PC = MEPC senao 0 (toy) · Dispositivo Vivo",
  "MIE gate — TAKE=MIE∧IRQ global interrupt enable · Living Device":
    "Gate MIE — TAKE=MIE∧IRQ enable global de interrupt · Dispositivo Vivo",
  "MEPC save — EPC=PC when TRAP (capture return PC) · Living Device":
    "Save MEPC — EPC=PC quando TRAP (captura PC de retorno) · Dispositivo Vivo",
  "I2C ACK — ACK=ADDR∧SLV slave pulls SDA · Living Device":
    "ACK I2C — ACK=ADDR∧SLV slave puxa SDA · Dispositivo Vivo",
  "APB xfer — XFER=PSEL∧PENABLE access phase · Living Device":
    "Xfer APB — XFER=PSEL∧PENABLE fase de acesso · Dispositivo Vivo",
  "UART start — START=IDLE∧¬RX falling into frame · Living Device":
    "Start UART — START=IDLE∧¬RX caindo no frame · Dispositivo Vivo",
  "SRA — SH=1 → {A1,A1} sign fill; else pass · Living Device":
    "SRA — SH=1 → {A1,A1} fill de sinal; senao passa · Dispositivo Vivo",
  "MESI E — E=FILL∧UNIQ clean unique install · Living Device":
    "MESI E — E=FILL∧UNIQ install limpo unico · Dispositivo Vivo",
  "AHB done — DONE=HSEL∧HREADY transfer completes · Living Device":
    "Done AHB — DONE=HSEL∧HREADY transferencia completa · Dispositivo Vivo",
  "CAN arb — WIN when TX matches recessive/dominant sample · Living Device":
    "Arb CAN — WIN quando TX bate amostra recessive/dominant · Dispositivo Vivo",
  "DMA run — RUN=REQ∧GRANT engine owns the bus · Living Device":
    "Run DMA — RUN=REQ∧GRANT motor dono do bus · Dispositivo Vivo",
  "Timer IRQ — IRQ=MATCH∧IE compare fires interrupt · Living Device":
    "IRQ de timer — IRQ=MATCH∧IE compare dispara interrupt · Dispositivo Vivo",
  "ECALL — TRAP=OP∧U environment call from U-mode · Living Device":
    "ECALL — TRAP=OP∧U environment call de U-mode · Dispositivo Vivo",
  "MTVEC — TVEC=BASE∧TRAP vector base on trap · Living Device":
    "MTVEC — TVEC=BASE∧TRAP base do vetor no trap · Dispositivo Vivo",
  "OR-reduce — ANY=A0∨A1 nonzero detect · Living Device":
    "OR-reduce — ANY=A0∨A1 detect nonzero · Dispositivo Vivo",
  "Full sub — D=A⊕B⊕Bin, Bout borrow out · Living Device":
    "Full sub — D=A⊕B⊕Bin, Bout borrow out · Dispositivo Vivo",
  "QSPI CS — ACTIVE=¬CSn∧CMD selected command phase · Living Device":
    "CS QSPI — ACTIVE=¬CSn∧CMD fase de comando selecionada · Dispositivo Vivo",
  "I2S LR — L=¬LRCK∧V, R=LRCK∧V channel strobes · Living Device":
    "LR I2S — L=¬LRCK∧V, R=LRCK∧V strobes de canal · Dispositivo Vivo",
  "UART stop — STOP=LAST∧RX line high after data · Living Device":
    "Stop UART — STOP=LAST∧RX linha high apos data · Dispositivo Vivo",
  "WFI wake — WAKE=WFI∧IRQ leave wait-for-interrupt · Living Device":
    "Wake WFI — WAKE=WFI∧IRQ sai de wait-for-interrupt · Dispositivo Vivo",
  "Cause INT — INT=IRQ∧TRAP interrupt bit in cause · Living Device":
    "Cause INT — INT=IRQ∧TRAP bit interrupt em cause · Dispositivo Vivo",
  "MIP fire — FIRE=PEND∧EN pending meets enable · Living Device":
    "Fire MIP — FIRE=PEND∧EN pending encontra enable · Dispositivo Vivo",
  "AND-reduce — ALL=A0∧A1 all-ones detect · Living Device":
    "AND-reduce — ALL=A0∧A1 detect all-ones · Dispositivo Vivo",
  "PWM duty — HI=DUTY∧¬CNT (high while count below duty) · Living Device":
    "Duty PWM — HI=DUTY∧¬CNT (high enquanto contagem abaixo do duty) · Dispositivo Vivo",
  "Tag way — HIT=W0∨W1 any way matches · Living Device":
    "Way de tag — HIT=W0∨W1 qualquer way bate · Dispositivo Vivo",
  "TLB miss — MISS=¬HIT∧WALK start page walk · Living Device":
    "Miss TLB — MISS=¬HIT∧WALK inicia page walk · Dispositivo Vivo",
  "Page fault — PF=ACC∧¬V access to invalid PTE · Living Device":
    "Page fault — PF=ACC∧¬V acesso a PTE invalid · Dispositivo Vivo",
  "RAS push — PUSH=CALL∧LINK return address stack · Living Device":
    "Push RAS — PUSH=CALL∧LINK stack de endereco de return · Dispositivo Vivo",
  "RAS pop — POP=RET∧NZ nonempty return stack · Living Device":
    "Pop RAS — POP=RET∧NZ stack de return nao vazia · Dispositivo Vivo",
  "FENCE.I — FLUSH=FENCE∧I invalidate instruction fetch · Living Device":
    "FENCE.I — FLUSH=FENCE∧I invalida fetch de instrucao · Dispositivo Vivo",
  "Z detect — Z=¬OE∨¬DRV bus not driven · Living Device":
    "Detect Z — Z=¬OE∨¬DRV bus nao dirigido · Dispositivo Vivo",
  "Keeper — Q follows DRV else HOLD weak retain · Living Device":
    "Keeper — Q segue DRV senao HOLD retencao fraca · Dispositivo Vivo",
  "MSHR alloc — ALLOC=MISS∧FREE outstanding miss slot · Living Device":
    "Alloc MSHR — ALLOC=MISS∧FREE slot de miss outstanding · Dispositivo Vivo",
  "Victim WB — WB=EVICT∧DIRTY write dirty line back · Living Device":
    "WB de victim — WB=EVICT∧DIRTY escreve linha dirty de volta · Dispositivo Vivo",
  "Snoop hit — HITM=SNP∧HIT cache answers bus probe · Living Device":
    "Snoop hit — HITM=SNP∧HIT cache responde probe do bus · Dispositivo Vivo",
  "Inv ack — ACK=INV∧DONE all sharers dropped line · Living Device":
    "Ack inv — ACK=INV∧DONE todos sharers droparam a linha · Dispositivo Vivo",
  "LR/SC — OK=SC∧RES reservation still held · Living Device":
    "LR/SC — OK=SC∧RES reserva ainda segura · Dispositivo Vivo",
  "Store buf — FIRE=ST∧DRAIN commit pending store · Living Device":
    "Store buf — FIRE=ST∧DRAIN commit store pendente · Dispositivo Vivo",
  "SFENCE.VMA — INV=SF∧ASID shoot TLB entries · Living Device":
    "SFENCE.VMA — INV=SF∧ASID invalida entradas TLB · Dispositivo Vivo",
  "Glitch-free mux — CLK follows A/B only when SEL stable · Living Device":
    "Mux glitch-free — CLK segue A/B so quando SEL estavel · Dispositivo Vivo",
  "Bank conflict — CONF=A∧B two hits same bank · Living Device":
    "Conflito de bank — CONF=A∧B dois hits no mesmo bank · Dispositivo Vivo",
  "Row hit — HIT=OPEN∧MATCH same row already open · Living Device":
    "Hit de row — HIT=OPEN∧MATCH mesma row ja aberta · Dispositivo Vivo",
  "DRAM refresh — REF=TMO∧IDLE charge leak window · Living Device":
    "Refresh DRAM — REF=TMO∧IDLE janela de vazamento de carga · Dispositivo Vivo",
  "ECC correct — FIX=ERR∧SGL single-bit fixable · Living Device":
    "Correcao ECC — FIX=ERR∧SGL single-bit corrigivel · Dispositivo Vivo",
  "AMO add — GO=AMO∧LOCK atomic RMW owns line · Living Device":
    "AMO add — GO=AMO∧LOCK RMW atomico dono da linha · Dispositivo Vivo",
  "IPI — IRQ=SEND∧TGT interrupt other hart · Living Device":
    "IPI — IRQ=SEND∧TGT interrompe outro hart · Dispositivo Vivo",
  "TLB shootdown — IPI=SF∧REMOTE other harts drop TLB · Living Device":
    "Shootdown TLB — IPI=SF∧REMOTE outros harts dropam TLB · Dispositivo Vivo",
  "Watchdog — RST=TMO∧EN bite resets stuck core · Living Device":
    "Watchdog — RST=TMO∧EN bite reseta core travado · Dispositivo Vivo",
  "POR — RST_N=VOK∧DLY rails up then release · Living Device":
    "POR — RST_N=VOK∧DLY rails ok depois release · Dispositivo Vivo",
  "Brownout — TRIP=VLOW∧EN voltage under floor · Living Device":
    "Brownout — TRIP=VLOW∧EN tensao sob o piso · Dispositivo Vivo",
  "Sync reset — SYNC follows ASYNC through two-flop path · Living Device":
    "Reset sync — SYNC segue ASYNC pelo caminho two-flop · Dispositivo Vivo",
  "PLL lock — USE=LOCK∧EN clock safe to switch · Living Device":
    "Lock PLL — USE=LOCK∧EN clock seguro para trocar · Dispositivo Vivo",
  "Scan enable — CHAIN=SE∧SHIFT flops become shift path · Living Device":
    "Scan enable — CHAIN=SE∧SHIFT flops viram caminho de shift · Dispositivo Vivo",
  "JTAG TMS — ADV=TMS∧CLK TAP state advances · Living Device":
    "JTAG TMS — ADV=TMS∧CLK estado TAP avanca · Dispositivo Vivo",
  "Noise margin — OK=VIN∧VIH input above high floor · Living Device":
    "Noise margin — OK=VIN∧VIH input acima do piso high · Dispositivo Vivo",
  "Termination — MATCH=EN∧LINE Z0 matched, no reflect · Living Device":
    "Terminacao — MATCH=EN∧LINE Z0 casado, sem reflect · Dispositivo Vivo",
  "NMI — TRAP=NMI∧EN non-maskable still gated by arm · Living Device":
    "NMI — TRAP=NMI∧EN non-maskable ainda gateado pelo arm · Dispositivo Vivo",
  "Clock div — PULSE=CLK∧EN gated edges feed toggle flop · Living Device":
    "Clock div — PULSE=CLK∧EN bordas gateadas alimentam toggle flop · Dispositivo Vivo",
  "BIST go — GO=START∧IDLE march begins when free · Living Device":
    "BIST go — GO=START∧IDLE march comeca quando livre · Dispositivo Vivo",
  "Boundary capture — SNAP=CAP∧SE sample pins into chain · Living Device":
    "Capture boundary — SNAP=CAP∧SE sampleia pinos na chain · Dispositivo Vivo",
  "Popcount 2 — TWO=A∧B both ones, count saturates · Living Device":
    "Popcount 2 — TWO=A∧B ambos uns, count satura · Dispositivo Vivo",
  "Priority take — TAKE=LO∧FREE low wins only if high free · Living Device":
    "Take de prioridade — TAKE=LO∧FREE low ganha so se high free · Dispositivo Vivo",
  "Static-1 cover — F=T1∨T2 overlap kills 1-hazard glitch · Living Device":
    "Cover static-1 — F=T1∨T2 overlap mata glitch 1-hazard · Dispositivo Vivo",
  "Clock skew — RISK=EARLY∧LATE same edge unequal arrival · Living Device":
    "Clock skew — RISK=EARLY∧LATE mesma borda chegada desigual · Dispositivo Vivo",
  "AOI22 — Y=¬((A∧B)∨(C∧D)) complex CMOS gate · Living Device":
    "AOI22 — Y=¬((A∧B)∨(C∧D)) gate CMOS complexa · Dispositivo Vivo",
  "OAI22 — Y=¬((A∨B)∧(C∨D)) dual complex CMOS · Living Device":
    "OAI22 — Y=¬((A∨B)∧(C∨D)) CMOS complexa dual · Dispositivo Vivo",
  "TG pass — PASS=EN∧ENB complementary enables on · Living Device":
    "Pass TG — PASS=EN∧ENB enables complementares on · Dispositivo Vivo",
  "Weak-1 — H=PU∧Z pull-up wins only while floating · Living Device":
    "Weak-1 — H=PU∧Z pull-up ganha so enquanto floating · Dispositivo Vivo",
  "Gray next — G0=B0⊕B1 adjacent codes one bit flip · Living Device":
    "Gray next — G0=B0⊕B1 codes adjacentes um bit flip · Dispositivo Vivo",
  "Bin→OH — Y3=A∧B only code 11 lights bit3 · Living Device":
    "Bin→OH — Y3=A∧B so code 11 acende bit3 · Dispositivo Vivo",
  "BCD carry — COUT=GE10∨CIN decimal digit overflow · Living Device":
    "Carry BCD — COUT=GE10∨CIN overflow de digito decimal · Dispositivo Vivo",
  "Hysteresis — ARM=HI∧¬LO band between thresholds · Living Device":
    "Histerese — ARM=HI∧LO banda entre thresholds · Dispositivo Vivo",
  "LVDS — DIFF=EN∧PAIR differential pair driven · Living Device":
    "LVDS — DIFF=EN∧PAIR par diferencial dirigido · Dispositivo Vivo",
  "Diff RX — OUT=P⊕N compare legs, reject common · Living Device":
    "RX diff — OUT=P⊕N compare pernas, rejeite common · Dispositivo Vivo",
  "XOR-reduce — P=A⊕B parity of the vector · Living Device":
    "XOR-reduce — P=A⊕B paridade do vetor · Dispositivo Vivo",
  "Thermometer — OK=¬T1∨T0 no hole below a set bit · Living Device":
    "Thermometer — OK=¬T1∨T0 sem buraco abaixo de bit set · Dispositivo Vivo",
  "Static-0 cover — F=T1∧T2 overlap kills 0-hazard glitch · Living Device":
    "Cover static-0 — F=T1∧T2 overlap mata glitch 0-hazard · Dispositivo Vivo",
  "CRC nibble — FB=DIN⊕TAP poly feedback bit · Living Device":
    "Nibble CRC — FB=DIN⊕TAP bit de feedback do poly · Dispositivo Vivo",
  "LFSR tap — TAP=Q0⊕Q2 Fibonacci feedback · Living Device":
    "Tap LFSR — TAP=Q0⊕Q2 feedback Fibonacci · Dispositivo Vivo",
  "Hold fix — OK=MARGIN∧CAP delay covers hold window · Living Device":
    "Hold fix — OK=MARGIN∧CAP delay cobre janela de hold · Dispositivo Vivo",
  "PMP — HIT=MATCH∧EN region armed and address hits · Living Device":
    "PMP — HIT=MATCH∧EN regiao armada e endereco bate · Dispositivo Vivo",
  "ASID tag — HIT=TAG∧ASID VPN and address-space both match · Living Device":
    "Tag ASID — HIT=TAG∧ASID VPN e address-space ambos batem · Dispositivo Vivo",
  "Way pred — WAY=PRED∧V predicted way only if valid · Living Device":
    "Way pred — WAY=PRED∧V way prevista so se valid · Dispositivo Vivo",
  "Dir own — OWN=REQ∧FREE directory grants exclusive · Living Device":
    "Dir own — OWN=REQ∧FREE directory concede exclusive · Dispositivo Vivo",
  "mtimecmp — IRQ=GE∧EN mtime past compare while armed · Living Device":
    "mtimecmp — IRQ=GE∧EN mtime passou compare enquanto armado · Dispositivo Vivo",
  "MSIP — IRQ=MSIP∧MIE software IPI bit unmasked · Living Device":
    "MSIP — IRQ=MSIP∧MIE bit IPI software desmascarado · Dispositivo Vivo",
  "PLIC claim — CLAIM=PEND∧EN highest enabled pending · Living Device":
    "Claim PLIC — CLAIM=PEND∧EN pending enabled mais alto · Dispositivo Vivo",
  "Sat add — SAT=COUT∨SIGN clamp on overflow/underflow · Living Device":
    "Sat add — SAT=COUT∨SIGN clamp em overflow/underflow · Dispositivo Vivo",
  "Hamming syndrome — ERR=S0∨S1 any syndrome bit flags error · Living Device":
    "Syndrome Hamming — ERR=S0∨S1 qualquer bit de syndrome marca erro · Dispositivo Vivo",
  "SECDED — DED=SYN∧PZ syndrome with parity-zero pattern is double · Living Device":
    "SECDED — DED=SYN∧PZ syndrome com padrao parity-zero e double · Dispositivo Vivo",
  "RAID parity — P=D0⊕D1 rebuild missing disk from XOR · Living Device":
    "Paridade RAID — P=D0⊕D1 rebuild disco faltante via XOR · Dispositivo Vivo",
  "Setup fix — OK=MARGIN∧LAUNCH data arrives before edge · Living Device":
    "Setup fix — OK=MARGIN∧LAUNCH dados chegam antes da borda · Dispositivo Vivo",
  "Eq fold — EQ=E0∧E1 all byte-equals must hold · Living Device":
    "Eq fold — EQ=E0∧E1 todos equals de byte tem que segurar · Dispositivo Vivo",
  "SSIP — IRQ=SSIP∧SIE supervisor software IPI unmasked · Living Device":
    "SSIP — IRQ=SSIP∧SIE IPI software supervisor desmascarado · Dispositivo Vivo",
  "STIP — IRQ=STIP∧SIE supervisor timer pending unmasked · Living Device":
    "STIP — IRQ=STIP∧SIE timer supervisor pending desmascarado · Dispositivo Vivo",
  "Mirror write — OK=WR∧BOTH both copies updated · Living Device":
    "Write mirror — OK=WR∧BOTH ambas copias atualizadas · Dispositivo Vivo",
  "MEIP — IRQ=MEIP∧MIE machine external pending unmasked · Living Device":
    "MEIP — IRQ=MEIP∧MIE external machine pending desmascarado · Dispositivo Vivo",
  "MTIP — IRQ=MTIP∧MIE machine timer pending unmasked · Living Device":
    "MTIP — IRQ=MTIP∧MIE timer machine pending desmascarado · Dispositivo Vivo",
  "SEIP — IRQ=SEIP∧SIE supervisor external pending unmasked · Living Device":
    "SEIP — IRQ=SEIP∧SIE external supervisor pending desmascarado · Dispositivo Vivo",
  "MRET — RET=MRET∧M return only in M-mode · Living Device":
    "MRET — RET=MRET∧M return so em M-mode · Dispositivo Vivo",
  "CLZ bit — Z=HI0∧LO0 both halves leading-zero · Living Device":
    "Bit CLZ — Z=HI0∧LO0 ambas metades leading-zero · Dispositivo Vivo",
  "CSA — S=A⊕B⊕C, CO=majority; Wallace compresses 3:2 · Living Device":
    "CSA — S=A⊕B⊕C, CO=majority; Wallace comprime 3:2 · Dispositivo Vivo",
  "FClass zero — ZERO=EXP0∧FRAC0 both fields empty · Living Device":
    "FClass zero — ZERO=EXP0∧FRAC0 ambos campos vazios · Dispositivo Vivo",
  "Async FIFO full — DROP=WR∧FULL write while full is lost · Living Device":
    "Async FIFO full — DROP=WR∧FULL write em full e perdido · Dispositivo Vivo",
  "Gray full — FULL=WEQ∧MSB wrap with inverted MSBs · Living Device":
    "Gray full — FULL=WEQ∧MSB wrap com MSBs invertidos · Dispositivo Vivo",
  "Gray empty — EMPTY=EQ∧SYNC pointers equal after sync · Living Device":
    "Gray empty — EMPTY=EQ∧SYNC ponteiros iguais apos sync · Dispositivo Vivo",
  "UART RX — SAMP=MID∧RX sample line at baud center · Living Device":
    "UART RX — SAMP=MID∧RX sample linha no centro do baud · Dispositivo Vivo",
  "SPI MOSI — MOSI=SCK∧BIT shift bit on active edge · Living Device":
    "SPI MOSI — MOSI=SCK∧BIT shift bit na borda ativa · Dispositivo Vivo",
  "I2C start — START=SCL∧SDAF SDA falls while SCL high · Living Device":
    "I2C start — START=SCL∧SDAF SDA cai com SCL high · Dispositivo Vivo",
  "CTZ bit — Z=LO0∧HI0 trailing zeros both halves · Living Device":
    "Bit CTZ — Z=LO0∧HI0 trailing zeros ambas metades · Dispositivo Vivo",
  "LT2 — LT=¬A∧B one-bit less-than · Living Device":
    "LT2 — LT=¬A∧B less-than de um bit · Dispositivo Vivo",
  "SRET — RET=SRET∧S return only in S-mode · Living Device":
    "SRET — RET=SRET∧S return so em S-mode · Dispositivo Vivo",
  "Bus hold — HOLD=KE∧Z keeper only while floating · Living Device":
    "Bus hold — HOLD=KE∧Z keeper so enquanto floating · Dispositivo Vivo",
  "Noise low — OK=VIN∧VIL input under low ceiling · Living Device":
    "Noise low — OK=VIN∧VIL input sob teto low · Dispositivo Vivo",
  "UART TX — TX=EN∧BIT drive shift bit while framing · Living Device":
    "UART TX — TX=EN∧BIT drive bit de shift no framing · Dispositivo Vivo",
  "I2C stop — STOP=SCL∧SDAR SDA rises while SCL high · Living Device":
    "I2C stop — STOP=SCL∧SDAR SDA sobe com SCL high · Dispositivo Vivo",
  "SPI MISO — MISO=SCK∧BIT slave returns bit on edge · Living Device":
    "SPI MISO — MISO=SCK∧BIT slave devolve bit na borda · Dispositivo Vivo",
  "GE2 — GE=A∨¬B one-bit greater-or-equal · Living Device":
    "GE2 — GE=A∨¬B greater-or-equal de um bit · Dispositivo Vivo",
  "nMOS pass — Y=EN∧D strong-0 path when enabled · Living Device":
    "Pass nMOS — Y=EN∧D caminho strong-0 quando enabled · Dispositivo Vivo",
  "Weak-0 — L=PD∧Z pull-down only while floating · Living Device":
    "Weak-0 — L=PD∧Z pull-down so enquanto floating · Dispositivo Vivo",
  "Load-use — STALL=LOAD∧USE next instr needs the load · Living Device":
    "Load-use — STALL=LOAD∧USE proxima instr precisa do load · Dispositivo Vivo",
  "Fwd MEM — FWD=MATCH∧M_WB MEM/WB has the value · Living Device":
    "Fwd MEM — FWD=MATCH∧M_WB MEM/WB tem o valor · Dispositivo Vivo",
  "Branch mis — MIS=PRED⊕ACT prediction disagreed · Living Device":
    "Branch mis — MIS=PRED⊕ACT predicao discordou · Dispositivo Vivo",
  "BTB miss — MISS=BR∧NH branch with no-hit · Living Device":
    "BTB miss — MISS=BR∧NH branch sem hit · Dispositivo Vivo",
  "ROB retire — RET=HEAD∧DONE oldest finished commits · Living Device":
    "ROB retire — RET=HEAD∧DONE o mais antigo pronto commit · Dispositivo Vivo",
  "IQ full — BLOCK=DISP∧FULL cannot dispatch · Living Device":
    "IQ full — BLOCK=DISP∧FULL nao pode despachar · Dispositivo Vivo",
  "LSQ order — WAIT=YOUNG∧OLDER younger load waits store · Living Device":
    "LSQ order — WAIT=YOUNG∧OLDER load jovem espera store · Dispositivo Vivo",
  "D enable — Qnext=EN∧D gated data into the flop · Living Device":
    "D enable — Qnext=EN∧D dados gateados no flop · Dispositivo Vivo",
  "PWM fire — PWM=LT∧EN count under duty while armed · Living Device":
    "Fire PWM — PWM=LT∧EN contagem sob duty enquanto armado · Dispositivo Vivo",
  "AMO.AND — GO=AMO∧LOCK atomic AND owns the line · Living Device":
    "AMO.AND — GO=AMO∧LOCK AND atomico dono da linha · Dispositivo Vivo",
  "Div0 — TRAP=DIV∧B0 divide by zero · Living Device":
    "Div0 — TRAP=DIV∧B0 divide por zero · Dispositivo Vivo",
  "Mul sign — PS=SA⊕SB product sign from operand signs · Living Device":
    "Sign mul — PS=SA⊕SB sign do produto pelos signs dos operandos · Dispositivo Vivo",
  "CDC HS — BUSY=REQ∧NACK request waiting for ack · Living Device":
    "CDC HS — BUSY=REQ∧NACK pedido esperando ack · Dispositivo Vivo",
  "Stack push — OK=PUSH∧ROOM only push with space · Living Device":
    "Push de stack — OK=PUSH∧ROOM so push com espaco · Dispositivo Vivo",
  "FP norm — SHL=LEAD0∧NZ left-shift until hidden 1 · Living Device":
    "Norm FP — SHL=LEAD0∧NZ left-shift ate 1 escondido · Dispositivo Vivo",
  "Round sticky — UP=G∧S guard with sticky means round up · Living Device":
    "Round sticky — UP=G∧S guard com sticky significa round up · Dispositivo Vivo",
  "AXI WLAST — END=WVALID∧WLAST final write beat · Living Device":
    "AXI WLAST — END=WVALID∧WLAST ultimo beat de write · Dispositivo Vivo",
  "AXI B — B=BVALID∧BREADY write response handshake · Living Device":
    "AXI B — B=BVALID∧BREADY handshake de resposta de write · Dispositivo Vivo",
  "AXI AR — AR=ARVALID∧ARREADY read address fire · Living Device":
    "AXI AR — AR=ARVALID∧ARREADY fire de endereco de read · Dispositivo Vivo",
  "AXI RLAST — END=RVALID∧RLAST final read beat · Living Device":
    "AXI RLAST — END=RVALID∧RLAST ultimo beat de read · Dispositivo Vivo",
  "Pull-up — HI=PU∧OD open-drain released to high · Living Device":
    "Pull-up — HI=PU∧OD open-drain liberado para high · Dispositivo Vivo",
  "Drive OK — OK=STR∧LOAD strength meets fanout load · Living Device":
    "Drive OK — OK=STR∧LOAD strength atende load de fanout · Dispositivo Vivo",
  "OD wired-AND — Y=A∧B both open-drains released · Living Device":
    "OD wired-AND — Y=A∧B ambos open-drains liberados · Dispositivo Vivo",
  "Debounce stable — STB=S0∧S1 two samples agree · Living Device":
    "Debounce estavel — STB=S0∧S1 duas amostras batem · Dispositivo Vivo",
  "AXI AW — AW=AWVALID∧AWREADY write address fire · Living Device":
    "AXI AW — AW=AWVALID∧AWREADY fire de endereco de write · Dispositivo Vivo",
  "AXI W — W=WVALID∧WREADY write data beat fire · Living Device":
    "AXI W — W=WVALID∧WREADY fire de beat de write data · Dispositivo Vivo",
  "AXI R — R=RVALID∧RREADY read data beat fire · Living Device":
    "AXI R — R=RVALID∧RREADY fire de beat de read data · Dispositivo Vivo",
  "Cache WB — WB=DIRTY∧EVICT writeback dirty victim · Living Device":
    "Cache WB — WB=DIRTY∧EVICT writeback de victim dirty · Dispositivo Vivo",
  "Cache inv — DROP=HIT∧INV invalidate matching line · Living Device":
    "Cache inv — DROP=HIT∧INV invalida linha matching · Dispositivo Vivo",
  "Way LRU — VICT=OLD∧MISS replace least-recent on miss · Living Device":
    "Way LRU — VICT=OLD∧MISS substitui least-recent em miss · Dispositivo Vivo",
  "PTE R — OK=V∧R valid readable leaf · Living Device":
    "PTE R — OK=V∧R leaf valid legivel · Dispositivo Vivo",
  "Prefetch — PF=MISS∧STRIDE fetch next on stride miss · Living Device":
    "Prefetch — PF=MISS∧STRIDE busca proximo em miss de stride · Dispositivo Vivo",
  "WSTRB — BE=WSTRB∧WVALID byte-enable active · Living Device":
    "WSTRB — BE=WSTRB∧WVALID byte-enable ativo · Dispositivo Vivo",
  "BID match — HIT=EQ∧BVALID response ID matches · Living Device":
    "BID match — HIT=EQ∧BVALID ID de resposta bate · Dispositivo Vivo",
  "RID match — HIT=EQ∧RVALID read ID matches · Living Device":
    "RID match — HIT=EQ∧RVALID ID de leitura bate · Dispositivo Vivo",
  "Exclusive OK — PASS=EXCL∧OK exclusive monitor passes · Living Device":
    "Exclusive OK — PASS=EXCL∧OK monitor exclusive passa · Dispositivo Vivo",
  "SLVERR — ERR=SLV∧BVALID slave error response · Living Device":
    "SLVERR — ERR=SLV∧BVALID resposta de erro de slave · Dispositivo Vivo",
  "DECERR — ERR=DEC∧BVALID decode error response · Living Device":
    "DECERR — ERR=DEC∧BVALID resposta de erro de decode · Dispositivo Vivo",
  "APB enable — ACC=PSEL∧PENABLE access phase · Living Device":
    "APB enable — ACC=PSEL∧PENABLE fase de acesso · Dispositivo Vivo",
  "AHB HTRANS — GO=NSEQ∧HREADY nonseq transfer accepts · Living Device":
    "AHB HTRANS — GO=NSEQ∧HREADY transfer nonseq aceita · Dispositivo Vivo",
  "Bimodal — TK=SAT∧BR saturating counter predicts taken · Living Device":
    "Bimodal — TK=SAT∧BR contador saturante prediz taken · Dispositivo Vivo",
  "Gshare — TK=IDX∧BR global history XOR PC indexes PHT · Living Device":
    "Gshare — TK=IDX∧BR historia global XOR PC indexa PHT · Dispositivo Vivo",
  "Rename — MAP=DST∧FREE allocate phys reg for arch dst · Living Device":
    "Rename — MAP=DST∧FREE aloca phys reg para dst arch · Dispositivo Vivo",
  "Free-list — STALL=EMPTY∧NEED rename stalls without free phys · Living Device":
    "Free-list — STALL=EMPTY∧NEED rename trava sem phys livre · Dispositivo Vivo",
  "RAT map — PHYS=SRC∧VALID arch src reads renamed phys · Living Device":
    "RAT map — PHYS=SRC∧VALID src arch le phys renomeado · Dispositivo Vivo",
  "Snapshot — SAVE=BR∧ALLOC checkpoint RAT at branch · Living Device":
    "Snapshot — SAVE=BR∧ALLOC checkpoint do RAT no branch · Dispositivo Vivo",
  "Nuke — KILL=MIS∧YOUNG squash younger after mispredict · Living Device":
    "Nuke — KILL=MIS∧YOUNG squash younger apos mispredict · Dispositivo Vivo",
  "Replay — RE=NACK∧ISS re-issue after load wake fail · Living Device":
    "Replay — RE=NACK∧ISS re-issue apos falha de wake de load · Dispositivo Vivo",
  "VIH — HI=VIN∧VIH input meets high threshold · Living Device":
    "VIH — HI=VIN∧VIH input atinge limiar alto · Dispositivo Vivo",
  "VIL — LO=VIN∧VIL input meets low threshold · Living Device":
    "VIL — LO=VIN∧VIL input atinge limiar baixo · Dispositivo Vivo",
  "VOH — OK=OUT1∧VOH output high meets VOH min · Living Device":
    "VOH — OK=OUT1∧VOH saida alta atinge minimo VOH · Dispositivo Vivo",
  "VOL — OK=OUT0∧VOL output low meets VOL max · Living Device":
    "VOL — OK=OUT0∧VOL saida baixa atinge maximo VOL · Dispositivo Vivo",
  "Fan-in — OK=LOADS∧BUDGET inputs within gate budget · Living Device":
    "Fan-in — OK=LOADS∧BUDGET inputs dentro do orcamento do gate · Dispositivo Vivo",
  "Contention X — X=D0∧D1 two drivers fight · Living Device":
    "Contencao X — X=D0∧D1 dois drivers brigam · Dispositivo Vivo",
  "Wire-OR — BUS=A∧B both release high side · Living Device":
    "Wire-OR — BUS=A∧B ambos soltam o lado high · Dispositivo Vivo",
  "Pull-down — LO=FLOAT∧PD weak pull holds low · Living Device":
    "Pull-down — LO=FLOAT∧PD pull fraco segura low · Dispositivo Vivo",
  "MESI-I — I=INV∧HIT line drops to Invalid · Living Device":
    "MESI-I — I=INV∧HIT linha cai para Invalid · Dispositivo Vivo",
  "L2 hit — HIT=TAG∧V inclusive L2 answers · Living Device":
    "L2 hit — HIT=TAG∧V L2 inclusivo responde · Dispositivo Vivo",
  "L2 miss — MEM=MISS1∧MISS2 both levels miss to memory · Living Device":
    "L2 miss — MEM=MISS1∧MISS2 ambos niveis missam para memoria · Dispositivo Vivo",
  "Line fill — FILL=MISS∧DATA install returned line · Living Device":
    "Line fill — FILL=MISS∧DATA instala linha retornada · Dispositivo Vivo",
  "Critical word — CW=FIRST∧NEED critical beat unblocks early · Living Device":
    "Critical word — CW=FIRST∧NEED beat critico desbloqueia cedo · Dispositivo Vivo",
  "PTE W — OK=V∧W valid writable leaf · Living Device":
    "PTE W — OK=V∧W leaf valid gravavel · Dispositivo Vivo",
  "PTE X — OK=V∧X valid executable leaf · Living Device":
    "PTE X — OK=V∧X leaf valid executavel · Dispositivo Vivo",
  "I-cache hit — HIT=TAG∧V fetch hits instruction cache · Living Device":
    "I-cache hit — HIT=TAG∧V fetch acerta cache de instrucao · Dispositivo Vivo",
  "AWLEN — N=LEN∧AW burst length latched on AW fire · Living Device":
    "AWLEN — N=LEN∧AW comprimento de burst travado no fire de AW · Dispositivo Vivo",
  "AWBURST — OK=INCR∧AW incremental burst accepted · Living Device":
    "AWBURST — OK=INCR∧AW burst incremental aceito · Dispositivo Vivo",
  "AXSIZE — OK=SIZE∧AW beat width legal on fire · Living Device":
    "AXSIZE — OK=SIZE∧AW largura de beat legal no fire · Dispositivo Vivo",
  "QoS — WIN=HI∧REQ high-priority request wins · Living Device":
    "QoS — WIN=HI∧REQ pedido high-priority vence · Dispositivo Vivo",
  "Narrow — PACK=NARR∧W pack narrow beat into lane · Living Device":
    "Narrow — PACK=NARR∧W empacota beat narrow na lane · Dispositivo Vivo",
  "Wishbone — BUS=CYC∧STB classic cycle strobe · Living Device":
    "Wishbone — BUS=CYC∧STB strobe de ciclo classic · Dispositivo Vivo",
  "TileLink A — A=AVALID∧AREADY request channel fire · Living Device":
    "TileLink A — A=AVALID∧AREADY fire do canal de request · Dispositivo Vivo",
  "AXI LOCK — EX=LOCK∧AW locked sequence starts · Living Device":
    "AXI LOCK — EX=LOCK∧AW sequencia locked comeca · Dispositivo Vivo",
  "Illegal — ILL=BAD∧DEC undecodable op traps · Living Device":
    "Ilegal — ILL=BAD∧DEC op indecodificavel faz trap · Dispositivo Vivo",
  "EBREAK — TRAP=BRK∧M breakpoint enters debug trap · Living Device":
    "EBREAK — TRAP=BRK∧M breakpoint entra em trap de debug · Dispositivo Vivo",
  "MTVAL — SAVE=TRAP∧BAD capture faulting address/instr · Living Device":
    "MTVAL — SAVE=TRAP∧BAD captura endereco/instr com fault · Dispositivo Vivo",
  "Priv-M — OK=NEED∧M M-mode privilege allows CSR · Living Device":
    "Priv-M — OK=NEED∧M privilegio modo M permite CSR · Dispositivo Vivo",
  "Trap entry — TAKE=EXC∧EN exception vectors when enabled · Living Device":
    "Entrada de trap — TAKE=EXC∧EN excecao vetora quando habilitada · Dispositivo Vivo",
  "IRQ take — TAKE=PEND∧MIE pending interrupt taken · Living Device":
    "Take de IRQ — TAKE=PEND∧MIE interrupt pending tomado · Dispositivo Vivo",
  "Cause exc — CODE=EXC∧SAVE exception code written · Living Device":
    "Cause exc — CODE=EXC∧SAVE codigo de excecao escrito · Dispositivo Vivo",
  "Vectored — VEC=MODE∧IRQ vectored MTVEC adds cause·4 · Living Device":
    "Vetorado — VEC=MODE∧IRQ MTVEC vetorado soma cause·4 · Dispositivo Vivo",
  "TileLink D — D=DVALID∧DREADY response channel fire · Living Device":
    "TileLink D — D=DVALID∧DREADY fire do canal de response · Dispositivo Vivo",
  "CHI req — GO=REQ∧CRED request advances with credit · Living Device":
    "CHI req — GO=REQ∧CRED request avanca com credito · Dispositivo Vivo",
  "AxCACHE — OK=CACHE∧AW cache attrs latched on fire · Living Device":
    "AxCACHE — OK=CACHE∧AW attrs de cache travados no fire · Dispositivo Vivo",
  "AxPROT — OK=PROT∧AW privilege/secure attrs on fire · Living Device":
    "AxPROT — OK=PROT∧AW attrs de privilegio/secure no fire · Dispositivo Vivo",
  "Region — SEL=HIT∧AW decode region on address fire · Living Device":
    "Regiao — SEL=HIT∧AW decode de regiao no fire de endereco · Dispositivo Vivo",
  "Upsizer — UP=NARR∧FULL gather narrow beats to wide · Living Device":
    "Upsizer — UP=NARR∧FULL junta beats narrow para wide · Dispositivo Vivo",
  "Downsizer — DOWN=WIDE∧NEED split wide beat to narrow · Living Device":
    "Downsizer — DOWN=WIDE∧NEED parte beat wide para narrow · Dispositivo Vivo",
  "AWCACHE — OK=BUF∧AW bufferable write attr on fire · Living Device":
    "AWCACHE — OK=BUF∧AW attr de write bufferable no fire · Dispositivo Vivo",
  "TAGE — TK=TAG∧BR tagged geometric history hits · Living Device":
    "TAGE — TK=TAG∧BR hits de historia geometrica tagged · Dispositivo Vivo",
  "BTB update — UP=MIS∧BR install correct target after miss · Living Device":
    "Update BTB — UP=MIS∧BR instala alvo correto apos miss · Dispositivo Vivo",
  "Issue port — ISS=RDY∧PORT ready op claims free port · Living Device":
    "Porta de issue — ISS=RDY∧PORT op ready reivindica porta livre · Dispositivo Vivo",
  "ALU issue — GO=ALU∧RDY ALU op issues when ready · Living Device":
    "Issue ALU — GO=ALU∧RDY op ALU faz issue quando ready · Dispositivo Vivo",
  "MEM issue — GO=MEM∧RDY load/store issues when ready · Living Device":
    "Issue mem — GO=MEM∧RDY load/store faz issue quando ready · Dispositivo Vivo",
  "LSQ load — Q=LD∧ADDR allocate load queue entry · Living Device":
    "Load LSQ — Q=LD∧ADDR aloca entrada na fila de load · Dispositivo Vivo",
  "LSQ store — Q=ST∧DATA allocate store queue entry · Living Device":
    "Store LSQ — Q=ST∧DATA aloca entrada na fila de store · Dispositivo Vivo",
  "RAS mis — FIX=RET∧MIS repair stack after return mispredict · Living Device":
    "RAS mis — FIX=RET∧MIS repara pilha apos mispredict de return · Dispositivo Vivo",
  "Priority — SEL=HIT∧EN first match wins when enabled · Living Device":
    "Priority — SEL=HIT∧EN primeiro match vence quando habilitado · Dispositivo Vivo",
  "Unique case — BAD=A∧B two matches violate unique · Living Device":
    "Unique-case — BAD=A∧B dois matches violam unique · Dispositivo Vivo",
  "Full case — OK=COV∧EN all bins covered when checked · Living Device":
    "Full-case — OK=COV∧EN todos bins cobertos quando checado · Dispositivo Vivo",
  "Dont-care — OPT=DC∧USE synthesizer may assign freely · Living Device":
    "Dont-care — OPT=DC∧USE sintetizador pode assign livre · Dispositivo Vivo",
  "X-prop — XOUT=XIN∧SENS X rides sensitive path · Living Device":
    "X-prop — XOUT=XIN∧SENS X anda em caminho sensivel · Dispositivo Vivo",
  "Comb loop — LOOP=FB∧EN combinational feedback flagged · Living Device":
    "Comb-loop — LOOP=FB∧EN feedback combinacional marcado · Dispositivo Vivo",
  "Synth-OK — OK=RTL∧RULE construct is synthesizable · Living Device":
    "Synth-OK — OK=RTL∧RULE construto e sintetizavel · Dispositivo Vivo",
  "Casez — HIT=PAT∧Z Z-bits wildcard the match · Living Device":
    "Casez — HIT=PAT∧Z bits Z fazem wildcard no match · Dispositivo Vivo",
  "Ratioed — OK=PD∧PU pull-down beats weak pull-up · Living Device":
    "Ratioed — OK=PD∧PU pull-down vence pull-up fraco · Dispositivo Vivo",
  "Pseudo-nMOS — LO=N∧LOAD nMOS fights load to low · Living Device":
    "Pseudo-nMOS — LO=N∧LOAD nMOS luta com load para low · Dispositivo Vivo",
  "Domino — DYN=EVAL∧PD evaluate discharges dynamic node · Living Device":
    "Domino — DYN=EVAL∧PD evaluate descarrega no dinamico · Dispositivo Vivo",
  "Charge share — DROP=SHARE∧FLOAT dynamic node droops · Living Device":
    "Charge share — DROP=SHARE∧FLOAT no dinamico cai · Dispositivo Vivo",
  "Leak — I=OFF∧STACK off devices still leak through stack · Living Device":
    "Leak — I=OFF∧STACK devices off ainda vazam pelo stack · Dispositivo Vivo",
  "Stack pMOS — PU=A∧B series pMOS pull-up path · Living Device":
    "Stack pMOS — PU=A∧B caminho de pull-up pMOS em serie · Dispositivo Vivo",
  "pMOS pass — OUT=EN∧IN pMOS passes strong 1 · Living Device":
    "Pass pMOS — OUT=EN∧IN pMOS passa 1 forte · Dispositivo Vivo",
  "Footer — FOOT=CLK∧PD evaluate footer enables stack · Living Device":
    "Footer — FOOT=CLK∧PD footer de evaluate habilita stack · Dispositivo Vivo",
  "Safe FSM — SAFE=BAD∧EN illegal state forces recovery · Living Device":
    "FSM safe — SAFE=BAD∧EN estado ilegal forca recovery · Dispositivo Vivo",
  "Illegal state — ILL=A∧B multi-hot encoding illegal · Living Device":
    "Estado ilegal — ILL=A∧B encoding multi-hot ilegal · Dispositivo Vivo",
  "Vending — DISP=COIN∧SEL paid select dispenses · Living Device":
    "Vending — DISP=COIN∧SEL pago e select dispensa · Dispositivo Vivo",
  "UART FSM — RX=START∧IDLE start bit leaves idle · Living Device":
    "FSM UART — RX=START∧IDLE start bit sai de idle · Dispositivo Vivo",
  "Hamming dist — HD=D0∧D1 two bits differ · Living Device":
    "Dist Hamming — HD=D0∧D1 dois bits diferem · Dispositivo Vivo",
  "Reset state — INIT=RST∧GO forced initial on release · Living Device":
    "Estado de reset — INIT=RST∧GO inicial forcado no release · Dispositivo Vivo",
  "Gray enc — G=B∧SH binary to Gray bit · Living Device":
    "Encode Gray — G=B∧SH bit binario para Gray · Dispositivo Vivo",
  "Overlap Mealy — MEALY=IN∧ST input with state fires early · Living Device":
    "Mealy overlap — MEALY=IN∧ST input com estado dispara cedo · Dispositivo Vivo",
  "Min period — TMIN=TCO∧LOGIC clock period bottoms out · Living Device":
    "Periodo minimo — TMIN=TCO∧LOGIC periodo de clock no piso · Dispositivo Vivo",
  "Jitter — JIT=EDGE∧NOISE edge wanders with noise · Living Device":
    "Jitter — JIT=EDGE∧NOISE borda vagueia com ruido · Dispositivo Vivo",
  "Multi-cycle — OK=PATH∧N path allowed N cycles · Living Device":
    "Multi-cycle — OK=PATH∧N caminho permitido em N ciclos · Dispositivo Vivo",
  "False path — FP=EXC∧TIMED excepted path skipped in STA · Living Device":
    "False-path — FP=EXC∧TIMED caminho exceptado pulado no STA · Dispositivo Vivo",
  "Slack — POS=REQ∧ARR required beats arrival · Living Device":
    "Slack — POS=REQ∧ARR required bate arrival · Dispositivo Vivo",
  "Uncertainty — UNC=JIT∧SKEW clock uncertainty budget · Living Device":
    "Uncertainty — UNC=JIT∧SKEW budget de uncertainty de clock · Dispositivo Vivo",
  "Duty cycle — OK=HI∧LO both half-cycles meet pulse · Living Device":
    "Duty cycle — OK=HI∧LO ambos meios-ciclos batem o pulso · Dispositivo Vivo",
  "Reconverge — CRPR=A∧B common path pessimism removed · Living Device":
    "Reconverge — CRPR=A∧B pessimismo de trecho comum removido · Dispositivo Vivo",
  "MOESI-O — O=DIRTY∧SHARE owned shared dirty · Living Device":
    "MOESI-O — O=DIRTY∧SHARE owned shared dirty · Dispositivo Vivo",
  "Dir own — OWN=HOME∧REQ directory tracks owner · Living Device":
    "Dir own — OWN=HOME∧REQ directory rastreia owner · Dispositivo Vivo",
  "STLB — HIT=L1M∧ST L2 TLB hits after L1 miss · Living Device":
    "STLB — HIT=L1M∧ST TLB L2 acerta apos miss L1 · Dispositivo Vivo",
  "G-bit — GLOB=G∧V global PTE skips ASID match · Living Device":
    "G-bit — GLOB=G∧V PTE global pula match de ASID · Dispositivo Vivo",
  "PTE U — OK=V∧U user-mode access allowed · Living Device":
    "PTE U — OK=V∧U acesso user-mode permitido · Dispositivo Vivo",
  "PTE A — SET=ACC∧V accessed bit updates · Living Device":
    "PTE A — SET=ACC∧V bit accessed atualiza · Dispositivo Vivo",
  "PTE D — DIRTY=WR∧V dirty bit on first store · Living Device":
    "PTE D — DIRTY=WR∧V bit dirty no primeiro store · Dispositivo Vivo",
  "MSHR full — STALL=FULL∧MISS no free miss slot · Living Device":
    "MSHR cheio — STALL=FULL∧MISS sem slot de miss livre · Dispositivo Vivo",
  "Priv-S — OK=NEED∧S S-mode privilege allows op · Living Device":
    "Priv-S — OK=NEED∧S privilegio modo S permite op · Dispositivo Vivo",
  "Priv-U — OK=NEED∧U U-mode privilege allows op · Living Device":
    "Priv-U — OK=NEED∧U privilegio modo U permite op · Dispositivo Vivo",
  "PMP R — OK=HIT∧R region allows read · Living Device":
    "PMP R — OK=HIT∧R regiao permite read · Dispositivo Vivo",
  "PMP W — OK=HIT∧W region allows write · Living Device":
    "PMP W — OK=HIT∧W regiao permite write · Dispositivo Vivo",
  "PMP X — OK=HIT∧X region allows execute · Living Device":
    "PMP X — OK=HIT∧X regiao permite execute · Dispositivo Vivo",
  "SATP — VM=MODE∧EN virtual memory mode armed · Living Device":
    "SATP — VM=MODE∧EN modo de memoria virtual armado · Dispositivo Vivo",
  "EPC align — OK=PC∧ALIGN mepc holds aligned return · Living Device":
    "EPC align — OK=PC∧ALIGN mepc segura return alinhado · Dispositivo Vivo",
  "MTVAL zero — Z=TRAP∧NONE no badaddr clears mtval · Living Device":
    "MTVAL zero — Z=TRAP∧NONE sem badaddr limpa mtval · Dispositivo Vivo",
  "Elmore — D=R∧C delay grows with RC · Living Device":
    "Elmore — D=R∧C delay cresce com RC · Dispositivo Vivo",
  "Miller — CM=CGD∧GAIN input sees amplified Cgd · Living Device":
    "Miller — CM=CGD∧GAIN entrada ve Cgd amplificado · Dispositivo Vivo",
  "Trip — SW=VIN∧MID switch when Vin crosses midpoint · Living Device":
    "Trip — SW=VIN∧MID comuta quando Vin cruza midpoint · Dispositivo Vivo",
  "FO4 — OK=DRV∧FO4 fanout-of-4 is the unit delay · Living Device":
    "FO4 — OK=DRV∧FO4 fanout-of-4 e o delay unitario · Dispositivo Vivo",
  "Noise budget — OK=NMH∧NML both margins positive · Living Device":
    "Budget de ruido — OK=NMH∧NML ambas margens positivas · Dispositivo Vivo",
  "VIL noise — OK=LOW∧NOISE low stays under VIL with noise · Living Device":
    "VIL noise — OK=LOW∧NOISE low fica sob VIL com ruido · Dispositivo Vivo",
  "VIH noise — OK=HIGH∧NOISE high stays over VIH with noise · Living Device":
    "VIH noise — OK=HIGH∧NOISE high fica sobre VIH com ruido · Dispositivo Vivo",
  "Rail sat — RAIL=DRIVE∧SAT output reaches VOH/VOL rail · Living Device":
    "Rail sat — RAIL=DRIVE∧SAT saida alcanca rail VOH/VOL · Dispositivo Vivo",
  "AXI B — B=BVALID∧BREADY write response fire · Living Device":
    "AXI B — B=BVALID∧BREADY fire de write response · Dispositivo Vivo",
  "AXI R — R=RVALID∧RREADY read data fire · Living Device":
    "AXI R — R=RVALID∧RREADY fire de read data · Dispositivo Vivo",
  "AXI exclusive — OK=EXCL∧MATCH exclusive monitor hit · Living Device":
    "AXI exclusive — OK=EXCL∧MATCH hit de monitor exclusive · Dispositivo Vivo",
  "TileLink C — C=CVALID∧CREADY probe ack fire · Living Device":
    "TileLink C — C=CVALID∧CREADY fire de probe ack · Dispositivo Vivo",
  "CHI snoop — GO=SNP∧CRED snoop with credit · Living Device":
    "CHI snoop — GO=SNP∧CRED snoop com credit · Dispositivo Vivo",
  "NoC VC — GO=FLIT∧VC virtual channel admits flit · Living Device":
    "NoC VC — GO=FLIT∧VC virtual channel admite flit · Dispositivo Vivo",
  "ID CAM — HIT=ID∧TAG response ID matches outstanding · Living Device":
    "ID CAM — HIT=ID∧TAG ID de response bate outstanding · Dispositivo Vivo",
  "WRAP burst — OK=WRAP∧BOUND address wraps at boundary · Living Device":
    "WRAP burst — OK=WRAP∧BOUND address wrapa no boundary · Dispositivo Vivo",
  "ROB full — STALL=DISP∧FULL rename stalls when ROB full · Living Device":
    "ROB cheio — STALL=DISP∧FULL rename stall quando ROB cheio · Dispositivo Vivo",
  "IQ empty — IDLE=SCHED∧EMPTY scheduler idles when IQ empty · Living Device":
    "IQ vazio — IDLE=SCHED∧EMPTY scheduler idle quando IQ vazio · Dispositivo Vivo",
  "LSQ full — STALL=MEM∧FULL mem dispatch stalls when LSQ full · Living Device":
    "LSQ cheio — STALL=MEM∧FULL mem dispatch stall quando LSQ cheio · Dispositivo Vivo",
  "Store forward — FWD=LD∧MATCH load takes younger store data · Living Device":
    "Store forward — FWD=LD∧MATCH load pega data de store mais novo · Dispositivo Vivo",
  "Load kill — KILL=LD∧VIOL order violation kills load · Living Device":
    "Load kill — KILL=LD∧VIOL violacao de ordem mata load · Dispositivo Vivo",
  "TAGE alloc — NEW=MISS∧ALLOC allocate tagged entry on miss · Living Device":
    "TAGE alloc — NEW=MISS∧ALLOC aloca entrada tagged no miss · Dispositivo Vivo",
  "BTB full — EVICT=BR∧FULL new branch evicts BTB way · Living Device":
    "BTB cheio — EVICT=BR∧FULL branch novo evicta way do BTB · Dispositivo Vivo",
  "RAS full — DROP=CALL∧FULL call drops when RAS full · Living Device":
    "RAS cheio — DROP=CALL∧FULL call dropa quando RAS cheio · Dispositivo Vivo",
  "Consensus — Y=XY∧X'Y consensus term is Y · Living Device":
    "Consensus — Y=XY∧X'Y termo de consensus e Y · Dispositivo Vivo",
  "Shannon — F=X∧F(X=1) expand on X cofactor · Living Device":
    "Shannon — F=X∧F(X=1) expanda no cofator de X · Dispositivo Vivo",
  "Quine — PI=M1∧M2 adjacent minterms merge to prime · Living Device":
    "Quine — PI=M1∧M2 minterms adjacentes viram primo · Dispositivo Vivo",
  "Absorb — Y=A∨AB simplifies to A · Living Device":
    "Absorb — Y=A∨AB simplifica para A · Dispositivo Vivo",
  "Distribute — Y=A∧(B∨C) factors across OR · Living Device":
    "Distribute — Y=A∧(B∨C) fatora sobre OR · Dispositivo Vivo",
  "DeMorgan — Y=A'∧B' equals (A∨B)' · Living Device":
    "DeMorgan — Y=A'∧B' igual a (A∨B)' · Dispositivo Vivo",
  "Dual — OR=AND∧SWAP dual swaps AND/OR and 0/1 · Living Device":
    "Dual — OR=AND∧SWAP dual troca AND/OR e 0/1 · Dispositivo Vivo",
  "Unate — U=F∧MONO function monotone in the variable · Living Device":
    "Unate — U=F∧MONO funcao monotona na variavel · Dispositivo Vivo",
  "Casex — HIT=PAT∧X X-bits wild-match · Living Device":
    "Casex — HIT=PAT∧X bits X fazem wild-match · Dispositivo Vivo",
  "Unique if — BAD=A∧B two true branches conflict · Living Device":
    "Unique if — BAD=A∧B duas branches true conflitam · Dispositivo Vivo",
  "Priority if — HIT=FIRST∧EN first true branch wins · Living Device":
    "Priority if — HIT=FIRST∧EN primeira branch true vence · Dispositivo Vivo",
  "Inferred latch — LAT=IF∧MISS incomplete if holds · Living Device":
    "Latch inferido — LAT=IF∧MISS if incompleto segura · Dispositivo Vivo",
  "Blocking — NOW=SEQ∧SAME = updates immediately · Living Device":
    "Blocking — NOW=SEQ∧SAME = atualiza na hora · Dispositivo Vivo",
  "NBA — Q=CLK∧D <= updates after region · Living Device":
    "NBA — Q=CLK∧D <= atualiza depois da regiao · Dispositivo Vivo",
  "always_comb — OK=SENS∧FULL complete combo sensitivity · Living Device":
    "always_comb — OK=SENS∧FULL sensitivity combo completa · Dispositivo Vivo",
  "genvar — OK=GEN∧N generate loop elaborates N · Living Device":
    "genvar — OK=GEN∧N loop generate elabora N · Dispositivo Vivo",
  "AXI W — W=WVALID∧WREADY write data fire · Living Device":
    "AXI W — W=WVALID∧WREADY fire de write data · Dispositivo Vivo",
  "AXI AW — AW=AWVALID∧AWREADY write addr fire · Living Device":
    "AXI AW — AW=AWVALID∧AWREADY fire de write addr · Dispositivo Vivo",
  "TileLink B — B=BVALID∧BREADY probe fire · Living Device":
    "TileLink B — B=BVALID∧BREADY fire de probe · Dispositivo Vivo",
  "TileLink E — E=EVALID∧EREADY grant-ack fire · Living Device":
    "TileLink E — E=EVALID∧EREADY fire de grant-ack · Dispositivo Vivo",
  "CHI DAT — GO=DAT∧CRED data flit with credit · Living Device":
    "CHI DAT — GO=DAT∧CRED flit de data com credit · Dispositivo Vivo",
  "CHI RSP — GO=RSP∧CRED response with credit · Living Device":
    "CHI RSP — GO=RSP∧CRED response com credit · Dispositivo Vivo",
  "WLAST — DONE=W∧LAST last write beat ends burst · Living Device":
    "WLAST — DONE=W∧LAST ultimo beat de write termina burst · Dispositivo Vivo",
  "RLAST — DONE=R∧LAST last read beat ends burst · Living Device":
    "RLAST — DONE=R∧LAST ultimo beat de read termina burst · Dispositivo Vivo",
  "MTVEC base — PC=BASE∧TRAP trap jumps to base · Living Device":
    "MTVEC base — PC=BASE∧TRAP trap salta para base · Dispositivo Vivo",
  "MEDELEG — S=EXC∧DELEG exception delegates to S · Living Device":
    "MEDELEG — S=EXC∧DELEG exception delega para S · Dispositivo Vivo",
  "MIDELEG — S=IRQ∧DELEG interrupt delegates to S · Living Device":
    "MIDELEG — S=IRQ∧DELEG interrupt delega para S · Dispositivo Vivo",
  "STVEC — PC=BASE∧S S-mode trap vector base · Living Device":
    "STVEC — PC=BASE∧S vetor de trap modo S · Dispositivo Vivo",
  "SEPC — SAVE=TRAP∧PC sepc captures return PC · Living Device":
    "SEPC — SAVE=TRAP∧PC sepc captura return PC · Dispositivo Vivo",
  "SCAUSE — W=TRAP∧CODE scause writes cause · Living Device":
    "SCAUSE — W=TRAP∧CODE scause escreve cause · Dispositivo Vivo",
  "SIE — TAKE=PEND∧SIE S-mode interrupt enable · Living Device":
    "SIE — TAKE=PEND∧SIE enable de interrupt modo S · Dispositivo Vivo",
  "STVAL — V=TRAP∧BAD stval captures badaddr · Living Device":
    "STVAL — V=TRAP∧BAD stval captura badaddr · Dispositivo Vivo",
  "MESI-F — F=FWD∧HIT forwarder supplies shared line · Living Device":
    "MESI-F — F=FWD∧HIT forwarder entrega linha shared · Dispositivo Vivo",
  "Dir inv — ACK=DIR∧INV directory invalidates sharers · Living Device":
    "Dir inv — ACK=DIR∧INV directory invalida sharers · Dispositivo Vivo",
  "Way pred — OK=PRED∧HIT predicted way hits · Living Device":
    "Way pred — OK=PRED∧HIT way prevista bate · Dispositivo Vivo",
  "NRU — EVICT=REF∧VICT not-recently-used victim · Living Device":
    "NRU — EVICT=REF∧VICT vitima not-recently-used · Dispositivo Vivo",
  "RRPV — EVICT=MAX∧MISS re-ref interval victim · Living Device":
    "RRPV — EVICT=MAX∧MISS vitima re-ref interval · Dispositivo Vivo",
  "Incl L2 — OK=L1∧L2 L1 line also in inclusive L2 · Living Device":
    "Incl L2 — OK=L1∧L2 linha L1 tambem no L2 inclusivo · Dispositivo Vivo",
  "MSHR merge — MERGE=MISS∧SAME second miss merges to MSHR · Living Device":
    "MSHR merge — MERGE=MISS∧SAME segundo miss mergeia · Dispositivo Vivo",
  "TLB shoot — DROP=SHOOT∧MATCH shootdown drops matching entries · Living Device":
    "TLB shoot — DROP=SHOOT∧MATCH shootdown dropa entradas matching · Dispositivo Vivo",
  "ROB retire — RET=HEAD∧DONE oldest done commits · Living Device":
    "ROB retire — RET=HEAD∧DONE mais velho done commit · Dispositivo Vivo",
  "IQ wake — RDY=SRC∧WAKE source ready after wake · Living Device":
    "IQ wake — RDY=SRC∧WAKE source ready apos wake · Dispositivo Vivo",
  "LDQ order — OK=LD∧OLDER load respects older stores · Living Device":
    "LDQ order — OK=LD∧OLDER load respeita stores mais velhos · Dispositivo Vivo",
  "Store age — PICK=MATCH∧OLD oldest matching store wins · Living Device":
    "Store age — PICK=MATCH∧OLD store matching mais velho vence · Dispositivo Vivo",
  "Wake bus — WAKE=TAG∧COMP complete broadcasts wake · Living Device":
    "Wake bus — WAKE=TAG∧COMP complete faz broadcast de wake · Dispositivo Vivo",
  "Age select — ISS=RDY∧OLD oldest ready issues · Living Device":
    "Age select — ISS=RDY∧OLD ready mais velho emite · Dispositivo Vivo",
  "Br free — FREE=MISP∧SNAP mispredict restores freelist · Living Device":
    "Br free — FREE=MISP∧SNAP mispredict restaura freelist · Dispositivo Vivo",
  "ALU port1 — ISS=RDY∧P1 second ALU port issues · Living Device":
    "ALU port1 — ISS=RDY∧P1 segunda porta ALU emite · Dispositivo Vivo",
  "Eye mask — OK=OPEN∧MASK eye clears the mask · Living Device":
    "Eye mask — OK=OPEN∧MASK eye limpa a mascara · Dispositivo Vivo",
  "ISI — ISI=PREV∧CUR prior symbol spills into current · Living Device":
    "ISI — ISI=PREV∧CUR simbolo previo derrama no atual · Dispositivo Vivo",
  "Ringing — RING=EDGE∧LC edge excites LC ring · Living Device":
    "Ringing — RING=EDGE∧LC borda excita ring LC · Dispositivo Vivo",
  "Overshoot — OS=FAST∧Z fast edge overshoots rail · Living Device":
    "Overshoot — OS=FAST∧Z borda rapida overshoota rail · Dispositivo Vivo",
  "BER — OK=SNR∧EYE link meets bit-error budget · Living Device":
    "BER — OK=SNR∧EYE link atende budget de bit-error · Dispositivo Vivo",
  "PJIT — PJ=DATA∧EDGE data-dependent edge jitter · Living Device":
    "PJIT — PJ=DATA∧EDGE jitter de borda dependente de data · Dispositivo Vivo",
  "Xtalk — XT=AGG∧COUP aggressor couples into victim · Living Device":
    "Xtalk — XT=AGG∧COUP aggressor acopla na victim · Dispositivo Vivo",
  "SSO — BOUNCE=N∧L many drivers bounce ground · Living Device":
    "SSO — BOUNCE=N∧L muitos drivers bounceiam ground · Dispositivo Vivo",
  "AXI AR — AR=ARVALID∧ARREADY read addr fire · Living Device":
    "AXI AR — AR=ARVALID∧ARREADY fire de read addr · Dispositivo Vivo",
  "ARLEN — HOLD=AR∧LEN read burst length latches · Living Device":
    "ARLEN — HOLD=AR∧LEN comprimento de burst de read latcha · Dispositivo Vivo",
  "AWID — TAG=AW∧ID write id tags outstanding · Living Device":
    "AWID — TAG=AW∧ID id de write marca outstanding · Dispositivo Vivo",
  "ARID — TAG=AR∧ID read id tags outstanding · Living Device":
    "ARID — TAG=AR∧ID id de read marca outstanding · Dispositivo Vivo",
  "AxBURST — OK=AX∧TYPE burst type accepted · Living Device":
    "AxBURST — OK=AX∧TYPE tipo de burst aceito · Dispositivo Vivo",
  "FIXED burst — SAME=FIXED∧BEAT address stays put · Living Device":
    "FIXED burst — SAME=FIXED∧BEAT address fica parado · Dispositivo Vivo",
  "AxLOCK — EX=AX∧LOCK exclusive attr armed · Living Device":
    "AxLOCK — EX=AX∧LOCK attr exclusive armado · Dispositivo Vivo",
  "QoS narrow — GO=HI∧WIN high QoS wins the port · Living Device":
    "QoS narrow — GO=HI∧WIN QoS alto ganha a porta · Dispositivo Vivo",
  "SPIE — SAVE=TRAP∧SIE prior SIE saved on trap · Living Device":
    "SPIE — SAVE=TRAP∧SIE SIE previo salvo no trap · Dispositivo Vivo",
  "MPIE — SAVE=TRAP∧MIE prior MIE saved on trap · Living Device":
    "MPIE — SAVE=TRAP∧MIE MIE previo salvo no trap · Dispositivo Vivo",
  "SPP — SPP=TRAP∧PREV prior privilege saved · Living Device":
    "SPP — SPP=TRAP∧PREV privilegio previo salvo · Dispositivo Vivo",
  "MPP — MPP=TRAP∧PREV prior mode saved for MRET · Living Device":
    "MPP — MPP=TRAP∧PREV modo previo salvo para MRET · Dispositivo Vivo",
  "MPRV — MPP=MPRV∧LOAD load uses MPP privilege · Living Device":
    "MPRV — MPP=MPRV∧LOAD load usa privilegio MPP · Dispositivo Vivo",
  "SUM — OK=SUM∧U S may access user pages · Living Device":
    "SUM — OK=SUM∧U S pode acessar paginas user · Dispositivo Vivo",
  "TVM — TRAP=TVM∧SATP S SATP access traps · Living Device":
    "TVM — TRAP=TVM∧SATP acesso SATP modo S trapa · Dispositivo Vivo",
  "TSR — TRAP=TSR∧SRET SRET traps when TSR set · Living Device":
    "TSR — TRAP=TSR∧SRET SRET trapa quando TSR set · Dispositivo Vivo",
  "Unreach — BAD=ENC∧NREACH encoding never entered · Living Device":
    "Unreach — BAD=ENC∧NREACH encoding nunca entrado · Dispositivo Vivo",
  "Dead state — DEAD=IN∧STUCK no exit from state · Living Device":
    "Dead state — DEAD=IN∧STUCK sem saida do estado · Dispositivo Vivo",
  "Lock-in — LOCK=ERR∧HOLD fault locks until reset · Living Device":
    "Lock-in — LOCK=ERR∧HOLD fault trava ate reset · Dispositivo Vivo",
  "Cov arc — HIT=FROM∧TO transition arc covered · Living Device":
    "Cov arc — HIT=FROM∧TO arco de transicao coberto · Dispositivo Vivo",
  "Onehot decode — OH=BIN∧EN binary decodes one-hot · Living Device":
    "Onehot decode — OH=BIN∧EN binary decodifica one-hot · Dispositivo Vivo",
  "Default X — GO=UNK∧SAFE unknown maps to safe · Living Device":
    "Default X — GO=UNK∧SAFE unknown mapeia para safe · Dispositivo Vivo",
  "Min Hamming — D1=A∧B adjacent codes differ by one · Living Device":
    "Min Hamming — D1=A∧B codigos adjacentes diferem por um · Dispositivo Vivo",
  "Sync release — SYNC=ASYNC∧CLK reset releases on clock · Living Device":
    "Sync release — SYNC=ASYNC∧CLK reset libera no clock · Dispositivo Vivo",
  "VIPT alias — ALIAS=VTAG∧PTAG same index different page · Living Device":
    "VIPT alias — ALIAS=VTAG∧PTAG mesmo index pagina diferente · Dispositivo Vivo",
  "TLB miss — WALK=LOOKUP∧MISS start page-table walk · Living Device":
    "TLB miss — WALK=LOOKUP∧MISS inicia page-table walk · Dispositivo Vivo",
  "Page fault — FAULT=WALK∧BAD invalid PTE traps · Living Device":
    "Page fault — FAULT=WALK∧BAD PTE invalida trap · Dispositivo Vivo",
  "False share — BOUNCE=LINE∧CORE same line different words · Living Device":
    "False share — BOUNCE=LINE∧CORE mesma linha words diferentes · Dispositivo Vivo",
  "Fill buffer — FILL=MISS∧SLOT allocate fill buffer entry · Living Device":
    "Fill buffer — FILL=MISS∧SLOT aloca entrada de fill buffer · Dispositivo Vivo",
  "Write allocate — ALLOC=STORE∧MISS miss allocates on store · Living Device":
    "Write allocate — ALLOC=STORE∧MISS miss aloca em store · Dispositivo Vivo",
  "PTE G — KEEP=GLOBAL∧SFENCE global survives ASID flush · Living Device":
    "PTE G — KEEP=GLOBAL∧SFENCE global sobrevive flush ASID · Dispositivo Vivo",
  "Exclusive cache — EXCL=L1∧L2 line not in both levels · Living Device":
    "Exclusive cache — EXCL=L1∧L2 linha nao nos dois niveis · Dispositivo Vivo",
  "BHT taken — PRED=IDX∧TAKEN table predicts taken · Living Device":
    "BHT taken — PRED=IDX∧TAKEN tabela prediz taken · Dispositivo Vivo",
  "Mispred resolve — FLUSH=RESOLVE∧WRONG squash younger · Living Device":
    "Mispred resolve — FLUSH=RESOLVE∧WRONG squash younger · Dispositivo Vivo",
  "STLF — FWD=ADDR∧OLDER store-to-load forward · Living Device":
    "STLF — FWD=ADDR∧OLDER forward store-to-load · Dispositivo Vivo",
  "Partial fwd — STALL=OVERLAP∧PARTIAL incomplete forward stalls · Living Device":
    "Partial fwd — STALL=OVERLAP∧PARTIAL forward incompleto estola · Dispositivo Vivo",
  "Mem dep — DEP=LOAD∧STORE ambiguous dependence holds · Living Device":
    "Mem dep — DEP=LOAD∧STORE dependencia ambigua segura · Dispositivo Vivo",
  "LDQ full — STALL=ALLOC∧FULL load queue full stalls · Living Device":
    "LDQ full — STALL=ALLOC∧FULL fila de load cheia estola · Dispositivo Vivo",
  "Phys reg — PDEST=RENAME∧FREE allocate physical dest · Living Device":
    "Phys reg — PDEST=RENAME∧FREE aloca dest fisico · Dispositivo Vivo",
  "Freelist — FREE=RETIRE∧OLD recycle old physical · Living Device":
    "Freelist — FREE=RETIRE∧OLD recicla fisico old · Dispositivo Vivo",
  "Exclusive OK — OK=EXCL∧MATCH exclusive store succeeds · Living Device":
    "Exclusive OK — OK=EXCL∧MATCH store exclusive sucede · Dispositivo Vivo",
  "Exclusive fail — FAIL=EXCL∧LOST reservation lost fails · Living Device":
    "Exclusive fail — FAIL=EXCL∧LOST reservation perdida falha · Dispositivo Vivo",
  "AxUSER — PASS=USER∧VALID sideband rides the beat · Living Device":
    "AxUSER — PASS=USER∧VALID sideband anda no beat · Dispositivo Vivo",
  "Beat gap — BUBBLE=GAP∧BURST idle beat inside burst · Living Device":
    "Beat gap — BUBBLE=GAP∧BURST beat idle no burst · Dispositivo Vivo",
  "AXI ATOP — ATOMIC=ATOP∧AW atomic write channel · Living Device":
    "AXI ATOP — ATOMIC=ATOP∧AW write atomico no canal · Dispositivo Vivo",
  "Round-robin — GRANT=REQ∧TURN fair grant on turn · Living Device":
    "Round-robin — GRANT=REQ∧TURN grant fair no turno · Dispositivo Vivo",
  "Weighted RR — GRANT=REQ∧WEIGHT weight wins slot · Living Device":
    "Weighted RR — GRANT=REQ∧WEIGHT weight ganha o slot · Dispositivo Vivo",
  "Priority age — WIN=PRI∧AGE aged priority wins · Living Device":
    "Priority age — WIN=PRI∧AGE priority envelhecida ganha · Dispositivo Vivo",
  "MCAUSE — CAUSE=TRAP∧CODE cause latches on trap · Living Device":
    "MCAUSE — CAUSE=TRAP∧CODE cause latcha no trap · Dispositivo Vivo",
  "MCAUSE interrupt — INT=IRQ∧TRAP interrupt bit set · Living Device":
    "MCAUSE interrupt — INT=IRQ∧TRAP bit interrupt set · Dispositivo Vivo",
  "MSCRATCH — HOLD=SWAP∧VAL scratch holds handler temp · Living Device":
    "MSCRATCH — HOLD=SWAP∧VAL scratch segura temp do handler · Dispositivo Vivo",
  "SSCRATCH — HOLD=SWAP∧VAL S-mode scratch holds · Living Device":
    "SSCRATCH — HOLD=SWAP∧VAL scratch S-mode segura · Dispositivo Vivo",
  "MIP pending — TAKE=PEND∧EN pending enabled IRQ · Living Device":
    "MIP pending — TAKE=PEND∧EN IRQ pending enabled · Dispositivo Vivo",
  "PMP lock — BLOCK=LOCK∧WRITE locked entry blocks write · Living Device":
    "PMP lock — BLOCK=LOCK∧WRITE entrada locked bloqueia write · Dispositivo Vivo",
  "PMP A — MATCH=MODE∧HIT address mode matches · Living Device":
    "PMP A — MATCH=MODE∧HIT modo de endereco casa · Dispositivo Vivo",
  "Vectored trap — OFFSET=VECT∧IRQ vector adds cause offset · Living Device":
    "Vectored trap — OFFSET=VECT∧IRQ vetor adiciona offset · Dispositivo Vivo",
  "Token bucket — GO=TOKEN∧REQ token allows request · Living Device":
    "Token bucket — GO=TOKEN∧REQ token permite request · Dispositivo Vivo",
  "BW cap — LIMIT=RATE∧OVER over budget is limited · Living Device":
    "BW cap — LIMIT=RATE∧OVER over budget e limitado · Dispositivo Vivo",
  "ID hazard — HAZ=SAME∧OUT same-ID out-of-order hazard · Living Device":
    "ID hazard — HAZ=SAME∧OUT hazard same-ID out-of-order · Dispositivo Vivo",
  "Reorder hold — HOLD=EARLY∧WAIT early beat waits older · Living Device":
    "Reorder hold — HOLD=EARLY∧WAIT beat early espera older · Dispositivo Vivo",
  "AW-W couple — ISSUE=AW∧W address and data both ready · Living Device":
    "AW-W couple — ISSUE=AW∧W address e data prontos · Dispositivo Vivo",
  "B fire — DONE=BVALID∧BREADY write response completes · Living Device":
    "B fire — DONE=BVALID∧BREADY response de write completa · Dispositivo Vivo",
  "AR ready — ACCEPT=ARVALID∧ARREADY read address accepted · Living Device":
    "AR ready — ACCEPT=ARVALID∧ARREADY endereco de read aceito · Dispositivo Vivo",
  "Async FIFO — LEVEL=WR∧RD both sides update level · Living Device":
    "Async FIFO — LEVEL=WR∧RD ambos lados atualizam level · Dispositivo Vivo",
  "Huge page — COVER=HUGE∧HIT one PTE covers many · Living Device":
    "Huge page — COVER=HUGE∧HIT uma PTE cobre muitas · Dispositivo Vivo",
  "Stream pref — PREF=STREAM∧MISS stream miss prefetches next · Living Device":
    "Stream pref — PREF=STREAM∧MISS miss de stream prefetcha next · Dispositivo Vivo",
  "Write combine — COMB=STORE∧MERGE stores merge in buffer · Living Device":
    "Write combine — COMB=STORE∧MERGE stores mergeiam no buffer · Dispositivo Vivo",
  "NC region — BYPASS=NC∧ACCESS noncacheable bypasses cache · Living Device":
    "NC region — BYPASS=NC∧ACCESS noncacheable bypassa cache · Dispositivo Vivo",
  "Dir share — S=SHARE∧READ directory records sharer · Living Device":
    "Dir share — S=SHARE∧READ directory registra sharer · Dispositivo Vivo",
  "Dir owner — M=OWN∧WRITE directory grants owner · Living Device":
    "Dir owner — M=OWN∧WRITE directory concede owner · Dispositivo Vivo",
  "TLB fill — FILL=WALK∧PTE walk installs TLB entry · Living Device":
    "TLB fill — FILL=WALK∧PTE walk instala entry TLB · Dispositivo Vivo",
  "Sectored line — HIT=SECTOR∧VALID sector valid hits · Living Device":
    "Sectored line — HIT=SECTOR∧VALID sector valid hit · Dispositivo Vivo",
  "CHI req — SEND=REQ∧CREDIT request needs credit · Living Device":
    "CHI req — SEND=REQ∧CREDIT request precisa de credit · Dispositivo Vivo",
  "Flit move — MOVE=VALID∧READY flit advances on link · Living Device":
    "Flit move — MOVE=VALID∧READY flit avanca no link · Dispositivo Vivo",
  "Head flit — SETUP=HEAD∧ROUTE head sets up the route · Living Device":
    "Head flit — SETUP=HEAD∧ROUTE head monta a rota · Dispositivo Vivo",
  "Tail flit — FREE=TAIL∧OPEN tail frees the path · Living Device":
    "Tail flit — FREE=TAIL∧OPEN tail libera o caminho · Dispositivo Vivo",
  "Wormhole — HOLD=BODY∧LOCK body holds locked path · Living Device":
    "Wormhole — HOLD=BODY∧LOCK body segura caminho locked · Dispositivo Vivo",
  "VC credit — GO=VC∧CREDIT virtual channel has credit · Living Device":
    "VC credit — GO=VC∧CREDIT virtual channel tem credit · Dispositivo Vivo",
  "Barrier — RELEASE=ARRIVE∧ALL all agents release · Living Device":
    "Barrier — RELEASE=ARRIVE∧ALL todos agents liberam · Dispositivo Vivo",
  "XY route — TURN=DX∧DY dimension order turns · Living Device":
    "XY route — TURN=DX∧DY dimension-order vira · Dispositivo Vivo",
  "MISA — AVAIL=EXT∧EN extension advertised when enabled · Living Device":
    "MISA — AVAIL=EXT∧EN extensao anunciada quando enabled · Dispositivo Vivo",
  "MHARTID — ID=HART∧READ hart id is readable · Living Device":
    "MHARTID — ID=HART∧READ id do hart e legivel · Dispositivo Vivo",
  "SATP PPN — ROOT=MODE∧PPN root page table set · Living Device":
    "SATP PPN — ROOT=MODE∧PPN page-table raiz definida · Dispositivo Vivo",
  "STIMECMP — IRQ=TIME∧CMP timer compare fires · Living Device":
    "STIMECMP — IRQ=TIME∧CMP timer compare dispara · Dispositivo Vivo",
  "SENVCFG — ENV=CFG∧S S-mode env config applies · Living Device":
    "SENVCFG — ENV=CFG∧S config de env S-mode aplica · Dispositivo Vivo",
  "MISA MXL — WIDTH=MXL∧READ XLEN field readable · Living Device":
    "MISA MXL — WIDTH=MXL∧READ campo XLEN legivel · Dispositivo Vivo",
  "SCAUSE interrupt — INT=IRQ∧STRAP S-mode IRQ bit · Living Device":
    "SCAUSE interrupt — INT=IRQ∧STRAP bit IRQ S-mode · Dispositivo Vivo",
  "STVEC vectored — OFF=VECT∧SIRQ S-mode vector offset · Living Device":
    "STVEC vectored — OFF=VECT∧SIRQ offset vetorado S-mode · Dispositivo Vivo",
  "Logical effort — G=CIN∧COUT topology shapes G · Living Device":
    "Esforco logico — G=CIN∧COUT topologia molda G · Dispositivo Vivo",
  "Electrical effort — H=FANOUT∧SIZE electrical load ratio · Living Device":
    "Esforco eletrico — H=FANOUT∧SIZE razao de carga eletrica · Dispositivo Vivo",
  "Branching effort — B=BRANCH∧OFF off-path branching · Living Device":
    "Esforco de branching — B=BRANCH∧OFF branching fora do caminho · Dispositivo Vivo",
  "Path effort — F=G∧H path effort multiplies · Living Device":
    "Esforco de caminho — F=G∧H esforco de caminho multiplica · Dispositivo Vivo",
  "Stage effort — FHAT=F∧N each stage shares effort · Living Device":
    "Esforco de stage — FHAT=F∧N cada stage divide o esforco · Dispositivo Vivo",
  "Tau unit — TAU=RC∧UNIT process time unit · Living Device":
    "Unidade tau — TAU=RC∧UNIT tempo unitario de processo · Dispositivo Vivo",
  "DIBL — LEAK=SHORT∧VDS short-channel barrier lower · Living Device":
    "DIBL — LEAK=SHORT∧VDS barreira de canal curto baixa · Dispositivo Vivo",
  "NP domino — DUAL=EVAL∧PRE dual-rail evaluate · Living Device":
    "NP domino — DUAL=EVAL∧PRE evaluate dual-rail · Dispositivo Vivo",
  "Clock skew — SKEW=LAUNCH∧CAPTURE edge difference · Living Device":
    "Clock skew — SKEW=LAUNCH∧CAPTURE diferenca de borda · Dispositivo Vivo",
  "Useful skew — HELP=LATE∧SETUP late capture helps setup · Living Device":
    "Useful skew — HELP=LATE∧SETUP capture tarde ajuda setup · Dispositivo Vivo",
  "Time borrow — LOAN=TRANSP∧SLACK latch borrows time · Living Device":
    "Time borrow — LOAN=TRANSP∧SLACK latch empresta tempo · Dispositivo Vivo",
  "Pulse latch — Q=PULSE∧D pulsed latch samples · Living Device":
    "Pulse latch — Q=PULSE∧D latch pulsado amostra · Dispositivo Vivo",
  "Scan enable — SHIFT=SE∧CLK scan shift armed · Living Device":
    "Scan enable — SHIFT=SE∧CLK shift de scan armado · Dispositivo Vivo",
  "JTAG TCK — TAP=TCK∧TMS TAP advances on TCK · Living Device":
    "JTAG TCK — TAP=TCK∧TMS TAP avanca no TCK · Dispositivo Vivo",
  "JTAG TDI — CHAIN=TDI∧SHIFT data enters scan chain · Living Device":
    "JTAG TDI — CHAIN=TDI∧SHIFT dados entram na chain · Dispositivo Vivo",
  "Min pulse — OK=HIGH∧LOW both phases meet width · Living Device":
    "Min pulse — OK=HIGH∧LOW ambas fases cumprem largura · Dispositivo Vivo",
  "Mesh hop — HOP=X∧Y grid neighbor hop · Living Device":
    "Mesh hop — HOP=X∧Y hop vizinho na grade · Dispositivo Vivo",
  "Adaptive route — REROUTE=CONG∧ALT congestion picks alternate · Living Device":
    "Adaptive route — REROUTE=CONG∧ALT congestion escolhe alternate · Dispositivo Vivo",
  "Escape VC — FREE=DEAD∧ESC escape channel breaks deadlock · Living Device":
    "Escape VC — FREE=DEAD∧ESC canal de escape quebra deadlock · Dispositivo Vivo",
  "Turn model — OK=TURN∧ALLOW allowed turn proceeds · Living Device":
    "Turn model — OK=TURN∧ALLOW turn permitido segue · Dispositivo Vivo",
  "Hotspot — HOT=LOAD∧CENTER center load concentrates · Living Device":
    "Hotspot — HOT=LOAD∧CENTER carga no centro concentra · Dispositivo Vivo",
  "Valiant — TWO=RAND∧DEST random intermediate then dest · Living Device":
    "Valiant — TWO=RAND∧DEST intermediario aleatorio depois dest · Dispositivo Vivo",
  "West-first — FIRST=WEST∧NEED west before other turns · Living Device":
    "West-first — FIRST=WEST∧NEED west antes de outros turns · Dispositivo Vivo",
  "North-last — LAST=NORTH∧DONE north only after others · Living Device":
    "North-last — LAST=NORTH∧DONE north so depois dos outros · Dispositivo Vivo",
  "IQ full — STALL=ALLOC∧FULL issue queue full stalls · Living Device":
    "IQ full — STALL=ALLOC∧FULL fila de issue cheia estola · Dispositivo Vivo",
  "STQ full — STALL=STORE∧FULL store queue full stalls · Living Device":
    "STQ full — STALL=STORE∧FULL fila de store cheia estola · Dispositivo Vivo",
  "Poison use — SQUASH=BAD∧USE poisoned value kills uop · Living Device":
    "Poison use — SQUASH=BAD∧USE valor poisoned mata uop · Dispositivo Vivo",
  "Dispatch width — DISP=READY∧SLOTS width-limited dispatch · Living Device":
    "Dispatch width — DISP=READY∧SLOTS dispatch limitado por largura · Dispositivo Vivo",
  "Issue width — ISSUE=READY∧PORTS port-limited issue · Living Device":
    "Issue width — ISSUE=READY∧PORTS issue limitado por ports · Dispositivo Vivo",
  "Bypass net — FWD=PROD∧CONS result bypasses to consumer · Living Device":
    "Bypass net — FWD=PROD∧CONS resultado faz bypass ao consumidor · Dispositivo Vivo",
  "Store set — WAIT=PRED∧LOAD predicted dependence waits · Living Device":
    "Store set — WAIT=PRED∧LOAD dependencia prevista espera · Dispositivo Vivo",
  "RAS overflow — DROP=PUSH∧FULL full RAS drops push · Living Device":
    "RAS overflow — DROP=PUSH∧FULL RAS cheia descarta push · Dispositivo Vivo",
  "NMH — NMH=VOH∧VIH high noise margin exists · Living Device":
    "NMH — NMH=VOH∧VIH margem alta de ruido existe · Dispositivo Vivo",
  "NML — NML=VIL∧VOL low noise margin exists · Living Device":
    "NML — NML=VIL∧VOL margem baixa de ruido existe · Dispositivo Vivo",
  "Restore — RAIL=DEG∧GATE gate restores degraded level · Living Device":
    "Restore — RAIL=DEG∧GATE gate restaura nivel degradado · Dispositivo Vivo",
  "Regenerate — SHARP=IN∧GAIN gain regenerates levels · Living Device":
    "Regenerate — SHARP=IN∧GAIN ganho regenera niveis · Dispositivo Vivo",
  "Switching threshold — SWITCH=VIN∧MID Vin crosses midpoint · Living Device":
    "Switching threshold — SWITCH=VIN∧MID Vin cruza ponto medio · Dispositivo Vivo",
  "VTC — VOUT=VIN∧INV inverter transfer maps Vin · Living Device":
    "VTC — VOUT=VIN∧INV transferencia do inversor mapeia Vin · Dispositivo Vivo",
  "Unity gain — UG=SLOPE∧NEG1 unity-gain points bound noise · Living Device":
    "Unity gain — UG=SLOPE∧NEG1 pontos de unity limitam ruido · Dispositivo Vivo",
  "Low swing — OK=SWING∧SENSE sensed low swing valid · Living Device":
    "Low swing — OK=SWING∧SENSE low-swing sensoriado valido · Dispositivo Vivo",
  "SSTATUS — VIEW=SIE∧READ S-mode status readable · Living Device":
    "SSTATUS — VIEW=SIE∧READ status S-mode legivel · Dispositivo Vivo",
  "SIE gate — TAKE=SIE∧PEND SIE enables pending IRQ · Living Device":
    "SIE gate — TAKE=SIE∧PEND SIE habilita IRQ pending · Dispositivo Vivo",
  "SIP pending — PEND=IRQ∧EN pending bit latches · Living Device":
    "SIP pending — PEND=IRQ∧EN bit pending latcha · Dispositivo Vivo",
  "SEDELEG — TO_S=EXC∧DELEG exception delegated to S · Living Device":
    "SEDELEG — TO_S=EXC∧DELEG exception delegada para S · Dispositivo Vivo",
  "SIDELEG — TO_S=IRQ∧DELEG interrupt delegated to S · Living Device":
    "SIDELEG — TO_S=IRQ∧DELEG interrupt delegado para S · Dispositivo Vivo",
  "SEPC write — SAVE=TRAP∧PC trap saves return PC · Living Device":
    "SEPC write — SAVE=TRAP∧PC trap salva PC de retorno · Dispositivo Vivo",
  "STVAL capture — BAD=FAULT∧ADDR fault address captured · Living Device":
    "STVAL capture — BAD=FAULT∧ADDR endereco de fault capturado · Dispositivo Vivo",
  "PMPCFG — ARM=CFG∧LOCK region config armed · Living Device":
    "PMPCFG — ARM=CFG∧LOCK config de regiao armada · Dispositivo Vivo",
  "Snoop filter — PASS=SNOOP∧FILTER filter lets snoop through · Living Device":
    "Snoop filter — PASS=SNOOP∧FILTER filter deixa snoop passar · Dispositivo Vivo",
  "Inclusive L2 — HOLD=L1∧L2 L2 must hold L1 lines · Living Device":
    "Inclusive L2 — HOLD=L1∧L2 L2 deve segurar linhas de L1 · Dispositivo Vivo",
  "Exclusive L2 — MOVE=L1∧L2 line moves not duplicates · Living Device":
    "Exclusive L2 — MOVE=L1∧L2 linha move e nao duplica · Dispositivo Vivo",
  "Write-no-allocate — BYPASS=MISS∧STORE store miss bypasses fill · Living Device":
    "Write-no-allocate — BYPASS=MISS∧STORE store miss bypassa fill · Dispositivo Vivo",
  "Victim cache — HOLD=EVICT∧DIRTY dirty victim held briefly · Living Device":
    "Victim cache — HOLD=EVICT∧DIRTY victim dirty seguro por pouco · Dispositivo Vivo",
  "Page walk — PTE=MISS∧WALK walk returns page PTE · Living Device":
    "Page walk — PTE=MISS∧WALK walk devolve PTE da pagina · Dispositivo Vivo",
  "TLB walk fill — HIT=MISS∧FILL miss walk fills TLB · Living Device":
    "TLB walk fill — HIT=MISS∧FILL miss walk preenche TLB · Dispositivo Vivo",
  "Snoop filter miss — DROP=DIR∧SNOOP directory miss drops snoop · Living Device":
    "Snoop filter miss — DROP=DIR∧SNOOP miss de directory descarta snoop · Dispositivo Vivo",
  "Kogge-Stone — C=G∨(P∧Cin) prefix carry combine · Living Device":
    "Kogge-Stone — C=G∨(P∧Cin) prefix carry combine · Dispositivo Vivo",
  "Brent-Kung — C=G∨(P∧Cin) sparse prefix carry · Living Device":
    "Brent-Kung — C=G∨(P∧Cin) prefix carry esparso · Dispositivo Vivo",
  "CSA 3:2 — S=A⊕B⊕Cin Cout majority · Living Device":
    "CSA 3:2 — S=A⊕B⊕Cin Cout majority · Dispositivo Vivo",
  "Booth encode — SEL=Y0⊕Y1 overlapping radix-2 digit · Living Device":
    "Booth encode — SEL=Y0⊕Y1 digito radix-2 sobreposto · Dispositivo Vivo",
  "Popcount bit — N=A∨B ones contribute · Living Device":
    "Popcount bit — N=A∨B ones contribuem · Dispositivo Vivo",
  "Leading zero — Z=¬MSB∧REST zeros until first 1 · Living Device":
    "Leading zero — Z=¬MSB∧REST zeros ate o primeiro 1 · Dispositivo Vivo",
  "Saturate add — SAT=SUM∨OV clamp on overflow · Living Device":
    "Saturate add — SAT=SUM∨OV gruda no overflow · Dispositivo Vivo",
  "One-hot mux — Y=OH∧D selected data · Living Device":
    "One-hot mux — Y=OH∧D dado selecionado · Dispositivo Vivo",
  "Torus wrap — HOP=EDGE∧WRAP edge wraps to far side · Living Device":
    "Torus wrap — HOP=EDGE∧WRAP borda faz wrap para o outro lado · Dispositivo Vivo",
  "Dateline — OK=CROSS∧VC1 ring dateline uses escape VC · Living Device":
    "Dateline — OK=CROSS∧VC1 anel dateline usa VC de escape · Dispositivo Vivo",
  "Oblivious route — PATH=SRC∧DST fixed path ignores load · Living Device":
    "Oblivious route — PATH=SRC∧DST caminho fixo ignora carga · Dispositivo Vivo",
  "Backpressure — STALL=FULL∧REQ full downstream stalls request · Living Device":
    "Backpressure — STALL=FULL∧REQ downstream cheio trava request · Dispositivo Vivo",
  "RR arbiter — GNT=R0∨R1 round-robin serves a requester · Living Device":
    "RR arbiter — GNT=R0∨R1 round-robin atende um requester · Dispositivo Vivo",
  "Fixed arbiter — GNT=HI∨LO high wins over low · Living Device":
    "Fixed arbiter — GNT=HI∨LO high vence over low · Dispositivo Vivo",
  "VC allocate — ALLOC=FREE∧REQ free VC grants request · Living Device":
    "VC allocate — ALLOC=FREE∧REQ VC livre concede request · Dispositivo Vivo",
  "Switch alloc — SA=VA∧PORT VA plus free port wins SA · Living Device":
    "Switch alloc — SA=VA∧PORT VA mais porta livre vence SA · Dispositivo Vivo",
  "Freelist release — FREE=RETIRE∧OLD retire frees old phys reg · Living Device":
    "Freelist release — FREE=RETIRE∧OLD retire libera phys reg antigo · Dispositivo Vivo",
  "BTB miss — NT=BR∧MISS miss falls through not-taken · Living Device":
    "BTB miss — NT=BR∧MISS miss faz fallthrough not-taken · Dispositivo Vivo",
  "RAS push — PUSH=CALL∧LINK call pushes return link · Living Device":
    "RAS push — PUSH=CALL∧LINK call empurra return link · Dispositivo Vivo",
  "RAS pop — POP=RET∧HIT return pops predicted target · Living Device":
    "RAS pop — POP=RET∧HIT return faz pop do target previsto · Dispositivo Vivo",
  "Return stack — TGT=RET∧TOP top-of-stack is return target · Living Device":
    "Return stack — TGT=RET∧TOP topo da stack e return target · Dispositivo Vivo",
  "Indirect branch — TGT=IND∧BTB BTB supplies indirect target · Living Device":
    "Indirect branch — TGT=IND∧BTB BTB fornece target indireto · Dispositivo Vivo",
  "Loop terminate — EXIT=CNT∧ZERO counter hits zero exit · Living Device":
    "Loop terminate — EXIT=CNT∧ZERO contador em zero sai · Dispositivo Vivo",
  "ITTAGE hit — HIT=HIST∧TAG tagged history matches · Living Device":
    "ITTAGE hit — HIT=HIST∧TAG historico tagged casa · Dispositivo Vivo",
  "M-status MIE — EN=MIE∧GIE global interrupt enable · Living Device":
    "M-status MIE — EN=MIE∧GIE enable global de interrupt · Dispositivo Vivo",
  "MIE gate — FIRE=PEND∧MIE pending and MIE fires IRQ · Living Device":
    "MIE gate — FIRE=PEND∧MIE pendente e MIE disparam IRQ · Dispositivo Vivo",
  "MEPC write — SAVE=TRAP∧PC trap saves PC to MEPC · Living Device":
    "MEPC write — SAVE=TRAP∧PC trap salva PC em MEPC · Dispositivo Vivo",
  "MTVAL capture — CAP=FAULT∧ADDR fault captures bad address · Living Device":
    "MTVAL capture — CAP=FAULT∧ADDR fault captura endereco ruim · Dispositivo Vivo",
  "WFI wait — WAKE=IDLE∧IRQ IRQ wakes WFI wait · Living Device":
    "WFI wait — WAKE=IDLE∧IRQ IRQ acorda espera WFI · Dispositivo Vivo",
  "SRET enable — RET=SRET∧SIE SRET returns with SIE restore · Living Device":
    "SRET enable — RET=SRET∧SIE SRET retorna com restore de SIE · Dispositivo Vivo",
  "SFENCE.VMA — INV=FENCE∧ASID fence invalidates TLB ASID · Living Device":
    "SFENCE.VMA — INV=FENCE∧ASID fence invalida TLB por ASID · Dispositivo Vivo",
  "SV39 walk — PTE=VA∧VALID valid VA walks to PTE · Living Device":
    "SV39 walk — PTE=VA∧VALID VA valido faz walk ate PTE · Dispositivo Vivo",
  "Age arbiter — GNT=OLD∧REQ oldest ready wins · Living Device":
    "Age arbiter — GNT=OLD∧REQ mais antigo pronto vence · Dispositivo Vivo",
  "Matrix arbiter — GNT=ROW∧COL matrix cell grants · Living Device":
    "Matrix arbiter — GNT=ROW∧COL celula matrix concede · Dispositivo Vivo",
  "LRU arbiter — GNT=MRU∧REQ least-recent ready wins · Living Device":
    "LRU arbiter — GNT=MRU∧REQ menos recente pronto vence · Dispositivo Vivo",
  "Credit bubble — BUB=SEND∧CRED send without credit bubbles · Living Device":
    "Credit bubble — BUB=SEND∧CRED send sem credito gera bolha · Dispositivo Vivo",
  "VC grant hold — GNT=WIN∧HOLD winner holds VC grant · Living Device":
    "VC grant hold — GNT=WIN∧HOLD vencedor segura grant de VC · Dispositivo Vivo",
  "ST grant — ST=VA∧SA switch traversal after SA · Living Device":
    "ST grant — ST=VA∧SA traversal apos SA · Dispositivo Vivo",
  "RC grant — RC=HEAD∧ROUTE head flit computes route · Living Device":
    "RC grant — RC=HEAD∧ROUTE head flit calcula rota · Dispositivo Vivo",
  "Cut-through — CUT=HEAD∧BODY body follows head without store · Living Device":
    "Cut-through — CUT=HEAD∧BODY body segue head sem store · Dispositivo Vivo",
  "Stride pref — PREF=STRIDE∧HIT steady stride prefetches next · Living Device":
    "Stride pref — PREF=STRIDE∧HIT stride estavel prefetche proxima · Dispositivo Vivo",
  "Stream buffer — FILL=SEQ∧MISS sequential miss fills stream · Living Device":
    "Stream buffer — FILL=SEQ∧MISS miss sequencial preenche stream · Dispositivo Vivo",
  "PLRU victim — VICT=TREE∧MISS tree bits pick victim · Living Device":
    "PLRU victim — VICT=TREE∧MISS bits da arvore escolhem victim · Dispositivo Vivo",
  "SRRIP victim — VICT=RRPV∧MAX max RRPV is victim · Living Device":
    "SRRIP victim — VICT=RRPV∧MAX RRPV max e victim · Dispositivo Vivo",
  "Way predict — HIT=PRED∧TAG predicted way tag hits · Living Device":
    "Way predict — HIT=PRED∧TAG tag da way prevista acerta · Dispositivo Vivo",
  "Fill buffer — HOLD=MISS∧LINE miss holds fill line · Living Device":
    "Fill buffer — HOLD=MISS∧LINE miss segura linha de fill · Dispositivo Vivo",
  "MSHR coalesce — JOIN=MISS∧SAME same-line miss joins MSHR · Living Device":
    "MSHR coalesce — JOIN=MISS∧SAME miss da mesma linha entra no MSHR · Dispositivo Vivo",
  "Directory forward — FWD=REQ∧OWNER owner forwards data · Living Device":
    "Directory forward — FWD=REQ∧OWNER owner encaminha dados · Dispositivo Vivo",
  "QoS weight — GNT=WGT∧REQ weighted class wins share · Living Device":
    "QoS weight — GNT=WGT∧REQ classe com peso ganha fatia · Dispositivo Vivo",
  "Priority invert — BLOCK=LOW∧HOLD low holder blocks high · Living Device":
    "Priority invert — BLOCK=LOW∧HOLD holder low bloqueia high · Dispositivo Vivo",
  "Dim-order — TURN=XDONE∧YNEED finish X before Y turn · Living Device":
    "Dim-order — TURN=XDONE∧YNEED termina X antes da virada Y · Dispositivo Vivo",
  "XY-YX — OK=XY∨YX dual DOR classes avoid deadlock · Living Device":
    "XY-YX — OK=XY∨YX classes DOR dual evitam deadlock · Dispositivo Vivo",
  "Look-ahead — LA=NEXT∧HEAD next hop known at head · Living Device":
    "Look-ahead — LA=NEXT∧HEAD proximo hop conhecido no head · Dispositivo Vivo",
  "Spec SA — SA=SPEC∧VA speculative SA races VA · Living Device":
    "Spec SA — SA=SPEC∧VA SA especulativo corre com VA · Dispositivo Vivo",
  "Token bucket — SEND=TOKEN∧PKT token admits packet · Living Device":
    "Token bucket — SEND=TOKEN∧PKT token admite pacote · Dispositivo Vivo",
  "Multicast — FAN=ROOT∧MASK root fans to mask set · Living Device":
    "Multicast — FAN=ROOT∧MASK raiz espalha para mask · Dispositivo Vivo",
  "MXR — READ=MXR∧XONLY executable pages become readable · Living Device":
    "MXR — READ=MXR∧XONLY paginas executaveis ficam legiveis · Dispositivo Vivo",
  "TW trap — TRAP=TW∧WFI TW traps lower-priv WFI · Living Device":
    "TW trap — TRAP=TW∧WFI TW trapam WFI de menor privilegio · Dispositivo Vivo",
  "UBE — BE=UBE∧ULOAD user big-endian loads · Living Device":
    "UBE — BE=UBE∧ULOAD loads de usuario big-endian · Dispositivo Vivo",
  "MENVCFG — ENV=FIOM∧APPLY machine envcfg applies · Living Device":
    "MENVCFG — ENV=FIOM∧APPLY envcfg de maquina aplica · Dispositivo Vivo",
  "SENVCFG — ENV=CBZE∧APPLY supervisor envcfg applies · Living Device":
    "SENVCFG — ENV=CBZE∧APPLY envcfg de supervisor aplica · Dispositivo Vivo",
  "SCOUNTEREN — OK=EN∧UMODE U-mode counter read allowed · Living Device":
    "SCOUNTEREN — OK=EN∧UMODE leitura de counter U-mode permitida · Dispositivo Vivo",
  "MCOUNTEREN — OK=EN∧SMODE S-mode counter read allowed · Living Device":
    "MCOUNTEREN — OK=EN∧SMODE leitura de counter S-mode permitida · Dispositivo Vivo",
  "MCOUNTINHIBIT — HOLD=INH∧TICK inhibit freezes counter · Living Device":
    "MCOUNTINHIBIT — HOLD=INH∧TICK inhibit congela counter · Dispositivo Vivo",
  "Meta predictor — PICK=LOC∨GLB chooser picks a table · Living Device":
    "Meta predictor — PICK=LOC∨GLB chooser escolhe uma tabela · Dispositivo Vivo",
  "Confidence — USE=PRED∧HI high confidence uses predict · Living Device":
    "Confidence — USE=PRED∧HI alta confianca usa o predict · Dispositivo Vivo",
  "NLU count — N=UOP∧DEC decoded uops counted · Living Device":
    "NLU count — N=UOP∧DEC uops decodificados contados · Dispositivo Vivo",
  "Wakeup match — RDY=TAG∧MATCH broadcast tag wakes · Living Device":
    "Wakeup match — RDY=TAG∧MATCH tag broadcast acorda · Dispositivo Vivo",
  "Select queue — ISS=RDY∧PORT ready plus free port issues · Living Device":
    "Select queue — ISS=RDY∧PORT ready mais porta livre emite · Dispositivo Vivo",
  "TAGE useful — KEEP=U∧HIT useful bit keeps entry · Living Device":
    "TAGE useful — KEEP=U∧HIT useful bit mantem entrada · Dispositivo Vivo",
  "BTB allocate — ALLOC=MISS∧TAKEN taken miss allocates · Living Device":
    "BTB allocate — ALLOC=MISS∧TAKEN miss taken aloca · Dispositivo Vivo",
  "Commit width — COM=HEAD∧DONE head done commits · Living Device":
    "Commit width — COM=HEAD∧DONE head done faz commit · Dispositivo Vivo",
  "Miller — CM=CGD∧GAIN gain multiplies Cgd · Living Device":
    "Miller — CM=CGD∧GAIN ganho multiplica Cgd · Dispositivo Vivo",
  "Slew rate — SR=I∧C current into C sets slew · Living Device":
    "Slew rate — SR=I∧C corrente em C define slew · Dispositivo Vivo",
  "CTLE — EQ=HF∧CH high-freq boost equalizes channel · Living Device":
    "CTLE — EQ=HF∧CH boost high-freq equaliza canal · Dispositivo Vivo",
  "FFE — TX=TAP∧PRE pre-cursor tap shapes TX · Living Device":
    "FFE — TX=TAP∧PRE tap pre-cursor molda TX · Dispositivo Vivo",
  "DFE — SUB=PREV∧W prior bit weighted subtract · Living Device":
    "DFE — SUB=PREV∧W bit previo com peso subtraido · Dispositivo Vivo",
  "CDR lock — LOCK=EDGE∧PD phase detect locks clock · Living Device":
    "CDR lock — LOCK=EDGE∧PD phase detect trava clock · Dispositivo Vivo",
  "Term Z — MATCH=Z0∧RT termination matches Z0 · Living Device":
    "Term Z — MATCH=Z0∧RT terminacao casa com Z0 · Dispositivo Vivo",
  "RC delay — TAU=R∧C product sets delay · Living Device":
    "RC delay — TAU=R∧C produto define atraso · Dispositivo Vivo",
  "Espresso — COV=ON∨DC cover uses ON and don't-cares · Living Device":
    "Espresso — COV=ON∨DC cover usa ON e don't-cares · Dispositivo Vivo",
  "BDD — NODE=VAR∧ORD ordered var builds node · Living Device":
    "BDD — NODE=VAR∧ORD var ordenada monta no · Dispositivo Vivo",
  "SOP — F=T1∨T2 sum of products · Living Device":
    "SOP — F=T1∨T2 soma de produtos · Dispositivo Vivo",
  "POS — F=C1∧C2 product of sums · Living Device":
    "POS — F=C1∧C2 produto de somas · Dispositivo Vivo",
  "Demux — Y=D∧SEL selected path gets data · Living Device":
    "Demux — Y=D∧SEL caminho selecionado recebe dado · Dispositivo Vivo",
  "One-hot — OK=A⊕B exactly one hot · Living Device":
    "One-hot — OK=A⊕B exatamente um hot · Dispositivo Vivo",
  "Gray — G=B0⊕B1 adjacent codes differ by one · Living Device":
    "Gray — G=B0⊕B1 codigos adjacentes diferem em um · Dispositivo Vivo",
  "Hamming — CHK=P⊕D parity checks data · Living Device":
    "Hamming — CHK=P⊕D paridade checa dado · Dispositivo Vivo",
  "Flit queue — ENQ=FLIT∧SPACE free slot enqueues flit · Living Device":
    "Flit queue — ENQ=FLIT∧SPACE slot livre enfileira flit · Dispositivo Vivo",
  "SA hold — HOLD=GNT∧BODY SA held through body flits · Living Device":
    "SA hold — HOLD=GNT∧BODY SA segurada pelos flits de body · Dispositivo Vivo",
  "VA hold — HOLD=ALLOC∧KEEP VC held while keep · Living Device":
    "VA hold — HOLD=ALLOC∧KEEP VC segura enquanto keep · Dispositivo Vivo",
  "Crossbar grant — XBAR=IN∧OUT matched ports connect · Living Device":
    "Crossbar grant — XBAR=IN∧OUT portas casadas conectam · Dispositivo Vivo",
  "Route table — PORT=DST∧HIT table hit picks output · Living Device":
    "Route table — PORT=DST∧HIT hit escolhe porta de saida · Dispositivo Vivo",
  "Inject — INJ=PKT∧READY NI injects when ready · Living Device":
    "Inject — INJ=PKT∧READY NI injeta quando ready · Dispositivo Vivo",
  "Eject — EJECT=LOCAL∧TAIL local tail ejects packet · Living Device":
    "Eject — EJECT=LOCAL∧TAIL tail local ejeta pacote · Dispositivo Vivo",
  "Reorder — REL=SEQ∧BUF in-order seq releases buffer · Living Device":
    "Reorder — REL=SEQ∧BUF seq em ordem libera buffer · Dispositivo Vivo",
  "MESI Owned — OWN=SHARED∧STORE store upgrades shared to owned · Living Device":
    "MESI Owned — OWN=SHARED∧STORE store promove shared para owned · Dispositivo Vivo",
  "MOESI Forward — RESP=FWD∧REQ forwarder answers snoop · Living Device":
    "MOESI Forward — RESP=FWD∧REQ forwarder responde snoop · Dispositivo Vivo",
  "Set duel — WIN=A∨B dueling policies pick a winner · Living Device":
    "Set duel — WIN=A∨B politicas em duelo escolhem vencedor · Dispositivo Vivo",
  "Hit-under-miss — PROG=HIT∧MISS hit proceeds under miss · Living Device":
    "Hit-under-miss — PROG=HIT∧MISS hit avanca sob miss · Dispositivo Vivo",
  "Fill done — DONE=DATA∧LAST last beat completes fill · Living Device":
    "Fill done — DONE=DATA∧LAST ultimo beat completa fill · Dispositivo Vivo",
  "Dir invalidate — ACK=DIR∧INV directory invalidate acked · Living Device":
    "Dir invalidate — ACK=DIR∧INV invalidate de directory acknowledge · Dispositivo Vivo",
  "Prefetch next — ISS=NEXT∧CONF confident next issues · Living Device":
    "Prefetch next — ISS=NEXT∧CONF next confiante emite · Dispositivo Vivo",
  "Victim writeback — WB=DIRTY∧EVICT dirty victim writes back · Living Device":
    "Victim writeback — WB=DIRTY∧EVICT victim dirty faz writeback · Dispositivo Vivo",
  "CYCLE — INC=EN∧CLK enabled cycle counter ticks · Living Device":
    "CYCLE — INC=EN∧CLK contador cycle habilitado ticka · Dispositivo Vivo",
  "INSTRET — INC=RET∧EN retired insn increments · Living Device":
    "INSTRET — INC=RET∧EN insn retired incrementa · Dispositivo Vivo",
  "TIME — VAL=MTIME∧RD time CSR reads mtime · Living Device":
    "TIME — VAL=MTIME∧RD CSR TIME le mtime · Dispositivo Vivo",
  "HPM — CNT=EVT∧EN event with enable counts · Living Device":
    "HPM — CNT=EVT∧EN evento com enable conta · Dispositivo Vivo",
  "MHPMEVENT — CFG=SEL∧EVT event select configures HPM · Living Device":
    "MHPMEVENT — CFG=SEL∧EVT select de evento configura HPM · Dispositivo Vivo",
  "SSCOFPMF — IRQ=OF∧IE overflow with IE raises IRQ · Living Device":
    "SSCOFPMF — IRQ=OF∧IE overflow com IE gera IRQ · Dispositivo Vivo",
  "STIMECMP — FIRE=TIME∧CMP time meets compare · Living Device":
    "STIMECMP — FIRE=TIME∧CMP time encontra compare · Dispositivo Vivo",
  "mtime — ADV=TICK∧RUN free-running timer advances · Living Device":
    "mtime — ADV=TICK∧RUN timer free-running avanca · Dispositivo Vivo",
  "Wallace — RED=PP∧CSA partial products reduce in tree · Living Device":
    "Wallace — RED=PP∧CSA produtos parciais reduzem na arvore · Dispositivo Vivo",
  "Dadda — THIN=DOT∧MAX dots thin to max height · Living Device":
    "Dadda — THIN=DOT∧MAX dots afinam ate altura max · Dispositivo Vivo",
  "Han-Carlson — C=G∨P hybrid prefix carry · Living Device":
    "Han-Carlson — C=G∨P prefixo hibrido de carry · Dispositivo Vivo",
  "CSA 4:2 — S=A⊕B⊕Cin Cout compresses four to two · Living Device":
    "CSA 4:2 — S=A⊕B⊕Cin Cout comprime quatro para dois · Dispositivo Vivo",
  "Booth radix-4 — SEL=Y⊕Y2 overlapping triplet selects · Living Device":
    "Booth radix-4 — SEL=Y⊕Y2 triplete sobreposto seleciona · Dispositivo Vivo",
  "Array mul — PP=AI∧BJ bit product forms PP · Living Device":
    "Array mul — PP=AI∧BJ produto de bit forma PP · Dispositivo Vivo",
  "Restoring div — Q=R∧D trial subtract sets quotient · Living Device":
    "Restoring div — Q=R∧D trial subtract define quociente · Dispositivo Vivo",
  "Trailing zero — Z=LSB0∧REST zeros while LSB clear · Living Device":
    "Trailing zero — Z=LSB0∧REST zeros enquanto LSB limpo · Dispositivo Vivo",
  "Squash recover — KILL=MISP∧YOUNG younger uops squash · Living Device":
    "Squash — KILL=MISP∧YOUNG uops mais jovens morrem no mispredict · Dispositivo Vivo",
  "Rename map — PHYS=ARCH∧FREE arch maps to free phys · Living Device":
    "Rename map — PHYS=ARCH∧FREE arch mapeia para phys livre · Dispositivo Vivo",
  "ROB commit — RET=HEAD∧SAFE safe head retires · Living Device":
    "ROB commit — RET=HEAD∧SAFE head seguro se aposenta · Dispositivo Vivo",
  "IQ select — PICK=RDY∧OLDEST oldest ready wins IQ · Living Device":
    "IQ select — PICK=RDY∧OLDEST oldest ready vence a IQ · Dispositivo Vivo",
  "ALU port2 — P2=UOP∧P1BUSY second ALU takes overflow · Living Device":
    "ALU port2 — P2=UOP∧P1BUSY segunda ALU pega overflow · Dispositivo Vivo",
  "MUL port — ISS=MUL∧FREE mul issues to free pipe · Living Device":
    "MUL port — ISS=MUL∧FREE mul emite para pipe livre · Dispositivo Vivo",
  "DIV port — GO=DIV∧IDLE div starts when unit idle · Living Device":
    "DIV port — GO=DIV∧IDLE div comeca com unidade idle · Dispositivo Vivo",
  "AGEN — EA=BASE∧OFF base plus offset forms EA · Living Device":
    "AGEN — EA=BASE∧OFF base mais offset forma EA · Dispositivo Vivo",
  "VC alloc — VC=REQ∧FREE request wins free VC · Living Device":
    "VC alloc — VC=REQ∧FREE pedido vence VC livre · Dispositivo Vivo",
  "SW alloc — GRANT=WIN∧OUTFREE winner takes free outport · Living Device":
    "SW alloc — GRANT=WIN∧OUTFREE vencedor pega outport livre · Dispositivo Vivo",
  "Xbar connect — XFER=IN∧MATCH matched input crosses · Living Device":
    "Xbar connect — XFER=IN∧MATCH entrada casada cruza · Dispositivo Vivo",
  "Head flit — ROUTE=HEAD∧VALID head flit starts route · Living Device":
    "Head flit — ROUTE=HEAD∧VALID head flit inicia rota · Dispositivo Vivo",
  "Body flit — PASS=BODY∧HOLD body follows held path · Living Device":
    "Body flit — PASS=BODY∧HOLD body segue caminho segurado · Dispositivo Vivo",
  "Tail flit — FREE=TAIL∧DONE tail frees held resources · Living Device":
    "Tail flit — FREE=TAIL∧DONE tail libera recursos · Dispositivo Vivo",
  "Credit return — CRED=SLOT∧EMPTY empty slot returns credit · Living Device":
    "Credit return — CRED=SLOT∧EMPTY slot vazio devolve credito · Dispositivo Vivo",
  "VC steal — STEAL=STARVE∧IDLE starved flow steals idle VC · Living Device":
    "VC steal — STEAL=STARVE∧IDLE fluxo starving rouba VC idle · Dispositivo Vivo",
  "Snoop data — DATA=HIT∧OWNER owner supplies snoop data · Living Device":
    "Snoop data — DATA=HIT∧OWNER owner fornece data de snoop · Dispositivo Vivo",
  "Inv ack — ACK=INV∧LOCAL local line acks invalidate · Living Device":
    "Inv ack — ACK=INV∧LOCAL linha local confirma invalidate · Dispositivo Vivo",
  "WB data — WB=DIRTY∧EVICT dirty eviction writes back · Living Device":
    "WB data — WB=DIRTY∧EVICT eviction dirty escreve de volta · Dispositivo Vivo",
  "Fill queue — ENQ=MISS∧SLOT miss enqueues free fill slot · Living Device":
    "Fill queue — ENQ=MISS∧SLOT miss enfileira slot livre de fill · Dispositivo Vivo",
  "L2 hit — HIT=TAG∧VALID matching valid tag hits L2 · Living Device":
    "L2 hit — HIT=TAG∧VALID tag valido casado acerta L2 · Dispositivo Vivo",
  "L2 miss — MISS=REQ∧NOHIT request with no hit is miss · Living Device":
    "L2 miss — MISS=REQ∧NOHIT pedido sem hit e miss · Dispositivo Vivo",
  "MSHR alloc — ALLOC=MISS∧FREE miss takes free MSHR · Living Device":
    "MSHR alloc — ALLOC=MISS∧FREE miss pega MSHR livre · Dispositivo Vivo",
  "MSHR full — STALL=MISS∧FULL full MSHR stalls new miss · Living Device":
    "MSHR full — STALL=MISS∧FULL MSHR cheio trava miss novo · Dispositivo Vivo",
  "ASID flush — FLUSH=ASID∧MATCH matching ASID flushes TLB · Living Device":
    "ASID flush — FLUSH=ASID∧MATCH ASID casado faz flush da TLB · Dispositivo Vivo",
  "TLB SFENCE — INV=SFENCE∧LOCAL local SFENCE invalidates TLB · Living Device":
    "TLB SFENCE — INV=SFENCE∧LOCAL SFENCE local invalida TLB · Dispositivo Vivo",
  "ECALL U — TRAP=ECALL∧UMODE user ecall traps to S · Living Device":
    "ECALL U — TRAP=ECALL∧UMODE ecall de usuario trapa para S · Dispositivo Vivo",
  "MRET restore — REST=MRET∧MMODE mret restores prior mode · Living Device":
    "MRET restore — REST=MRET∧MMODE mret restaura modo previo · Dispositivo Vivo",
  "SRET restore — REST=SRET∧SMODE sret restores prior mode · Living Device":
    "SRET restore — REST=SRET∧SMODE sret restaura modo previo · Dispositivo Vivo",
  "PMP read — OK=LOAD∧ALLOW PMP allows the load · Living Device":
    "PMP read — OK=LOAD∧ALLOW PMP permite o load · Dispositivo Vivo",
  "PMP write — OK=STORE∧ALLOW PMP allows the store · Living Device":
    "PMP write — OK=STORE∧ALLOW PMP permite o store · Dispositivo Vivo",
  "SATP mode — VM=MODE∧VALID valid mode enables VM · Living Device":
    "SATP mode — VM=MODE∧VALID modo valido habilita VM · Dispositivo Vivo",
  "Glitch filter — PASS=PULSE∧WIDE only wide pulse passes · Living Device":
    "Glitch filter — PASS=PULSE∧WIDE so pulso largo passa · Dispositivo Vivo",
  "Metastability — META=ASYNC∧EDGE async near edge can metastable · Living Device":
    "Metastabilidade — META=ASYNC∧EDGE async perto da borda pode metastabilizar · Dispositivo Vivo",
  "Drive strength — WIN=STRONG∧WEAK strong drive wins weak · Living Device":
    "Drive strength — WIN=STRONG∧WEAK drive forte vence fraco · Dispositivo Vivo",
  "Float Z — Z=EN∧OFF disabled driver floats Z · Living Device":
    "Float Z — Z=EN∧OFF driver desligado flutua Z · Dispositivo Vivo",
  "Pull weak — LEVEL=ZBUS∧PULL pull sets floating bus level · Living Device":
    "Pull weak — LEVEL=ZBUS∧PULL pull define nivel do barramento flutuante · Dispositivo Vivo",
  "Z propagate — OUTZ=INZ∧PASS Z propagates through pass · Living Device":
    "Z propagate — OUTZ=INZ∧PASS Z propaga pelo pass · Dispositivo Vivo",
  "Contention — X=D0∧D1 opposing drives contend to X · Living Device":
    "Contention — X=D0∧D1 drives opostos contende para X · Dispositivo Vivo",
  "Strength resolve — RES=SUP∧INF superior strength resolves · Living Device":
    "Strength resolve — RES=SUP∧INF strength superior resolve · Dispositivo Vivo",
  "XY route — Y=DX∧DONE Y-turn after X done · Living Device":
    "XY route — Y=DX∧DONE virada Y apos X pronto · Dispositivo Vivo",
  "YX route — X=DY∧DONE X-turn after Y done · Living Device":
    "YX route — X=DY∧DONE virada X apos Y pronto · Dispositivo Vivo",
  "Escape VC — USE=BLOCK∧ESC blocked flow uses escape · Living Device":
    "Escape VC — USE=BLOCK∧ESC fluxo bloqueado usa escape · Dispositivo Vivo",
  "Dateline — VC1=CROSS∧RING ring dateline forces VC1 · Living Device":
    "Dateline — VC1=CROSS∧RING dateline de anel forca VC1 · Dispositivo Vivo",
  "Unicast — ONE=DST∧MATCH single dest match delivers · Living Device":
    "Unicast — ONE=DST∧MATCH match de dest unico entrega · Dispositivo Vivo",
  "Barrier ack — ACK=ARRIVE∧ALL all arrivals ack barrier · Living Device":
    "Barrier ack — ACK=ARRIVE∧ALL todos chegando ackam a barreira · Dispositivo Vivo",
  "Wrap-around — WRAP=EDGE∧TORUS torus edge wraps · Living Device":
    "Wrap-around — WRAP=EDGE∧TORUS borda torus faz wrap · Dispositivo Vivo",
  "Packet age — PRIO=AGE∧STARVE aged starved packet gains prio · Living Device":
    "Packet age — PRIO=AGE∧STARVE pacote aged starving ganha prio · Dispositivo Vivo",
  "LSU port — ISS=MEM∧FREE mem uop issues to free LSU · Living Device":
    "LSU port — ISS=MEM∧FREE uop de mem emite para LSU livre · Dispositivo Vivo",
  "BR port — ISS=BR∧FREE branch issues to free BR unit · Living Device":
    "BR port — ISS=BR∧FREE branch emite para unidade BR livre · Dispositivo Vivo",
  "D$ port — HIT=REQ∧TAG dcache req with tag hit · Living Device":
    "D$ port — HIT=REQ∧TAG pedido dcache com tag hit · Dispositivo Vivo",
  "I$ port — LINE=FETCH∧HIT icache fetch hit returns line · Living Device":
    "I$ port — LINE=FETCH∧HIT fetch hit icache devolve linha · Dispositivo Vivo",
  "FPU port — ISS=FP∧FREE fp uop issues to free FPU · Living Device":
    "FPU port — ISS=FP∧FREE uop FP emite para FPU livre · Dispositivo Vivo",
  "Load forward — FWD=LOAD∧MATCH load forwards from matching store · Living Device":
    "Load forward — FWD=LOAD∧MATCH load faz forward de store casado · Dispositivo Vivo",
  "Prefetch queue — ENQ=MISS∧SLOT miss enqueues free prefetch slot · Living Device":
    "Prefetch queue — ENQ=MISS∧SLOT miss enfileira slot livre de prefetch · Dispositivo Vivo",
  "STLF hit — HIT=STORE∧SAME store-to-load forward same addr · Living Device":
    "STLF hit — HIT=STORE∧SAME store-to-load forward no mesmo endereco · Dispositivo Vivo",
  "Min route — PICK=DST∧SHORT shortest path toward dest · Living Device":
    "Min route — PICK=DST∧SHORT caminho mais curto rumo ao dest · Dispositivo Vivo",
  "HOL block — STALL=HEAD∧BLOCK head-of-line blocks tail · Living Device":
    "HOL block — STALL=HEAD∧BLOCK head-of-line bloqueia o tail · Dispositivo Vivo",
  "West turn — W=DXNEG∧ROUTE negative dx picks west · Living Device":
    "West turn — W=DXNEG∧ROUTE dx negativo escolhe west · Dispositivo Vivo",
  "North turn — N=DYPOS∧ROUTE positive dy picks north · Living Device":
    "North turn — N=DYPOS∧ROUTE dy positivo escolhe north · Dispositivo Vivo",
  "Adaptive route — DET=CONG∧ALT congestion detours on alt · Living Device":
    "Adaptive route — DET=CONG∧ALT congestao desvia no alt · Dispositivo Vivo",
  "Valiant route — VIA=RAND∧DST random intermediate then dest · Living Device":
    "Valiant route — VIA=RAND∧DST intermediario aleatorio depois dest · Dispositivo Vivo",
  "Hop count — DROP=HOP∧MAX hop count at max drops · Living Device":
    "Hop count — DROP=HOP∧MAX hop-count no max descarta · Dispositivo Vivo",
  "Turn model — OK=FROM∧TO allowed turn pair passes · Living Device":
    "Turn model — OK=FROM∧TO par de virada permitido passa · Dispositivo Vivo",
  "WFI wake — WAKE=IDLE∧IRQ idle waits until IRQ wakes · Living Device":
    "WFI wake — WAKE=IDLE∧IRQ idle espera ate IRQ acordar · Dispositivo Vivo",
  "VM fence — SYNC=FENCE∧VM fence syncs VM translations · Living Device":
    "VM fence — SYNC=FENCE∧VM fence sincroniza traducoes VM · Dispositivo Vivo",
  "PMP exec — OK=FETCH∧XOK PMP allows execute · Living Device":
    "PMP exec — OK=FETCH∧XOK PMP permite execute · Dispositivo Vivo",
  "PMP cfg lock — HOLD=CFG∧LOCK locked CFG holds · Living Device":
    "PMP cfg lock — HOLD=CFG∧LOCK CFG travado segura · Dispositivo Vivo",
  "HENVCFG — APPLY=HENV∧V HENVCFG applies in V-mode · Living Device":
    "HENVCFG — APPLY=HENV∧V HENVCFG aplica em V-mode · Dispositivo Vivo",
  "mtimeh — HIGH=LOW∧CARRY low wrap advances high · Living Device":
    "mtimeh — HIGH=LOW∧CARRY wrap do low avanca high · Dispositivo Vivo",
  "MSTATUS MIE — TAKE=MIE∧PEND global MIE takes pending · Living Device":
    "MSTATUS MIE — TAKE=MIE∧PEND MIE global toma pending · Dispositivo Vivo",
  "MEPC save — SAVE=TRAP∧PC trap saves PC to mepc · Living Device":
    "MEPC save — SAVE=TRAP∧PC trap salva PC em mepc · Dispositivo Vivo",
  "LL/SC pair — PAIR=LR∧SC linked load pairs with SC · Living Device":
    "LL/SC pair — PAIR=LR∧SC load ligado emparelha com SC · Dispositivo Vivo",
  "SC fail — FAIL=SC∧LOST SC fails when reservation lost · Living Device":
    "SC fail — FAIL=SC∧LOST SC falha quando reserva se perde · Dispositivo Vivo",
  "AMO add — SUM=AMO∧ADD atomic add updates memory · Living Device":
    "AMO add — SUM=AMO∧ADD add atomico atualiza memoria · Dispositivo Vivo",
  "AMO swap — OLD=AMO∧SWAP atomic swap returns old · Living Device":
    "AMO swap — OLD=AMO∧SWAP swap atomico devolve o old · Dispositivo Vivo",
  "Exclusive mon — MON=LR∧ADDR LR arms exclusive monitor · Living Device":
    "Exclusive mon — MON=LR∧ADDR LR arma monitor exclusivo · Dispositivo Vivo",
  "RAW hazard — HAZ=WRITE∧READ read-after-write hazards · Living Device":
    "RAW hazard — HAZ=WRITE∧READ read-after-write e hazard · Dispositivo Vivo",
  "WAR hazard — HAZ=READ∧WRITE write-after-read hazards · Living Device":
    "WAR hazard — HAZ=READ∧WRITE write-after-read e hazard · Dispositivo Vivo",
  "WAW hazard — HAZ=W1∧W2 write-after-write hazards · Living Device":
    "WAW hazard — HAZ=W1∧W2 write-after-write e hazard · Dispositivo Vivo",
  "Consensus — C=A∧B consensus term from A and B · Living Device":
    "Consensus — C=A∧B termo de consenso de A e B · Dispositivo Vivo",
  "Prime imp — PRIME=IMP∧MAX maximal implicant is prime · Living Device":
    "Prime imp — PRIME=IMP∧MAX implicant maximal e primo · Dispositivo Vivo",
  "Essential — ESS=PRIME∧ONLY only cover makes essential · Living Device":
    "Essential — ESS=PRIME∧ONLY unico cover torna essencial · Dispositivo Vivo",
  "Petrick — PROD=COL∧ROW Petrick product of sums · Living Device":
    "Petrick — PROD=COL∧ROW produto de somas Petrick · Dispositivo Vivo",
  "Cover min — COVER=ON∧MIN minimal cover hits ON-set · Living Device":
    "Cover min — COVER=ON∧MIN cover minimo cobre o ON-set · Dispositivo Vivo",
  "Implicant — IMP=CUBE∧F cube implies F · Living Device":
    "Implicant — IMP=CUBE∧F cube implica F · Dispositivo Vivo",
  "Quine expand — COMB=M1∧M2 adjacent minterms combine · Living Device":
    "Quine expand — COMB=M1∧M2 mintermos adjacentes combinam · Dispositivo Vivo",
  "Unate cover — OK=UNATE∧COVER unate cover is valid · Living Device":
    "Unate cover — OK=UNATE∧COVER cover unate e valido · Dispositivo Vivo",
  "Setup time — OK=D∧EARLY D stable early meets setup · Living Device":
    "Setup time — OK=D∧EARLY D estavel cedo cumpre setup · Dispositivo Vivo",
  "Hold time — OK=D∧LATE D holds late after edge · Living Device":
    "Hold time — OK=D∧LATE D segura tarde apos a borda · Dispositivo Vivo",
  "Clk-to-Q — CQ=CLK∧Q Q updates after clk-to-Q · Living Device":
    "Clk-to-Q — CQ=CLK∧Q Q atualiza apos clk-to-Q · Dispositivo Vivo",
  "Jitter — JIT=EDGE∧NOISE noise moves edge into jitter · Living Device":
    "Jitter — JIT=EDGE∧NOISE ruido move a borda em jitter · Dispositivo Vivo",
  "CDC sync — SYNC=SRC∧DST cross-domain needs sync · Living Device":
    "CDC sync — SYNC=SRC∧DST cruzar dominios precisa de sync · Dispositivo Vivo",
  "Pulse width — OK=PULSE∧WIDE pulse meets min width · Living Device":
    "Pulse width — OK=PULSE∧WIDE pulso cumpre largura minima · Dispositivo Vivo",
  "Async filter — CLEAN=ASYNC∧FILT filter cleans async · Living Device":
    "Async filter — CLEAN=ASYNC∧FILT filtro limpa async · Dispositivo Vivo",
  "Retiming — BAL=LOGIC∧MOVE move regs balances path · Living Device":
    "Retiming — BAL=LOGIC∧MOVE mover regs equilibra o caminho · Dispositivo Vivo",
  "South turn — S=DYNEG∧ROUTE negative dy picks south · Living Device":
    "South turn — S=DYNEG∧ROUTE dy negativo escolhe south · Dispositivo Vivo",
  "East turn — E=DXPOS∧ROUTE positive dx picks east · Living Device":
    "East turn — E=DXPOS∧ROUTE dx positivo escolhe east · Dispositivo Vivo",
  "VC0 class — VC0=REQ∧CLASS0 class-0 request takes VC0 · Living Device":
    "VC0 class — VC0=REQ∧CLASS0 pedido classe-0 pega VC0 · Dispositivo Vivo",
  "VC1 class — VC1=REQ∧CLASS1 class-1 request takes VC1 · Living Device":
    "VC1 class — VC1=REQ∧CLASS1 pedido classe-1 pega VC1 · Dispositivo Vivo",
  "Cut-through — FWD=HEAD∧FREE head forwards before tail · Living Device":
    "Cut-through — FWD=HEAD∧FREE head avanca antes do tail · Dispositivo Vivo",
  "Age queue — FRONT=PKT∧OLD oldest packet to front · Living Device":
    "Age queue — FRONT=PKT∧OLD pacote mais antigo vai a frente · Dispositivo Vivo",
  "Prio queue — WIN=HI∧READY high-prio ready wins · Living Device":
    "Prio queue — WIN=HI∧READY high-prio ready vence · Dispositivo Vivo",
  "Wormhole — PIPE=FLIT∧HOLD flits pipe while path held · Living Device":
    "Wormhole — PIPE=FLIT∧HOLD flits pipelinam com caminho segurado · Dispositivo Vivo",
  "Half adder — S=A⊕B sum bit from A and B · Living Device":
    "Half adder — S=A⊕B bit de soma de A e B · Dispositivo Vivo",
  "Full adder — Cout=A∧Cin carry when A and Cin · Living Device":
    "Full adder — Cout=A∧Cin carry quando A e Cin · Dispositivo Vivo",
  "Ripple carry — Co=Ci∧Gi stage carry ripples · Living Device":
    "Ripple carry — Co=Ci∧Gi carry de estagio propaga · Dispositivo Vivo",
  "CLA carry — C=G∨P look-ahead carry from G or P · Living Device":
    "CLA carry — C=G∨P carry look-ahead de G ou P · Dispositivo Vivo",
  "Mux4 — Y=D∧SEL selected data passes · Living Device":
    "Mux4 — Y=D∧SEL data selecionada passa · Dispositivo Vivo",
  "Decoder — Y=EN∧A enabled address line fires · Living Device":
    "Decoder — Y=EN∧A linha de endereco habilitada dispara · Dispositivo Vivo",
  "Encoder — A=I∧HI highest active input encodes · Living Device":
    "Encoder — A=I∧HI entrada ativa mais alta codifica · Dispositivo Vivo",
  "Abs value — ABS=NEG∧X negate when sign set · Living Device":
    "Abs value — ABS=NEG∧X nega quando o sinal esta setado · Dispositivo Vivo",
  "LSQ enqueue — ENQ=LD∧SLOT load enters free LSQ slot · Living Device":
    "LSQ enqueue — ENQ=LD∧SLOT load entra em slot livre da LSQ · Dispositivo Vivo",
  "STQ enqueue — ENQ=ST∧SLOT store enters free STQ slot · Living Device":
    "STQ enqueue — ENQ=ST∧SLOT store entra em slot livre da STQ · Dispositivo Vivo",
  "IQ full — STALL=DISP∧FULL full IQ stalls dispatch · Living Device":
    "IQ full — STALL=DISP∧FULL IQ cheia trava dispatch · Dispositivo Vivo",
  "ROB full — STALL=DISP∧FULL full ROB stalls dispatch · Living Device":
    "ROB full — STALL=DISP∧FULL ROB cheio trava dispatch · Dispositivo Vivo",
  "Bypass — FWD=PROD∧NEED producer feeds needy consumer · Living Device":
    "Bypass — FWD=PROD∧NEED producer alimenta consumidor necessitado · Dispositivo Vivo",
  "Kill younger — KILL=BAD∧YOUNG bad event kills younger · Living Device":
    "Kill younger — KILL=BAD∧YOUNG evento bad mata mais jovens · Dispositivo Vivo",
  "Pipe stall — STALL=HAZ∧PIPE hazard stalls the pipe · Living Device":
    "Pipe stall — STALL=HAZ∧PIPE hazard trava o pipe · Dispositivo Vivo",
  "Pipe flush — FLUSH=MISP∧PIPE mispredict flushes pipe · Living Device":
    "Pipe flush — FLUSH=MISP∧PIPE mispredict faz flush do pipe · Dispositivo Vivo",
  "BNE take — TAKE=EQ_N∧EN not-equal branch fires · Living Device":
    "BNE take — TAKE=EQ_N∧EN branch not-equal dispara · Dispositivo Vivo",
  "BLT take — TAKE=LT∧EN less-than branch fires · Living Device":
    "BLT take — TAKE=LT∧EN branch less-than dispara · Dispositivo Vivo",
  "ALU control — OP=F3∧DEC funct selects ALU op · Living Device":
    "ALU control — OP=F3∧DEC funct seleciona op da ALU · Dispositivo Vivo",
  "Jump target — TGT=J∧BASE jump uses base target · Living Device":
    "Jump target — TGT=J∧BASE jump usa target de base · Dispositivo Vivo",
  "Load sext — SEXT=LD∧SIGN signed load extends · Living Device":
    "Load sext — SEXT=LD∧SIGN load signed estende · Dispositivo Vivo",
  "Store BE — BE=ST∧MASK store enables byte lane · Living Device":
    "Store BE — BE=ST∧MASK store habilita lane de byte · Dispositivo Vivo",
  "Priv check — OK=PRIV∧EN privilege allows access · Living Device":
    "Priv check — OK=PRIV∧EN privilegio permite acesso · Dispositivo Vivo",
  "Trap gate — TRAP=EXC∧IE exception takes when enabled · Living Device":
    "Trap gate — TRAP=EXC∧IE exception toma quando habilitada · Dispositivo Vivo",
  "Open-drain OR — BUS=A_OD∨B_OD either OD pulls bus · Living Device":
    "Open-drain OR — BUS=A_OD∨B_OD qualquer OD puxa o bus · Dispositivo Vivo",
  "Wired-AND — NET=A∧B wired net needs both high · Living Device":
    "Wired-AND — NET=A∧B net wired precisa dos dois em high · Dispositivo Vivo",
  "Pull-up — HI=FLOAT∧PU pull-up raises floating net · Living Device":
    "Pull-up — HI=FLOAT∧PU pull-up eleva net flutuante · Dispositivo Vivo",
  "Pull-down — LO=FLOAT∧PD pull-down sinks floating net · Living Device":
    "Pull-down — LO=FLOAT∧PD pull-down afunda net flutuante · Dispositivo Vivo",
  "Hi-Z disable — Z=EN_N∧DRV disabled driver floats · Living Device":
    "Hi-Z disable — Z=EN_N∧DRV driver desabilitado flutua · Dispositivo Vivo",
  "Strong-0 win — WIN=S0∧W1 strong-0 beats weak-1 · Living Device":
    "Strong-0 win — WIN=S0∧W1 strong-0 vence weak-1 · Dispositivo Vivo",
  "X detect — X=A∧B opposing drives make X · Living Device":
    "X detect — X=A∧B drives opostos geram X · Dispositivo Vivo",
  "Bus keeper — KEEP=BUS∧HOLD keeper holds last level · Living Device":
    "Bus keeper — KEEP=BUS∧HOLD keeper segura ultimo nivel · Dispositivo Vivo",
  "WBUF fill — ENQ=ST∧SLOT store enters free write-buffer slot · Living Device":
    "WBUF fill — ENQ=ST∧SLOT store entra em slot livre do write-buffer · Dispositivo Vivo",
  "Victim buffer — WB=EVICT∧DIRTY dirty victim needs writeback · Living Device":
    "Victim buffer — WB=EVICT∧DIRTY victim dirty precisa de writeback · Dispositivo Vivo",
  "Directory invalidate — INV=GETM∧SHARER GetM invalidates sharers · Living Device":
    "Directory invalidate — INV=GETM∧SHARER GetM invalida sharers · Dispositivo Vivo",
  "MESI share — SHARE=HIT∧SNOOP snoop hit keeps Shared · Living Device":
    "MESI share — SHARE=HIT∧SNOOP snoop hit mantem Shared · Dispositivo Vivo",
  "PLRU victim — VICTIM=MISS∧FULL full set picks PLRU victim · Living Device":
    "PLRU victim — VICTIM=MISS∧FULL set cheio escolhe victim PLRU · Dispositivo Vivo",
  "MSHR merge — MERGE=MISS∧SAME same-line miss merges MSHR · Living Device":
    "MSHR merge — MERGE=MISS∧SAME miss same-line faz merge no MSHR · Dispositivo Vivo",
  "Prefetch issue — ISSUE=STRIDE∧TRAIN trained stride issues prefetch · Living Device":
    "Prefetch issue — ISSUE=STRIDE∧TRAIN stride treinado emite prefetch · Dispositivo Vivo",
  "TLB miss walk — WALK=LOOKUP∧MISS TLB miss starts page walk · Living Device":
    "TLB miss walk — WALK=LOOKUP∧MISS TLB miss inicia page walk · Dispositivo Vivo",
  "Skid hold — HOLD=VALID∧STALL skid holds accepted beat · Living Device":
    "Skid hold — HOLD=VALID∧STALL skid segura beat aceito · Dispositivo Vivo",
  "Credit go — GO=CRED∧REQ credit allows forward · Living Device":
    "Credit go — GO=CRED∧REQ credit permite forward · Dispositivo Vivo",
  "RR grant — GRANT=A∧TURN round-robin grants on turn · Living Device":
    "RR grant — GRANT=A∧TURN round-robin concede no turn · Dispositivo Vivo",
  "Prio win — WIN=HI∧REQ high priority wins grant · Living Device":
    "Prio win — WIN=HI∧REQ alta prioridade vence grant · Dispositivo Vivo",
  "Beat fire — BEAT=VALID∧READY handshake transfers beat · Living Device":
    "Beat fire — BEAT=VALID∧READY handshake transfere beat · Dispositivo Vivo",
  "Valid stall — STALL=VALID∧RDY_N valid waits when not ready · Living Device":
    "Valid stall — STALL=VALID∧RDY_N valid espera quando not ready · Dispositivo Vivo",
  "Flit packet — PKT=HEAD∧BODY head+body form packet · Living Device":
    "Flit packet — PKT=HEAD∧BODY head+body formam packet · Dispositivo Vivo",
  "QoS pass — PASS=QOS∧READY high QoS passes first · Living Device":
    "QoS pass — PASS=QOS∧READY alto QoS passa primeiro · Dispositivo Vivo",
  "Wake match — WAKE=RDY∧MATCH ready tag wakes dependents · Living Device":
    "Wake match — WAKE=RDY∧MATCH tag ready acorda dependentes · Dispositivo Vivo",
  "Rename map — MAP=ARCH∧FREE free phys maps arch reg · Living Device":
    "Rename map — MAP=ARCH∧FREE phys livre mapeia reg arch · Dispositivo Vivo",
  "Freelist return — FREE=RETIRE∧OLD retire frees old phys · Living Device":
    "Freelist return — FREE=RETIRE∧OLD retire libera phys antigo · Dispositivo Vivo",
  "Issue select — ISSUE=RDY∧PORT ready op takes free port · Living Device":
    "Issue select — ISSUE=RDY∧PORT op ready toma porta livre · Dispositivo Vivo",
  "ROB commit — COMMIT=HEAD∧DONE ROB head commits when done · Living Device":
    "ROB commit — COMMIT=HEAD∧DONE head do ROB faz commit quando done · Dispositivo Vivo",
  "Squash younger — SQUASH=MISP∧YOUNG mispredict squashes younger · Living Device":
    "Squash younger — SQUASH=MISP∧YOUNG mispredict faz squash de mais jovens · Dispositivo Vivo",
  "RAW hazard — HAZ=USE∧PROD consumer needs prior producer · Living Device":
    "RAW hazard — HAZ=USE∧PROD consumidor precisa de producer previo · Dispositivo Vivo",
  "BTB hit target — TGT=PC∧HIT BTB hit supplies target · Living Device":
    "BTB hit target — TGT=PC∧HIT hit BTB fornece target · Dispositivo Vivo",
  "BGE take — TAKE=GE∧EN greater-or-equal branch fires · Living Device":
    "BGE take — TAKE=GE∧EN branch greater-or-equal dispara · Dispositivo Vivo",
  "BLTU take — TAKE=LTU∧EN unsigned less-than branch fires · Living Device":
    "BLTU take — TAKE=LTU∧EN branch unsigned less-than dispara · Dispositivo Vivo",
  "SLTI set — SET=LT∧IMM compare-immediate sets bit · Living Device":
    "SLTI set — SET=LT∧IMM compare-immediate seta bit · Dispositivo Vivo",
  "ANDI mask — AND=RS1∧IMM immediate AND masks bits · Living Device":
    "ANDI mask — AND=RS1∧IMM AND immediate mascara bits · Dispositivo Vivo",
  "ORI set — OR=RS1∨IMM immediate OR sets bits · Living Device":
    "ORI set — OR=RS1∨IMM OR immediate seta bits · Dispositivo Vivo",
  "CSR read — RD=CSR∧EN CSR read returns value · Living Device":
    "CSR read — RD=CSR∧EN CSR read retorna valor · Dispositivo Vivo",
  "CSR write — UPD=WR∧EN CSR write updates field · Living Device":
    "CSR write — UPD=WR∧EN CSR write atualiza campo · Dispositivo Vivo",
  "Fence order — ORDER=PRED∧SUCC fence orders pred before succ · Living Device":
    "Fence order — ORDER=PRED∧SUCC fence ordena pred antes de succ · Dispositivo Vivo",
  "Link retry — RETRY=NACK∧PEND nack reissues pending flit · Living Device":
    "Link retry — RETRY=NACK∧PEND nack reemite flit pending · Dispositivo Vivo",
  "Buffer nack — NACK=FULL∧REQ full buffer nacks request · Living Device":
    "Buffer nack — NACK=FULL∧REQ buffer cheio faz nack do request · Dispositivo Vivo",
  "Resp ack — ACK=DONE∧MATCH completed beat acks match · Living Device":
    "Resp ack — ACK=DONE∧MATCH beat completo faz ack do match · Dispositivo Vivo",
  "Tail flit — TAIL=LAST∧VALID last valid beat is tail · Living Device":
    "Tail flit — TAIL=LAST∧VALID ultimo beat valid e tail · Dispositivo Vivo",
  "Route select — SEL=DEST∧PORT dest matches output port · Living Device":
    "Route select — SEL=DEST∧PORT dest casa com porta de saida · Dispositivo Vivo",
  "Hop drop — DROP=HOP∧MAX hop count hits max drop · Living Device":
    "Hop drop — DROP=HOP∧MAX hop count no max faz drop · Dispositivo Vivo",
  "Turn legal — OK=IN∧OUT allowed turn pair passes · Living Device":
    "Turn legal — OK=IN∧OUT par de turn permitido passa · Dispositivo Vivo",
  "Token grant — GRANT=TOKEN∧REQ token holder grants request · Living Device":
    "Token grant — GRANT=TOKEN∧REQ holder do token concede request · Dispositivo Vivo",
  "WAW hazard — HAZ=W1∧W2 two writes same addr order · Living Device":
    "WAW hazard — HAZ=W1∧W2 dois writes same-addr ordenam · Dispositivo Vivo",
  "WAR hazard — HAZ=RD∧WR read must complete before write · Living Device":
    "WAR hazard — HAZ=RD∧WR read completa antes do write · Dispositivo Vivo",
  "Snoop resp — RESP=BUS∧HIT snoop hit drives bus response · Living Device":
    "Snoop resp — RESP=BUS∧HIT snoop hit dirige response no bus · Dispositivo Vivo",
  "Inclusive hold — OK=L1∧L2 L1 hit requires L2 present · Living Device":
    "Inclusive hold — OK=L1∧L2 hit L1 exige L2 presente · Dispositivo Vivo",
  "MOESI owner — OWN=DIRTY∧SHARE dirty sharer is owner · Living Device":
    "MOESI owner — OWN=DIRTY∧SHARE sharer dirty e owner · Dispositivo Vivo",
  "Way alloc — ALLOC=MISS∧FREE miss fills free way · Living Device":
    "Way alloc — ALLOC=MISS∧FREE miss preenche way livre · Dispositivo Vivo",
  "Line invalidate — INV=CMD∧HIT invalidate cmd clears hit line · Living Device":
    "Line invalidate — INV=CMD∧HIT cmd invalidate limpa line hit · Dispositivo Vivo",
  "Clean drop — DROP=EVICT∧CLEAN clean victim drops without WB · Living Device":
    "Clean drop — DROP=EVICT∧CLEAN victim clean dropa sem WB · Dispositivo Vivo",
  "Timing slack — OK=REQ∧ARR required meets arrival · Living Device":
    "Timing slack — OK=REQ∧ARR required encontra arrival · Dispositivo Vivo",
  "Clock skew — SKEW=CLKA∧CLKB two edges differ in time · Living Device":
    "Clock skew — SKEW=CLKA∧CLKB duas edges diferem no tempo · Dispositivo Vivo",
  "MTBF resolve — SAFE=META∧RES metastability resolves in time · Living Device":
    "MTBF resolve — SAFE=META∧RES metastabilidade resolve a tempo · Dispositivo Vivo",
  "Domain sync — SYNC=ASYNC∧CLK async samples into clock · Living Device":
    "Domain sync — SYNC=ASYNC∧CLK async amostra no clock · Dispositivo Vivo",
  "Level latch — Q=D∧EN transparent when enable high · Living Device":
    "Level latch — Q=D∧EN transparente com enable high · Dispositivo Vivo",
  "Recovery time — OK=CLR∧CLK async clear meets recovery · Living Device":
    "Recovery time — OK=CLR∧CLK clear async encontra recovery · Dispositivo Vivo",
  "Duty balance — BAL=HI∧LO high and low phases balance · Living Device":
    "Duty balance — BAL=HI∧LO fases high e low equilibram · Dispositivo Vivo",
  "Glitch filter — PASS=PULSE∧WIDE wide pulse survives filter · Living Device":
    "Glitch filter — PASS=PULSE∧WIDE pulse largo sobrevive ao filtro · Dispositivo Vivo",
  "Burst fire — BURST=LEN∧GO length+go starts multi-beat · Living Device":
    "Burst fire — BURST=LEN∧GO length+go inicia multi-beat · Dispositivo Vivo",
  "ID match — MATCH=REQ_ID∧RSP_ID response tags request · Living Device":
    "ID match — MATCH=REQ_ID∧RSP_ID response marca request · Dispositivo Vivo",
  "Addr request — REQ=VALID∧ADDR valid address issues request · Living Device":
    "Addr request — REQ=VALID∧ADDR address valid emite request · Dispositivo Vivo",
  "Resp done — DONE=DATA∧LAST last data beat completes · Living Device":
    "Resp done — DONE=DATA∧LAST ultimo beat de data completa · Dispositivo Vivo",
  "Bus lock — HOLD=LOCK∧OWN lock owner holds bus · Living Device":
    "Bus lock — HOLD=LOCK∧OWN owner do lock segura o bus · Dispositivo Vivo",
  "Width split — PART=WIDE∧EN wide beat splits to lanes · Living Device":
    "Width split — PART=WIDE∧EN beat wide split em lanes · Dispositivo Vivo",
  "Lane merge — WIDE=A∧B both lanes form wide beat · Living Device":
    "Lane merge — WIDE=A∧B duas lanes formam beat wide · Dispositivo Vivo",
  "Fanout enable — FAN=SRC∧EN source fans when enabled · Living Device":
    "Fanout enable — FAN=SRC∧EN source faz fan quando enabled · Dispositivo Vivo",
  "XORI flip — XOR=RS1⊕IMM immediate XOR flips bits · Living Device":
    "XORI flip — XOR=RS1⊕IMM XOR immediate flipa bits · Dispositivo Vivo",
  "SLLI shift — OUT=RS1∧SH left shift by immediate · Living Device":
    "SLLI shift — OUT=RS1∧SH shift left por immediate · Dispositivo Vivo",
  "SRLI shift — OUT=RS1∧SH logical right shift by imm · Living Device":
    "SRLI shift — OUT=RS1∧SH shift right logico por imm · Dispositivo Vivo",
  "LUI place — HI=IMM∧EN upper immediate places high · Living Device":
    "LUI place — HI=IMM∧EN upper immediate coloca high · Dispositivo Vivo",
  "JALR target — TGT=BASE∧IMM base+imm forms jump target · Living Device":
    "JALR target — TGT=BASE∧IMM base+imm forma target de jump · Dispositivo Vivo",
  "LB load — BYTE=MEM∧EN enabled load takes low byte · Living Device":
    "LB load — BYTE=MEM∧EN load enabled toma low byte · Dispositivo Vivo",
  "SW store — STORE=DATA∧WE write-enable stores word · Living Device":
    "SW store — STORE=DATA∧WE write-enable armazena word · Dispositivo Vivo",
  "EBREAK trap — TRAP=OPC∧EN breakpoint opcode takes trap · Living Device":
    "EBREAK trap — TRAP=OPC∧EN opcode breakpoint toma trap · Dispositivo Vivo",
  "De Morgan — Y=A_N∨B_N NOT(A∧B) equals A'∨B' · Living Device":
    "De Morgan — Y=A_N∨B_N NOT(A∧B) equals A'∨B' · Dispositivo Vivo",
  "Absorption — Y=A A∨(A∧B) collapses to A · Living Device":
    "Absorption — Y=A A∨(A∧B) colapsa para A · Dispositivo Vivo",
  "Idempotent — Y=A∧A2 A∧A equals A · Living Device":
    "Idempotent — Y=A∧A2 A∧A equals A · Dispositivo Vivo",
  "Identity — Y=A∧ONE A∧1 equals A · Living Device":
    "Identity — Y=A∧ONE A∧1 equals A · Dispositivo Vivo",
  "Annihilator — Y=A∧ZERO A∧0 equals 0 · Living Device":
    "Annihilator — Y=A∧ZERO A∧0 equals 0 · Dispositivo Vivo",
  "Distributive — Y=A∧B factor form shares A · Living Device":
    "Distributive — Y=A∧B forma fator compartilha A · Dispositivo Vivo",
  "Complement — ONE=A∨A_N A∨A' equals 1 · Living Device":
    "Complement — ONE=A∨A_N A∨A' equals 1 · Dispositivo Vivo",
  "XOR identity — Y=A⊕ZERO A⊕0 equals A · Living Device":
    "XOR identity — Y=A⊕ZERO A⊕0 equals A · Dispositivo Vivo",
  "Saturate clip — SAT=OVF∧SIGN overflow clips to rail · Living Device":
    "Saturate clip — SAT=OVF∧SIGN overflow clipa no rail · Dispositivo Vivo",
  "Compare GT — GT=A_GT∧EN enabled greater-than asserts · Living Device":
    "Compare GT — GT=A_GT∧EN greater-than enabled afirma · Dispositivo Vivo",
  "Equality — EQ=A⊙B equal bits match · Living Device":
    "Equality — EQ=A⊙B bits iguais casam · Dispositivo Vivo",
  "Inequality — NE=A⊕B unequal bits differ · Living Device":
    "Inequality — NE=A⊕B bits desiguais diferem · Dispositivo Vivo",
  "Min select — MIN=A_LT∧SEL less-than picks min path · Living Device":
    "Min select — MIN=A_LT∧SEL less-than escolhe caminho min · Dispositivo Vivo",
  "Max select — MAX=A_GT∧SEL greater-than picks max path · Living Device":
    "Max select — MAX=A_GT∧SEL greater-than escolhe caminho max · Dispositivo Vivo",
  "Count leading zeros — CLZ=MSB0∧EN leading-zero count arms · Living Device":
    "Count leading zeros — CLZ=MSB0∧EN count leading-zero arma · Dispositivo Vivo",
  "Bit reverse — REV=IN∧EN enabled reverse mirrors bits · Living Device":
    "Bit reverse — REV=IN∧EN reverse enabled espelha bits · Dispositivo Vivo",
  "Noise margin high — NMH=VOH∧VIH high rail clears VIH · Living Device":
    "Noise margin high — NMH=VOH∧VIH rail high limpa VIH · Dispositivo Vivo",
  "VIL valid low — LOW=VIN∧LIM input under VIL reads low · Living Device":
    "VIL valid low — LOW=VIN∧LIM input sob VIL le low · Dispositivo Vivo",
  "VIH valid high — HIGH=VIN∧LIM input over VIH reads high · Living Device":
    "VIH valid high — HIGH=VIN∧LIM input sobre VIH le high · Dispositivo Vivo",
  "VOL under load — VOL=OUT∧LOAD low out holds under load · Living Device":
    "VOL under load — VOL=OUT∧LOAD out low segura sob carga · Dispositivo Vivo",
  "VOH under load — VOH=OUT∧LOAD high out holds under load · Living Device":
    "VOH under load — VOH=OUT∧LOAD out high segura sob carga · Dispositivo Vivo",
  "Fanout budget — OK=DRV∧N drive meets N loads · Living Device":
    "Fanout budget — OK=DRV∧N drive atende N cargas · Dispositivo Vivo",
  "RC delay tau — TAU=R∧C resistance and cap set tau · Living Device":
    "RC delay tau — TAU=R∧C R e C definem tau · Dispositivo Vivo",
  "Slew rate OK — OK=EDGE∧FAST edge meets slew budget · Living Device":
    "Slew rate OK — OK=EDGE∧FAST edge atende orcamento de slew · Dispositivo Vivo",
  "Age order pick — PICK=OLD∧RDY oldest ready wins issue · Living Device":
    "Age order pick — PICK=OLD∧RDY oldest ready vence issue · Dispositivo Vivo",
  "Wake broadcast — WAKE=TAG∧BROAD tag broadcast wakes match · Living Device":
    "Wake broadcast — WAKE=TAG∧BROAD broadcast de tag acorda match · Dispositivo Vivo",
  "ROB exception — TRAP=HEAD∧EXC head exception takes trap · Living Device":
    "ROB exception — TRAP=HEAD∧EXC exception no head toma trap · Dispositivo Vivo",
  "IQ select — SEL=RDY∧OLD ready oldest leaves IQ · Living Device":
    "IQ select — SEL=RDY∧OLD oldest ready sai da IQ · Dispositivo Vivo",
  "Forward mux — FWD=MATCH∧VALID matching valid result forwards · Living Device":
    "Forward mux — FWD=MATCH∧VALID result valid casado faz forward · Dispositivo Vivo",
  "Load-use stall — STALL=LOAD∧USE load-use forces stall · Living Device":
    "Load-use stall — STALL=LOAD∧USE load-use forca stall · Dispositivo Vivo",
  "Branch flush — FLUSH=TAKE∧WRONG mispredict take flushes · Living Device":
    "Branch flush — FLUSH=TAKE∧WRONG take de mispredict faz flush · Dispositivo Vivo",
  "Branch predict — TAKE=HIST∧BIAS history and bias predict take · Living Device":
    "Branch predict — TAKE=HIST∧BIAS history e bias predizem take · Dispositivo Vivo",
  "Credit return — GO=RET∧FREE returned free credit enables send · Living Device":
    "Credit return — GO=RET∧FREE credit free retornado habilita send · Dispositivo Vivo",
  "VC class pick — VC=CLS∧REQ classed request claims VC · Living Device":
    "VC class pick — VC=CLS∧REQ request classificado reivindica VC · Dispositivo Vivo",
  "Nack retry — RETRY=NACK∧PEND nack on pending issues retry · Living Device":
    "Nack retry — RETRY=NACK∧PEND nack em pendente gera retry · Dispositivo Vivo",
  "Txn timeout — TMO=WAIT∧EXP waited expiry fires timeout · Living Device":
    "Txn timeout — TMO=WAIT∧EXP expiracao em espera dispara timeout · Dispositivo Vivo",
  "Backpressure hold — HOLD=FULL∧VALID full valid holds beat · Living Device":
    "Backpressure hold — HOLD=FULL∧VALID valid em cheio segura beat · Dispositivo Vivo",
  "Addr decode — DEV=HIT∧SEL hit select enables device · Living Device":
    "Addr decode — DEV=HIT∧SEL hit select habilita device · Dispositivo Vivo",
  "Masked arbiter — GNT=REQA∧MASK masked request wins grant · Living Device":
    "Masked arbiter — GNT=REQA∧MASK request mascarado vence grant · Dispositivo Vivo",
  "Skid capture — CAP=IN_V∧STALL stalled valid captures skid · Living Device":
    "Skid capture — CAP=IN_V∧STALL valid em stall captura skid · Dispositivo Vivo",
  "Tag valid hit — HIT=TAG∧V matching valid tag hits · Living Device":
    "Tag valid hit — HIT=TAG∧V tag valid casado da hit · Dispositivo Vivo",
  "Way OR hit — WAY=HIT0∨HIT1 any way hit asserts · Living Device":
    "Way OR hit — WAY=HIT0∨HIT1 hit em qualquer way afirma · Dispositivo Vivo",
  "Set index enable — SET=IDX∧EN enabled index selects set · Living Device":
    "Set index enable — SET=IDX∧EN index habilitado seleciona set · Dispositivo Vivo",
  "LRU victim — VICT=COLD∧PICK cold way pick is victim · Living Device":
    "LRU victim — VICT=COLD∧PICK pick de way cold e victim · Dispositivo Vivo",
  "MESI modified — M=OWN∧WR owner write enters M · Living Device":
    "MESI modified — M=OWN∧WR write de owner entra em M · Dispositivo Vivo",
  "Snoop invalidate — INV=SNOOP∧HIT snoop hit invalidates line · Living Device":
    "Snoop invalidate — INV=SNOOP∧HIT snoop hit invalida line · Dispositivo Vivo",
  "Dirty writeback — WB=DIRTY∧EVICT dirty eviction writes back · Living Device":
    "Dirty writeback — WB=DIRTY∧EVICT eviction dirty faz writeback · Dispositivo Vivo",
  "Miss fill — FILL=MISS∧DATA miss with data fills line · Living Device":
    "Miss fill — FILL=MISS∧DATA miss com data preenche line · Dispositivo Vivo",
  "PC next — NPC=INC∧EN enabled increment advances PC · Living Device":
    "PC next — NPC=INC∧EN incremento habilitado avanca PC · Dispositivo Vivo",
  "Imm mux — IMM=ISEL∧IR selected immediate from IR · Living Device":
    "Imm mux — IMM=ISEL∧IR immediate selecionado vem do IR · Dispositivo Vivo",
  "ALU enable — ALU=OP∧EN enabled op drives ALU · Living Device":
    "ALU enable — ALU=OP∧EN op habilitada dirige ALU · Dispositivo Vivo",
  "Branch equal take — TAKE=EQ∧BR equal branch takes · Living Device":
    "Branch equal take — TAKE=EQ∧BR branch equal toma · Dispositivo Vivo",
  "Load writeback — WB=LOAD∧DATA load data writes back · Living Device":
    "Load writeback — WB=LOAD∧DATA data de load faz writeback · Dispositivo Vivo",
  "Store byte-enable — WE=STORE∧BE store with BE writes · Living Device":
    "Store byte-enable — WE=STORE∧BE store com BE escreve · Dispositivo Vivo",
  "CSR read — RDATA=CSR∧REN enabled CSR read returns · Living Device":
    "CSR read — RDATA=CSR∧REN CSR read habilitado retorna · Dispositivo Vivo",
  "Trap gate — TRAP=EXC∧IE enabled exception traps · Living Device":
    "Trap gate — TRAP=EXC∧IE exception habilitada toma trap · Dispositivo Vivo",
  "RAS return pop — POP=RET∧DEPTH ret with depth pops · Living Device":
    "RAS return pop — POP=RET∧DEPTH ret com depth faz pop · Dispositivo Vivo",
  "BTB target — TGT=HIT∧PRED hit predict supplies target · Living Device":
    "BTB target — TGT=HIT∧PRED hit predict fornece target · Dispositivo Vivo",
  "Rename map — PHYS=ARCH∧ALLOC arch dest allocates phys · Living Device":
    "Rename map — PHYS=ARCH∧ALLOC dest arch aloca phys · Dispositivo Vivo",
  "Freelist release — FREE=RETIRE∧OLD retire frees old phys · Living Device":
    "Freelist release — FREE=RETIRE∧OLD retire libera phys antigo · Dispositivo Vivo",
  "Issue port — ISS=RDY∧PORT ready port issues op · Living Device":
    "Issue port — ISS=RDY∧PORT port ready emite op · Dispositivo Vivo",
  "Kill younger — KILL=MISP∧YOUNG mispredict kills younger · Living Device":
    "Kill younger — KILL=MISP∧YOUNG mispredict mata younger · Dispositivo Vivo",
  "ROB commit — CMT=HEAD∧DONE head done commits · Living Device":
    "ROB commit — CMT=HEAD∧DONE head done faz commit · Dispositivo Vivo",
  "Squash tail — SQSH=TRAP∧TAIL trap squashes tail · Living Device":
    "Squash tail — SQSH=TRAP∧TAIL trap faz squash do tail · Dispositivo Vivo",
  "Flit packet — PKT=HEAD∨BODY head or body forms packet · Living Device":
    "Flit packet — PKT=HEAD∨BODY head ou body forma packet · Dispositivo Vivo",
  "QoS pass — PASS=HI∧RDY high-class ready passes · Living Device":
    "QoS pass — PASS=HI∧RDY ready high-class passa · Dispositivo Vivo",
  "Token grant — GNT=HOLD∧REQ token holder grants request · Living Device":
    "Token grant — GNT=HOLD∧REQ holder de token concede request · Dispositivo Vivo",
  "Route port — PORT=DEST∧VALID valid dest selects port · Living Device":
    "Route port — PORT=DEST∧VALID dest valid seleciona port · Dispositivo Vivo",
  "Hop drop — DROP=OVER∧VALID over-max valid drops · Living Device":
    "Hop drop — DROP=OVER∧VALID valid over-max e dropado · Dispositivo Vivo",
  "Turn allow — OK=IN∧OUT allowed turn pair passes · Living Device":
    "Turn allow — OK=IN∧OUT par de turn permitido passa · Dispositivo Vivo",
  "Full nack — NACK=FULL∧REQ full buffer nacks request · Living Device":
    "Full nack — NACK=FULL∧REQ buffer cheio faz nack do request · Dispositivo Vivo",
  "Match ack — ACK=MATCH∧LAST matching last beat acks · Living Device":
    "Match ack — ACK=MATCH∧LAST last beat casado faz ack · Dispositivo Vivo",
  "Hold window — HOLD=D∧CLK data held through clock edge · Living Device":
    "Hold window — HOLD=D∧CLK data segura atraves do edge de clock · Dispositivo Vivo",
  "Setup window — SETUP=D∧CLK data stable before clock · Living Device":
    "Setup window — SETUP=D∧CLK data estavel antes do clock · Dispositivo Vivo",
  "Clock jitter — JIT=EDGE∧UNC uncertain edge adds jitter · Living Device":
    "Clock jitter — JIT=EDGE∧UNC edge incerto adiciona jitter · Dispositivo Vivo",
  "CDC crossing — XING=SRC∧DST async domains cross · Living Device":
    "CDC crossing — XING=SRC∧DST dominios async cruzam · Dispositivo Vivo",
  "Metastability risk — META=ASYNC∧CLK async at clock risks meta · Living Device":
    "Metastability risk — META=ASYNC∧CLK async no clock arrisca meta · Dispositivo Vivo",
  "Async clear — CLR=RST∧EN enabled async reset clears · Living Device":
    "Async clear — CLR=RST∧EN reset async habilitado limpa · Dispositivo Vivo",
  "Pulse stretch — PULSE=IN∧WIDE wide input stretches pulse · Living Device":
    "Pulse stretch — PULSE=IN∧WIDE input largo estica pulse · Dispositivo Vivo",
  "Rise detect — RISE=WAS0∧NOW1 prior-low current-high rises · Living Device":
    "Rise detect — RISE=WAS0∧NOW1 prior-low current-high sobe · Dispositivo Vivo",
  "MSHR allocate — ALLOC=MISS∧FREE miss with free entry allocates · Living Device":
    "MSHR allocate — ALLOC=MISS∧FREE miss com entry free aloca · Dispositivo Vivo",
  "TLB hit — HIT=VPN∧V matching valid VPN hits · Living Device":
    "TLB hit — HIT=VPN∧V VPN valid casado da hit · Dispositivo Vivo",
  "Prefetch issue — PREF=STRIDE∧CONF confident stride prefetches · Living Device":
    "Prefetch issue — PREF=STRIDE∧CONF stride confiante faz prefetch · Dispositivo Vivo",
  "Snoop tag hit — HIT=BUS∧TAG bus probe tag hits · Living Device":
    "Snoop tag hit — HIT=BUS∧TAG probe de bus com tag da hit · Dispositivo Vivo",
  "Dirty set — DIRTY=WR∧HIT write hit sets dirty · Living Device":
    "Dirty set — DIRTY=WR∧HIT write hit seta dirty · Dispositivo Vivo",
  "Victim evict — EVICT=NEED∧FULL full set need evicts · Living Device":
    "Victim evict — EVICT=NEED∧FULL need em set cheio faz evict · Dispositivo Vivo",
  "Line install — INST=FILL∧V fill marks line valid · Living Device":
    "Line install — INST=FILL∧V fill marca line valid · Dispositivo Vivo",
  "MESI exclusive — E=OWN∧CLEAN sole clean owner is E · Living Device":
    "MESI exclusive — E=OWN∧CLEAN unico owner clean e E · Dispositivo Vivo",
  "Regfile write — WR=WE∧DATA enabled data writes register · Living Device":
    "Regfile write — WR=WE∧DATA data habilitada escreve registrador · Dispositivo Vivo",
  "Decode enable — CTRL=OPC∧VALID valid opcode drives controls · Living Device":
    "Decode enable — CTRL=OPC∧VALID opcode valid dirige controles · Dispositivo Vivo",
  "AUIPC sum — SUM=PC∧IMM PC plus upper imm forms base · Living Device":
    "AUIPC sum — SUM=PC∧IMM PC mais upper imm forma base · Dispositivo Vivo",
  "JAL link — JAL=LINK∧TGT link and target jump-and-link · Living Device":
    "JAL link — JAL=LINK∧TGT link e target fazem jump-and-link · Dispositivo Vivo",
  "Branch not-equal — TAKE=NE∧BR unequal branch takes · Living Device":
    "Branch not-equal — TAKE=NE∧BR branch unequal toma · Dispositivo Vivo",
  "Set-less-than — SET=LT∧EN enabled less-than sets bit · Living Device":
    "Set-less-than — SET=LT∧EN less-than habilitado seta bit · Dispositivo Vivo",
  "Mul enable — MUL=OP∧EN enabled mul op multiplies · Living Device":
    "Mul enable — MUL=OP∧EN op mul habilitada multiplica · Dispositivo Vivo",
  "ABI frame — FRAME=CALL∧SP call with SP builds frame · Living Device":
    "ABI frame — FRAME=CALL∧SP call com SP monta frame · Dispositivo Vivo",
  "Noise margin safe — SAFE=VIN∧MARGIN input inside margin stays safe · Living Device":
    "Noise margin safe — SAFE=VIN∧MARGIN input dentro da margin fica safe · Dispositivo Vivo",
  "Static hazard glitch — GLITCH=HAZ∧TRANS hazard transition glitches · Living Device":
    "Static hazard glitch — GLITCH=HAZ∧TRANS hazard em transition gera glitch · Dispositivo Vivo",
  "Tri-state drive — BUS=EN∧D enabled data drives bus · Living Device":
    "Tri-state drive — BUS=EN∧D data habilitada dirige o bus · Dispositivo Vivo",
  "Open-drain wire — WIRE=PULL∧IDLE pull-up with idle floats high · Living Device":
    "Open-drain wire — WIRE=PULL∧IDLE pull-up com idle flutua high · Dispositivo Vivo",
  "Hysteresis band — OUT=IN∧BAND input past band switches · Living Device":
    "Hysteresis band — OUT=IN∧BAND input alem da banda comuta · Dispositivo Vivo",
  "Z detect — Z=FLOAT∧SENSE floating sense detects Z · Living Device":
    "Z detect — Z=FLOAT∧SENSE sense em float detecta Z · Dispositivo Vivo",
  "Majority vote — MAJ=A∧B two-of-three pair votes · Living Device":
    "Majority vote — MAJ=A∧B par two-of-three vota · Dispositivo Vivo",
  "Schmitt clean — CLEAN=SLOW∧EN enabled slow edge cleans · Living Device":
    "Schmitt clean — CLEAN=SLOW∧EN edge lento habilitado limpa · Dispositivo Vivo",
  "Ready-valid beat — FIRE=VALID∧READY both high fires beat · Living Device":
    "Ready-valid beat — FIRE=VALID∧READY ambos high disparam beat · Dispositivo Vivo",
  "Burst start — BURST=LEN∧START length with start opens burst · Living Device":
    "Burst start — BURST=LEN∧START length com start abre burst · Dispositivo Vivo",
  "ID match — MATCH=SAME∧VALID same valid ids complete txn · Living Device":
    "ID match — MATCH=SAME∧VALID ids same valid completam txn · Dispositivo Vivo",
  "Credit check — OK=CNT∧SEND nonzero credit allows send · Living Device":
    "Credit check — OK=CNT∧SEND credit nonzero permite send · Dispositivo Vivo",
  "VC credit go — GO=CLASS∧CRED classed credit advances VC · Living Device":
    "VC credit go — GO=CLASS∧CRED credit classed avanca VC · Dispositivo Vivo",
  "Bus lock hold — LOCK=OWN∧HOLD owner hold keeps lock · Living Device":
    "Bus lock hold — LOCK=OWN∧HOLD hold do owner mantem lock · Dispositivo Vivo",
  "Lane split — LANE=WIDE∧EN enabled wide splits lanes · Living Device":
    "Lane split — LANE=WIDE∧EN wide habilitado faz split de lanes · Dispositivo Vivo",
  "Downstream ready — READY=SPACE∧ACTIVE active with space is ready · Living Device":
    "Downstream ready — READY=SPACE∧ACTIVE active com space e ready · Dispositivo Vivo",
  "CLA carry arm — C=G∨P generate or propagate arms carry · Living Device":
    "CLA carry arm — C=G∨P generate ou propagate arma carry · Dispositivo Vivo",
  "Rotate enable — OUT=IN∧SH input with shift rotates · Living Device":
    "Rotate enable — OUT=IN∧SH input com shift rotaciona · Dispositivo Vivo",
  "Popcount bit — CNT=BIT∧EN enabled one-bits count · Living Device":
    "Popcount bit — CNT=BIT∧EN one-bits enabled contam · Dispositivo Vivo",
  "BCD convert — BCD=BIN∧EN enabled binary becomes BCD · Living Device":
    "BCD convert — BCD=BIN∧EN binary enabled vira BCD · Dispositivo Vivo",
  "CRC step — CRC=DATA∧POLY data with poly updates CRC · Living Device":
    "CRC step — CRC=DATA∧POLY data com poly atualiza CRC · Dispositivo Vivo",
  "LUT read — DOUT=ADDR∧EN enabled address reads LUT · Living Device":
    "LUT read — DOUT=ADDR∧EN address enabled le LUT · Dispositivo Vivo",
  "Compare GT — GT=AGT∧EN enabled greater-than asserts · Living Device":
    "Compare GT — GT=AGT∧EN greater-than enabled afirma · Dispositivo Vivo",
  "Shift left — OUT=IN∧SH input with amount shifts left · Living Device":
    "Shift left — OUT=IN∧SH input com amount faz shift left · Dispositivo Vivo",
  "LSQ allocate — ENT=LD∧ADDR load with address enters LSQ · Living Device":
    "LSQ allocate — ENT=LD∧ADDR load com address entra no LSQ · Dispositivo Vivo",
  "STQ enqueue — Q=ST∧DATA store with data queues · Living Device":
    "STQ enqueue — Q=ST∧DATA store com data entra na fila · Dispositivo Vivo",
  "Bypass forward — BYP=PROD∧NEED producer meets need bypasses · Living Device":
    "Bypass forward — BYP=PROD∧NEED producer que atende need faz bypass · Dispositivo Vivo",
  "RAW hazard — HAZ=WR∧RD write-read same reg hazards · Living Device":
    "RAW hazard — HAZ=WR∧RD write-read do mesmo reg e hazard · Dispositivo Vivo",
  "Forward select — SEL=EX∨MEM EX or MEM stage can forward · Living Device":
    "Forward select — SEL=EX∨MEM stage EX ou MEM pode fazer forward · Dispositivo Vivo",
  "ROB allocate — SLOT=ALLOC∧SPACE alloc with space takes slot · Living Device":
    "ROB allocate — SLOT=ALLOC∧SPACE alloc com space toma slot · Dispositivo Vivo",
  "IQ dispatch — IQ=DISP∧ROOM dispatch with room enters IQ · Living Device":
    "IQ dispatch — IQ=DISP∧ROOM dispatch com room entra na IQ · Dispositivo Vivo",
  "Wake waiting — WAKE=DONE∧WAIT done result wakes waiter · Living Device":
    "Wake waiting — WAKE=DONE∧WAIT result done acorda waiter · Dispositivo Vivo",
  "Lane merge — WIDE=L0∧L1 both lanes merge wide · Living Device":
    "Lane merge — WIDE=L0∧L1 ambas lanes fazem merge wide · Dispositivo Vivo",
  "Width pack — WIDE=NARROW∧PACK packed narrow becomes wide · Living Device":
    "Width pack — WIDE=NARROW∧PACK narrow empacotado vira wide · Dispositivo Vivo",
  "Address request — REQ=ADDR∧VALID valid address issues request · Living Device":
    "Address request — REQ=ADDR∧VALID address valid emite request · Dispositivo Vivo",
  "Response done — DONE=DATA∧LAST last data completes response · Living Device":
    "Response done — DONE=DATA∧LAST last data completa response · Dispositivo Vivo",
  "Arbiter busy — BUSY=REQA∨REQB any request keeps arbiter busy · Living Device":
    "Arbiter busy — BUSY=REQA∨REQB qualquer request mantem arbiter busy · Dispositivo Vivo",
  "Skid stall — STALL=FULL∧IN_V full with valid stalls input · Living Device":
    "Skid stall — STALL=FULL∧IN_V full com valid stall o input · Dispositivo Vivo",
  "End-of-packet — EOP=TAIL∧VALID valid tail ends packet · Living Device":
    "End-of-packet — EOP=TAIL∧VALID tail valid termina packet · Dispositivo Vivo",
  "QoS weight win — WIN=WEIGHT∧ELIG weighted eligible wins · Living Device":
    "QoS weight win — WIN=WEIGHT∧ELIG eligible com weight vence · Dispositivo Vivo",
  "Div enable — DIV=OP∧EN enabled div op divides · Living Device":
    "Div enable — DIV=OP∧EN op div habilitada divide · Dispositivo Vivo",
  "Rem enable — REM=OP∧EN enabled rem op remainders · Living Device":
    "Rem enable — REM=OP∧EN op rem habilitada faz remainder · Dispositivo Vivo",
  "Memory fence — FENCE=PRED∧SUCC pred-succ orders memory · Living Device":
    "Memory fence — FENCE=PRED∧SUCC pred-succ ordena memoria · Dispositivo Vivo",
  "ECALL trap — TRAP=SYS∧EN enabled system call traps · Living Device":
    "ECALL trap — TRAP=SYS∧EN system call habilitada toma trap · Dispositivo Vivo",
  "Datapath mux — Y=SEL∧D1 select steers data1 · Living Device":
    "Datapath mux — Y=SEL∧D1 select dirige data1 · Dispositivo Vivo",
  "ISA opcode hit — HIT=OPC∧MATCH matching opcode hits ISA · Living Device":
    "ISA opcode hit — HIT=OPC∧MATCH opcode casado da hit na ISA · Dispositivo Vivo",
  "Sub enable — SUB=OP∧EN enabled sub op subtracts · Living Device":
    "Sub enable — SUB=OP∧EN op sub habilitada subtrai · Dispositivo Vivo",
  "Add enable — ADD=OP∧EN enabled add op adds · Living Device":
    "Add enable — ADD=OP∧EN op add habilitada soma · Dispositivo Vivo",
  "SOP cover — COVER=TERM0∨TERM1 any term covers · Living Device":
    "SOP cover — COVER=TERM0∨TERM1 qualquer termo cobre · Dispositivo Vivo",
  "POS hold — HOLD=CLAUSE0∧CLAUSE1 all clauses hold · Living Device":
    "POS hold — HOLD=CLAUSE0∧CLAUSE1 todas clausulas seguram · Dispositivo Vivo",
  "Essential prime — ESS=PRIME∧UNIQUE unique prime is essential · Living Device":
    "Essential prime — ESS=PRIME∧UNIQUE primo unico e essencial · Dispositivo Vivo",
  "Full cover — FULL=ON∧COVERED on-set fully covered · Living Device":
    "Full cover — FULL=ON∧COVERED on-set totalmente coberto · Dispositivo Vivo",
  "NAND both — Y=¬(A∧B) NAND of both inputs · Living Device":
    "NAND both — Y=¬(A∧B) NAND dos dois inputs · Dispositivo Vivo",
  "NOR either — Y=¬(A∨B) NOR of either input · Living Device":
    "NOR either — Y=¬(A∨B) NOR de qualquer input · Dispositivo Vivo",
  "Distribute expand — EXP=A∧(B∨C) AND distributes over OR · Living Device":
    "Distribute expand — EXP=A∧(B∨C) AND distribui sobre OR · Dispositivo Vivo",
  "Complement push — PUSH=¬A∨¬B DeMorgan push through AND · Living Device":
    "Complement push — PUSH=¬A∨¬B DeMorgan empurra pelo AND · Dispositivo Vivo",
  "Tag match \\u2014 MATCH=TAG\\u2227IDX tag with index matches \\u00b7 Living Device":
    "Tag match — MATCH=TAG∧IDX tag com indice casa · Dispositivo Vivo",
  "Way hit \\u2014 HIT=WAY\\u2227V valid way select hits \\u00b7 Living Device":
    "Way hit — HIT=WAY∧V way valido selecionado da hit · Dispositivo Vivo",
  "Set select \\u2014 SEL=IDX\\u2227EN enabled index selects set \\u00b7 Living Device":
    "Set select — SEL=IDX∧EN indice habilitado seleciona set · Dispositivo Vivo",
  "LRU pick \\u2014 PICK=LRU\\u2227NEED need picks LRU victim \\u00b7 Living Device":
    "LRU pick — PICK=LRU∧NEED need escolhe vitima LRU · Dispositivo Vivo",
  "MESI shared \\u2014 S=PROBE\\u2227HIT probe hit enters S \\u00b7 Living Device":
    "MESI shared — S=PROBE∧HIT probe hit entra em S · Dispositivo Vivo",
  "Snoop inval \\u2014 INV=SNOOP\\u2227HIT snoop hit invalidates \\u00b7 Living Device":
    "Snoop inval — INV=SNOOP∧HIT snoop hit invalida · Dispositivo Vivo",
  "Writeback fire \\u2014 WB=DIRTY\\u2227EVICT dirty evict writes back \\u00b7 Living Device":
    "Writeback fire — WB=DIRTY∧EVICT evict sujo faz writeback · Dispositivo Vivo",
  "Fill request \\u2014 REQ=MISS\\u2227EN enabled miss requests fill \\u00b7 Living Device":
    "Fill request — REQ=MISS∧EN miss habilitado pede fill · Dispositivo Vivo",
  "Moore lamp \\u2014 OUT=S1\\u2227S0 state-only output \\u00b7 Living Device":
    "Moore lamp — OUT=S1∧S0 saida so de estado · Dispositivo Vivo",
  "Mealy gate \\u2014 Z=S\\u2227X state and input fire \\u00b7 Living Device":
    "Mealy gate — Z=S∧X estado e input disparam · Dispositivo Vivo",
  "One-hot OK \\u2014 OK=W0\\u2295W1 exclusive single hot legal \\u00b7 Living Device":
    "One-hot OK — OK=W0⊕W1 um hot exclusivo e legal · Dispositivo Vivo",
  "JK toggle \\u2014 T=J\\u2227K both high arms toggle \\u00b7 Living Device":
    "JK toggle — T=J∧K ambos altos armam toggle · Dispositivo Vivo",
  "SR forbidden \\u2014 BAD=S\\u2227R both high illegal \\u00b7 Living Device":
    "SR forbidden — BAD=S∧R ambos altos ilegal · Dispositivo Vivo",
  "T enable \\u2014 EN=T\\u2227CLK T with clock enables toggle \\u00b7 Living Device":
    "T enable — EN=T∧CLK T com clock habilita toggle · Dispositivo Vivo",
  "Traffic walk \\u2014 WALK=BTN\\u2227GREEN button on green grants \\u00b7 Living Device":
    "Traffic walk — WALK=BTN∧GREEN botao no verde libera · Dispositivo Vivo",
  "Mutex grant \\u2014 GNT=REQ\\u2227FREE request while free grants \\u00b7 Living Device":
    "Mutex grant — GNT=REQ∧FREE pedido com free concede · Dispositivo Vivo",
  "Beat fire \\u2014 FIRE=VALID\\u2227READY valid with ready transfers \\u00b7 Living Device":
    "Beat fire — FIRE=VALID∧READY valid com ready transfere · Dispositivo Vivo",
  "Burst start \\u2014 START=LEN\\u2227GO length with go starts \\u00b7 Living Device":
    "Burst start — START=LEN∧GO comprimento com go inicia · Dispositivo Vivo",
  "ID match \\u2014 DONE=SAME\\u2227VALID same ID with valid completes \\u00b7 Living Device":
    "ID match — DONE=SAME∧VALID mesmo ID com valid completa · Dispositivo Vivo",
  "Credit send \\u2014 SEND=CNT\\u2227REQ credit with request allows \\u00b7 Living Device":
    "Credit send — SEND=CNT∧REQ credito com request permite · Dispositivo Vivo",
  "VC advance \\u2014 ADV=CLASS\\u2227CRED classed credit advances \\u00b7 Living Device":
    "VC advance — ADV=CLASS∧CRED credito classificado avanca · Dispositivo Vivo",
  "Bus lock \\u2014 HOLD=OWN\\u2227LOCK owner with lock holds \\u00b7 Living Device":
    "Bus lock — HOLD=OWN∧LOCK dono com lock segura · Dispositivo Vivo",
  "Lane split \\u2014 SPLIT=WIDE\\u2227EN enabled wide splits lanes \\u00b7 Living Device":
    "Lane split — SPLIT=WIDE∧EN wide habilitado divide lanes · Dispositivo Vivo",
  "Active ready \\u2014 READY=SPACE\\u2227ACTIVE active with space is ready \\u00b7 Living Device":
    "Active ready — READY=SPACE∧ACTIVE ativo com espaco fica ready · Dispositivo Vivo",
  "Predict take \\u2014 TAKE=PRED\\u2227VALID valid prediction takes \\u00b7 Living Device":
    "Predict take — TAKE=PRED∧VALID predicao valida toma · Dispositivo Vivo",
  "BTB hit \\u2014 HIT=TAG\\u2227V valid tag match hits \\u00b7 Living Device":
    "BTB hit — HIT=TAG∧V tag valido casa e da hit · Dispositivo Vivo",
  "Pipe flush \\u2014 FLUSH=MISP\\u2227EN enabled mispredict flushes \\u00b7 Living Device":
    "Pipe flush — FLUSH=MISP∧EN mispredict habilitado faz flush · Dispositivo Vivo",
  "Load-use stall \\u2014 STALL=LOAD\\u2227USE load with use stalls \\u00b7 Living Device":
    "Load-use stall — STALL=LOAD∧USE load com use trava · Dispositivo Vivo",
  "Data hazard \\u2014 HAZ=WAW\\u2228RAW WAW or RAW asserts \\u00b7 Living Device":
    "Data hazard — HAZ=WAW∨RAW WAW ou RAW afirma · Dispositivo Vivo",
  "Forward select \\u2014 FWD=MATCH\\u2227EN enabled match forwards \\u00b7 Living Device":
    "Forward select — FWD=MATCH∧EN match habilitado faz forward · Dispositivo Vivo",
  "Younger kill \\u2014 KILL=FLUSH\\u2227YOUNG flush kills younger \\u00b7 Living Device":
    "Younger kill — KILL=FLUSH∧YOUNG flush mata younger · Dispositivo Vivo",
  "WB grant \\u2014 GNT=READY\\u2227REQ ready request grants \\u00b7 Living Device":
    "WB grant — GNT=READY∧REQ request ready concede · Dispositivo Vivo",
  "PC plus four \\u2014 NPC=PC\\u2227EN enabled PC advances \\u00b7 Living Device":
    "PC plus four — NPC=PC∧EN PC habilitado avanca · Dispositivo Vivo",
  "Imm mux \\u2014 IMM=SEL\\u2227RAW select with raw forms \\u00b7 Living Device":
    "Imm mux — IMM=SEL∧RAW select com raw forma · Dispositivo Vivo",
  "ALU enable \\u2014 Y=OP\\u2227EN enabled op drives \\u00b7 Living Device":
    "ALU enable — Y=OP∧EN op habilitada dirige · Dispositivo Vivo",
  "BEQ take \\u2014 TAKE=EQ\\u2227EN enabled equal takes \\u00b7 Living Device":
    "BEQ take — TAKE=EQ∧EN equal habilitado toma · Dispositivo Vivo",
  "LW fire \\u2014 LOAD=MEM\\u2227EN enabled mem access loads \\u00b7 Living Device":
    "LW fire — LOAD=MEM∧EN acesso mem habilitado carrega · Dispositivo Vivo",
  "SW fire \\u2014 STORE=MEM\\u2227EN enabled mem access stores \\u00b7 Living Device":
    "SW fire — STORE=MEM∧EN acesso mem habilitado grava · Dispositivo Vivo",
  "CSR read \\u2014 RDATA=CSR\\u2227EN enabled CSR returns \\u00b7 Living Device":
    "CSR read — RDATA=CSR∧EN CSR habilitado retorna · Dispositivo Vivo",
  "Trap vector \\u2014 VEC=EXC\\u2227EN enabled exception vectors \\u00b7 Living Device":
    "Trap vector — VEC=EXC∧EN exception habilitada vetora · Dispositivo Vivo",
  "Setup slack \\u2014 OK=DATA\\u2227CLK data before clock meets setup \\u00b7 Living Device":
    "Setup slack — OK=DATA∧CLK data antes do clock cumpre setup · Dispositivo Vivo",
  "Hold after edge \\u2014 HOLD=DATA\\u2227CLK data after edge meets hold \\u00b7 Living Device":
    "Hold after edge — HOLD=DATA∧CLK data apos borda cumpre hold · Dispositivo Vivo",
  "Clock skew budget \\u2014 BUDGET=SKEW\\u2227SLACK skew within slack \\u00b7 Living Device":
    "Clock skew budget — BUDGET=SKEW∧SLACK skew dentro do slack · Dispositivo Vivo",
  "Metastability resolve \\u2014 RES=META\\u2227WAIT wait through meta resolves \\u00b7 Living Device":
    "Metastability resolve — RES=META∧WAIT espera resolve meta · Dispositivo Vivo",
  "Two-flop sync lock \\u2014 LOCK=D\\u2227CLK synced data locks domain \\u00b7 Living Device":
    "Two-flop sync lock — LOCK=D∧CLK data sincronizada trava dominio · Dispositivo Vivo",
  "Async assert catch \\u2014 CATCH=ASYNC\\u2227EN enabled async caught \\u00b7 Living Device":
    "Async assert catch — CATCH=ASYNC∧EN async habilitado e capturado · Dispositivo Vivo",
  "Rising edge pulse \\u2014 PULSE=D\\u2227PREV rise makes one-cycle pulse \\u00b7 Living Device":
    "Rising edge pulse — PULSE=D∧PREV subida gera pulso de um ciclo · Dispositivo Vivo",
  "Level latch open \\u2014 Q=D\\u2227G open gate passes D \\u00b7 Living Device":
    "Level latch open — Q=D∧G gate aberta passa D · Dispositivo Vivo",
  "Noise margin safe \\u2014 SAFE=VIN\\u2227MARGIN input inside margin stays safe \\u00b7 Living Device":
    "Noise margin safe — SAFE=VIN∧MARGIN input dentro da margem fica seguro · Dispositivo Vivo",
  "Static hazard glitch \\u2014 GLITCH=HAZ\\u2227TRANS hazard during transition glitches \\u00b7 Living Device":
    "Static hazard glitch — GLITCH=HAZ∧TRANS hazard na transicao glitcha · Dispositivo Vivo",
  "Tri-state drive \\u2014 BUS=EN\\u2227D enabled data drives bus \\u00b7 Living Device":
    "Tri-state drive — BUS=EN∧D data habilitada dirige o bus · Dispositivo Vivo",
  "Open-drain wire \\u2014 WIRE=PULL\\u2227IDLE pull-up with idle floats high \\u00b7 Living Device":
    "Open-drain wire — WIRE=PULL∧IDLE pull-up com idle flutua alto · Dispositivo Vivo",
  "Hysteresis band \\u2014 OUT=IN\\u2227BAND input past band switches \\u00b7 Living Device":
    "Hysteresis band — OUT=IN∧BAND input alem da banda comuta · Dispositivo Vivo",
  "Floating Z detect \\u2014 Z=FLOAT\\u2227SENSE floating sense detects Z \\u00b7 Living Device":
    "Floating Z detect — Z=FLOAT∧SENSE sense flutuante detecta Z · Dispositivo Vivo",
  "Majority vote \\u2014 MAJ=A\\u2227B two-of-three pair votes \\u00b7 Living Device":
    "Majority vote — MAJ=A∧B par dois-de-tres vota · Dispositivo Vivo",
  "Schmitt clean \\u2014 CLEAN=SLOW\\u2227EN enabled slow edge cleans \\u00b7 Living Device":
    "Schmitt clean — CLEAN=SLOW∧EN borda lenta habilitada limpa · Dispositivo Vivo",
  "Token grant pass \\u2014 PASS=TOKEN\\u2227REQ token with request passes \\u00b7 Living Device":
    "Token grant pass — PASS=TOKEN∧REQ token com request passa · Dispositivo Vivo",
  "Route match hit \\u2014 HIT=DST\\u2227MATCH destination match hits \\u00b7 Living Device":
    "Route match hit — HIT=DST∧MATCH destino casado da hit · Dispositivo Vivo",
  "Hop count advance \\u2014 ADV=HOP\\u2227EN enabled hop advances \\u00b7 Living Device":
    "Hop count advance — ADV=HOP∧EN hop habilitado avanca · Dispositivo Vivo",
  "Turn model allow \\u2014 ALLOW=TURN\\u2227LEGAL legal turn allowed \\u00b7 Living Device":
    "Turn model allow — ALLOW=TURN∧LEGAL curva legal permitida · Dispositivo Vivo",
  "NACK retry fire \\u2014 RETRY=NACK\\u2227EN enabled NACK retries \\u00b7 Living Device":
    "NACK retry fire — RETRY=NACK∧EN NACK habilitado retenta · Dispositivo Vivo",
  "ACK complete beat \\u2014 DONE=ACK\\u2227LAST ACK on last completes \\u00b7 Living Device":
    "ACK complete beat — DONE=ACK∧LAST ACK no last completa · Dispositivo Vivo",
  "Skid buffer stall \\u2014 STALL=FULL\\u2227IN_V full with valid stalls \\u00b7 Living Device":
    "Skid buffer stall — STALL=FULL∧IN_V cheio com valid trava · Dispositivo Vivo",
  "End-of-packet flit \\u2014 EOP=TAIL\\u2227VALID valid tail ends packet \\u00b7 Living Device":
    "End-of-packet flit — EOP=TAIL∧VALID tail valido termina pacote · Dispositivo Vivo",
  "nMOS pull-down on \\u2014 PD=G\\u2227EN gate with enable pulls down \\u00b7 Living Device":
    "nMOS pull-down on — PD=G∧EN gate com enable puxa baixo · Dispositivo Vivo",
  "pMOS pull-up on \\u2014 PU=G\\u2227EN active gate with enable pulls up \\u00b7 Living Device":
    "pMOS pull-up on — PU=G∧EN gate ativo com enable puxa alto · Dispositivo Vivo",
  "Pass transistor enable \\u2014 Y=EN\\u2227D enabled pass conducts \\u00b7 Living Device":
    "Pass transistor enable — Y=EN∧D pass habilitado conduz · Dispositivo Vivo",
  "Ratioed fight win \\u2014 OK=PD\\u2227PU pull-down beats weak pull-up \\u00b7 Living Device":
    "Ratioed fight win — OK=PD∧PU pull-down vence pull-up fraco · Dispositivo Vivo",
  "AOI complex enable \\u2014 Y=AND\\u2227OR complex CMOS density \\u00b7 Living Device":
    "AOI complex enable — Y=AND∧OR densidade CMOS complexa · Dispositivo Vivo",
  "OAI complex enable \\u2014 Y=OR\\u2227AND complex CMOS density \\u00b7 Living Device":
    "OAI complex enable — Y=OR∧AND densidade CMOS complexa · Dispositivo Vivo",
  "Transmission gate pass \\u2014 Y=EN\\u2227D enabled TG passes full levels \\u00b7 Living Device":
    "Transmission gate pass — Y=EN∧D TG habilitado passa niveis cheios · Dispositivo Vivo",
  "Weak keeper hold \\u2014 HOLD=DRV\\u2227WEAK strong drive with weak retain \\u00b7 Living Device":
    "Weak keeper hold — HOLD=DRV∧WEAK drive forte com retain fraco · Dispositivo Vivo",
};

export function coachToastCopy(message: string | null | undefined, locale: LocaleId): string {
  if (!message) return "";
  let out = message;
  if (locale === "pt-BR") {
    out = PT[message] ?? message;
  }
  // Stranger factory vocabulary: living labs name the lamp fabric.
  const looksLive =
    /\b(LED|lamp|predict|wire|place|Test|clock|Sum|Carry|register|MUX|ALU|Core lab|Living)\b/i.test(
      out,
    ) || /lâmpada|previsão|ligue|coloque|Teste|borda|Soma|Carry|registrador/i.test(out);
  const closed =
    /offline|static|Blueprint|closed-tool|no live|sem simulação|Mesa de esqueleto|offline/i.test(
      out,
    );
  if (looksLive && !closed) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(out)) out = `${out.replace(/[.\s]+$/, "")} · Dispositivo Vivo`;
    } else if (!/Living Device/i.test(out)) {
      out = `${out.replace(/[.\s]+$/, "")} · Living Device`;
    }
  } else if (closed) {
    if (locale === "pt-BR") {
      if (!/Dispositivo Vivo/i.test(out))
        out = `${out.replace(/[.\s]+$/, "")} · Dispositivo Vivo apagado de propósito`;
    } else if (!/Living Device/i.test(out)) {
      out = `${out.replace(/[.\s]+$/, "")} · Living Device dark on purpose`;
    }
  }
  return teachingCopy(out);
}

export function coachToastCoverage(): string[] {
  return Object.keys(PT);
}
