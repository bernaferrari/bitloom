import { tx, type Locale, type Text } from "../i18n";

const COPY: Record<"clear" | "searchHint", Text> = {
  clear: {
    en: "Clear search",
    pt: "Limpar busca",
    fr: "Effacer la recherche",
    hi: "खोज साफ़ करें",
    "zh-TW": "清除搜尋",
    "zh-CN": "清除搜索",
  },
  searchHint: {
    en: "Try a part name, such as NAND, switch, or LED.",
    pt: "Busque pelo nome da peça, como NAND, chave ou LED.",
    fr: "Essayez un nom de composant, comme NAND, interrupteur ou LED.",
    hi: "किसी पुर्ज़े का नाम खोजें, जैसे NAND, स्विच या LED।",
    "zh-TW": "試試元件名稱，例如 NAND、開關或 LED。",
    "zh-CN": "试试元件名称，例如 NAND、开关或 LED。",
  },
};

export const partSearchCopy = (locale: Locale, key: keyof typeof COPY) => tx(COPY[key], locale);
