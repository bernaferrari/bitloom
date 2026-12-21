import type { Locale } from "../i18n";

interface PreviewCopy {
  target: string;
  screen: string;
  shader: string;
  rendering: string;
  tick: string;
  pixels: string;
  match: string;
  blank: string;
}

export const gpuPreviewCopy = {
  en: {
    target: "Target", screen: "Your Screen", shader: "Your shader",
    rendering: "Rendering…", tick: "Tick", pixels: "pixels", match: "pixels match",
    blank: "The screen starts black, so the black pixels in the target already match.",
  },
  pt: {
    target: "Meta", screen: "Sua tela", shader: "Seu shader",
    rendering: "Desenhando…", tick: "Pulso", pixels: "pixels", match: "pixels iguais",
    blank: "A tela começa preta. Por isso, os pixels pretos da meta já coincidem.",
  },
  fr: {
    target: "Cible", screen: "Votre écran", shader: "Votre shader",
    rendering: "Rendu en cours…", tick: "Cycle", pixels: "pixels", match: "pixels identiques",
    blank: "L’écran est noir au départ. Les pixels noirs de la cible correspondent donc déjà.",
  },
  hi: {
    target: "लक्ष्य", screen: "आपकी स्क्रीन", shader: "आपका शेडर",
    rendering: "चित्र बन रहा है…", tick: "चक्र", pixels: "पिक्सेल", match: "पिक्सेल मेल खाते हैं",
    blank: "शुरू में स्क्रीन काली होती है, इसलिए लक्ष्य के काले पिक्सेल पहले से ही मेल खाते हैं।",
  },
  "zh-TW": {
    target: "目標", screen: "你的螢幕", shader: "你的著色器",
    rendering: "繪製中…", tick: "時脈週期", pixels: "像素", match: "個像素相符",
    blank: "螢幕一開始是全黑的，所以目標中的黑色像素已經相符。",
  },
  "zh-CN": {
    target: "目标", screen: "你的屏幕", shader: "你的着色器",
    rendering: "绘制中…", tick: "时钟周期", pixels: "像素", match: "个像素匹配",
    blank: "屏幕一开始是全黑的，所以目标中的黑色像素已经匹配。",
  },
} satisfies Record<Locale, PreviewCopy>;
