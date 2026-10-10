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
      hi: "तार एक सिग्नल ले जाता है: 1 का मतलब 'चालू', 0 का मतलब 'बंद'। जो एक सिरे में जाता है, वही दूसरे सिरे से निकलता है।",
      "zh-TW": "導線傳送訊號：1 代表「開」，0 代表「關」。從一端進去的，就會從另一端出來。",
    },
    deeper: {
      en: "Physically, 1 and 0 are voltage ranges (e.g. above 0.7·VDD vs below 0.3·VDD). The gap between them is the noise margin: it's why digital circuits stay correct even when analog voltages wobble. A wire also has resistance and capacitance, so in real chips long wires are slow — often slower than the gates themselves.",
      pt: "Fisicamente, 1 e 0 são faixas de tensão (ex.: acima de 0,7·VDD e abaixo de 0,3·VDD). O espaço entre elas é a margem de ruído: é por isso que circuitos digitais continuam corretos mesmo com a tensão oscilando. Um fio também tem resistência e capacitância, então em chips reais fios longos são lentos — muitas vezes mais lentos que as portas.",
      hi: "असल में 1 और 0 वोल्टेज की रेंज हैं (जैसे 0.7·VDD से ऊपर बनाम 0.3·VDD से नीचे)। इनके बीच के फ़ासले को नॉइज़ मार्जिन कहते हैं: इसी वजह से एनालॉग वोल्टेज डगमगाने पर भी डिजिटल सर्किट सही चलते हैं। तार में रेज़िस्टेंस और कैपेसिटेंस भी होते हैं, इसलिए असली चिप में लंबे तार धीमे होते हैं — अक्सर गेट्स से भी ज़्यादा धीमे।",
      "zh-TW": "在物理上，1 和 0 是電壓範圍（例如高於 0.7·VDD 與低於 0.3·VDD）。兩者之間的空隙叫做雜訊邊限：這就是為什麼類比電壓有點晃動時，數位電路仍然正確。導線也有電阻和電容，所以在真實晶片裡長導線很慢——常常比邏輯閘本身還慢。",
    },
  },
  not: {
    simple: {
      en: "A NAND gate says 'no' only when both inputs say 'yes'. If you plug the same signal into both inputs, it just flips it!",
      pt: "Uma porta NAND diz 'não' só quando as duas entradas dizem 'sim'. Se você ligar o mesmo sinal nas duas entradas, ela simplesmente inverte!",
      hi: "NAND गेट 'नहीं' तभी कहता है जब दोनों इनपुट 'हाँ' कहें। अगर तुम दोनों इनपुट में एक ही सिग्नल डालो, तो वह उसे बस उल्टा कर देता है!",
      "zh-TW": "NAND 閘只有在兩個輸入都說「是」時才說「不」。如果把同一個訊號接到兩個輸入，它就會把訊號反過來！",
    },
    deeper: {
      en: "NAND is functionally complete: every Boolean function can be built from it alone. In CMOS a 2-input NAND is 4 transistors (two PMOS in parallel pulling up, two NMOS in series pulling down). Gates are naturally inverting in CMOS, which is why NAND and NOR are cheaper than AND and OR.",
      pt: "NAND é funcionalmente completa: qualquer função booleana pode ser feita só com ela. Em CMOS uma NAND de 2 entradas tem 4 transistores (dois PMOS em paralelo puxando para cima, dois NMOS em série puxando para baixo). Portas CMOS são naturalmente inversoras, por isso NAND e NOR são mais baratas que AND e OR.",
      hi: "NAND फ़ंक्शनली कम्प्लीट है: हर बूलियन फ़ंक्शन सिर्फ़ इसी से बनाया जा सकता है। CMOS में 2-इनपुट NAND में 4 ट्रांज़िस्टर होते हैं (दो PMOS पैरेलल में ऊपर खींचते हैं, दो NMOS सीरीज़ में नीचे खींचते हैं)। CMOS में गेट्स स्वभाव से इन्वर्टिंग होते हैं, इसीलिए NAND और NOR, AND और OR से सस्ते पड़ते हैं।",
      "zh-TW": "NAND 閘具有功能完備性：任何布林函數都能只用它來實現。在 CMOS 中，2 輸入 NAND 閘用 4 個電晶體（兩個 PMOS 並聯上拉、兩個 NMOS 串聯下拉）。CMOS 閘天生就是反相的，所以 NAND 和 NOR 比 AND 和 OR 便宜。",
    },
  },
  and: {
    simple: {
      en: "AND is like a door with two locks: it only opens when both keys are turned.",
      pt: "AND é como uma porta com duas fechaduras: só abre quando as duas chaves estão viradas.",
      hi: "AND दो तालों वाले दरवाज़े जैसा है: वह तभी खुलता है जब दोनों चाबियाँ घुमाई जाएँ।",
      "zh-TW": "AND 閘就像有兩道鎖的門：兩把鑰匙都轉開才會打開。",
    },
    deeper: {
      en: "AND = NOT(NAND). That's 6 transistors versus NAND's 4 — the extra inverter is the price of a non-inverting gate. Real synthesis tools push inversions around ('bubble pushing') to avoid paying it.",
      pt: "AND = NÃO(NAND). São 6 transistores contra 4 da NAND — o inversor extra é o preço de uma porta não inversora. Ferramentas de síntese reais movem as inversões ('bubble pushing') para não pagar esse custo.",
      hi: "AND = NOT(NAND)। यानी NAND के 4 के मुक़ाबले 6 ट्रांज़िस्टर — एक्स्ट्रा इन्वर्टर नॉन-इन्वर्टिंग गेट की क़ीमत है। असली सिंथेसिस टूल यह क़ीमत बचाने के लिए इन्वर्ज़न को इधर-उधर खिसकाते हैं ('bubble pushing')।",
      "zh-TW": "AND = NOT(NAND)。這需要 6 個電晶體，NAND 只要 4 個——多出來的反相器就是非反相閘的代價。真正的合成工具會把反相移來移去（「bubble pushing」）來省下這筆成本。",
    },
  },
  or: {
    simple: {
      en: "OR is like a doorbell with two buttons: pressing either one rings it.",
      pt: "OR é como uma campainha com dois botões: apertar qualquer um faz tocar.",
      hi: "OR दो बटन वाली डोरबेल जैसा है: किसी भी एक को दबाओ, घंटी बज जाएगी।",
      "zh-TW": "OR 閘就像有兩個按鈕的門鈴：按任何一個都會響。",
    },
    deeper: {
      en: "De Morgan's laws: (A·B)' = A' + B' and (A + B)' = A'·B'. So A + B = (A'·B')' = NAND(A', B'). De Morgan lets you trade AND for OR by inverting inputs and outputs — the backbone of logic optimisation.",
      pt: "Leis de De Morgan: (A·B)' = A' + B' e (A + B)' = A'·B'. Logo A + B = (A'·B')' = NAND(A', B'). De Morgan permite trocar E por OU invertendo entradas e saídas — a base da otimização lógica.",
      hi: "डी मॉर्गन के नियम: (A·B)' = A' + B' और (A + B)' = A'·B'। तो A + B = (A'·B')' = NAND(A', B')। डी मॉर्गन से तुम इनपुट और आउटपुट उल्टा करके AND को OR से बदल सकते हो — यही लॉजिक ऑप्टिमाइज़ेशन की रीढ़ है।",
      "zh-TW": "笛摩根定律：(A·B)' = A' + B'，(A + B)' = A'·B'。所以 A + B = (A'·B')' = NAND(A', B')。笛摩根定律讓你只要把輸入和輸出反相，就能用 AND 換 OR——這是邏輯最佳化的骨幹。",
    },
  },
  xor: {
    simple: {
      en: "XOR asks 'are these different?'. It's 1 when exactly one input is on. It's how computers add.",
      pt: "XOR pergunta 'são diferentes?'. É 1 quando exatamente uma entrada está ligada. É assim que computadores somam.",
      hi: "XOR पूछता है 'क्या ये अलग हैं?'। जब ठीक एक इनपुट चालू हो, तब यह 1 होता है। कंप्यूटर इसी से जोड़ते हैं।",
      "zh-TW": "XOR 閘問的是「這兩個不一樣嗎？」。剛好只有一個輸入是開的時候，它就是 1。電腦就是這樣做加法的。",
    },
    deeper: {
      en: "The classic 4-NAND XOR shares the middle gate: N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N)). XOR is linear over GF(2), which is why it's everywhere: adders, parity, CRCs, cryptography and GPU hashing.",
      pt: "O XOR clássico com 4 NANDs compartilha a porta do meio: N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N)). XOR é linear em GF(2), por isso está em todo lugar: somadores, paridade, CRC, criptografia e hashing em GPUs.",
      hi: "क्लासिक 4-NAND वाला XOR बीच वाले गेट को साझा करता है: N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N))। XOR, GF(2) पर लीनियर है, इसलिए यह हर जगह है: ऐडर, पैरिटी, CRC, क्रिप्टोग्राफ़ी और GPU हैशिंग।",
      "zh-TW": "經典的 4 個 NAND 的 XOR 會共用中間那個閘：N = NAND(A,B); Y = NAND(NAND(A,N), NAND(B,N))。XOR 在 GF(2) 上是線性的，所以它無所不在：加法器、同位檢查、CRC、密碼學和 GPU 雜湊。",
    },
  },
  mux: {
    simple: {
      en: "A multiplexer is a railway switch: S decides which train (A or B) gets to continue on the track.",
      pt: "Um multiplexador é um desvio de trilho: S decide qual trem (A ou B) segue em frente.",
      hi: "मल्टीप्लेक्सर रेलवे के कांटे जैसा है: S तय करता है कि कौन-सी ट्रेन (A या B) पटरी पर आगे जाएगी।",
      "zh-TW": "多工器就像鐵路的轉轍器：S 決定哪一列火車（A 或 B）可以繼續往前開。",
    },
    deeper: {
      en: "Y = A·S' + B·S. Any function of n variables can be built from one 2ⁿ:1 mux by putting the truth table on its data inputs — which is exactly how FPGA lookup tables (LUTs) work.",
      pt: "Y = A·S' + B·S. Qualquer função de n variáveis pode ser feita com um mux 2ⁿ:1 colocando a tabela verdade nas entradas de dados — é exatamente assim que as LUTs de FPGAs funcionam.",
      hi: "Y = A·S' + B·S। n वेरिएबल का कोई भी फ़ंक्शन एक 2ⁿ:1 मल्टीप्लेक्सर से बनाया जा सकता है, बस उसके डेटा इनपुट पर ट्रुथ टेबल रख दो — FPGA की लुकअप टेबल (LUT) ठीक इसी तरह काम करती हैं।",
      "zh-TW": "Y = A·S' + B·S。任何 n 個變數的函數，都能用一個 2ⁿ:1 多工器做出來：把真值表放在它的資料輸入上——FPGA 的查找表（LUT）正是這樣運作的。",
    },
  },
  half: {
    simple: {
      en: "In binary, 1 + 1 = 10. The right digit (sum) is XOR, and the carry is AND.",
      pt: "Em binário, 1 + 1 = 10. O dígito da direita (soma) é XOR, e o vai-um é AND.",
      hi: "बाइनरी में 1 + 1 = 10। दाईं ओर का अंक (योग) XOR है, और कैरी AND है।",
      "zh-TW": "在二進位中，1 + 1 = 10。右邊的位數（和）是 XOR，進位是 AND。",
    },
    deeper: {
      en: "S = A ⊕ B, C = A·B. A NAND-only half adder takes 5 gates by reusing the XOR's first NAND (NAND(A,B)) and inverting it to get the carry.",
      pt: "S = A ⊕ B, C = A·B. Um meio somador só com NANDs usa 5 portas reaproveitando a primeira NAND do XOR (NAND(A,B)) e invertendo-a para obter o vai-um.",
      hi: "S = A ⊕ B, C = A·B। सिर्फ़ NAND से बना हाफ ऐडर 5 गेट लेता है: XOR का पहला NAND (NAND(A,B)) दोबारा इस्तेमाल करो और उसे उल्टा करके कैरी पाओ।",
      "zh-TW": "S = A ⊕ B，C = A·B。只用 NAND 的半加法器需要 5 個閘：重複利用 XOR 的第一個 NAND（NAND(A,B)），再把它反相就得到進位。",
    },
  },
  full: {
    simple: {
      en: "Adding big numbers works column by column, just like on paper. Each column adds two digits plus the carry from the right.",
      pt: "Somar números grandes funciona coluna por coluna, igual no papel. Cada coluna soma dois dígitos mais o vai-um da direita.",
      hi: "बड़ी संख्याएँ कॉलम-दर-कॉलम जुड़ती हैं, बिल्कुल काग़ज़ पर जोड़ने की तरह। हर कॉलम दो अंक और दाईं ओर से आया कैरी जोड़ता है।",
      "zh-TW": "大數字的加法是一欄一欄做的，就像在紙上算一樣。每一欄把兩個位數加上右邊傳來的進位。",
    },
    deeper: {
      en: "S = A ⊕ B ⊕ Cin, Cout = majority(A, B, Cin) = A·B + Cin·(A ⊕ B). Open the truth table on your circuit — the K-map shows the carry is exactly the majority function.",
      pt: "S = A ⊕ B ⊕ Cin, Cout = maioria(A, B, Cin) = A·B + Cin·(A ⊕ B). Abra a tabela verdade do seu circuito — o mapa de Karnaugh mostra que o vai-um é exatamente a função maioria.",
      hi: "S = A ⊕ B ⊕ Cin, Cout = majority(A, B, Cin) = A·B + Cin·(A ⊕ B)। अपने सर्किट की ट्रुथ टेबल खोलो — K-map दिखाता है कि कैरी ठीक-ठीक मेजॉरिटी (बहुमत) फ़ंक्शन है।",
      "zh-TW": "S = A ⊕ B ⊕ Cin，Cout = majority(A, B, Cin) = A·B + Cin·(A ⊕ B)。打開你電路的真值表——卡諾圖會顯示進位正好就是多數決函數。",
    },
  },
  adder4: {
    simple: {
      en: "Chain four full adders and the carry 'ripples' from one to the next, like dominoes.",
      pt: "Encadeie quatro somadores completos e o vai-um 'propaga' de um para o outro, como dominós.",
      hi: "चार फ़ुल ऐडर को जोड़ो, और कैरी डोमिनो की तरह एक से अगले तक 'लहराता' हुआ जाता है।",
      "zh-TW": "把四個全加法器串起來，進位就會像骨牌一樣一個接一個「漣波」傳下去。",
    },
    deeper: {
      en: "A ripple-carry adder's delay grows linearly with width: the carry crosses every bit. Turn on slow motion (M) and watch it. Real CPUs and GPUs use carry-lookahead or prefix adders (Kogge–Stone) to get logarithmic delay at the cost of more gates.",
      pt: "O atraso de um somador ripple-carry cresce linearmente com a largura: o vai-um atravessa todos os bits. Ligue a câmera lenta (M) e veja. CPUs e GPUs reais usam somadores carry-lookahead ou de prefixo (Kogge–Stone) para atraso logarítmico, ao custo de mais portas.",
      hi: "रिपल-कैरी ऐडर की देरी चौड़ाई के साथ रैखिक रूप से बढ़ती है: कैरी हर बिट से गुज़रता है। स्लो मोशन (M) चालू करके देखो। असली CPU और GPU ज़्यादा गेट्स की क़ीमत पर लॉगरिदमिक देरी पाने के लिए कैरी-लुकअहेड या प्रीफ़िक्स ऐडर (Kogge–Stone) इस्तेमाल करते हैं।",
      "zh-TW": "漣波進位加法器的延遲會隨寬度線性增加：進位必須經過每一個位元。打開慢動作（M）看看。真正的 CPU 和 GPU 用前瞻進位或前綴加法器（Kogge–Stone），以更多閘換取對數級的延遲。",
    },
  },
  latch: {
    simple: {
      en: "Two gates feeding each other can remember! Once set, the loop holds the value by itself.",
      pt: "Duas portas alimentando uma à outra conseguem lembrar! Depois de ativado, o laço segura o valor sozinho.",
      hi: "एक-दूसरे को खिलाने वाले दो गेट याद रख सकते हैं! एक बार सेट होने पर लूप खुद ही मान को थामे रखता है।",
      "zh-TW": "兩個互相回饋的閘可以記住東西！一旦設定好，迴路就會自己保住那個值。",
    },
    deeper: {
      en: "The cross-coupled pair is bistable: two stable states and one unstable one. If S and R release at the same instant the latch can go metastable — balanced between 0 and 1 for an unbounded time. It's why asynchronous inputs need synchroniser flip-flops.",
      pt: "O par acoplado é biestável: dois estados estáveis e um instável. Se S e R soltarem no mesmo instante o latch pode ficar metaestável — equilibrado entre 0 e 1 por tempo indefinido. É por isso que entradas assíncronas precisam de flip-flops sincronizadores.",
      hi: "क्रॉस-कपल्ड जोड़ी बाइस्टेबल होती है: दो स्थिर अवस्थाएँ और एक अस्थिर। अगर S और R एक ही पल में छोड़े जाएँ, तो लैच मेटास्टेबल हो सकता है — 0 और 1 के बीच अनिश्चित समय तक संतुलित। इसीलिए एसिंक्रोनस इनपुट को सिंक्रोनाइज़र फ्लिप-फ्लॉप की ज़रूरत होती है।",
      "zh-TW": "交叉耦合的這一對是雙穩態的：兩個穩定狀態和一個不穩定狀態。如果 S 和 R 在同一瞬間放開，閂鎖器可能進入亞穩態——在 0 和 1 之間平衡任意久。這就是非同步輸入需要同步器正反器的原因。",
    },
  },
  dlatch: {
    simple: {
      en: "A D latch is a camera with the shutter open: while E is on, Q copies D. When E turns off, the photo is taken.",
      pt: "Um latch D é uma câmera com o obturador aberto: enquanto E está ligado, Q copia D. Quando E desliga, a foto é tirada.",
      hi: "D लैच खुले शटर वाले कैमरे जैसा है: जब तक E चालू है, Q, D की नक़ल करता है। जब E बंद होता है, फ़ोटो खिंच जाती है।",
      "zh-TW": "D 閂鎖器就像快門打開的相機：E 開著時，Q 複製 D。E 一關，照片就拍下來了。",
    },
    deeper: {
      en: "Latches are level-sensitive ('transparent'). Building a pipeline from them is tricky because data can race through several stages during one enable pulse — the motivation for edge-triggered flip-flops.",
      pt: "Latches são sensíveis a nível ('transparentes'). Montar um pipeline com eles é difícil porque o dado pode atravessar vários estágios num único pulso de habilitação — a motivação para flip-flops sensíveis à borda.",
      hi: "लैच लेवल-सेंसिटिव ('ट्रांसपेरेंट') होते हैं। इनसे पाइपलाइन बनाना मुश्किल है क्योंकि एक ही enable पल्स के दौरान डेटा कई स्टेज पार कर सकता है — यही एज-ट्रिगर्ड फ्लिप-फ्लॉप की प्रेरणा है।",
      "zh-TW": "閂鎖器是位準觸發的（「透明」的）。用它們來做管線很棘手，因為在一次致能脈衝裡，資料可能一口氣衝過好幾級——這正是邊緣觸發正反器出現的動機。",
    },
  },
  flipflop: {
    simple: {
      en: "A flip-flop only listens at the exact moment the clock goes up. That's how all parts of a computer stay in step.",
      pt: "Um flip-flop só escuta no instante em que o clock sobe. É assim que todas as partes de um computador andam no mesmo passo.",
      hi: "फ्लिप-फ्लॉप सिर्फ़ उसी पल सुनता है जब क्लॉक ऊपर जाती है। इसी तरह कंप्यूटर के सारे हिस्से एक ताल में चलते हैं।",
      "zh-TW": "正反器只在時脈上升的那一瞬間聽輸入。電腦的所有部分就是這樣保持同步的。",
    },
    deeper: {
      en: "Master–slave: the master is open while CLK=0, the slave while CLK=1, so data moves exactly once per rising edge. D must be stable for a setup time before the edge and a hold time after. Clock period ≥ clk→Q + critical path + setup — click 'Critical path' in the inspector to see yours.",
      pt: "Mestre–escravo: o mestre fica aberto com CLK=0, o escravo com CLK=1, então o dado anda exatamente uma vez por borda de subida. D precisa estar estável um tempo de setup antes da borda e um tempo de hold depois. Período do clock ≥ clk→Q + caminho crítico + setup — clique em 'Caminho crítico' no inspetor para ver o seu.",
      hi: "मास्टर–स्लेव: CLK=0 पर मास्टर खुला रहता है, CLK=1 पर स्लेव, इसलिए हर राइज़िंग एज पर डेटा ठीक एक बार आगे बढ़ता है। D को एज से पहले एक सेटअप टाइम तक और बाद में एक होल्ड टाइम तक स्थिर रहना चाहिए। क्लॉक पीरियड ≥ clk→Q + क्रिटिकल पाथ + सेटअप — अपना देखने के लिए इंस्पेक्टर में 'क्रिटिकल पाथ' पर क्लिक करो।",
      "zh-TW": "主從式：CLK=0 時主級打開，CLK=1 時從級打開，所以資料在每個上升緣剛好前進一次。D 必須在邊緣之前穩定一段建立時間（setup），之後再穩定一段保持時間（hold）。時脈週期 ≥ clk→Q + 關鍵路徑 + setup——在檢視器中點「關鍵路徑」就能看到你的。",
    },
  },
  counter: {
    simple: {
      en: "Put memory and logic in a loop with a clock and you get a machine that moves through steps on its own.",
      pt: "Coloque memória e lógica em um laço com um clock e você tem uma máquina que avança por passos sozinha.",
      hi: "मेमोरी और लॉजिक को एक क्लॉक के साथ लूप में रखो, और तुम्हें एक ऐसी मशीन मिलती है जो खुद-ब-खुद एक-एक कदम आगे बढ़ती है।",
      "zh-TW": "把記憶體和邏輯接成迴路，再加上時脈，你就得到一台會自己一步步前進的機器。",
    },
    deeper: {
      en: "This is a finite-state machine: next_state = f(state, inputs), registered on each edge. Every processor is an FSM — a very big one. The program counter in a CPU and the raster scanner in a GPU are counters just like this.",
      pt: "Isto é uma máquina de estados finitos: próximo_estado = f(estado, entradas), registrado a cada borda. Todo processador é uma FSM — uma bem grande. O contador de programa de uma CPU e o varredor de uma GPU são contadores iguais a este.",
      hi: "यह एक फ़ाइनाइट-स्टेट मशीन है: next_state = f(state, inputs), जो हर एज पर रजिस्टर में दर्ज होता है। हर प्रोसेसर एक FSM है — बहुत बड़ी वाली। CPU का प्रोग्राम काउंटर और GPU का रास्टर स्कैनर बिल्कुल ऐसे ही काउंटर हैं।",
      "zh-TW": "這是有限狀態機：next_state = f(state, inputs)，在每個邊緣存進暫存器。每顆處理器都是 FSM——一個非常大的 FSM。CPU 的程式計數器和 GPU 的光柵掃描器，都是像這樣的計數器。",
    },
  },
  checker: {
    simple: {
      en: "A screen is a grid of pixels. A shader is a tiny rule that decides each pixel's colour from where it is.",
      pt: "Uma tela é uma grade de pixels. Um shader é uma pequena regra que decide a cor de cada pixel a partir de onde ele está.",
      hi: "स्क्रीन पिक्सेलों की एक ग्रिड है। शेडर एक छोटा-सा नियम है जो हर पिक्सेल का रंग उसकी जगह के हिसाब से तय करता है।",
      "zh-TW": "螢幕是由像素組成的方格。著色器是一條小規則，根據每個像素的位置決定它的顏色。",
    },
    deeper: {
      en: "GPUs run the same shader on thousands of pixels in parallel (SIMT). Because each pixel's result depends only on its own (x, y), the work is 'embarrassingly parallel' — replicate the circuit and you get more pixels per clock.",
      pt: "GPUs rodam o mesmo shader em milhares de pixels em paralelo (SIMT). Como o resultado de cada pixel depende só do seu próprio (x, y), o trabalho é 'trivialmente paralelo' — replique o circuito e você ganha mais pixels por clock.",
      hi: "GPU एक ही शेडर को हज़ारों पिक्सेल पर एक साथ चलाते हैं (SIMT)। क्योंकि हर पिक्सेल का नतीजा सिर्फ़ उसके अपने (x, y) पर निर्भर है, यह काम 'embarrassingly parallel' है — सर्किट की कॉपी बनाओ और हर क्लॉक में ज़्यादा पिक्सेल पाओ।",
      "zh-TW": "GPU 會在成千上萬個像素上同時執行同一個著色器（SIMT）。因為每個像素的結果只取決於它自己的 (x, y)，這種工作是「易平行」的——把電路複製多份，每個時脈就能算出更多像素。",
    },
  },
  blend: {
    simple: {
      en: "To halve a binary number, slide every digit one place to the right — no maths needed, just wires.",
      pt: "Para dividir um número binário por dois, deslize cada dígito uma casa para a direita — sem contas, só fios.",
      hi: "बाइनरी संख्या को आधा करने के लिए हर अंक को एक जगह दाईं ओर खिसका दो — कोई गणित नहीं, बस तार।",
      "zh-TW": "要把二進位數字減半，只要把每個位數往右移一位——不用計算，只要導線。",
    },
    deeper: {
      en: "Shifts by a constant are free in hardware. Keeping the adder's carry as the new top bit avoids overflow: that's a 5-bit intermediate result. Real GPUs do colour blending in fixed point exactly like this, often with rounding (add 1 before shifting).",
      pt: "Deslocamentos por constante são de graça em hardware. Usar o vai-um do somador como novo bit mais alto evita overflow: é um resultado intermediário de 5 bits. GPUs reais fazem mistura de cores em ponto fixo assim, muitas vezes com arredondamento (soma 1 antes de deslocar).",
      hi: "किसी स्थिर संख्या से शिफ़्ट करना हार्डवेयर में मुफ़्त है। ऐडर के कैरी को नया सबसे ऊपरी बिट बनाने से ओवरफ़्लो नहीं होता: यह 5-बिट का बीच का नतीजा है। असली GPU रंगों को फ़िक्स्ड-पॉइंट में ठीक इसी तरह मिलाते हैं, अक्सर राउंडिंग के साथ (शिफ़्ट से पहले 1 जोड़कर)।",
      "zh-TW": "以常數位移在硬體中是免費的。把加法器的進位當作新的最高位元可以避免溢位：這是一個 5 位元的中間結果。真正的 GPU 就是這樣用定點數混合顏色，常常還會四捨五入（位移前先加 1）。",
    },
  },
  alu: {
    simple: {
      en: "An ALU is a calculator with a menu. It computes every answer at once and OP picks which one comes out.",
      pt: "Uma ULA é uma calculadora com cardápio. Ela calcula todas as respostas de uma vez e OP escolhe qual sai.",
      hi: "ALU मेन्यू वाले कैलकुलेटर जैसा है। यह सारे जवाब एक साथ निकालता है और OP चुनता है कि कौन-सा बाहर आए।",
      "zh-TW": "ALU 就像一台附菜單的計算機。它一次算出所有答案，再由 OP 決定輸出哪一個。",
    },
    deeper: {
      en: "Computing all results in parallel and selecting with a mux trades area for speed. Add a register file and a program counter, decode instructions into OP, and you have a CPU. Copy that datapath many times, share one instruction stream between the copies, and you have a GPU core.",
      pt: "Calcular todos os resultados em paralelo e escolher com um mux troca área por velocidade. Adicione um banco de registradores e um contador de programa, decodifique instruções em OP e você tem uma CPU. Copie esse datapath várias vezes, compartilhe um fluxo de instruções entre as cópias e você tem um núcleo de GPU.",
      hi: "सारे नतीजे एक साथ निकालकर मल्टीप्लेक्सर से चुनना, जगह (area) देकर रफ़्तार ख़रीदना है। एक रजिस्टर फ़ाइल और प्रोग्राम काउंटर जोड़ो, इंस्ट्रक्शन को डिकोड करके OP बनाओ, और तुम्हारे पास CPU है। उस डेटापाथ की कई कॉपी बनाओ, सबके बीच एक ही इंस्ट्रक्शन स्ट्रीम बाँटो, और तुम्हारे पास एक GPU कोर है।",
      "zh-TW": "平行算出所有結果再用多工器挑選，是用面積換取速度。加上暫存器檔案和程式計數器，把指令解碼成 OP，你就有了一顆 CPU。把那條資料路徑複製很多份，讓所有副本共用同一道指令流，你就有了一個 GPU 核心。",
    },
  },
};
