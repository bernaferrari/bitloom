import { Fragment, type ReactNode } from "react";
import type { Locale } from "../i18n";
import { editor } from "../state/editor";
import { useStore } from "../state/store";
import { labCopyMore } from "./labCopyMore";

/*
 * Words for the guided lab panels, keyed by their English sentence. Whole sentences with {slots}, so
 * every language can order them its own way. Order: Portuguese, French, Hindi, zh-TW, zh-CN.
 */
export const labCopy = {
  ...labCopyMore,
  // Shell
  Concurrency: ["Concorrência", "Concurrence", "समवर्तिता", "並行", "并发"],
  "Pixel debugger": ["Depurador de pixels", "Débogueur de pixels", "पिक्सेल डीबगर", "像素除錯器", "像素调试器"],
  "Compare cores": ["Comparar núcleos", "Comparer les cœurs", "कोर की तुलना", "比較核心", "比较核心"],
  Pipeline: ["Pipeline", "Pipeline", "पाइपलाइन", "管線", "流水线"],
  "Mini MIPS": ["Mini MIPS", "Mini MIPS", "मिनी MIPS", "迷你 MIPS", "迷你 MIPS"],
  "CPU debugger": ["Depurador da CPU", "Débogueur du CPU", "CPU डीबगर", "CPU 除錯器", "CPU 调试器"],
  "Pixel inspector": ["Inspetor de pixels", "Inspecteur de pixels", "पिक्सेल इंस्पेक्टर", "像素檢視器", "像素检查器"],
  "State table": ["Tabela de estados", "Table des états", "अवस्था तालिका", "狀態表", "状态表"],
  Program: ["Programa", "Programme", "प्रोग्राम", "程式", "程序"],
  Close: ["Fechar", "Fermer", "बंद करें", "關閉", "关闭"],
  "Explore and edit": ["Explorar e editar", "Explorer et modifier", "देखें और बदलें", "探索與編輯", "探索与编辑"],
  "Some technical details in this lab are only in English.": [
    "Alguns detalhes técnicos deste laboratório estão só em inglês.",
    "Certains détails techniques de ce labo sont uniquement en anglais.",
    "इस लैब के कुछ तकनीकी विवरण सिर्फ़ अंग्रेज़ी में हैं।",
    "這個實驗室的部分技術細節僅有英文。",
    "这个实验室的部分技术细节仅有英文。",
  ],
  // Shared
  Step: ["Avançar", "Avancer", "एक कदम", "單步", "单步"],
  Reset: ["Reiniciar", "Réinitialiser", "रीसेट", "重設", "重置"],
  "Cycle {n}": ["Ciclo {n}", "Cycle {n}", "साइकल {n}", "週期 {n}", "周期 {n}"],
  "Edit connections": ["Editar conexões", "Modifier les connexions", "कनेक्शन बदलें", "編輯連線", "编辑连线"],
  "Done editing": ["Concluir edição", "Terminer", "बदलाव पूरे", "完成編輯", "完成编辑"],
  Disconnected: ["Desconectado", "Déconnecté", "कनेक्ट नहीं है", "未連接", "未连接"],
  "Check the circuit.": ["Verifique o circuito.", "Vérifiez le circuit.", "सर्किट जाँचें।", "請檢查電路。", "请检查电路。"],
  // Wiring
  "Source changed": ["Origem alterada", "Source modifiée", "स्रोत बदला गया", "來源已變更", "来源已更改"],
  "Inspect connection": ["Inspecionar conexão", "Inspecter la connexion", "कनेक्शन देखें", "檢視連線", "查看连线"],
  "Back to overview": ["Voltar à visão geral", "Retour à la vue d’ensemble", "पूरा दृश्य देखें", "返回總覽", "返回总览"],
  "Bundle wires": ["Agrupar fios", "Regrouper les fils", "तार समूह में दिखाएँ", "合併導線", "合并导线"],
  "Show all wires": ["Mostrar todos os fios", "Afficher tous les fils", "सभी तार दिखाएँ", "顯示所有導線", "显示所有导线"],
  Connections: ["Conexões", "Connexions", "कनेक्शन", "連線", "连线"],
  "Choose an input, then connect a matching signal. Each edit restarts the CPU.": [
    "Escolha uma entrada e conecte um sinal compatível. Cada edição reinicia a CPU.",
    "Choisissez une entrée, puis reliez un signal compatible. Chaque modification redémarre le CPU.",
    "एक इनपुट चुनें, फिर मेल खाता सिग्नल जोड़ें। हर बदलाव पर CPU फिर से शुरू होता है।",
    "選擇輸入，再接上相符的訊號。每次編輯都會重新啟動 CPU。",
    "选择输入，再接上匹配的信号。每次编辑都会重启 CPU。",
  ],
  "Inside the CPU": ["Dentro da CPU", "Dans le CPU", "CPU के अंदर", "CPU 內部", "CPU 内部"],
  "Choose a task to see which parts do the work.": [
    "Escolha uma tarefa para ver quais partes fazem o trabalho.",
    "Choisissez une tâche pour voir quels composants s’en chargent.",
    "कोई काम चुनें और देखें कि कौन-से पुर्ज़े उसे करते हैं।",
    "選擇一項工作，看看由哪些元件完成。",
    "选择一项工作，看看由哪些元件完成。",
  ],
  "Explore CPU": ["Explorar a CPU", "Explorer le CPU", "CPU देखें", "探索 CPU", "探索 CPU"],
  "Read instruction": ["Ler a instrução", "Lire l’instruction", "निर्देश पढ़ें", "讀取指令", "读取指令"],
  "Program memory": ["Memória de programa", "Mémoire de programme", "प्रोग्राम मेमोरी", "程式記憶體", "程序存储器"],
  Calculate: ["Calcular", "Calculer", "गणना करें", "計算", "计算"],
  "Arithmetic logic unit": ["Unidade lógica e aritmética", "Unité arithmétique et logique", "अंकगणितीय तर्क इकाई", "算術邏輯單元", "算术逻辑单元"],
  "Read or store": ["Ler ou gravar", "Lire ou écrire", "पढ़ें या सहेजें", "讀取或儲存", "读取或存储"],
  "Data memory": ["Memória de dados", "Mémoire de données", "डेटा मेमोरी", "資料記憶體", "数据存储器"],
  "Save the result": ["Salvar o resultado", "Enregistrer le résultat", "नतीजा सहेजें", "儲存結果", "保存结果"],
  Registers: ["Registradores", "Registres", "रजिस्टर", "暫存器", "寄存器"],
  "Choose what runs next": ["Escolher o que vem depois", "Choisir la suite", "अगला निर्देश चुनें", "決定下一步執行什麼", "决定下一步执行什么"],
  "Program counter": ["Contador de programa", "Compteur ordinal", "प्रोग्राम काउंटर", "程式計數器", "程序计数器"],
  "Time each step": ["Marcar o tempo de cada passo", "Cadencer chaque étape", "हर कदम का समय तय करें", "為每一步計時", "为每一步计时"],
  Clock: ["Clock", "Horloge", "क्लॉक", "時脈", "时钟"],
  "Changed source": ["Origem alterada", "Source modifiée", "स्रोत बदला गया", "來源已變更", "来源已更改"],
  "Missing connection": ["Conexão ausente", "Connexion manquante", "कनेक्शन नहीं है", "缺少連線", "缺少连线"],
  "Change where a value comes from or disconnect a wire.": [
    "Mude a origem de um valor ou desconecte um fio.",
    "Changez l’origine d’une valeur ou débranchez un fil.",
    "किसी मान का स्रोत बदलें या कोई तार हटाएँ।",
    "變更數值的來源，或拔掉一條導線。",
    "更改数值的来源，或断开一条导线。",
  ],
  "Receiving input": ["Entrada de destino", "Entrée réceptrice", "पाने वाला इनपुट", "接收端輸入", "接收端输入"],
  "Signal source": ["Origem do sinal", "Source du signal", "सिग्नल का स्रोत", "訊號來源", "信号来源"],
  Connect: ["Conectar", "Relier", "जोड़ें", "連接", "连接"],
  "Disconnect wire": ["Desconectar fio", "Débrancher le fil", "तार हटाएँ", "拔掉導線", "断开导线"],
  "Original source": ["Origem original", "Source d’origine", "मूल स्रोत", "原始來源", "原始来源"],
  "Restore connection": ["Restaurar conexão", "Rétablir la connexion", "कनेक्शन वापस लाएँ", "還原連線", "恢复连线"],
  "Check that both parts and their pins still exist.": [
    "Verifique se as duas peças e seus pinos ainda existem.",
    "Vérifiez que les deux composants et leurs broches existent toujours.",
    "देखें कि दोनों पुर्ज़े और उनके पिन अब भी मौजूद हैं।",
    "請確認兩個元件和接腳都還在。",
    "请确认两个元件和引脚都还在。",
  ],
  "Matches Mini MIPS through cycle {n}.": [
    "Igual ao Mini MIPS até o ciclo {n}.",
    "Identique à Mini MIPS jusqu’au cycle {n}.",
    "साइकल {n} तक मिनी MIPS जैसा ही।",
    "到第 {n} 週期為止都與迷你 MIPS 相符。",
    "到第 {n} 周期为止都与迷你 MIPS 一致。",
  ],
  "Undo change": ["Desfazer mudança", "Annuler la modification", "बदलाव वापस लें", "復原變更", "撤销更改"],
  // Pipeline
  "Wrong write · cycle {n}": ["Gravação errada · ciclo {n}", "Écriture erronée · cycle {n}", "ग़लत राइट · साइकल {n}", "寫入錯誤 · 週期 {n}", "写入错误 · 周期 {n}"],
  "Run incomplete": ["Execução incompleta", "Exécution incomplète", "रन अधूरा", "執行未完成", "运行未完成"],
  "Sum of 1 to {n}": ["Soma de 1 a {n}", "Somme de 1 à {n}", "1 से {n} तक का योग", "1 到 {n} 的總和", "1 到 {n} 的总和"],
  "Pipeline checked": ["Pipeline verificado", "Pipeline vérifié", "पाइपलाइन सही है", "管線檢查通過", "流水线检查通过"],
  "The branch at cycle {n} should have skipped the instruction at byte {pc}.": [
    "O desvio no ciclo {n} deveria ter pulado a instrução no byte {pc}.",
    "Le branchement au cycle {n} aurait dû sauter l’instruction à l’octet {pc}.",
    "साइकल {n} की ब्रांच को बाइट {pc} वाला निर्देश छोड़ देना चाहिए था।",
    "第 {n} 週期的分支本應跳過位元組 {pc} 的指令。",
    "第 {n} 周期的分支本应跳过字节 {pc} 的指令。",
  ],
  "Saw {actual} instead of {expected}.": [
    "O valor foi {actual} em vez de {expected}.",
    "Obtenu : {actual} au lieu de {expected}.",
    "{expected} की जगह {actual} मिला।",
    "得到 {actual}，而不是 {expected}。",
    "得到 {actual}，而不是 {expected}。",
  ],
  "The final sum is still correct.": ["A soma final continua correta.", "La somme finale reste correcte.", "अंतिम योग फिर भी सही है।", "最後的總和仍然正確。", "最后的总和仍然正确。"],
  "The run did not finish cleanly. Check the clock and data connections.": [
    "A execução não terminou corretamente. Verifique as conexões de clock e de dados.",
    "L’exécution ne s’est pas terminée correctement. Vérifiez l’horloge et les connexions de données.",
    "रन ठीक से पूरा नहीं हुआ। क्लॉक और डेटा कनेक्शन जाँचें।",
    "執行沒有正常結束。請檢查時脈與資料連線。",
    "运行没有正常结束。请检查时钟与数据连线。",
  ],
  "Final {value}": ["Final: {value}", "Final : {value}", "अंतिम {value}", "最終 {value}", "最终 {value}"],
  "{n} cycles": ["{n} ciclos", "{n} cycles", "{n} साइकल", "{n} 個週期", "{n} 个周期"],
  "{n} more than 5 stages": ["{n} a mais que com 5 estágios", "{n} de plus qu’avec 5 étages", "5 चरणों से {n} ज़्यादा", "比 5 級多 {n} 個", "比 5 级多 {n} 个"],
  "{n} fewer than 5 stages": ["{n} a menos que com 5 estágios", "{n} de moins qu’avec 5 étages", "5 चरणों से {n} कम", "比 5 級少 {n} 個", "比 5 级少 {n} 个"],
  "all writes match": ["todas as gravações conferem", "toutes les écritures concordent", "सभी राइट सही हैं", "所有寫入都相符", "所有写入都一致"],
  "All writes match.": ["Todas as gravações conferem.", "Toutes les écritures concordent.", "सभी राइट सही हैं।", "所有寫入都相符。", "所有写入都一致。"],
  "See the wrong write": ["Ver a gravação errada", "Voir l’écriture erronée", "ग़लत राइट देखें", "查看錯誤的寫入", "查看错误的写入"],
  "See the branch": ["Ver o desvio", "Voir le branchement", "ब्रांच देखें", "查看分支", "查看分支"],
  "Restore branch clearing": ["Voltar a descartar após desvios", "Rétablir le vidage après branchement", "ब्रांच के बाद सफ़ाई फिर चालू करें", "恢復分支清除", "恢复分支清除"],
  "The add waits one cycle for a number from memory.": [
    "A soma espera um ciclo por um número da memória.",
    "L’addition attend un cycle qu’un nombre arrive de la mémoire.",
    "जोड़ मेमोरी से आने वाली संख्या के लिए एक साइकल रुकता है।",
    "加法會等一個週期，讓數字從記憶體讀出。",
    "加法会等一个周期，让数字从内存读出。",
  ],
  "A load pauses the next instruction for one cycle.": [
    "Uma leitura pausa a próxima instrução por um ciclo.",
    "Une lecture suspend l’instruction suivante pendant un cycle.",
    "लोड अगले निर्देश को एक साइकल रोकता है।",
    "載入會讓下一條指令暫停一個週期。",
    "加载会让下一条指令暂停一个周期。",
  ],
  "Advance past the wait": ["Avançar além da espera", "Passer l’attente", "रुकावट से आगे बढ़ें", "越過等待", "越过等待"],
  "See the wait · cycle {n}": ["Ver a espera · ciclo {n}", "Voir l’attente · cycle {n}", "रुकावट देखें · साइकल {n}", "查看等待 · 週期 {n}", "查看等待 · 周期 {n}"],
  "Numbers to add": ["Números a somar", "Nombres à additionner", "जोड़ने की संख्याएँ", "要相加的數字個數", "要相加的数字个数"],
  "Pipeline stages": ["Estágios do pipeline", "Étages du pipeline", "पाइपलाइन के चरण", "管線級數", "流水线级数"],
  "{n} stages": ["{n} estágios", "{n} étages", "{n} चरण", "{n} 級", "{n} 级"],
  "Add a sixth stage and let it keep instructions that a branch should discard.": [
    "Adicione um sexto estágio e deixe que ele guarde instruções que um desvio deveria descartar.",
    "Ajoutez un sixième étage et laissez-le garder des instructions qu’un branchement devrait éliminer.",
    "छठा चरण जोड़ें और उसमें वे निर्देश रहने दें जिन्हें ब्रांच को हटाना चाहिए।",
    "加入第六級，並讓它保留分支本該丟棄的指令。",
    "加入第六级，并让它保留分支本该丢弃的指令。",
  ],
  "What if a branch leaves instructions in the extra stages?": [
    "E se um desvio deixar instruções nos estágios extras?",
    "Et si un branchement laissait des instructions dans les étages ajoutés ?",
    "अगर ब्रांच अतिरिक्त चरणों में निर्देश छोड़ दे तो क्या होगा?",
    "如果分支把指令留在多出來的級裡，會怎樣？",
    "如果分支把指令留在多出来的级里，会怎样？",
  ],
  "Try 6 stages without clearing": ["Testar 6 estágios sem descartar", "Essayer 6 étages sans vidage", "बिना सफ़ाई के 6 चरण आज़माएँ", "試試 6 級且不清除", "试试 6 级且不清除"],
  "Disable branch clearing": ["Não descartar após desvios", "Désactiver le vidage après branchement", "ब्रांच के बाद सफ़ाई बंद करें", "停用分支清除", "停用分支清除"],
  "Follow sum to $t3": ["Seguir a soma até $t3", "Suivre la somme jusqu’à $t3", "योग को $t3 तक देखें", "追蹤總和到 $t3", "追踪总和到 $t3"],
  "Follow a register write": ["Seguir uma gravação em registrador", "Suivre une écriture de registre", "रजिस्टर राइट देखें", "追蹤一次暫存器寫入", "追踪一次寄存器写入"],
  // Two cores
  "{side} read {seen} before {other} wrote {value}. {side} then overwrote {other}’s work.": [
    "{side} leu {seen} antes de {other} gravar {value}. Depois, {side} apagou o trabalho de {other}.",
    "{side} a lu {seen} avant que {other} n’écrive {value}. {side} a ensuite écrasé le travail de {other}.",
    "{other} के {value} लिखने से पहले {side} ने {seen} पढ़ लिया। फिर {side} ने {other} का काम मिटा दिया।",
    "{side} 在 {other} 寫入 {value} 之前讀到了 {seen}，接著覆蓋了 {other} 的結果。",
    "{side} 在 {other} 写入 {value} 之前读到了 {seen}，接着覆盖了 {other} 的结果。",
  ],
  "B waited for A’s {seen}, then added {n}.": [
    "B esperou o {seen} de A e depois somou {n}.",
    "B a attendu le {seen} de A, puis a ajouté {n}.",
    "B ने A के {seen} का इंतज़ार किया, फिर {n} जोड़ा।",
    "B 等到 A 的 {seen}，再加上 {n}。",
    "B 等到 A 的 {seen}，再加上 {n}。",
  ],
  "Both cores finished.": ["Os dois núcleos terminaram.", "Les deux cœurs ont terminé.", "दोनों कोर पूरे हो गए।", "兩個核心都已完成。", "两个核心都已完成。"],
  "Shared counter": ["Contador compartilhado", "Compteur partagé", "साझा काउंटर", "共享計數器", "共享计数器"],
  "Shared memory": ["Memória compartilhada", "Mémoire partagée", "साझा मेमोरी", "共享記憶體", "共享内存"],
  "The cores did not finish.": ["Os núcleos não terminaram.", "Les cœurs n’ont pas terminé.", "कोर पूरे नहीं हुए।", "核心沒有執行完畢。", "核心没有执行完毕。"],
  "Final value {n}": ["Valor final {n}", "Valeur finale {n}", "अंतिम मान {n}", "最終值 {n}", "最终值 {n}"],
  "expected {n}": ["esperado {n}", "attendu {n}", "अपेक्षित {n}", "預期 {n}", "预期 {n}"],
  "Invalidate stale copies": ["Invalidar cópias antigas", "Invalider les copies périmées", "पुरानी कॉपी अमान्य करें", "讓過期副本失效", "使过期副本失效"],
  "Let both run together": ["Deixar os dois rodarem juntos", "Laisser les deux tourner ensemble", "दोनों को साथ चलने दें", "讓兩者同時執行", "让两者同时运行"],
  "Make B wait for A": ["Fazer B esperar por A", "Faire attendre A par B", "B से A का इंतज़ार कराएँ", "讓 B 等待 A", "让 B 等待 A"],
  "Change each addition": ["Mudar cada soma", "Changer chaque addition", "हर जोड़ बदलें", "變更每次加法", "更改每次加法"],
  "Core {side} adds": ["Núcleo {side} soma", "Le cœur {side} ajoute", "कोर {side} जोड़ता है", "核心 {side} 加上", "核心 {side} 加上"],
  "Follow a write": ["Seguir uma gravação", "Suivre une écriture", "एक राइट देखें", "追蹤一次寫入", "追踪一次写入"],
  "Core {side} wrote {value}": ["Núcleo {side} gravou {value}", "Le cœur {side} a écrit {value}", "कोर {side} ने {value} लिखा", "核心 {side} 寫入 {value}", "核心 {side} 写入 {value}"],
  "See what B read": ["Ver o que B leu", "Voir ce que B a lu", "देखें B ने क्या पढ़ा", "查看 B 讀到什麼", "查看 B 读到什么"],
  // GPU
  "GPU output": ["Saída da GPU", "Sortie du GPU", "GPU आउटपुट", "GPU 輸出", "GPU 输出"],
  "Frame incomplete": ["Quadro incompleto", "Image incomplète", "फ़्रेम अधूरा", "畫面未完成", "画面未完成"],
  "1 pixel differs": ["1 pixel diferente", "1 pixel différent", "1 पिक्सेल अलग", "1 個像素不同", "1 个像素不同"],
  "{n} pixels differ": ["{n} pixels diferentes", "{n} pixels différents", "{n} पिक्सेल अलग", "{n} 個像素不同", "{n} 个像素不同"],
  "All 256 pixels match": ["Todos os 256 pixels conferem", "Les 256 pixels concordent", "सभी 256 पिक्सेल सही हैं", "256 個像素全部相符", "256 个像素全部一致"],
  "Pixel {x}, {y}": ["Pixel {x}, {y}", "Pixel {x}, {y}", "पिक्सेल {x}, {y}", "像素 {x}, {y}", "像素 {x}, {y}"],
  "Pixel ({x}, {y})": ["Pixel ({x}, {y})", "Pixel ({x}, {y})", "पिक्सेल ({x}, {y})", "像素（{x}, {y}）", "像素（{x}, {y}）"],
  "The CPU enabled this pixel in the row mask.": ["A CPU ativou este pixel na máscara da linha.", "Le CPU a activé ce pixel dans le masque de ligne.", "CPU ने पंक्ति मास्क में यह पिक्सेल चालू किया।", "CPU 在列遮罩中啟用了這個像素。", "CPU 在行掩码中启用了这个像素。"],
  "The CPU cleared bit {x} in row {y}, leaving a gap in the waveform.": [
    "A CPU zerou o bit {x} da linha {y}, deixando uma falha na onda.",
    "Le CPU a mis à zéro le bit {x} de la ligne {y}, ce qui laisse un trou dans l’onde.",
    "CPU ने पंक्ति {y} का बिट {x} मिटा दिया, इसलिए तरंग में जगह ख़ाली है।",
    "CPU 清除了第 {y} 列的位元 {x}，使波形出現缺口。",
    "CPU 清除了第 {y} 行的位 {x}，使波形出现缺口。",
  ],
  "The CPU hid this pixel in the row mask.": ["A CPU ocultou este pixel na máscara da linha.", "Le CPU a masqué ce pixel dans le masque de ligne.", "CPU ने पंक्ति मास्क में यह पिक्सेल छिपाया।", "CPU 在列遮罩中隱藏了這個像素。", "CPU 在行掩码中隐藏了这个像素。"],
  "The displayed colour differs from the shader prediction.": ["A cor exibida difere da prevista pelo shader.", "La couleur affichée diffère de celle prévue par le shader.", "दिखा रंग शेडर के अनुमान से अलग है।", "顯示的顏色與著色器的預測不同。", "显示的颜色与着色器的预测不同。"],
  "The row mask blocks this pixel.": ["A máscara da linha bloqueia este pixel.", "Le masque de ligne bloque ce pixel.", "पंक्ति मास्क इस पिक्सेल को रोकता है।", "列遮罩擋住了這個像素。", "行掩码挡住了这个像素。"],
  "The GPU sends this colour to the display.": ["A GPU envia esta cor para a tela.", "Le GPU envoie cette couleur à l’écran.", "GPU यह रंग डिस्प्ले को भेजता है।", "GPU 會把這個顏色送到螢幕。", "GPU 会把这个颜色送到屏幕。"],
  "Render the frame to check the display.": ["Renderize o quadro para conferir a tela.", "Affichez l’image pour vérifier l’écran.", "डिस्प्ले जाँचने के लिए फ़्रेम रेंडर करें।", "繪製畫面以檢查螢幕。", "渲染画面以检查屏幕。"],
  "Render frame": ["Renderizar quadro", "Afficher l’image", "फ़्रेम रेंडर करें", "繪製畫面", "渲染画面"],
  Display: ["Tela", "Écran", "डिस्प्ले", "螢幕", "屏幕"],
  Expected: ["Esperado", "Attendu", "अपेक्षित", "預期", "预期"],
  "Restore pixel": ["Restaurar pixel", "Rétablir le pixel", "पिक्सेल वापस लाएँ", "還原像素", "恢复像素"],
  "Hide pixel": ["Ocultar pixel", "Masquer le pixel", "पिक्सेल छिपाएँ", "隱藏像素", "隐藏像素"],
  "Show pixel": ["Mostrar pixel", "Afficher le pixel", "पिक्सेल दिखाएँ", "顯示像素", "显示像素"],
  "Find changed pixel": ["Achar o pixel alterado", "Trouver le pixel modifié", "बदला हुआ पिक्सेल खोजें", "尋找變更的像素", "查找更改的像素"],
  "Pick a pixel on the display to inspect its colour and visibility.": [
    "Escolha um pixel na tela para ver sua cor e se está visível.",
    "Choisissez un pixel à l’écran pour voir sa couleur et sa visibilité.",
    "रंग और दृश्यता देखने के लिए डिस्प्ले पर एक पिक्सेल चुनें।",
    "在螢幕上選一個像素，查看它的顏色與是否可見。",
    "在屏幕上选一个像素，查看它的颜色与是否可见。",
  ],
  "Colour program": ["Programa de cores", "Programme de couleur", "रंग प्रोग्राम", "顏色程式", "颜色程序"],
  "Each lane runs these four steps. X is the column and Y is the row.": [
    "Cada pista executa estes quatro passos. X é a coluna e Y é a linha.",
    "Chaque voie exécute ces quatre étapes. X est la colonne et Y la ligne.",
    "हर लेन ये चार कदम चलाती है। X कॉलम है और Y पंक्ति।",
    "每條通道都執行這四步。X 是行，Y 是列。",
    "每条通道都执行这四步。X 是列，Y 是行。",
  ],
  "Operation {n}": ["Operação {n}", "Opération {n}", "क्रिया {n}", "運算 {n}", "运算 {n}"],
  "Operand {n}": ["Operando {n}", "Opérande {n}", "ऑपरेंड {n}", "運算元 {n}", "操作数 {n}"],
  Set: ["Definir", "Définir", "सेट", "設定", "设置"],
  Add: ["Somar", "Ajouter", "जोड़ें", "相加", "相加"],
  "Follow row {n} to RAM": ["Seguir a linha {n} até a RAM", "Suivre la ligne {n} jusqu’à la RAM", "पंक्ति {n} को RAM तक देखें", "追蹤第 {n} 列到 RAM", "追踪第 {n} 行到 RAM"],
  "Follow pixel to display": ["Seguir o pixel até a tela", "Suivre le pixel jusqu’à l’écran", "पिक्सेल को डिस्प्ले तक देखें", "追蹤像素到螢幕", "追踪像素到屏幕"],
  "Trace both clocks": ["Rastrear os dois clocks", "Suivre les deux horloges", "दोनों क्लॉक देखें", "追蹤兩個時脈", "追踪两个时钟"],
  // CPU debugger
  "Reset failed": ["A reinicialização falhou", "Échec de la réinitialisation", "रीसेट विफल", "重設失敗", "重置失败"],
  "First mismatch · cycle {n}": ["Primeira diferença · ciclo {n}", "Premier écart · cycle {n}", "पहला अंतर · साइकल {n}", "首次不符 · 週期 {n}", "首次不一致 · 周期 {n}"],
  "{n} cycles match Mini-Beta": ["{n} ciclos iguais ao Mini-Beta", "{n} cycles conformes à Mini-Beta", "{n} साइकल Mini-Beta जैसे", "{n} 個週期與 Mini-Beta 相符", "{n} 个周期与 Mini-Beta 一致"],
  "Previous instruction": ["Instrução anterior", "Instruction précédente", "पिछला निर्देश", "上一條指令", "上一条指令"],
  "Cycle {n} / {total}": ["Ciclo {n} / {total}", "Cycle {n} / {total}", "साइकल {n} / {total}", "週期 {n} / {total}", "周期 {n} / {total}"],
  Replay: ["Repetir", "Rejouer", "फिर चलाएँ", "重播", "重放"],
  Restart: ["Recomeçar", "Recommencer", "फिर से शुरू", "重新開始", "重新开始"],
  Instruction: ["Instrução", "Instruction", "निर्देश", "指令", "指令"],
  Result: ["Resultado", "Résultat", "नतीजा", "結果", "结果"],
  "Before the clock edge": ["Antes da borda do clock", "Avant le front d’horloge", "क्लॉक एज से पहले", "時脈邊緣之前", "时钟边沿之前"],
  "Go to last write · cycle {n}": ["Ir à última gravação · ciclo {n}", "Aller à la dernière écriture · cycle {n}", "पिछले राइट पर जाएँ · साइकल {n}", "前往上次寫入 · 週期 {n}", "前往上次写入 · 周期 {n}"],
  "Initial value": ["Valor inicial", "Valeur initiale", "शुरुआती मान", "初始值", "初始值"],
  "Replay this cycle to sync the board.": ["Repita este ciclo para sincronizar a placa.", "Rejouez ce cycle pour synchroniser la carte.", "बोर्ड को मिलाने के लिए यह साइकल फिर चलाएँ।", "重播這個週期，讓電路板同步。", "重放这个周期，让电路板同步。"],
  "Output enabled. OUT carries {n}.": ["Saída ativada. OUT leva {n}.", "Sortie activée. OUT porte {n}.", "आउटपुट चालू है। OUT पर {n} है।", "輸出已啟用。OUT 的值是 {n}。", "输出已启用。OUT 的值是 {n}。"],
  "Halted. The PC stays at {n}.": ["Parado. O PC fica em {n}.", "Arrêté. Le PC reste à {n}.", "रुका हुआ। PC {n} पर रहता है।", "已停機。PC 停在 {n}。", "已停机。PC 停在 {n}。"],
  "Branch taken. The next instruction is at {n}.": ["Desvio tomado. A próxima instrução está em {n}.", "Branchement pris. L’instruction suivante est à {n}.", "ब्रांच ली गई। अगला निर्देश {n} पर है।", "分支成立。下一條指令在 {n}。", "分支成立。下一条指令在 {n}。"],
  "The next edge writes {value} to R{reg}.": ["A próxima borda grava {value} em R{reg}.", "Le prochain front écrit {value} dans R{reg}.", "अगला एज R{reg} में {value} लिखता है।", "下一個邊緣會把 {value} 寫入 R{reg}。", "下一个边沿会把 {value} 写入 R{reg}。"],
  "The PC advances to {n}.": ["O PC avança para {n}.", "Le PC avance à {n}.", "PC {n} पर बढ़ता है।", "PC 前進到 {n}。", "PC 前进到 {n}。"],
  "Choose a register to find its last write.": ["Escolha um registrador para achar sua última gravação.", "Choisissez un registre pour trouver sa dernière écriture.", "किसी रजिस्टर का पिछला राइट देखने के लिए उसे चुनें।", "選擇暫存器，找出它上次被寫入的時間。", "选择寄存器，找出它上次被写入的时间。"],
  "Inspect {name}": ["Inspecionar {name}", "Inspecter {name}", "{name} देखें", "檢視 {name}", "查看 {name}"],
  "register inputs": ["entradas do registrador", "les entrées du registre", "रजिस्टर इनपुट", "暫存器輸入", "寄存器输入"],
  "Look inside": ["Veja por dentro", "Regarder à l’intérieur", "अंदर देखें", "查看內部", "查看内部"],
  "Choosing a cycle resets simulation and replays the program.": [
    "Escolher um ciclo reinicia a simulação e repete o programa.",
    "Choisir un cycle réinitialise la simulation et rejoue le programme.",
    "साइकल चुनने पर सिम्युलेशन रीसेट होकर प्रोग्राम फिर चलता है।",
    "選擇週期會重設模擬並重播程式。",
    "选择周期会重置仿真并重放程序。",
  ],
  // States
  "{n} states": ["{n} estados", "{n} états", "{n} अवस्थाएँ", "{n} 個狀態", "{n} 个状态"],
  Gates: ["Portas", "Portes", "गेट", "邏輯閘", "逻辑门"],
  "Unknown initial state. Check the clock and register inputs.": [
    "Estado inicial desconhecido. Verifique o clock e as entradas dos registradores.",
    "État initial inconnu. Vérifiez l’horloge et les entrées des registres.",
    "शुरुआती अवस्था पता नहीं। क्लॉक और रजिस्टर इनपुट जाँचें।",
    "初始狀態未知。請檢查時脈與暫存器輸入。",
    "初始状态未知。请检查时钟与寄存器输入。",
  ],
  "Find reachable states": ["Achar estados alcançáveis", "Trouver les états accessibles", "पहुँच में आने वाली अवस्थाएँ खोजें", "尋找可到達的狀態", "查找可到达的状态"],
  Input: ["Entrada", "Entrée", "इनपुट", "輸入", "输入"],
  On: ["Ligado", "Activé", "चालू", "開", "开"],
  Off: ["Desligado", "Désactivé", "बंद", "關", "关"],
  State: ["Estado", "État", "अवस्था", "狀態", "状态"],
  Next: ["Próximo", "Suivant", "अगला", "下一個", "下一个"],
  "If 0": ["Se 0", "Si 0", "अगर 0", "若為 0", "若为 0"],
  "If 1": ["Se 1", "Si 1", "अगर 1", "若為 1", "若为 1"],
  Lights: ["Luzes", "Lampes", "बत्तियाँ", "燈號", "灯"],
  "Go to state {n}": ["Ir ao estado {n}", "Aller à l’état {n}", "अवस्था {n} पर जाएँ", "前往狀態 {n}", "前往状态 {n}"],
  "No path back to reset from {list}.": ["Não há caminho de volta ao início a partir de {list}.", "Aucun chemin de retour à l’état initial depuis {list}.", "{list} से शुरुआती अवस्था तक लौटने का रास्ता नहीं है।", "從 {list} 無法回到初始狀態。", "从 {list} 无法回到初始状态。"],
  "Choose a state to reset and replay the shortest path to it.": [
    "Escolha um estado para reiniciar e repetir o caminho mais curto até ele.",
    "Choisissez un état pour réinitialiser et rejouer le plus court chemin jusqu’à lui.",
    "अवस्था चुनें: रीसेट के बाद उस तक का सबसे छोटा रास्ता चलेगा।",
    "選擇狀態，重設後會重播到達它的最短路徑。",
    "选择状态，重置后会重放到达它的最短路径。",
  ],
  // Screen
  "{n} / {total} written": ["{n} / {total} gravados", "{n} / {total} écrits", "{n} / {total} लिखे गए", "已寫入 {n} / {total}", "已写入 {n} / {total}"],
  "Draw frame": ["Desenhar quadro", "Dessiner l’image", "फ़्रेम बनाएँ", "繪製一格", "绘制一帧"],
  "Next pixel": ["Próximo pixel", "Pixel suivant", "अगला पिक्सेल", "下一個像素", "下一个像素"],
  "Next row": ["Próxima linha", "Ligne suivante", "अगली पंक्ति", "下一列", "下一行"],
  "Trace screen inputs": ["Rastrear entradas da tela", "Suivre les entrées de l’écran", "स्क्रीन के इनपुट देखें", "追蹤螢幕輸入", "追踪屏幕输入"],
  Column: ["Coluna", "Colonne", "कॉलम", "行", "列"],
  Row: ["Linha", "Ligne", "पंक्ति", "列", "行"],
  Colour: ["Cor", "Couleur", "रंग", "顏色", "颜色"],
  // Core array
  "No output differences in the recorded history.": ["Nenhuma diferença nas saídas do histórico gravado.", "Aucune différence de sortie dans l’historique enregistré.", "दर्ज इतिहास में आउटपुट में कोई अंतर नहीं।", "記錄中沒有輸出差異。", "记录中没有输出差异。"],
  "First recorded difference at cycle {n} in {stage}.": ["Primeira diferença gravada no ciclo {n}, em {stage}.", "Premier écart enregistré au cycle {n}, dans {stage}.", "पहला दर्ज अंतर साइकल {n} पर, {stage} में।", "首次記錄到的差異在第 {n} 週期的 {stage}。", "首次记录到的差异在第 {n} 周期的 {stage}。"],
  "Copied word 0 from Core 1 and advanced one cycle.": ["Palavra 0 copiada do Núcleo 1; avançou um ciclo.", "Mot 0 copié depuis le cœur 1, puis un cycle exécuté.", "कोर 1 से शब्द 0 कॉपी किया और एक साइकल आगे बढ़ाया।", "已從核心 1 複製字組 0，並前進一個週期。", "已从核心 1 复制字 0，并前进一个周期。"],
  "Number of cores": ["Número de núcleos", "Nombre de cœurs", "कोर की संख्या", "核心數量", "核心数量"],
  "{n} cores": ["{n} núcleos", "{n} cœurs", "{n} कोर", "{n} 個核心", "{n} 个核心"],
  "Each core runs the same program. One bit was flipped in one copy of RAM. Where does it first show up?": [
    "Todos os núcleos executam o mesmo programa. Um bit foi invertido em uma das cópias da RAM. Onde isso aparece primeiro?",
    "Tous les cœurs exécutent le même programme. Un bit a été inversé dans une copie de la RAM. Où cela se voit-il en premier ?",
    "हर कोर एक ही प्रोग्राम चलाता है। RAM की एक कॉपी में एक बिट पलट गया है। यह सबसे पहले कहाँ दिखता है?",
    "每個核心執行相同的程式。其中一份 RAM 有一個位元被翻轉。它最先在哪裡顯現？",
    "每个核心运行相同的程序。其中一份 RAM 有一个位被翻转。它最先在哪里显现？",
  ],
  "{name} differs": ["{name} está diferente", "{name} diffère", "{name} अलग है", "{name} 不同", "{name} 不同"],
  "{n} cores differ": ["{n} núcleos diferentes", "{n} cœurs diffèrent", "{n} कोर अलग हैं", "{n} 個核心不同", "{n} 个核心不同"],
  "Outputs match": ["As saídas conferem", "Les sorties concordent", "आउटपुट मेल खाते हैं", "輸出相符", "输出一致"],
  "Compare with first core": ["Comparar com o primeiro núcleo", "Comparer au premier cœur", "पहले कोर से तुलना करें", "與第一個核心比較", "与第一个核心比较"],
  different: ["diferente", "différent", "अलग", "不同", "不同"],
  Stage: ["Estágio", "Étage", "चरण", "級", "级"],
  "Open {tap} in {core}": ["Abrir {tap} em {core}", "Ouvrir {tap} dans {core}", "{core} में {tap} खोलें", "在 {core} 中開啟 {tap}", "在 {core} 中打开 {tap}"],
  "Restore RAM[0] to {n} and retry": ["Restaurar RAM[0] para {n} e tentar de novo", "Rétablir RAM[0] à {n} et réessayer", "RAM[0] को {n} पर लौटाकर फिर कोशिश करें", "將 RAM[0] 還原為 {n} 並重試", "将 RAM[0] 恢复为 {n} 并重试"],
  "Find first difference": ["Achar a primeira diferença", "Trouver le premier écart", "पहला अंतर खोजें", "尋找第一個差異", "查找第一个差异"],
  "Inspect {name} RAM": ["Inspecionar a RAM de {name}", "Inspecter la RAM de {name}", "{name} की RAM देखें", "檢視 {name} 的 RAM", "查看 {name} 的 RAM"],
  "Trace a pixel from CPU to GPU": ["Seguir um pixel da CPU à GPU", "Suivre un pixel du CPU au GPU", "पिक्सेल को CPU से GPU तक देखें", "追蹤像素從 CPU 到 GPU", "追踪像素从 CPU 到 GPU"],
  "Restart experiment": ["Recomeçar o experimento", "Recommencer l’expérience", "प्रयोग फिर शुरू करें", "重新開始實驗", "重新开始实验"],
  // Mini MIPS
  "Add the numbers from {n} down to 1 and save the total in memory.": [
    "Some os números de {n} até 1 e salve o total na memória.",
    "Additionnez les nombres de {n} à 1 et enregistrez le total en mémoire.",
    "{n} से 1 तक की संख्याएँ जोड़ें और योग मेमोरी में सहेजें।",
    "從 {n} 加到 1，並把總和存入記憶體。",
    "从 {n} 加到 1，并把总和存入内存。",
  ],
  "PC {pc} was not reached in the first {n} cycles.": ["O PC {pc} não foi alcançado nos primeiros {n} ciclos.", "Le PC {pc} n’a pas été atteint dans les {n} premiers cycles.", "पहले {n} साइकल में PC {pc} तक नहीं पहुँचे।", "前 {n} 個週期內沒有到達 PC {pc}。", "前 {n} 个周期内没有到达 PC {pc}。"],
  "Edit instruction": ["Editar instrução", "Modifier l’instruction", "निर्देश बदलें", "編輯指令", "编辑指令"],
  "Stopped at the end of the available replay.": ["Parou no fim da repetição disponível.", "Arrêté à la fin de la relecture disponible.", "उपलब्ध रीप्ले के अंत पर रुका।", "已停在可重播範圍的結尾。", "已停在可重放范围的结尾。"],
  "Run to result": ["Executar até o resultado", "Exécuter jusqu’au résultat", "नतीजे तक चलाएँ", "執行到結果", "运行到结果"],
  "Run to cycle {n}": ["Executar até o ciclo {n}", "Exécuter jusqu’au cycle {n}", "साइकल {n} तक चलाएँ", "執行到週期 {n}", "运行到周期 {n}"],
  "The program counter (PC) holds the address of the current instruction.": ["O contador de programa (PC) guarda o endereço da instrução atual.", "Le compteur ordinal (PC) contient l’adresse de l’instruction en cours.", "प्रोग्राम काउंटर (PC) में मौजूदा निर्देश का पता होता है।", "程式計數器（PC）存放目前指令的位址。", "程序计数器（PC）存放当前指令的地址。"],
  Address: ["Endereço", "Adresse", "पता", "位址", "地址"],
  "Show assembly": ["Mostrar assembly", "Afficher l’assembleur", "असेंबली दिखाएँ", "顯示組合語言", "显示汇编"],
  "Show meaning": ["Mostrar significado", "Afficher le sens", "मतलब दिखाएँ", "顯示含義", "显示含义"],
  "Replay from reset to PC {n}": ["Repetir do início até o PC {n}", "Rejouer du début jusqu’au PC {n}", "शुरू से PC {n} तक चलाएँ", "從頭重播到 PC {n}", "从头重放到 PC {n}"],
  "Total in memory {n}": ["Total na memória: {n}", "Total en mémoire : {n}", "मेमोरी में योग {n}", "記憶體中的總和 {n}", "内存中的总和 {n}"],
  "Step changes {reg} from {from} to {to}": ["O próximo passo muda {reg} de {from} para {to}", "La prochaine étape fait passer {reg} de {from} à {to}", "अगला कदम {reg} को {from} से {to} करेगा", "下一步會把 {reg} 從 {from} 改為 {to}", "下一步会把 {reg} 从 {from} 改为 {to}"],
  "On Step · {change}": ["No próximo passo · {change}", "À la prochaine étape · {change}", "अगले कदम पर · {change}", "下一步 · {change}", "下一步 · {change}"],
  "The registers have no wire for saving a result.": ["Os registradores não têm fio para salvar um resultado.", "Aucun fil ne permet aux registres d’enregistrer un résultat.", "नतीजा सहेजने के लिए रजिस्टर में कोई तार नहीं है।", "暫存器沒有用來儲存結果的導線。", "寄存器没有用来保存结果的导线。"],
  Values: ["Valores", "Valeurs", "मान", "數值", "数值"],
  Watches: ["Observados", "Valeurs suivies", "नज़र में", "監看", "监视"],
  Now: ["Agora", "Actuel", "अभी", "目前", "当前"],
  Counter: ["Contador", "Compteur", "काउंटर", "計數", "计数"],
  Total: ["Total", "Total", "योग", "總和", "总和"],
  Copy: ["Cópia", "Copie", "कॉपी", "副本", "副本"],
  "Inspect RAM": ["Inspecionar RAM", "Inspecter la RAM", "RAM देखें", "檢視 RAM", "查看 RAM"],
  "Explore and edit wiring": ["Explorar e editar a fiação", "Explorer et modifier le câblage", "वायरिंग देखें और बदलें", "探索與編輯接線", "探索与编辑接线"],
  "Replay cycles": ["Repetir ciclos", "Rejouer des cycles", "साइकल फिर चलाएँ", "重播週期", "重放周期"],
  "Chip outputs": ["Saídas dos chips", "Sorties des puces", "चिप के आउटपुट", "晶片輸出", "芯片输出"],
  "Open {name}": ["Abrir {name}", "Ouvrir {name}", "{name} खोलें", "開啟 {name}", "打开 {name}"],
  "32-bit MIPS subset · No delay slot": ["Subconjunto MIPS de 32 bits · Sem delay slot", "Sous-ensemble MIPS 32 bits · Sans delay slot", "32-बिट MIPS उपसमूह · बिना डिले स्लॉट", "32 位元 MIPS 子集 · 無延遲槽", "32 位 MIPS 子集 · 无延迟槽"],
  // Star Catch
  "You won!": ["Você venceu!", "Gagné !", "आप जीत गए!", "你贏了！", "你赢了！"],
  "Game over": ["Fim de jogo", "Partie terminée", "गेम ख़त्म", "遊戲結束", "游戏结束"],
  "Star Catch": ["Star Catch", "Star Catch", "Star Catch", "Star Catch", "Star Catch"],
  "{n} / 5 caught": ["{n} / 5 pegas", "{n} / 5 attrapées", "{n} / 5 पकड़े", "接住 {n} / 5", "接住 {n} / 5"],
  "{n} lives": ["vidas: {n}", "vies : {n}", "जान: {n}", "剩餘 {n} 命", "剩余 {n} 命"],
  "Move left": ["Mover para a esquerda", "Aller à gauche", "बाएँ जाएँ", "向左移動", "向左移动"],
  "Move right": ["Mover para a direita", "Aller à droite", "दाएँ जाएँ", "向右移動", "向右移动"],
  Pause: ["Pausar", "Pause", "रोकें", "暫停", "暂停"],
  Play: ["Jogar", "Jouer", "खेलें", "開始", "开始"],
  "Rewind to try a different move, or restart the game.": ["Volte para tentar outra jogada ou recomece o jogo.", "Revenez en arrière pour tenter un autre coup, ou recommencez.", "दूसरी चाल के लिए पीछे जाएँ या गेम फिर शुरू करें।", "倒回去試另一種走法，或重新開始遊戲。", "倒回去试另一种走法，或重新开始游戏。"],
  "Catch five stars with ← and →. Pause to move one frame at a time or inspect any pixel.": [
    "Pegue cinco estrelas com ← e →. Pause para avançar um quadro por vez ou inspecionar qualquer pixel.",
    "Attrapez cinq étoiles avec ← et →. Mettez en pause pour avancer image par image ou inspecter un pixel.",
    "← और → से पाँच तारे पकड़ें। एक-एक फ़्रेम चलाने या कोई पिक्सेल देखने के लिए रोकें।",
    "用 ← 和 → 接住五顆星。暫停後可逐格前進，或查看任何像素。",
    "用 ← 和 → 接住五颗星。暂停后可逐帧前进，或查看任何像素。",
  ],
  Rewind: ["Voltar", "Reculer", "पीछे", "倒回", "倒回"],
  "Frame {n}": ["Quadro {n}", "Image {n}", "फ़्रेम {n}", "第 {n} 格", "第 {n} 帧"],
  "Inspect bne $2, $3 at PC {n}": ["Inspecionar bne $2, $3 no PC {n}", "Inspecter bne $2, $3 au PC {n}", "PC {n} पर bne $2, $3 देखें", "檢視 PC {n} 的 bne $2, $3", "查看 PC {n} 的 bne $2, $3"],
  Miss: ["Errou", "Raté", "चूका", "漏接", "漏接"],
  Catch: ["Pegou", "Attrapée", "पकड़ा", "接住", "接住"],
  "Ship {a} · star {b}": ["Nave {a} · estrela {b}", "Vaisseau {a} · étoile {b}", "यान {a} · तारा {b}", "飛船 {a} · 星星 {b}", "飞船 {a} · 星星 {b}"],
  "Retry the last move": ["Refazer a última jogada", "Rejouer le dernier coup", "पिछली चाल फिर चलें", "重試上一步", "重试上一步"],
  "Frame interrupt · cycle {n}": ["Interrupção de quadro · ciclo {n}", "Interruption d’image · cycle {n}", "फ़्रेम इंटरप्ट · साइकल {n}", "畫面中斷 · 週期 {n}", "帧中断 · 周期 {n}"],
  "Keyboard · {key}": ["Teclado · {key}", "Clavier · {key}", "कीबोर्ड · {key}", "鍵盤 · {key}", "键盘 · {key}"],
  Still: ["Parado", "Immobile", "स्थिर", "不動", "不动"],
  Left: ["Esquerda", "Gauche", "बाएँ", "左", "左"],
  Right: ["Direita", "Droite", "दाएँ", "右", "右"],
  "Game replay": ["Replay do jogo", "Relecture de la partie", "गेम रीप्ले", "遊戲重播", "游戏重放"],
  "Frame history": ["Histórico de quadros", "Historique des images", "फ़्रेम इतिहास", "畫面記錄", "帧历史"],
  "Play or step to record up to 16 frames.": ["Jogue ou avance para gravar até 16 quadros.", "Jouez ou avancez pour enregistrer jusqu’à 16 images.", "16 फ़्रेम तक दर्ज करने के लिए खेलें या कदम बढ़ाएँ।", "開始或單步執行，最多記錄 16 格。", "开始或单步执行，最多记录 16 帧。"],
  "Select a frame to rewind. Your next move replaces later frames.": ["Selecione um quadro para voltar. Sua próxima jogada substitui os quadros seguintes.", "Choisissez une image pour y revenir. Votre prochain coup remplace les suivantes.", "पीछे जाने के लिए फ़्रेम चुनें। अगली चाल बाद के फ़्रेम बदल देगी।", "選擇一格倒回。你的下一步會取代之後的畫面。", "选择一帧倒回。你的下一步会取代之后的画面。"],
  "Replay frame {n}": ["Repetir quadro {n}", "Rejouer l’image {n}", "फ़्रेम {n} फिर चलाएँ", "重播第 {n} 格", "重放第 {n} 帧"],
} satisfies Record<string, readonly [string, string, string, string, string]>;

