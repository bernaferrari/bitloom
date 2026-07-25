/** In-app Support FAQ — top Steam review-killer answers (calm, short). */
import type { LocaleId } from "./i18n";

export type SupportFaqId =
  | "softlock"
  | "testStructure"
  | "progress"
  | "crash"
  | "exam"
  | "deck"
  | "mit"
  | "emptyEndgame"
  | "pathChoice"
  | "achievements"
  | "language"
  | "factory"
  | "hierarchy"
  | "ai"
  | "logisim";

export type SupportFaqItem = {
  id: SupportFaqId;
  q: string;
  a: string;
};

const EN: SupportFaqItem[] = [
  {
    id: "factory",
    q: "What are Living Device, Demand Dial, and Make Chip?",
    a: "Law: factory is fabric + optional scale — lamps still decide. Living Device shows your board lamps as a display fabric. Demand Dial is optional pressure (empty sockets can look starved — invitation to scale, not a FOMO timer). Make Chip seals a working region into a stampable chip — seal once when the law held, then stamp width. Four-state 0/1/X/Z honesty still shows on stamped instances; fight→X and silence→Z stay visible on sealed pins (X=fight). pMOS/nMOS guts stay inspectable inside seals when you Open chip guts — CMOS atoms remain honest after stamp. Specialty electives (CMOS, hazards, tri-state/open-drain, Mealy/Moore, branch-predict) stay valid closed-tool depth before you fold hierarchy. After cert, Gate-2 path quiz also transfers scoreboard/Tomasulo tags, MESI, TLB/page walk, and exception/EPC — optional depth, not MIT problem sets. Support FAQ · hierarchy / empty endgame.",
  },
  {
    id: "hierarchy",
    q: "Hierarchy or flat-gate wall on Living Device?",
    a: "Law: hierarchy is seal-once stamp-width — lamps still decide. That is MIT abstraction pressure, not a fail timer. Select a working slice → Make Chip → stamp instances when you want width; place sealed chips on the board if the flat gate wall is the pain. Double-click / Open chip guts to edit; Test structure still runs on Living Device lamps. Ownership frontier: seal once when the law held, then stamp width — do not re-seal every instance. X/Z and four-state still show on stamped instances — fight or silence stays honest; CMOS pMOS/nMOS guts stay inspectable inside seals; tri-state/open-drain bus slices keep fight/float honesty after seal. Predict → Test before seal; hazard and Mealy/Moore electives stay valid closed-tool depth before you fold. Gate-2 path quiz also transfers 3C misses/LRU, ready/valid backpressure, static discipline, and fence ordering — optional depth after lamp mastery. Seal-once still pairs with Transfer complete after Gate-2 path quiz on Living Device. Support FAQ · factory for Demand Dial optional pressure; softlock if fabric goes dark.",
  },
  {
    id: "softlock",
    q: "Board empty or mission stuck on Living Device?",
    a: "Law: softlock is dark fabric or missing wires — lamps still decide. Watch Living Device first — dark fabric usually means sim off or missing wires. Use the MIT coach, Restore seed from Mission, or Softlock escape in Settings after you export a backup. Softlock reset clears progress rows as a last resort — rescue before rage. Lab beat and stuck kicker point at the same honesty check: Test structure on lamps, then Why. Closed-tool and Gate-1 static boss dark desks (CMOS, hazards, tri-state/open-drain buses, Mealy/predict) are curriculum pressure, not a softlock — escape the trap and keep the law; do not wipe. Free play and electives still enforce physics while you recover. R runs sim; Esc pauses. Softlock rescue keeps boards; Gate-2 specialty transfer (3C/LRU, ready/valid, fence) stays available after you escape on Living Device. After cert, path-fail specialty electives and Transfer complete stay available — softlock escape is not the end of Gate-2 on Living Device. Support FAQ · crash for export before hard reset; progress for backup.",
  },
  {
    id: "testStructure",
    q: "Stuck on Test structure on Living Device?",
    a: "Law: Predict → Test → Why on lamps — one honest row. Predict first — lock the first row, then Test structure. Fail toasts name the MIT coach (mission) and Why on the miss. One failing row is enough to learn; one honest row beats a wall of vectors. Over-budget width is a Make Chip invitation, not a softlock — Why still opens on the miss. Four-state: 0/1 drive, X=fight, Z=silence. Glitch/hazard and static-1 momentary hazards show on Living Device lamps when the law breaks; CMOS pMOS/nMOS guts stay inspectable when you open chip guts. Gray async coding and one-hot illegal codes matter on sequential labs. Two-flop metastab still applies. After cert, Gate-2 path quiz also transfers scoreboard/Tomasulo tags, MESI, TLB/page walk, and exception/EPC — optional depth, not MIT problem sets. Support FAQ · softlock if fabric goes dark; hierarchy for seal/stamp after a working slice.",
  },
  {
    id: "progress",
    q: "Progress disappeared on Living Device?",
    a: "Law: progress is local-first lamp mastery — backup before you move machines. Download backup from Settings before OS wipes. Desktop stores files offline; web uses this browser profile only — another browser or private window looks empty. Living Device spine, sealed chips, and mission clears ride that store — local-first, not a cloud wipe. Prefer Restore seed from Mission before wiping a stuck board. Softlock escape is last resort after export; closed-tool dark desks (CMOS, hazards, tri-state/open-drain buses, Mealy/predict) are curriculum pressure, not data loss. Predict → Test still proves the fabric after restore. Gate-1 static boss progress is spine honesty, not a paywall. Steam AppID 0 / pending never erases sealed laws. crashes.jsonl helps support. Gate-2 path quiz also transfers 3C misses/LRU, ready/valid backpressure, static discipline, and fence ordering — optional depth after lamp mastery. Transfer complete is local Gate-2 path mastery on Living Device; backup still carries achievement rows across machines. Support FAQ · crash for export before hard reset; softlock for dark fabric rescue.",
  },
  {
    id: "crash",
    q: "Studio crashed or froze on Living Device?",
    a: "Law: crash recovery is local board first — export before hard reset. Retry first — Living Device board state is often still local. Desktop writes use atomic temp→rename; web keeps IndexedDB drafts. Download backup from Settings before OS wipes; crashes.jsonl helps support. Export before hard reset. Restore seed from Mission if the board is toast. Free play and electives still enforce physics after a crash — lamps are the honesty check, not the quest chrome. Core lab and closed-tool / static finale dark desks (CMOS, hazards, tri-state/open-drain buses, Mealy/predict) are curriculum pressure, not a softlock — escape the trap with Predict → Test, not a wipe. Oscillation and Why stay on the fabric. R runs sim; Esc pauses. Held-out quiz offline is readiness, not crash. If lamps stay dark after reload: wire pins, turn sim on, then Predict → Test. After restore, Gate-2 path quiz still transfers MESI/TLB, 3C/LRU, and ROB commit — crash recovery does not wipe MIT depth on Living Device. Support FAQ · softlock covers dark fabric; progress covers cloud vs local.",
  },
  {
    id: "exam",
    q: "Exam failed on Living Device?",
    a: "Law: exam readiness is rebuild path, not a gate wall. It is a readiness badge, not a hard lock — readiness, not a permanent wall. Closed-book / offline on purpose when the board asks. Retry, practice weak domains, rebuild named Living Device labs from the fail map, or return Home — Living Device labs stay open. Weak-domain handoff offers a living primary plus specialty electives (CMOS atoms, static-1, dynamic hazard, tri-state, open-drain, Mealy/Moore, branch-predict) when those laws match the miss. Lab cert 17/17 unlocks architecture paths; Held-out quizzes stay offline mastery checks, not crash. Delayed Predict and backup still apply. Predict → Test structure still runs on lamps; blueprint desks stay closed-tool oral depth. Gate-2 also transfers set-associative AMAT, write policies, page faults, Harvard vs von Neumann, BTB/RAS, and out-of-order ROB commit — optional depth after CPI honesty. Transfer complete is separate: pass the Gate-2 path transfer quiz on Living Device after readiness — local mastery, not AppID. Support FAQ · factory for optional Demand Dial pressure; softlock if fabric goes dark.",
  },
  {
    id: "deck",
    q: "Steam Deck controls feel wrong on Living Device?",
    a: "Law: thumb-safe chrome, same digital laws. Settings → Deck comfort (larger targets), Reduce motion, Mute clear chime, Stay on board after clear. Layout chrome is comfort — not a different curriculum. Living Device stays top-right; Steam Input: [A] Test · [B] Undo · Start pause · map V/W/R if you want. Edge step and MIT loop (Predict → Test → Why) stay the same on pad. After cert track, pick Logic craft or Mission for CPU/HDL depth — no rush. Closed-tool static desks (CMOS atoms, tri-state, hazards, Mealy/Moore) stay dark on purpose — not a softlock. Gate-2 path quiz still transfers MESI/TLB, 3C/LRU, and ready/valid after cert — thumb-safe chrome does not cut MIT depth. Support FAQ self-rescues softlock without a facilitator. Optional Demand Dial is pressure, not a fail timer. Esc/R/⌘Enter still map when a keyboard is attached. A=Test on controller hint.",
  },
  {
    id: "mit",
    q: "Is this official MIT software on Living Device?",
    a: "Law: public 6.1910-style topics on original boards — not MIT-affiliated problem sets. No. Not MIT problem sets. Signal Foundry aligns with public 6.1910-style topics on Living Device labs — combinational laws (De Morgan, Karnaugh/minterm covers), CMOS atoms (inverter/NAND guts, complementary networks), static-1 and dynamic hazards/glitches, noise margins (Vih/Vil) and fanout, pull-up/open-drain/tri-state drive, Gray codes for async interfaces, two-flop synchronizers against metastability, sequential timing (setup/hold, contamination, clk-to-q), Mealy vs Moore FSMs, one-hot safety, hierarchy/Make Chip, pipeline hazards priced in CPI, branch predictors as control-hazard depth, and Predict → Test honesty — not a copy of MIT problem sets or original boards. Fail maps name domains to re-lab; transfer quizzes check depth later. Softlock escape and After cert, Gate-2 path quiz also transfers scoreboard/Tomasulo tags, MESI, TLB/page walk, and exception/EPC — optional depth, not MIT problem sets. Support FAQ stay available. Four-state 0/1 drive, X=fight, Z=silence.",
  },
  {
    id: "pathChoice",
    q: "What happens after the Gate-1 exam on Living Device?",
    a: "Law: path choice is depth, not a wall. Pick an architecture path (or logic craft). It deepens Living Device labs — De Morgan, K-maps, mux, CMOS atoms, one-hot FSMs, single-cycle CPI≈1, datapath, cache AMAT, valid/ready handshake — path is depth, not a wall, and not a fail timer. After Gate-1 cert you can climb boolean → sequential → width → structure → RV → p1, or stay in Logic craft. Electives unlock with each stage: CMOS guts, static/dynamic hazards, tri-state/open-drain buses, Mealy/Moore, branch-predict — closed-tool dark desks, still lamp law. Electives (Ring of three) and free play still run physics on lamps. ISA skin changes the lab lens, not the honesty engine. Make Chip / stamp still wants Predict → Test before seal. Sealed chips stay when you switch paths. Optional Demand Dial is pressure, not a fail timer. Gate-2 also transfers set-associative AMAT, write policies, page faults, Harvard vs von Neumann, BTB/RAS, and out-of-order ROB commit — optional depth after CPI honesty. Path transfer quiz pass unlocks Transfer complete locally on Living Device when Gate-2 phrases hold.",
  },
  {
    id: "achievements",
    q: "Do achievements need Steam online on Living Device?",
    a: "Law: achievements mirror Living Device mastery — not a store wall. No. They unlock locally with Living Device progress and map for Steamworks when AppID is live. Grey rows mean labs still ahead — mastery, not loot; grey is curriculum, not a paywall, and sealed laws stay. Softlock reset can clear progress rows; export a backup first. Offline play still awards Core lab PASS and Lab central OK without Steam. Steam AppID 0 never wipes sealed chips or remaining curriculum. Specialty electives unlock mastery rows too: Glitch sense (static/dynamic hazards), Bus discipline (tri-state/open-drain/noise-fanout), Control hazard sense (branch-predict), Output timing (Mealy/Moore), and Open the atom (CMOS guts / pMOS·nMOS) — sealed laws on lamps, not a grind loop. Gate-2 also transfers set-associative AMAT, write policies, page faults, Harvard vs von Neumann, BTB/RAS, and out-of-order ROB commit — optional depth after CPI honesty. Transfer complete is local Gate-2 path-quiz mastery (MESI/ROB/3C transfer) on Living Device — not a Steam AppID gate. Support FAQ · progress for backup; exam for readiness badge.",
  },
  {
    id: "language",
    q: "How do I switch to Portuguese on Living Device?",
    a: "Law: locale is chrome — lamps still decide. Home or Studio Settings → Language → Português (Brasil). Coaches, missions, Living Device tips, and Support FAQ switch together on the same profile. Sealed chips and progress stay. Law: and Gate-2 path quiz still transfers scoreboard/Tomasulo, MESI, 3C misses, and fence ordering in EN+pt-BR after cert. Support FAQ phrasing stay aligned with the locale — Lei: and FAQ de Suporte in pt-BR. Path labels, ofício wording, Mission/beat chrome, climb-labs spine, single-cycle CPI, and onboard Predict → Test copy follow the same switch. Four-state, setup/hold, two-flop sync, CMOS pMOS/nMOS, clk-to-q, De Morgan, static/dynamic hazards, tri-state/open-drain, Mealy/Moore, and branch-predict coach faces switch with the tongue. Same profile, same fabric, switched tongue.",
  },
  {
    id: "ai",
    q: "Is AI allowed on Living Device labs?",
    a: "Law: agent proposes — you accept on lamps. AI assist is optional and off on hardline / exam paths. When enabled, the agent only uses typed tools on a sandbox proposal — never raw project JSON under normal operation. AI drafts; sealed law stays yours. Agent proposes; you accept on lamps after Predict → Test. Reject keeps Living Device unchanged. Typed tools, isolated proposal, explicit Accept. Hardline and exam modes keep the agent off so closed-tool honesty holds — including specialty desks (CMOS atoms, hazards, tri-state/open-drain, Mealy/Moore, branch-predict). Agents never replace Predict → Test lamps; Gate-2 still transfers MESI/TLB/ROB as human-scored path depth after cert. Support FAQ · exam for closed-tool; testStructure for Predict → Why.",
  },
  {
    id: "logisim",
    q: "Can I import Logisim circuits onto Living Device?",
    a: "Law: import is classified fabric — lamps still decide. Yes — Share / Import Logisim (.circ/.xml). Parsing is sandboxed; every object is classified Exact / Equivalent / Approximated / Opaque / Unsupported — classification honesty, never silent drops. Read the import report, then Predict → Test on Living Device lamps. Unsupported stays labeled; nothing disappears. Custom appearances and memory contents map when possible; unknown attributes are preserved for round-trip. After import, R runs sim and Why explains net provenance. Specialty electives still teach CMOS guts, tri-state/open-drain bus fight/float, hazard covers, and Mealy/Moore timing on Living Device after import. After import, Gate-2 still transfers MESI/TLB and 3C/LRU as optional path depth — import classification does not unlock free cert. Support FAQ · hierarchy for Make Chip after a working slice.",
  },
  {
    id: "emptyEndgame",
    q: "Spine done — now what on Living Device?",
    a: "Law: empty endgame is elective depth, not a credits roll. Teaching spine done is not the end — electives, architecture, free play, and Make Chip stamps stay open. Spine clear opens the factory — not a credits wall. First light physics still run; optional scale and Logic craft / Ring of three stay honest on lamps. Specialty desks stay valid closed-tool depth: CMOS atoms, tri-state/open-drain buses, noise/fanout margins, static-1/static-0/dynamic hazards, Mealy/Moore output timing, and branch-predict control-hazard CPI. Living Device factory still runs; Demand Dial is optional pressure / optional scale, not a fail timer. Fail map weak domains hand off a living primary plus specialty electives — rebuild on lamps. Download Backup from Settings before OS wipes. After cert, Gate-2 path quiz also transfers scoreboard/Tomasulo tags, MESI, TLB/page walk, and exception/EPC — optional depth, not MIT problem sets. Transfer complete (Gate-2 path quiz) is optional mastery after spine — free play stays open on Living Device. Support FAQ · hierarchy for seal-once stamp-width.",
  },
];

