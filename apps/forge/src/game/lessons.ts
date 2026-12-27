import type { Text } from "../i18n";
import { translated } from "./lessonTranslations";

/** Two layers of explanation per level: a plain, exact one anyone can follow, and one that would hold up in a university lecture. */
export interface Lesson {
  simple: Text;
  deeper: Text;
}

export const LESSONS: Record<string, Lesson> = {
  wire: {
    simple: {
      en: "A wire carries one signal: 1 (on) or 0 (off). Both ends always hold the same value.",
      pt: "Um fio carrega um sinal: 1 (ligado) ou 0 (desligado). As duas pontas têm sempre o mesmo valor.",
      fr: "Un fil transporte un signal : 1 veut dire « allumé », 0 veut dire « éteint ». Ce qui entre d’un côté ressort de l’autre.",
      hi: "तार एक सिग्नल ले जाता है: 1 का मतलब 'चालू', 0 का मतलब 'बंद'। जो एक सिरे में जाता है, वही दूसरे सिरे से निकलता है।",
      "zh-TW": "導線傳送訊號：1 代表「開」，0 代表「關」。從一端進去的，就會從另一端出來。",
      "zh-CN": "导线传递信号：1 表示“开”，0 表示“关”。从一端进去什么，另一端就出来什么。",
    },
    deeper: {
      en: "Physically, 1 and 0 are voltage ranges (e.g. above 0.7·VDD vs below 0.3·VDD). The gap between them is the noise margin: it's why digital circuits stay correct even when analog voltages wobble. A wire also has resistance and capacitance, so in real chips long wires are slow — often slower than the gates themselves.",
      pt: "Fisicamente, 1 e 0 são faixas de tensão (ex.: acima de 0,7·VDD e abaixo de 0,3·VDD). O espaço entre elas é a margem de ruído: é por isso que circuitos digitais continuam corretos mesmo com a tensão oscilando. Um fio também tem resistência e capacitância, então em chips reais fios longos são lentos — muitas vezes mais lentos que as portas.",
      fr: "Physiquement, 1 et 0 sont des plages de tension (par ex. au-dessus de 0,7·VDD et en dessous de 0,3·VDD). L’écart entre les deux est la marge de bruit : c’est pour ça que les circuits numériques restent justes même quand les tensions analogiques fluctuent. Un fil a aussi une résistance et une capacité, donc dans les vraies puces, les longs fils sont lents — souvent plus lents que les portes elles-mêmes.",
      hi: "असल में 1 और 0 वोल्टेज की रेंज हैं (जैसे 0.7·VDD से ऊपर बनाम 0.3·VDD से नीचे)। इनके बीच के फ़ासले को नॉइज़ मार्जिन कहते हैं: इसी वजह से एनालॉग वोल्टेज डगमगाने पर भी डिजिटल सर्किट सही चलते हैं। तार में रेज़िस्टेंस और कैपेसिटेंस भी होते हैं, इसलिए असली चिप में लंबे तार धीमे होते हैं — अक्सर गेट्स से भी ज़्यादा धीमे।",
      "zh-TW": "在物理上，1 和 0 是電壓範圍（例如高於 0.7·VDD 與低於 0.3·VDD）。兩者之間的空隙叫做雜訊邊限：這就是為什麼類比電壓有點晃動時，數位電路仍然正確。導線也有電阻和電容，所以在真實晶片裡長導線很慢——常常比邏輯閘本身還慢。",
      "zh-CN": "在物理上，1 和 0 是电压范围（例如高于 0.7·VDD 和低于 0.3·VDD）。两者之间的空隙叫噪声容限：正因如此，即使模拟电压有些抖动，数字电路依然正确。导线也有电阻和电容，所以在真实芯片里，长导线很慢——常常比门本身还慢。",
    },
  },
  not: {
    simple: {
      en: "NAND · not both: the output is 0 only when both inputs are 1. Tie both inputs to the same signal and it inverts it (NOT).",
      pt: "NAND · não ambos: a saída é 0 só quando as duas entradas são 1. Ligue o mesmo sinal nas duas entradas e ela o inverte (NOT).",
      fr: "NAND · not both: the output is 0 only when both inputs are 1. Tie both inputs to the same signal and it inverts it (NOT).",
      hi: "NAND · not both: the output is 0 only when both inputs are 1. Tie both inputs to the same signal and it inverts it (NOT).",
      "zh-TW": "NAND · not both: the output is 0 only when both inputs are 1. Tie both inputs to the same signal and it inverts it (NOT).",
      "zh-CN": "NAND · not both: the output is 0 only when both inputs are 1. Tie both inputs to the same signal and it inverts it (NOT).",
    },
    deeper: {
      en: "NAND is functionally complete: every Boolean function can be built from it alone. In CMOS a 2-input NAND is 4 transistors (two PMOS in parallel pulling up, two NMOS in series pulling down). Gates are naturally inverting in CMOS, which is why NAND and NOR are cheaper than AND and OR.",
      pt: "NAND é funcionalmente completa: qualquer função booleana pode ser feita só com ela. Em CMOS uma NAND de 2 entradas tem 4 transistores (dois PMOS em paralelo puxando para cima, dois NMOS em série puxando para baixo). Portas CMOS são naturalmente inversoras, por isso NAND e NOR são mais baratas que AND e OR.",
      fr: "NAND est fonctionnellement complète : toute fonction booléenne peut être construite avec elle seule. En CMOS, une NAND à 2 entrées compte 4 transistors (deux PMOS en parallèle qui tirent vers le haut, deux NMOS en série qui tirent vers le bas). En CMOS, les portes sont naturellement inverseuses, c’est pourquoi NAND et NOR coûtent moins cher que AND et OR.",
      hi: "NAND फ़ंक्शनली कम्प्लीट है: हर बूलियन फ़ंक्शन सिर्फ़ इसी से बनाया जा सकता है। CMOS में 2-इनपुट NAND में 4 ट्रांज़िस्टर होते हैं (दो PMOS पैरेलल में ऊपर खींचते हैं, दो NMOS सीरीज़ में नीचे खींचते हैं)। CMOS में गेट्स स्वभाव से इन्वर्टिंग होते हैं, इसीलिए NAND और NOR, AND और OR से सस्ते पड़ते हैं।",
      "zh-TW": "NAND 閘具有功能完備性：任何布林函數都能只用它來實現。在 CMOS 中，2 輸入 NAND 閘用 4 個電晶體（兩個 PMOS 並聯上拉、兩個 NMOS 串聯下拉）。CMOS 閘天生就是反相的，所以 NAND 和 NOR 比 AND 和 OR 便宜。",
      "zh-CN": "NAND 具有功能完备性：任何布尔函数都能只用它来构建。在 CMOS 中，2 输入 NAND 门由 4 个晶体管组成（两个 PMOS 并联上拉，两个 NMOS 串联下拉）。CMOS 门天生是反相的，所以 NAND 和 NOR 比 AND 和 OR 更便宜。",
    },
  },
  and: {
    simple: {
      en: "AND · both: the output is 1 only when both inputs are 1.",
      pt: "AND · ambos: a saída é 1 só quando as duas entradas são 1.",
      fr: "AND · both: the output is 1 only when both inputs are 1.",
      hi: "AND · both: the output is 1 only when both inputs are 1.",
      "zh-TW": "AND · both: the output is 1 only when both inputs are 1.",
      "zh-CN": "AND · both: the output is 1 only when both inputs are 1.",
    },
    deeper: {
      en: "AND = NOT(NAND). That's 6 transistors versus NAND's 4 — the extra inverter is the price of a non-inverting gate. Real synthesis tools push inversions around ('bubble pushing') to avoid paying it.",
      pt: "AND = NÃO(NAND). São 6 transistores contra 4 da NAND — o inversor extra é o preço de uma porta não inversora. Ferramentas de síntese reais movem as inversões ('bubble pushing') para não pagar esse custo.",
      fr: "AND = NOT(NAND). Ça fait 6 transistors contre 4 pour la NAND — l’inverseur en plus est le prix d’une porte non inverseuse. Les vrais outils de synthèse déplacent les inversions (« bubble pushing ») pour éviter de le payer.",
      hi: "AND = NOT(NAND)। यानी NAND के 4 के मुक़ाबले 6 ट्रांज़िस्टर — एक्स्ट्रा इन्वर्टर नॉन-इन्वर्टिंग गेट की क़ीमत है। असली सिंथेसिस टूल यह क़ीमत बचाने के लिए इन्वर्ज़न को इधर-उधर खिसकाते हैं ('bubble pushing')।",
      "zh-TW": "AND = NOT(NAND)。這需要 6 個電晶體，NAND 只要 4 個——多出來的反相器就是非反相閘的代價。真正的合成工具會把反相移來移去（「bubble pushing」）來省下這筆成本。",
      "zh-CN": "AND = NOT(NAND)。它要 6 个晶体管，而 NAND 只要 4 个——多出来的反相器就是非反相门的代价。真正的综合工具会把反相挪来挪去（“气泡推移”，bubble pushing）来省下这笔开销。",
    },
  },
  or: {
    simple: {
      en: "OR · either: the output is 1 when at least one input is 1.",
      pt: "OR · qualquer um: a saída é 1 quando pelo menos uma entrada é 1.",
      fr: "OR · either: the output is 1 when at least one input is 1.",
      hi: "OR · either: the output is 1 when at least one input is 1.",
      "zh-TW": "OR · either: the output is 1 when at least one input is 1.",
      "zh-CN": "OR · either: the output is 1 when at least one input is 1.",
    },
    deeper: {
      en: "De Morgan's laws: (A·B)' = A' + B' and (A + B)' = A'·B'. So A + B = (A'·B')' = NAND(A', B'). De Morgan lets you trade AND for OR by inverting inputs and outputs — the backbone of logic optimisation.",
      pt: "Leis de De Morgan: (A·B)' = A' + B' e (A + B)' = A'·B'. Logo A + B = (A'·B')' = NAND(A', B'). De Morgan permite trocar E por OU invertendo entradas e saídas — a base da otimização lógica.",
      fr: "Lois de De Morgan : (A·B)' = A' + B' et (A + B)' = A'·B'. Donc A + B = (A'·B')' = NAND(A', B'). De Morgan permet d’échanger ET contre OU en inversant les entrées et les sorties — c’est la colonne vertébrale de l’optimisation logique.",
      hi: "डी मॉर्गन के नियम: (A·B)' = A' + B' और (A + B)' = A'·B'। तो A + B = (A'·B')' = NAND(A', B')। डी मॉर्गन से तुम इनपुट और आउटपुट उल्टा करके AND को OR से बदल सकते हो — यही लॉजिक ऑप्टिमाइज़ेशन की रीढ़ है।",
      "zh-TW": "笛摩根定律：(A·B)' = A' + B'，(A + B)' = A'·B'。所以 A + B = (A'·B')' = NAND(A', B')。笛摩根定律讓你只要把輸入和輸出反相，就能用 AND 換 OR——這是邏輯最佳化的骨幹。",
      "zh-CN": "德摩根定律：(A·B)' = A' + B'，(A + B)' = A'·B'。所以 A + B = (A'·B')' = NAND(A', B')。德摩根定律让你只要把输入和输出取反，就能用 AND 换 OR——这是逻辑优化的基石。",
    },
  },
  xor: {
    simple: {
      en: "XOR · different: the output is 1 when exactly one input is 1. It is the sum bit of binary addition.",
      pt: "XOR · diferente: a saída é 1 quando exatamente uma entrada é 1. É o bit de soma da adição binária.",
      fr: "XOR demande « est-ce qu’ils sont différents ? ». Il vaut 1 quand exactement une entrée est allumée. C’est comme ça que les ordinateurs additionnent.",
      hi: "XOR पूछता है 'क्या ये अलग हैं?'। जब ठीक एक इनपुट चालू हो, तब यह 1 होता है। कंप्यूटर इसी से जोड़ते हैं।",
      "zh-TW": "XOR 閘問的是「這兩個不一樣嗎？」。剛好只有一個輸入是開的時候，它就是 1。電腦就是這樣做加法的。",
      "zh-CN": "异或门（XOR）问的是“这两个不一样吗？”。恰好只有一个输入为开时，它输出 1。计算机就是这样做加法的。",
    },
    deeper: {
      en: "The classic 4-NAND XOR shares the middle gate: N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N)). XOR is linear over GF(2), which is why it's everywhere: adders, parity, CRCs, cryptography and GPU hashing.",
      pt: "O XOR clássico com 4 NANDs compartilha a porta do meio: N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N)). XOR é linear em GF(2), por isso está em todo lugar: somadores, paridade, CRC, criptografia e hashing em GPUs.",
      fr: "Le XOR classique à 4 NAND partage la porte du milieu : N = NAND(A,B) ; Y = NAND(NAND(A,N), NAND(B,N)). XOR est linéaire sur GF(2), c’est pourquoi on le trouve partout : additionneurs, parité, CRC, cryptographie et hachage sur GPU.",
      hi: "क्लासिक 4-NAND वाला XOR बीच वाले गेट को साझा करता है: N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N))। XOR, GF(2) पर लीनियर है, इसलिए यह हर जगह है: ऐडर, पैरिटी, CRC, क्रिप्टोग्राफ़ी और GPU हैशिंग।",
      "zh-TW": "經典的 4 個 NAND 的 XOR 會共用中間那個閘：N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N))。XOR 在 GF(2) 上是線性的，所以它無所不在：加法器、同位檢查、CRC、密碼學和 GPU 雜湊。",
      "zh-CN": "经典的 4 个 NAND 构成的 XOR 会共用中间那个门：N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N))。XOR 在 GF(2) 上是线性的，所以它无处不在：加法器、奇偶校验、CRC、密码学和 GPU 哈希。",
    },
  },
  mux: {
    simple: {
      en: "A multiplexer (chooser) passes one input to the output: S = 0 selects A, S = 1 selects B.",
      pt: "Um multiplexador (seletor) passa uma das entradas para a saída: S = 0 escolhe A, S = 1 escolhe B.",
      fr: "A multiplexer (chooser) passes one input to the output: S = 0 selects A, S = 1 selects B.",
      hi: "A multiplexer (chooser) passes one input to the output: S = 0 selects A, S = 1 selects B.",
      "zh-TW": "A multiplexer (chooser) passes one input to the output: S = 0 selects A, S = 1 selects B.",
      "zh-CN": "A multiplexer (chooser) passes one input to the output: S = 0 selects A, S = 1 selects B.",
    },
    deeper: {
      en: "Y = A·S' + B·S. Any function of n variables can be built from one 2ⁿ:1 mux by putting the truth table on its data inputs — which is exactly how FPGA lookup tables (LUTs) work.",
      pt: "Y = A·S' + B·S. Qualquer função de n variáveis pode ser feita com um mux 2ⁿ:1 colocando a tabela verdade nas entradas de dados — é exatamente assim que as LUTs de FPGAs funcionam.",
      fr: "Y = A·S' + B·S. Toute fonction de n variables peut être construite avec un seul mux 2ⁿ:1 en plaçant sa table de vérité sur les entrées de données — c’est exactement comme ça que fonctionnent les tables de correspondance (LUT) des FPGA.",
      hi: "Y = A·S' + B·S। n वेरिएबल का कोई भी फ़ंक्शन एक 2ⁿ:1 मल्टीप्लेक्सर से बनाया जा सकता है, बस उसके डेटा इनपुट पर ट्रुथ टेबल रख दो — FPGA की लुकअप टेबल (LUT) ठीक इसी तरह काम करती हैं।",
      "zh-TW": "Y = A·S' + B·S。任何 n 個變數的函數，都能用一個 2ⁿ:1 多工器做出來：把真值表放在它的資料輸入上——FPGA 的查找表（LUT）正是這樣運作的。",
      "zh-CN": "Y = A·S' + B·S。任何 n 变量函数都能用一个 2ⁿ:1 多路选择器实现：把真值表放到它的数据输入上——FPGA 的查找表（LUT）正是这样工作的。",
    },
  },
  half: {
    simple: {
      en: "In binary, 1 + 1 = 10. The right digit (sum) is XOR, and the carry is AND.",
      pt: "Em binário, 1 + 1 = 10. O dígito da direita (soma) é XOR, e o vai-um é AND.",
      fr: "En binaire, 1 + 1 = 10. Le chiffre de droite (la somme) est un XOR, et la retenue est un AND.",
      hi: "बाइनरी में 1 + 1 = 10। दाईं ओर का अंक (योग) XOR है, और कैरी AND है।",
      "zh-TW": "在二進位中，1 + 1 = 10。右邊的位數（和）是 XOR，進位是 AND。",
      "zh-CN": "在二进制中，1 + 1 = 10。右边那一位（和）是 XOR，进位是 AND。",
    },
    deeper: {
      en: "S = A ⊕ B, C = A·B. A NAND-only half adder takes 5 gates by reusing the XOR's first NAND (NAND(A,B)) and inverting it to get the carry.",
      pt: "S = A ⊕ B, C = A·B. Um meio somador só com NANDs usa 5 portas reaproveitando a primeira NAND do XOR (NAND(A,B)) e invertendo-a para obter o vai-um.",
      fr: "S = A ⊕ B, C = A·B. Un demi-additionneur uniquement en NAND utilise 5 portes : il réutilise la première NAND du XOR (NAND(A,B)) et l’inverse pour obtenir la retenue.",
      hi: "S = A ⊕ B, C = A·B। सिर्फ़ NAND से बना हाफ ऐडर 5 गेट लेता है: XOR का पहला NAND (NAND(A,B)) दोबारा इस्तेमाल करो और उसे उल्टा करके कैरी पाओ।",
      "zh-TW": "S = A ⊕ B，C = A·B。只用 NAND 的半加法器需要 5 個閘：重複利用 XOR 的第一個 NAND（NAND(A,B)），再把它反相就得到進位。",
      "zh-CN": "S = A ⊕ B，C = A·B。只用 NAND 的半加器需要 5 个门：复用 XOR 的第一个 NAND（NAND(A,B)），再把它取反就得到进位。",
    },
  },
  full: {
    simple: {
      en: "Adding big numbers works column by column, just like on paper. Each column adds two digits plus the carry from the right.",
      pt: "Somar números grandes funciona coluna por coluna, igual no papel. Cada coluna soma dois dígitos mais o vai-um da direita.",
      fr: "Additionner de grands nombres se fait colonne par colonne, comme sur papier. Chaque colonne additionne deux chiffres plus la retenue venue de la droite.",
      hi: "बड़ी संख्याएँ कॉलम-दर-कॉलम जुड़ती हैं, बिल्कुल काग़ज़ पर जोड़ने की तरह। हर कॉलम दो अंक और दाईं ओर से आया कैरी जोड़ता है।",
      "zh-TW": "大數字的加法是一欄一欄做的，就像在紙上算一樣。每一欄把兩個位數加上右邊傳來的進位。",
      "zh-CN": "大数相加是一列一列算的，就像在纸上算一样。每一列把两个数位加上右边传来的进位。",
    },
    deeper: {
      en: "S = A ⊕ B ⊕ Cin, Cout = majority(A, B, Cin) = A·B + Cin·(A ⊕ B). Open the truth table on your circuit — the K-map shows the carry is exactly the majority function.",
      pt: "S = A ⊕ B ⊕ Cin, Cout = maioria(A, B, Cin) = A·B + Cin·(A ⊕ B). Abra a tabela verdade do seu circuito — o mapa de Karnaugh mostra que o vai-um é exatamente a função maioria.",
      fr: "S = A ⊕ B ⊕ Cin, Cout = majorité(A, B, Cin) = A·B + Cin·(A ⊕ B). Ouvre la table de vérité de ton circuit — la table de Karnaugh montre que la retenue est exactement la fonction majorité.",
      hi: "S = A ⊕ B ⊕ Cin, Cout = majority(A, B, Cin) = A·B + Cin·(A ⊕ B)। अपने सर्किट की ट्रुथ टेबल खोलो — K-map दिखाता है कि कैरी ठीक-ठीक मेजॉरिटी (बहुमत) फ़ंक्शन है।",
      "zh-TW": "S = A ⊕ B ⊕ Cin，Cout = majority(A, B, Cin) = A·B + Cin·(A ⊕ B)。打開你電路的真值表——卡諾圖會顯示進位正好就是多數決函數。",
      "zh-CN": "S = A ⊕ B ⊕ Cin，Cout = majority(A, B, Cin) = A·B + Cin·(A ⊕ B)。打开你电路的真值表——卡诺图显示进位恰好就是多数表决函数。",
    },
  },
  adder4: {
    simple: {
      en: "Chain four full adders and the carry ripples from each column to the next. That chain sets the adder's delay.",
      pt: "Encadeie quatro somadores completos e o vai-um se propaga de cada coluna para a próxima. Essa cadeia define o atraso do somador.",
      fr: "Chain four full adders and the carry ripples from each column to the next. That chain sets the adder's delay.",
      hi: "Chain four full adders and the carry ripples from each column to the next. That chain sets the adder's delay.",
      "zh-TW": "Chain four full adders and the carry ripples from each column to the next. That chain sets the adder's delay.",
      "zh-CN": "Chain four full adders and the carry ripples from each column to the next. That chain sets the adder's delay.",
    },
    deeper: {
      en: "A ripple-carry adder's delay grows linearly with width: the carry crosses every bit. Turn on slow motion (M) and watch it. Real CPUs and GPUs use carry-lookahead or prefix adders (Kogge–Stone) to get logarithmic delay at the cost of more gates.",
      pt: "O atraso de um somador ripple-carry cresce linearmente com a largura: o vai-um atravessa todos os bits. Ligue a câmera lenta (M) e veja. CPUs e GPUs reais usam somadores carry-lookahead ou de prefixo (Kogge–Stone) para atraso logarítmico, ao custo de mais portas.",
      fr: "Le délai d’un additionneur à propagation de retenue (ripple-carry) croît linéairement avec la largeur : la retenue traverse chaque bit. Active le ralenti (M) et regarde. Les vrais CPU et GPU utilisent des additionneurs à anticipation de retenue (carry-lookahead) ou à préfixes (Kogge–Stone) pour obtenir un délai logarithmique, au prix de portes supplémentaires.",
      hi: "रिपल-कैरी ऐडर की देरी चौड़ाई के साथ रैखिक रूप से बढ़ती है: कैरी हर बिट से गुज़रता है। स्लो मोशन (M) चालू करके देखो। असली CPU और GPU ज़्यादा गेट्स की क़ीमत पर लॉगरिदमिक देरी पाने के लिए कैरी-लुकअहेड या प्रीफ़िक्स ऐडर (Kogge–Stone) इस्तेमाल करते हैं।",
      "zh-TW": "漣波進位加法器的延遲會隨寬度線性增加：進位必須經過每一個位元。打開慢動作（M）看看。真正的 CPU 和 GPU 用前瞻進位或前綴加法器（Kogge–Stone），以更多閘換取對數級的延遲。",
      "zh-CN": "行波进位加法器的延迟随位宽线性增长：进位必须穿过每一位。打开慢动作（M）看看吧。真正的 CPU 和 GPU 使用超前进位或前缀加法器（Kogge–Stone），用更多的门换来对数级的延迟。",
    },
  },
  latch: {
    simple: {
      en: "Two gates that feed each other form a loop that holds a value. That loop is 1 bit of memory.",
      pt: "Duas portas que alimentam uma à outra formam um laço que guarda um valor. Esse laço é 1 bit de memória.",
      fr: "Two gates that feed each other form a loop that holds a value. That loop is 1 bit of memory.",
      hi: "Two gates that feed each other form a loop that holds a value. That loop is 1 bit of memory.",
      "zh-TW": "Two gates that feed each other form a loop that holds a value. That loop is 1 bit of memory.",
      "zh-CN": "Two gates that feed each other form a loop that holds a value. That loop is 1 bit of memory.",
    },
    deeper: {
      en: "The cross-coupled pair is bistable: two stable states and one unstable one. If S and R release at the same instant the latch can go metastable — balanced between 0 and 1 for an unbounded time. It's why asynchronous inputs need synchroniser flip-flops.",
      pt: "O par acoplado é biestável: dois estados estáveis e um instável. Se S e R soltarem no mesmo instante o latch pode ficar metaestável — equilibrado entre 0 e 1 por tempo indefinido. É por isso que entradas assíncronas precisam de flip-flops sincronizadores.",
      fr: "La paire croisée est bistable : deux états stables et un instable. Si S et R sont relâchés au même instant, le verrou peut devenir métastable — en équilibre entre 0 et 1 pendant un temps illimité. C’est pour ça que les entrées asynchrones ont besoin de bascules de synchronisation.",
      hi: "क्रॉस-कपल्ड जोड़ी बाइस्टेबल होती है: दो स्थिर अवस्थाएँ और एक अस्थिर। अगर S और R एक ही पल में छोड़े जाएँ, तो लैच मेटास्टेबल हो सकता है — 0 और 1 के बीच अनिश्चित समय तक संतुलित। इसीलिए एसिंक्रोनस इनपुट को सिंक्रोनाइज़र फ्लिप-फ्लॉप की ज़रूरत होती है।",
      "zh-TW": "交叉耦合的這一對是雙穩態的：兩個穩定狀態和一個不穩定狀態。如果 S 和 R 在同一瞬間放開，閂鎖器可能進入亞穩態——在 0 和 1 之間平衡任意久。這就是非同步輸入需要同步器正反器的原因。",
      "zh-CN": "交叉耦合的这一对是双稳态的：有两个稳定状态和一个不稳定状态。如果 S 和 R 在同一瞬间释放，锁存器可能进入亚稳态——在 0 和 1 之间平衡任意长的时间。这就是异步输入需要同步器触发器的原因。",
    },
  },
  dlatch: {
    simple: {
      en: "A D latch is transparent while E = 1: Q follows D. When E goes to 0, Q keeps the last value.",
      pt: "Um latch D é transparente enquanto E = 1: Q segue D. Quando E vai a 0, Q guarda o último valor.",
      fr: "A D latch is transparent while E = 1: Q follows D. When E goes to 0, Q keeps the last value.",
      hi: "A D latch is transparent while E = 1: Q follows D. When E goes to 0, Q keeps the last value.",
      "zh-TW": "A D latch is transparent while E = 1: Q follows D. When E goes to 0, Q keeps the last value.",
      "zh-CN": "A D latch is transparent while E = 1: Q follows D. When E goes to 0, Q keeps the last value.",
    },
    deeper: {
      en: "Latches are level-sensitive ('transparent'). Building a pipeline from them is tricky because data can race through several stages during one enable pulse — the motivation for edge-triggered flip-flops.",
      pt: "Latches são sensíveis a nível ('transparentes'). Montar um pipeline com eles é difícil porque o dado pode atravessar vários estágios num único pulso de habilitação — a motivação para flip-flops sensíveis à borda.",
      fr: "Les verrous sont sensibles au niveau (« transparents »). Construire un pipeline avec eux est délicat, car les données peuvent traverser plusieurs étages pendant une seule impulsion d’activation — d’où l’intérêt des bascules déclenchées sur front.",
      hi: "लैच लेवल-सेंसिटिव ('ट्रांसपेरेंट') होते हैं। इनसे पाइपलाइन बनाना मुश्किल है क्योंकि एक ही enable पल्स के दौरान डेटा कई स्टेज पार कर सकता है — यही एज-ट्रिगर्ड फ्लिप-फ्लॉप की प्रेरणा है।",
      "zh-TW": "閂鎖器是位準觸發的（「透明」的）。用它們來做管線很棘手，因為在一次致能脈衝裡，資料可能一口氣衝過好幾級——這正是邊緣觸發正反器出現的動機。",
      "zh-CN": "锁存器是电平敏感的（“透明”的）。用它们搭流水线很棘手，因为在一次使能脉冲内，数据可能一口气冲过好几级——这正是引入边沿触发的触发器的动机。",
    },
  },
  flipflop: {
    simple: {
      en: "A flip-flop samples D only at the rising edge of the clock (0 → 1). That keeps every part of a computer in step.",
      pt: "Um flip-flop lê D só na borda de subida do clock (0 → 1). Isso mantém todas as partes de um computador no mesmo passo.",
      fr: "Une bascule n’écoute qu’au moment précis où l’horloge monte. C’est comme ça que toutes les parties d’un ordinateur restent au même rythme.",
      hi: "फ्लिप-फ्लॉप सिर्फ़ उसी पल सुनता है जब क्लॉक ऊपर जाती है। इसी तरह कंप्यूटर के सारे हिस्से एक ताल में चलते हैं।",
      "zh-TW": "正反器只在時脈上升的那一瞬間聽輸入。電腦的所有部分就是這樣保持同步的。",
      "zh-CN": "触发器只在时钟上升的那一瞬间听输入。计算机的各个部分就是这样保持步调一致的。",
    },
    deeper: {
      en: "Master–slave: the master is open while CLK=0, the slave while CLK=1, so data moves exactly once per rising edge. D must be stable for a setup time before the edge and a hold time after. Clock period ≥ clk→Q + critical path + setup — click 'Critical path' in the inspector to see yours.",
      pt: "Mestre–escravo: o mestre fica aberto com CLK=0, o escravo com CLK=1, então o dado anda exatamente uma vez por borda de subida. D precisa estar estável um tempo de setup antes da borda e um tempo de hold depois. Período do clock ≥ clk→Q + caminho crítico + setup — clique em 'Caminho crítico' no inspetor para ver o seu.",
      fr: "Maître–esclave : le maître est ouvert quand CLK=0, l’esclave quand CLK=1, donc les données avancent exactement une fois par front montant. D doit être stable pendant un temps de setup avant le front et un temps de hold après. Période d’horloge ≥ clk→Q + chemin critique + setup — clique sur « Chemin critique » dans l’inspecteur pour voir le tien.",
      hi: "मास्टर–स्लेव: CLK=0 पर मास्टर खुला रहता है, CLK=1 पर स्लेव, इसलिए हर राइज़िंग एज पर डेटा ठीक एक बार आगे बढ़ता है। D को एज से पहले एक सेटअप टाइम तक और बाद में एक होल्ड टाइम तक स्थिर रहना चाहिए। क्लॉक पीरियड ≥ clk→Q + क्रिटिकल पाथ + सेटअप — अपना देखने के लिए इंस्पेक्टर में 'क्रिटिकल पाथ' पर क्लिक करो।",
      "zh-TW": "主從式：CLK=0 時主級打開，CLK=1 時從級打開，所以資料在每個上升緣剛好前進一次。D 必須在邊緣之前穩定一段建立時間（setup），之後再穩定一段保持時間（hold）。時脈週期 ≥ clk→Q + 關鍵路徑 + setup——在檢視器中點「關鍵路徑」就能看到你的。",
      "zh-CN": "主从结构：CLK=0 时主锁存器打开，CLK=1 时从锁存器打开，所以数据在每个上升沿恰好前进一次。D 必须在时钟沿之前稳定一段建立时间（setup），之后再稳定一段保持时间（hold）。时钟周期 ≥ clk→Q + 关键路径 + setup——在检查器中点击“关键路径”就能看到你的电路的关键路径。",
    },
  },
  counter: {
    simple: {
      en: "Put memory and logic in a loop with a clock and you get a machine that moves through steps on its own.",
      pt: "Coloque memória e lógica em um laço com um clock e você tem uma máquina que avança por passos sozinha.",
      fr: "Mets de la mémoire et de la logique dans une boucle avec une horloge, et tu obtiens une machine qui avance d’étape en étape toute seule.",
      hi: "मेमोरी और लॉजिक को एक क्लॉक के साथ लूप में रखो, और तुम्हें एक ऐसी मशीन मिलती है जो खुद-ब-खुद एक-एक कदम आगे बढ़ती है।",
      "zh-TW": "把記憶體和邏輯接成迴路，再加上時脈，你就得到一台會自己一步步前進的機器。",
      "zh-CN": "把存储器和逻辑连成回路，再加上时钟，你就得到一台能自己一步步前进的机器。",
    },
    deeper: {
      en: "This is a finite-state machine: next_state = f(state, inputs), registered on each edge. Every processor is an FSM — a very big one. The program counter in a CPU and the raster scanner in a GPU are counters just like this.",
      pt: "Isto é uma máquina de estados finitos: próximo_estado = f(estado, entradas), registrado a cada borda. Todo processador é uma FSM — uma bem grande. O contador de programa de uma CPU e o varredor de uma GPU são contadores iguais a este.",
      fr: "C’est une machine à états finis : état_suivant = f(état, entrées), enregistré à chaque front. Tout processeur est une FSM — une très grande. Le compteur de programme d’un CPU et le balayage d’écran d’un GPU sont des compteurs exactement comme celui-ci.",
      hi: "यह एक फ़ाइनाइट-स्टेट मशीन है: next_state = f(state, inputs), जो हर एज पर रजिस्टर में दर्ज होता है। हर प्रोसेसर एक FSM है — बहुत बड़ी वाली। CPU का प्रोग्राम काउंटर और GPU का रास्टर स्कैनर बिल्कुल ऐसे ही काउंटर हैं।",
      "zh-TW": "這是有限狀態機：next_state = f(state, inputs)，在每個邊緣存進暫存器。每顆處理器都是 FSM——一個非常大的 FSM。CPU 的程式計數器和 GPU 的光柵掃描器，都是像這樣的計數器。",
      "zh-CN": "这是有限状态机：next_state = f(state, inputs)，在每个时钟沿存入寄存器。每个处理器都是一个 FSM——一个非常大的 FSM。CPU 里的程序计数器和 GPU 里的光栅扫描器，都是像这样的计数器。",
    },
  },
  checker: {
    simple: {
      en: "A screen is a grid of pixels. A shader is a tiny rule that decides each pixel's colour from where it is.",
      pt: "Uma tela é uma grade de pixels. Um shader é uma pequena regra que decide a cor de cada pixel a partir de onde ele está.",
      fr: "Un écran est une grille de pixels. Un shader est une petite règle qui décide de la couleur de chaque pixel selon sa position.",
      hi: "स्क्रीन पिक्सेलों की एक ग्रिड है। शेडर एक छोटा-सा नियम है जो हर पिक्सेल का रंग उसकी जगह के हिसाब से तय करता है।",
      "zh-TW": "螢幕是由像素組成的方格。著色器是一條小規則，根據每個像素的位置決定它的顏色。",
      "zh-CN": "屏幕是由像素组成的网格。着色器是一条小规则，根据每个像素所在的位置决定它的颜色。",
    },
    deeper: {
      en: "GPUs run the same shader on thousands of pixels in parallel (SIMT). Because each pixel's result depends only on its own (x, y), the work is 'embarrassingly parallel' — replicate the circuit and you get more pixels per clock.",
      pt: "GPUs rodam o mesmo shader em milhares de pixels em paralelo (SIMT). Como o resultado de cada pixel depende só do seu próprio (x, y), o trabalho é 'trivialmente paralelo' — replique o circuito e você ganha mais pixels por clock.",
      fr: "Les GPU exécutent le même shader sur des milliers de pixels en parallèle (SIMT). Comme le résultat de chaque pixel ne dépend que de ses propres (x, y), le travail est « trivialement parallèle » — duplique le circuit et tu obtiens plus de pixels par cycle d’horloge.",
      hi: "GPU एक ही शेडर को हज़ारों पिक्सेल पर एक साथ चलाते हैं (SIMT)। क्योंकि हर पिक्सेल का नतीजा सिर्फ़ उसके अपने (x, y) पर निर्भर है, यह काम 'embarrassingly parallel' है — सर्किट की कॉपी बनाओ और हर क्लॉक में ज़्यादा पिक्सेल पाओ।",
      "zh-TW": "GPU 會在成千上萬個像素上同時執行同一個著色器（SIMT）。因為每個像素的結果只取決於它自己的 (x, y)，這種工作是「易平行」的——把電路複製多份，每個時脈就能算出更多像素。",
      "zh-CN": "GPU 会在成千上万个像素上并行运行同一个着色器（SIMT）。因为每个像素的结果只取决于它自己的 (x, y)，这种工作是“易并行”的——把电路多复制几份，每个时钟就能算出更多像素。",
    },
  },
  blend: {
    simple: {
      en: "Halving a binary number shifts every bit one place right. It costs no gates, only wiring.",
      pt: "Dividir um número binário por dois desloca cada bit uma casa para a direita. Não custa portas, só fios.",
      fr: "Pour diviser un nombre binaire par deux, décale chaque chiffre d’un cran vers la droite — pas besoin de calcul, juste des fils.",
      hi: "बाइनरी संख्या को आधा करने के लिए हर अंक को एक जगह दाईं ओर खिसका दो — कोई गणित नहीं, बस तार।",
      "zh-TW": "要把二進位數字減半，只要把每個位數往右移一位——不用計算，只要導線。",
      "zh-CN": "要把一个二进制数减半，只要把每一位往右移一位——不用计算，只要导线。",
    },
    deeper: {
      en: "Shifts by a constant are free in hardware. Keeping the adder's carry as the new top bit avoids overflow: that's a 5-bit intermediate result. Real GPUs do colour blending in fixed point exactly like this, often with rounding (add 1 before shifting).",
      pt: "Deslocamentos por constante são de graça em hardware. Usar o vai-um do somador como novo bit mais alto evita overflow: é um resultado intermediário de 5 bits. GPUs reais fazem mistura de cores em ponto fixo assim, muitas vezes com arredondamento (soma 1 antes de deslocar).",
      fr: "Les décalages d’une quantité constante sont gratuits en matériel. Garder la retenue de l’additionneur comme nouveau bit de poids fort évite le dépassement : on obtient un résultat intermédiaire sur 5 bits. Les vrais GPU mélangent les couleurs en virgule fixe exactement comme ça, souvent avec un arrondi (ajouter 1 avant de décaler).",
      hi: "किसी स्थिर संख्या से शिफ़्ट करना हार्डवेयर में मुफ़्त है। ऐडर के कैरी को नया सबसे ऊपरी बिट बनाने से ओवरफ़्लो नहीं होता: यह 5-बिट का बीच का नतीजा है। असली GPU रंगों को फ़िक्स्ड-पॉइंट में ठीक इसी तरह मिलाते हैं, अक्सर राउंडिंग के साथ (शिफ़्ट से पहले 1 जोड़कर)।",
      "zh-TW": "以常數位移在硬體中是免費的。把加法器的進位當作新的最高位元可以避免溢位：這是一個 5 位元的中間結果。真正的 GPU 就是這樣用定點數混合顏色，常常還會四捨五入（位移前先加 1）。",
      "zh-CN": "按常数移位在硬件中是免费的。把加法器的进位作为新的最高位可以避免溢出：这是一个 5 位的中间结果。真正的 GPU 就是这样用定点数混合颜色的，还常常做舍入（移位前先加 1）。",
    },
  },
  alu: {
    simple: {
      en: "An ALU (arithmetic logic unit) computes every operation at once; OP selects which result comes out.",
      pt: "Uma ULA (unidade lógica e aritmética) calcula todas as operações ao mesmo tempo; OP escolhe qual resultado sai.",
      fr: "An ALU (arithmetic logic unit) computes every operation at once; OP selects which result comes out.",
      hi: "An ALU (arithmetic logic unit) computes every operation at once; OP selects which result comes out.",
      "zh-TW": "An ALU (arithmetic logic unit) computes every operation at once; OP selects which result comes out.",
      "zh-CN": "An ALU (arithmetic logic unit) computes every operation at once; OP selects which result comes out.",
    },
    deeper: {
      en: "Computing all results in parallel and selecting with a mux trades area for speed. Add a register file and a program counter, decode instructions into OP, and you have a CPU. Copy that datapath many times, share one instruction stream between the copies, and you have a GPU core.",
      pt: "Calcular todos os resultados em paralelo e escolher com um mux troca área por velocidade. Adicione um banco de registradores e um contador de programa, decodifique instruções em OP e você tem uma CPU. Copie esse datapath várias vezes, compartilhe um fluxo de instruções entre as cópias e você tem um núcleo de GPU.",
      fr: "Calculer tous les résultats en parallèle puis choisir avec un mux, c’est échanger de la surface contre de la vitesse. Ajoute un banc de registres et un compteur de programme, décode les instructions en OP, et tu as un CPU. Copie ce chemin de données de nombreuses fois, fais partager un seul flux d’instructions entre les copies, et tu as un cœur de GPU.",
      hi: "सारे नतीजे एक साथ निकालकर मल्टीप्लेक्सर से चुनना, जगह (area) देकर रफ़्तार ख़रीदना है। एक रजिस्टर फ़ाइल और प्रोग्राम काउंटर जोड़ो, इंस्ट्रक्शन को डिकोड करके OP बनाओ, और तुम्हारे पास CPU है। उस डेटापाथ की कई कॉपी बनाओ, सबके बीच एक ही इंस्ट्रक्शन स्ट्रीम बाँटो, और तुम्हारे पास एक GPU कोर है।",
      "zh-TW": "平行算出所有結果再用多工器挑選，是用面積換取速度。加上暫存器檔案和程式計數器，把指令解碼成 OP，你就有了一顆 CPU。把那條資料路徑複製很多份，讓所有副本共用同一道指令流，你就有了一個 GPU 核心。",
      "zh-CN": "并行算出所有结果再用多路选择器挑选，是用面积换速度。加上寄存器堆和程序计数器，把指令译码成 OP，你就有了一个 CPU。把这条数据通路复制很多份，让所有副本共享同一条指令流，你就有了一个 GPU 核心。",
    },
  },
  anotb: {
    simple: {
      en: "'A and not B' (A·B̄) is 1 only when A is 1 and B is 0: B blocks A.",
      pt: "'A e não B' (A·B̄) é 1 só quando A é 1 e B é 0: B bloqueia A.",
      fr: "'A and not B' (A·B̄) is 1 only when A is 1 and B is 0: B blocks A.",
      hi: "'A and not B' (A·B̄) is 1 only when A is 1 and B is 0: B blocks A.",
      "zh-TW": "'A and not B' (A·B̄) is 1 only when A is 1 and B is 0: B blocks A.",
      "zh-CN": "'A and not B' (A·B̄) is 1 only when A is 1 and B is 0: B blocks A.",
    },
    deeper: {
      en: "A·B̄ is called inhibition: B inhibits A. Every 2-input Boolean function is an OR of terms like this, one per row where the output is 1. This sum-of-products form turns any truth table into a circuit, mechanically.",
      pt: "A·B̄ é chamada de inibição: B inibe A. Toda função booleana de 2 entradas é um OU de termos assim, um por linha em que a saída é 1. Essa forma de soma de produtos transforma qualquer tabela verdade num circuito, de forma mecânica.",
      fr: "A·B̄ s’appelle une inhibition : B inhibe A. Toute fonction booléenne à 2 entrées est un OU de termes de ce genre, un par ligne où la sortie vaut 1. Cette forme « somme de produits » transforme mécaniquement n’importe quelle table de vérité en circuit.",
      hi: "A·B̄ को इनहिबिशन कहते हैं: B, A को रोकता है। हर 2-इनपुट बूलियन फ़ंक्शन ऐसे पदों का OR है, हर उस पंक्ति के लिए एक जहाँ आउटपुट 1 है। यह सम-ऑफ़-प्रोडक्ट्स रूप किसी भी ट्रुथ टेबल को यांत्रिक ढंग से सर्किट में बदल देता है।",
      "zh-TW": "A·B̄ 叫做「抑制」：B 抑制 A。任何 2 輸入的布林函數，都是這種項的 OR，輸出為 1 的每一列各一項。這種積之和的形式，能把任何真值表機械式地變成電路。",
      "zh-CN": "A·B̄ 叫做“禁止”：B 禁止 A。任何 2 输入的布尔函数，都是这种项的 OR，输出为 1 的每一行各一项。这种积之和的形式，能把任何真值表机械地变成电路。",
    },
  },
  gate: {
    simple: {
      en: "AND as an enable: one input carries the signal, the other decides whether it passes. Chips use this everywhere to switch signals on and off.",
      pt: "AND como habilitação (enable): uma entrada leva o sinal, a outra decide se ele passa. Chips usam isso em todo lugar para ligar e desligar sinais.",
      fr: "AND as an enable: one input carries the signal, the other decides whether it passes. Chips use this everywhere to switch signals on and off.",
      hi: "AND as an enable: one input carries the signal, the other decides whether it passes. Chips use this everywhere to switch signals on and off.",
      "zh-TW": "AND as an enable: one input carries the signal, the other decides whether it passes. Chips use this everywhere to switch signals on and off.",
      "zh-CN": "AND as an enable: one input carries the signal, the other decides whether it passes. Chips use this everywhere to switch signals on and off.",
    },
    deeper: {
      en: "Using AND to pass or block a signal is called gating. On an n-bit bus you AND every bit with the same enable. Doing it to a clock (clock gating) is one of the main ways chips save power.",
      pt: "Usar AND para deixar passar ou bloquear um sinal se chama gating. Num barramento de n bits, faz-se AND de cada bit com o mesmo habilitador. Fazer isso com o clock (clock gating) é uma das principais formas de os chips economizarem energia.",
      fr: "Utiliser AND pour laisser passer ou bloquer un signal s’appelle le « gating ». Sur un bus de n bits, on fait un ET de chaque bit avec le même signal d’activation. Le faire sur l’horloge (clock gating) est l’une des grandes façons dont les puces économisent l’énergie.",
      hi: "AND से किसी सिग्नल को जाने देना या रोकना गेटिंग कहलाता है। n-बिट बस में हर बिट को एक ही एनेबल के साथ AND करते हैं। क्लॉक के साथ ऐसा करना (क्लॉक गेटिंग) चिप्स की बिजली बचाने का एक मुख्य तरीक़ा है।",
      "zh-TW": "用 AND 讓訊號通過或擋住，叫做閘控（gating）。對 n 位元的匯流排，就把每個位元都和同一個致能訊號做 AND。對時脈這樣做（時脈閘控）是晶片省電的主要方法之一。",
      "zh-CN": "用 AND 让信号通过或挡住，叫做门控（gating）。对 n 位的总线，就把每一位都和同一个使能信号做 AND。对时钟这样做（时钟门控）是芯片省电的主要方法之一。",
    },
  },
  dec1: {
    simple: {
      en: "A decoder turns a number into one active line: exactly one output is 1, the one with that number.",
      pt: "Um decodificador transforma um número em uma linha ativa: exatamente uma saída é 1, a que tem aquele número.",
      fr: "Un décodeur transforme un nombre en pointeur : une seule sortie s’allume, celle qui porte ce numéro.",
      hi: "डिकोडर एक संख्या को पॉइंटर में बदल देता है: ठीक एक आउटपुट जलता है, उसी नंबर वाला।",
      "zh-TW": "解碼器把數字變成指標：剛好一個輸出會亮，就是那個編號的。",
      "zh-CN": "译码器把数字变成指针：刚好一个输出会亮，就是那个编号的。",
    },
    deeper: {
      en: "This output style is called one-hot: exactly one wire is 1. A 1-to-2 decoder is just a bit and its complement, but it's the building block of every bigger decoder and of memory addressing.",
      pt: "Esse estilo de saída se chama one-hot: exatamente um fio está em 1. Um decodificador 1 para 2 é só um bit e seu complemento, mas é a peça básica de todo decodificador maior e do endereçamento de memória.",
      fr: "Ce style de sortie s’appelle « one-hot » : un seul fil vaut 1. Un décodeur 1 vers 2 n’est qu’un bit et son complément, mais c’est la brique de base de tout décodeur plus grand et de l’adressage mémoire.",
      hi: "इस तरह के आउटपुट को वन-हॉट कहते हैं: ठीक एक तार 1 होता है। 1-से-2 डिकोडर बस एक बिट और उसका उल्टा है, पर यही हर बड़े डिकोडर और मेमोरी एड्रेसिंग की बुनियादी ईंट है।",
      "zh-TW": "這種輸出叫做 one-hot（獨熱）：剛好一條線是 1。1 對 2 解碼器只是一個位元和它的補數，但它是所有更大解碼器和記憶體定址的基本積木。",
      "zh-CN": "这种输出叫做独热码（one-hot）：刚好一条线是 1。1-2 译码器只是一个位和它的反码，但它是所有更大译码器和存储器寻址的基本积木。",
    },
  },
  dec2: {
    simple: {
      en: "Two bits can name four things. A 2-to-4 decoder sets exactly one of its four outputs to 1: the one you named.",
      pt: "Dois bits podem nomear quatro coisas. Um decodificador 2 para 4 põe em 1 exatamente uma das quatro saídas: a que você nomeou.",
      fr: "Two bits can name four things. A 2-to-4 decoder sets exactly one of its four outputs to 1: the one you named.",
      hi: "Two bits can name four things. A 2-to-4 decoder sets exactly one of its four outputs to 1: the one you named.",
      "zh-TW": "Two bits can name four things. A 2-to-4 decoder sets exactly one of its four outputs to 1: the one you named.",
      "zh-CN": "Two bits can name four things. A 2-to-4 decoder sets exactly one of its four outputs to 1: the one you named.",
    },
    deeper: {
      en: "An n-to-2ⁿ decoder makes every minterm of its inputs, so a decoder plus one OR gate can build any Boolean function. In a memory, the row decoder turns an address into one word line, choosing which row of cells to read.",
      pt: "Um decodificador n para 2ⁿ produz todos os mintermos das entradas, então um decodificador mais uma porta OR monta qualquer função booleana. Numa memória, o decodificador de linha transforma um endereço numa word line, escolhendo qual fileira de células ler.",
      fr: "Un décodeur n vers 2ⁿ produit tous les mintermes de ses entrées, donc un décodeur et une porte OR suffisent pour n’importe quelle fonction booléenne. Dans une mémoire, le décodeur de ligne transforme une adresse en une ligne de mot qui choisit la rangée de cellules à lire.",
      hi: "n-से-2ⁿ डिकोडर अपने इनपुट के हर मिनटर्म को बनाता है, इसलिए एक डिकोडर और एक OR गेट मिलकर कोई भी बूलियन फ़ंक्शन बना सकते हैं। मेमोरी में रो डिकोडर एड्रेस को एक वर्ड लाइन में बदलता है, जो चुनती है कि सेल की कौन-सी पंक्ति पढ़नी है।",
      "zh-TW": "n 對 2ⁿ 解碼器會產生輸入的每一個最小項，所以一個解碼器加一個 OR 閘就能做出任何布林函數。在記憶體裡，列解碼器把位址變成一條字線，選出要讀哪一列記憶單元。",
      "zh-CN": "n-2ⁿ 译码器会产生输入的每一个最小项，所以一个译码器加一个 OR 门就能做出任何布尔函数。在存储器里，行译码器把地址变成一条字线，选出要读哪一行存储单元。",
    },
  },
  norlatch: {
    simple: {
      en: "A loop of two gates can hold a value: each one keeps the other steady. That's the very first kind of memory.",
      pt: "Um laço de duas portas consegue guardar um valor: uma mantém a outra firme. Esse é o primeiro tipo de memória.",
      fr: "Une boucle de deux portes peut garder une valeur : chacune maintient l’autre en place. C’est la toute première forme de mémoire.",
      hi: "दो गेट का लूप एक मान थामे रख सकता है: हर गेट दूसरे को स्थिर रखता है। यही सबसे पहली तरह की याददाश्त है।",
      "zh-TW": "兩個閘接成的迴路能保存一個值：彼此撐住對方。這就是最早的一種記憶。",
      "zh-CN": "两个门接成的回路能保存一个值：彼此撑住对方。这就是最早的一种记忆。",
    },
    deeper: {
      en: "Cross-coupled NORs form a bistable circuit with two stable states, Q=1 and Q=0. S=R=1 is forbidden: it forces both outputs to 0, and releasing both at once can leave the loop undecided for a while (metastability).",
      pt: "NORs cruzadas formam um circuito biestável, com dois estados estáveis, Q=1 e Q=0. S=R=1 é proibido: força as duas saídas a 0, e soltar os dois ao mesmo tempo pode deixar o laço indeciso por um tempo (metaestabilidade).",
      fr: "Deux NOR croisées forment un circuit bistable, avec deux états stables, Q=1 et Q=0. S=R=1 est interdit : cela force les deux sorties à 0, et relâcher les deux en même temps peut laisser la boucle indécise un moment (métastabilité).",
      hi: "क्रॉस-जुड़े NOR एक बाइस्टेबल सर्किट बनाते हैं, जिसकी दो स्थिर अवस्थाएँ हैं, Q=1 और Q=0। S=R=1 मना है: यह दोनों आउटपुट को 0 कर देता है, और दोनों को एक साथ छोड़ने पर लूप कुछ देर अनिश्चित रह सकता है (मेटास्टेबिलिटी)।",
      "zh-TW": "交叉耦合的 NOR 形成雙穩態電路，有 Q=1 和 Q=0 兩個穩定狀態。S=R=1 是禁止的：它會把兩個輸出都壓成 0，而兩者同時放開時，迴路可能一段時間無法決定（亞穩態）。",
      "zh-CN": "交叉耦合的 NOR 形成双稳态电路，有 Q=1 和 Q=0 两个稳定状态。S=R=1 是禁止的：它会把两个输出都压成 0，而两者同时放开时，回路可能一段时间无法决定（亚稳态）。",
    },
  },
  reg1: {
    simple: {
      en: "A register bit loads a new value only when LD = 1. Otherwise it keeps its value, tick after tick.",
      pt: "Um bit de registrador só carrega um valor novo quando LD = 1. Senão, guarda seu valor, tique após tique.",
      fr: "Un bit de registre n’écoute que quand tu le lui demandes. Le reste du temps, il garde sa valeur, tic après tic.",
      hi: "रजिस्टर का बिट तभी सुनता है जब तुम कहो। बाक़ी समय वह टिक के बाद टिक अपना मान थामे रखता है।",
      "zh-TW": "暫存器的位元只在你叫它時才聽。其他時候，它一拍又一拍地保持原本的值。",
      "zh-CN": "寄存器的位只在你叫它时才听。其他时候，它一拍又一拍地保持原来的值。",
    },
    deeper: {
      en: "A load-enable register is a flip-flop behind a 2-to-1 mux that feeds back its own output. Put n of them side by side, sharing LD and CLK, and you have an n-bit register: the CPU's working memory.",
      pt: "Um registrador com habilitação de carga é um flip-flop atrás de um mux 2 para 1 que realimenta a própria saída. Coloque n deles lado a lado, dividindo LD e CLK, e você tem um registrador de n bits: a memória de trabalho da CPU.",
      fr: "Un registre avec validation de chargement, c’est une bascule derrière un mux 2 vers 1 qui reboucle sa propre sortie. Mets-en n côte à côte, avec LD et CLK partagés, et tu obtiens un registre de n bits : la mémoire de travail du processeur.",
      hi: "लोड-एनेबल रजिस्टर एक फ्लिप-फ्लॉप है जिसके आगे 2-से-1 मक्स उसका अपना आउटपुट वापस भेजता है। ऐसे n बिट अगल-बगल रखो, LD और CLK साझा करके, तो n-बिट रजिस्टर बन जाता है: CPU की काम वाली मेमोरी।",
      "zh-TW": "有載入致能的暫存器，就是一個正反器，前面有一個 2 對 1 多工器把自己的輸出接回來。把 n 個並排、共用 LD 和 CLK，就是 n 位元暫存器：CPU 的工作記憶。",
      "zh-CN": "带载入使能的寄存器，就是一个触发器，前面有一个 2 选 1 多路选择器把自己的输出接回来。把 n 个并排、共用 LD 和 CLK，就是 n 位寄存器：CPU 的工作存储。",
    },
  },
  toggle: {
    simple: {
      en: "A toggle inverts on every tick: 0, 1, 0, 1. It is bit 0 of every binary counter.",
      pt: "Um alternador inverte a cada tique: 0, 1, 0, 1. É o bit 0 de todo contador binário.",
      fr: "A toggle inverts on every tick: 0, 1, 0, 1. It is bit 0 of every binary counter.",
      hi: "A toggle inverts on every tick: 0, 1, 0, 1. It is bit 0 of every binary counter.",
      "zh-TW": "A toggle inverts on every tick: 0, 1, 0, 1. It is bit 0 of every binary counter.",
      "zh-CN": "A toggle inverts on every tick: 0, 1, 0, 1. It is bit 0 of every binary counter.",
    },
    deeper: {
      en: "This is a T flip-flop: D = Q̄. It halves the clock frequency, so a chain of them makes a ripple counter. Synchronous counters, where every bit shares one clock, are safer because all bits change at the same moment.",
      pt: "Isso é um flip-flop T: D = Q̄. Ele divide a frequência do clock por dois, então uma corrente deles forma um contador assíncrono. Contadores síncronos, em que todos os bits dividem um clock, são mais seguros porque todos os bits mudam no mesmo instante.",
      fr: "C’est une bascule T : D = Q̄. Elle divise la fréquence de l’horloge par deux, donc une chaîne de bascules fait un compteur asynchrone. Les compteurs synchrones, où tous les bits partagent une horloge, sont plus sûrs car tous les bits changent au même instant.",
      hi: "यह T फ्लिप-फ्लॉप है: D = Q̄। यह क्लॉक की फ़्रीक्वेंसी आधी कर देता है, इसलिए इनकी कड़ी से रिपल काउंटर बनता है। सिंक्रोनस काउंटर, जिनमें हर बिट एक ही क्लॉक साझा करता है, ज़्यादा सुरक्षित हैं क्योंकि सारे बिट एक ही पल में बदलते हैं।",
      "zh-TW": "這是 T 型正反器：D = Q̄。它把時脈頻率減半，所以串起來就是漣波計數器。同步計數器的每個位元共用同一個時脈，更安全，因為所有位元在同一瞬間改變。",
      "zh-CN": "这是 T 触发器：D = Q̄。它把时钟频率减半，所以串起来就是异步（行波）计数器。同步计数器的每一位共用同一个时钟，更安全，因为所有位在同一瞬间改变。",
    },
  },
  chipit: {
    simple: {
      en: "A chip is a circuit with a lid. Inside are exactly the same gates; outside it is one tidy part with pins, named after what it makes.",
      pt: "Um chip é um circuito com tampa. Dentro estão exatamente as mesmas portas; por fora é uma peça arrumada com pinos, com o nome do que ela produz.",
      fr: "A chip is a circuit with a lid. Inside are exactly the same gates; outside it is one tidy part with pins, named after what it makes.",
      hi: "A chip is a circuit with a lid. Inside are exactly the same gates; outside it is one tidy part with pins, named after what it makes.",
      "zh-TW": "A chip is a circuit with a lid. Inside are exactly the same gates; outside it is one tidy part with pins, named after what it makes.",
      "zh-CN": "A chip is a circuit with a lid. Inside are exactly the same gates; outside it is one tidy part with pins, named after what it makes.",
    },
    deeper: {
      en: "Hierarchy is how every real chip is designed: a GPU with billions of transistors is a few blocks, each made of smaller blocks, down to standard cells. Each block hides its inside behind its pins, so you think about what it does, not how. Forge never hides it for good: double-click a chip to open it, still running.",
      pt: "Hierarquia é como todo chip real é projetado: uma GPU com bilhões de transistores são alguns blocos, cada um feito de blocos menores, até as células padrão. Cada bloco esconde o interior atrás dos pinos, então você pensa no que ele faz, não em como. O Forge nunca esconde de vez: clique duas vezes num chip para abri-lo, ainda funcionando.",
      fr: "Hierarchy is how every real chip is designed: a GPU with billions of transistors is a few blocks, each made of smaller blocks, down to standard cells. Each block hides its inside behind its pins, so you think about what it does, not how. Forge never hides it for good: double-click a chip to open it, still running.",
      hi: "Hierarchy is how every real chip is designed: a GPU with billions of transistors is a few blocks, each made of smaller blocks, down to standard cells. Each block hides its inside behind its pins, so you think about what it does, not how. Forge never hides it for good: double-click a chip to open it, still running.",
      "zh-TW": "Hierarchy is how every real chip is designed: a GPU with billions of transistors is a few blocks, each made of smaller blocks, down to standard cells. Each block hides its inside behind its pins, so you think about what it does, not how. Forge never hides it for good: double-click a chip to open it, still running.",
      "zh-CN": "Hierarchy is how every real chip is designed: a GPU with billions of transistors is a few blocks, each made of smaller blocks, down to standard cells. Each block hides its inside behind its pins, so you think about what it does, not how. Forge never hides it for good: double-click a chip to open it, still running.",
    },
  },
  repeat4: {
    simple: {
      en: "Repeat stamps copies of one design and wires each copy's carry out into the next copy's carry in, like a row of identical blocks.",
      pt: "Repetir carimba cópias de um projeto e liga o vai-um de saída de cada cópia ao vai-um de entrada da próxima, como uma fileira de blocos iguais.",
      fr: "Repeat stamps copies of one design and wires each copy's carry out into the next copy's carry in, like a row of identical blocks.",
      hi: "Repeat stamps copies of one design and wires each copy's carry out into the next copy's carry in, like a row of identical blocks.",
      "zh-TW": "Repeat stamps copies of one design and wires each copy's carry out into the next copy's carry in, like a row of identical blocks.",
      "zh-CN": "Repeat stamps copies of one design and wires each copy's carry out into the next copy's carry in, like a row of identical blocks.",
    },
    deeper: {
      en: "This is a bit-sliced array: one slice per bit, joined by the carry. Real datapaths are laid out the same way, so one carefully designed slice is reused 32 or 64 times. The price of a ripple is time: the carry walks through every slice, so the delay grows with the number of bits.",
      pt: "Isto é um arranjo fatiado por bit: uma fatia por bit, unidas pelo vai-um. Datapaths reais são montados assim, então uma fatia bem projetada é reusada 32 ou 64 vezes. O preço da propagação é tempo: o vai-um passa por todas as fatias, então o atraso cresce com o número de bits.",
      fr: "This is a bit-sliced array: one slice per bit, joined by the carry. Real datapaths are laid out the same way, so one carefully designed slice is reused 32 or 64 times. The price of a ripple is time: the carry walks through every slice, so the delay grows with the number of bits.",
      hi: "This is a bit-sliced array: one slice per bit, joined by the carry. Real datapaths are laid out the same way, so one carefully designed slice is reused 32 or 64 times. The price of a ripple is time: the carry walks through every slice, so the delay grows with the number of bits.",
      "zh-TW": "This is a bit-sliced array: one slice per bit, joined by the carry. Real datapaths are laid out the same way, so one carefully designed slice is reused 32 or 64 times. The price of a ripple is time: the carry walks through every slice, so the delay grows with the number of bits.",
      "zh-CN": "This is a bit-sliced array: one slice per bit, joined by the carry. Real datapaths are laid out the same way, so one carefully designed slice is reused 32 or 64 times. The price of a ripple is time: the carry walks through every slice, so the delay grows with the number of bits.",
    },
  },
  upgrade: {
    simple: {
      en: "Every copy is the same chip. Improve it once, and every copy gets better at the same moment.",
      pt: "Toda cópia é o mesmo chip. Melhore uma vez, e todas as cópias melhoram no mesmo instante.",
      fr: "Every copy is the same chip. Improve it once, and every copy gets better at the same moment.",
      hi: "Every copy is the same chip. Improve it once, and every copy gets better at the same moment.",
      "zh-TW": "Every copy is the same chip. Improve it once, and every copy gets better at the same moment.",
      "zh-CN": "Every copy is the same chip. Improve it once, and every copy gets better at the same moment.",
    },
    deeper: {
      en: "In a ripple adder the critical path is the carry chain: Cin → Cout in every slice, then the last sum. Removing one gate from that path inside the slice saves one gate per bit. Designers put the latest-arriving signal, here Cin, closest to the output; a 3-input OR or NAND–NAND logic cuts a stage. Carry lookahead goes further and computes the carries in parallel.",
      pt: "Num somador por propagação o caminho crítico é a cadeia do vai-um: Cin → Cout em cada fatia, depois a última soma. Tirar uma porta desse caminho dentro da fatia economiza uma porta por bit. Projetistas colocam o sinal que chega por último, aqui o Cin, mais perto da saída; um OR de 3 entradas ou lógica NAND–NAND corta um estágio. O carry lookahead vai além e calcula os vai-uns em paralelo.",
      fr: "In a ripple adder the critical path is the carry chain: Cin → Cout in every slice, then the last sum. Removing one gate from that path inside the slice saves one gate per bit. Designers put the latest-arriving signal, here Cin, closest to the output; a 3-input OR or NAND–NAND logic cuts a stage. Carry lookahead goes further and computes the carries in parallel.",
      hi: "In a ripple adder the critical path is the carry chain: Cin → Cout in every slice, then the last sum. Removing one gate from that path inside the slice saves one gate per bit. Designers put the latest-arriving signal, here Cin, closest to the output; a 3-input OR or NAND–NAND logic cuts a stage. Carry lookahead goes further and computes the carries in parallel.",
      "zh-TW": "In a ripple adder the critical path is the carry chain: Cin → Cout in every slice, then the last sum. Removing one gate from that path inside the slice saves one gate per bit. Designers put the latest-arriving signal, here Cin, closest to the output; a 3-input OR or NAND–NAND logic cuts a stage. Carry lookahead goes further and computes the carries in parallel.",
      "zh-CN": "In a ripple adder the critical path is the carry chain: Cin → Cout in every slice, then the last sum. Removing one gate from that path inside the slice saves one gate per bit. Designers put the latest-arriving signal, here Cin, closest to the output; a 3-input OR or NAND–NAND logic cuts a stage. Carry lookahead goes further and computes the carries in parallel.",
    },
  },
};

