import type { Locale } from "../../i18n";
import type { ClueLevel } from "../../game/clueCircuit";

type Copy = Record<ClueLevel | "open" | "pick", string>;

export const gateClueCopy: Record<Locale, Copy> = {
  en: {
    open: "Try a clue",
    pick: "Pick a part to place",
    and: "Flip A or B. NAND always gives the opposite of AND. How can you flip its answer?",
    or: "OR goes low at 00. NAND goes low at 11. What happens if you flip both inputs first?",
    anotb: "Turn A on. B must be off to let A through. Which input would you flip before AND?",
    xor: "Turn both on. OR lights up, but XOR stays dark. How could you block just that one case?",
  },
  pt: {
    open: "Experimentar uma dica",
    pick: "Escolha uma peça para colocar",
    and: "Mude A ou B. NAND sempre dá o oposto de AND. Como inverter essa resposta?",
    or: "OR dá 0 em 00. NAND dá 0 em 11. E se você inverter as duas entradas antes?",
    anotb:
      "Ligue A. B tem que estar desligado para A passar. Qual entrada você inverteria antes de AND?",
    xor: "Ligue as duas entradas. OR acende e XOR fica apagado. Como bloquear só esse caso?",
  },
  fr: {
    open: "Tester un indice",
    pick: "Choisis une pièce à placer",
    and: "Change A ou B. NAND donne toujours l’inverse de AND. Comment inverser sa réponse ?",
    or: "OR vaut 0 pour 00. NAND vaut 0 pour 11. Et si tu inversais les deux entrées avant ?",
    anotb: "Allume A. B doit être éteint pour laisser passer A. Quelle entrée inverser avant AND ?",
    xor: "Allume les deux entrées. OR s’allume, XOR reste éteint. Comment bloquer ce seul cas ?",
  },
  hi: {
    open: "संकेत आज़माएँ",
    pick: "लगाने के लिए एक पुर्जा चुनें",
    and: "A या B बदलें। NAND हमेशा AND का उल्टा देता है। उसका जवाब कैसे पलटेंगे?",
    or: "OR का मान 00 पर 0 है। NAND का मान 11 पर 0 है। दोनों इनपुट पहले पलट दें तो क्या होगा?",
    anotb: "A चालू करें। A को आगे जाने देने के लिए B बंद होना चाहिए। AND से पहले कौन सा इनपुट पलटेंगे?",
    xor: "दोनों चालू करें। OR जलता है, XOR बुझा रहता है। सिर्फ़ यही स्थिति कैसे रोकेंगे?",
  },
  "zh-CN": {
    open: "试试提示",
    pick: "选择要放置的元件",
    and: "切换 A 或 B。NAND 的结果总是和 AND 相反。怎么把结果反过来？",
    or: "OR 在 00 时输出 0，NAND 在 11 时输出 0。如果先把两个输入都反过来呢？",
    anotb: "打开 A。只有关掉 B 才能让 A 通过。在 AND 前要反转哪个输入？",
    xor: "打开两个开关。OR 亮了，XOR 却不亮。怎样只排除这一种情况？",
  },
  "zh-TW": {
    open: "試試提示",
    pick: "選擇要放置的元件",
    and: "切換 A 或 B。NAND 的結果總是和 AND 相反。怎麼把結果反過來？",
    or: "OR 在 00 時輸出 0，NAND 在 11 時輸出 0。如果先把兩個輸入都反過來呢？",
    anotb: "打開 A。只有關掉 B 才能讓 A 通過。在 AND 前要反轉哪個輸入？",
    xor: "打開兩個開關。OR 亮了，XOR 卻不亮。怎樣只排除這一種情況？",
  },
};