const PT: Record<SupportFaqId, { q: string; a: string }> = {
  factory: {
    q: "O que são Dispositivo Vivo, demanda e Make Chip?",
    a: "Lei: factory é tecido + escala opcional — lâmpadas ainda decidem. O Dispositivo Vivo mostra as lâmpadas da sua placa como tecido de display. Seletor de demanda é pressão opcional (soquetes vazios podem parecer famintos — convite a escalar, não timer de FOMO). Make Chip sela uma região que funciona num chip carimbável — sele uma vez quando a lei segurou, depois carimbe largura. Honestidade de quatro estados 0/1/X/Z ainda aparece nas instâncias carimbadas; briga→X e silêncio→Z ficam visíveis nos pinos selados (X=briga). Miolo pMOS/nMOS continua inspecionável dentro dos selos quando você Abre miolo do chip — átomos CMOS seguem honestos após carimbar. Eletivas de especialidade (CMOS, hazards, tri-state/open-drain, Mealy/Moore, branch-predict) continuam profundidade válida de ferramenta fechada antes de dobrar hierarquia. Depois da cert, o quiz Gate-2 também transfere tags scoreboard/Tomasulo, MESI, TLB/page walk e exception/EPC — profundidade opcional, não problem sets do MIT. FAQ de Suporte · hierarquia / fim vazio.",
  },
  hierarchy: {
    q: "Hierarquia ou muro de portas planas no Dispositivo Vivo?",
    a: "Lei: hierarquia é selar uma vez e carimbar largura — lâmpadas ainda decidem. Isso é pressão de abstração MIT, não timer de falha. Selecione um pedaço que funciona → Make Chip → carimbe instâncias quando quiser largura; coloque chips selados na placa se a parede plana de portas for a dor. Clique duplo / Abrir miolo do chip para editar; Testar estrutura ainda roda nas lâmpadas do Dispositivo Vivo. Fronteira de posse: sele uma vez quando a lei segurou, depois carimbe largura — não resele cada instância. X/Z e quatro estados ainda aparecem nas instâncias carimbadas — briga ou silêncio fica honesto; miolo CMOS pMOS/nMOS continua inspecionável dentro dos selos; fatias de barramento tri-state/open-drain mantêm honestidade de briga/flutuação após selar. Prever → Testar antes de selar; eletivas de hazard e Mealy/Moore continuam profundidade válida de ferramenta fechada antes de dobrar. O quiz Gate-2 também transfere misses 3C/LRU, backpressure ready/valid, disciplina estática e ordenação fence — profundidade opcional depois do domínio de lâmpadas. Sele-uma-vez ainda combina com Transferência completa depois do quiz de caminho Gate-2 no Dispositivo Vivo. FAQ de Suporte · factory para pressão opcional do Seletor de demanda; softlock se o tecido apagar.",
  },
  softlock: {
    q: "Placa vazia ou missão travada no Dispositivo Vivo?",
    a: "Lei: trava é tecido escuro ou fios faltando — lâmpadas ainda decidem. Olhe o Dispositivo Vivo primeiro — tecido escuro costuma ser sim desligada ou fios faltando. Use o coach MIT, restaure a semente na Missão (placa inicial) ou Escape de trava em Ajustes depois de exportar um backup. Reset de trava limpa linhas de progresso como último recurso — resgate antes da raiva. Lab beat e chute de trava apontam a mesma checagem honesta: Testar estrutura nas lâmpadas, depois Por quê?. Mesa escura de ferramenta fechada e chefe estático Gate-1 (CMOS, hazards, barramentos tri-state/open-drain, Mealy/preditor) é pressão de currículo, não é softlock — escape a armadilha e mantenha a lei; não apague. Jogo livre e eletivas ainda aplicam física enquanto você se recupera. R roda a sim; Esc pausa. Resgate de softlock mantém placas; transferência Gate-2 de especialidade (3C/LRU, ready/valid, fence) fica disponível depois de escapar no Dispositivo Vivo. Depois da cert, eletivas de especialidade pós-falha de caminho e Transferência completa ficam disponíveis — escapar softlock não é o fim do Gate-2 no Dispositivo Vivo. FAQ de Suporte · crash para exportar antes de hard reset; progress para backup.",
  },
  testStructure: {
    q: "Travado em Testar estrutura no Dispositivo Vivo?",
    a: "Lei: Prever → Testar → Por quê nas lâmpadas — uma linha honesta. Prever primeiro — trave a primeira linha, depois o teste de estrutura (Testar estrutura). Toasts de falha nomeiam o coach MIT (missão) e Por quê? no erro. Uma linha falhando basta para aprender; uma linha honesta vence um muro de vetores. Largura acima do orçamento é convite a Make Chip, não trava — Por quê? ainda abre no erro. Quatro estados: drive 0/1, X=briga, Z=silêncio. Glitch/hazard e hazards momentâneos static-1 aparecem nas lâmpadas do Dispositivo Vivo quando a lei quebra; miolo CMOS pMOS/nMOS continua inspecionável quando você abre o miolo do chip. Codificação async Gray e códigos ilegais one-hot importam em labs sequenciais. Metastab de dois flops ainda vale. Preveja, rode o teste, use a ponte do coach. Depois da cert, o quiz Gate-2 também transfere tags scoreboard/Tomasulo, MESI, TLB/page walk e exception/EPC — profundidade opcional, não problem sets do MIT. FAQ de Suporte · softlock se o tecido apagar; hierarchy para selar/carimbar após um pedaço que funciona.",
  },
  progress: {
    q: "Progresso sumiu no Dispositivo Vivo?",
    a: "Lei: progresso é maestria local-primeiro nas lâmpadas — backup antes de mudar de máquina. Baixe backup em Ajustes antes de limpeza de SO. Desktop grava arquivos offline; web usa só este perfil do navegador — outro navegador ou janela anônima parece vazio. O eixo do Dispositivo Vivo, chips selados e clears de missão andam nesse store — local primeiro, não wipe na nuvem. Prefira restaurar a placa inicial na Missão antes de apagar uma placa travada. Escape de trava é último recurso depois de exportar; mesas escuras de ferramenta fechada (CMOS, hazards, barramentos tri-state/open-drain, Mealy/preditor) são pressão de currículo, não perda de dados. Prever → Testar ainda prova o tecido depois de restaurar. Progresso do chefe estático Gate-1 é honestidade de eixo, não paywall. AppID Steam 0 / pendente nunca apaga leis seladas. crashes.jsonl ajuda o suporte. O quiz Gate-2 também transfere misses 3C/LRU, backpressure ready/valid, disciplina estática e ordenação fence — profundidade opcional depois do domínio de lâmpadas. Transferência completa é domínio local Gate-2 de caminho no Dispositivo Vivo; o backup ainda leva linhas de conquista entre máquinas. FAQ de Suporte · crash para exportar antes de hard reset; softlock para resgate de tecido escuro.",
  },
  crash: {
    q: "Studio travou ou crashou no Dispositivo Vivo?",
    a: "Lei: recuperação de crash é placa local primeiro — exporte antes de hard reset. Tente de novo primeiro — o estado da placa do Dispositivo Vivo costuma continuar local. Desktop grava com temp→rename atômico; web mantém rascunhos no IndexedDB. Baixe backup em Ajustes antes de limpeza de SO; crashes.jsonl ajuda o suporte. Exporte antes de hard reset. Restaure a semente na Missão se a placa morrer. Jogo livre e eletivas ainda aplicam física depois de um crash — lâmpadas são a checagem honesta, não o chrome da quest. Lab central e finais estáticos / ferramenta fechada com mesa escura (CMOS, hazards, barramentos tri-state/open-drain, Mealy/preditor) são pressão de currículo, não softlock — saia da armadilha com Prever → Testar, não com wipe. Oscilação e Por quê? ficam no tecido. R roda a sim; Esc pausa. Quiz reservado offline é prontidão, não crash. Se as lâmpadas ficarem apagadas após recarregar: ligue pinos, ligue a sim, depois Prever → Testar. Depois de restaurar, o quiz Gate-2 ainda transfere MESI/TLB, 3C/LRU e commit ROB — recuperação de crash não apaga profundidade MIT no Dispositivo Vivo. FAQ de Suporte · softlock cobre tecido escuro; progress cobre nuvem vs local.",
  },
  exam: {
    q: "Exame reprovado no Dispositivo Vivo?",
    a: "Lei: prontidão de exame é caminho de reconstrução, não muro de trava. É um selo de prontidão, não bloqueio duro — prontidão, não muro permanente. Closed-book / offline de propósito quando a placa pedir. Tente de novo, pratique domínios fracos, reconstrua labs nomeados do Dispositivo Vivo no mapa de falha, ou volte ao Início — labs do Dispositivo Vivo ficam abertos. O handoff de domínio fraco oferece um living primário mais eletivas de especialidade (átomos CMOS, static-1, hazard dinâmico, tri-state, open-drain, Mealy/Moore, branch-predict/preditor) quando essas leis batem com o erro. Cert de lab 17/17 libera caminhos de arquitetura; quizzes reservados (Held-out) ficam checagens de domínio offline, não crash. Prever atrasado e backup ainda valem. Prever → Testar estrutura ainda roda nas lâmpadas; mesas blueprint ficam profundidade oral de ferramenta fechada. Gate-2 também transfere AMAT set-associative, políticas de escrita, page faults, Harvard vs von Neumann, BTB/RAS e commit ROB out-of-order — profundidade opcional depois da honestidade de CPI. Transferência completa é separada: passe o quiz de transferência Gate-2 no Dispositivo Vivo depois da prontidão — domínio local, não AppID. FAQ de Suporte · factory para pressão opcional do Seletor de demanda; softlock se o tecido apagar.",
  },
  deck: {
    q: "Controles no Steam Deck estranhos no Dispositivo Vivo?",
    a: "Lei: chrome thumb-safe, mesmas leis digitais. Ajustes → Conforto Deck (alvos maiores), Reduzir movimento, Mutar sino de clear, Ficar na placa após clear. O chrome de layout é conforto — não um currículo diferente. O Dispositivo Vivo fica no canto superior direito; Steam Input: [A] Testar · [B] Desfazer · Start pausa · mapeie V/W/R se quiser. Passo de borda e loop MIT (Prever → Testar → Por quê?) são os mesmos no controle. Após o eixo de cert, escolha Ofício lógico ou Missão para profundidade CPU/HDL — sem pressa. Mesas estáticas de ferramenta fechada (átomos CMOS, tri-state, hazards, Mealy/Moore) ficam escuras de propósito — não é softlock. O O quiz Gate-2 ainda transfere MESI/TLB, 3C/LRU e ready/valid depois da cert — chrome thumb-safe não corta profundidade MIT. FAQ de Suporte resgata softlock sem facilitador. Seletor de demanda é pressão opcional, não timer de falha. Esc/R/⌘Enter ainda mapeiam com teclado. A=Testar no hint de controle.",
  },
  mit: {
    q: "Isto é software oficial do MIT no Dispositivo Vivo?",
    a: "Lei: tópicos públicos estilo 6.1910 em placas originais — sem afiliação MIT. Não. Não são problem sets do MIT. O Signal Foundry alinha com tópicos públicos estilo 6.1910 nos labs do Dispositivo Vivo — leis combinacionais (De Morgan, coberturas Karnaugh/mintermo), átomos CMOS (miolo inversor/NAND, redes complementares), hazards/glitches static-1 e dinâmicos, margens de ruído (Vih/Vil) e fanout, drive pull-up/open-drain/tri-state, códigos Gray para interfaces async, sincronizadores de dois flops contra metastab, timing sequencial (setup/hold, contaminação, clk-to-q), FSMs Mealy vs Moore, segurança one-hot, hierarquia/Make Chip, hazards de pipeline precificados em CPI, preditores de desvio como profundidade de hazard de controle, e honestidade Prever → Testar — não uma cópia de problem sets do MIT nem placas originais. Mapas de falha nomeiam domínios para re-lab; quizzes de transferência checam profundidade depois. Escape de softlock e Depois da cert, o quiz Gate-2 também transfere tags scoreboard/Tomasulo, MESI, TLB/page walk e exception/EPC — profundidade opcional, não problem sets do MIT. FAQ de Suporte ficam disponíveis. Quatro estados drive 0/1, X=briga, Z=silêncio.",
  },
  pathChoice: {
    q: "O que acontece depois do exame Gate-1 no Dispositivo Vivo?",
    a: "Lei: escolha de caminho é profundidade, não parede. Escolha um caminho de arquitetura (ou ofício lógico). Ele aprofunda labs do Dispositivo Vivo — De Morgan, mapas K, mux, átomos CMOS, FSMs one-hot, ciclo único CPI≈1, caminho de dados, cache AMAT, handshake valid/ready — caminho é profundidade, não parede, e não timer de falha. Depois do cert Gate-1 você pode subir boolean → sequencial → largura → estrutura → RV → p1, ou ficar no Ofício lógico. Eletivas desbloqueiam com cada estágio: miolo CMOS, hazards static/dinâmicos, barramentos tri-state/open-drain, Mealy/Moore, preditor de desvio — mesas escuras de ferramenta fechada, ainda lei das lâmpadas. Eletivas (Anel de três) e jogo livre ainda rodam física nas lâmpadas. Skin de ISA muda a lente do lab, não o motor de honestidade. Make Chip / carimbo ainda quer Prever → Testar antes de selar. Chips selados ficam ao trocar de caminho. Seletor de demanda é pressão opcional, não timer de falha. Gate-2 também transfere AMAT set-associative, políticas de escrita, page faults, Harvard vs von Neumann, BTB/RAS e commit ROB out-of-order — profundidade opcional depois da honestidade de CPI. Passar o quiz de transferência de caminho destrava Transferência completa localmente no Dispositivo Vivo quando as frases Gate-2 valem.",
  },
  achievements: {
    q: "Conquistas precisam da Steam online no Dispositivo Vivo?",
    a: "Lei: conquistas espelham maestria no Dispositivo Vivo — não muro da loja. Não. Elas desbloqueiam localmente com o progresso do Dispositivo Vivo e mapeiam para Steamworks quando o AppID estiver no ar. Linhas cinzas significam labs ainda à frente — maestria, não loot; cinza é currículo restante, não paywall, e leis seladas ficam. Reset de softlock pode limpar linhas de progresso; exporte um backup antes. Jogo offline ainda concede Lab central OK e PASS do lab central sem Steam. AppID 0 nunca apaga chips selados nem o currículo restante. Eletivas de especialidade também desbloqueiam linhas de maestria: Senso de glitch (hazards static/dinâmico), Disciplina de barramento (tri-state/open-drain/noise-fanout), Senso de hazard de controle (preditor de desvio), Timing de saída (Mealy/Moore) e Abra o átomo (miolo CMOS / pMOS·nMOS) — leis seladas nas lâmpadas, não grind. Gate-2 também transfere AMAT set-associative, políticas de escrita, page faults, Harvard vs von Neumann, BTB/RAS e commit ROB out-of-order — profundidade opcional depois da honestidade de CPI. Transferência completa é domínio local do quiz de caminho Gate-2 (transferência MESI/ROB/3C) no Dispositivo Vivo — não um gate de Steam AppID. FAQ de Suporte · progresso para backup; exame para selo de prontidão.",
  },
  language: {
    q: "Como mudar para português no Dispositivo Vivo?",
    a: "Lei: idioma é chrome — lâmpadas ainda decidem. Início ou Ajustes do Studio → Idioma → Português (Brasil). Coaches, missões, dicas do Dispositivo Vivo e FAQ de Suporte trocam juntos no mesmo perfil. Chips selados e progresso ficam. Lei: e o FAQ de Suporte ficam alinhados ao locale — Lei: e O quiz Gate-2 ainda transfere scoreboard/Tomasulo, MESI, misses 3C e ordenação fence em EN+pt-BR depois da cert. FAQ de Suporte em pt-BR. Rótulos de caminho, ofício, chrome de Missão/beat, eixo climb-labs, CPI de ciclo único e cópia Prever → Testar seguem a mesma troca. Faces de coach de quatro estados, setup/hold, sync de dois flops, CMOS pMOS/nMOS, clk-to-q, De Morgan, hazards static/dinâmico, tri-state/open-drain, Mealy/Moore e branch-predict trocam com a língua. Mesmo perfil, mesmo tecido, língua trocada.",
  },
  ai: {
    q: "IA é permitida nos labs do Dispositivo Vivo?",
    a: "Lei: o agente propõe — você aceita nas lâmpadas. Assistência de IA é opcional e fica off em caminhos rígidos / exame. Quando ligada, o agente só usa ferramentas tipadas numa proposta isolada — nunca JSON cru do projeto no fluxo normal. A IA rascunha; a lei selada continua sua. O agente propõe; você aceita nas lâmpadas depois de Prever → Testar. Rejeitar mantém o Dispositivo Vivo inalterado. Ferramentas tipadas, proposta isolada, Aceitar explícito. Modos rígido e exame mantêm o agente off para honestidade de ferramenta fechada — inclusive mesas de especialidade (átomos CMOS, hazards, tri-state/open-drain, Mealy/Moore, branch-predict/preditor). Agentes nunca substituem lâmpadas Prever → Testar; Gate-2 ainda transfere MESI/TLB/ROB como profundidade de caminho com nota humana depois da cert. FAQ de Suporte · exame para ferramenta fechada; testStructure para Prever → Por quê.",
  },
  logisim: {
    q: "Posso importar circuitos Logisim no Dispositivo Vivo?",
    a: "Lei: importação é tecido classificado — lâmpadas ainda decidem. Sim — Compartilhar / Importar Logisim (.circ/.xml). O parse é isolado; cada objeto é classificado Exato / Equivalente / Aproximado / Opaco / Sem suporte — honestidade de classificação, nunca some em silêncio. Leia o relatório de importação, depois Prever → Testar nas lâmpadas do Dispositivo Vivo. Sem suporte fica rotulado; nada desaparece. Aparências custom e conteúdos de memória mapeiam quando possível; atributos desconhecidos se preservam no round-trip. Depois do import, R roda sim e Por quê explica proveniência do net. Eletivas de especialidade ainda ensinam miolo CMOS, briga/flutuação tri-state/open-drain, covers de hazard e timing Mealy/Moore no Dispositivo Vivo após importar. Depois do import, Gate-2 ainda transfere MESI/TLB e 3C/LRU como profundidade opcional de caminho — classificação de import não libera cert grátis. FAQ de Suporte · hierarquia para Make Chip depois de um pedaço que funciona.",
  },
  emptyEndgame: {
    q: "Trilha principal concluída — e agora no Dispositivo Vivo?",
    a: "Lei: fim vazio é profundidade eletiva, não rolagem de créditos. Eixo de ensino concluído não é o fim — eletivas, arquitetura, jogo livre e carimbos Make Chip ficam abertos. Limpar o eixo abre a factory — não é muro de créditos. Física da Primeira luz ainda roda; escala opcional e Ofício lógico / Anel de três ficam honestos nas lâmpadas. Mesas de especialidade continuam profundidade válida de ferramenta fechada: átomos CMOS, barramentos tri-state/open-drain, margens noise/fanout, hazards static-1/static-0/dinâmico, timing de saída Mealy/Moore e CPI de hazard de controle com branch-predict. A factory do Dispositivo Vivo ainda roda; Seletor de demanda é pressão opcional / escala opcional, não timer de falha. Domínios fracos do mapa de falha entregam um living primário mais eletivas de especialidade — reconstrua nas lâmpadas. Baixe Backup em Configurações antes de wipes do SO. Depois da cert, o quiz Gate-2 também transfere tags scoreboard/Tomasulo, MESI, TLB/page walk e exception/EPC — profundidade opcional, não problem sets do MIT. Transferência completa (quiz de caminho Gate-2) é domínio opcional depois da espinha — jogo livre fica aberto no Dispositivo Vivo. FAQ de Suporte · hierarquia para selar uma vez e carimbar largura. Ritmo e área livre de Arq ficam abertos.",
  },
};


export function supportFaqItems(locale: LocaleId): SupportFaqItem[] {
  if (locale !== "pt-BR") return EN.map((x) => ({ ...x }));
  return EN.map((x) => {
    const o = PT[x.id];
    return { id: x.id, q: o.q, a: o.a };
  });
}

export function supportFaqCoverageIds(): SupportFaqId[] {
  return EN.map((x) => x.id);
}
