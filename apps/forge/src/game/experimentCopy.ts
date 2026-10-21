import { tx, type Locale, type Text } from "../i18n";

const copy = {
  difference: { en: "Show what changed", pt: "Mostrar o que mudou", fr: "Voir ce qui a changé", hi: "क्या बदला देखें", "zh-TW": "查看哪裡改變了", "zh-CN": "查看哪里改变了" },
  input: { en: "Captured inputs", pt: "Entradas capturadas", fr: "Entrées capturées", hi: "दर्ज इनपुट", "zh-TW": "記錄的輸入", "zh-CN": "记录的输入" },
  output: { en: "Output", pt: "Saída", fr: "Sortie", hi: "आउटपुट", "zh-TW": "輸出", "zh-CN": "输出" },
  expected: { en: "Expected", pt: "Esperado", fr: "Attendu", hi: "अपेक्षित", "zh-TW": "預期", "zh-CN": "预期" },
  actual: { en: "This version", pt: "Esta versão", fr: "Cette version", hi: "यह संस्करण", "zh-TW": "這個版本", "zh-CN": "这个版本" },
  apply: { en: "Inspect these inputs on canvas", pt: "Ver estas entradas na tela", fr: "Inspecter ces entrées sur le circuit", hi: "कैनवास पर ये इनपुट देखें", "zh-TW": "在畫布檢查這些輸入", "zh-CN": "在画布检查这些输入" },
  captured: { en: "This is one observed disagreement from the captured check. Your working original is still saved.", pt: "Esta é uma diferença observada na verificação. Seu original funcionando continua salvo.", fr: "Voici un désaccord observé pendant le test. Ton original fonctionnel reste enregistré.", hi: "यह दर्ज जाँच में देखा गया एक अंतर है। आपका काम करता मूल सहेजा है।", "zh-TW": "這是記錄測試中的一處差異。可運作的原版仍已儲存。", "zh-CN": "这是记录测试中的一处差异。可运行的原版仍已保存。" },
} satisfies Record<string, Text>;

export const experimentText = (locale: Locale, key: keyof typeof copy) => tx(copy[key], locale);
