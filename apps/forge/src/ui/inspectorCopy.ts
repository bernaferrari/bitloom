import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const localeIndex: Record<Locale, number> = { en: 0, pt: 1, fr: 2, hi: 3, "zh-TW": 4, "zh-CN": 5 };

const copy = {
  bits: ["Bits", "Bits", "Bits", "बिट", "位元", "位"],
  custom: ["Custom", "Outro", "Autre", "अपना", "自訂", "自定义"],
  oneBit: ["Carries 1 bit: 0 or 1.", "Leva 1 bit: 0 ou 1.", "Transporte 1 bit : 0 ou 1.", "1 बिट ले जाता है: 0 या 1।", "傳送 1 個位元：0 或 1。", "传送 1 位：0 或 1。"],
  manyBits: ["Carries {n} bits, a number from 0 to {max}.", "Leva {n} bits, um número de 0 a {max}.", "Transporte {n} bits, un nombre de 0 à {max}.", "{n} बिट ले जाता है, 0 से {max} तक की संख्या।", "傳送 {n} 個位元，也就是 0 到 {max} 的數字。", "传送 {n} 位，也就是 0 到 {max} 的数字。"],
  gateBits: ["Works on each bit separately.", "Age em cada bit separadamente.", "Agit sur chaque bit séparément.", "हर बिट पर अलग से काम करता है।", "分別作用在每個位元上。", "分别作用在每个位上。"],
  inputs: ["Inputs", "Entradas", "Entrées", "इनपुट", "輸入數", "输入数"],
  color: ["Colour", "Cor", "Couleur", "रंग", "顏色", "颜色"],
  format: ["Show as", "Mostrar como", "Afficher en", "ऐसे दिखाएँ", "顯示為", "显示为"],
  sel: ["Select bits", "Bits de seleção", "Bits de sélection", "चयन बिट", "選擇位元", "选择位"],
  addr: ["Address bits", "Bits de endereço", "Bits d’adresse", "पता बिट", "位址位元", "地址位"],
  value: ["Value", "Valor", "Valeur", "मान", "數值", "数值"],
  dec: ["Decimal", "Decimal", "Décimal", "दशमलव", "十進位", "十进制"],
  hex: ["Hex", "Hex", "Hex", "हेक्स", "十六進位", "十六进制"],
  bin: ["Binary", "Binário", "Binaire", "बाइनरी", "二進位", "二进制"],
  signed: ["Signed", "Com sinal", "Signé", "चिह्नित", "有號", "有符号"],
  selected: ["{n} selected", "{n} selecionadas", "{n} sélectionnées", "{n} चुने गए", "已選取 {n} 個", "已选择 {n} 个"],
  align: ["Line up", "Alinhar", "Aligner", "सीध में करें", "對齊", "对齐"],
  makeChipHint: ["Wires that cross the selection become the chip’s pins.", "Fios que cruzam a seleção viram os pinos do chip.", "Les fils qui traversent la sélection deviennent les broches de la puce.", "चयन को पार करने वाले तार चिप के पिन बनते हैं।", "穿過選取範圍的導線會變成晶片的接腳。", "穿过选择范围的导线会变成芯片的引脚。"],
  wire: ["Wire", "Fio", "Fil", "तार", "導線", "导线"],
  alignLeft: ["Align left", "Alinhar à esquerda", "Aligner à gauche", "बाएँ सीध", "靠左對齊", "左对齐"],
  alignCenter: ["Align centres", "Alinhar centros", "Aligner les centres", "बीच में सीध", "置中對齊", "居中对齐"],
  alignTop: ["Align top", "Alinhar ao topo", "Aligner en haut", "ऊपर सीध", "靠上對齊", "顶部对齐"],
  alignMiddle: ["Align middles", "Alinhar ao meio", "Aligner au milieu", "मध्य सीध", "垂直置中", "垂直居中"],
  spreadH: ["Spread out sideways", "Distribuir na horizontal", "Répartir horizontalement", "आड़ा फैलाएँ", "水平平均分布", "水平均匀分布"],
  spreadV: ["Spread out up and down", "Distribuir na vertical", "Répartir verticalement", "खड़ा फैलाएँ", "垂直平均分布", "垂直均匀分布"],
  properties: ["Properties", "Propriedades", "Properties", "Properties", "Properties", "Properties"],
  identity: ["Part", "Peça", "Part", "Part", "Part", "Part"],
  geometry: ["Placement", "Posição", "Placement", "Placement", "Placement", "Placement"],
  logic: ["Logic", "Lógica", "Logic", "Logic", "Logic", "Logic"],
  memory: ["Contents", "Conteúdo", "Contents", "Contents", "Contents", "Contents"],
  label: ["Label", "Rótulo", "Label", "Label", "Label", "Label"],
  kind: ["Kind", "Tipo", "Kind", "Kind", "Kind", "Kind"],
  appearance: ["Appearance", "Aparência", "Apparence", "रूप", "外觀", "外观"],
  facing: ["Facing", "Direção", "Facing", "Facing", "Facing", "Facing"],
  east: ["East", "Leste", "East", "East", "East", "East"],
  south: ["South", "Sul", "South", "South", "South", "South"],
  west: ["West", "Oeste", "West", "West", "West", "West"],
  north: ["North", "Norte", "North", "North", "North", "North"],
  negate: ["Negate inputs", "Negar entradas", "Negate inputs", "Negate inputs", "Negate inputs", "Negate inputs"],
  negateInput: ["Negate input {pin}", "Negar entrada {pin}", "Negate input {pin}", "Negate input {pin}", "Negate input {pin}", "Negate input {pin}"],
  size: ["Gate size", "Tamanho", "Gate size", "Gate size", "Gate size", "Gate size"],
  narrow: ["Narrow", "Estreito", "Narrow", "Narrow", "Narrow", "Narrow"],
  medium: ["Medium", "Médio", "Medium", "Medium", "Medium", "Medium"],
  wide: ["Wide", "Largo", "Wide", "Wide", "Wide", "Wide"],
  mono: ["Mono", "Mono", "Mono", "Mono", "Mono", "Mono"],
  rgb: ["RGB", "RGB", "RGB", "RGB", "RGB", "RGB"],
  res: ["Resolution", "Resolução", "Resolution", "Resolution", "Resolution", "Resolution"],
  mixed: ["Mixed values", "Valores diferentes", "Mixed values", "Mixed values", "Mixed values", "Mixed values"],
  noLabel: ["None", "Nenhum", "None", "None", "None", "None"],
  rotate: ["Rotate", "Girar", "Rotate", "Rotate", "Rotate", "Rotate"],
  remove: ["Delete", "Excluir", "Delete", "Delete", "Delete", "Delete"],
  hexTitle: ["{words} × {bits} bit", "{words} × {bits} bit", "{words} × {bits} bit", "{words} × {bits} bit", "{words} × {bits} bit", "{words} × {bits} bit"],
  hexRom: ["ROM contents", "Conteúdo da ROM", "ROM contents", "ROM contents", "ROM contents", "ROM contents"],
  hexRam: ["RAM contents (live)", "Conteúdo da RAM (ao vivo)", "RAM contents (live)", "RAM contents (live)", "RAM contents (live)", "RAM contents (live)"],
  hexHint: ["Type hex to write · arrows move · paste a list to fill", "Digite hex para gravar · setas movem · cole uma lista para preencher", "Type hex to write · arrows move · paste a list to fill", "Type hex to write · arrows move · paste a list to fill", "Type hex to write · arrows move · paste a list to fill", "Type hex to write · arrows move · paste a list to fill"],
  hexRamNote: ["Edits this occurrence’s live memory. Reset clears it.", "Edita a memória ao vivo desta instância. Reiniciar apaga.", "Edits this occurrence’s live memory. Reset clears it.", "Edits this occurrence’s live memory. Reset clears it.", "Edits this occurrence’s live memory. Reset clears it.", "Edits this occurrence’s live memory. Reset clears it."],
  hexUnavailable: ["This occurrence is not running in the current machine.", "Esta instância não está rodando na máquina atual.", "This occurrence is not running in the current machine.", "This occurrence is not running in the current machine.", "This occurrence is not running in the current machine.", "This occurrence is not running in the current machine."],
  hexAddress: ["Address {a}", "Endereço {a}", "Address {a}", "Address {a}", "Address {a}", "Address {a}"],
  hexClear: ["Clear", "Limpar", "Clear", "Clear", "Clear", "Clear"],
  hexGoto: ["Go to address", "Ir ao endereço", "Go to address", "Go to address", "Go to address", "Go to address"],
  readAddress: ["Read address", "Endereço de leitura", "Read address", "Read address", "Read address", "Read address"],
  sharedProps: ["Shared properties", "Propriedades em comum", "Shared properties", "Shared properties", "Shared properties", "Shared properties"],
} satisfies Record<string, Translations>;

export type InspectorCopyKey = keyof typeof copy;
export function inspectorText(locale: Locale, key: InspectorCopyKey, vars?: Record<string, string | number>) {
  let text: string = copy[key][localeIndex[locale]]!;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}

/** Plain-language label for a part setting; unknown keys keep the library's own label. */
export function settingLabel(locale: Locale, key: string, fallback: string) {
  return key in copy ? inspectorText(locale, key as InspectorCopyKey) : fallback;
}

/** Plain sentence for a bit width, e.g. "Carries 8 bits, a number from 0 to 255." */
export function bitWidthSentence(locale: Locale, bits: number) {
  if (bits <= 1) return inspectorText(locale, "oneBit");
  return inspectorText(locale, "manyBits", { n: bits, max: ((1n << BigInt(bits)) - 1n).toLocaleString(locale) });
}
