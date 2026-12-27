import { partLabel, type Locale } from "../i18n";
import type { ConnectionAssessment, ConnectionPort } from "../model/connection";
import { navigatorText } from "./circuitNavigatorCopy";

type Translations = readonly [string, string, string, string, string, string];
const copy = {
  restoreGate: ["Restore {gate} symbol", "Restaurar símbolo {gate}", "Restaurer le symbole {gate}", "{gate} चिह्न बहाल करें", "還原 {gate} 符號", "恢复 {gate} 符号"],
  restoreGateHint: ["Use the standard gate shape. Connections stay intact.", "Use o formato padrão da porta. As conexões são mantidas.", "Utiliser la forme standard. Les connexions sont conservées.", "मानक गेट आकार इस्तेमाल करें। कनेक्शन सुरक्षित रहेंगे।", "使用標準邏輯閘形狀，保留所有連接。", "使用标准逻辑门形状，保留所有连接。"],
  connections: ["Connections", "Conexões", "Connexions", "कनेक्शन", "連接", "连接"],
  source: ["From output", "Da saída", "Depuis la sortie", "आउटपुट से", "從輸出", "从输出"],
  destination: ["To input", "Para entrada", "Vers l’entrée", "इनपुट तक", "至輸入", "至输入"],
  newWire: ["New wire", "Novo fio", "Nouveau fil", "नया तार", "新增導線", "新建导线"],
  connect: ["Connect", "Conectar", "Connecter", "जोड़ें", "連接", "连接"],
  needPorts: ["Add a part with an output and a part with an input to connect them.", "Adicione uma peça com saída e outra com entrada para conectá-las.", "Ajoutez un composant avec une sortie et un autre avec une entrée pour les relier.", "जोड़ने के लिए एक आउटपुट और एक इनपुट वाले पुर्ज़े जोड़ें।", "請加入帶有輸出和輸入的元件以便連接。", "请添加带有输出和输入的元件以便连接。"],
  apply: ["Reconnect", "Reconectar", "Reconnecter", "फिर जोड़ें", "重新連接", "重新连接"],
  applyReplace: ["Replace connection", "Substituir conexão", "Remplacer la connexion", "कनेक्शन बदलें", "取代連接", "替换连接"],
  discard: ["Cancel", "Cancelar", "Annuler", "रद्द करें", "取消", "取消"],
  tags: ["Name and colour", "Nome e cor", "Nom et couleur", "नाम और रंग", "名稱與顏色", "名称与颜色"],
  originalRoute: ["Faded line: original connection. Changes apply on release.", "Linha apagada: conexão original. Solte para aplicar.", "Trait estompé : connexion d’origine. Relâchez pour appliquer.", "फीकी रेखा: मूल कनेक्शन। छोड़ने पर बदलाव लागू होंगे।", "淡線：原有連接。放開才會套用變更。", "淡线：原有连接。松开才会应用更改。"],
  region: ["Wire connection", "Conexão do fio", "Connexion du fil", "तार का कनेक्शन", "接線", "接线"],
  clock: ["Clock", "Clock", "Horloge", "क्लॉक", "時脈", "时钟"],
  ready: [
    "Ready to connect.",
    "Pronto para conectar.",
    "Prêt à connecter.",
    "जोड़ने के लिए तैयार।",
    "可以連接。",
    "可以连接。",
  ],
  moveHint: ["Drag either end to reconnect this wire. Esc cancels.", "Arraste uma ponta para reconectar este fio. Esc cancela.", "Glissez une extrémité pour reconnecter ce fil. Échap annule.", "इस तार को फिर जोड़ने के लिए कोई सिरा खींचें। Esc रद्द करता है।", "拖曳任一端點以重新接線。Esc 取消。", "拖动任一端点以重新接线。Esc 取消。"],
  reconnect: ["Release to reconnect", "Solte para reconectar", "Relâcher pour reconnecter", "फिर जोड़ने के लिए छोड़ें", "放開以重新連接", "松开以重新连接"],
  tapConnect: ["Click to connect", "Clique para conectar", "Cliquer pour connecter", "जोड़ने के लिए क्लिक करें", "點一下以連接", "点按以连接"],
  tapReplace: ["Click to replace", "Clique para substituir", "Cliquer pour remplacer", "बदलने के लिए क्लिक करें", "點一下以取代", "点按以替换"],
  release: [
    "Release to connect",
    "Solte para conectar",
    "Relâcher pour connecter",
    "जोड़ने के लिए छोड़ें",
    "放開以連接",
    "松开以连接",
  ],
  replace: [
    "Release to replace",
    "Solte para substituir",
    "Relâcher pour remplacer",
    "बदलने के लिए छोड़ें",
    "放開以取代",
    "松开以替换",
  ],
  replaces: [
    "Replaces {drivers}. Undo restores the previous connection.",
    "Substitui {drivers}. Desfazer restaura a conexão anterior.",
    "Remplace {drivers}. Annuler rétablit la connexion précédente.",
    "{drivers} की जगह लेगा। पूर्ववत करने से पिछला कनेक्शन लौटेगा।",
    "會取代 {drivers}。復原可還原先前的接線。",
    "将替换 {drivers}。撤销可恢复之前的接线。",
  ],
  replacesUnknown: [
    "Replaces the current input connection. You can undo this change.",
    "Substitui a conexão atual da entrada. Você pode desfazer esta mudança.",
    "Remplace la connexion actuelle de l’entrée. Cette modification peut être annulée.",
    "इनपुट का मौजूदा कनेक्शन बदलेगा। यह बदलाव पूर्ववत किया जा सकता है।",
    "會取代目前的輸入接線。你可以復原此變更。",
    "将替换当前的输入接线。你可以撤销此更改。",
  ],
  already: [
    "These ports are already connected.",
    "Estas portas já estão conectadas.",
    "Ces ports sont déjà connectés.",
    "ये पोर्ट पहले से जुड़े हैं।",
    "這些接腳已經連接。",
    "这些引脚已经连接。",
  ],
  samePin: [
    "Choose another port; a port cannot connect to itself.",
    "Escolha outra porta; uma porta não pode se conectar a si mesma.",
    "Choisir un autre port ; un port ne peut pas être relié à lui-même.",
    "दूसरा पोर्ट चुनें; कोई पोर्ट खुद से नहीं जुड़ सकता।",
    "請選擇另一個接腳；接腳無法連接自己。",
    "请选择另一个引脚；引脚无法连接自己。",
  ],
  outputToOutput: [
    "Both ports are outputs. Choose an input port.",
    "As duas portas são saídas. Escolha uma entrada.",
    "Les deux ports sont des sorties. Choisir une entrée.",
    "दोनों पोर्ट आउटपुट हैं। एक इनपुट पोर्ट चुनें।",
    "兩個接腳都是輸出。請選擇輸入接腳。",
    "两个引脚都是输出。请选择输入引脚。",
  ],
  inputToInput: [
    "Both ports are inputs. Choose an output port.",
    "As duas portas são entradas. Escolha uma saída.",
    "Les deux ports sont des entrées. Choisir une sortie.",
    "दोनों पोर्ट इनपुट हैं। एक आउटपुट पोर्ट चुनें।",
    "兩個接腳都是輸入。請選擇輸出接腳。",
    "两个引脚都是输入。请选择输出引脚。",
  ],
  widths: [
    "This wire carries {from} but the pin takes {to}. Use a Splitter to pick the bits you need, or set both to the same Bits.",
    "Este fio leva {from}, mas o pino recebe {to}. Use um Separador para escolher os bits, ou ajuste os dois para os mesmos Bits.",
    "Ce fil transporte {from}, mais la broche en prend {to}. Utilisez un séparateur pour choisir les bits, ou réglez les deux sur les mêmes Bits.",
    "यह तार {from} ले जाता है, पर पिन {to} लेता है। ज़रूरी बिट चुनने के लिए Splitter लगाएँ, या दोनों के Bits एक जैसे करें।",
    "這條導線傳送 {from}，但接腳只接收 {to}。用分離器挑出需要的位元，或把兩邊設成相同的位元數。",
    "这条导线传送 {from}，但引脚只接收 {to}。用分离器挑出需要的位，或把两边设成相同的位数。",
  ],
  missing: [
    "This port is no longer available. Choose a current port.",
    "Esta porta não está mais disponível. Escolha uma porta atual.",
    "Ce port n’est plus disponible. Choisir un port actuel.",
    "यह पोर्ट अब उपलब्ध नहीं है। कोई मौजूदा पोर्ट चुनें।",
    "這個接腳已不存在。請選擇目前的接腳。",
    "这个引脚已不存在。请选择当前的引脚。",
  ],
  chooseInput: [
    "Find an input for this output",
    "Encontre uma entrada para esta saída",
    "Trouver une entrée pour cette sortie",
    "इस आउटपुट के लिए इनपुट चुनें",
    "為此輸出選擇輸入接腳",
    "为此输出选择输入引脚",
  ],
  chooseOutput: [
    "Find an output for this input",
    "Encontre uma saída para esta entrada",
    "Trouver une sortie pour cette entrée",
    "इस इनपुट के लिए आउटपुट चुनें",
    "為此輸入選擇輸出接腳",
    "为此输入选择输出引脚",
  ],
  moveInput: [
    "Move input end",
    "Mover ponta de entrada",
    "Déplacer l’extrémité d’entrée",
    "इनपुट वाला सिरा बदलें",
    "移動輸入端",
    "移动输入端",
  ],
  moveOutput: [
    "Move output end",
    "Mover ponta de saída",
    "Déplacer l’extrémité de sortie",
    "आउटपुट वाला सिरा बदलें",
    "移動輸出端",
    "移动输出端",
  ],
  moveEnd: [
    "Move wire end",
    "Mover ponta do fio",
    "Déplacer l’extrémité du fil",
    "तार का सिरा बदलें",
    "移動接線端點",
    "移动接线端点",
  ],
  fixed: [
    "Fixed: {port}.",
    "Fixo: {port}.",
    "Extrémité fixe : {port}.",
    "स्थिर सिरा: {port}।",
    "固定端：{port}。",
    "固定端：{port}。",
  ],
  cancel: [
    "Esc to cancel",
    "Esc para cancelar",
    "Échap pour annuler",
    "रद्द करने के लिए Esc",
    "Esc 取消",
    "Esc 取消",
  ],
  invalid: [
    "Choose a pin that fits",
    "Escolha um pino que encaixe",
    "Choisir une broche qui convient",
    "मेल खाता पिन चुनें",
    "請選擇相容的接腳",
    "请选择兼容的引脚",
  ],
} satisfies Record<string, Translations>;
const locales: readonly Locale[] = ["en", "pt", "fr", "hi", "zh-TW", "zh-CN"];
export function connectionText(
  locale: Locale,
  key: keyof typeof copy,
  vars?: Record<string, string | number>,
) {
  let text = copy[key][locales.indexOf(locale)]!;
  if (vars)
    for (const [key, value] of Object.entries(vars))
      text = text.replaceAll(`{${key}}`, String(value));
  return text;
}