export type LabKey = keyof typeof labCopy;
const order: readonly Locale[] = ["pt", "fr", "hi", "zh-TW", "zh-CN"];
const template = (locale: Locale, key: LabKey) =>
  locale === "en" ? key : labCopy[key][order.indexOf(locale)]!;

export function labText(locale: Locale, key: LabKey, vars: Record<string, LabValue> = {}) {
  return template(locale, key).replace(/\{(\w+)\}/g, (slot, name) => {
    const value = vars[name];
    return value == null ? slot : typeof value === "string" ? exact(locale, value) : String(value);
  });
}

type LabValue = string | number | null | undefined;
const isKey = (text: string): text is LabKey => Object.hasOwn(labCopy, text);
const exact = (locale: Locale, text: string) => (isKey(text) ? template(locale, text) : text);

/** Sentences with slots, longest first, so "Set {a} to {b}." is tried before "Set {a} to {b}". */
const patterns = (Object.keys(labCopyMore) as LabKey[])
  .filter((key) => /\{\w+\}/.test(key) && /[A-Za-z]{2}/.test(key.replace(/\{\w+\}/g, "")))
  .sort((a, b) => b.length - a.length)
  .map((key) => ({
    key,
    names: [...key.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!),
    match: new RegExp("^" + key.split(/\{\w+\}/).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)") + "$"),
  }));

/** Text that a simulator or sample program wrote in English. Unknown text comes back unchanged. */
export function labData(locale: Locale, text: string): string {
  if (locale === "en") return text;
  if (isKey(text)) return template(locale, text);
  for (const { key, names, match } of patterns) {
    const found = match.exec(text);
    if (found) return labText(locale, key, Object.fromEntries(names.map((name, i) => [name, found[i + 1]!])));
  }
  return text;
}

/** `t` gives a string, `data` translates generated text and `rich` puts elements into the slots. */
export function useLabText() {
  const locale = useStore(editor, (s) => s.locale);
  const t = (key: LabKey, vars?: Record<string, LabValue>) => labText(locale, key, vars);
  return {
    locale,
    t,
    /** The same as `t`, for components where `t` is the clock cycle. */
    say: t,
    data: <T,>(value: T) => (typeof value === "string" ? labData(locale, value) : value),
    rich: (key: LabKey, vars: Record<string, ReactNode>) =>
      template(locale, key)
        .split(/\{(\w+)\}/)
        .map((piece, i) => <Fragment key={i}>{i % 2 ? vars[piece] : piece}</Fragment>),
  };
}
