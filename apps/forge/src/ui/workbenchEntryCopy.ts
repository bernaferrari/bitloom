import { tx, type Locale, type Text } from "../i18n";

const COPY = {
  title: { en: "Start with a switch and a light", pt: "Comece com um interruptor e uma luz", fr: "Commencez par un interrupteur et une lampe", hi: "एक स्विच और एक लाइट से शुरू करें", "zh-TW": "從一個開關和一盞燈開始", "zh-CN": "从一个开关和一盏灯开始" },
  body: { en: "Pick them from the bar below and click the board. Then drag from one pin to the other to connect them.", pt: "Escolha-os na barra abaixo e clique na placa. Depois arraste de um pino ao outro para ligá-los.", fr: "Choisissez-les dans la barre ci-dessous, puis cliquez sur la planche. Glissez ensuite d’une broche à l’autre pour les relier.", hi: "नीचे की पट्टी से उन्हें चुनें और बोर्ड पर क्लिक करें। फिर जोड़ने के लिए एक पिन से दूसरे पिन तक खींचें।", "zh-TW": "從下方的元件列選取它們，再點一下板子。接著從一個接腳拖到另一個接腳，把它們連起來。", "zh-CN": "从下方的元件栏选取它们，再点一下板子。接着从一个引脚拖到另一个引脚，把它们连起来。" },
  starter: { en: "Try an AND circuit", pt: "Experimente um circuito AND", fr: "Essayer un circuit AND", hi: "AND सर्किट आज़माएँ", "zh-TW": "試試 AND 電路", "zh-CN": "试试 AND 电路" },
  starterHint: { en: "Y is 1 only when both switches are 1. One Undo returns to blank.", pt: "Y acende com os dois interruptores. Desfazer volta à tela vazia.", fr: "Y s’allume avec les deux interrupteurs. Annuler rend le canevas vide.", hi: "दोनों स्विच से Y जलता है। एक बार पूर्ववत करने पर कैनवास खाली होता है।", "zh-TW": "兩個開關都開啟時，Y 會亮起。復原即可回到空白。", "zh-CN": "两个开关都开启时，Y 会亮起。撤销即可回到空白。" },
  canvasHint: { en: "Double-click empty canvas to add there.", pt: "Clique duas vezes na área vazia para adicionar ali.", fr: "Double-cliquez sur le canevas vide pour y ajouter un composant.", hi: "वहीं जोड़ने के लिए खाली कैनवास पर दो बार क्लिक करें।", "zh-TW": "在空白畫布上按兩下，即可在該處新增。", "zh-CN": "在空白画布上双击，即可在该处添加。" },
  properties: { en: "Inspect", pt: "Inspecionar", fr: "Inspecter", hi: "जाँचें", "zh-TW": "檢視", "zh-CN": "检查" },
  close: { en: "Close panel", pt: "Fechar painel", fr: "Fermer le panneau", hi: "पैनल बंद करें", "zh-TW": "關閉面板", "zh-CN": "关闭面板" },
  panel: { en: "Workbench panel", pt: "Painel de trabalho", fr: "Panneau de travail", hi: "कार्य पैनल", "zh-TW": "工作面板", "zh-CN": "工作面板" },
  stats: { en: "Circuit statistics", pt: "Estatísticas do circuito", fr: "Statistiques du circuit", hi: "सर्किट के आँकड़े", "zh-TW": "電路統計", "zh-CN": "电路统计" },
  orTry: { en: "Or start from a small circuit", pt: "Ou comece com um circuito pequeno", fr: "Ou partez d’un petit circuit", hi: "या एक छोटे सर्किट से शुरू करें", "zh-TW": "或從一個小電路開始", "zh-CN": "或从一个小电路开始" },
  lamp: { en: "Light switch", pt: "Interruptor de luz", fr: "Interrupteur de lampe", hi: "लाइट स्विच", "zh-TW": "電燈開關", "zh-CN": "电灯开关" },
  lampHint: { en: "One switch turns one light on.", pt: "Um interruptor acende uma luz.", fr: "Un interrupteur allume une lampe.", hi: "एक स्विच एक लाइट जलाता है।", "zh-TW": "一個開關點亮一盞燈。", "zh-CN": "一个开关点亮一盏灯。" },
  blink: { en: "Blinking light", pt: "Luz piscando", fr: "Lampe clignotante", hi: "टिमटिमाती लाइट", "zh-TW": "閃爍的燈", "zh-CN": "闪烁的灯" },
  blinkHint: { en: "A clock ticks on its own, so the light blinks.", pt: "Um clock pulsa sozinho, e a luz pisca.", fr: "Une horloge bat toute seule : la lampe clignote.", hi: "क्लॉक अपने-आप टिक करता है, इसलिए लाइट टिमटिमाती है।", "zh-TW": "時脈會自己跳動，所以燈會閃爍。", "zh-CN": "时钟会自己跳动，所以灯会闪烁。" },
  andShort: { en: "AND gate", pt: "Porta AND", fr: "Porte AND", hi: "AND गेट", "zh-TW": "AND 閘", "zh-CN": "AND 门" },
  andHint: { en: "The light is on only when both switches are 1.", pt: "A luz só acende com os dois interruptores em 1.", fr: "La lampe a besoin des deux interrupteurs.", hi: "लाइट को दोनों स्विच चाहिए।", "zh-TW": "兩個開關都打開，燈才會亮。", "zh-CN": "两个开关都打开，灯才会亮。" },
  browse: { en: "Browse all parts", pt: "Ver todas as peças", fr: "Voir toutes les pièces", hi: "सभी पुर्ज़े देखें", "zh-TW": "瀏覽所有元件", "zh-CN": "浏览所有元件" },
  loopTitle: { en: "Build anything, block by block", pt: "Construa qualquer coisa, bloco por bloco", fr: "Build anything, block by block", hi: "Build anything, block by block", "zh-TW": "Build anything, block by block", "zh-CN": "Build anything, block by block" },
  loopBody: { en: "Your chips come with you. Select gates and press ⌘G to make a new one; select a chip to Repeat it.", pt: "Seus chips vêm junto. Selecione portas e aperte ⌘G para criar um novo; selecione um chip para Repeti-lo.", fr: "Your chips come with you. Select gates and press ⌘G to make a new one; select a chip to Repeat it.", hi: "Your chips come with you. Select gates and press ⌘G to make a new one; select a chip to Repeat it.", "zh-TW": "Your chips come with you. Select gates and press ⌘G to make a new one; select a chip to Repeat it.", "zh-CN": "Your chips come with you. Select gates and press ⌘G to make a new one; select a chip to Repeat it." },
  loopTry: { en: "Start from an idea", pt: "Comece de uma ideia", fr: "Start from an idea", hi: "Start from an idea", "zh-TW": "Start from an idea", "zh-CN": "Start from an idea" },
  adder8: { en: "8-bit adder", pt: "Somador de 8 bits", fr: "8-bit adder", hi: "8-bit adder", "zh-TW": "8-bit adder", "zh-CN": "8-bit adder" },
  adder8Hint: { en: "Your {name} chip, selected. Repeat it ×8.", pt: "Seu chip {name}, selecionado. Repita ×8.", fr: "Your {name} chip, selected. Repeat it ×8.", hi: "Your {name} chip, selected. Repeat it ×8.", "zh-TW": "Your {name} chip, selected. Repeat it ×8.", "zh-CN": "Your {name} chip, selected. Repeat it ×8." },
  halfChip: { en: "Your next chip", pt: "Seu próximo chip", fr: "Your next chip", hi: "Your next chip", "zh-TW": "Your next chip", "zh-CN": "Your next chip" },
  halfChipHint: { en: "A half adder, gates selected. One ⌘G.", pt: "Um meio somador, portas selecionadas. Um ⌘G.", fr: "A half adder, gates selected. One ⌘G.", hi: "A half adder, gates selected. One ⌘G.", "zh-TW": "A half adder, gates selected. One ⌘G.", "zh-CN": "A half adder, gates selected. One ⌘G." },
  counter: { en: "Counter on a display", pt: "Contador no display", fr: "Counter on a display", hi: "Counter on a display", "zh-TW": "Counter on a display", "zh-CN": "Counter on a display" },
  counterHint: { en: "A clock counts 0 to F, live.", pt: "Um clock conta de 0 a F, ao vivo.", fr: "A clock counts 0 to F, live.", hi: "A clock counts 0 to F, live.", "zh-TW": "A clock counts 0 to F, live.", "zh-CN": "A clock counts 0 to F, live." },
} satisfies Record<string, Text>;

export const workbenchEntryCopy = (locale: Locale, key: keyof typeof COPY, vars: Record<string, string> = {}) =>
  tx(COPY[key], locale).replace(/\{(\w+)\}/g, (match, name: string) => vars[name] ?? match);
