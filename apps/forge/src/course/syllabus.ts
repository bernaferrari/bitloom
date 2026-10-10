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
  { en: "Digital circuits", pt: "Circuitos digitais", fr: "Circuits numériques", hi: "डिजिटल सर्किट", "zh-TW": "數位電路", "zh-CN": "数字电路" },
  { en: "Programmable machines", pt: "Máquinas programáveis", fr: "Machines programmables", hi: "प्रोग्राम होने वाली मशीनें", "zh-TW": "可程式化機器", "zh-CN": "可编程机器" },
  { en: "Computer systems", pt: "Sistemas computacionais", fr: "Systèmes informatiques", hi: "कंप्यूटर सिस्टम", "zh-TW": "電腦系統", "zh-CN": "计算机系统" },
];

export const TOPICS: Topic[] = [
  /* ===================== PART 1 ===================== */
  {
    id: "info",
    code: "L01",
    part: 0,
    status: "ready",
    title: { en: "Information", pt: "Informação", fr: "Information", hi: "सूचना (Information)", "zh-TW": "資訊", "zh-CN": "信息" },
    tagline: { en: "What a bit really is, and how to pack meaning into bits.", pt: "O que é um bit de verdade e como guardar significado em bits.", hi: "बिट असल में क्या है, और बिट्स में मतलब कैसे भरें।", "zh-TW": "位元到底是什麼，又要怎麼把意義裝進位元裡。", "zh-CN": "比特到底是什么，又怎样把意义装进比特里。" },
    sections: [
      {
        id: "what",
        title: { en: "Information is surprise", pt: "Informação é surpresa", hi: "सूचना यानी सरप्राइज़", "zh-TW": "資訊就是驚喜", "zh-CN": "信息就是“意外”" },
        simple: {
          en: "Play 'guess my number' between 1 and 64. Each yes/no answer can cut the possibilities in half, so you need at most 6 questions. Each of those answers is one bit. A message that rules out lots of possibilities carries lots of information; a message that tells you what you already knew carries none.",
          pt: "Brinque de 'adivinhe meu número' entre 1 e 64. Cada resposta sim/não pode cortar as possibilidades pela metade, então bastam 6 perguntas. Cada resposta é um bit. Uma mensagem que elimina muitas possibilidades carrega muita informação; uma que diz o que você já sabia não carrega nenhuma.",
          hi: "1 से 64 के बीच 'मेरा नंबर बूझो' खेलो। हर हाँ/ना वाला जवाब संभावनाओं को आधा कर सकता है, इसलिए तुम्हें ज़्यादा से ज़्यादा 6 सवाल चाहिए। हर जवाब एक बिट है। जो मैसेज बहुत सारी संभावनाओं को हटा दे, उसमें बहुत सूचना होती है; जो मैसेज वही बताए जो तुम पहले से जानते थे, उसमें कोई सूचना नहीं होती।",
          "zh-TW": "來玩「猜數字」吧，答案在 1 到 64 之間。每個「是／不是」的回答都能把可能性砍掉一半，所以你最多只要問 6 個問題。每一個這樣的回答就是一個位元。一則訊息如果排除了很多可能，就帶有很多資訊；如果只是告訴你早就知道的事，那它一點資訊也沒有。",
          "zh-CN": "来玩“猜数字”吧：我心里想一个 1 到 64 之间的数。每回答一次“是”或“不是”，都能把可能性砍掉一半，所以你最多问 6 个问题就能猜中。每一个这样的回答就是 1 比特。一条消息排除的可能性越多，带来的信息就越多；如果它告诉你的是你早就知道的事，那它就一点信息也没有。",
        },
        deeper: {
          en: "If a message narrows N equally likely options to M, it carries log₂(N/M) bits. More generally, learning that an event of probability p happened gives I = log₂(1/p) bits (Shannon). Fractional bits are real: one roll of two dice is log₂36 ≈ 5.17 bits, so 10 rolls need only 52 bits, not 60, if the encoding is clever.",
          pt: "Se uma mensagem reduz N opções igualmente prováveis para M, ela carrega log₂(N/M) bits. De modo geral, saber que ocorreu um evento de probabilidade p dá I = log₂(1/p) bits (Shannon). Bits fracionários são reais: um lance de dois dados vale log₂36 ≈ 5,17 bits, então 10 lances precisam só de 52 bits, não 60, com uma codificação esperta.",
          hi: "अगर कोई मैसेज N बराबर संभावना वाले विकल्पों को घटाकर M कर दे, तो उसमें log₂(N/M) बिट होते हैं। आम तौर पर, यह जानना कि p प्रायिकता (probability) वाली घटना हुई, I = log₂(1/p) बिट देता है (Shannon)। बिट के अंश भी असली होते हैं: दो पासों का एक थ्रो log₂36 ≈ 5.17 बिट है, इसलिए एन्कोडिंग चतुर हो तो 10 थ्रो के लिए 60 नहीं, सिर्फ़ 52 बिट चाहिए।",
          "zh-TW": "若一則訊息把 N 個等可能的選項縮小到 M 個，它就帶有 log₂(N/M) 位元。更一般地說，得知一個機率為 p 的事件發生了，會得到 I = log₂(1/p) 位元的資訊（夏農）。非整數的位元是真實存在的：擲一次兩顆骰子是 log₂36 ≈ 5.17 位元，所以只要編碼夠聰明，擲 10 次只需要 52 位元，而不是 60 位元。",
          "zh-CN": "若一条消息把 N 个等可能的选项缩小到 M 个，它携带 log₂(N/M) 比特的信息。更一般地，得知一个概率为 p 的事件发生，获得的信息量为 I = log₂(1/p) 比特（香农）。比特数可以是小数：掷一次两个骰子的信息量是 log₂36 ≈ 5.17 比特，所以只要编码足够巧妙，掷 10 次只需 52 比特，而不是 60 比特。",
        },
        widget: "infobits",
      },
      {
        id: "entropy",
        title: { en: "Entropy: the average surprise", pt: "Entropia: a surpresa média", hi: "एन्ट्रॉपी: औसत सरप्राइज़", "zh-TW": "熵：平均的驚喜程度", "zh-CN": "熵：平均的“意外程度”" },
        simple: {
          en: "If your friend almost always says 'yes', hearing 'yes' isn't very surprising. Entropy measures how surprising a source is on average — and it tells you the fewest bits you could ever use to write its messages down.",
          pt: "Se seu amigo quase sempre diz 'sim', ouvir 'sim' não surpreende muito. A entropia mede o quanto uma fonte surpreende em média — e diz o menor número de bits que você poderia usar para escrever suas mensagens.",
          hi: "अगर तुम्हारा दोस्त लगभग हमेशा 'हाँ' कहता है, तो 'हाँ' सुनकर ज़्यादा हैरानी नहीं होती। एन्ट्रॉपी बताती है कि कोई सोर्स औसतन कितना चौंकाता है — और यह भी कि उसके मैसेज लिखने के लिए कम से कम कितने बिट लगेंगे।",
          "zh-TW": "如果你的朋友幾乎每次都說「好」，那聽到「好」就不怎麼令人驚訝。熵衡量的是一個來源平均有多令人驚訝——它也告訴你，要把它的訊息記下來，最少需要用幾個位元。",
          "zh-CN": "如果你的朋友几乎总是回答“是”，那听到“是”就不怎么让人意外。熵衡量的是一个信息源平均有多让人意外——它还告诉你，把这个信息源的消息记下来，最少需要用多少比特。",
        },
        deeper: {
          en: "H(X) = Σ pᵢ log₂(1/pᵢ). It is maximal (log₂N) when all N symbols are equally likely and drops as the distribution gets lopsided. Shannon's source-coding theorem: no lossless code can average fewer than H bits per symbol, and good codes get arbitrarily close.",
          pt: "H(X) = Σ pᵢ log₂(1/pᵢ). É máxima (log₂N) quando os N símbolos são igualmente prováveis e cai quando a distribuição fica desigual. Teorema de Shannon: nenhum código sem perdas tem média menor que H bits por símbolo, e bons códigos chegam tão perto quanto se queira.",
          hi: "H(X) = Σ pᵢ log₂(1/pᵢ)। यह सबसे ज़्यादा (log₂N) तब होती है जब सभी N सिंबल बराबर संभावना वाले हों, और डिस्ट्रिब्यूशन जितना एकतरफ़ा होता जाए, यह उतनी घटती है। Shannon का source-coding theorem: कोई भी lossless कोड औसतन प्रति सिंबल H से कम बिट नहीं ले सकता, और अच्छे कोड इसके मनचाहे करीब पहुँच सकते हैं।",
          "zh-TW": "H(X) = Σ pᵢ log₂(1/pᵢ)。當 N 個符號出現機率都相同時，熵達到最大值（log₂N）；分布越不平均，熵就越低。夏農的信源編碼定理：任何無失真編碼的平均長度都不可能少於每個符號 H 位元，而好的編碼可以任意地逼近這個下限。",
          "zh-CN": "H(X) = Σ pᵢ log₂(1/pᵢ)。当 N 个符号等概率出现时熵取最大值 log₂N，分布越不均匀，熵越小。香农信源编码定理：任何无损编码的平均码长都不可能少于每符号 H 比特，而好的编码可以任意逼近这个下界。",
        },
        widget: "entropy",
      },
      {
        id: "binary",
        title: { en: "Counting in binary and hex", pt: "Contando em binário e hexadecimal", hi: "बाइनरी और हेक्स में गिनती", "zh-TW": "用二進位和十六進位數數", "zh-CN": "用二进制和十六进制计数" },
        simple: {
          en: "We count with ten fingers, so each place is worth 10× the next. Computers count with two, so each place is worth 2×: 1, 2, 4, 8, 16… Flip the bits below and watch the number change. Hex is a shortcut: every 4 bits become one symbol, 0–9 then A–F.",
          pt: "Contamos com dez dedos, então cada casa vale 10× a seguinte. Computadores contam com dois, então cada casa vale 2×: 1, 2, 4, 8, 16… Mude os bits abaixo e veja o número mudar. Hexadecimal é um atalho: cada 4 bits viram um símbolo, de 0–9 e depois A–F.",
          hi: "हम दस उँगलियों से गिनते हैं, इसलिए हर जगह की कीमत अगली से 10 गुना होती है। कंप्यूटर दो से गिनते हैं, इसलिए हर जगह 2 गुना: 1, 2, 4, 8, 16… नीचे बिट्स पलटो और नंबर बदलते देखो। हेक्स एक शॉर्टकट है: हर 4 बिट एक सिंबल बन जाते हैं, 0–9 और फिर A–F।",
          "zh-TW": "我們用十根手指數數，所以每一位都是下一位的 10 倍。電腦只用兩種狀態數數，所以每一位都是 2 倍：1、2、4、8、16……試著切換下面的位元，看看數字怎麼變化。十六進位是一種簡寫：每 4 個位元變成一個符號，先是 0–9，再來是 A–F。",
          "zh-CN": "我们用十根手指数数，所以每一位都是后一位的 10 倍。计算机只用两个数字，所以每一位是后一位的 2 倍：1、2、4、8、16……拨动下面的比特，看看数字怎么变化。十六进制是一种简写：每 4 个比特合成一个符号，先是 0–9，再是 A–F。",
        },
        deeper: {
          en: "An N-bit unsigned number v = Σ bᵢ·2ⁱ covers 0…2ᴺ−1. Hex groups bits from the least-significant end, so 0111 1101 0000₂ = 0x7D0 = 2000. Fixed-width arithmetic is modular: adding past 2ᴺ−1 wraps around (overflow), which hardware reports through the carry-out.",
          pt: "Um número sem sinal de N bits v = Σ bᵢ·2ⁱ cobre 0…2ᴺ−1. O hexadecimal agrupa bits a partir do menos significativo, então 0111 1101 0000₂ = 0x7D0 = 2000. Aritmética de largura fixa é modular: somar além de 2ᴺ−1 dá a volta (overflow), o que o hardware indica pelo vai-um final.",
          hi: "N-बिट unsigned नंबर v = Σ bᵢ·2ⁱ, 0…2ᴺ−1 तक की रेंज कवर करता है। हेक्स बिट्स को least-significant सिरे से ग्रुप करता है, तो 0111 1101 0000₂ = 0x7D0 = 2000। फ़िक्स्ड-विड्थ गणित modular होता है: 2ᴺ−1 से आगे जोड़ने पर नंबर घूमकर वापस आ जाता है (overflow), जिसे हार्डवेयर carry-out से बताता है।",
          "zh-TW": "一個 N 位元的無號數 v = Σ bᵢ·2ⁱ，範圍是 0…2ᴺ−1。十六進位從最低有效位那端開始分組，所以 0111 1101 0000₂ = 0x7D0 = 2000。固定寬度的運算是模運算：加超過 2ᴺ−1 就會繞回來（溢位），硬體會透過進位輸出回報這件事。",
          "zh-CN": "N 位无符号数 v = Σ bᵢ·2ⁱ，表示范围为 0…2ᴺ−1。十六进制从最低有效位开始每 4 位分一组，因此 0111 1101 0000₂ = 0x7D0 = 2000。定宽运算是模运算：加法结果超过 2ᴺ−1 就会回绕（溢出），硬件通过最高位的进位输出把它报告出来。",
        },
        widget: "numbers",
      },
      {
        id: "twos",
        title: { en: "Negative numbers: two's complement", pt: "Números negativos: complemento de dois", hi: "नेगेटिव नंबर: two's complement", "zh-TW": "負數：二補數", "zh-CN": "负数：二进制补码" },
        simple: {
          en: "Think of a car's odometer rolling backwards from 0000 to 9999: that 9999 behaves like −1. Computers do the same thing with bits: 1111 1111 means −1. To make any number negative, flip all its bits and add one.",
          pt: "Pense no hodômetro de um carro voltando de 0000 para 9999: esse 9999 se comporta como −1. Computadores fazem o mesmo com bits: 1111 1111 significa −1. Para deixar um número negativo, inverta todos os bits e some um.",
          hi: "सोचो गाड़ी का ओडोमीटर 0000 से उल्टा घूमकर 9999 पर पहुँच जाए: वह 9999 असल में −1 जैसा बर्ताव करता है। कंप्यूटर बिट्स के साथ यही करते हैं: 1111 1111 का मतलब −1 है। किसी भी नंबर को नेगेटिव बनाने के लिए उसके सारे बिट पलटो और एक जोड़ दो।",
          "zh-TW": "想像汽車的里程表從 0000 往回倒轉到 9999：這個 9999 的表現就像 −1。電腦用位元做一模一樣的事：1111 1111 代表 −1。要把任何數變成負數，就把它所有的位元反轉，再加一。",
          "zh-CN": "想象汽车的里程表从 0000 往回倒，变成了 9999：这个 9999 就相当于 −1。计算机用比特做的是同样的事：1111 1111 表示 −1。想把任何一个数变成负数，只要把它的每一位都取反，再加 1。",
        },
        deeper: {
          en: "In two's complement the top bit has weight −2ᴺ⁻¹, giving the range −2ᴺ⁻¹…2ᴺ⁻¹−1 with a single zero. Because −x ≡ ~x + 1 (mod 2ᴺ), subtraction A − B is just A + ~B + 1: the same adder with an inverter and carry-in 1. That's why every ALU uses it.",
          pt: "No complemento de dois o bit mais alto tem peso −2ᴺ⁻¹, dando o intervalo −2ᴺ⁻¹…2ᴺ⁻¹−1 com um único zero. Como −x ≡ ~x + 1 (mod 2ᴺ), a subtração A − B é só A + ~B + 1: o mesmo somador com um inversor e vai-um de entrada 1. Por isso toda ULA usa esse formato.",
          hi: "Two's complement में सबसे ऊपर वाले बिट का वज़न −2ᴺ⁻¹ होता है, जिससे रेंज −2ᴺ⁻¹…2ᴺ⁻¹−1 बनती है और ज़ीरो सिर्फ़ एक होता है। क्योंकि −x ≡ ~x + 1 (mod 2ᴺ), घटाना A − B बस A + ~B + 1 है: वही adder, साथ में एक इन्वर्टर और carry-in 1। इसीलिए हर ALU इसे इस्तेमाल करता है।",
          "zh-TW": "在二補數中，最高位元的權重是 −2ᴺ⁻¹，因此範圍是 −2ᴺ⁻¹…2ᴺ⁻¹−1，而且只有一個零。因為 −x ≡ ~x + 1 (mod 2ᴺ)，減法 A − B 就只是 A + ~B + 1：同一個加法器，加上反相器並把進位輸入設為 1。這就是每個 ALU 都採用它的原因。",
          "zh-CN": "在二进制补码中，最高位的权重是 −2ᴺ⁻¹，表示范围为 −2ᴺ⁻¹…2ᴺ⁻¹−1，而且零只有一种表示。由于 −x ≡ ~x + 1 (mod 2ᴺ)，减法 A − B 就是 A + ~B + 1：用同一个加法器，加上一组反相器并令进位输入为 1 即可。这正是每个 ALU 都采用补码的原因。",
        },
        widget: "twos",
      },
      {
        id: "huffman",
        title: { en: "Shorter codes for common things", pt: "Códigos curtos para coisas comuns", hi: "आम चीज़ों के लिए छोटे कोड", "zh-TW": "常見的東西用比較短的碼", "zh-CN": "常见的东西用短编码" },
        simple: {
          en: "In Morse code the most common letter, E, is just a single dot. Giving short codes to frequent symbols and long codes to rare ones makes messages shorter. Huffman's trick builds the best such code by repeatedly joining the two rarest symbols.",
          pt: "No código Morse a letra mais comum, E, é só um ponto. Dar códigos curtos a símbolos frequentes e longos aos raros encurta as mensagens. O truque de Huffman monta o melhor código assim juntando repetidamente os dois símbolos mais raros.",
          hi: "Morse कोड में सबसे आम अक्षर E सिर्फ़ एक बिंदु है। बार-बार आने वाले सिंबल को छोटे कोड और कम आने वालों को लंबे कोड देने से मैसेज छोटे हो जाते हैं। Huffman की ट्रिक बार-बार दो सबसे कम आने वाले सिंबल को जोड़कर सबसे अच्छा ऐसा कोड बनाती है।",
          "zh-TW": "在摩斯電碼裡，最常見的字母 E 只是一個點。把短碼分給常出現的符號、長碼分給少見的符號，訊息就會變短。霍夫曼的妙招是：一再把最少見的兩個符號合併起來，就能建出最好的這種編碼。",
          "zh-CN": "在莫尔斯电码里，最常用的字母 E 只用一个“点”表示。给常见的符号短编码、给罕见的符号长编码，消息就能变短。哈夫曼的妙招是：反复把最罕见的两个符号合并起来，就能造出最好的这种编码。",
        },
        deeper: {
          en: "A prefix-free code is a binary tree with symbols at the leaves, so decoding is unambiguous. Huffman's greedy merge yields an optimal prefix code for symbol-by-symbol encoding; its average length L satisfies H ≤ L < H + 1. Encoding blocks of symbols, or arithmetic coding, closes the remaining gap.",
          pt: "Um código livre de prefixo é uma árvore binária com símbolos nas folhas, então a decodificação é inequívoca. A junção gulosa de Huffman produz um código de prefixo ótimo símbolo a símbolo; seu comprimento médio L satisfaz H ≤ L < H + 1. Codificar blocos de símbolos, ou codificação aritmética, fecha a diferença restante.",
          hi: "Prefix-free कोड एक बाइनरी ट्री है जिसकी पत्तियों (leaves) पर सिंबल होते हैं, इसलिए डिकोडिंग में कोई भ्रम नहीं होता। Huffman का greedy merge सिंबल-दर-सिंबल एन्कोडिंग के लिए optimal prefix कोड देता है; इसकी औसत लंबाई L के लिए H ≤ L < H + 1। सिंबल्स के ब्लॉक एन्कोड करने से, या arithmetic coding से, बाकी का फ़र्क भी मिट जाता है।",
          "zh-TW": "前綴碼（prefix-free code）就是一棵符號都在葉節點上的二元樹，因此解碼不會有歧義。霍夫曼的貪婪合併法可以得到逐符號編碼下的最佳前綴碼；其平均長度 L 滿足 H ≤ L < H + 1。把多個符號組成區塊來編碼，或使用算術編碼，可以補上剩下的差距。",
          "zh-CN": "前缀码（无前缀码）对应一棵二叉树，符号都位于叶子上，因此译码没有歧义。哈夫曼贪心合并算法能得到逐符号编码下最优的前缀码，其平均码长 L 满足 H ≤ L < H + 1。对符号分组编码，或者采用算术编码，可以进一步缩小剩下的差距。",
        },
        widget: "huffman",
      },
      {
        id: "errors",
        title: { en: "Catching and fixing errors", pt: "Detectando e corrigindo erros", hi: "गलतियाँ पकड़ना और सुधारना", "zh-TW": "偵測並更正錯誤", "zh-CN": "检错与纠错" },
        simple: {
          en: "A cosmic ray can flip a bit in memory. Add one extra 'parity' bit that makes the count of 1s even, and any single flip becomes obvious. Add a few more clever bits and you can even tell which bit flipped — and flip it back.",
          pt: "Um raio cósmico pode inverter um bit na memória. Some um bit extra de 'paridade' que deixa a quantidade de 1s par, e qualquer inversão fica evidente. Com mais alguns bits espertos dá até para saber qual bit inverteu — e desinverter.",
          hi: "एक कॉस्मिक किरण मेमोरी में किसी बिट को पलट सकती है। एक एक्स्ट्रा 'parity' बिट जोड़ो जो 1s की गिनती को सम (even) बना दे, तो कोई भी एक बिट पलटना तुरंत पकड़ में आ जाता है। कुछ और चतुर बिट जोड़ो, तो तुम यह भी बता सकते हो कि कौन-सा बिट पलटा — और उसे वापस ठीक कर सकते हो।",
          "zh-TW": "一道宇宙射線可能會把記憶體裡的某個位元翻轉。加上一個額外的「同位」位元，讓 1 的個數變成偶數，任何單一翻轉就會一眼被看出來。再多加幾個巧妙的位元，你甚至能知道是哪一個位元翻轉了——然後把它翻回來。",
          "zh-CN": "一束宇宙射线就可能把内存里的某个比特翻转。加上一个额外的“奇偶校验位”，让 1 的个数总是偶数，那么任何一个比特翻转都会立刻露馅。再巧妙地多加几个比特，你甚至能知道是哪一位翻转了——然后把它翻回来。",
        },
        deeper: {
          en: "The Hamming distance between codewords is the number of differing bits. A code with minimum distance d detects d−1 errors and corrects ⌊(d−1)/2⌋. Parity gives d = 2. Hamming(7,4) adds 3 check bits for d = 3; the syndrome (recomputed parities) spells out the position of a single flipped bit.",
          pt: "A distância de Hamming entre palavras-código é o número de bits diferentes. Um código com distância mínima d detecta d−1 erros e corrige ⌊(d−1)/2⌋. Paridade dá d = 2. Hamming(7,4) adiciona 3 bits de verificação para d = 3; a síndrome (paridades recalculadas) indica a posição do bit invertido.",
          hi: "दो codewords के बीच Hamming distance उनके अलग-अलग बिट्स की गिनती है। जिस कोड की minimum distance d हो, वह d−1 एरर पकड़ता है और ⌊(d−1)/2⌋ ठीक करता है। Parity से d = 2 मिलता है। Hamming(7,4) में 3 check बिट जुड़ते हैं और d = 3 होता है; syndrome (दोबारा गिनी गई parities) सीधे उस एक पलटे बिट की पोज़ीशन बता देता है।",
          "zh-TW": "碼字之間的漢明距離，就是它們不同的位元數。最小距離為 d 的編碼可以偵測 d−1 個錯誤，並更正 ⌊(d−1)/2⌋ 個錯誤。同位檢查給出 d = 2。Hamming(7,4) 加入 3 個檢查位元，使 d = 3；徵狀（重新計算的同位值）會直接指出單一翻轉位元的位置。",
          "zh-CN": "两个码字之间的汉明距离是它们不同的比特数。最小码距为 d 的编码能检测 d−1 个错误，纠正 ⌊(d−1)/2⌋ 个错误。奇偶校验的 d = 2。汉明码 (7,4) 增加 3 个校验位，使 d = 3；校验子（重新计算出的奇偶校验结果）恰好指出单个出错比特的位置。",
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
    title: { en: "The digital abstraction", pt: "A abstração digital", fr: "L’abstraction numérique", hi: "डिजिटल abstraction", "zh-TW": "數位抽象化", "zh-CN": "数字抽象" },
    tagline: { en: "How messy voltages become clean 0s and 1s.", pt: "Como tensões bagunçadas viram 0s e 1s limpos.", hi: "गड़बड़ वोल्टेज कैसे साफ़-सुथरे 0 और 1 बनते हैं।", "zh-TW": "雜亂的電壓如何變成乾淨的 0 和 1。", "zh-CN": "杂乱的电压如何变成干净的 0 和 1。" },
    sections: [
      {
        id: "why",
        title: { en: "Why digital?", pt: "Por que digital?", hi: "डिजिटल ही क्यों?", "zh-TW": "為什麼要數位？", "zh-CN": "为什么要用数字电路？" },
        simple: {
          en: "Whisper a sentence down a line of 20 friends and it comes out garbled. But if each friend may only say 'yes' or 'no', the message survives. Digital circuits work the same way: every gate cleans the signal up before passing it on.",
          pt: "Cochiche uma frase numa fila de 20 amigos e ela chega embaralhada. Mas se cada amigo só puder dizer 'sim' ou 'não', a mensagem sobrevive. Circuitos digitais funcionam assim: cada porta limpa o sinal antes de passá-lo adiante.",
          hi: "20 दोस्तों की लाइन में एक वाक्य फुसफुसाकर आगे बढ़ाओ, तो आखिर तक वह बिगड़ जाता है। लेकिन अगर हर दोस्त सिर्फ़ 'हाँ' या 'ना' कह सके, तो मैसेज बच जाता है। डिजिटल सर्किट भी ऐसे ही काम करते हैं: हर गेट सिग्नल को आगे भेजने से पहले साफ़ कर देता है।",
          "zh-TW": "把一句話用悄悄話傳給排成一列的 20 個朋友，最後傳出來的一定亂七八糟。但如果每個朋友只能說「是」或「不是」，訊息就能完整保留下來。數位電路也是這樣運作的：每個邏輯閘在把訊號傳下去之前，都會先把它整理乾淨。",
          "zh-CN": "让 20 个朋友排成一排，悄悄传一句话，传到最后多半已经面目全非。可如果每个人只能说“是”或“不是”，消息就能完好地传下去。数字电路也是这样：每个逻辑门都会先把信号“擦干净”，再传给下一个。",
        },
        deeper: {
          en: "Analog values accumulate noise additively through a system. Digital devices quantise: as long as noise stays within the noise margins, each stage restores the signal to a valid level, so errors don't accumulate. This is what lets us compose billions of devices.",
          pt: "Valores analógicos acumulam ruído de forma aditiva. Dispositivos digitais quantizam: enquanto o ruído ficar dentro das margens de ruído, cada estágio restaura o sinal a um nível válido, então erros não se acumulam. É isso que permite compor bilhões de dispositivos.",
          hi: "एनालॉग वैल्यू पूरे सिस्टम में noise को जोड़ती चली जाती हैं। डिजिटल डिवाइस quantise करते हैं: जब तक noise, noise margin के अंदर है, हर स्टेज सिग्नल को फिर से वैलिड लेवल पर ले आती है, इसलिए एरर जमा नहीं होते। इसी वजह से हम अरबों डिवाइस को आपस में जोड़ पाते हैं।",
          "zh-TW": "類比數值在系統中傳遞時，雜訊會不斷累加。數位元件則會量化：只要雜訊維持在雜訊邊限之內，每一級都會把訊號恢復成有效的準位，錯誤因此不會累積。正是這一點，讓我們能把數十億個元件組合在一起。",
          "zh-CN": "在模拟系统中，噪声会逐级叠加。数字器件则进行量化：只要噪声不超出噪声容限，每一级都会把信号恢复到有效电平，误差不会累积。正因如此，我们才能把数十亿个器件组合在一起。",
        },
        widget: "noise",
      },
      {
        id: "levels",
        title: { en: "Voltages, thresholds and noise margins", pt: "Tensões, limiares e margens de ruído", hi: "वोल्टेज, थ्रेशोल्ड और noise margin", "zh-TW": "電壓、臨界值與雜訊邊限", "zh-CN": "电压、阈值与噪声容限" },
        simple: {
          en: "A gate promises to send 'low' below one voltage and 'high' above another. It also promises to understand anything a bit worse than that. The gap between what it sends and what it accepts is a safety cushion for noise.",
          pt: "Uma porta promete enviar 'baixo' abaixo de uma tensão e 'alto' acima de outra. Ela também promete entender qualquer coisa um pouco pior que isso. A diferença entre o que envia e o que aceita é uma almofada de segurança contra ruído.",
          hi: "एक गेट वादा करता है कि वह एक वोल्टेज से नीचे 'low' और दूसरे से ऊपर 'high' भेजेगा। वह यह भी वादा करता है कि उससे थोड़ा खराब सिग्नल भी समझ लेगा। जो वह भेजता है और जो वह मानता है, उनके बीच का फ़ासला noise के लिए एक सुरक्षा गद्दी है।",
          "zh-TW": "一個邏輯閘保證：送出「低」時會低於某個電壓，送出「高」時會高於另一個電壓。它也保證能看懂比這稍微差一點的訊號。它「送出的」和「能接受的」之間的落差，就是對抗雜訊的安全緩衝。",
          "zh-CN": "逻辑门承诺：输出“低”时电压低于某个值，输出“高”时电压高于另一个值。它还承诺：输入比这稍差一点的信号，它也能正确识别。“发出的”和“接受的”之间的差距，就是给噪声留的安全垫。",
        },
        deeper: {
          en: "Outputs guarantee V < V_OL or V > V_OH; inputs accept V < V_IL as 0 and V > V_IH as 1, with V_OL < V_IL < V_IH < V_OH. Noise margins are NM_L = V_IL − V_OL and NM_H = V_OH − V_IH. The forbidden zone between V_IL and V_IH forces the voltage transfer curve to have gain > 1 there, so valid devices must be nonlinear amplifiers.",
          pt: "Saídas garantem V < V_OL ou V > V_OH; entradas aceitam V < V_IL como 0 e V > V_IH como 1, com V_OL < V_IL < V_IH < V_OH. As margens são NM_L = V_IL − V_OL e NM_H = V_OH − V_IH. A zona proibida entre V_IL e V_IH obriga a curva de transferência a ter ganho > 1 ali, então dispositivos válidos precisam ser amplificadores não lineares.",
          hi: "आउटपुट गारंटी देते हैं कि V < V_OL या V > V_OH; इनपुट V < V_IL को 0 और V > V_IH को 1 मानते हैं, जहाँ V_OL < V_IL < V_IH < V_OH। Noise margins हैं NM_L = V_IL − V_OL और NM_H = V_OH − V_IH। V_IL और V_IH के बीच का forbidden zone voltage transfer curve को वहाँ gain > 1 रखने पर मजबूर करता है, इसलिए वैलिड डिवाइस nonlinear amplifier ही होने चाहिए।",
          "zh-TW": "輸出保證 V < V_OL 或 V > V_OH；輸入則把 V < V_IL 視為 0、V > V_IH 視為 1，且 V_OL < V_IL < V_IH < V_OH。雜訊邊限為 NM_L = V_IL − V_OL 與 NM_H = V_OH − V_IH。V_IL 與 V_IH 之間的禁止區，迫使電壓轉移曲線在該處的增益 > 1，因此有效的元件必須是非線性放大器。",
          "zh-CN": "输出保证 V < V_OL 或 V > V_OH；输入把 V < V_IL 识别为 0，把 V > V_IH 识别为 1，且 V_OL < V_IL < V_IH < V_OH。噪声容限为 NM_L = V_IL − V_OL 和 NM_H = V_OH − V_IH。V_IL 与 V_IH 之间的禁区迫使电压传输特性曲线在该区域的增益大于 1，因此合格的器件必须是非线性放大器。",
        },
        widget: "vtc",
      },
      {
        id: "static",
        title: { en: "The rules every gate follows", pt: "As regras que toda porta segue", hi: "वे नियम जो हर गेट मानता है", "zh-TW": "每個邏輯閘都遵守的規則", "zh-CN": "每个逻辑门都遵守的规则" },
        simple: {
          en: "A combinational device is a little box with inputs, outputs, a rule saying what the outputs should be, and a promise of how long it takes. Wire boxes together without loops and you get a bigger box that follows the same rules.",
          pt: "Um dispositivo combinacional é uma caixinha com entradas, saídas, uma regra dizendo quais devem ser as saídas e uma promessa de quanto tempo leva. Ligue caixas sem laços e você tem uma caixa maior que segue as mesmas regras.",
          hi: "Combinational डिवाइस एक छोटा-सा डिब्बा है: इनपुट, आउटपुट, एक नियम कि आउटपुट क्या होने चाहिए, और एक वादा कि इसमें कितना समय लगेगा। डिब्बों को बिना लूप के जोड़ो, तो एक बड़ा डिब्बा बनता है जो वही नियम मानता है।",
          "zh-TW": "組合元件就像一個小盒子：有輸入、有輸出、有一條規則說輸出應該是什麼，還有一個「要花多久」的承諾。把盒子接在一起、只要不形成迴圈，就會得到一個遵守同樣規則的更大盒子。",
          "zh-CN": "组合逻辑器件就像一个小盒子：有输入、有输出，有一条规则说明输出应该是什么，还有一个关于需要多长时间的承诺。把这些小盒子连在一起，只要不形成环路，就会得到一个遵守同样规则的大盒子。",
        },
        deeper: {
          en: "Static discipline: given valid inputs, a combinational device produces valid outputs. Its spec has a functional part (a truth table) and timing: t_PD (propagation delay, upper bound until outputs are valid) and t_CD (contamination delay, lower bound until outputs start changing). Acyclic compositions of combinational devices are combinational, with t_PD summed along the slowest path.",
          pt: "Disciplina estática: com entradas válidas, um dispositivo combinacional produz saídas válidas. Sua especificação tem uma parte funcional (tabela verdade) e uma de tempo: t_PD (atraso de propagação, limite superior até a saída ficar válida) e t_CD (atraso de contaminação, limite inferior até ela começar a mudar). Composições acíclicas são combinacionais, com t_PD somado ao longo do caminho mais lento.",
          hi: "Static discipline: वैलिड इनपुट मिलने पर combinational डिवाइस वैलिड आउटपुट देता है। इसकी spec में एक functional हिस्सा (ट्रुथ टेबल) और टाइमिंग होती है: t_PD (propagation delay, आउटपुट वैलिड होने तक की ऊपरी सीमा) और t_CD (contamination delay, आउटपुट बदलना शुरू होने तक की निचली सीमा)। Combinational डिवाइस का acyclic जोड़ भी combinational होता है, और उसका t_PD सबसे धीमे पाथ पर जोड़कर निकलता है।",
          "zh-TW": "靜態規範：給定有效的輸入，組合元件就會產生有效的輸出。它的規格包含功能部分（真值表）和時序部分：t_PD（傳播延遲，輸出變為有效所需時間的上限）與 t_CD（污染延遲，輸出開始變化所需時間的下限）。組合元件的無迴圈組合仍然是組合元件，其 t_PD 為最慢路徑上各延遲的總和。",
          "zh-CN": "静态约束（static discipline）：只要输入有效，组合逻辑器件就产生有效输出。它的规格包括功能部分（真值表）和时序部分：t_PD（传播延迟，即输出变为有效所需时间的上界）和 t_CD（污染延迟，即输出开始变化所需时间的下界）。组合逻辑器件的无环组合仍是组合逻辑器件，其 t_PD 为最慢路径上各延迟之和。",
        },
        lab: { level: "wire", label: { en: "Wire your first circuit", pt: "Ligue seu primeiro circuito", hi: "अपना पहला सर्किट जोड़ो", "zh-TW": "接出你的第一個電路", "zh-CN": "连出你的第一个电路" } },
      },
    ],
  },
  {
    id: "cmos",
    code: "L03",
    part: 0,
    status: "ready",
    title: { en: "CMOS: gates from transistors", pt: "CMOS: portas feitas de transistores", fr: "CMOS : des portes en transistors", hi: "CMOS: ट्रांजिस्टर से गेट", "zh-TW": "CMOS：用電晶體做出邏輯閘", "zh-CN": "CMOS：用晶体管搭建逻辑门" },
    tagline: { en: "Tiny switches that make every gate in every chip.", pt: "Chaves minúsculas que formam toda porta de todo chip.", hi: "छोटे-छोटे स्विच, जिनसे हर चिप का हर गेट बनता है।", "zh-TW": "構成每顆晶片中每個邏輯閘的微小開關。", "zh-CN": "构成每块芯片中每个逻辑门的微型开关。" },
    sections: [
      {
        id: "switch",
        title: { en: "A transistor is a switch", pt: "Um transistor é uma chave", hi: "ट्रांजिस्टर एक स्विच है", "zh-TW": "電晶體就是開關", "zh-CN": "晶体管就是开关" },
        simple: {
          en: "There are two kinds of transistor switch. The N kind closes when its gate is 1; the P kind closes when its gate is 0. That's all you need to know to build every logic gate.",
          pt: "Há dois tipos de transistor-chave. O tipo N fecha quando sua porta é 1; o tipo P fecha quando sua porta é 0. É tudo o que você precisa saber para construir qualquer porta lógica.",
          hi: "ट्रांजिस्टर स्विच दो तरह के होते हैं। N वाला तब बंद (चालू) होता है जब उसका गेट 1 हो; P वाला तब जब उसका गेट 0 हो। हर लॉजिक गेट बनाने के लिए बस इतना जानना काफ़ी है।",
          "zh-TW": "電晶體開關有兩種。N 型在閘極是 1 時導通；P 型在閘極是 0 時導通。只要知道這些，你就能做出每一種邏輯閘。",
          "zh-CN": "晶体管开关有两种。N 型在栅极为 1 时闭合；P 型在栅极为 0 时闭合。知道这一点，你就能搭出所有的逻辑门。",
        },
        deeper: {
          en: "An NFET conducts when V_GS exceeds its threshold, and is good at pulling outputs down to GND; a PFET conducts when V_GS is sufficiently negative and is good at pulling up to V_DD. In CMOS, NFETs form the pull-down network and PFETs the pull-up network, so in steady state there is never a path from V_DD to GND: static power is near zero.",
          pt: "Um NFET conduz quando V_GS passa do limiar e é bom em puxar saídas para GND; um PFET conduz quando V_GS é suficientemente negativo e é bom em puxar para V_DD. Em CMOS os NFETs formam a rede de pull-down e os PFETs a de pull-up, então em regime nunca há caminho de V_DD a GND: a potência estática é quase zero.",
          hi: "NFET तब कंडक्ट करता है जब V_GS उसके threshold से ज़्यादा हो, और आउटपुट को GND तक नीचे खींचने में अच्छा है; PFET तब कंडक्ट करता है जब V_GS काफ़ी नेगेटिव हो, और V_DD तक ऊपर खींचने में अच्छा है। CMOS में NFETs pull-down नेटवर्क और PFETs pull-up नेटवर्क बनाते हैं, इसलिए steady state में V_DD से GND तक कभी कोई रास्ता नहीं होता: static power लगभग ज़ीरो रहती है।",
          "zh-TW": "NFET 在 V_GS 超過臨界電壓時導通，擅長把輸出拉低到 GND；PFET 在 V_GS 夠負時導通，擅長把輸出拉高到 V_DD。在 CMOS 中，NFET 組成下拉網路、PFET 組成上拉網路，所以在穩態時，V_DD 到 GND 之間永遠不會有通路：靜態功耗幾乎為零。",
          "zh-CN": "NFET 在 V_GS 超过阈值电压时导通，擅长把输出下拉到 GND；PFET 在 V_GS 足够负时导通，擅长把输出上拉到 V_DD。在 CMOS 中，NFET 构成下拉网络，PFET 构成上拉网络，因此稳态时 V_DD 到 GND 之间永远没有通路：静态功耗几乎为零。",
        },
        widget: "cmos",
      },
      {
        id: "complement",
        title: { en: "Pull-up and pull-down are mirror images", pt: "Pull-up e pull-down são espelhos", hi: "Pull-up और pull-down एक-दूसरे की परछाईं हैं", "zh-TW": "上拉與下拉互為鏡像", "zh-CN": "上拉与下拉互为镜像" },
        simple: {
          en: "In a NAND gate the bottom switches are in a line (both must close to pull down) and the top switches are side by side (either can pull up). Swap 'in a line' and 'side by side' and you get NOR.",
          pt: "Numa porta NAND as chaves de baixo estão em fila (as duas precisam fechar para puxar para baixo) e as de cima lado a lado (qualquer uma puxa para cima). Troque 'em fila' por 'lado a lado' e você tem NOR.",
          hi: "NAND गेट में नीचे वाले स्विच एक लाइन में होते हैं (नीचे खींचने के लिए दोनों का बंद होना ज़रूरी) और ऊपर वाले अगल-बगल (कोई भी एक ऊपर खींच सकता है)। 'एक लाइन में' और 'अगल-बगल' की अदला-बदली करो, तो NOR मिल जाता है।",
          "zh-TW": "在 NAND 閘裡，下面的開關排成一列（兩個都要導通才能拉低），上面的開關並排在一起（任一個導通就能拉高）。把「排成一列」和「並排」對調，就得到 NOR 閘。",
          "zh-CN": "在与非门里，下面的开关排成一串（两个都闭合才能下拉），上面的开关并排放着（任何一个闭合都能上拉）。把“排成一串”和“并排”对调，就得到了或非门。",
        },
        deeper: {
          en: "Series NFETs implement AND in the pull-down; parallel NFETs implement OR. The pull-up is the dual network (series ↔ parallel) with PFETs, which guarantees exactly one network conducts for every input. A single CMOS stage can only implement monotonically decreasing (inverting) functions such as NAND, NOR, AOI and OAI.",
          pt: "NFETs em série implementam E no pull-down; em paralelo, OU. O pull-up é a rede dual (série ↔ paralelo) com PFETs, o que garante que exatamente uma rede conduza para cada entrada. Um único estágio CMOS só implementa funções monotonamente decrescentes (inversoras) como NAND, NOR, AOI e OAI.",
          hi: "Pull-down में series NFETs AND बनाते हैं; parallel NFETs OR। Pull-up, PFETs से बना dual नेटवर्क है (series ↔ parallel), जो पक्का करता है कि हर इनपुट पर ठीक एक नेटवर्क कंडक्ट करे। एक CMOS स्टेज सिर्फ़ monotonically decreasing (inverting) फ़ंक्शन बना सकती है, जैसे NAND, NOR, AOI और OAI।",
          "zh-TW": "串聯的 NFET 在下拉網路中實現 AND；並聯的 NFET 實現 OR。上拉網路是用 PFET 組成的對偶網路（串聯 ↔ 並聯），保證對每一種輸入都恰好只有一個網路導通。單級 CMOS 只能實現單調遞減（反相）的函數，例如 NAND、NOR、AOI 與 OAI。",
          "zh-CN": "下拉网络中，串联的 NFET 实现“与”，并联的 NFET 实现“或”。上拉网络是用 PFET 构成的对偶网络（串联 ↔ 并联），这保证了对每一种输入都恰好只有一个网络导通。单级 CMOS 只能实现单调递减（反相）的函数，例如 NAND、NOR、AOI 和 OAI。",
        },
        widget: "cmos",
        lab: { level: "not", label: { en: "Build NOT from NAND", pt: "Monte NOT com NAND", hi: "NAND से NOT बनाओ", "zh-TW": "用 NAND 做出 NOT", "zh-CN": "用与非门搭建非门" } },
      },
      {
        id: "delay",
        title: { en: "Why gates take time and use power", pt: "Por que portas demoram e gastam energia", hi: "गेट समय और बिजली क्यों लेते हैं", "zh-TW": "為什麼邏輯閘需要時間、也會耗電", "zh-CN": "逻辑门为什么需要时间、消耗功率" },
        simple: {
          en: "Every wire is like a tiny bucket that must be filled with charge (to make a 1) or emptied (to make a 0). Filling buckets takes time and energy — that's why chips get hot and why there's a speed limit.",
          pt: "Cada fio é como um baldinho que precisa ser enchido de carga (para virar 1) ou esvaziado (para virar 0). Encher baldes leva tempo e energia — é por isso que chips esquentam e há um limite de velocidade.",
          hi: "हर तार एक छोटी बाल्टी जैसा है जिसे चार्ज से भरना (1 बनाने के लिए) या खाली करना (0 बनाने के लिए) पड़ता है। बाल्टियाँ भरने में समय और ऊर्जा लगती है — इसीलिए चिप गरम होती हैं और इसीलिए स्पीड की एक सीमा है।",
          "zh-TW": "每條導線都像一個小水桶，必須裝滿電荷（變成 1）或倒空（變成 0）。裝水桶需要時間和能量——這就是晶片會發熱、而且有速度上限的原因。",
          "zh-CN": "每根导线都像一只小水桶，要装满电荷（变成 1）或者倒空（变成 0）。装水需要时间，也需要能量——这就是芯片会发热、速度有上限的原因。",
        },
        deeper: {
          en: "Gate delay ≈ R_on·C_load, where C_load is the input capacitance of the gates driven (fan-out) plus wire capacitance. Dynamic power is P ≈ α·C·V_DD²·f: halving V_DD saves 4× power but slows the transistors. Turn on slow motion (M) in the lab to see delay as gate-by-gate propagation.",
          pt: "Atraso de porta ≈ R_on·C_carga, onde C_carga é a capacitância de entrada das portas acionadas (fan-out) mais a dos fios. Potência dinâmica é P ≈ α·C·V_DD²·f: reduzir V_DD pela metade economiza 4× mas deixa os transistores mais lentos. Ligue a câmera lenta (M) no laboratório para ver o atraso porta a porta.",
          hi: "Gate delay ≈ R_on·C_load, जहाँ C_load आगे चलाए जाने वाले गेट्स की input capacitance (fan-out) और तार की capacitance का जोड़ है। Dynamic power P ≈ α·C·V_DD²·f: V_DD आधा करने से power 4× बचती है, लेकिन ट्रांजिस्टर धीमे हो जाते हैं। लैब में slow motion (M) चालू करो और delay को गेट-दर-गेट फैलते हुए देखो।",
          "zh-TW": "閘延遲 ≈ R_on·C_load，其中 C_load 是所驅動邏輯閘的輸入電容（扇出）加上導線電容。動態功耗為 P ≈ α·C·V_DD²·f：把 V_DD 減半可以省下 4 倍功耗，但電晶體會變慢。在實驗室中開啟慢動作（M），就能看到延遲以一個閘接一個閘的方式傳播。",
          "zh-CN": "门延迟 ≈ R_on·C_load，其中 C_load 是被驱动的各个门的输入电容（扇出）加上导线电容。动态功耗 P ≈ α·C·V_DD²·f：把 V_DD 减半可以省下 4 倍功耗，但晶体管也会变慢。在实验中打开慢动作（M），就能看到延迟如何一个门接一个门地传播。",
        },
        lab: { example: "half-adder", label: { en: "Watch delays in slow motion", pt: "Veja atrasos em câmera lenta", hi: "Slow motion में delay देखो", "zh-TW": "用慢動作觀察延遲", "zh-CN": "用慢动作观察延迟" } },
      },
    ],
  },
  {
    id: "comb",
    code: "L04",
    part: 0,
    status: "ready",
    title: { en: "Combinational logic", pt: "Lógica combinacional", fr: "Logique combinatoire", hi: "Combinational लॉजिक", "zh-TW": "組合邏輯", "zh-CN": "组合逻辑" },
    tagline: { en: "From a wish list to a working circuit.", pt: "De uma lista de desejos a um circuito funcionando.", hi: "इच्छाओं की लिस्ट से चलते-फिरते सर्किट तक।", "zh-TW": "從願望清單到能動的電路。", "zh-CN": "从愿望清单到能工作的电路。" },
    sections: [
      {
        id: "sop",
        title: { en: "From truth table to circuit", pt: "Da tabela verdade ao circuito", hi: "ट्रुथ टेबल से सर्किट तक", "zh-TW": "從真值表到電路", "zh-CN": "从真值表到电路" },
        simple: {
          en: "Write down every input combination and say what you want out. Then, for each row where you want a 1, build an AND that recognises that row, and OR them all together. It always works! Try it: click the outputs below, then press Build.",
          pt: "Escreva todas as combinações de entrada e diga o que você quer na saída. Depois, para cada linha com 1, monte um AND que reconhece essa linha e junte todos com um OR. Sempre funciona! Experimente: clique nas saídas abaixo e aperte Montar.",
          hi: "हर इनपुट कॉम्बिनेशन लिखो और बताओ कि आउटपुट क्या चाहिए। फिर हर उस row के लिए जहाँ तुम्हें 1 चाहिए, एक AND बनाओ जो उस row को पहचाने, और सबको OR से जोड़ दो। यह हमेशा काम करता है! आज़माओ: नीचे आउटपुट पर क्लिक करो, फिर Build दबाओ।",
          "zh-TW": "把每一種輸入組合都寫下來，再說出你想要的輸出。接著，對每一列你想要輸出 1 的地方，做一個能認出那一列的 AND，最後把它們全部 OR 起來。這招永遠有效！試試看：點選下面的輸出，然後按「建構」。",
          "zh-CN": "把每一种输入组合都写下来，并写出你想要的输出。然后，对每一行你想输出 1 的地方，搭一个能认出这一行的与门，再把它们全部用或门连起来。这个方法永远有效！试试看：点击下面的输出，然后按“构建”。",
        },
        deeper: {
          en: "Every Boolean function has a canonical sum-of-products (one minterm per 1 row). This proves {AND, OR, NOT} is universal and gives a 2-level implementation, but it can be exponentially large. Minimisation merges minterms that differ in one variable (xy + xy' = x), which is what the Karnaugh map visualises.",
          pt: "Toda função booleana tem uma soma de produtos canônica (um mintermo por linha com 1). Isso prova que {E, OU, NÃO} é universal e dá uma implementação de 2 níveis, que pode ser exponencialmente grande. A minimização junta mintermos que diferem em uma variável (xy + xy' = x), o que o mapa de Karnaugh visualiza.",
          hi: "हर Boolean फ़ंक्शन का एक canonical sum-of-products होता है (हर 1 वाली row के लिए एक minterm)। इससे साबित होता है कि {AND, OR, NOT} universal है और 2-level implementation मिलता है, लेकिन यह exponentially बड़ा हो सकता है। Minimisation उन minterms को मिलाता है जो एक ही variable में अलग हों (xy + xy' = x) — Karnaugh map यही दिखाता है।",
          "zh-TW": "每個布林函數都有標準的積之和（SOP）形式（每個輸出為 1 的列對應一個最小項）。這證明了 {AND, OR, NOT} 是通用的，並給出兩級實現，但它可能大到呈指數成長。化簡會把只差一個變數的最小項合併（xy + xy' = x），這正是卡諾圖所視覺化呈現的。",
          "zh-CN": "每个布尔函数都有一个标准的积之和形式（与或式，每个为 1 的行对应一个最小项）。这证明了 {AND, OR, NOT} 是完备的，并给出两级实现，但其规模可能呈指数级增长。化简时合并只有一个变量不同的最小项（xy + xy' = x），卡诺图正是把这一过程可视化。",
        },
        widget: "truthtable",
      },
      {
        id: "demorgan",
        title: { en: "Boolean algebra and De Morgan", pt: "Álgebra booleana e De Morgan", hi: "Boolean algebra और De Morgan", "zh-TW": "布林代數與笛摩根定律", "zh-CN": "布尔代数与德摩根定律" },
        simple: {
          en: "'Not (sunny and warm)' means 'not sunny or not warm'. That little rule, De Morgan's law, lets you swap ANDs for ORs by flipping things — and it's the trick behind building everything from NAND.",
          pt: "'Não (ensolarado e quente)' significa 'não ensolarado ou não quente'. Essa reginha, a lei de De Morgan, deixa trocar Es por OUs invertendo coisas — e é o truque para construir tudo com NAND.",
          hi: "'नहीं (धूप और गर्मी)' का मतलब है 'धूप नहीं या गर्मी नहीं'। यह छोटा-सा नियम, De Morgan का नियम, चीज़ों को उलटकर AND की जगह OR रखने देता है — और NAND से सब कुछ बनाने के पीछे यही ट्रिक है।",
          "zh-TW": "「不是（晴天而且溫暖）」的意思是「不是晴天，或者不溫暖」。這條小規則就是笛摩根定律，它讓你只要把東西反轉，就能把 AND 換成 OR——這也是用 NAND 做出一切的祕訣。",
          "zh-CN": "“不是（又晴又暖）”的意思是“不晴，或者不暖”。这条小规则就是德摩根定律，它让你通过“取反”把“与”换成“或”——这也是只用与非门就能搭出一切的秘诀。",
        },
        deeper: {
          en: "(a·b)' = a' + b' and (a + b)' = a'·b'. Together with idempotence, absorption (a + ab = a) and consensus (ab + a'c + bc = ab + a'c), these let you rewrite circuits algebraically. Bubble-pushing applies De Morgan graphically to turn AND-OR networks into NAND-NAND.",
          pt: "(a·b)' = a' + b' e (a + b)' = a'·b'. Junto com idempotência, absorção (a + ab = a) e consenso (ab + a'c + bc = ab + a'c), elas permitem reescrever circuitos algebricamente. Bubble-pushing aplica De Morgan graficamente para transformar redes E-OU em NAND-NAND.",
          hi: "(a·b)' = a' + b' और (a + b)' = a'·b'। Idempotence, absorption (a + ab = a) और consensus (ab + a'c + bc = ab + a'c) के साथ मिलकर ये सर्किट को algebra से दोबारा लिखने देते हैं। Bubble-pushing, De Morgan को चित्र के रूप में लगाकर AND-OR नेटवर्क को NAND-NAND में बदल देता है।",
          "zh-TW": "(a·b)' = a' + b' 且 (a + b)' = a'·b'。再加上冪等律、吸收律（a + ab = a）與共識定理（ab + a'c + bc = ab + a'c），就能用代數方式改寫電路。推泡法（bubble pushing）以圖形方式運用笛摩根定律，把 AND-OR 網路轉換成 NAND-NAND。",
          "zh-CN": "(a·b)' = a' + b'，(a + b)' = a'·b'。再加上幂等律、吸收律（a + ab = a）和一致性定理（ab + a'c + bc = ab + a'c），就能用代数方法改写电路。“推气泡”（bubble pushing）是德摩根定律的图形化运用，可以把与-或网络变成与非-与非网络。",
        },
        lab: { level: "or", label: { en: "Build OR from NAND", pt: "Monte OR com NAND", hi: "NAND से OR बनाओ", "zh-TW": "用 NAND 做出 OR", "zh-CN": "用与非门搭建或门" } },
      },
      {
        id: "universal",
        title: { en: "One gate to rule them all", pt: "Uma porta para todas governar", hi: "एक गेट, सब पर राज", "zh-TW": "一閘統御萬閘", "zh-CN": "一种门，搞定一切" },
        simple: {
          en: "With only NAND gates you can build NOT, AND, OR, XOR — anything. The campaign makes you prove it, one chip at a time.",
          pt: "Só com portas NAND dá para construir NOT, AND, OR, XOR — qualquer coisa. A campanha faz você provar isso, um chip de cada vez.",
          hi: "सिर्फ़ NAND गेट से तुम NOT, AND, OR, XOR — कुछ भी बना सकते हो। कैंपेन में तुम्हें यह एक-एक चिप करके साबित करना है।",
          "zh-TW": "只用 NAND 閘，你就能做出 NOT、AND、OR、XOR——任何東西都行。闖關模式會讓你一顆晶片接一顆晶片地親手證明這件事。",
          "zh-CN": "只用与非门，就能搭出非门、与门、或门、异或门——什么都行。在闯关模式里，你要一块芯片接一块芯片地亲手证明这一点。",
        },
        deeper: {
          en: "A set of gates is functionally complete if it can express every function; {NAND} and {NOR} each are. Two-level AND-OR maps directly to NAND-NAND. Real standard-cell libraries still offer many cells (AOI, OAI, MUX, XOR) because the best cell for a job saves area, delay and power.",
          pt: "Um conjunto de portas é funcionalmente completo se expressa qualquer função; {NAND} e {NOR} são. E-OU de dois níveis vira NAND-NAND diretamente. Bibliotecas reais ainda oferecem muitas células (AOI, OAI, MUX, XOR) porque a célula certa economiza área, atraso e energia.",
          hi: "गेट्स का एक सेट functionally complete है अगर वह हर फ़ंक्शन बना सके; {NAND} और {NOR} दोनों अकेले ऐसे हैं। Two-level AND-OR सीधे NAND-NAND में बदल जाता है। फिर भी असली standard-cell libraries में बहुत से cells (AOI, OAI, MUX, XOR) होते हैं, क्योंकि काम के लिए सबसे सही cell area, delay और power बचाता है।",
          "zh-TW": "若一組邏輯閘能表達所有函數，就稱它為功能完備；{NAND} 和 {NOR} 各自都是。兩級 AND-OR 可以直接對應到 NAND-NAND。實際的標準元件庫仍提供許多種元件（AOI、OAI、MUX、XOR），因為為工作挑選最合適的元件，可以節省面積、延遲與功耗。",
          "zh-CN": "如果一组门能表示所有函数，就称它是功能完备的；{NAND} 和 {NOR} 各自都是。两级与-或结构可以直接映射为与非-与非结构。实际的标准单元库仍然提供许多单元（AOI、OAI、MUX、XOR），因为为任务选对单元可以节省面积、延迟和功耗。",
        },
        lab: { level: "xor", label: { en: "Build XOR from NAND", pt: "Monte XOR com NAND", hi: "NAND से XOR बनाओ", "zh-TW": "用 NAND 做出 XOR", "zh-CN": "用与非门搭建异或门" } },
      },
      {
        id: "mux",
        title: { en: "Multiplexers and lookup tables", pt: "Multiplexadores e tabelas de consulta", hi: "मल्टीप्लेक्सर और lookup table", "zh-TW": "多工器與查找表", "zh-CN": "多路选择器与查找表" },
        simple: {
          en: "A multiplexer picks one of its inputs. If you feed its inputs with a truth table's answers and the select lines with the question, it becomes any function you like — that's how reprogrammable chips (FPGAs) work.",
          pt: "Um multiplexador escolhe uma das entradas. Se você alimentar as entradas com as respostas de uma tabela verdade e as linhas de seleção com a pergunta, ele vira qualquer função — é assim que chips reprogramáveis (FPGAs) funcionam.",
          hi: "मल्टीप्लेक्सर अपने इनपुट में से एक को चुनता है। अगर तुम उसके इनपुट में ट्रुथ टेबल के जवाब डालो और select लाइनों में सवाल, तो वह तुम्हारा मनचाहा कोई भी फ़ंक्शन बन जाता है — दोबारा प्रोग्राम होने वाली चिप (FPGA) ऐसे ही काम करती हैं।",
          "zh-TW": "多工器會從它的輸入中挑出一個。如果你把真值表的答案接到它的輸入、把問題接到選擇線，它就能變成你想要的任何函數——可重新程式化的晶片（FPGA）就是這樣運作的。",
          "zh-CN": "多路选择器会从几个输入中挑出一个。如果把真值表的答案接到它的输入上，把“问题”接到选择线上，它就能变成你想要的任何函数——可重新编程的芯片（FPGA）就是这样工作的。",
        },
        deeper: {
          en: "A 2ᴺ:1 mux with constants on its data inputs implements any N-input function: a lookup table (LUT). ROMs generalise this to many outputs. Shannon expansion f = x'·f(x=0) + x·f(x=1) is a mux too, and recursive use of it underlies BDDs and FPGA mapping.",
          pt: "Um mux 2ᴺ:1 com constantes nas entradas de dados implementa qualquer função de N entradas: uma tabela de consulta (LUT). ROMs generalizam isso para muitas saídas. A expansão de Shannon f = x'·f(x=0) + x·f(x=1) também é um mux, e seu uso recursivo está por trás de BDDs e do mapeamento em FPGAs.",
          hi: "जिस 2ᴺ:1 mux के data इनपुट पर constants हों, वह कोई भी N-इनपुट फ़ंक्शन बना देता है: एक lookup table (LUT)। ROM इसी को कई आउटपुट तक बढ़ाती है। Shannon expansion f = x'·f(x=0) + x·f(x=1) भी एक mux है, और इसका recursive इस्तेमाल BDDs और FPGA mapping की नींव है।",
          "zh-TW": "一個資料輸入接上常數的 2ᴺ:1 多工器，可以實現任何 N 輸入函數：這就是查找表（LUT）。ROM 把這個概念推廣到多個輸出。夏農展開式 f = x'·f(x=0) + x·f(x=1) 也是一個多工器，遞迴地使用它，正是 BDD 與 FPGA 映射的基礎。",
          "zh-CN": "数据输入端接常数的 2ᴺ:1 多路选择器可以实现任意 N 输入函数：这就是查找表（LUT）。ROM 把它推广到多个输出。香农展开 f = x'·f(x=0) + x·f(x=1) 本身也是一个多路选择器，递归使用它就是 BDD 和 FPGA 映射的基础。",
        },
        lab: { level: "mux", label: { en: "Build a multiplexer", pt: "Monte um multiplexador", hi: "मल्टीप्लेक्सर बनाओ", "zh-TW": "做出一個多工器", "zh-CN": "搭建一个多路选择器" } },
      },
    ],
  },
  {
    id: "seq",
    code: "L05",
    part: 0,
    status: "ready",
    title: { en: "Sequential logic", pt: "Lógica sequencial", fr: "Logique séquentielle", hi: "Sequential लॉजिक", "zh-TW": "循序邏輯", "zh-CN": "时序逻辑" },
    tagline: { en: "Circuits that remember.", pt: "Circuitos que lembram.", hi: "ऐसे सर्किट जो याद रखते हैं।", "zh-TW": "會記憶的電路。", "zh-CN": "会记忆的电路。" },
    sections: [
      {
        id: "feedback",
        title: { en: "Memory from a loop", pt: "Memória a partir de um laço", hi: "लूप से मेमोरी", "zh-TW": "用迴圈做出記憶", "zh-CN": "用环路实现记忆" },
        simple: {
          en: "Connect two gates so each one's output feeds the other's input. Push it one way and it stays that way, even after you let go. You've just stored a bit!",
          pt: "Ligue duas portas para que a saída de cada uma alimente a entrada da outra. Empurre para um lado e ela fica assim, mesmo depois de soltar. Você acabou de guardar um bit!",
          hi: "दो गेट ऐसे जोड़ो कि हर एक का आउटपुट दूसरे के इनपुट में जाए। एक तरफ़ धक्का दो, तो वह उसी तरफ़ रहता है, छोड़ने के बाद भी। तुमने अभी-अभी एक बिट स्टोर कर लिया!",
          "zh-TW": "把兩個邏輯閘接起來，讓彼此的輸出接到對方的輸入。往一邊推它一下，它就會一直保持那樣，就算你放手也一樣。你剛剛儲存了一個位元！",
          "zh-CN": "把两个门连起来，让每个门的输出都接到另一个门的输入上。往一个方向推它一下，它就会一直保持那个状态，即使你松手也不变。你刚刚存下了一个比特！",
        },
        deeper: {
          en: "A loop with positive gain has two stable equilibria (0 and 1) and one unstable one in between. Cross-coupled NANDs form an S̅R̅ latch. Feedback breaks the combinational model — outputs depend on history — so we need new timing rules.",
          pt: "Um laço com ganho positivo tem dois equilíbrios estáveis (0 e 1) e um instável no meio. NANDs acoplados formam um latch S̅R̅. A realimentação quebra o modelo combinacional — as saídas dependem do histórico — então precisamos de novas regras de tempo.",
          hi: "Positive gain वाले लूप के दो stable equilibrium (0 और 1) होते हैं और बीच में एक unstable। Cross-coupled NANDs एक S̅R̅ लैच बनाते हैं। Feedback combinational मॉडल को तोड़ देता है — आउटपुट इतिहास पर निर्भर करते हैं — इसलिए हमें टाइमिंग के नए नियम चाहिए।",
          "zh-TW": "正增益的迴圈有兩個穩定平衡點（0 和 1），中間還有一個不穩定的平衡點。交叉耦合的兩個 NAND 閘構成 S̅R̅ 閂鎖器。回授會打破組合邏輯的模型——輸出取決於過去的歷史——所以我們需要新的時序規則。",
          "zh-CN": "正增益的环路有两个稳定平衡点（0 和 1），中间还有一个不稳定平衡点。交叉耦合的两个与非门构成 S̅R̅ 锁存器。反馈打破了组合逻辑模型——输出取决于历史——所以我们需要新的时序规则。",
        },
        lab: { level: "latch", label: { en: "Build a latch", pt: "Monte um latch", hi: "लैच बनाओ", "zh-TW": "做出一個閂鎖器", "zh-CN": "搭建一个锁存器" } },
      },
      {
        id: "edges",
        title: { en: "Latches and flip-flops", pt: "Latches e flip-flops", hi: "लैच और फ्लिप-फ्लॉप", "zh-TW": "閂鎖器與正反器", "zh-CN": "锁存器与触发器" },
        simple: {
          en: "A latch copies its input while a door is open. A flip-flop is two latches whose doors take turns, so it only grabs a new value at the exact moment the clock ticks. That's what keeps a whole computer marching in step.",
          pt: "Um latch copia a entrada enquanto uma porta está aberta. Um flip-flop são dois latches que se revezam, então ele só pega um valor novo no instante em que o clock bate. É isso que mantém um computador inteiro no mesmo passo.",
          hi: "लैच तब तक अपना इनपुट कॉपी करता है जब तक एक दरवाज़ा खुला है। फ्लिप-फ्लॉप दो लैच हैं जिनके दरवाज़े बारी-बारी से खुलते हैं, इसलिए वह नई वैल्यू ठीक उसी पल पकड़ता है जब क्लॉक टिक करती है। इसी से पूरा कंप्यूटर एक ताल में कदम मिलाकर चलता है।",
          "zh-TW": "閂鎖器在門打開的時候會複製它的輸入。正反器是兩個輪流開門的閂鎖器，所以它只會在時脈「滴答」的那一瞬間抓取新的值。這就是讓整台電腦步伐一致前進的關鍵。",
          "zh-CN": "锁存器在“门”打开的时候照抄输入。触发器是两个锁存器，它们的“门”轮流打开，所以它只在时钟“滴答”的那一瞬间抓取新值。正是这一点，让整台计算机步调一致地前进。",
        },
        deeper: {
          en: "A D latch is a mux with feedback: Q = G ? D : Q. Two latches with complementary enables form an edge-triggered (master-slave) flip-flop. Registers built from flip-flops let us break every feedback loop with a clocked element, giving the synchronous single-clock discipline.",
          pt: "Um latch D é um mux com realimentação: Q = G ? D : Q. Dois latches com habilitações complementares formam um flip-flop sensível à borda (mestre-escravo). Registradores de flip-flops quebram todo laço com um elemento sincronizado, dando a disciplina síncrona de um só clock.",
          hi: "D लैच feedback वाला एक mux है: Q = G ? D : Q। उल्टे (complementary) enable वाले दो लैच मिलकर edge-triggered (master-slave) फ्लिप-फ्लॉप बनाते हैं। फ्लिप-फ्लॉप से बने रजिस्टर हमें हर feedback लूप को एक क्लॉक वाले element से तोड़ने देते हैं, जिससे synchronous single-clock discipline मिलता है।",
          "zh-TW": "D 閂鎖器是帶有回授的多工器：Q = G ? D : Q。兩個致能訊號互補的閂鎖器構成邊緣觸發（主從式）正反器。用正反器組成的暫存器，讓我們能用時脈控制的元件打斷每一條回授迴圈，形成同步單一時脈的設計規範。",
          "zh-CN": "D 锁存器就是带反馈的多路选择器：Q = G ? D : Q。两个使能信号互补的锁存器构成边沿触发（主从式）触发器。用触发器构成的寄存器让我们能用时钟控制的元件打断每一条反馈环路，从而形成同步单时钟设计规范。",
        },
        lab: { level: "flipflop", label: { en: "Build a flip-flop", pt: "Monte um flip-flop", hi: "फ्लिप-फ्लॉप बनाओ", "zh-TW": "做出一個正反器", "zh-CN": "搭建一个触发器" } },
      },
      {
        id: "timing",
        title: { en: "Setup, hold and the speed limit", pt: "Setup, hold e o limite de velocidade", hi: "सेटअप, होल्ड और स्पीड की सीमा", "zh-TW": "建立時間、保持時間與速度上限", "zh-CN": "建立时间、保持时间与速度上限" },
        simple: {
          en: "A flip-flop is like a photographer: the subject must stand still a moment before and after the click, or the photo is blurry. Drag the data change below and see when the photo comes out sharp.",
          pt: "Um flip-flop é como um fotógrafo: a pessoa precisa ficar parada um instante antes e depois do clique, senão a foto sai borrada. Arraste a mudança do dado abaixo e veja quando a foto sai nítida.",
          hi: "फ्लिप-फ्लॉप एक फ़ोटोग्राफ़र जैसा है: क्लिक के थोड़ा पहले और थोड़ा बाद तक सामने वाले को स्थिर रहना पड़ता है, नहीं तो फ़ोटो धुंधली आती है। नीचे data बदलने का पल खिसकाओ और देखो कब फ़ोटो साफ़ आती है।",
          "zh-TW": "正反器就像攝影師：被拍的人在按下快門前後都要靜止一下下，不然照片會糊掉。拖動下面的資料變化時間點，看看什麼時候照片會清楚。",
          "zh-CN": "触发器就像摄影师：按下快门的前后一小会儿，被拍的人都得站着别动，否则照片就糊了。拖动下面数据变化的时刻，看看什么时候照片能拍清楚。",
        },
        deeper: {
          en: "D must be stable t_SETUP before and t_HOLD after the active edge. For a register-to-register path: t_CLK ≥ t_PD,reg + t_PD,logic + t_SETUP, and t_CD,reg + t_CD,logic ≥ t_HOLD. The first limits clock frequency; the second, if violated, cannot be fixed by slowing the clock.",
          pt: "D precisa estar estável t_SETUP antes e t_HOLD depois da borda ativa. Num caminho registrador-a-registrador: t_CLK ≥ t_PD,reg + t_PD,lógica + t_SETUP, e t_CD,reg + t_CD,lógica ≥ t_HOLD. A primeira limita a frequência; a segunda, se violada, não se resolve desacelerando o clock.",
          hi: "Active edge से t_SETUP पहले और t_HOLD बाद तक D स्थिर रहना चाहिए। रजिस्टर-से-रजिस्टर पाथ के लिए: t_CLK ≥ t_PD,reg + t_PD,logic + t_SETUP, और t_CD,reg + t_CD,logic ≥ t_HOLD। पहली शर्त क्लॉक frequency को सीमित करती है; दूसरी टूट जाए, तो क्लॉक धीमी करने से भी ठीक नहीं होती।",
          "zh-TW": "D 必須在有效邊緣之前穩定 t_SETUP、之後穩定 t_HOLD。對於暫存器到暫存器的路徑：t_CLK ≥ t_PD,reg + t_PD,logic + t_SETUP，且 t_CD,reg + t_CD,logic ≥ t_HOLD。前者限制了時脈頻率；後者一旦違反，就無法靠降低時脈來修正。",
          "zh-CN": "D 必须在有效时钟沿之前 t_SETUP、之后 t_HOLD 的时间内保持稳定。对于寄存器到寄存器的路径：t_CLK ≥ t_PD,reg + t_PD,logic + t_SETUP，且 t_CD,reg + t_CD,logic ≥ t_HOLD。前者限制了时钟频率；后者一旦被违反，无法靠降低时钟频率来修复。",
        },
        widget: "setuphold",
      },
      {
        id: "metastable",
        title: { en: "Metastability", pt: "Metaestabilidade", hi: "मेटास्टेबिलिटी", "zh-TW": "亞穩態", "zh-CN": "亚稳态" },
        simple: {
          en: "Balance a pencil on its tip: it will fall, but you can't say when or which way. If a flip-flop's input changes at exactly the wrong moment, it can get stuck 'balanced' like that for a while.",
          pt: "Equilibre um lápis na ponta: ele vai cair, mas você não sabe quando nem para que lado. Se a entrada de um flip-flop muda no momento exato errado, ele pode ficar 'equilibrado' assim por um tempo.",
          hi: "एक पेंसिल को उसकी नोक पर खड़ा करो: वह गिरेगी ज़रूर, लेकिन तुम नहीं बता सकते कब और किस तरफ़। अगर फ्लिप-फ्लॉप का इनपुट ठीक गलत पल पर बदले, तो वह कुछ देर ऐसे ही 'संतुलन' में अटक सकता है।",
          "zh-TW": "把一支鉛筆用筆尖立起來：它一定會倒，但你說不準什麼時候、往哪邊倒。如果正反器的輸入剛好在最糟的那一刻改變，它就可能像這樣「卡在平衡點」上一陣子。",
          "zh-CN": "把一支铅笔笔尖朝下立住：它迟早会倒，但你说不准什么时候倒、往哪边倒。如果触发器的输入恰好在最不该变的那一刻变化，它也可能像这样“悬”在中间一段时间。",
        },
        deeper: {
          en: "Any bistable element has an unstable equilibrium, and an input sampled during the setup/hold window can leave it there. The probability of still being undecided after time t falls as e^(−t/τ), so synchronisers simply wait (one or two extra flip-flops) to make failures astronomically rare — never impossible.",
          pt: "Todo elemento biestável tem um equilíbrio instável, e uma entrada amostrada dentro da janela de setup/hold pode deixá-lo ali. A probabilidade de ainda estar indeciso após t cai como e^(−t/τ), então sincronizadores apenas esperam (um ou dois flip-flops extras) para tornar falhas astronomicamente raras — nunca impossíveis.",
          hi: "हर bistable element का एक unstable equilibrium होता है, और सेटअप/होल्ड विंडो के दौरान sample किया गया इनपुट उसे वहीं छोड़ सकता है। समय t के बाद भी फ़ैसला न होने की प्रायिकता e^(−t/τ) की तरह घटती है, इसलिए synchroniser बस इंतज़ार करते हैं (एक या दो एक्स्ट्रा फ्लिप-फ्लॉप) ताकि failure बेहद दुर्लभ हो जाए — लेकिन असंभव कभी नहीं।",
          "zh-TW": "任何雙穩態元件都有一個不穩定的平衡點，在建立／保持時間窗內取樣的輸入，可能會讓它停在那裡。經過時間 t 後仍未決定的機率以 e^(−t/τ) 遞減，所以同步器只要等待（多加一兩個正反器），就能讓失敗變得極其罕見——但永遠不會是不可能。",
          "zh-CN": "任何双稳态元件都有一个不稳定平衡点，在建立/保持时间窗口内采样的输入可能把它留在那里。经过时间 t 后仍未做出判决的概率按 e^(−t/τ) 下降，因此同步器的做法就是等待（多加一两级触发器），让失效变得极其罕见——但永远不会绝对不可能。",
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
    title: { en: "Finite state machines", pt: "Máquinas de estados finitos", fr: "Machines à états finis", hi: "Finite state machines", "zh-TW": "有限狀態機", "zh-CN": "有限状态机" },
    tagline: { en: "Machines that follow a script.", pt: "Máquinas que seguem um roteiro.", hi: "स्क्रिप्ट पर चलने वाली मशीनें।", "zh-TW": "照著劇本走的機器。", "zh-CN": "按剧本行事的机器。" },
    sections: [
      {
        id: "states",
        title: { en: "State + rules = machine", pt: "Estado + regras = máquina", hi: "स्टेट + नियम = मशीन", "zh-TW": "狀態 + 規則 = 機器", "zh-CN": "状态 + 规则 = 机器" },
        simple: {
          en: "A vending machine remembers how much money you've put in (its state). Each coin moves it to a new state, and some states give you a snack. Drawing the states as circles and the moves as arrows makes any machine easy to design.",
          pt: "Uma máquina de lanches lembra quanto dinheiro você colocou (seu estado). Cada moeda leva a um novo estado, e alguns estados te dão um lanche. Desenhar os estados como círculos e as mudanças como setas deixa qualquer máquina fácil de projetar.",
          hi: "वेंडिंग मशीन याद रखती है कि तुमने कितने पैसे डाले (यही उसकी स्टेट है)। हर सिक्का उसे नई स्टेट में ले जाता है, और कुछ स्टेट तुम्हें स्नैक दे देती हैं। स्टेट्स को गोलों और बदलावों को तीरों की तरह बनाने से कोई भी मशीन डिज़ाइन करना आसान हो जाता है।",
          "zh-TW": "販賣機會記得你投了多少錢（這就是它的狀態）。每投一枚硬幣，它就移到一個新的狀態，有些狀態會掉出零食給你。把狀態畫成圓圈、把移動畫成箭頭，任何機器都能輕鬆設計出來。",
          "zh-CN": "自动售货机会记住你已经投了多少钱（这就是它的状态）。每投一枚硬币，它就转到一个新状态，有些状态会给你吐出零食。把状态画成圆圈、把转换画成箭头，设计任何机器都变得很容易。",
        },
        deeper: {
          en: "An FSM is a register holding the state plus combinational logic computing next-state = f(state, input) and output = g(state[, input]). Moore machines output from state only; Mealy machines also from input. With k state bits you get at most 2ᵏ states, so the machine cannot count unboundedly — it is finite.",
          pt: "Uma FSM é um registrador com o estado mais lógica combinacional que calcula próximo = f(estado, entrada) e saída = g(estado[, entrada]). Máquinas de Moore saem só do estado; de Mealy também da entrada. Com k bits de estado há no máximo 2ᵏ estados, então a máquina não conta sem limite — é finita.",
          hi: "FSM एक रजिस्टर है जो स्टेट रखता है, साथ में combinational लॉजिक जो next-state = f(state, input) और output = g(state[, input]) निकालता है। Moore मशीनें सिर्फ़ स्टेट से आउटपुट देती हैं; Mealy मशीनें इनपुट से भी। k स्टेट बिट्स से ज़्यादा से ज़्यादा 2ᵏ स्टेट मिलती हैं, इसलिए मशीन बिना सीमा के नहीं गिन सकती — वह finite है।",
          "zh-TW": "FSM 由一個存放狀態的暫存器，加上計算 下一狀態 = f(狀態, 輸入) 與 輸出 = g(狀態[, 輸入]) 的組合邏輯所組成。Moore 機的輸出只取決於狀態；Mealy 機的輸出還取決於輸入。用 k 個狀態位元最多只能有 2ᵏ 個狀態，所以機器無法無限制地計數——它是有限的。",
          "zh-CN": "有限状态机由一个保存状态的寄存器和组合逻辑构成，组合逻辑计算次态 = f(状态, 输入) 以及输出 = g(状态[, 输入])。Moore 型状态机的输出只取决于状态；Mealy 型状态机的输出还取决于输入。k 个状态位最多只能表示 2ᵏ 个状态，所以这种机器无法无限计数——它是有限的。",
        },
        widget: "fsm",
      },
      {
        id: "counter",
        title: { en: "Your first machine: a counter", pt: "Sua primeira máquina: um contador", hi: "तुम्हारी पहली मशीन: एक काउंटर", "zh-TW": "你的第一台機器：計數器", "zh-CN": "你的第一台机器：计数器" },
        simple: {
          en: "A counter is the simplest machine: each tick, go to the next number. Build one from flip-flops in the campaign.",
          pt: "Um contador é a máquina mais simples: a cada tique, vai para o próximo número. Construa um com flip-flops na campanha.",
          hi: "काउंटर सबसे आसान मशीन है: हर टिक पर अगले नंबर पर जाओ। कैंपेन में फ्लिप-फ्लॉप से एक बनाओ।",
          "zh-TW": "計數器是最簡單的機器：每個滴答，就前進到下一個數字。在闖關模式中用正反器做一個出來吧。",
          "zh-CN": "计数器是最简单的机器：时钟每滴答一下，就跳到下一个数。在闯关模式里，用触发器亲手搭一个吧。",
        },
        deeper: {
          en: "A binary counter's next-state logic is an incrementer: bit i toggles when all lower bits are 1. Program counters, timers and a GPU's raster scanner are counters. Choosing the state encoding (binary, one-hot, Gray) trades flip-flops for logic and glitch behaviour.",
          pt: "A lógica de próximo estado de um contador binário é um incrementador: o bit i inverte quando todos os bits abaixo são 1. Contadores de programa, temporizadores e o varredor de uma GPU são contadores. A codificação dos estados (binária, one-hot, Gray) troca flip-flops por lógica e muda o comportamento de glitches.",
          hi: "बाइनरी काउंटर का next-state लॉजिक एक incrementer है: बिट i तब पलटता है जब उससे नीचे के सारे बिट 1 हों। Program counter, timer और GPU का raster scanner सब काउंटर हैं। स्टेट एन्कोडिंग (बाइनरी, one-hot, Gray) चुनने में फ्लिप-फ्लॉप बनाम लॉजिक और glitch बर्ताव के बीच tradeoff होता है।",
          "zh-TW": "二進位計數器的下一狀態邏輯是一個遞增器：當所有較低位元都是 1 時，第 i 個位元就會翻轉。程式計數器、計時器，以及 GPU 的光柵掃描器，都是計數器。狀態編碼的選擇（二進位、one-hot、格雷碼）會在正反器數量、邏輯量與突波行為之間取捨。",
          "zh-CN": "二进制计数器的次态逻辑就是一个递增器：当所有低位都为 1 时，第 i 位翻转。程序计数器、定时器以及 GPU 的光栅扫描器都是计数器。状态编码的选择（二进制、独热码、格雷码）是在触发器数量、逻辑复杂度和毛刺行为之间进行权衡。",
        },
        lab: { level: "counter", label: { en: "Build a 2-bit counter", pt: "Monte um contador de 2 bits", hi: "2-बिट काउंटर बनाओ", "zh-TW": "做出一個 2 位元計數器", "zh-CN": "搭建一个 2 位计数器" } },
      },
      {
        id: "equiv",
        title: { en: "Fewer states, same behaviour", pt: "Menos estados, mesmo comportamento", hi: "कम स्टेट, वही बर्ताव", "zh-TW": "更少的狀態，同樣的行為", "zh-CN": "更少的状态，同样的行为" },
        simple: {
          en: "If two states always react the same way to everything, they're really the same state. Merging them makes the machine smaller.",
          pt: "Se dois estados sempre reagem igual a tudo, eles são na verdade o mesmo estado. Juntá-los deixa a máquina menor.",
          hi: "अगर दो स्टेट हर चीज़ पर हमेशा एक जैसा रिएक्ट करती हैं, तो वे असल में एक ही स्टेट हैं। उन्हें मिलाने से मशीन छोटी हो जाती है।",
          "zh-TW": "如果兩個狀態對任何事情的反應都一模一樣，它們其實就是同一個狀態。把它們合併，機器就會變小。",
          "zh-CN": "如果两个状态对任何情况的反应都一模一样，那它们其实就是同一个状态。把它们合并，机器就变小了。",
        },
        deeper: {
          en: "States are equivalent if they produce identical outputs and transition to equivalent states for every input. Partition refinement (start by output, split until stable) yields the minimal machine. Two FSMs are behaviourally identical iff their minimised versions are isomorphic.",
          pt: "Estados são equivalentes se produzem saídas idênticas e vão para estados equivalentes em toda entrada. O refinamento de partições (começa pela saída, divide até estabilizar) dá a máquina mínima. Duas FSMs se comportam igual se e só se suas versões minimizadas são isomorfas.",
          hi: "दो स्टेट equivalent हैं अगर वे हर इनपुट पर एक जैसे आउटपुट दें और equivalent स्टेट्स में जाएँ। Partition refinement (आउटपुट के हिसाब से शुरू करो, stable होने तक बाँटते रहो) minimal मशीन देता है। दो FSMs का बर्ताव तभी और सिर्फ़ तभी एक जैसा है जब उनके minimised रूप isomorphic हों।",
          "zh-TW": "若兩個狀態對每一種輸入都產生相同的輸出，並轉移到等價的狀態，它們就是等價的。分割細化法（先依輸出分組，再持續拆分直到穩定）可以得到最小化的機器。兩個 FSM 行為完全相同，若且唯若它們最小化後的版本是同構的。",
          "zh-CN": "如果两个状态对每一种输入都产生相同的输出，并转移到等价的状态，它们就是等价状态。划分细化法（先按输出划分，再不断拆分直到稳定）可以得到最小状态机。两个有限状态机行为完全相同，当且仅当它们化简后的版本同构。",
        },
        lab: { example: "traffic", label: { en: "Open the traffic light", pt: "Abrir o semáforo", hi: "ट्रैफ़िक लाइट खोलो", "zh-TW": "打開紅綠燈", "zh-CN": "打开红绿灯" } },
      },
    ],
  },
  {
    id: "perf",
    code: "L07",
    part: 0,
    status: "ready",
    title: { en: "Performance", pt: "Desempenho", fr: "Performance", hi: "परफ़ॉर्मेंस", "zh-TW": "效能", "zh-CN": "性能" },
    tagline: { en: "Latency, throughput and the art of pipelining.", pt: "Latência, vazão e a arte do pipeline.", hi: "Latency, throughput और पाइपलाइन बनाने की कला।", "zh-TW": "延遲、吞吐量與管線化的藝術。", "zh-CN": "延迟、吞吐量与流水线的艺术。" },
    sections: [
      {
        id: "latency",
        title: { en: "Latency vs throughput", pt: "Latência vs vazão", hi: "Latency बनाम throughput", "zh-TW": "延遲與吞吐量", "zh-CN": "延迟与吞吐量" },
        simple: {
          en: "Washing, drying and folding one load of laundry takes 3 hours (latency). But if you start a new wash as soon as the washer is free, a load finishes every hour (throughput). Pipelines make computers fast the same way.",
          pt: "Lavar, secar e dobrar uma carga de roupa leva 3 horas (latência). Mas se você começa uma nova lavagem assim que a máquina libera, uma carga fica pronta a cada hora (vazão). Pipelines deixam computadores rápidos do mesmo jeito.",
          hi: "कपड़ों का एक लोड धोने, सुखाने और तह करने में 3 घंटे लगते हैं (latency)। लेकिन अगर तुम वॉशर खाली होते ही नया लोड धोना शुरू कर दो, तो हर घंटे एक लोड तैयार हो जाता है (throughput)। पाइपलाइन कंप्यूटरों को इसी तरह तेज़ बनाती हैं।",
          "zh-TW": "洗、烘、摺好一批衣服要花 3 小時（延遲）。但只要洗衣機一空出來就馬上洗下一批，每小時就能完成一批（吞吐量）。管線讓電腦變快，用的也是同樣的方法。",
          "zh-CN": "洗、烘干、叠好一筐衣服要 3 个小时（延迟）。但如果洗衣机一空下来就马上洗下一筐，那么每小时就能完成一筐（吞吐量）。流水线让计算机变快，用的也是同样的办法。",
        },
        deeper: {
          en: "Latency is the time for one input to produce its output; throughput is outputs per unit time. A K-stage pipeline has period t_CLK = max(stage delay) + register overhead, throughput 1/t_CLK and latency K·t_CLK. Pipelining raises throughput but never reduces latency.",
          pt: "Latência é o tempo para uma entrada gerar sua saída; vazão é saídas por unidade de tempo. Um pipeline de K estágios tem período t_CLK = max(atraso do estágio) + custo dos registradores, vazão 1/t_CLK e latência K·t_CLK. Pipelines aumentam a vazão, mas nunca reduzem a latência.",
          hi: "Latency वह समय है जो एक इनपुट को अपना आउटपुट देने में लगता है; throughput प्रति इकाई समय में मिलने वाले आउटपुट की संख्या है। K-स्टेज पाइपलाइन का पीरियड t_CLK = max(stage delay) + रजिस्टर overhead होता है, throughput 1/t_CLK और latency K·t_CLK। पाइपलाइनिंग throughput बढ़ाती है, लेकिन latency कभी कम नहीं करती।",
          "zh-TW": "延遲是一筆輸入產生輸出所需的時間；吞吐量是單位時間內的產出數量。K 級管線的時脈週期為 t_CLK = max(各級延遲) + 暫存器額外開銷，吞吐量為 1/t_CLK，延遲為 K·t_CLK。管線化能提高吞吐量，但絕不會降低延遲。",
          "zh-CN": "延迟是单个输入得到输出所需的时间；吞吐量是单位时间内的输出数量。K 级流水线的时钟周期 t_CLK = max(各级延迟) + 寄存器开销，吞吐量为 1/t_CLK，延迟为 K·t_CLK。流水线能提高吞吐量，但永远不会降低延迟。",
        },
        widget: "pipeline",
      },
      {
        id: "critical",
        title: { en: "The critical path", pt: "O caminho crítico", hi: "क्रिटिकल पाथ", "zh-TW": "關鍵路徑", "zh-CN": "关键路径" },
        simple: {
          en: "A team is only as fast as its slowest member. In a circuit, the longest chain of gates sets the speed limit. Open any circuit and click 'Critical path' in the panel on the right to see it glow.",
          pt: "Um time é tão rápido quanto seu membro mais lento. Num circuito, a maior cadeia de portas define o limite de velocidade. Abra qualquer circuito e clique em 'Caminho crítico' no painel à direita para vê-la brilhar.",
          hi: "कोई टीम उतनी ही तेज़ होती है जितना उसका सबसे धीमा सदस्य। सर्किट में गेट्स की सबसे लंबी चेन ही स्पीड लिमिट तय करती है। कोई भी सर्किट खोलो और दाईं ओर के पैनल में 'क्रिटिकल पाथ' पर क्लिक करो — उसे चमकते हुए देखो।",
          "zh-TW": "一個團隊的速度，取決於最慢的那個人。在電路裡，最長的那串邏輯閘決定了速度上限。打開任何一個電路，點右側面板的「關鍵路徑」，就能看到它發光。",
          "zh-CN": "一个团队的速度取决于最慢的那个人。在电路里，最长的那串门决定了速度上限。打开任意一个电路，点击右边面板里的“关键路径”，就能看到它亮起来。",
        },
        deeper: {
          en: "Static timing analysis computes the longest path through combinational logic between registers. Speeding up non-critical paths does nothing; shortening the critical path by restructuring (balancing trees, retiming registers) does. A ripple-carry adder's critical path is the carry chain.",
          pt: "A análise estática de tempo calcula o caminho mais longo pela lógica combinacional entre registradores. Acelerar caminhos não críticos não adianta; encurtar o crítico reestruturando (árvores balanceadas, retiming) sim. O caminho crítico de um somador ripple-carry é a cadeia do vai-um.",
          hi: "Static timing analysis रजिस्टरों के बीच combinational logic से गुज़रने वाला सबसे लंबा पाथ निकालता है। Non-critical पाथ को तेज़ करने से कुछ नहीं होता; restructuring (trees को balance करना, रजिस्टरों की retiming) से क्रिटिकल पाथ छोटा करने से ही फ़र्क पड़ता है। Ripple-carry ऐडर का क्रिटिकल पाथ उसकी carry chain होती है।",
          "zh-TW": "靜態時序分析會計算暫存器之間穿過組合邏輯的最長路徑。加速非關鍵路徑毫無幫助；透過重新架構（平衡樹狀結構、暫存器重定時）縮短關鍵路徑才有效。漣波進位加法器的關鍵路徑就是它的進位鏈。",
          "zh-CN": "静态时序分析计算寄存器之间经过组合逻辑的最长路径。加快非关键路径没有任何作用；通过调整结构（平衡树形结构、对寄存器做重定时）来缩短关键路径才有效。行波进位加法器的关键路径就是它的进位链。",
        },
        lab: { level: "adder4", label: { en: "Build a 4-bit adder, then press M", pt: "Monte um somador de 4 bits e aperte M", hi: "4-बिट ऐडर बनाओ, फिर M दबाओ", "zh-TW": "做出一個 4 位元加法器，然後按 M", "zh-CN": "搭一个 4 位加法器，然后按 M" } },
      },
    ],
  },
  {
    id: "tradeoffs",
    code: "L08",
    part: 0,
    status: "ready",
    title: { en: "Design tradeoffs", pt: "Compromissos de projeto", fr: "Compromis de conception", hi: "डिज़ाइन tradeoffs", "zh-TW": "設計取捨", "zh-CN": "设计权衡" },
    tagline: { en: "Faster, smaller, cooler: pick wisely.", pt: "Mais rápido, menor, mais frio: escolha bem.", hi: "तेज़, छोटा, ठंडा: समझदारी से चुनो।", "zh-TW": "更快、更小、更涼：聰明地選擇。", "zh-CN": "更快、更小、更凉快：明智地取舍。" },
    sections: [
      {
        id: "adders",
        title: { en: "Faster adders", pt: "Somadores mais rápidos", hi: "तेज़ ऐडर", "zh-TW": "更快的加法器", "zh-CN": "更快的加法器" },
        simple: {
          en: "Adding big numbers one column at a time is slow because each carry waits for the one before. Clever adders figure out the carries in parallel, using more gates to finish much sooner.",
          pt: "Somar números grandes coluna por coluna é lento porque cada vai-um espera o anterior. Somadores espertos calculam os vai-uns em paralelo, usando mais portas para terminar muito antes.",
          hi: "बड़ी संख्याओं को एक-एक कॉलम करके जोड़ना धीमा है, क्योंकि हर carry अपने से पहले वाले carry का इंतज़ार करता है। चतुर ऐडर ज़्यादा गेट्स लगाकर सारे carry एक साथ निकाल लेते हैं और काम बहुत जल्दी पूरा कर देते हैं।",
          "zh-TW": "一欄一欄地加大數字很慢，因為每個進位都要等前一個進位。聰明的加法器會多用一些邏輯閘，同時算出所有進位，很快就能完成。",
          "zh-CN": "一列一列地加大数很慢，因为每个进位都要等前一个进位。聪明的加法器会多用一些门，同时算出所有进位，很快就能算完。",
        },
        deeper: {
          en: "Define generate gᵢ = aᵢbᵢ and propagate pᵢ = aᵢ⊕bᵢ; then cᵢ₊₁ = gᵢ + pᵢcᵢ. The (g, p) pairs combine associatively, so a parallel-prefix tree (Kogge–Stone, Brent–Kung) computes all carries in O(log N) levels. The price is O(N log N) area and more wiring.",
          pt: "Defina gera gᵢ = aᵢbᵢ e propaga pᵢ = aᵢ⊕bᵢ; então cᵢ₊₁ = gᵢ + pᵢcᵢ. Os pares (g, p) se combinam de forma associativa, então uma árvore de prefixo paralelo (Kogge–Stone, Brent–Kung) calcula todos os vai-uns em O(log N) níveis. O preço é área O(N log N) e mais fiação.",
          hi: "Generate gᵢ = aᵢbᵢ और propagate pᵢ = aᵢ⊕bᵢ परिभाषित करो; तब cᵢ₊₁ = gᵢ + pᵢcᵢ। (g, p) जोड़े associative तरीके से combine होते हैं, इसलिए parallel-prefix tree (Kogge–Stone, Brent–Kung) सारे carry O(log N) लेवल में निकाल लेता है। इसकी कीमत है O(N log N) area और ज़्यादा wiring।",
          "zh-TW": "定義產生 gᵢ = aᵢbᵢ 與傳遞 pᵢ = aᵢ⊕bᵢ，則 cᵢ₊₁ = gᵢ + pᵢcᵢ。(g, p) 對可以依結合律合併，因此平行前綴樹（Kogge–Stone、Brent–Kung）能在 O(log N) 層內算出所有進位。代價是 O(N log N) 的面積與更多繞線。",
          "zh-CN": "定义生成信号 gᵢ = aᵢbᵢ 和传播信号 pᵢ = aᵢ⊕bᵢ，则 cᵢ₊₁ = gᵢ + pᵢcᵢ。(g, p) 对满足结合律，可以逐级合并，因此并行前缀树（Kogge–Stone、Brent–Kung）能在 O(log N) 级内算出全部进位。代价是 O(N log N) 的面积和更多的连线。",
        },
        widget: "adders",
      },
      {
        id: "power",
        title: { en: "Power is the real limit", pt: "Energia é o verdadeiro limite", hi: "असली सीमा power है", "zh-TW": "功耗才是真正的極限", "zh-CN": "功耗才是真正的瓶颈" },
        simple: {
          en: "Phones need batteries that last and chips can't get too hot. Engineers save energy by running slower, using less voltage, and turning off parts that aren't busy.",
          pt: "Celulares precisam de bateria que dure e chips não podem esquentar demais. Engenheiros economizam energia rodando mais devagar, usando menos tensão e desligando partes ociosas.",
          hi: "फ़ोन की बैटरी देर तक चलनी चाहिए और चिप्स ज़्यादा गरम नहीं हो सकतीं। इंजीनियर ऊर्जा बचाने के लिए चिप को धीमा चलाते हैं, कम voltage इस्तेमाल करते हैं, और जो हिस्से खाली बैठे हों उन्हें बंद कर देते हैं।",
          "zh-TW": "手機電池要撐得久，晶片也不能太燙。工程師會讓晶片跑慢一點、用低一點的電壓，並把閒著的部分關掉，來節省能量。",
          "zh-CN": "手机电池要用得久，芯片也不能太烫。工程师会让芯片跑得慢一点、用更低的电压，并把闲着的部分关掉，来节省能量。",
        },
        deeper: {
          en: "Since P ≈ αCV²f and delay grows as V drops, energy per operation falls quadratically with voltage. Two cores at half the frequency and lower voltage can beat one fast core on energy for the same throughput — the reason modern chips, and especially GPUs, are massively parallel.",
          pt: "Como P ≈ αCV²f e o atraso cresce quando V cai, a energia por operação cai quadraticamente com a tensão. Dois núcleos com metade da frequência e tensão menor podem vencer um núcleo rápido em energia para a mesma vazão — por isso chips modernos, e principalmente GPUs, são massivamente paralelos.",
          hi: "चूँकि P ≈ αCV²f और V घटने पर delay बढ़ता है, इसलिए प्रति ऑपरेशन energy voltage के साथ quadratically घटती है। आधी frequency और कम voltage पर चलने वाले दो cores, उतने ही throughput के लिए, energy के मामले में एक तेज़ core से बेहतर हो सकते हैं — यही वजह है कि आधुनिक चिप्स, और ख़ासकर GPUs, बड़े पैमाने पर parallel होते हैं।",
          "zh-TW": "由於 P ≈ αCV²f，而電壓降低時延遲會變長，每次運算的能量會隨電壓呈平方下降。在相同吞吐量下，兩個以一半頻率、較低電壓運作的核心，在能量上可以勝過一個高速核心——這正是現代晶片，尤其是 GPU，採用大規模平行架構的原因。",
          "zh-CN": "由于 P ≈ αCV²f，而电压降低时延迟会变大，每次运算的能耗随电压呈平方下降。在吞吐量相同的情况下，两个以一半频率、更低电压运行的核，在能耗上可以胜过一个高速核——这正是现代芯片，尤其是 GPU，采用大规模并行的原因。",
        },
        lab: { example: "gpu", label: { en: "Open the GPU example", pt: "Abrir o exemplo de GPU", hi: "GPU का उदाहरण खोलो", "zh-TW": "打開 GPU 範例", "zh-CN": "打开 GPU 示例" } },
      },
    ],
  },

  /* ===================== PART 2 ===================== */
  ...soon(1, "isa", "L09", { en: "Instruction set architectures", pt: "Arquiteturas de conjunto de instruções", hi: "Instruction set architectures", "zh-TW": "指令集架構", "zh-CN": "指令集体系结构" }, { en: "The contract between hardware and software: the Beta ISA.", pt: "O contrato entre hardware e software: a ISA Beta.", hi: "हार्डवेयर और सॉफ़्टवेयर के बीच का कॉन्ट्रैक्ट: Beta ISA।", "zh-TW": "硬體與軟體之間的契約：Beta 指令集架構。", "zh-CN": "硬件与软件之间的契约：Beta 指令集。" }, { en: "Encode and decode Beta instructions bit by bit.", pt: "Codifique e decodifique instruções Beta bit a bit.", hi: "Beta instructions को बिट-दर-बिट encode और decode करो।", "zh-TW": "一個位元一個位元地編碼與解碼 Beta 指令。", "zh-CN": "逐位编码和解码 Beta 指令。" }),
  ...soon(1, "asm", "L10", { en: "Assembly language", pt: "Linguagem de montagem", hi: "Assembly language", "zh-TW": "組合語言", "zh-CN": "汇编语言" }, { en: "Writing programs the machine can read directly.", pt: "Escrevendo programas que a máquina lê diretamente.", hi: "ऐसे प्रोग्राम लिखना जिन्हें मशीन सीधे पढ़ सके।", "zh-TW": "撰寫機器可以直接讀懂的程式。", "zh-CN": "编写机器能直接读懂的程序。" }, { en: "An assembler and step-by-step Beta simulator.", pt: "Um montador e um simulador Beta passo a passo.", hi: "एक assembler और स्टेप-बाय-स्टेप Beta simulator।", "zh-TW": "一個組譯器，以及可逐步執行的 Beta 模擬器。", "zh-CN": "一个汇编器和一个可单步执行的 Beta 模拟器。" }),
  ...soon(1, "models", "L10b", { en: "Models of computation", pt: "Modelos de computação", hi: "Computation के मॉडल", "zh-TW": "計算模型", "zh-CN": "计算模型" }, { en: "FSMs, Turing machines and what can be computed.", pt: "FSMs, máquinas de Turing e o que pode ser computado.", hi: "FSMs, Turing machines और क्या-क्या compute हो सकता है।", "zh-TW": "有限狀態機、圖靈機，以及什麼是可計算的。", "zh-CN": "有限状态机、图灵机，以及什么是可计算的。" }, { en: "A Turing machine you can program.", pt: "Uma máquina de Turing programável.", hi: "एक Turing machine जिसे तुम प्रोग्राम कर सको।", "zh-TW": "一台你可以自己寫程式的圖靈機。", "zh-CN": "一台你可以编程的图灵机。" }),
  ...soon(1, "compilers", "L11", { en: "Compilers", pt: "Compiladores", hi: "Compilers", "zh-TW": "編譯器", "zh-CN": "编译器" }, { en: "From expressions and loops to instructions.", pt: "De expressões e laços a instruções.", hi: "Expressions और loops से instructions तक।", "zh-TW": "從運算式和迴圈到機器指令。", "zh-CN": "从表达式和循环到指令。" }, { en: "Watch a tiny C-like language compile to Beta code.", pt: "Veja uma pequena linguagem tipo C compilar para código Beta.", hi: "देखो कैसे एक छोटी C जैसी भाषा Beta कोड में compile होती है।", "zh-TW": "看一個類似 C 的小語言編譯成 Beta 程式碼。", "zh-CN": "看一门小小的类 C 语言如何编译成 Beta 代码。" }),
  ...soon(1, "stacks", "L12", { en: "Procedures and stacks", pt: "Procedimentos e pilhas", hi: "Procedures और stacks", "zh-TW": "副程式與堆疊", "zh-CN": "过程与栈" }, { en: "Calling functions, recursion and the stack.", pt: "Chamadas de função, recursão e a pilha.", hi: "फ़ंक्शन कॉल, recursion और stack।", "zh-TW": "呼叫函式、遞迴與堆疊。", "zh-CN": "函数调用、递归与栈。" }, { en: "Visualise stack frames during recursion.", pt: "Visualize quadros de pilha durante a recursão.", hi: "Recursion के दौरान stack frames को देखो।", "zh-TW": "視覺化呈現遞迴過程中的堆疊框。", "zh-CN": "在递归过程中可视化栈帧。" }),
  ...soon(1, "beta", "L13", { en: "Building the Beta", pt: "Construindo o Beta", hi: "Beta बनाना", "zh-TW": "打造 Beta", "zh-CN": "搭建 Beta" }, { en: "A complete 32-bit processor from your own chips.", pt: "Um processador de 32 bits completo com seus próprios chips.", hi: "तुम्हारी अपनी चिप्स से बना पूरा 32-बिट प्रोसेसर।", "zh-TW": "用你自己的晶片做出一顆完整的 32 位元處理器。", "zh-CN": "用你自己的芯片搭出一台完整的 32 位处理器。" }, { en: "Assemble the Beta datapath and run real programs on it.", pt: "Monte o datapath do Beta e rode programas reais nele.", hi: "Beta datapath जोड़ो और उस पर असली प्रोग्राम चलाओ।", "zh-TW": "組裝 Beta 的資料路徑，並在上面執行真正的程式。", "zh-CN": "组装 Beta 数据通路，并在上面运行真正的程序。" }),
  ...soon(1, "memory", "L14", { en: "The memory hierarchy", pt: "A hierarquia de memória", hi: "मेमोरी hierarchy", "zh-TW": "記憶體階層", "zh-CN": "存储层次结构" }, { en: "Caches: making slow memory feel fast.", pt: "Caches: fazendo a memória lenta parecer rápida.", hi: "Caches: धीमी मेमोरी को तेज़ महसूस कराना।", "zh-TW": "快取：讓慢速記憶體感覺起來很快。", "zh-CN": "高速缓存：让慢速内存用起来也很快。" }, { en: "A cache simulator with hit/miss animations.", pt: "Um simulador de cache com animações de acerto/falha.", hi: "Hit/miss एनिमेशन वाला एक cache simulator।", "zh-TW": "一個帶有命中／失誤動畫的快取模擬器。", "zh-CN": "一个带命中/缺失动画的高速缓存模拟器。" }),
  ...soon(1, "pipebeta", "L15", { en: "Pipelining the Beta", pt: "Pipeline no Beta", hi: "Beta को पाइपलाइन करना", "zh-TW": "Beta 的管線化", "zh-CN": "Beta 的流水线化" }, { en: "Five instructions in flight: hazards, stalls and bypasses.", pt: "Cinco instruções em voo: hazards, paradas e bypass.", hi: "एक साथ पाँच instructions उड़ान में: hazards, stalls और bypasses।", "zh-TW": "五道指令同時在飛：危障、停頓與旁路。", "zh-CN": "五条指令同时在流水线中：冒险、停顿与旁路。" }, { en: "A 5-stage pipeline diagram you can step through.", pt: "Um diagrama de pipeline de 5 estágios passo a passo.", hi: "5-stage पाइपलाइन डायग्राम जिसमें तुम स्टेप-दर-स्टेप चल सको।", "zh-TW": "一張可以逐步執行的五級管線圖。", "zh-CN": "一张可以单步推进的五级流水线图。" }),

  /* ===================== PART 3 ===================== */
  ...soon(2, "vm", "L16", { en: "Virtual memory", pt: "Memória virtual", hi: "Virtual memory", "zh-TW": "虛擬記憶體", "zh-CN": "虚拟内存" }, { en: "Every program believes it owns all the memory.", pt: "Todo programa acredita ser dono de toda a memória.", hi: "हर प्रोग्राम मानता है कि सारी मेमोरी उसी की है।", "zh-TW": "每個程式都以為整個記憶體都歸它所有。", "zh-CN": "每个程序都以为自己独占了全部内存。" }, { en: "Page tables and a TLB you can poke.", pt: "Tabelas de página e um TLB para explorar.", hi: "Page tables और एक TLB जिनसे तुम छेड़छाड़ कर सको।", "zh-TW": "可以讓你動手戳戳看的分頁表與 TLB。", "zh-CN": "可以随手摆弄的页表和 TLB。" }),
  ...soon(2, "os", "L17", { en: "Virtualising the processor", pt: "Virtualizando o processador", hi: "प्रोसेसर का virtualisation", "zh-TW": "處理器的虛擬化", "zh-CN": "处理器的虚拟化" }, { en: "Operating systems, processes and context switches.", pt: "Sistemas operacionais, processos e trocas de contexto.", hi: "Operating systems, processes और context switches।", "zh-TW": "作業系統、行程與內容切換。", "zh-CN": "操作系统、进程与上下文切换。" }, { en: "A mini OS kernel switching between programs.", pt: "Um mini kernel alternando entre programas.", hi: "प्रोग्रामों के बीच स्विच करने वाला एक मिनी OS kernel।", "zh-TW": "一個在多個程式之間切換的迷你作業系統核心。", "zh-CN": "一个在多个程序之间切换的迷你操作系统内核。" }),
  ...soon(2, "io", "L18", { en: "Devices and interrupts", pt: "Dispositivos e interrupções", hi: "Devices और interrupts", "zh-TW": "裝置與中斷", "zh-CN": "设备与中断" }, { en: "Keyboards, screens and getting the CPU's attention.", pt: "Teclados, telas e como chamar a atenção da CPU.", hi: "कीबोर्ड, स्क्रीन और CPU का ध्यान खींचना।", "zh-TW": "鍵盤、螢幕，以及如何引起 CPU 的注意。", "zh-CN": "键盘、屏幕，以及如何引起 CPU 的注意。" }, { en: "Wire a keyboard and screen to your CPU.", pt: "Ligue um teclado e uma tela à sua CPU.", hi: "अपने CPU से एक कीबोर्ड और स्क्रीन जोड़ो।", "zh-TW": "把鍵盤和螢幕接到你的 CPU 上。", "zh-CN": "把键盘和屏幕连到你的 CPU 上。" }),
  ...soon(2, "sync", "L19", { en: "Concurrency and synchronisation", pt: "Concorrência e sincronização", hi: "Concurrency और synchronisation", "zh-TW": "並行與同步", "zh-CN": "并发与同步" }, { en: "Many workers, one shared resource.", pt: "Muitos trabalhadores, um recurso compartilhado.", hi: "कई workers, एक साझा resource।", "zh-TW": "很多工人，一個共用資源。", "zh-CN": "许多工人，共享一份资源。" }, { en: "Race conditions and semaphores you can trigger.", pt: "Condições de corrida e semáforos para provocar.", hi: "Race conditions और semaphores जिन्हें तुम ख़ुद ट्रिगर कर सको।", "zh-TW": "可以親手觸發的競爭條件與號誌。", "zh-CN": "可以亲手触发的竞争条件和信号量。" }),
  ...soon(2, "comm", "L20", { en: "System-level communication", pt: "Comunicação no nível do sistema", hi: "सिस्टम-लेवल communication", "zh-TW": "系統層級通訊", "zh-CN": "系统级通信" }, { en: "Buses, networks on chip and protocols.", pt: "Barramentos, redes em chip e protocolos.", hi: "Buses, networks on chip और protocols।", "zh-TW": "匯流排、晶片網路與通訊協定。", "zh-CN": "总线、片上网络与通信协议。" }, { en: "Build a bus with an arbiter.", pt: "Construa um barramento com árbitro.", hi: "Arbiter के साथ एक bus बनाओ।", "zh-TW": "做出一條帶有仲裁器的匯流排。", "zh-CN": "搭建一条带仲裁器的总线。" }),
  ...soon(2, "parallel", "L21", { en: "Parallel processing", pt: "Processamento paralelo", hi: "Parallel processing", "zh-TW": "平行處理", "zh-CN": "并行处理" }, { en: "Multicores, caches that agree, and GPUs.", pt: "Multinúcleos, caches coerentes e GPUs.", hi: "Multicores, आपस में सहमत caches, और GPUs।", "zh-TW": "多核心、彼此一致的快取，以及 GPU。", "zh-CN": "多核、保持一致的缓存，以及 GPU。" }, { en: "Replicate your ALU into SIMD lanes — your own GPU.", pt: "Replique sua ULA em pistas SIMD — sua própria GPU.", hi: "अपने ALU को SIMD lanes में दोहराओ — तुम्हारा अपना GPU।", "zh-TW": "把你的 ALU 複製成多條 SIMD 通道——打造你自己的 GPU。", "zh-CN": "把你的 ALU 复制成多条 SIMD 通道——造出你自己的 GPU。" }),
];

function soon(part: 1 | 2, id: string, code: string, title: Text, tagline: Text, build: Text): Topic[] {
  return [{ id, code, part, title, tagline, status: "soon", sections: [], build }];
}

export const topicById = (id: string | undefined) => TOPICS.find((t) => t.id === id);
