import { tx, type Locale, type Text } from "../i18n";
import type { Circuit, Part, Project } from "../model/types";
import { uid } from "../state/store";

const COPY: Record<"try" | "carry" | "cell", Text> = {
  try: {
    en: "Try this: set A to 15 and B to 1. The digit returns to 0 and Carry lights. Open ADD4 to follow the carry through four reusable cells.",
    pt: "Experimente: coloque A em 15 e B em 1. O dígito volta a 0 e Carry acende. Abra ADD4 e siga o vai-um por quatro células reutilizáveis.",
    fr: "Essaie : règle A sur 15 et B sur 1. Le chiffre revient à 0 et Carry s’allume. Ouvre ADD4 pour suivre la retenue dans quatre cellules réutilisables.",
    hi: "आज़माओ: A को 15 और B को 1 करो। अंक 0 होता है और Carry जलता है। चार पुनः उपयोग योग्य सेल में कैरी देखने के लिए ADD4 खोलो।",
    "zh-TW": "試試看：將 A 設為 15、B 設為 1。數字回到 0，Carry 亮起。打開 ADD4，追蹤進位如何通過四個可重用單元。",
    "zh-CN": "试试看：将 A 设为 15、B 设为 1。数字回到 0，Carry 亮起。打开 ADD4，追踪进位如何通过四个可重用单元。",
  },
  carry: {
    en: "Each cell adds one bit. Carry goes from bit 0 to bit 3. Open a cell to see its five gates. Optional: try a different design in a copy; keep the same answers.",
    pt: "Cada célula soma um bit. O vai-um segue do bit 0 ao bit 3. Abra uma célula para ver suas cinco portas. Opcional: experimente outro projeto em uma cópia, mantendo as respostas.",
    fr: "Chaque cellule additionne un bit. La retenue va du bit 0 au bit 3. Ouvre une cellule pour voir ses cinq portes. En option : essaie une autre conception dans une copie, avec les mêmes réponses.",
    hi: "हर सेल एक बिट जोड़ता है। कैरी बिट 0 से बिट 3 तक जाता है। पाँच गेट देखने के लिए सेल खोलो। चाहो तो एक कॉपी में दूसरा डिज़ाइन आज़माओ; उत्तर वही रखें।",
    "zh-TW": "每個單元相加一個位元，進位由位元 0 傳到位元 3。打開單元查看五個邏輯閘。可選挑戰：在副本中嘗試不同設計，保持答案相同。",
    "zh-CN": "每个单元相加一个位，进位由位 0 传到位 3。打开单元查看五个逻辑门。可选挑战：在副本中尝试不同设计，保持答案相同。",
  },
  cell: {
    en: "Sum is A XOR B XOR Cin. Carry is 1 when at least two inputs are 1. All four cells share this design; editing it updates all four.",
    pt: "Sum é A XOR B XOR Cin. Carry vale 1 quando pelo menos duas entradas valem 1. As quatro células compartilham este projeto; editá-lo atualiza todas.",
    fr: "Sum vaut A XOR B XOR Cin. Carry vaut 1 si au moins deux entrées valent 1. Les quatre cellules partagent ce circuit : une modification les met toutes à jour.",
    hi: "Sum = A XOR B XOR Cin। कम से कम दो इनपुट 1 हों तो Carry 1 होता है। चारों सेल यही डिज़ाइन साझा करते हैं; बदलाव चारों में लागू होता है।",
    "zh-TW": "Sum 是 A XOR B XOR Cin。至少兩個輸入為 1 時，Carry 為 1。四個單元共用此設計，修改會套用至全部單元。",
    "zh-CN": "Sum 是 A XOR B XOR Cin。至少两个输入为 1 时，Carry 为 1。四个单元共用此设计，修改会应用到全部单元。",
  },
};

function stage(id: string, name: string, glyph?: string) {
  const circuit: Circuit = { id, name, parts: [], wires: [], notes: [], ...(glyph ? { isChip: true, glyph, color: "#a78bfa" } : {}) };
  const part = (id: string, kind: string, x: number, y: number, label: string, props: Part["props"] = {}) => {
    circuit.parts.push({ id, kind, x, y, rot: 0, label, props }); return id;
  };
  const wire = (a: string, ap: string, b: string, bp: string) => circuit.wires.push({ id: `${a}-${ap}-${b}-${bp}`, from: { part: a, pin: ap }, to: { part: b, pin: bp } });
  return { circuit, part, wire };
}

