import { tx, type Locale, type Text } from "../i18n";
import type { Circuit, Part, Project, Rot, ViewMode } from "../model/types";
import { uid } from "../state/store";
import { buildGpuProject } from "./gpuExample";

class Builder {
  parts: Part[] = [];
  wires: Circuit["wires"] = [];
  notes: Circuit["notes"] = [];
  part(kind: string, x: number, y: number, props: Part["props"] = {}, label?: string, rot: Rot = 0) {
    const id = uid("n_");
    this.parts.push({ id, kind, x, y, rot, props, label });
    return id;
  }
  wire(from: string, fp: string, to: string, tp: string) {
    this.wires.push({ id: uid("w_"), from: { part: from, pin: fp }, to: { part: to, pin: tp } });
  }
  note(x: number, y: number, text: string, color = "#fde68a") {
    this.notes.push({ id: uid("t_"), x, y, text, color });
  }
}

function project(name: string, fn: (b: Builder) => void): Project {
  const b = new Builder();
  fn(b);
  const main: Circuit = { id: uid("c_"), name: "Main", parts: b.parts, wires: b.wires, notes: b.notes };
  return { id: uid("p_"), name, main: main.id, circuits: { [main.id]: main }, updatedAt: Date.now() };
}

/** One line on the board that says what to try first, in the learner's language. */
const TRY: Record<string, Text> = {
  gpu: {
    en: "Try this: double-click SCAN or RGB to open the chip and watch it work inside.",
    pt: "Experimente: clique duas vezes em SCAN ou RGB para abrir o chip e ver ele funcionar por dentro.",
    fr: "Essaie : double-clique sur SCAN ou RGB pour ouvrir la puce et la voir travailler de l’intérieur.",
    hi: "आज़माओ: SCAN या RGB पर डबल-क्लिक करके चिप खोलो और उसे अंदर से काम करते देखो।",
    "zh-TW": "試試看：雙擊 SCAN 或 RGB 打開晶片，看它在裡面怎麼運作。",
    "zh-CN": "试试看：双击 SCAN 或 RGB 打开芯片，看它在里面怎么工作。",
  },
  "half-adder": {
    en: "Try this: turn on A and B. 1 + 1 = 10 in binary, so Sum is 0 and Carry is 1.",
    pt: "Experimente: ligue A e B. 1 + 1 = 10 em binário, então Soma é 0 e Vai-um é 1.",
    fr: "Essaie : allume A et B. 1 + 1 = 10 en binaire, donc Somme vaut 0 et Retenue 1.",
    hi: "आज़माओ: A और B चालू करो। बाइनरी में 1 + 1 = 10, इसलिए Sum 0 और Carry 1 है।",
    "zh-TW": "試試看：打開 A 和 B。二進位 1 + 1 = 10，所以和是 0、進位是 1。",
    "zh-CN": "试试看：打开 A 和 B。二进制 1 + 1 = 10，所以和是 0、进位是 1。",
  },
  counter: {
    en: "Try this: pause, then press Step. Each tick adds 1; after 15 (F) it wraps to 0.",
    pt: "Experimente: pause e aperte Passo. Cada tique soma 1; depois de 15 (F) volta a 0.",
    fr: "Essaie : mets en pause, puis appuie sur Pas. Chaque tic ajoute 1 ; après 15 (F), retour à 0.",
    hi: "आज़माओ: रोको, फिर Step दबाओ। हर टिक 1 जोड़ता है; 15 (F) के बाद फिर 0।",
    "zh-TW": "試試看：先暫停，再按單步。每個時脈加 1；過了 15 (F) 又回到 0。",
    "zh-CN": "试试看：先暂停，再按单步。每个时钟加 1；过了 15 (F) 又回到 0。",
  },
  scanner: {
    en: "Try this: slow the clock. The counter picks a number and the decoder lights that one light.",
    pt: "Experimente: deixe o clock mais lento. O contador escolhe um número e o decodificador acende essa luz.",
    fr: "Essaie : ralentis l’horloge. Le compteur choisit un nombre et le décodeur allume cette lumière-là.",
    hi: "आज़माओ: क्लॉक धीमी करो। काउंटर एक संख्या चुनता है और डिकोडर वही लाइट जलाता है।",
    "zh-TW": "試試看：把時脈調慢。計數器選出一個數字，解碼器就點亮那一顆燈。",
    "zh-CN": "试试看：把时钟调慢。计数器选出一个数字，译码器就点亮那一盏灯。",
  },
  traffic: {
    en: "Try this: select the ROM and change its numbers. 1 = go, 2 = slow, 4 = stop.",
    pt: "Experimente: selecione a ROM e mude os números. 1 = siga, 2 = atenção, 4 = pare.",
    fr: "Essaie : sélectionne la ROM et change ses nombres. 1 = passe, 2 = ralentis, 4 = stop.",
    hi: "आज़माओ: ROM चुनो और उसकी संख्याएँ बदलो। 1 = चलो, 2 = धीमे, 4 = रुको।",
    "zh-TW": "試試看：選取 ROM 改裡面的數字。1 = 綠燈，2 = 黃燈，4 = 紅燈。",
    "zh-CN": "试试看：选中 ROM 改里面的数字。1 = 绿灯，2 = 黄灯，4 = 红灯。",
  },
  alu: {
    en: "Try this: click ▲ or ▼ on A and B. The digit shows A + B in hex; the lights compare them.",
    pt: "Experimente: clique ▲ ou ▼ em A e B. O dígito mostra A + B em hex; as luzes comparam os dois.",
    fr: "Essaie : clique ▲ ou ▼ sur A et B. Le chiffre montre A + B en hexa ; les lumières les comparent.",
    hi: "आज़माओ: A और B पर ▲ या ▼ दबाओ। अंक A + B को हेक्स में दिखाता है; लाइटें दोनों की तुलना करती हैं।",
    "zh-TW": "試試看：按 A 和 B 的 ▲ 或 ▼。數字顯示 A + B 的十六進位；燈號比較兩者大小。",
    "zh-CN": "试试看：按 A 和 B 的 ▲ 或 ▼。数字显示 A + B 的十六进制；灯比较两者大小。",
  },
  "relay-lab": {
    en: "Try this: flip the switches and follow +5 V through the contacts to each light.",
    pt: "Experimente: mude as chaves e siga os +5 V pelos contatos até cada luz.",
    fr: "Essaie : bascule les interrupteurs et suis le +5 V à travers les contacts jusqu’à chaque lumière.",
    hi: "आज़माओ: स्विच बदलो और +5 V को संपर्कों से होते हुए हर लाइट तक देखो।",
    "zh-TW": "試試看：切換開關，順著 +5 V 穿過接點走到每顆燈。",
    "zh-CN": "试试看：拨动开关，顺着 +5 V 穿过触点走到每盏灯。",
  },
};
const tryNote = (id: string, locale: Locale = "en") => tx(TRY[id]!, locale);

