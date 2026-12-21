import type { Locale } from "../i18n";
const copy = {
  replay: ["Play steps", "Reproduzir passos", "Lire les étapes", "चरण चलाएँ", "播放步驟", "播放步骤"],
  pause: ["Pause playback", "Pausar reprodução", "Suspendre la lecture", "रोकें", "暫停播放", "暂停播放"],
  scrub: ["Explore captured steps", "Explorar passos capturados", "Explorer les étapes capturées", "कैप्चर किए चरण देखें", "探索已記錄步驟", "探索已记录步骤"],
  title: ["Why did it change?", "Por que mudou?", "Pourquoi ça a changé ?", "यह क्यों बदला?", "為什麼改變了？", "为什么改变了？"],
  description: ["Capture real changes, then follow their inputs and results at your own pace.", "Capture mudanças reais e siga entradas e resultados no seu ritmo.", "Capture les changements réels, puis explore leurs entrées et résultats à ton rythme.", "असली बदलाव कैप्चर करें और इनपुट व परिणाम अपनी गति से देखें।", "記錄實際變化，依自己的步調查看輸入與結果。", "记录实际变化，按自己的节奏查看输入与结果。"],
  freeze: ["Explain latest change", "Explicar última mudança", "Expliquer le dernier changement", "नवीनतम बदलाव समझें", "解釋最近變化", "解释最近变化"],
  refresh: ["Capture latest", "Capturar mais recente", "Capturer le dernier", "नवीनतम कैप्चर करें", "擷取最近變化", "捕获最近变化"],
  stop: ["Stop recording", "Parar gravação", "Arrêter l’enregistrement", "रिकॉर्डिंग रोकें", "停止記錄", "停止记录"],
  record: ["Record changes", "Gravar mudanças", "Enregistrer les changements", "बदलाव रिकॉर्ड करें", "記錄變化", "记录变化"],
  waiting: ["Change an input or advance the clock to capture a change here.", "Mude uma entrada ou avance o clock para capturar uma mudança aqui.", "Change une entrée ou avance l’horloge pour capturer un changement ici.", "यहाँ बदलाव कैप्चर करने के लिए इनपुट बदलें या घड़ी आगे बढ़ाएँ।", "變更輸入或推進時脈，即可記錄此處的變化。", "更改输入或推进时钟，即可记录此处的变化。"],
  captured: ["Captured explanation", "Explicação capturada", "Explication capturée", "कैप्चर किया स्पष्टीकरण", "已擷取的解釋", "已捕获的解释"],
  tick: ["Tick", "Tick", "Tick", "टिक", "時脈步", "时钟步"],
  delta: ["Logical step", "Passo lógico", "Étape logique", "तार्किक चरण", "邏輯步驟", "逻辑步骤"],
  stored: ["Stored in the display", "Armazenado no display", "Stocké dans l’écran", "डिस्प्ले में संग्रहीत", "已儲存於顯示器", "已存储于显示器"],
  previous: ["Previous", "Anterior", "Précédent", "पिछला", "上一步", "上一步"],
  next: ["Next", "Próximo", "Suivant", "अगला", "下一步", "下一步"],
  inputs: ["Inputs", "Entradas", "Entrées", "इनपुट", "輸入", "输入"],
  result: ["Result", "Resultado", "Résultat", "परिणाम", "結果", "结果"],
  follow: ["Follow input {pin}", "Seguir entrada {pin}", "Suivre l’entrée {pin}", "इनपुट {pin} का कारण देखें", "追蹤輸入 {pin}", "追踪输入 {pin}"],
  back: ["Back to result", "Voltar ao resultado", "Revenir au résultat", "परिणाम पर लौटें", "回到結果", "返回结果"],
  details: ["Recording details", "Detalhes da gravação", "Détails de l’enregistrement", "रिकॉर्डिंग का विवरण", "記錄詳細資訊", "记录详情"],
  frozen: ["The values here are frozen; the live circuit can keep running.", "Os valores aqui estão congelados; o circuito ao vivo pode continuar funcionando.", "Ces valeurs sont figées ; le circuit en direct peut continuer à fonctionner.", "ये मान स्थिर हैं; लाइव सर्किट चलता रह सकता है।", "這裡的數值已固定，即時電路仍可繼續運作。", "这里的数值已固定，实时电路仍可继续运行。"],
  unavailable: ["This component is unavailable in the current circuit.", "Este componente não está disponível no circuito atual.", "Ce composant n’est pas disponible dans le circuit actuel.", "यह पुर्ज़ा वर्तमान सर्किट में उपलब्ध नहीं है।", "目前電路中無法使用此元件。", "当前电路中无法使用此元件。"],
  locate: ["Find this component", "Encontrar este componente", "Trouver ce composant", "यह पुर्ज़ा खोजें", "尋找此元件", "查找此元件"],
  logical: ["Logical propagation, not physical travel time. Earlier or unrecorded causes may be outside the 512-event history.", "Propagação lógica, não tempo físico de viagem. Causas anteriores ou não gravadas podem estar fora do histórico de 512 eventos.", "Propagation logique, pas temps de trajet physique. Les causes antérieures peuvent dépasser l’historique de 512 événements.", "यह तार्किक प्रसार है, भौतिक यात्रा समय नहीं। पुराने कारण 512 घटनाओं के इतिहास से बाहर हो सकते हैं।", "此為邏輯傳播，並非實際傳遞時間。較早或未記錄的原因可能超出 512 筆事件歷史。", "这是逻辑传播，并非实际传输时间。较早或未记录的原因可能超出 512 条事件历史。"],
} as const;
export function signalHistoryText(locale: Locale, key: keyof typeof copy, vars?: Record<string, string | number>) {
  const value = copy[key][({ en: 0, pt: 1, fr: 2, hi: 3, "zh-TW": 4, "zh-CN": 5 } as const)[locale]];
  return value.replace(/\{(\w+)\}/g, (match, name: string) => String(vars?.[name] ?? match));
}
