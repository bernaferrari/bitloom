import type { Text } from "../i18n";

type Four = readonly [fr: string, hi: string, zhTW: string, zhCN: string];

/** French, Hindi and Chinese titles and instructions for puzzles whose own text leaves them out. */
const COPY: Record<string, { title: Four; story: Four }> = {
  and3: { title: ["Trois clés", "तीन चाबियाँ", "三把鑰匙", "三把钥匙"], story: [
    "Un coffre ne s’ouvre que si les trois clés A, B et C sont tournées. Ta puce AND n’a que deux entrées : enchaîne-les.",
    "तिजोरी तभी खुलती है जब तीनों चाबियाँ A, B और C घूमी हों। तुम्हारी AND चिप में सिर्फ़ दो इनपुट हैं, इसलिए उन्हें कड़ी में जोड़ो।",
    "三把鑰匙 A、B、C 都轉動，金庫才會打開。你的 AND 晶片只有兩個輸入，所以要把它們串接起來。",
    "三把钥匙 A、B、C 都转动，保险库才会打开。你的 AND 芯片只有两个输入，所以要把它们串接起来。"] },
  nor: { title: ["NOR", "NOR", "NOR", "NOR"], story: [
    "NOR, c’est OR inversé : Y vaut 1 seulement quand A et B valent 0. Construis-le avec ce que tu as déjà.",
    "NOR यानी उल्टा OR: Y सिर्फ़ तब 1 है जब A और B दोनों 0 हों। जो तुम्हारे पास है उसी से बनाओ।",
    "NOR 就是反過來的 OR：只有 A 和 B 都是 0 時，Y 才是 1。用你已有的零件打造它。",
    "NOR 就是反过来的 OR：只有 A 和 B 都是 0 时，Y 才是 1。用你已有的零件打造它。"] },
  mirror: { title: ["Le monde miroir", "उलटी दुनिया", "鏡像世界", "镜像世界"], story: [
    "Cette fois, tu n’as que des portes NOR, aucune NAND. Construis quand même AND : Y vaut 1 seulement quand A et B valent 1.",
    "इस बार सिर्फ़ NOR गेट मिलेंगे, NAND नहीं। फिर भी AND बनाओ: Y सिर्फ़ तब 1 है जब A और B दोनों 1 हों।",
    "這次只有 NOR 閘，沒有 NAND。照樣做出 AND：只有 A 和 B 都是 1 時，Y 才是 1。",
    "这次只有 NOR 门，没有 NAND。照样做出 AND：只有 A 和 B 都是 1 时，Y 才是 1。"] },
  xnor: { title: ["Pareils ?", "क्या समान हैं?", "一樣嗎？", "一样吗？"], story: [
    "Y vaut 1 quand A et B sont identiques : tous deux 0 ou tous deux 1. C’est un test d’égalité sur un bit.",
    "Y तब 1 है जब A और B समान हों: दोनों 0 या दोनों 1। यह एक बिट की समानता जाँच है।",
    "A 和 B 相同（都是 0 或都是 1）時，Y 為 1。這就是一個位元的相等測試。",
    "A 和 B 相同（都是 0 或都是 1）时，Y 为 1。这就是一个比特的相等测试。"] },
  parity: { title: ["L’intrus", "विषम कौन?", "奇數偵測", "奇数检测"], story: [
    "X regroupe quatre fils dans un bus. Allume P quand un nombre impair d’entre eux vaut 1. Un séparateur te donne les fils un par un.",
    "X एक बस में बँधे चार तार हैं। जब विषम संख्या में तार 1 हों, तब P जलाओ। स्प्लिटर से अलग-अलग तार मिलते हैं।",
    "X 是一條由四根導線組成的匯流排。其中有奇數個 1 時點亮 P。用分線器取出每一根導線。",
    "X 是一条由四根导线组成的总线。其中有奇数个 1 时点亮 P。用分线器取出每一根导线。"] },
  majority: { title: ["Vote à la majorité", "बहुमत", "多數決", "多数表决"], story: [
    "Trois juges votent avec A, B et C. Y vaut 1 quand au moins deux disent oui.",
    "तीन जज A, B और C से वोट देते हैं। कम से कम दो हाँ कहें तो Y 1 है।",
    "三位評審用 A、B、C 投票。至少兩位同意時，Y 為 1。",
    "三位评委用 A、B、C 投票。至少两位同意时，Y 为 1。"] },
  sop: { title: ["N’importe quelle table", "कोई भी तालिका", "任何真值表", "任意真值表"], story: [
    "Pas d’histoire cette fois, juste une table de vérité. Ouvre-la, repère les lignes où Y vaut 1 et construis exactement celles-là.",
    "इस बार कोई कहानी नहीं, बस एक सत्य तालिका। उसे खोलो, वे पंक्तियाँ ढूँढो जहाँ Y 1 है, और ठीक वही बनाओ।",
    "這次沒有故事，只有真值表。打開它，找出 Y 為 1 的列，並只做出那些列。",
    "这次没有故事，只有真值表。打开它，找出 Y 为 1 的行，并只做出那些行。"] },
  mux4: { title: ["Grand sélecteur", "चौड़ा चयनकर्ता", "寬選擇器", "宽选择器"], story: [
    "Choisis un nombre entier d’un coup : Y vaut A quand S est à 0, et B quand S est à 1. A, B et Y sont des bus de 4 bits.",
    "पूरी संख्या एक साथ चुनो: S 0 हो तो Y = A, S 1 हो तो Y = B। A, B और Y 4-बिट बस हैं।",
    "一次選擇整個數字：S 為 0 時 Y 是 A，S 為 1 時 Y 是 B。A、B、Y 都是 4 位元匯流排。",
    "一次选择整个数字：S 为 0 时 Y 是 A，S 为 1 时 Y 是 B。A、B、Y 都是 4 位总线。"] },
  demux: { title: ["Un seul chemin", "एक ही रास्ते भेजो", "送往一邊", "送往一边"], story: [
    "Le sélecteur à l’envers. D sort sur Y0 quand S vaut 0, et sur Y1 quand S vaut 1. L’autre sortie reste à 0.",
    "चयनकर्ता का उल्टा। S 0 हो तो D, Y0 पर जाता है; S 1 हो तो Y1 पर। दूसरा आउटपुट 0 रहता है।",
    "反過來的選擇器。S 為 0 時 D 送到 Y0，S 為 1 時送到 Y1。另一個輸出保持 0。",
    "反过来的选择器。S 为 0 时 D 送到 Y0，S 为 1 时送到 Y1。另一个输出保持 0。"] },
  encoder: { title: ["L’étage le plus haut", "सबसे ऊपरी मंज़िल", "最高樓層", "最高楼层"], story: [
    "Quatre boutons d’ascenseur, I0 à I3. Donne le numéro du plus haut bouton appuyé sur deux bits, Y1 Y0 (0 si aucun).",
    "लिफ़्ट के चार बटन, I0 से I3। दबे हुए सबसे ऊँचे बटन का नंबर दो बिट Y1 Y0 में दो (कोई न दबा हो तो 0)।",
    "四個電梯按鈕 I0 到 I3。用兩個位元 Y1 Y0 輸出被按下的最高編號（都沒按則為 0）。",
    "四个电梯按钮 I0 到 I3。用两个比特 Y1 Y0 输出被按下的最高编号（都没按则为 0）。"] },
  inc4: { title: ["Plus un", "एक जोड़ो", "加一", "加一"], story: [
    "Donne X + 1. Quand 15 + 1 revient à 0, allume la retenue C. Pas besoin d’additionneurs complets.",
    "X + 1 दो। जब 15 + 1 घूमकर 0 हो जाए, कैरी C जलाओ। इसके लिए फ़ुल ऐडर नहीं चाहिए।",
    "輸出 X + 1。當 15 + 1 回到 0 時，點亮進位 C。這裡不需要全加法器。",
    "输出 X + 1。当 15 + 1 回到 0 时，点亮进位 C。这里不需要全加器。"] },
  addc4: { title: ["Retenue entrante", "आता हुआ कैरी", "進位輸入", "进位输入"], story: [
    "Pour bâtir de plus grands additionneurs, celui de 4 bits doit accepter la retenue du précédent. Donne A + B + Cin.",
    "बड़े ऐडर बनाने के लिए 4-बिट ऐडर को पिछले ऐडर का कैरी लेना होगा। A + B + Cin दो।",
    "要組成更大的加法器，4 位元加法器必須接收前一級的進位。輸出 A + B + Cin。",
    "要组成更大的加法器，4 位加法器必须接收前一级的进位。输出 A + B + Cin。"] },
  adder8: { title: ["Huit bits", "आठ बिट", "八位元", "八位"], story: [
    "Additionne deux nombres de 8 bits avec deux de tes additionneurs 4 bits. La retenue de la moitié basse alimente la moitié haute.",
    "अपने दो 4-बिट ऐडर से 8-बिट की दो संख्याएँ जोड़ो। निचले आधे का कैरी ऊपरी आधे में जाता है।",
    "用兩個 4 位元加法器把兩個 8 位元數字相加。低半部的進位送入高半部。",
    "用两个 4 位加法器把两个 8 位数字相加。低半部的进位送入高半部。"] },
  negate: { title: ["Changer de signe", "चिह्न पलटो", "變號", "变号"], story: [
    "En complément à deux, 15 signifie −1, 14 signifie −2, etc. Donne −X : inverse chaque bit, puis ajoute un.",
    "टू’ज़ कॉम्प्लिमेंट में 15 यानी −1, 14 यानी −2, इत्यादि। −X दो: हर बिट पलटो, फिर एक जोड़ो।",
    "在二補數中，15 代表 −1，14 代表 −2，以此類推。輸出 −X：把每個位元反相，再加一。",
    "在补码中，15 表示 −1，14 表示 −2，以此类推。输出 −X：把每一位取反，再加一。"] },
  sub4: { title: ["Soustraire", "घटाओ", "減法", "减法"], story: [
    "Donne A − B (sous 0, ça reboucle : 2 − 3 = 15). Pas besoin de nouveau circuit : A − B, c’est A + (−B).",
    "A − B दो (0 से नीचे घूम जाता है: 2 − 3 = 15)। नया सर्किट नहीं चाहिए: A − B यानी A + (−B)।",
    "輸出 A − B（小於 0 會繞回，所以 2 − 3 = 15）。不需要新電路：A − B 就是 A + (−B)。",
    "输出 A − B（小于 0 会绕回，所以 2 − 3 = 15）。不需要新电路：A − B 就是 A + (−B)。"] },
  eq4: { title: ["Nombres égaux", "बराबर संख्याएँ", "數字相等", "数字相等"], story: [
    "Allume E quand les nombres de 4 bits A et B sont exactement égaux.",
    "जब 4-बिट संख्याएँ A और B ठीक बराबर हों, E जलाओ।",
    "當 4 位元數字 A 和 B 完全相等時，點亮 E。",
    "当 4 位数字 A 和 B 完全相等时，点亮 E。"] },
  lt4: { title: ["Plus petit que", "से छोटा", "小於", "小于"], story: [
    "Allume L quand A est plus petit que B (tous deux de 0 à 15). Le circuit que tu viens de construire en sait plus qu’il n’en montre.",
    "जब A, B से छोटा हो, L जलाओ (दोनों 0 से 15)। जो सर्किट तुमने अभी बनाया, वह दिखाने से ज़्यादा जानता है।",
    "當 A 小於 B（都是 0 到 15）時，點亮 L。你剛做好的電路，知道的比它顯示的還多。",
    "当 A 小于 B（都是 0 到 15）时，点亮 L。你刚做好的电路，知道的比它显示的还多。"] },
  shift1: { title: ["Décaler les bits", "बिट खिसकाओ", "移動位元", "移动比特"], story: [
    "Décaler à gauche double un nombre, à droite le divise par deux. Quand R vaut 0, donne X × 2 ; quand R vaut 1, X ÷ 2. Les bits qui tombent sont perdus.",
    "बाएँ खिसकाने से संख्या दोगुनी और दाएँ से आधी होती है। R 0 हो तो X × 2, R 1 हो तो X ÷ 2 दो। बाहर गिरे बिट खो जाते हैं।",
    "左移讓數字加倍，右移讓數字減半。R 為 0 時輸出 X × 2，R 為 1 時輸出 X ÷ 2。移出去的位元會消失。",
    "左移让数字加倍，右移让数字减半。R 为 0 时输出 X × 2，R 为 1 时输出 X ÷ 2。移出去的比特会丢失。"] },
  barrel: { title: ["Décaleur à barillet", "बैरल शिफ़्टर", "桶式移位器", "桶形移位器"], story: [
    "Défi : décale X à gauche de N places (0 à 3) d’un seul coup, en complétant avec des zéros. Les vrais CPU décalent ainsi de n’importe quelle distance en une étape.",
    "चुनौती: X को एक ही बार में N स्थान (0 से 3) बाएँ खिसकाओ और ख़ाली जगह शून्य से भरो। असली CPU इसी तरह एक क़दम में कितनी भी दूरी खिसकाते हैं।",
    "挑戰：一次把 X 左移 N 位（0 到 3），空位補零。真正的 CPU 就是這樣一步移動任意距離。",
    "挑战：一次把 X 左移 N 位（0 到 3），空位补零。真正的 CPU 就是这样一步移动任意距离。"] },
  mul2: { title: ["Table de multiplication", "पहाड़ा", "乘法表", "乘法表"], story: [
    "Multiplie deux nombres de 2 bits : P = A × B, jusqu’à 3 × 3 = 9. C’est la multiplication posée, comme sur papier.",
    "2-बिट की दो संख्याएँ गुणा करो: P = A × B, अधिकतम 3 × 3 = 9। यह काग़ज़ वाला ही लंबा गुणा है।",
    "把兩個 2 位元數字相乘：P = A × B，最大 3 × 3 = 9。就像紙上的直式乘法。",
    "把两个 2 位数字相乘：P = A × B，最大 3 × 3 = 9。就像纸上的竖式乘法。"] },
  flags: { title: ["Drapeaux révélateurs", "बताने वाले फ़्लैग", "狀態旗標", "状态标志"], story: [
    "Additionne A + B et décris la somme : C est la retenue, Z indique une somme nulle, N copie le bit de poids fort et V signale un dépassement : en nombres signés, la réponse ne tenait pas.",
    "A + B जोड़ो और योग के बारे में बताओ: C बाहर जाता कैरी है, Z यानी योग 0, N सबसे ऊपरी बिट की नक़ल, और V यानी ओवरफ़्लो: चिह्नित संख्या में जवाब समाया नहीं।",
    "計算 A + B 並回報結果：C 是進位輸出，Z 表示和為 0，N 複製最高位元，V 表示溢位：以有號數來看，答案放不下。",
    "计算 A + B 并报告结果：C 是进位输出，Z 表示和为 0，N 复制最高位，V 表示溢出：按有符号数来看，答案放不下。"] },
  lts4: { title: ["Plus petit, avec signe", "चिह्न सहित छोटा", "有號小於", "有符号小于"], story: [
    "A et B sont maintenant signés : 8 à 15 représentent −8 à −1. Allume L quand A < B. Attention : 7 − (−8) ne tient pas sur 4 bits.",
    "अब A और B चिह्नित हैं: 8 से 15 यानी −8 से −1। A < B हो तो L जलाओ। ध्यान रहे: 7 − (−8) 4 बिट में नहीं समाता।",
    "現在 A 和 B 是有號數：8 到 15 代表 −8 到 −1。A < B 時點亮 L。小心：7 − (−8) 放不進 4 位元。",
    "现在 A 和 B 是有符号数：8 到 15 表示 −8 到 −1。A < B 时点亮 L。小心：7 − (−8) 放不进 4 位。"] },
  dff2: { title: ["La bascule en puce", "पैक किया फ़्लिप-फ़्लॉप", "封裝好的正反器", "封装好的触发器"], story: [
    "Tu as construit une bascule avec des NAND : c’est désormais une pièce, et gratuite, car seules les portes logiques comptent. Utilise-en deux pour que Q montre la valeur de D deux tops plus tôt.",
    "तुमने NAND से फ़्लिप-फ़्लॉप बनाया, इसलिए अब यह एक मुफ़्त पुर्ज़ा है: सिर्फ़ लॉजिक गेट गिने जाते हैं। दो लगाओ ताकि Q दो टिक पहले वाला D दिखाए।",
    "你已用 NAND 做出正反器，從現在起它就是一個免費零件：只計算邏輯閘。用兩個，讓 Q 顯示兩個時脈前的 D。",
    "你已用 NAND 做出触发器，从现在起它就是一个免费零件：只计算逻辑门。用两个，让 Q 显示两个时钟前的 D。"] },
  shift4: { title: ["De série à parallèle", "सीरियल से पैरेलल", "串列轉並列", "串行转并行"], story: [
    "Les bits arrivent sur D, un par top. Garde les quatre derniers dans Q : à chaque top, chaque bit monte d’une place et D entre comme bit 0.",
    "बिट D पर आते हैं, हर टिक पर एक। आख़िरी चार Q में रखो: हर टिक पर सब बिट एक स्थान ऊपर जाते हैं और D बिट 0 बनकर आता है।",
    "位元從 D 進來，每個時脈一個。把最近四個留在 Q：每個時脈所有位元往上移一位，D 成為第 0 位元。",
    "比特从 D 进来，每个时钟一个。把最近四个留在 Q：每个时钟所有比特上移一位，D 成为第 0 位。"] },
  reg4: { title: ["Un registre de 4 bits", "4-बिट रजिस्टर", "4 位元暫存器", "4 位寄存器"], story: [
    "Quatre bits de registre côte à côte. À chaque front montant de CLK, Q prend D si LD vaut 1 ; sinon il garde sa valeur.",
    "साथ-साथ रजिस्टर के चार बिट। CLK के हर चढ़ते किनारे पर LD 1 हो तो Q, D ले लेता है; वरना अपना मान रखता है।",
    "四個暫存器位元並排。每次 CLK 上升緣，若 LD 為 1，Q 取得 D；否則保持原值。",
    "四个寄存器位并排。每次 CLK 上升沿，若 LD 为 1，Q 取得 D；否则保持原值。"] },
  counter4: { title: ["Compteur chargeable", "लोड वाला काउंटर", "可載入的計數器", "可加载的计数器"], story: [
    "À chaque top, Q augmente de un. LD = 1 charge D à la place, et R = 1 remet Q à 0 (R l’emporte). C’est le cœur d’un compteur de programme.",
    "हर टिक पर Q एक बढ़ता है। LD = 1 हो तो D लोड होता है, और R = 1 हो तो Q 0 हो जाता है (R जीतता है)। यही प्रोग्राम काउंटर का दिल है।",
    "每個時脈 Q 加一。LD = 1 時改為載入 D，R = 1 時把 Q 歸零（R 優先）。這是程式計數器的核心。",
    "每个时钟 Q 加一。LD = 1 时改为加载 D，R = 1 时把 Q 清零（R 优先）。这是程序计数器的核心。"] },
  pick4: { title: ["Port de lecture", "रीड पोर्ट", "讀取埠", "读端口"], story: [
    "Quatre mots de 4 bits arrivent. S (0 à 3) choisit celui qui sort sur Y. Lire une mémoire fonctionne exactement ainsi.",
    "4-बिट के चार शब्द आते हैं। S (0 से 3) चुनता है कि कौन सा Y पर निकले। मेमोरी पढ़ना ठीक ऐसे ही काम करता है।",
    "輸入四個 4 位元的字組。S（0 到 3）選擇哪一個從 Y 輸出。讀取記憶體正是這樣運作。",
    "输入四个 4 位的字。S（0 到 3）选择哪一个从 Y 输出。读取存储器正是这样工作的。"] },
  ram4: { title: ["Quatre mots de mémoire", "मेमोरी के चार शब्द", "四個字組的記憶體", "四个字的存储器"], story: [
    "Construis une mini-RAM. Q montre toujours le mot rangé à l’adresse A. Sur un front montant de CLK avec WE = 1, D y est écrit.",
    "एक छोटी RAM बनाओ। Q हमेशा पता A पर रखा शब्द दिखाता है। WE = 1 के साथ CLK के चढ़ते किनारे पर D वहाँ लिखा जाता है।",
    "打造一個小 RAM。Q 永遠顯示位址 A 中的字組。WE = 1 且 CLK 上升緣時，把 D 寫入該處。",
    "打造一个小 RAM。Q 始终显示地址 A 中的字。WE = 1 且 CLK 上升沿时，把 D 写入该处。"] },
  regfile: { title: ["Banc de registres", "रजिस्टर फ़ाइल", "暫存器檔案", "寄存器堆"], story: [
    "Quatre registres, deux lectures et une écriture à la fois. A montre le registre RA et B le registre RB. Un top avec WE = 1 écrit WD dans le registre WA.",
    "चार रजिस्टर, एक साथ दो रीड और एक राइट। A रजिस्टर RA दिखाता है और B रजिस्टर RB। WE = 1 वाला टिक WD को रजिस्टर WA में लिखता है।",
    "四個暫存器，同時兩讀一寫。A 顯示暫存器 RA，B 顯示暫存器 RB。WE = 1 的時脈會把 WD 寫入暫存器 WA。",
    "四个寄存器，同时两读一写。A 显示寄存器 RA，B 显示寄存器 RB。WE = 1 的时钟会把 WD 写入寄存器 WA。"] },
  rom: { title: ["Table de correspondance", "लुकअप तालिका", "查找表", "查找表"], story: [
    "Une mémoire peut remplacer la logique. Donne Y = X × X en saisissant les huit réponses dans une ROM.",
    "मेमोरी लॉजिक की जगह ले सकती है। ROM में आठों जवाब लिखकर Y = X × X दो।",
    "記憶體可以代替邏輯。把八個答案輸入 ROM，輸出 Y = X × X。",
    "存储器可以代替逻辑。把八个答案输入 ROM，输出 Y = X × X。"] },
  edge: { title: ["Un appui, une impulsion", "एक दबाव, एक पल्स", "按一次，一個脈衝", "按一次，一个脉冲"], story: [
    "Garder un bouton enfoncé doit compter une fois. Allume P quand B vaut 1 maintenant mais valait 0 au dernier top.",
    "बटन दबाए रखना एक ही बार गिना जाए। P तब जलाओ जब B अभी 1 हो पर पिछले टिक पर 0 था।",
    "按住按鈕只算一次。當 B 現在是 1、但上個時脈是 0 時，點亮 P。",
    "按住按钮只算一次。当 B 现在是 1、但上个时钟是 0 时，点亮 P。"] },
  detect: { title: ["Détecteur de motif", "पैटर्न पहचानो", "樣式偵測", "模式检测"], story: [
    "Les bits arrivent sur B, un par top. Allume Y tant que les trois derniers bits sont 1 0 1, B étant le plus récent.",
    "बिट B पर आते हैं, हर टिक पर एक। जब तक आख़िरी तीन बिट 1 0 1 हों, Y जलाओ; B सबसे नया है।",
    "位元從 B 進來，每個時脈一個。最近三個位元是 1 0 1 時點亮 Y，其中 B 是最新的。",
    "比特从 B 进来，每个时钟一个。最近三个比特是 1 0 1 时点亮 Y，其中 B 是最新的。"] },
  debounce: { title: ["Main sûre", "स्थिर हाथ", "消除彈跳", "消除抖动"], story: [
    "Les vrais boutons rebondissent : un appui peut donner 1 0 1 1. Y ne change qu’à un top, et seulement si B a eu la même valeur à deux tops de suite.",
    "असली बटन उछलते हैं: एक दबाव 1 0 1 1 पढ़ा जा सकता है। Y सिर्फ़ टिक पर बदलता है, और तभी जब B लगातार दो टिक पर एक जैसा रहा हो।",
    "真實的按鈕會彈跳：按一次可能讀到 1 0 1 1。Y 只在時脈時改變，且必須連續兩個時脈讀到相同的 B。",
    "真实的按钮会抖动：按一次可能读到 1 0 1 1。Y 只在时钟时改变，且必须连续两个时钟读到相同的 B。"] },
  traffic: { title: ["Feu tricolore", "ट्रैफ़िक लाइट", "紅綠燈", "红绿灯"], story: [
    "Après RST, affiche G (vert) pendant deux tops, A (orange) pendant un et R (rouge) pendant un, puis recommence. Une seule lumière à la fois.",
    "RST के बाद G (हरा) दो टिक, A (पीला) एक और R (लाल) एक टिक दिखाओ, फिर दोहराओ। एक समय में ठीक एक बत्ती जले।",
    "RST 之後，G（綠）亮兩個時脈，A（黃）一個，R（紅）一個，然後重複。任何時候只有一盞燈亮。",
    "RST 之后，G（绿）亮两个时钟，A（黄）一个，R（红）一个，然后重复。任何时候只有一盏灯亮。"] },
  vending: { title: ["Distributeur", "वेंडिंग मशीन", "自動販賣機", "自动售货机"], story: [
    "Une friandise coûte 15¢. Les pièces arrivent sur N (5¢) ou D (10¢), une par top. Allume V quand cette pièce paie une friandise, et C quand il faut aussi rendre 5¢.",
    "नाश्ता 15¢ का है। सिक्के N (5¢) या D (10¢) पर आते हैं, हर टिक पर एक। जब इस सिक्के से नाश्ता मिल जाए तो V जलाओ, और 5¢ वापस भी देने हों तो C।",
    "一份零食 15¢。硬幣從 N（5¢）或 D（10¢）投入，每個時脈一枚。這枚硬幣付清零食時點亮 V，還要找 5¢ 時也點亮 C。",
    "一份零食 15¢。硬币从 N（5¢）或 D（10¢）投入，每个时钟一枚。这枚硬币付清零食时点亮 V，还要找 5¢ 时也点亮 C。"] },
  lock: { title: ["Cadenas à code", "कोड वाला ताला", "密碼鎖", "密码锁"], story: [
    "Appuie sur les touches 2, 0, 3, 1 à la suite pour l’ouvrir. K est la touche, et un front montant sur P l’enfonce. Une mauvaise touche ramène au début. Une fois ouvert, U reste allumé.",
    "खोलने के लिए 2, 0, 3, 1 इसी क्रम में दबाओ। K कुंजी है और P का चढ़ता किनारा उसे दबाता है। ग़लत कुंजी शुरुआत पर भेज देती है। खुलने पर U जला रहता है।",
    "依序按下 2、0、3、1 就能打開。K 是按鍵，P 的上升緣代表按下。按錯就從頭來。打開後 U 保持亮著。",
    "依次按下 2、0、3、1 就能打开。K 是按键，P 的上升沿代表按下。按错就从头来。打开后 U 保持亮着。"] },
  decode: { title: ["Lire l’instruction", "निर्देश पढ़ो", "讀懂指令", "读懂指令"], story: [
    "Transforme le code OP de 4 bits en neuf signaux de contrôle du CPU. Essaie de relier OP à l’entrée S du décodeur : chacune de ses 16 sorties sélectionne une instruction. Repère les lignes où BSEL vaut 1 et combine ces sorties avec OR. Pour ALUFN et WDSEL, construis un bit à la fois, puis fusionne-les.",
    "4-बिट OP कोड को CPU के नौ कंट्रोल सिग्नल में बदलो। OP को डिकोडर के S इनपुट से जोड़कर देखो: उसके 16 आउटपुट में से हर एक, एक निर्देश चुनता है। वे पंक्तियाँ ढूँढो जहाँ BSEL 1 है और उन आउटपुट को OR से जोड़ो। ALUFN और WDSEL के लिए एक-एक बिट बनाओ, फिर मिला दो।",
    "把 4 位元的 OP 碼轉成九個 CPU 控制訊號。試著把 OP 接到解碼器的 S 輸入，它的 16 個輸出各代表一道指令。找出 BSEL 為 1 的列，用 OR 合併那些輸出。ALUFN 和 WDSEL 則一次做一個位元，再合併起來。",
    "把 4 位的 OP 码转成九个 CPU 控制信号。试着把 OP 接到译码器的 S 输入，它的 16 个输出各代表一条指令。找出 BSEL 为 1 的行，用 OR 合并那些输出。ALUFN 和 WDSEL 则一次做一位，再合并起来。"] },
  alu8: { title: ["L’ALU du Mini-Beta", "Mini-Beta का ALU", "Mini-Beta 的 ALU", "Mini-Beta 的 ALU"], story: [
    "Une boîte, neuf tâches, 8 bits de large. FN choisit : 0 A+B, 1 A−B, 2 AND, 3 OR, 4 XOR, 5 A=B?, 6 A<B?, 7 A décalé à gauche de B, 8 A décalé à droite de B. Les comparaisons répondent 1 ou 0, et les décalages n’utilisent que les 3 bits bas de B.",
    "एक डिब्बा, नौ काम, 8 बिट चौड़ा। FN काम चुनता है: 0 A+B, 1 A−B, 2 AND, 3 OR, 4 XOR, 5 A=B?, 6 A<B?, 7 A को B जितना बाएँ, 8 A को B जितना दाएँ खिसकाओ। तुलना का जवाब 1 या 0 है, और शिफ़्ट B के सिर्फ़ निचले 3 बिट लेता है।",
    "一個盒子，九種工作，8 位元寬。FN 選擇工作：0 A+B、1 A−B、2 AND、3 OR、4 XOR、5 A=B?、6 A<B?、7 A 左移 B 位、8 A 右移 B 位。比較的答案是 1 或 0，移位只用 B 的低 3 位元。",
    "一个盒子，九种工作，8 位宽。FN 选择工作：0 A+B、1 A−B、2 AND、3 OR、4 XOR、5 A=B?、6 A<B?、7 A 左移 B 位、8 A 右移 B 位。比较的答案是 1 或 0，移位只用 B 的低 3 位。"] },
  regfile8: { title: ["Registres R0–R3", "रजिस्टर R0–R3", "暫存器 R0–R3", "寄存器 R0–R3"], story: [
    "Le banc de registres du Mini-Beta : quatre registres de 8 bits, deux lectures et une écriture à la fois, comme celui de Mémoire. Une particularité du Beta du MIT : R3 se lit toujours 0, et y écrire ne fait rien.",
    "Mini-Beta की रजिस्टर फ़ाइल: 8-बिट के चार रजिस्टर, एक साथ दो रीड और एक राइट, जैसी तुमने मेमोरी में बनाई थी। MIT के Beta की एक ख़ास बात: R3 हमेशा 0 पढ़ा जाता है और उसमें लिखने से कुछ नहीं होता।",
    "Mini-Beta 的暫存器檔案：四個 8 位元暫存器，同時兩讀一寫，就像你在記憶體章節做的那個。來自 MIT Beta 的特點：R3 永遠讀到 0，寫入它也沒有作用。",
    "Mini-Beta 的寄存器堆：四个 8 位寄存器，同时两读一写，就像你在存储器章节做的那个。来自 MIT Beta 的特点：R3 始终读到 0，写入它也没有作用。"] },
  pc8: { title: ["Et ensuite ?", "अब कहाँ?", "下一步去哪？", "下一步去哪？"], story: [
    "Le compteur de programme contient l’adresse de l’instruction en cours. À chaque top il passe à PC+1 ou saute : PCSEL = 1 saute à LIT, PCSEL = 2 saute à RA. RST = 1 le ramène à 0. Montre aussi PC1 = PC + 1 : les branchements le gardent comme adresse de retour.",
    "प्रोग्राम काउंटर में अभी चल रहे निर्देश का पता होता है। हर टिक पर यह PC+1 पर जाता है या कूदता है: PCSEL = 1 पर LIT, PCSEL = 2 पर RA। RST = 1 इसे 0 पर लाता है। PC1 = PC + 1 भी दिखाओ: ब्रांच इसे वापसी के पते के रूप में रखते हैं।",
    "程式計數器存放目前指令的位址。每個時脈前進到 PC+1，或是跳躍：PCSEL = 1 跳到 LIT，PCSEL = 2 跳到 RA。RST = 1 讓它回到 0。也要輸出 PC1 = PC + 1：分支會把它存成返回位址。",
    "程序计数器存放当前指令的地址。每个时钟前进到 PC+1，或者跳转：PCSEL = 1 跳到 LIT，PCSEL = 2 跳到 RA。RST = 1 让它回到 0。还要输出 PC1 = PC + 1：分支会把它存为返回地址。"] },
  breath: { title: ["Premier souffle", "पहली साँस", "第一次呼吸", "第一次呼吸"], story: [
    "Assemble les pièces et lance tes premiers programmes ! À chaque top, ton CPU reçoit INSTR, l’instruction à l’adresse PC. Gères-en deux : ADDC (Rc = Ra + constante ; LDI est ADDC depuis R3) et OUT (une écriture à l’adresse 255 : mets le registre Rc sur OUT et active OUTEN). RST est à 1 au premier top.",
    "पुर्ज़े जोड़ो और अपने पहले प्रोग्राम चलाओ! हर टिक पर CPU को पता PC का निर्देश INSTR मिलता है। सिर्फ़ दो सँभालो: ADDC (Rc = Ra + स्थिरांक; LDI यानी R3 से ADDC) और OUT (पता 255 पर स्टोर: रजिस्टर Rc को OUT पर रखो और OUTEN उठाओ)। पहले टिक पर RST 1 है।",
    "把零件組起來，執行你的第一批程式！每個時脈，CPU 會收到位址 PC 的指令 INSTR。只需處理兩種：ADDC（Rc = Ra + 常數；LDI 就是從 R3 做 ADDC）和 OUT（寫入位址 255：把暫存器 Rc 放到 OUT 並拉高 OUTEN）。第一個時脈 RST 為 1。",
    "把零件组起来，运行你的第一批程序！每个时钟，CPU 会收到地址 PC 的指令 INSTR。只需处理两种：ADDC（Rc = Ra + 常数；LDI 就是从 R3 做 ADDC）和 OUT（写入地址 255：把寄存器 Rc 放到 OUT 并拉高 OUTEN）。第一个时钟 RST 为 1。"] },
  loops: { title: ["Boucles", "लूप", "迴圈", "循环"], story: [
    "Ajoute les branchements à ton CPU. Si la carte est vide, termine Premier souffle pour réutiliser son câblage. BEQ saute quand Ra vaut zéro, BNE quand ce n’est pas le cas. Les deux gardent PC + 1 dans Rc, sauf si Rc est R3. Un branchement vers soi-même, c’est HALT().",
    "अपने CPU में ब्रांच जोड़ो। बोर्ड ख़ाली हो तो उसकी वायरिंग दोबारा इस्तेमाल करने के लिए ‘पहली साँस’ पूरी करो। Ra शून्य हो तो BEQ कूदता है, न हो तो BNE। दोनों PC + 1 को Rc में रखते हैं, जब तक Rc R3 न हो। ख़ुद पर ब्रांच यानी HALT()।",
    "為 CPU 加上分支。如果電路板是空的，先完成「第一次呼吸」以沿用它的接線。Ra 為零時 BEQ 跳躍，不為零時 BNE 跳躍。兩者都把 PC + 1 存入 Rc，除非 Rc 是 R3。跳到自己就是 HALT()。",
    "为 CPU 加上分支。如果电路板是空的，先完成“第一次呼吸”以沿用它的接线。Ra 为零时 BEQ 跳转，不为零时 BNE 跳转。两者都把 PC + 1 存入 Rc，除非 Rc 是 R3。跳到自己就是 HALT()。"] },
  memio: { title: ["Mémoire et entrées", "मेमोरी और इनपुट", "記憶體與輸入", "存储器与输入"], story: [
    "Donne une mémoire à ton CPU. LD(Ra, lit, Rc) lit memory[Ra + lit] dans Rc, et ST(Rc, lit, Ra) y écrit Rc. Deux adresses sont spéciales : charger depuis 254 lit IN (active INRD pour faire venir l’entrée suivante) et écrire à 255, c’est OUT.",
    "अपने CPU को मेमोरी दो। LD(Ra, lit, Rc) memory[Ra + lit] को Rc में पढ़ता है और ST(Rc, lit, Ra) वहाँ Rc लिखता है। दो पते ख़ास हैं: 254 से लोड IN पढ़ता है (INRD उठाओ ताकि अगला इनपुट आए) और 255 पर स्टोर OUT है।",
    "給你的 CPU 一塊記憶體。LD(Ra, lit, Rc) 把 memory[Ra + lit] 讀入 Rc，ST(Rc, lit, Ra) 把 Rc 寫到那裡。兩個位址很特別：從 254 載入會讀取 IN（拉高 INRD 以取得下一個輸入），寫入 255 就是 OUT。",
    "给你的 CPU 一块存储器。LD(Ra, lit, Rc) 把 memory[Ra + lit] 读入 Rc，ST(Rc, lit, Ra) 把 Rc 写到那里。两个地址很特别：从 254 加载会读取 IN（拉高 INRD 以取得下一个输入），写入 255 就是 OUT。"] },
  minibeta: { title: ["Le Mini-Beta", "Mini-Beta", "Mini-Beta", "Mini-Beta"], story: [
    "Le jeu d’instructions complet : chaque opération de l’ALU (avec Rb, ou la constante pour ADDC et ANDC), et JMP vers l’adresse dans Ra. Ton CPU doit exécuter chaque programme de Programmer le CPU, plus le test de torture, exactement comme la référence. C’est alors un vrai ordinateur.",
    "पूरा निर्देश-सेट: ALU के सभी काम (Rb के साथ, या ADDC और ANDC में स्थिरांक के साथ), और Ra के पते पर JMP। तुम्हारे CPU को ‘CPU को प्रोग्राम करो’ का हर प्रोग्राम और कठिन परीक्षा ठीक संदर्भ की तरह चलानी है। तब यह असली कंप्यूटर होगा।",
    "完整的指令集：所有 ALU 運算（使用 Rb，ADDC 和 ANDC 則用常數），以及跳到 Ra 所存位址的 JMP。你的 CPU 必須執行「為 CPU 寫程式」中的每個程式，再加上極限測試，結果與參考設計完全相同。這樣它就是真正的電腦了。",
    "完整的指令集：所有 ALU 运算（使用 Rb，ADDC 和 ANDC 则用常数），以及跳到 Ra 所存地址的 JMP。你的 CPU 必须运行“为 CPU 编程”中的每个程序，再加上极限测试，结果与参考设计完全相同。这样它就是真正的计算机了。"] },
  carry4: { title: ["Couper la file", "कतार छोड़ो", "不必排隊", "不必排队"], story: [
    "Ton additionneur en cascade est lent : chaque colonne attend la retenue de la précédente. Donne seulement C4, la retenue de A + B + C0, le plus VITE possible. Une colonne génère une retenue quand ses deux bits valent 1 et la propage quand l’un des deux vaut 1. Ce défi est noté sur le délai, pas sur les portes.",
    "तुम्हारा रिपल ऐडर धीमा है: हर कॉलम पिछले के कैरी का इंतज़ार करता है। सिर्फ़ C4 दो, यानी A + B + C0 का कैरी, जितनी तेज़ी से हो सके। दोनों बिट 1 हों तो कॉलम कैरी पैदा करता है, एक भी 1 हो तो आगे बढ़ाता है। इस पहेली का स्कोर देरी पर है, गेट पर नहीं।",
    "你的漣波加法器很慢：每一欄都在等前一欄的進位。只輸出 C4，也就是 A + B + C0 的進位，越快越好。兩個位元都是 1 時該欄「產生」進位，任一個是 1 時「傳遞」進位。本關以延遲計分，不看閘數。",
    "你的行波加法器很慢：每一列都在等前一列的进位。只输出 C4，也就是 A + B + C0 的进位，越快越好。两个比特都是 1 时该列“产生”进位，任一个是 1 时“传递”进位。本关按延迟计分，不看门数。"] },
  cla4: { title: ["Retenue anticipée", "कैरी लुकअहेड", "前瞻進位", "超前进位"], story: [
    "Maintenant, la somme entière. S = A + B, avec la retenue sur C. Calcule chaque retenue directement à partir des signaux G et P, pour qu’aucune colonne n’attende sa voisine. Ton additionneur en cascade prend environ 12 délais de porte ; l’anticipation descend à 4.",
    "अब पूरा योग। S = A + B, और कैरी C पर। हर कैरी सीधे G और P सिग्नल से निकालो ताकि कोई कॉलम पड़ोसी का इंतज़ार न करे। तुम्हारा रिपल ऐडर क़रीब 12 गेट-देरी लेता है; लुकअहेड इसे 4 तक ले आता है।",
    "現在做完整的和。S = A + B，進位輸出到 C。直接用 G 和 P 訊號算出每個進位，讓每一欄都不必等鄰居。漣波加法器約需 12 個閘延遲，前瞻進位只要 4 個。",
    "现在做完整的和。S = A + B，进位输出到 C。直接用 G 和 P 信号算出每个进位，让每一列都不必等邻居。行波加法器约需 12 个门延迟，超前进位只要 4 个。"] },
  pipe: { title: ["Couper le chemin", "रास्ता काटो", "切斷路徑", "切断路径"], story: [
    "Y = A + B + C demande deux additionneurs à la suite : l’horloge doit attendre les deux. Ajoute des registres pour que chaque top n’en attende qu’un. La réponse peut sortir un top plus tard : juste après chaque front montant, Y montre la somme des nombres présents à ce front. Noté sur la période d’horloge.",
    "Y = A + B + C में लगातार दो ऐडर लगते हैं, इसलिए क्लॉक को दोनों का इंतज़ार करना पड़ता है। रजिस्टर जोड़ो ताकि हर टिक को सिर्फ़ एक ऐडर का इंतज़ार हो। जवाब एक टिक बाद आ सकता है: हर चढ़ते किनारे के तुरंत बाद Y उसी किनारे की संख्याओं का योग दिखाता है। स्कोर क्लॉक अवधि पर है।",
    "Y = A + B + C 需要連續兩個加法器，時脈必須等兩者都完成。加入暫存器，讓每個時脈只需等一個加法器。答案可以晚一個時脈出來：每次上升緣之後，Y 顯示該上升緣時各數字的和。以時脈週期計分。",
    "Y = A + B + C 需要连续两个加法器，时钟必须等两者都完成。加入寄存器，让每个时钟只需等一个加法器。答案可以晚一个时钟出来：每次上升沿之后，Y 显示该上升沿时各数字的和。按时钟周期计分。"] },
  pipe2: { title: ["Un pipeline plus profond", "और गहरी पाइपलाइन", "更深的管線", "更深的流水线"], story: [
    "Y = A + B + C + D, trois additionneurs de profondeur. La réponse sort maintenant deux tops plus tard, avec deux rangées de registres. Chaque chemin d’une entrée à Y doit traverser le même nombre de registres, sinon des nombres de tops différents se mélangent. Noté sur la période d’horloge.",
    "Y = A + B + C + D, तीन ऐडर गहरा। जवाब अब दो टिक बाद आता है, इसलिए रजिस्टर की दो कतारें मिलती हैं। इनपुट से Y तक हर रास्ते में बराबर रजिस्टर होने चाहिए, वरना अलग-अलग टिक की संख्याएँ मिल जाएँगी। स्कोर क्लॉक अवधि पर है।",
    "Y = A + B + C + D，深達三個加法器。答案現在晚兩個時脈出來，所以有兩排暫存器。從任何輸入到 Y 的路徑都必須經過相同數量的暫存器，否則不同時脈的數字會混在一起。以時脈週期計分。",
    "Y = A + B + C + D，深达三个加法器。答案现在晚两个时钟出来，所以有两排寄存器。从任何输入到 Y 的路径都必须经过相同数量的寄存器，否则不同时钟的数字会混在一起。按时钟周期计分。"] },
  cache: { title: ["Un mini-cache", "एक छोटा कैश", "小小快取", "小小缓存"], story: [
    "La mémoire principale est lente, alors le CPU garde les adresses récentes dans un cache. À chaque top il demande ADDR (4 bits). Ses 2 bits bas choisissent l’une des 4 lignes, les 2 bits hauts sont l’étiquette. HIT = 1 quand cette ligne est remplie et contient la même étiquette. Au front montant, la ligne garde l’étiquette de cette adresse. Cette trace touche 5 fois sur 20.",
    "मुख्य मेमोरी धीमी है, इसलिए CPU हाल के पते कैश में रखता है। हर टिक पर CPU ADDR (4 बिट) माँगता है। निचले 2 बिट 4 में से एक लाइन चुनते हैं; ऊपरी 2 बिट टैग हैं। लाइन भरी हो और उसमें वही टैग हो तो HIT = 1। चढ़ते किनारे पर लाइन इस पते का टैग रख लेती है। इस ट्रेस में 20 में से 5 हिट हैं।",
    "主記憶體很慢，所以 CPU 把最近的位址放在快取中。每個時脈 CPU 會要求 ADDR（4 位元）。低 2 位元選擇 4 條線之一，高 2 位元是標籤。該線已填入且標籤相同時，HIT = 1。上升緣時，該線會記下這個位址的標籤。這段記錄 20 次中命中 5 次。",
    "主存很慢，所以 CPU 把最近的地址放在缓存中。每个时钟 CPU 会请求 ADDR（4 位）。低 2 位选择 4 行之一，高 2 位是标签。该行已填入且标签相同时，HIT = 1。上升沿时，该行会记下这个地址的标签。这段记录 20 次中命中 5 次。"] },
  predict: { title: ["Deviner le branchement", "ब्रांच का अंदाज़ा", "猜測分支", "猜测分支"], story: [
    "Un CPU rapide devine le sens d’un branchement avant de le connaître. Garde un compteur de 2 bits, de 0 à 3 : à chaque top, T = 1 (branchement pris) l’augmente et T = 0 le diminue, sans dépasser 3 ni passer sous 0. Prédis P = 1 quand il vaut 2 ou 3. Une surprise ne le fait pas changer d’avis ; deux, si. Il commence à 0.",
    "तेज़ CPU जानने से पहले ही अंदाज़ा लगाता है कि ब्रांच किधर जाएगी। 0 से 3 तक का 2-बिट काउंटर रखो: हर टिक पर T = 1 (ब्रांच ली गई) इसे बढ़ाता है और T = 0 घटाता है, पर 3 से ऊपर या 0 से नीचे नहीं। काउंटर 2 या 3 हो तो P = 1 बताओ। एक चौंकाने वाली बात से राय नहीं बदलती; दो से बदलती है। शुरुआत 0 से।",
    "快速的 CPU 會在知道結果前先猜分支方向。用一個 0 到 3 的 2 位元計數器：每個時脈，T = 1（有跳躍）加一，T = 0 減一，但不超過 3 也不低於 0。計數器為 2 或 3 時預測 P = 1。一次意外不會改變主意，兩次才會。從 0 開始。",
    "快速的 CPU 会在知道结果前先猜分支方向。用一个 0 到 3 的 2 位计数器：每个时钟，T = 1（发生跳转）加一，T = 0 减一，但不超过 3 也不低于 0。计数器为 2 或 3 时预测 P = 1。一次意外不会改变主意，两次才会。从 0 开始。"] },
  gradient: { title: ["Dégradé", "ग्रेडिएंट", "漸層", "渐变"], story: [
    "Un shader transforme la position d’un pixel en couleur. Fais passer l’écran du sombre en haut à gauche au clair en bas à droite : luminosité L = (X + Y) ÷ 4, de 0 à 7. Diviser par 4 est gratuit : prends les bits de la somme deux places plus haut.",
    "शेडर पिक्सेल की जगह को रंग में बदलता है। स्क्रीन को ऊपर-बाएँ गहरे से नीचे-दाएँ चमकीले तक ले जाओ: चमक L = (X + Y) ÷ 4, 0 से 7 तक। 4 से भाग मुफ़्त है: योग के बिट दो स्थान हटकर लो।",
    "著色器把像素的位置變成顏色。讓畫面從左上的暗漸漸變成右下的亮：亮度 L = (X + Y) ÷ 4，範圍 0 到 7。除以 4 不花成本：取和的位元時錯開兩位即可。",
    "着色器把像素的位置变成颜色。让画面从左上的暗渐渐变成右下的亮：亮度 L = (X + Y) ÷ 4，范围 0 到 7。除以 4 不花成本：取和的比特时错开两位即可。"] },
  simd: { title: ["Quatre voies", "चार लेन", "四條通道", "四条通道"], story: [
    "Un GPU économise du travail en donnant une instruction à plusieurs voies à la fois : SIMD, une instruction, plusieurs données. OP choisit la tâche des quatre voies (0 addition, 1 AND, 2 OR, 3 XOR) et la voie i calcule Yi à partir de Ai et Bi. Ta puce ALU fait déjà une voie.",
    "GPU एक निर्देश कई लेन को एक साथ देकर मेहनत बचाता है: SIMD, एक निर्देश, कई डेटा। OP चारों लेन का काम चुनता है (0 जोड़, 1 AND, 2 OR, 3 XOR) और लेन i, Ai और Bi से Yi निकालती है। तुम्हारी ALU चिप एक लेन का काम पहले से करती है।",
    "GPU 把一道指令同時交給多條通道來省力：SIMD，單一指令、多筆資料。OP 決定四條通道的工作（0 加、1 AND、2 OR、3 XOR），通道 i 由 Ai 和 Bi 算出 Yi。你的 ALU 晶片已能處理一條通道。",
    "GPU 把一条指令同时交给多条通道来省力：SIMD，单指令、多数据。OP 决定四条通道的工作（0 加、1 AND、2 OR、3 XOR），通道 i 由 Ai 和 Bi 算出 Yi。你的 ALU 芯片已能处理一条通道。"] },
  fold: { title: ["Plier l’écran", "स्क्रीन मोड़ो", "摺疊螢幕", "折叠屏幕"], story: [
    "Les formes rondes ont besoin de la distance au milieu de l’écran. Plie une ligne de 16 pixels en deux : D = X − 8 quand X vaut 8 ou plus, et 7 − X sinon. La ligne 0…15 devient ainsi 7 6 5 4 3 2 1 0 0 1 2 3 4 5 6 7.",
    "गोल आकृतियों को स्क्रीन के बीच से दूरी चाहिए। 16 पिक्सेल की पंक्ति को आधा मोड़ो: X 8 या ज़्यादा हो तो D = X − 8, कम हो तो 7 − X। तब पंक्ति 0…15 बन जाती है 7 6 5 4 3 2 1 0 0 1 2 3 4 5 6 7।",
    "圓形需要知道與螢幕中央的距離。把 16 像素的一列對摺：X 大於等於 8 時 D = X − 8，否則 D = 7 − X。於是 0…15 變成 7 6 5 4 3 2 1 0 0 1 2 3 4 5 6 7。",
    "圆形需要知道与屏幕中央的距离。把 16 像素的一行对折：X 大于等于 8 时 D = X − 8，否则 D = 7 − X。于是 0…15 变成 7 6 5 4 3 2 1 0 0 1 2 3 4 5 6 7。"] },
  mul4: { title: ["Le multiplicateur", "गुणक", "乘法器", "乘法器"], story: [
    "Les shaders multiplient sans arrêt. P = A × B, deux nombres de 4 bits et une réponse de 8 bits. Comme sur papier : une ligne par bit de B (A, ou zéro), décalée d’une place de plus à chaque fois, puis additionne les lignes.",
    "शेडर हर समय गुणा करते हैं। P = A × B, 4-बिट की दो संख्याएँ और 8-बिट का जवाब। काग़ज़ वाले गुणा की तरह: B के हर बिट के लिए एक पंक्ति (A या शून्य), हर बार एक स्थान और खिसकी हुई, फिर पंक्तियाँ जोड़ो।",
    "著色器隨時都在做乘法。P = A × B，兩個 4 位元數字，8 位元答案。就像直式乘法：B 的每個位元一列（A 或零），每次多移一位，最後把各列相加。",
    "着色器随时都在做乘法。P = A × B，两个 4 位数字，8 位答案。就像竖式乘法：B 的每一位一行（A 或零），每次多移一位，最后把各行相加。"] },
  circle: { title: ["Dessiner un cercle", "गोला बनाओ", "畫一個圓", "画一个圆"], story: [
    "Allume C pour les pixels à l’intérieur d’un cercle au milieu de l’écran : DX et DY étant les distances pliées au centre, C = 1 quand DX² + DY² < 50. Tes puces de pliage et de multiplication font le plus dur.",
    "स्क्रीन के बीच बने गोले के अंदर के पिक्सेल पर C जलाओ: DX और DY बीच से मुड़ी हुई दूरियाँ हैं, और DX² + DY² < 50 हो तो C = 1। मुश्किल काम तुम्हारी मोड़ने और गुणा करने वाली चिप करती हैं।",
    "點亮螢幕中央圓形內的像素：DX 和 DY 是摺疊後與中央的距離，DX² + DY² < 50 時 C = 1。最難的部分交給你的摺疊晶片和乘法晶片。",
    "点亮屏幕中央圆形内的像素：DX 和 DY 是折叠后与中央的距离，DX² + DY² < 50 时 C = 1。最难的部分交给你的折叠芯片和乘法芯片。"] },
  halfplane: { title: ["De quel côté de la ligne ?", "रेखा के किस तरफ़?", "在線的哪一邊？", "在线的哪一边？"], story: [
    "Un triangle, c’est trois bords droits. Pour un bord, la fonction E = 2X + Y − 15 vaut 0 sur la ligne de (7, 1) à (1, 13), positive d’un côté et négative de l’autre. Allume S du côté où E ≥ 0. Doubler X est gratuit : décale ses bits d’une place.",
    "त्रिभुज यानी तीन सीधे किनारे। एक किनारे के लिए फलन E = 2X + Y − 15, (7, 1) से (1, 13) तक की रेखा पर 0, एक तरफ़ धनात्मक और दूसरी तरफ़ ऋणात्मक है। जिस तरफ़ E ≥ 0 हो वहाँ S जलाओ। X को दोगुना करना मुफ़्त है: उसके बिट एक स्थान खिसकाओ।",
    "三角形就是三條直邊。對其中一條邊，邊函數 E = 2X + Y − 15 在 (7, 1) 到 (1, 13) 的線上為 0，一側為正，另一側為負。在 E ≥ 0 的一側點亮 S。X 加倍不花成本：把位元移一位即可。",
    "三角形就是三条直边。对其中一条边，边函数 E = 2X + Y − 15 在 (7, 1) 到 (1, 13) 的线上为 0，一侧为正，另一侧为负。在 E ≥ 0 的一侧点亮 S。X 加倍不花成本：把比特移一位即可。"] },
  triangle: { title: ["Dessiner un triangle", "त्रिभुज को पिक्सेल में बदलो", "三角形光柵化", "三角形光栅化"], story: [
    "C’est ainsi que tout GPU dessine : un pixel est dans le triangle quand il est du bon côté des trois bords. Les bords sont 2X + Y ≥ 15 (gauche), 2X ≤ Y + 15 (droite) et Y ≤ 13 (la base). Allume T à l’intérieur du triangle.",
    "हर GPU ऐसे ही बनाता है: पिक्सेल त्रिभुज के अंदर तब है जब वह तीनों किनारों के अंदर की ओर हो। किनारे हैं 2X + Y ≥ 15 (बायाँ), 2X ≤ Y + 15 (दायाँ) और Y ≤ 13 (आधार)। त्रिभुज के अंदर T जलाओ।",
    "所有 GPU 都是這樣畫圖：像素位於三條邊的內側時，就在三角形裡。三條邊是 2X + Y ≥ 15（左）、2X ≤ Y + 15（右）和 Y ≤ 13（底）。在三角形內點亮 T。",
    "所有 GPU 都是这样画图：像素位于三条边的内侧时，就在三角形里。三条边是 2X + Y ≥ 15（左）、2X ≤ Y + 15（右）和 Y ≤ 13（底）。在三角形内点亮 T。"] },
};

