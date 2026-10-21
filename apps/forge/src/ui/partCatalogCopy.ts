import { tx, type Locale, type Text } from "../i18n";

const COPY = {
  category: { en: "Filter parts by category", pt: "Filtrar peças por categoria", fr: "Filtrer par catégorie", hi: "श्रेणी से पुर्ज़े चुनें", "zh-TW": "依類別篩選元件", "zh-CN": "按类别筛选元件" },
  all: { en: "All categories", pt: "Todas as categorias", fr: "Toutes les catégories", hi: "सभी श्रेणियाँ", "zh-TW": "所有類別", "zh-CN": "所有类别" },
  results: { en: "Results", pt: "Resultados", fr: "Résultats", hi: "नतीजे", "zh-TW": "搜尋結果", "zh-CN": "搜索结果" },
  chip: { en: "Reusable chip", pt: "Chip reutilizável", fr: "Puce réutilisable", hi: "दोबारा उपयोग करने योग्य चिप", "zh-TW": "可重用晶片", "zh-CN": "可复用芯片" },
  one: { en: "1 part", pt: "1 peça", fr: "1 composant", hi: "1 पुर्ज़ा", "zh-TW": "1 個元件", "zh-CN": "1 个元件" },
  many: { en: "{n} parts", pt: "{n} peças", fr: "{n} composants", hi: "{n} पुर्ज़े", "zh-TW": "{n} 個元件", "zh-CN": "{n} 个元件" },
  reset: { en: "Search all categories", pt: "Buscar em todas as categorias", fr: "Rechercher partout", hi: "सभी श्रेणियों में खोजें", "zh-TW": "搜尋所有類別", "zh-CN": "搜索所有类别" },
  keys: { en: "↑↓ browse · Enter add · Esc close", pt: "↑↓ navegar · Enter adicionar · Esc fechar", fr: "↑↓ parcourir · Entrée ajouter · Échap fermer", hi: "↑↓ देखें · Enter जोड़ें · Esc बंद करें", "zh-TW": "↑↓ 瀏覽 · Enter 新增 · Esc 關閉", "zh-CN": "↑↓ 浏览 · Enter 添加 · Esc 关闭" },
  suggestions: { en: "Suggestions · type to find any part", pt: "Sugestões · digite para buscar uma peça", fr: "Suggestions · tapez pour tout trouver", hi: "सुझाव · कोई भी पुर्ज़ा खोजने के लिए लिखें", "zh-TW": "建議 · 輸入以尋找任何元件", "zh-CN": "建议 · 输入以查找任何元件" },
  clearShort: { en: "Clear", pt: "Limpar", fr: "Effacer", hi: "साफ़ करें", "zh-TW": "清除", "zh-CN": "清除" },
  browse: { en: "Browse all parts", pt: "Ver todas as peças", fr: "Voir tous les composants", hi: "सभी पुर्ज़े देखें", "zh-TW": "瀏覽所有元件", "zh-CN": "浏览所有元件" },
  more: { en: "{n} more in other categories", pt: "Mais {n} em outras categorias", fr: "{n} autres dans d’autres catégories", hi: "अन्य श्रेणियों में {n} और", "zh-TW": "其他類別還有 {n} 個", "zh-CN": "其他类别还有 {n} 个" },
} satisfies Record<string, Text>;

export const partCatalogCopy = (locale: Locale, key: keyof typeof COPY) => tx(COPY[key], locale);
export const partCatalogCount = (locale: Locale, count: number) => partCatalogCopy(locale, count === 1 ? "one" : "many").replace("{n}", String(count));
export const partCatalogMore = (locale: Locale, count: number) => partCatalogCopy(locale, "more").replace("{n}", String(count));