/** Same friendly 4-bit controls, now backed by a real reusable ripple-carry hierarchy. */
export function buildMiniAluProject(locale: Locale = "en"): Project {
  const cell = stage(uid("c_"), "Full adder", "FA");
  cell.part("a", "switch", 0, 0, "A"); cell.part("b", "switch", 0, 8, "B"); cell.part("cin", "switch", 0, 18, "Cin");
  cell.part("different", "xor", 10, 1, "A XOR B"); cell.part("both", "and", 10, 10, "A AND B");
  cell.part("sum-gate", "xor", 23, 1, "Sum"); cell.part("carry-gate", "and", 23, 14, "Carry through");
  cell.part("carry-out", "or", 35, 10, "Carry");
  cell.part("sum", "probe", 45, 2, "Sum", { bits: 1 }); cell.part("cout", "probe", 45, 11, "Carry", { bits: 1 });
  for (const gate of ["different", "both"]) { cell.wire("a", "o", gate, "i0"); cell.wire("b", "o", gate, "i1"); }
  for (const gate of ["sum-gate", "carry-gate"]) { cell.wire("different", "o", gate, "i0"); cell.wire("cin", "o", gate, "i1"); }
  cell.wire("both", "o", "carry-out", "i0"); cell.wire("carry-gate", "o", "carry-out", "i1");
  cell.wire("sum-gate", "o", "sum", "i"); cell.wire("carry-out", "o", "cout", "i");
  cell.circuit.notes.push({ id: "cell-guide", x: 0, y: 25, text: tx(COPY.cell, locale), color: "#94a3b8" });

  const add = stage(uid("c_"), "Four-bit ripple adder", "ADD4");
  add.part("a", "number", 0, 0, "A", { bits: 4 }); add.part("b", "number", 0, 12, "B", { bits: 4 });
  add.part("a-bits", "split", 8, 0, "A bits", { bits: 4 }); add.part("b-bits", "split", 8, 12, "B bits", { bits: 4 });
  add.part("zero", "const", 0, 25, "No carry in", { bits: 1, value: 0 });
  add.wire("a", "o", "a-bits", "i"); add.wire("b", "o", "b-bits", "i");
  add.part("sum-bits", "merge", 76, 0, "Sum bits", { bits: 4 });
  for (let bit = 0; bit < 4; bit++) {
    const id = `bit-${bit}`;
    add.part(id, "chip", 18 + bit * 14, 9, `Bit ${bit}`, { circuit: cell.circuit.id });
    add.wire("a-bits", `b${bit}`, id, "a"); add.wire("b-bits", `b${bit}`, id, "b");
    add.wire(bit ? `bit-${bit - 1}` : "zero", bit ? "cout" : "o", id, "cin");
    add.wire(id, "sum", "sum-bits", `b${bit}`);
  }
  add.part("sum", "probe", 86, 0, "Sum", { bits: 4 }); add.part("carry", "probe", 86, 12, "Carry", { bits: 1 });
  add.wire("sum-bits", "o", "sum", "i"); add.wire("bit-3", "cout", "carry", "i");
  add.circuit.notes.push({ id: "carry-guide", x: 18, y: -12, text: tx(COPY.carry, locale), color: "#94a3b8" });

  const main = stage(uid("c_"), "Mini ALU");
  main.part("a", "number", 0, 0, "A", { bits: 4 }); main.part("b", "number", 0, 7, "B", { bits: 4 });
  main.part("add", "chip", 12, 0, "ADD4", { circuit: add.circuit.id }); main.part("compare", "cmp", 12, 12, "Compare", { bits: 4 });
  main.part("sum", "hex", 27, 0, "Sum"); main.part("carry", "led", 27, 8, "Carry", { color: "#a78bfa" });
  for (const [pin, label, y] of [["lt", "A < B", 13], ["eq", "A = B", 17], ["gt", "A > B", 21]] as const) {
    main.part(pin, "led", 27, y, label); main.wire("compare", pin, pin, "i");
  }
  for (const id of ["add", "compare"]) { main.wire("a", "o", id, "a"); main.wire("b", "o", id, "b"); }
  main.wire("add", "sum", "sum", "i"); main.wire("add", "carry", "carry", "i");
  main.circuit.notes.push({ id: "alu-guide", x: 0, y: 27, text: tx(COPY.try, locale), color: "#fde68a" });
  const circuits = [main.circuit, add.circuit, cell.circuit];
  return { id: uid("p_"), name: "Mini ALU", main: main.circuit.id, updatedAt: Date.now(), circuits: Object.fromEntries(circuits.map(c => [c.id, c])) };
}
