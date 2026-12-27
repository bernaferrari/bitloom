import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const localeIndex: Record<Locale, number> = { en: 0, pt: 1, fr: 2, hi: 3, "zh-TW": 4, "zh-CN": 5 };

const copy = {
  probe: ["Pin / unpin a wire probe", "Fixar / remover sonda no fio", "Pin / unpin a wire probe", "Pin / unpin a wire probe", "Pin / unpin a wire probe", "Pin / unpin a wire probe"],
  wireDialog: ["Connect pins by name", "Conectar pinos pelo nome", "Relier des broches par nom", "नाम से पिन जोड़ें", "依名稱連接接腳", "按名称连接引脚"],
  wireTool: ["Wire tool", "Ferramenta fio", "Wire tool", "Wire tool", "Wire tool", "Wire tool"],
  rename: ["Rename the selection", "Renomear a seleção", "Rename the selection", "Rename the selection", "Rename the selection", "Rename the selection"],
  save: ["Save locally", "Salvar localmente", "Save locally", "Save locally", "Save locally", "Save locally"],
  cut: ["Cut", "Recortar", "Cut", "Cut", "Cut", "Cut"],
  build: ["Build", "Montar", "Construire", "बनाना", "建造", "搭建"],
  wires: ["Wires", "Fios", "Fils", "तार", "導線", "导线"],
  view: ["View", "Visão", "Vue", "दृश्य", "檢視", "视图"],
  run: ["Run and debug", "Executar e depurar", "Lancer et déboguer", "चलाना और जाँचना", "執行與除錯", "运行与调试"],
  help: ["Help", "Ajuda", "Aide", "मदद", "說明", "帮助"],
  hotbar: ["Parts bar", "Barra de peças", "Barre de pièces", "पुर्ज़ों की पट्टी", "元件列", "元件栏"],
  pickPart: ["Pick a part from the bar", "Escolher uma peça da barra", "Prendre une pièce de la barre", "पट्टी से पुर्ज़ा चुनें", "從元件列選取元件", "从元件栏选取元件"],
  nextPage: ["Next page of parts", "Próxima página de peças", "Page de pièces suivante", "पुर्ज़ों का अगला पेज", "下一頁元件", "下一页元件"],
  allParts: ["All parts", "Todas as peças", "Toutes les pièces", "सभी पुर्ज़े", "所有元件", "所有元件"],
  cancel: ["Put the part back", "Devolver a peça", "Reposer la pièce", "पुर्ज़ा वापस रखें", "放回元件", "放回元件"],
  addAtCursor: ["Add a part at the pointer", "Adicionar peça no ponteiro", "Ajouter une pièce au pointeur", "पॉइंटर पर पुर्ज़ा जोड़ें", "在指標處新增元件", "在指针处添加元件"],
  rotate: ["Rotate / rotate back", "Girar / girar de volta", "Pivoter / pivoter en arrière", "घुमाएँ / वापस घुमाएँ", "旋轉 / 反向旋轉", "旋转 / 反向旋转"],
  duplicate: ["Duplicate", "Duplicar", "Dupliquer", "प्रतिलिपि बनाएँ", "複製一份", "复制一份"],
  copyPaste: ["Copy / paste", "Copiar / colar", "Copier / coller", "कॉपी / पेस्ट", "複製 / 貼上", "复制 / 粘贴"],
  remove: ["Delete", "Excluir", "Supprimer", "हटाएँ", "刪除", "删除"],
  selectAll: ["Select everything", "Selecionar tudo", "Tout sélectionner", "सब चुनें", "全選", "全选"],
  undoRedo: ["Undo / redo", "Desfazer / refazer", "Annuler / rétablir", "पूर्ववत / फिर से करें", "復原 / 重做", "撤销 / 重做"],
  makeChip: ["Make a chip from the selection", "Criar um chip com a seleção", "Créer une puce avec la sélection", "चयन से चिप बनाएँ", "把選取範圍做成晶片", "把选择范围做成芯片"],
  lookInside: ["Look inside a chip / go back out", "Ver dentro do chip / voltar", "Entrer dans une puce / ressortir", "चिप के अंदर देखें / बाहर आएँ", "查看晶片內部 / 返回", "查看芯片内部 / 返回"],
  nudge: ["Nudge the selection", "Mover a seleção aos poucos", "Décaler la sélection", "चयन को थोड़ा खिसकाएँ", "微調選取位置", "微调选择位置"],
  dragCopy: ["Copy while dragging", "Copiar ao arrastar", "Copier en glissant", "खींचते हुए कॉपी करें", "拖曳時複製", "拖动时复制"],
  note: ["Add a note", "Adicionar nota", "Ajouter une note", "नोट जोड़ें", "新增便條", "添加便签"],
  dropHeld: ["Drop the held part", "Soltar a peça na mão", "Drop the held part", "Drop the held part", "Drop the held part", "Drop the held part"],
  wireName: ["Name a wire", "Nomear um fio", "Name a wire", "Name a wire", "Name a wire", "Name a wire"],
  wireColor: ["Tag colour of a wire", "Cor da etiqueta do fio", "Tag colour of a wire", "Tag colour of a wire", "Tag colour of a wire", "Tag colour of a wire"],
  connect: ["Connect two pins", "Ligar dois pinos", "Relier deux broches", "दो पिन जोड़ें", "連接兩個接腳", "连接两个引脚"],
  moveWire: ["Move a wire segment", "Mover um trecho do fio", "Déplacer un segment de fil", "तार का हिस्सा खिसकाएँ", "移動導線的一段", "移动导线的一段"],
  reattach: ["Move a wire end", "Mover a ponta do fio", "Déplacer l’extrémité d’un fil", "तार का सिरा खिसकाएँ", "移動導線端點", "移动导线端点"],
  reroute: ["Tidy a wire again", "Rearrumar um fio", "Réorganiser un fil", "तार फिर से सीधा करें", "重新整理導線", "重新整理导线"],
  views: ["Schematic / 2.5D / 3D / Board", "Esquema / 2.5D / 3D / Placa", "Schéma / 2.5D / 3D / Carte", "योजना / 2.5D / 3D / बोर्ड", "電路圖 / 2.5D / 3D / 電路板", "电路图 / 2.5D / 3D / 电路板"],
  fit: ["Fit everything on screen", "Ajustar tudo na tela", "Tout afficher", "सब कुछ स्क्रीन पर दिखाएँ", "全部顯示", "全部显示"],
  zoom: ["Zoom in / out", "Aproximar / afastar", "Zoom avant / arrière", "ज़ूम इन / आउट", "放大 / 縮小", "放大 / 缩小"],
  pan: ["Move around the board", "Mover pela placa", "Se déplacer sur la planche", "बोर्ड पर घूमें", "移動畫面", "移动画面"],
  zoomCursor: ["Zoom at the pointer", "Zoom no ponteiro", "Zoomer au pointeur", "पॉइंटर पर ज़ूम", "在指標處縮放", "在指针处缩放"],
  tools: ["Select / hand tool", "Seleção / mão", "Sélection / main", "चुनें / हाथ", "選取 / 手形工具", "选择 / 抓手工具"],
  runPause: ["Run / pause the clock", "Ligar / pausar o clock", "Lancer / mettre en pause l’horloge", "क्लॉक चलाएँ / रोकें", "執行 / 暫停時脈", "运行 / 暂停时钟"],
  step: ["One clock tick", "Um pulso do clock", "Un tic d’horloge", "एक क्लॉक टिक", "時脈前進一步", "时钟前进一步"],
  slow: ["Slow motion", "Câmera lenta", "Ralenti", "धीमी गति", "慢動作", "慢动作"],
  panels: ["Timeline / truth table / Verilog", "Linha do tempo / tabela verdade / Verilog", "Chronologie / table de vérité / Verilog", "टाइमलाइन / ट्रुथ टेबल / Verilog", "時間軸 / 真值表 / Verilog", "时间轴 / 真值表 / Verilog"],
  commands: ["Search commands", "Buscar comandos", "Rechercher une commande", "कमांड खोजें", "搜尋指令", "搜索命令"],
  shortcuts: ["This list", "Esta lista", "Cette liste", "यह सूची", "這份清單", "这份列表"],
  drag: ["drag", "arrastar", "glisser", "खींचें", "拖曳", "拖动"],
  dragPin: ["drag from a pin", "arrastar de um pino", "glisser depuis une broche", "पिन से खींचें", "從接腳拖曳", "从引脚拖动"],
  dragWire: ["drag a wire", "arrastar o fio", "glisser le fil", "तार खींचें", "拖曳導線", "拖动导线"],
  dragEnd: ["drag its end", "arrastar a ponta", "glisser l’extrémité", "सिरा खींचें", "拖曳端點", "拖动端点"],
  doubleClick: ["double-click", "clique duplo", "double-clic", "डबल-क्लिक", "按兩下", "双击"],
  scroll: ["scroll", "rolar", "défiler", "स्क्रॉल", "捲動", "滚动"],
  pinch: ["pinch", "pinça", "pincer", "पिंच", "雙指縮放", "双指缩放"],
} satisfies Record<string, Translations>;

