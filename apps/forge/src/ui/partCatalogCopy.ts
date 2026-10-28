import { tx, type Locale, type Text } from "../i18n";

const COPY = {
  common: { en: "Common parts", pt: "Peças comuns", fr: "Composants courants", hi: "आम पुर्ज़े", "zh-TW": "常用元件", "zh-CN": "常用元件" },
  estimates: { en: "Show timing & area", pt: "Mostrar tempo e área", fr: "Afficher délais et surface", hi: "समय और क्षेत्र दिखाएँ", "zh-TW": "顯示延遲與面積", "zh-CN": "显示延迟与面积" },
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
  title: { en: "All parts", pt: "Todas as peças", fr: "Toutes les pièces", hi: "सभी पुर्ज़े", "zh-TW": "所有元件", "zh-CN": "所有元件" },
  inputs: { en: "Inputs", pt: "Entradas", fr: "Entrées", hi: "इनपुट", "zh-TW": "輸入", "zh-CN": "输入" },
  outputs: { en: "Outputs", pt: "Saídas", fr: "Sorties", hi: "आउटपुट", "zh-TW": "輸出", "zh-CN": "输出" },
  everything: { en: "Everything", pt: "Tudo", fr: "Tout", hi: "सब कुछ", "zh-TW": "全部", "zh-CN": "全部" },
  howTo: { en: "Click a part, then click the board. You can also drag it there.", pt: "Clique numa peça e depois na placa. Também dá para arrastar.", fr: "Cliquez sur une pièce, puis sur la planche. Vous pouvez aussi la glisser.", hi: "एक पुर्ज़े पर क्लिक करें, फिर बोर्ड पर। आप उसे खींचकर भी रख सकते हैं।", "zh-TW": "點一個元件，再點板子。也可以直接拖過去。", "zh-CN": "点一个元件，再点板子。也可以直接拖过去。" },
  bits: { en: "{n} bits", pt: "{n} bits", fr: "{n} bits", hi: "{n} बिट", "zh-TW": "{n} 位元", "zh-CN": "{n} 位" },
  noChips: { en: "Select some parts and choose Make chip to reuse them here.", pt: "Selecione peças e escolha Criar chip para reutilizá-las aqui.", fr: "Sélectionnez des pièces et choisissez Créer une puce pour les réutiliser ici.", hi: "कुछ पुर्ज़े चुनें और उन्हें यहाँ दोबारा इस्तेमाल करने के लिए चिप बनाएँ चुनें।", "zh-TW": "選取一些元件並選擇「製作晶片」，就能在這裡重複使用。", "zh-CN": "选择一些元件并选择“制作芯片”，就能在这里重复使用。" },
  editChip: { en: "Edit chip", pt: "Editar chip", fr: "Modifier la puce", hi: "चिप बदलें", "zh-TW": "編輯晶片", "zh-CN": "编辑芯片" },
  gate: { en: "gate", pt: "porta", fr: "gate", hi: "gate", "zh-TW": "gate", "zh-CN": "gate" },
  gates: { en: "gates", pt: "portas", fr: "gates", hi: "gates", "zh-TW": "gates", "zh-CN": "gates" },
  offChip: { en: "Off-chip · no delay", pt: "Fora do chip · sem atraso", fr: "Off-chip · no delay", hi: "Off-chip · no delay", "zh-TW": "Off-chip · no delay", "zh-CN": "Off-chip · no delay" },
  wiringOnly: { en: "Wiring only · no delay", pt: "Só fiação · sem atraso", fr: "Wiring only · no delay", hi: "Wiring only · no delay", "zh-TW": "Wiring only · no delay", "zh-CN": "Wiring only · no delay" },
  clockToQ: { en: "clk→Q", pt: "clk→Q", fr: "clk→Q", hi: "clk→Q", "zh-TW": "clk→Q", "zh-CN": "clk→Q" },
  logisim: { en: "Logisim-evolution name", pt: "Nome no Logisim-evolution", fr: "Logisim-evolution name", hi: "Logisim-evolution name", "zh-TW": "Logisim-evolution name", "zh-CN": "Logisim-evolution name" },
  cost: { en: "Cost: gates · time · area", pt: "Custo: portas · tempo · área", fr: "Cost: gates · time · area", hi: "Cost: gates · time · area", "zh-TW": "Cost: gates · time · area", "zh-CN": "Cost: gates · time · area" },
  equivalent: { en: "≈ gate equivalents (a two-input NAND = 4 transistors)", pt: "≈ portas equivalentes (uma NAND de duas entradas = 4 transistores)", fr: "≈ gate equivalents (a two-input NAND = 4 transistors)", hi: "≈ gate equivalents (a two-input NAND = 4 transistors)", "zh-TW": "≈ gate equivalents (a two-input NAND = 4 transistors)", "zh-CN": "≈ gate equivalents (a two-input NAND = 4 transistors)" },
  keysSheet: { en: "Arrows move · Enter picks · drag onto the board · ⌥↑↓ shelf", pt: "Setas navegam · Enter escolhe · arraste para a placa · ⌥↑↓ seção", fr: "Arrows move · Enter picks · drag onto the board · ⌥↑↓ shelf", hi: "Arrows move · Enter picks · drag onto the board · ⌥↑↓ shelf", "zh-TW": "Arrows move · Enter picks · drag onto the board · ⌥↑↓ shelf", "zh-CN": "Arrows move · Enter picks · drag onto the board · ⌥↑↓ shelf" },
} satisfies Record<string, Text>;

export const partCatalogCopy = (locale: Locale, key: keyof typeof COPY) => tx(COPY[key], locale);
export const partCatalogCount = (locale: Locale, count: number) => partCatalogCopy(locale, count === 1 ? "one" : "many").replace("{n}", String(count));
export const partCatalogMore = (locale: Locale, count: number) => partCatalogCopy(locale, "more").replace("{n}", String(count));
