import type { Text } from "../i18n";
import type { Circuit, Part, Project, Rot } from "../model/types";
import { uid } from "../state/store";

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

export interface Example {
  id: string;
  name: Text;
  blurb: Text;
  build: () => Project;
  accent: string;
  /** Suggested clock speed in Hz. */
  speed?: number;
}

export const EXAMPLES: Example[] = [
  {
    id: "gpu",
    accent: "#d946ef",
    speed: 250,
    name: { en: "GPU: XOR shader", pt: "GPU: shader XOR", hi: "GPU: XOR शेडर", "zh-TW": "GPU：XOR 著色器", "zh-CN": "GPU：XOR 着色器" },
    blurb: { en: "A raster scanner and a pixel shader paint a screen.", pt: "Um varredor e um shader de pixel pintam a tela.", hi: "एक रास्टर स्कैनर और एक पिक्सेल शेडर मिलकर स्क्रीन रंगते हैं।", "zh-TW": "光柵掃描器和像素著色器一起把畫面畫出來。", "zh-CN": "光栅扫描器和像素着色器一起把屏幕画出来。" },
    build: () =>
      project("GPU: XOR shader", (b) => {
        const clk = b.part("clock", 0, 13, {}, "clk");
        const ctr = b.part("counter", 7, 11, { bits: 8 }, "raster");
        const sp = b.part("split", 18, 8, { bits: 8 });
        const mx = b.part("merge", 28, 1, { bits: 4 }, "x");
        const my = b.part("merge", 28, 13, { bits: 4 }, "y");
        for (let i = 0; i < 4; i++) {
          b.wire(sp, `b${i}`, mx, `b${i}`);
          b.wire(sp, `b${i + 4}`, my, `b${i}`);
        }
        const shader = b.part("xor", 38, 6, { bits: 4 }, "shader");
        const s4 = b.part("split", 48, 6, { bits: 4 });
        const col = b.part("merge", 56, 6, { bits: 3 }, "rgb");
        for (let i = 0; i < 3; i++) b.wire(s4, `b${i + 1}`, col, `b${i}`);
        const scr = b.part("screen", 68, 0, { res: 4, color: "rgb" });
        b.wire(clk, "o", ctr, "clk");
        b.wire(ctr, "q", sp, "i");
        b.wire(mx, "o", shader, "i0");
        b.wire(my, "o", shader, "i1");
        b.wire(shader, "o", s4, "i");
        b.wire(col, "o", scr, "c");
        b.wire(mx, "o", scr, "x");
        b.wire(my, "o", scr, "y");
        b.wire(clk, "o", scr, "clk");
        b.note(0, 20, "Every clock edge the raster counter visits the next pixel. The 'shader' computes its colour from (x, y). Swap the XOR for an adder or AND and watch the picture change. Press 3 to see it in 3D.");
      }),
  },
  {
    id: "half-adder",
    accent: "#34f5a0",
    name: { en: "Half adder", pt: "Meio somador", hi: "हाफ ऐडर", "zh-TW": "半加法器", "zh-CN": "半加器" },
    blurb: { en: "XOR and AND add two bits.", pt: "XOR e AND somam dois bits.", hi: "XOR और AND मिलकर दो बिट जोड़ते हैं।", "zh-TW": "XOR 和 AND 把兩個位元加起來。", "zh-CN": "XOR 和 AND 把两个位加起来。" },
    build: () =>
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
        b.note(0, 13, "Flip A and B. 1 + 1 = 10 in binary: Sum 0, Carry 1.");
      }),
  },
  {
    id: "counter",
    accent: "#ffb547",
    name: { en: "Hex counter", pt: "Contador hex", hi: "हेक्स काउंटर", "zh-TW": "十六進位計數器", "zh-CN": "十六进制计数器" },
    blurb: { en: "A clock drives a counter into a glowing digit.", pt: "Um clock alimenta um contador e um dígito brilhante.", hi: "क्लॉक एक काउंटर चलाती है, जो एक चमकते अंक पर दिखता है।", "zh-TW": "時脈驅動計數器，點亮一個發光的數字。", "zh-CN": "时钟驱动计数器，点亮一个发光的数字。" },
    build: () =>
      project("Hex counter", (b) => {
        const clk = b.part("clock", 0, 2, {}, "clk");
        const ctr = b.part("counter", 9, 0, { bits: 4 });
        const hex = b.part("hex", 22, -1);
        const disp = b.part("probe", 22, 9, { bits: 4, format: "bin" }, "binary");
        b.wire(clk, "o", ctr, "clk");
        b.wire(ctr, "q", hex, "i");
        b.wire(ctr, "q", disp, "i");
      }),
  },
  {
    id: "scanner",
    accent: "#ff5a5f",
    name: { en: "Light chaser", pt: "Luz corrente", hi: "दौड़ती रोशनी", "zh-TW": "跑馬燈", "zh-CN": "跑马灯" },
    blurb: { en: "A counter and a decoder sweep eight lights.", pt: "Contador e decodificador varrem oito luzes.", hi: "एक काउंटर और एक डिकोडर आठ लाइटों पर बारी-बारी से घूमते हैं।", "zh-TW": "計數器和解碼器依序掃過八顆燈。", "zh-CN": "计数器和译码器依次扫过八盏灯。" },
    build: () =>
      project("Light chaser", (b) => {
        const clk = b.part("clock", 0, 4, {}, "clk");
        const ctr = b.part("counter", 8, 2, { bits: 3 });
        const dec = b.part("decoder", 18, 1, { sel: 3 });
        const colors = ["#ff5a5f", "#ff8a4c", "#ffb547", "#e7f56a", "#34f5a0", "#2dd4bf", "#60a5fa", "#a78bfa"];
        for (let i = 0; i < 8; i++) {
          const l = b.part("led", 30, -9 + i * 3, { color: colors[i]! });
          b.wire(dec, `o${i}`, l, "i");
        }
        b.wire(clk, "o", ctr, "clk");
        b.wire(ctr, "q", dec, "s");
      }),
  },
  {
    id: "traffic",
    accent: "#2dd4bf",
    name: { en: "Traffic light", pt: "Semáforo", hi: "ट्रैफ़िक लाइट", "zh-TW": "紅綠燈", "zh-CN": "红绿灯" },
    blurb: { en: "A tiny state machine from a ROM lookup table.", pt: "Uma pequena máquina de estados com ROM.", hi: "ROM लुकअप टेबल से बनी एक छोटी स्टेट मशीन।", "zh-TW": "用 ROM 查找表做成的小型狀態機。", "zh-CN": "用 ROM 查找表做成的小小状态机。" },
    build: () =>
      project("Traffic light", (b) => {
        const clk = b.part("clock", 0, 2, {}, "clk");
        const ctr = b.part("counter", 8, 0, { bits: 3 });
        const rom = b.part("rom", 18, 0, { bits: 3, addr: 3, data: "1 1 1 2 4 4 4 4" });
        const sp = b.part("split", 28, 0, { bits: 3 });
        const g = b.part("led", 34, 0, { color: "#34f5a0" }, "go");
        const y = b.part("led", 34, 3, { color: "#ffb547" }, "slow");
        const r = b.part("led", 34, 6, { color: "#ff5a5f" }, "stop");
        b.wire(clk, "o", ctr, "clk");
        b.wire(ctr, "q", rom, "a");
        b.wire(rom, "q", sp, "i");
        b.wire(sp, "b0", g, "i");
        b.wire(sp, "b1", y, "i");
        b.wire(sp, "b2", r, "i");
        b.note(0, 9, "Edit the ROM contents in the inspector to change the light sequence.");
      }),
  },
  {
    id: "alu",
    accent: "#a78bfa",
    name: { en: "Mini ALU", pt: "Mini ULA", hi: "मिनी ALU", "zh-TW": "迷你 ALU", "zh-CN": "迷你 ALU" },
    blurb: { en: "Add or compare two 4-bit numbers.", pt: "Some ou compare dois números de 4 bits.", hi: "दो 4-बिट संख्याओं को जोड़ो या उनकी तुलना करो।", "zh-TW": "把兩個 4 位元數字相加或比較大小。", "zh-CN": "把两个 4 位数相加或比较大小。" },
    build: () =>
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
        b.note(0, 12, "Click ▲ or ▼ on A or B to change them.");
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