export interface Example {
  id: string;
  name: Text;
  blurb: Text;
  /** Builds a fresh copy; notes on the board are written in `locale`. */
  build: (locale?: Locale) => Project;
  accent: string;
  /** Clock speed in Hz the example opens at (each sets its own, so one never inherits another's). */
  speed: number;
  /** Preferred first view for examples whose teaching mechanism is spatial. */
  initialView?: ViewMode;
}

export const EXAMPLES: Example[] = [
  {
    id: "gpu",
    accent: "#d946ef",
    speed: 32,
    name: { en: "GPU: XOR shader", pt: "GPU: shader XOR", fr: "GPU : shader XOR", hi: "GPU: XOR शेडर", "zh-TW": "GPU：XOR 著色器", "zh-CN": "GPU：XOR 着色器" },
    blurb: { en: "A raster scanner and a pixel shader paint a screen.", pt: "Um varredor e um shader de pixel pintam a tela.", fr: "Un balayage et un shader de pixels peignent un écran.", hi: "एक रास्टर स्कैनर और एक पिक्सेल शेडर मिलकर स्क्रीन रंगते हैं।", "zh-TW": "光柵掃描器和像素著色器一起把畫面畫出來。", "zh-CN": "光栅扫描器和像素着色器一起把屏幕画出来。" },
    build: (locale) => {
      const p = buildGpuProject();
      p.circuits[p.main]!.notes.push({ id: uid("t_"), x: 0, y: 15, text: tryNote("gpu", locale), color: "#fde68a" });
      return p;
    },
  },
  {
    id: "half-adder",
    accent: "#34f5a0",
    speed: 2,
    name: { en: "Half adder", pt: "Meio somador", fr: "Demi-additionneur", hi: "हाफ ऐडर", "zh-TW": "半加法器", "zh-CN": "半加器" },
    blurb: { en: "XOR and AND add two bits.", pt: "XOR e AND somam dois bits.", fr: "XOR et AND additionnent deux bits.", hi: "XOR और AND मिलकर दो बिट जोड़ते हैं।", "zh-TW": "XOR 和 AND 把兩個位元加起來。", "zh-CN": "XOR 和 AND 把两个位加起来。" },
    build: (locale) =>
      project("Half adder", (b) => {
        const a = b.part("switch", 0, 0, {}, "A");
        const c = b.part("switch", 0, 6, {}, "B");
        const x = b.part("xor", 12, 0);
        const n = b.part("and", 12, 6);
        const s = b.part("led", 24, 1, {}, "Sum");
        const k = b.part("led", 24, 7, { color: "#ffb547" }, "Carry");
        b.wire(a, "o", x, "i0");
        b.wire(c, "o", x, "i1");
        b.wire(a, "o", n, "i0");
        b.wire(c, "o", n, "i1");
        b.wire(x, "o", s, "i");
        b.wire(n, "o", k, "i");
        b.note(0, 13, tryNote("half-adder", locale));
      }),
  },
  {
    id: "counter",
    accent: "#ffb547",
    speed: 2,
    name: { en: "Hex counter", pt: "Contador hex", fr: "Compteur hexa", hi: "हेक्स काउंटर", "zh-TW": "十六進位計數器", "zh-CN": "十六进制计数器" },
    blurb: { en: "A clock drives a counter into a glowing digit.", pt: "Um clock alimenta um contador e um dígito brilhante.", fr: "Une horloge fait avancer un compteur jusqu’à un chiffre lumineux.", hi: "क्लॉक एक काउंटर चलाती है, जो एक चमकते अंक पर दिखता है।", "zh-TW": "時脈驅動計數器，點亮一個發光的數字。", "zh-CN": "时钟驱动计数器，点亮一个发光的数字。" },
    build: (locale) =>
      project("Hex counter", (b) => {
        const clk = b.part("clock", 0, 2, {}, "clk");
        const ctr = b.part("counter", 9, 0, { bits: 4 });
        const hex = b.part("hex", 22, -2);
        const disp = b.part("probe", 22, 9, { bits: 4, format: "bin" }, "binary");
        b.wire(clk, "o", ctr, "clk");
        b.wire(ctr, "q", hex, "i");
        b.wire(ctr, "q", disp, "i");
        b.note(0, 14, tryNote("counter", locale));
      }),
  },
  {
    id: "scanner",
    accent: "#ff5a5f",
    speed: 5,
    name: { en: "Light chaser", pt: "Luz corrente", fr: "Chenillard", hi: "दौड़ती रोशनी", "zh-TW": "跑馬燈", "zh-CN": "跑马灯" },
    blurb: { en: "A counter and a decoder sweep eight lights.", pt: "Contador e decodificador varrem oito luzes.", fr: "Un compteur et un décodeur balaient huit lumières.", hi: "एक काउंटर और एक डिकोडर आठ लाइटों पर बारी-बारी से घूमते हैं।", "zh-TW": "計數器和解碼器依序掃過八顆燈。", "zh-CN": "计数器和译码器依次扫过八盏灯。" },
    build: (locale) =>
      project("Light chaser", (b) => {
        const clk = b.part("clock", 0, 4, {}, "clk");
        const ctr = b.part("counter", 8, 2, { bits: 3 });
        const dec = b.part("decoder", 18, -1, { sel: 3 });
        const colors = ["#ff5a5f", "#ff8a4c", "#ffb547", "#e7f56a", "#34f5a0", "#2dd4bf", "#60a5fa", "#a78bfa"];
        for (let i = 0; i < 8; i++) {
          // One row above the decoder: each output turns up to its own light, so no wire crosses another.
          const l = b.part("led", 25 + i * 3, -7, { color: colors[i]! }, undefined, 3);
          b.wire(dec, `o${i}`, l, "i");
        }
        b.wire(clk, "o", ctr, "clk");
        b.wire(ctr, "q", dec, "s");
        b.note(0, 11, tryNote("scanner", locale));
      }),
  },
  {
    id: "traffic",
    accent: "#2dd4bf",
    speed: 1,
    name: { en: "Traffic light", pt: "Semáforo", fr: "Feu de circulation", hi: "ट्रैफ़िक लाइट", "zh-TW": "紅綠燈", "zh-CN": "红绿灯" },
    blurb: { en: "A tiny state machine from a ROM lookup table.", pt: "Uma pequena máquina de estados com ROM.", fr: "Une petite machine à états tirée d’une table en ROM.", hi: "ROM लुकअप टेबल से बनी एक छोटी स्टेट मशीन।", "zh-TW": "用 ROM 查找表做成的小型狀態機。", "zh-CN": "用 ROM 查找表做成的小小状态机。" },
    build: (locale) =>
      project("Traffic light", (b) => {
        const clk = b.part("clock", 0, 2, {}, "clk");
        const ctr = b.part("counter", 8, 0, { bits: 3 });
        const rom = b.part("rom", 18, 0, { bits: 3, addr: 3, data: "1 1 1 2 4 4 4 4" });
        const sp = b.part("split", 28, 1, { bits: 3 });
        const g = b.part("led", 33, -5, { color: "#1fa971" }, "go", 3);
        const y = b.part("led", 38, -5, { color: "#ffb547" }, "slow", 3);
        const r = b.part("led", 43, -5, { color: "#ff5a5f" }, "stop", 3);
        b.wire(clk, "o", ctr, "clk");
        b.wire(ctr, "q", rom, "a");
        b.wire(rom, "q", sp, "i");
        b.wire(sp, "b0", g, "i");
        b.wire(sp, "b1", y, "i");
        b.wire(sp, "b2", r, "i");
        b.note(0, 9, tryNote("traffic", locale));
      }),
  },
  {
    id: "alu",
    accent: "#a78bfa",
    speed: 2,
    name: { en: "Mini ALU", pt: "Mini ULA", fr: "Mini UAL", hi: "मिनी ALU", "zh-TW": "迷你 ALU", "zh-CN": "迷你 ALU" },
    blurb: { en: "Add or compare two 4-bit numbers.", pt: "Some ou compare dois números de 4 bits.", fr: "Additionne ou compare deux nombres de 4 bits.", hi: "दो 4-बिट संख्याओं को जोड़ो या उनकी तुलना करो।", "zh-TW": "把兩個 4 位元數字相加或比較大小。", "zh-CN": "把两个 4 位数相加或比较大小。" },
    build: (locale) =>
      project("Mini ALU", (b) => {
        const a = b.part("number", 0, 0, { bits: 4 }, "A");
        const c = b.part("number", 0, 6, { bits: 4 }, "B");
        const add = b.part("add", 12, 0, { bits: 4 });
        const cmp = b.part("cmp", 12, 9, { bits: 4 });
        const s = b.part("hex", 22, -2);
        const co = b.part("led", 22, 8, { color: "#ffb547" }, "carry");
        const lt = b.part("led", 22, 11, { color: "#60a5fa" }, "A<B");
        const eq = b.part("led", 22, 14, { color: "#34f5a0" }, "A=B");
        const gt = b.part("led", 22, 17, { color: "#ff5a5f" }, "A>B");
        b.wire(a, "o", add, "a");
        b.wire(c, "o", add, "b");
        b.wire(a, "o", cmp, "a");
        b.wire(c, "o", cmp, "b");
        b.wire(add, "s", s, "i");
        b.wire(add, "co", co, "i");
        b.wire(cmp, "lt", lt, "i");
        b.wire(cmp, "eq", eq, "i");
        b.wire(cmp, "gt", gt, "i");
        b.note(0, 17, tryNote("alu", locale));
      }),
  },
  {
    id: "relay-lab",
    accent: "#80b6cd",
    speed: 2,
    initialView: "3d",
    name: { en: "Relay lab", pt: "Laboratório de relés", fr: "Atelier de relais", hi: "रिले प्रयोगशाला", "zh-TW": "繼電器實驗室", "zh-CN": "继电器实验室" },
    blurb: { en: "Move real contacts to understand AND, OR and NOT.", pt: "Mova contatos para entender AND, OR e NOT.", fr: "Manipulez des contacts pour comprendre AND, OR et NOT.", hi: "संपर्क चलाकर AND, OR और NOT को समझें।", "zh-TW": "操作接點，理解 AND、OR 與 NOT。", "zh-CN": "操作触点，理解 AND、OR 和 NOT。" },
    build: (locale) => project("Relay lab", b => {
      for (const [kind, y, outputName] of [["and", 0, "Both"], ["or", 8, "Either"], ["not", 16, "Opposite"]] as const) {
        const a = b.part("switch", 0, y, {}, "A");
        const gate = b.part(kind, 8, y, { bits: 1, mechanism: "relay" });
        const lamp = b.part("led", 18, y + (kind === "not" ? 0 : 1), {}, outputName);
        b.wire(a, "o", gate, "i0");
        if (kind !== "not") {
          const inputB = b.part("switch", 0, y + 4, {}, "B");
          b.wire(inputB, "o", gate, "i1");
        }
        b.wire(gate, "o", lamp, "i");
      }
      b.note(0, 21, tryNote("relay-lab", locale));
    }),
  },
];

export function starterCircuit(): Pick<Circuit, "parts" | "wires"> {
  const b = new Builder();
  const a = b.part("switch", -12, -4, {}, "A");
  const c = b.part("switch", -12, 2, {}, "B");
  const g = b.part("and", -2, -3);
  const l = b.part("led", 8, -2, {}, "Y");
  b.wire(a, "o", g, "i0");
  b.wire(c, "o", g, "i1");
  b.wire(g, "o", l, "i");
  return { parts: b.parts, wires: b.wires };
}
