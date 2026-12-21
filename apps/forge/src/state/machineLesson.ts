import { createStore } from "./store";

export const wiringGuide = createStore({ enabled: false });
export const guideText = {
  en: [
    "NAND gives 0 only when both inputs are 1. How can A make that happen?",
    "Show wiring",
    "Hide wiring",
  ],
  pt: [
    "NAND só dá 0 quando as duas entradas são 1. Como fazer isso usando A?",
    "Mostrar fios",
    "Ocultar fios",
  ],
  fr: [
    "NAND donne 0 seulement si ses deux entrées valent 1. Comment y arriver avec A ?",
    "Voir le câblage",
    "Masquer le câblage",
  ],
  hi: ["NAND केवल तब 0 देता है जब दोनों इनपुट 1 हों। A से ऐसा कैसे होगा?", "तार दिखाओ", "तार छिपाओ"],
  "zh-TW": ["NAND 只有在兩個輸入都是 1 時才輸出 0。如何用 A 做到這一點？", "顯示接線", "隱藏接線"],
  "zh-CN": ["NAND 只有在两个输入都是 1 时才输出 0。如何用 A 做到这一点？", "显示接线", "隐藏接线"],
} as const;

// A detour to build a missing chip can itself require an earlier chip.
export const returnPath = createStore<{ ids: string[] }>({ ids: [] });