export function connectionPinLabel(locale: Locale, port: ConnectionPort) {
  if (port.pin.label) return port.pin.label;
  const id = port.pin.id.toLowerCase();
  const label = port.pinName;
  return port.pin.clock || id === "clk" || label.toLowerCase() === "clk"
    ? connectionText(locale, "clock")
    : !port.pin.label && /^i\d+$/.test(id)
      ? String.fromCharCode(65 + Number(id.slice(1)))
      : !port.pin.label && /^(?:i|in|o|out)$/.test(id)
        ? navigatorText(locale, port.pin.dir === "in" ? "input" : "output")
        : !port.pin.label && /^o\d+$/.test(id)
          ? `${navigatorText(locale, "output")} ${Number(id.slice(1)) + 1}`
          : label;
}
export function connectionPortLabel(locale: Locale, port: ConnectionPort) {
  const name =
    port.part.label ||
    (port.part.kind === "chip" ? port.partName : partLabel(locale, port.part.kind, port.partName));
  return `${name} · ${connectionPinLabel(locale, port)}`;
}
export function connectionWidth(locale: Locale, width: number) {
  return navigatorText(locale, width === 1 ? "bit" : "bits", { n: width });
}
export type ConnectionTone = "neutral" | "ready" | "replace" | "invalid";
export function connectionTone(assessment: ConnectionAssessment | null): ConnectionTone {
  return !assessment
    ? "neutral"
    : !assessment.ok
      ? "invalid"
      : assessment.status === "replace"
        ? "replace"
        : "ready";
}
export function connectionPortDescription(locale: Locale, port: ConnectionPort) {
  return `${connectionPortLabel(locale, port)} (${connectionWidth(locale, port.pin.width)})`;
}
export function connectionSummary(locale: Locale, assessment: ConnectionAssessment) {
  const a = assessment.from ?? assessment.a,
    b = assessment.to ?? assessment.b;
  return [a, b]
    .filter((port): port is ConnectionPort => !!port)
    .map((port) => connectionPortDescription(locale, port))
    .join(" → ");
}
export function connectionMessage(
  locale: Locale,
  assessment: ConnectionAssessment,
  replacedDrivers: readonly ConnectionPort[] = [],
) {
  switch (assessment.status) {
    case "connect":
      return connectionText(locale, "ready");
    case "replace":
      return replacedDrivers.length
        ? connectionText(locale, "replaces", {
            drivers: replacedDrivers.map((port) => connectionPortLabel(locale, port)).join(", "),
          })
        : connectionText(locale, "replacesUnknown");
    case "already-connected":
      return connectionText(locale, "already");
    case "same-pin":
      return connectionText(locale, "samePin");
    case "same-direction":
      return connectionText(
        locale,
        assessment.a?.pin.dir === "out" ? "outputToOutput" : "inputToInput",
      );
    case "width-mismatch":
      return connectionText(locale, "widths", {
        from: connectionWidth(locale, assessment.from!.pin.width),
        to: connectionWidth(locale, assessment.to!.pin.width),
      });
    case "missing-port":
      return connectionText(locale, "missing");
  }
}