/* Lessons for the chapter 2–5 levels added later. English for now; other languages fall back to it. */
const lesson = (simple: string, deeper: string): Lesson => ({ simple: { en: simple }, deeper: { en: deeper } });

Object.assign(LESSONS, {
  and3: lesson(
    "Big ANDs are built from small ones. Chain them, and the answer is 1 only if every input is 1.",
    "AND is associative, (A·B)·C = A·(B·C), so any tree shape gives the same answer. A chain of n−1 gates is n−1 gate delays deep; a balanced tree is only log₂ n deep for the same gate count. In CMOS, gates with many inputs get slow because their transistors stack in series, so wide ANDs are built as trees.",
  ),
  nor: lesson(
    "NOR · neither: the output is 1 only when every input is 0.",
    "NOR = ¬(A + B) = ¬A·¬B (De Morgan). A CMOS NOR puts its PMOS transistors in series, and PMOS conduct less well than NMOS, so a NOR is usually a little slower than a NAND of the same size. That's one reason cell libraries and synthesis tools favour NAND.",
  ),
  mirror: lesson(
    "NOR can build everything too. Flip the inputs, flip the gate, and an OR-shaped gate turns into an AND.",
    "Duality: swap AND with OR and 0 with 1 in any true Boolean identity and you get another true identity. So NOR is functionally complete, just like NAND. The Apollo Guidance Computer was built almost entirely from one chip type: a pair of 3-input NOR gates.",
  ),
  xnor: lesson(
    "XNOR · equal: the output is 1 when both inputs match. One per bit compares whole numbers.",
    "XNOR = ¬(A ⊕ B) = A·B + ¬A·¬B, the one-bit equality test. XOR is addition without carry (arithmetic modulo 2), so XNOR is that sum flipped. Comparators, parity trees and error-correcting codes are built from these two gates.",
  ),
  parity: lesson(
    "A parity bit says whether the number of 1s is odd or even. Send it along with your data: if one bit flips on the way, the parity won't match any more.",
    "Parity is the XOR of all the bits. It catches any single flipped bit but misses two. Hamming codes use several parity checks over overlapping groups of bits to locate a single error and fix it, which is what ECC memory does. A tree of XORs is log₂ n deep; a chain is n − 1 deep.",
  ),
  majority: lesson(
    "Majority outputs the value held by most of its inputs. Your full adder's carry is the majority of A, B and Cin.",
    "Any truth table is an OR of ANDs (a sum of products), and by De Morgan an AND-then-OR circuit is the same as NAND-then-NAND. So two levels of NAND can build any function. Majority voting is also used for reliability: triple modular redundancy runs three copies of a circuit and lets them vote.",
  ),
  sop: lesson(
    "Any truth table can be built: make one AND for each row that should be 1, then OR them all together.",
    "Each 1-row is a minterm, and the OR of all of them is the canonical sum of products. Two minterms that differ in one input merge (A·B·C + A·B·¬C = A·B). A Karnaugh map arranges rows so that such neighbours sit side by side; tools like Espresso do the same search for circuits with hundreds of inputs.",
  ),
  mux4: lesson(
    "Wide parts are copies of narrow parts: a 4-bit chooser is four 1-bit choosers all listening to the same S.",
    "This is bit-slicing: design one bit, repeat it n times, share the control signals. Shared control (like the one NOT on S) is paid once; the datapath is paid per bit. Real datapaths are drawn as one slice and tiled 32 or 64 times.",
  ),
  demux: lesson(
    "A demultiplexer routes one input to one of several outputs; S selects which one.",
    "A 1-to-2ⁿ demux is a decoder whose outputs are ANDed with the data, so with D tied to 1 it is a decoder. Memories use the same pattern: the address is decoded into one word line, and the write enable is the 'data' that gets routed to it.",
  ),
  encoder: lesson(
    "A priority encoder outputs the number of the highest input that is 1.",
    "Without priority, an encoder only makes sense when exactly one input is on. Priority encoders decide which device an interrupt controller serves first, and they find the leading 1 when floating-point hardware normalises a number. Real ones add a 'valid' output, so that 'nothing pressed' can be told apart from 'button 0 pressed'.",
  ),
  inc4: lesson(
    "+1 is the most common sum in a computer: every counter and program counter does it on every tick.",
    "Adding a constant makes the adder simpler. With B = 0001 every column becomes a half adder, and bit 0 becomes a plain NOT. The carry only ripples through a run of 1s (0111 + 1 ripples three places). Synthesis tools make this kind of simplification, called constant propagation, automatically.",
  ),
  addc4: lesson(
    "A carry input lets adders be chained, so a 4-bit adder becomes a building block for 8, 16 or 64 bits.",
    "The carry input is also how subtraction works (invert B and set the carry to 1), and how add-with-carry instructions (ADC) let an 8-bit CPU add 32-bit numbers one byte at a time, passing the carry flag from each byte to the next.",
  ),
  adder8: lesson(
    "Big adders are small adders in a row, passing the carry along.",
    "In a ripple adder, width costs time: the carry may cross all 8 full adders. A carry-select adder computes the high half twice, once for each possible carry, while the low half works, then picks the right one. That roughly halves the delay for about 50% more gates. Buses and splitters are only wires: they cost no gates and no time.",
  ),
  negate: lesson(
    "In two's complement the top bit counts −8 instead of +8. Negative numbers then work with the same adder; nothing special is needed for subtraction.",
    "With n bits the top bit is worth −2ⁿ⁻¹. Since ¬X = −X − 1, it follows that −X = ¬X + 1. One odd case: the most negative number (−8, 1000) has no positive twin, and negating it gives itself back. That asymmetry causes real bugs, like abs(INT_MIN) in C.",
  ),
  sub4: lesson(
    "A computer doesn't really subtract: it adds the negative. Flip B, set the carry-in to 1, and add.",
    "A − B = A + ¬B + 1, and the +1 comes free through the carry input. One adder plus a row of XORs (to flip B only when subtracting) is a complete add/subtract unit, and your CPU's ALU will use exactly that. The result bits are the same for unsigned and signed numbers; only the flags are read differently.",
  ),
  eq4: lesson(
    "Two numbers are equal when every bit matches. One mismatch is enough to say no.",
    "E is the AND of an XNOR per bit, or equally the NOR of an XOR per bit. CPUs usually subtract and test the result for zero (the Z flag). Content-addressable memories, used in caches and network routers, put one of these comparators next to every stored word so they can search them all at once.",
  ),
  lt4: lesson(
    "To compare two numbers, subtract them. If you had to borrow, the first one was smaller.",
    "For unsigned numbers, A − B borrows exactly when A < B, and the adder's carry-out is the opposite of the borrow. That's why processors disagree about the carry flag after a subtraction: x86 stores the borrow, while ARM stores the carry. Same hardware, opposite conventions.",
  ),
  shift1: lesson(
    "Moving every bit one place left doubles a number; one place right halves it. It's like adding a 0 to the end of a decimal number.",
    "A shift by a fixed amount is only wiring, so it's free. Right shifts come in two kinds: logical (fill with 0) for unsigned numbers, and arithmetic (copy the sign bit) for signed ones, so that −8 >> 1 = −4. Compilers turn x × 8 into x << 3.",
  ),
  barrel: lesson(
    "A barrel shifter moves bits any distance in one step, using a few stages of choosers.",
    "Stage k shifts by 2ᵏ places or not at all, so n bits need log₂ n stages of n choosers: O(n log n) area and O(log n) delay. A design with one big n-way chooser per bit would cost O(n²). Cheap shifting is why ARM lets almost every instruction shift one of its operands for free.",
  ),
  mul2: lesson(
    "Binary multiplication is long multiplication with a tiny times table (0×0, 0×1, 1×1). Each step is an AND; then you add the rows.",
    "An n × n array multiplier makes n² AND partial products and adds them with about n² full adders, and the product needs 2n bits. Faster designs (Wallace and Dadda trees) add many partial products in parallel with carry-save adders. You'll need a multiplier later, for circles and lighting on your GPU.",
  ),
  flags: lesson(
    "Flags are status bits from the adder: is the result zero, negative, or too big to fit?",
    "Z is the NOR of the sum bits, N the top bit, C the carry-out (unsigned overflow). V is signed overflow: the operands share a sign but the result doesn't; equivalently, the carry into the top bit differs from the carry out of it. Branch instructions test combinations of flags: 'branch if less' (signed) tests N XOR V.",
  ),
  lts4: lesson(
    "With signed numbers the top bit means 'negative', so 1000 is the smallest number, not the biggest. Compare with care.",
    "The sign of A − B is right unless the subtraction overflowed, so signed A < B equals N XOR V of that subtraction. Flipping both sign bits adds 8 to each number, mapping signed order onto unsigned order, so an unsigned comparator works too. Mixing the two kinds is a classic C bug: −1 < 1u is false.",
  ),
  dff2: lesson(
    "You built the flip-flop yourself, so now it can be a single part. Engineers do this all the time: build it once, prove it works, then trust it.",
    "From now on the clock is the only thing that moves state. Every flip-flop samples at the same edge, so a chain hands values along one step per tick without racing, something latches can't promise. That's the synchronous discipline: logic between registers must settle within one clock period (t_clk ≥ t_clk→Q + t_logic + t_setup).",
  ),
  shift4: lesson(
    "A shift register turns bits that arrive one at a time into a whole word.",
    "Fast links send one bit per tick on a single wire, because a wide parallel bus skews at high speeds. The receiver shifts the bits into a register (serial to parallel); the sender does the reverse. SPI, USB and PCIe lanes all work this way. Shift registers also build delay lines, LFSR random-number generators and CRC checkers.",
  ),
  reg4: lesson(
    "A register is a row of flip-flops that load together. It holds a number until you say 'load'.",
    "Load-enable can be done with a feedback chooser (as here) or by gating the clock. The chooser is safe and simple; clock gating saves power but can cause glitches, so it is done with special cells. A CPU's registers, its program counter and its pipeline stages are all this circuit.",
  ),
  counter4: lesson(
    "A counter with load and reset is a program counter: it steps through instructions, jumps when you load it, and starts over on reset.",
    "Priority between controls is just the order of the choosers: the last one before the flip-flops wins. Synchronous reset (seen at the clock edge, as here) keeps every change in step with the clock. Asynchronous reset acts at once, but releasing it too close to a clock edge can make flip-flops metastable.",
  ),
  pick4: lesson(
    "A read port is a chooser for whole words: give it a number and it hands you that word.",
    "A 2ⁿ-way chooser is a tree n levels deep. For big register files a tree of 2-way choosers gets slow and large, so real designs use shared bit lines with one-hot selects. Every extra read port adds another whole tree, which is why register files with many ports are expensive.",
  ),
  ram4: lesson(
    "Memory is registers plus addresses: a decoder picks which word to write, and a chooser picks which word to read.",
    "Real SRAM cells are 6 transistors, not a flip-flop and a chooser, and they're read through shared bit lines and sense amplifiers. But the structure is the same: an address decoder drives word lines, data travels on bit lines, and a write enable decides. Reading is combinational; writing happens at the clock edge.",
  ),
  regfile: lesson(
    "A CPU's register file lets it read two numbers and write one answer every tick.",
    "Two reads and a write per cycle fit instructions like ADD rd, ra, rb. Writes happen at the edge and reads are combinational, so reading the register that is being written shows the old value until the edge; pipelined CPUs fix that with bypassing. MIT's Beta has 32 registers, and R31 always reads 0.",
  ),
  rom: lesson(
    "A ROM (read-only memory) stores answers in advance: instead of computing a result, look it up by address.",
    "Any n-input function fits in a ROM of 2ⁿ words. That's exactly how FPGAs work: their logic is made of small lookup tables (LUTs, usually 6 inputs) that get loaded when the chip powers up. ROMs also hold microcode, fonts, and the sine tables GPUs use.",
  ),
  edge: lesson(
    "Comparing 'now' with 'a moment ago' finds the moment something changes.",
    "An edge detector is a one-bit shift register plus a gate: rising = B·¬B_prev, falling = ¬B·B_prev, any change = B ⊕ B_prev. As a Mealy machine (the output depends on the input right now) the pulse starts the instant B rises. Registering the output (Moore) delays it one tick but makes it glitch-free.",
  ),
  detect: lesson(
    "A state machine remembers just enough of the past to answer one question about it.",
    "This detector stores the last two bits: 4 states. A machine for any pattern of length k needs at most k + 1 states if it tracks 'how much of the pattern matches so far', the same idea as the KMP string-search algorithm. Mealy outputs depend on the current input; Moore outputs depend only on the state.",
  ),
  debounce: lesson(
    "Real switches bounce for a few milliseconds. Waiting until two readings agree filters the bounces out.",
    "Contacts bounce for about 1–10 ms. A debouncer samples slower than that (every 5 ms, say) and waits for readings to agree, or counts for a longer window. This design is a 2-out-of-3 vote with memory, called hysteresis: Y only moves when the evidence agrees. The first flip-flop also acts as a synchroniser for a button that ignores the clock.",
  ),
  traffic: lesson(
    "A traffic light is a counter with a decoder: each count means one light.",
    "Encoding the states is a design choice. Binary uses the fewest flip-flops (log₂ n). One-hot uses one flip-flop per state but makes the next-state and output logic trivial, which is why FPGA tools often prefer it. Gray code changes one bit per step, which avoids glitches on decoded outputs.",
  ),
  vending: lesson(
    "A state machine is a table: for each state and each input, write down the next state and the outputs. Then build the table.",
    "This is the classic recipe: list the states, draw the transitions, choose an encoding, write the next-state and output truth tables, simplify, build. V and C here are Mealy outputs: they depend on the coin going in right now. A Moore version needs extra 'vend' states and answers one tick later.",
  ),
  lock: lesson(
    "A lock is a state machine that counts correct keys and forgets everything after a mistake.",
    "The state is (progress, open). Comparing the key with code[progress] is a chooser of constants, which simplified to two XORs here because the code was chosen well. A real keypad also needs an edge detector on every key and a timeout counter: both machines you've now built.",
  ),
  /* ---- Chapter 6: Your own CPU ---- */
  decode: lesson(
    "The control unit reads an instruction's opcode and flips the switches that make the datapath do that instruction.",
    "This is a lookup table from opcode to control signals, exactly the Beta's control ROM in 6.004. Hard-wired control (decoder + OR gates) is fast; a ROM is easy to change. Big CPUs like x86 decode complex instructions into micro-operations with a mix of both (microcode).",
  ),
  alu8: lesson(
    "An ALU does every job at once and lets the function code pick which answer comes out.",
    "Computing everything in parallel and selecting wastes some energy but keeps the delay to the slowest operation plus one chooser. Subtraction reuses the adder via two's complement (A + ¬B + 1). The barrel shifter's log₂(n) stages shift any amount in constant depth. CMPLT here is unsigned; the Beta's is signed, using the sign of A − B and overflow.",
  ),
  regfile8: lesson(
    "Registers are the CPU's scratch paper: tiny, fast, and right next to the ALU.",
    "A hardwired zero register (R31 on the Beta, x0 on RISC-V, R3 here) makes many operations free: MOVE is ADD with zero, a NOP writes to it, and comparisons with 0 need no constant. Two read ports and one write port per cycle match three-operand instructions.",
  ),
  pc8: lesson(
    "The program counter remembers where you are in the program. Usually it counts up; branches and jumps load it instead.",
    "PC + 1 here because every instruction is one word; the Beta counts bytes, so its PC goes up by 4. Saving PC + 1 in a register when you branch is how procedure calls remember where to return (BR(f, LP) then JMP(LP)). Reset forces a known starting address: every real CPU has a reset vector.",
  ),
  breath: lesson(
    "Fetch, decode, execute, write back: every CPU repeats these four steps for every instruction, billions of times a second.",
    "This is a single-cycle datapath: each instruction finishes in one clock period, so the period must cover the slowest path (PC → instruction memory → register read → ALU → register write setup). Instruction memory and data memory are separate here (a Harvard architecture), like the Beta's datapath diagrams.",
  ),
  loops: lesson(
    "A branch is the CPU's way to decide: look at a register, then either go on or jump somewhere else. Loops are branches that jump back.",
    "Conditional branches on 'register = 0' (Beta BEQ/BNE, RISC-V BEQZ) keep the hardware tiny: one zero detector and a chooser for the next PC. The condition is computed in the same cycle; pipelined CPUs instead guess (branch prediction) and undo if the guess was wrong.",
  ),
  memio: lesson(
    "Memory holds more than the registers can. LD and ST move numbers between the two, and a couple of special addresses talk to the outside world.",
    "Using ordinary loads and stores for devices is memory-mapped I/O: the address decoder decides whether an access goes to RAM or to a device. Real systems also need the CPU to wait for slow devices and to be interrupted by them, which you'll meet in Devices & interrupts.",
  ),
  minibeta: lesson(
    "You built a computer: it runs any program you can write for it, and every part of it is something you made.",
    "Any machine that can do arithmetic, branch on a result and use unbounded memory is Turing complete: with enough memory, your Mini-Beta can compute anything any computer can. The Beta in 6.004 is this exact design with 32-bit words and 32 registers. From here the work is speed: pipelining, caches, and many cores at once.",
  ),
  /* ---- Chapter 8: Making it fast ---- */
  carry4: lesson(
    "Instead of waiting for the carry to walk through every column, you can work it out for all columns at once.",
    "Generate (G = A·B) and propagate (P = A + B, or A ⊕ B) turn the carry recurrence C(i+1) = G(i) + P(i)·C(i) into a sum of products you can flatten. Here a gate takes 1 delay whatever its fan-in; real gates slow down with more inputs, so real carry-lookahead adders use 4-bit blocks in a tree and get O(log n) delay instead of the ripple adder's O(n) (6.004 L07).",
  ),
  cla4: lesson(
    "A fast adder spends more gates to save time: every carry is computed directly instead of waiting for its neighbour.",
    "This is the classic area-for-speed trade: the lookahead adder uses more gates than ripple carry but its delay no longer grows with width. Hierarchical lookahead, carry-select (compute both answers, pick one) and carry-skip adders sit at different points on the curve. The 'delay' score here is the critical path: the longest chain of gates between a level pin or a register and another.",
  ),
  pipe: lesson(
    "A pipeline is like a laundry: while one load dries, the next one washes. Each load takes as long, but more get done per hour.",
    "Throughput is 1 / clock period; latency is periods × stages. Pipelining shortens the period to the slowest stage plus register overhead (setup and clock-to-q, ignored here). The rule for correctness is 6.004's contour rule: draw a line through each register row; every input-to-output path must cross every line exactly once (L14).",
  ),
  pipe2: lesson(
    "More stages mean a faster clock, but each answer takes more ticks to come out.",
    "With k stages the period is the slowest stage, so balance matters: one slow stage limits the whole pipeline. Deep pipelines raise latency, and in a CPU they make branches and data dependencies cost more cycles (hazards: stall, or bypass the value from a later stage). This is why CPUs settled around 10–20 stages.",
  ),
  cache: lesson(
    "A cache is a small, fast memory that keeps what you used recently, because you'll probably need it again soon.",
    "Direct-mapped: each address can live in exactly one line (index = low bits), and a tag says which address is there now. Misses come in three kinds: compulsory (first use), capacity (too small) and conflict (two addresses fight over one line, like 0 and 8 here). Set-associative caches cut conflicts by letting an address go in one of N lines (L15).",
  ),
  predict: lesson(
    "A predictor guesses which way a branch will go from what it did before, so the pipeline doesn't have to wait.",
    "The 2-bit saturating counter needs two wrong guesses in a row to change its mind, so a loop branch is mispredicted once per loop instead of twice. Real predictors keep thousands of these counters indexed by the branch address and by global history (gshare, TAGE), and are right more than 95% of the time.",
  ),
  /* ---- Chapter 9: Toward a GPU ---- */
  gradient: lesson(
    "A shader is a tiny program that gets a pixel's position and answers with its colour. The GPU runs it for every pixel.",
    "Fragment shaders are pure functions of their inputs (position, interpolated attributes, textures), which is exactly what makes them easy to run in parallel: no pixel depends on another. Dividing by a power of two is a shift, which is free in hardware: just wiring.",
  ),
  simd: lesson(
    "SIMD means one instruction, many data: the same job done on several numbers at once by copies of the same hardware.",
    "Fetching and decoding an instruction costs far more energy than one 4-bit add, so sharing it across lanes is the core trick of GPUs and of CPU vector units (SSE, AVX, NEON). NVIDIA GPUs run 32 lanes (a warp) in lockstep; when lanes take different branches, both paths run with some lanes masked off (divergence).",
  ),
  fold: lesson(
    "Folding the screen in half turns 'how far from the middle' into a tiny circuit: flip the low bits when you're on the left.",
    "For X < 8, 7 − X is the one's complement of X's low bits; for X ≥ 8, X − 8 is just the low bits. Conditional inversion with XOR is the same trick an adder uses to subtract (A + ¬B + 1). It measures distance from the centre line at 7.5, so shapes stay perfectly symmetric.",
  ),
  mul4: lesson(
    "A multiplier is long multiplication: one row per bit, each row is A or nothing, then add them all up.",
    "An n × n array multiplier has n² AND gates and about n adders. Faster designs add the rows in a tree (Wallace or Dadda trees with carry-save adders) and halve the number of rows with Booth encoding. GPUs and AI chips are, to a large extent, huge numbers of multiply-add units.",
  ),
  circle: lesson(
    "A circle is every point closer to the centre than r. Pythagoras says that's DX² + DY² < r², so no square roots needed.",
    "Comparing squared distances avoids the square root, a standard trick in graphics and collision detection. This shader is a signed distance test, the same idea behind modern SDF rendering of fonts and shapes.",
  ),
  halfplane: lesson(
    "A straight line splits the screen in two. A simple sum, 2X + Y, tells you which side a pixel is on.",
    "The edge function E(x, y) = (x − x0)(y1 − y0) − (y − y0)(x1 − x0) is the cross product of the edge with the vector to the pixel: its sign is the side. It is linear, so stepping one pixel right just adds a constant: rasterisers evaluate it incrementally with one addition per pixel (Pineda, 1988).",
  ),
  triangle: lesson(
    "A pixel is inside a triangle when it's on the inside of all three edges. That's how every GPU draws: millions of triangles, billions of pixels.",
    "Real rasterisers test a small tile of pixels at once against the three edge functions, skip tiles that are fully outside, and use the edge function values (barycentric coordinates) to blend colours and textures across the triangle. Tie-breaking rules ('top-left') make sure shared edges are drawn exactly once.",
  ),
  render: lesson(
    "You built a GPU: a scanner that visits every pixel, a shader that colours it, and a framebuffer that keeps the picture. From one NAND gate.",
    "A real GPU runs thousands of shader lanes in parallel instead of one pixel per tick, rasterises triangles in tiles, and streams the framebuffer to the display. But every part is what you built: adders, multipliers, comparators, registers, choosers, and a clock. The score multiplies gates by delay, the area-delay product used to compare real designs.",
  ),
} satisfies Record<string, Lesson>);

for (const [id, lesson] of Object.entries(LESSONS)) {
  LESSONS[id] = { simple: translated(`${id}.s`, lesson.simple), deeper: translated(`${id}.d`, lesson.deeper) };
}