/** Portuguese for the later chapters, whose own text is English only. */
const PT: Record<string, { title: string; story: string }> = {
  decode: { title: "Leia a instrução", story: "Transforme o código OP de 4 bits em nove sinais de controle da CPU. Experimente ligar OP à entrada S do decodificador: cada uma das 16 saídas seleciona uma instrução. Encontre as linhas em que BSEL é 1 e combine essas saídas com OR. Para ALUFN e WDSEL, construa um bit de cada vez e depois junte os bits." },
  alu8: { title: "A ALU do Mini-Beta", story: "Uma caixa, nove tarefas, 8 bits de largura. FN escolhe a tarefa: 0 A+B, 1 A−B, 2 AND, 3 OR, 4 XOR, 5 A=B?, 6 A<B?, 7 A deslocado B casas à esquerda, 8 A deslocado B casas à direita. As comparações respondem 1 ou 0, e os deslocamentos usam só os 3 bits baixos de B." },
  regfile8: { title: "Registradores R0–R3", story: "O banco de registradores do Mini-Beta: quatro registradores de 8 bits, duas leituras e uma escrita ao mesmo tempo, como o que você construiu em Memória. Um detalhe do Beta do MIT: R3 sempre lê 0, e escrever nele não faz nada." },
  pc8: { title: "Para onde agora?", story: "O contador de programa guarda o endereço da instrução em execução. A cada pulso ele vai para PC+1 ou salta: PCSEL = 1 salta para LIT, PCSEL = 2 salta para RA. RST = 1 volta para 0. Mostre também PC1 = PC + 1: os desvios guardam esse valor como endereço de retorno." },
  breath: { title: "Primeiro sopro", story: "Junte as peças e rode seus primeiros programas! A cada pulso, sua CPU recebe INSTR, a instrução no endereço PC. Trate só duas: ADDC (Rc = Ra + constante; LDI é ADDC a partir de R3) e OUT (uma escrita no endereço 255: coloque o registrador Rc em OUT e ligue OUTEN). RST fica em 1 no primeiro pulso." },
  loops: { title: "Laços", story: "Adicione desvios à sua CPU. Se a placa estiver vazia, termine Primeiro sopro para reaproveitar as ligações. BEQ salta quando Ra é zero, BNE quando não é. Os dois guardam PC + 1 em Rc, a menos que Rc seja R3. Um desvio para si mesmo é HALT()." },
  memio: { title: "Memória e entrada", story: "Dê uma memória à sua CPU. LD(Ra, lit, Rc) lê memory[Ra + lit] em Rc, e ST(Rc, lit, Ra) escreve Rc ali. Dois endereços são especiais: ler de 254 lê IN (ligue INRD para a próxima entrada chegar) e escrever em 255 é OUT." },
  minibeta: { title: "O Mini-Beta", story: "O conjunto completo de instruções: todas as operações da ALU (com Rb, ou com a constante em ADDC e ANDC) e JMP para o endereço em Ra. Sua CPU precisa rodar todos os programas de Programe a CPU, mais o teste de tortura, exatamente como a referência. Aí ela é um computador de verdade." },
  carry4: { title: "Fure a fila", story: "Seu somador em cascata é lento: cada coluna espera o vai-um da anterior. Produza só C4, o vai-um de A + B + C0, o mais RÁPIDO possível. Uma coluna gera um vai-um quando os dois bits são 1 e propaga quando qualquer um é 1. Esta fase é pontuada pelo atraso, não pelas portas." },
  cla4: { title: "Vai-um antecipado", story: "Agora a soma inteira. S = A + B, com o vai-um em C. Calcule cada vai-um direto dos sinais G e P, para nenhuma coluna esperar a vizinha. Seu somador em cascata leva cerca de 12 atrasos de porta; a antecipação baixa para 4." },
  pipe: { title: "Corte o caminho", story: "Y = A + B + C usa dois somadores em sequência, então o clock precisa esperar os dois. Adicione registradores para que cada pulso espere só um somador. A resposta pode sair um pulso depois: logo após cada borda de subida, Y mostra a soma dos números que estavam ali naquela borda. Pontuado pelo período do clock." },
  pipe2: { title: "Um pipeline mais fundo", story: "Y = A + B + C + D, três somadores de profundidade. Agora a resposta sai dois pulsos depois, então você tem duas fileiras de registradores. Todo caminho de uma entrada até Y precisa passar pelo mesmo número de registradores, ou números de pulsos diferentes se misturam. Pontuado pelo período do clock." },
  cache: { title: "Um cache minúsculo", story: "A memória principal é lenta, então a CPU guarda endereços recentes em um cache. A cada pulso a CPU pede ADDR (4 bits). Os 2 bits baixos escolhem uma de 4 linhas; os 2 bits altos são a etiqueta. HIT = 1 quando essa linha está preenchida e tem a mesma etiqueta. Na borda de subida, a linha guarda a etiqueta deste endereço. Esta sequência acerta 5 vezes em 20." },
  predict: { title: "Adivinhe o desvio", story: "Uma CPU rápida adivinha para que lado um desvio vai antes de saber. Mantenha um contador de 2 bits, de 0 a 3: a cada pulso, T = 1 (o desvio foi tomado) soma um e T = 0 subtrai um, sem passar de 3 nem ficar abaixo de 0. Preveja P = 1 quando o contador for 2 ou 3. Uma surpresa não muda a opinião dele; duas mudam. Ele começa em 0." },
  gradient: { title: "Gradiente", story: "Um shader transforma a posição de um pixel em cor. Faça a tela ir do escuro, no alto à esquerda, ao claro, embaixo à direita: brilho L = (X + Y) ÷ 4, de 0 a 7. Dividir por 4 é de graça: pegue os bits da soma duas casas adiante." },
  simd: { title: "Quatro pistas", story: "Uma GPU economiza trabalho dando uma instrução a várias pistas ao mesmo tempo: SIMD, uma instrução, múltiplos dados. OP escolhe a tarefa das quatro pistas (0 soma, 1 AND, 2 OR, 3 XOR), e a pista i calcula Yi a partir de Ai e Bi. Seu chip ALU já faz uma pista." },
  fold: { title: "Dobre a tela", story: "Formas redondas precisam da distância até o meio da tela. Dobre ao meio uma linha de 16 pixels: D = X − 8 quando X é 8 ou mais, e 7 − X quando é menos. Assim, a linha 0…15 vira 7 6 5 4 3 2 1 0 0 1 2 3 4 5 6 7." },
  mul4: { title: "O multiplicador", story: "Shaders multiplicam o tempo todo. P = A × B, dois números de 4 bits e uma resposta de 8 bits. Como a conta no papel: uma linha para cada bit de B (A, ou zero), deslocada mais uma casa a cada vez, e depois some as linhas." },
  circle: { title: "Desenhe um círculo", story: "Acenda C nos pixels dentro de um círculo no meio da tela: com DX e DY sendo as distâncias dobradas até o meio, C = 1 quando DX² + DY² < 50. Seus chips de dobra e de multiplicação fazem a parte difícil." },
  halfplane: { title: "De que lado da linha?", story: "Um triângulo são três arestas retas. Para uma aresta, a função E = 2X + Y − 15 é 0 na linha de (7, 1) a (1, 13), positiva de um lado e negativa do outro. Acenda S no lado em que E ≥ 0. Dobrar X é de graça: desloque os bits uma casa." },
  triangle: { title: "Rasterize um triângulo", story: "É assim que toda GPU desenha: um pixel está dentro do triângulo quando está do lado de dentro das três arestas. As arestas são 2X + Y ≥ 15 (esquerda), 2X ≤ Y + 15 (direita) e Y ≤ 13 (a base). Acenda T dentro do triângulo." },
};

const fill = (text: Text, four: Four | undefined, pt: string | undefined): Text => ({
  ...(pt && { pt }),
  ...(four && { fr: four[0], hi: four[1], "zh-TW": four[2], "zh-CN": four[3] }),
  ...text,
});

/** Fill in the languages a puzzle's own text leaves out. */
export const levelTitle = (id: string, text: Text) => fill(text, COPY[id]?.title, PT[id]?.title);
export const levelStory = (id: string, text: Text) => fill(text, COPY[id]?.story, PT[id]?.story);
