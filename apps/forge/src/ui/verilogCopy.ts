import type { Locale } from "../i18n";

type Translations = readonly [string, string, string, string, string, string];
const localeIndex: Record<Locale, number> = { en: 0, pt: 1, fr: 2, hi: 3, "zh-TW": 4, "zh-CN": 5 };
const copy = {
  coverage: ["Export coverage", "Cobertura da exportação", "Couverture de l’export", "निर्यात कवरेज", "匯出涵蓋範圍", "导出覆盖范围"],
  resolve: ["Fix the items below before exporting.", "Corrija os itens abaixo antes de exportar.", "Corrigez les éléments ci-dessous avant d’exporter.", "निर्यात से पहले नीचे की चीज़ें ठीक करें।", "匯出前請先修正以下項目。", "导出前请先修正以下项目。"],
  covered: ["{done}/{all} parts covered · {circuits} circuits", "{done}/{all} peças cobertas · {circuits} circuitos", "{done}/{all} pièces couvertes · {circuits} circuits", "{done}/{all} पुर्ज़े शामिल · {circuits} सर्किट", "已涵蓋 {done}/{all} 個元件 · {circuits} 個電路", "已覆盖 {done}/{all} 个元件 · {circuits} 个电路"],
  unavailable: ["Export unavailable", "Exportação indisponível", "Export indisponible", "निर्यात उपलब्ध नहीं", "無法匯出", "无法导出"],
  notes: ["Simulation notes", "Notas sobre a simulação", "Notes de simulation", "सिमुलेशन नोट्स", "模擬說明", "仿真说明"],
  inspect: ["Show", "Mostrar", "Afficher", "दिखाएँ", "顯示", "显示"],
  copyFailed: ["Copy failed. Select and copy the code below.", "Não foi possível copiar. Selecione e copie o código abaixo.", "La copie a échoué. Sélectionnez et copiez le code ci-dessous.", "कॉपी नहीं हुआ। नीचे का कोड चुनकर कॉपी करें।", "複製失敗。請選取並複製下方程式碼。", "复制失败。请选择并复制下方代码。"],
} satisfies Record<string, Translations>;

export function verilogText(locale: Locale, key: keyof typeof copy, vars?: Record<string, string | number>) {
  let text: string = copy[key][localeIndex[locale]]!;
  if (vars) for (const [name, value] of Object.entries(vars)) text = text.replaceAll(`{${name}}`, String(value));
  return text;
}