export type ShortcutKey = keyof typeof copy;
export const shortcutText = (locale: Locale, key: ShortcutKey) => copy[key][localeIndex[locale]]!;

export interface ShortcutGroup {
  title: ShortcutKey;
  rows: [ShortcutKey, (string | ShortcutKey)[]][];
}

/** Free-build shortcuts, grouped the way people think about the work. Keys that are words are translated. */
export const FREE_BUILD_SHORTCUTS: ShortcutGroup[] = [
  {
    title: "build",
    rows: [
      ["pickPart", ["1", "…", "9"]],
      ["dropHeld", ["↵"]],
      ["addAtCursor", ["/"]],
      ["rotate", ["R", "⇧R"]],
      ["duplicate", ["⌘D"]],
      ["copyPaste", ["⌘C", "⌘V"]],
      ["remove", ["⌫"]],
      ["selectAll", ["⌘A"]],
      ["undoRedo", ["⌘Z", "⇧⌘Z"]],
      ["makeChip", ["⌘G"]],
      ["lookInside", ["↵", "Esc"]],
      ["nudge", ["←↑↓→", "⇧←↑↓→"]],
      ["rename", ["F2"]],
      ["save", ["⌘S"]],
      ["cut", ["⌘X"]],
      ["dragCopy", ["⌥", "drag"]],
      ["note", ["N"]],
    ],
  },
  {
    title: "wires",
    rows: [
      ["wireTool", ["W"]],
      ["wireDialog", ["⇧W"]],
      ["connect", ["dragPin"]],
      ["moveWire", ["dragWire"]],
      ["reattach", ["dragEnd"]],
      ["reroute", ["doubleClick"]],
      ["wireName", ["L"]],
      ["probe", ["P"]],
      ["wireColor", ["C", "⇧C"]],
    ],
  },
  {
    title: "view",
    rows: [
      ["views", ["⌥1", "⌥2", "⌥3", "⌥4"]],
      ["fit", ["⇧1"]],
      ["zoom", ["⌘+", "⌘−"]],
      ["zoomCursor", ["⌘", "scroll"]],
      ["pan", ["Space", "drag"]],
      ["tools", ["V", "H"]],
    ],
  },
  {
    title: "run",
    rows: [
      ["runPause", ["⇧Space"]],
      ["step", ["."]],
      ["slow", ["M"]],
      ["panels", ["T", "Y", "E"]],
    ],
  },
  {
    title: "help",
    rows: [
      ["commands", ["⌘K"]],
      ["shortcuts", ["?"]],
    ],
  },
];

/** Levels and the Workshop use a paged hotbar; everything else is the same. */
export const GAME_SHORTCUTS: ShortcutGroup = {
  title: "hotbar",
  rows: [
    ["pickPart", ["1", "…", "0"]],
    ["dropHeld", ["↵"]],
    ["nextPage", ["Q"]],
    ["allParts", ["B"]],
    ["cancel", ["Esc"]],
  ],
};
