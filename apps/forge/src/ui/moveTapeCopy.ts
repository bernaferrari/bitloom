import type { Locale } from "../i18n";

type TapeCopy = {
  keys: string[];
  move: string;
  replace: string;
  auto: string;
  next: string;
  trace: string;
  change: string;
  remove: string;
  start: string;
  empty: string;
  loaded: string;
  sent: string;
  stopped: string;
};
export const tapeCopy: Record<Locale, TapeCopy> = {
  en: {
    replace: "Replace move {n}",
    auto: "LDI stored {n} in R0.",
    next: "Next board",
    trace: "Drag to replay instructions",
    keys: ["up", "right", "down", "left", "flip the bit", "undo"],
    move: "Move",
    change: "Change to",
    remove: "Remove move",
    start: "Tap a move to change it. Try Step twice to see how the robot gets a command.",
    empty: "Choose a move. LDI stores its number in R0 and OUT sends it to the robot.",
    loaded: "LDI stored {n} in R0. Step again to send it.",
    sent: "OUT sent {n} from R0 to the robot.",
    stopped: "HALT stopped the program.",
  },
  pt: {
    replace: "Trocar jogada {n}",
    auto: "LDI guardou {n} em R0.",
    next: "Próxima fase",
    trace: "Arraste para rever as instruções",
    keys: ["cima", "direita", "baixo", "esquerda", "inverter o bit", "desfazer"],
    move: "Jogada",
    change: "Trocar por",
    remove: "Remover jogada",
    start:
      "Toque numa jogada para alterá-la. Avance dois passos para ver como o robô recebe um comando.",
    empty: "Escolha uma jogada. LDI guarda o número em R0 e OUT o envia ao robô.",
    loaded: "LDI guardou {n} em R0. Avance mais um passo para enviar.",
    sent: "OUT enviou {n} de R0 ao robô.",
    stopped: "HALT encerrou o programa.",
  },
  fr: {
    replace: "Remplacer le coup {n}",
    auto: "LDI a placé {n} dans R0.",
    next: "Niveau suivant",
    trace: "Glisse pour revoir les instructions",
    keys: ["haut", "droite", "bas", "gauche", "inverser le bit", "annuler"],
    move: "Coup",
    change: "Remplacer par",
    remove: "Retirer le coup",
    start:
      "Touche un coup pour le changer. Avance de deux pas pour voir le robot recevoir un ordre.",
    empty: "Choisis un coup. LDI garde son numéro dans R0 et OUT l’envoie au robot.",
    loaded: "LDI a placé {n} dans R0. Avance d’un pas pour l’envoyer.",
    sent: "OUT a envoyé {n} de R0 au robot.",
    stopped: "HALT a arrêté le programme.",
  },
  hi: {
    replace: "चाल {n} बदलो",
    auto: "LDI ने {n} को R0 में रखा।",
    next: "अगला स्तर",
    trace: "निर्देश देखने के लिए खिसकाओ",
    keys: ["ऊपर", "दाएँ", "नीचे", "बाएँ", "बिट पलटो", "चाल वापस लो"],
    move: "चाल",
    change: "इससे बदलो",
    remove: "चाल हटाओ",
    start: "चाल बदलने के लिए उसे छुओ। रोबोट को आदेश कैसे मिलता है, यह देखने के लिए दो कदम चलो।",
    empty: "चाल चुनो। LDI उसका नंबर R0 में रखता है और OUT उसे रोबोट को भेजता है।",
    loaded: "LDI ने {n} को R0 में रखा। भेजने के लिए एक और कदम चलो।",
    sent: "OUT ने R0 से {n} रोबोट को भेजा।",
    stopped: "HALT ने प्रोग्राम रोका।",
  },
  "zh-CN": {
    replace: "替换第 {n} 步",
    auto: "LDI 已把 {n} 存入 R0。",
    next: "下一关",
    trace: "拖动以重播指令",
    keys: ["上", "右", "下", "左", "翻转位", "撤销"],
    move: "动作",
    change: "换成",
    remove: "删除动作",
    start: "点按动作即可更改。连续单步执行两次，看看机器人如何收到指令。",
    empty: "选择一个动作。LDI 把编号存入 R0，OUT 把它发送给机器人。",
    loaded: "LDI 已把 {n} 存入 R0。再执行一步来发送。",
    sent: "OUT 已将 R0 中的 {n} 发送给机器人。",
    stopped: "HALT 已停止程序。",
  },
  "zh-TW": {
    replace: "替換第 {n} 步",
    auto: "LDI 已將 {n} 存入 R0。",
    next: "下一關",
    trace: "拖曳以重播指令",
    keys: ["上", "右", "下", "左", "翻轉位元", "復原"],
    move: "動作",
    change: "換成",
    remove: "移除動作",
    start: "點選動作即可更改。連續單步執行兩次，看看機器人如何收到指令。",
    empty: "選擇一個動作。LDI 把編號存入 R0，OUT 把它傳給機器人。",
    loaded: "LDI 已將 {n} 存入 R0。再執行一步來傳送。",
    sent: "OUT 已將 R0 中的 {n} 傳給機器人。",
    stopped: "HALT 已停止程式。",
  },
};
