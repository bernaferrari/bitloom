/**
 * Half / full adder + 1-bit compare coach (MIT arithmetic / bool spine).
 */

import type { LocaleId } from "./i18n";

export type AddMode = "half" | "full" | "eq" | "gt";

export type AddSnap = {
  mode: AddMode;
  a: 0 | 1;
  b: 0 | 1;
  cin: 0 | 1;
  sum: 0 | 1;
  cout: 0 | 1;
  /** EQ or GT result in compare modes */
  y?: 0 | 1;
  formula: string;
  blurb: string;
  title: string;
};

export function halfAdd(a: 0 | 1, b: 0 | 1): { sum: 0 | 1; cout: 0 | 1 } {
  return { sum: (a ^ b) as 0 | 1, cout: (a & b) as 0 | 1 };
}

export function fullAdd(a: 0 | 1, b: 0 | 1, cin: 0 | 1): { sum: 0 | 1; cout: 0 | 1 } {
  const s1 = (a ^ b) as 0 | 1;
  const sum = (s1 ^ cin) as 0 | 1;
  const cout = ((a & b) | (cin & s1) ? 1 : 0) as 0 | 1;
  return { sum, cout };
}

export function bitEq(a: 0 | 1, b: 0 | 1): 0 | 1 {
  return (a === b ? 1 : 0) as 0 | 1;
}

export function bitGt(a: 0 | 1, b: 0 | 1): 0 | 1 {
  return (a && !b ? 1 : 0) as 0 | 1;
}

export function buildAddSnap(opts: {
  mode: AddMode;
  a: 0 | 1;
  b: 0 | 1;
  cin?: 0 | 1;
  locale?: LocaleId;
}): AddSnap {
  const pt = opts.locale === "pt-BR";
  const cin = (opts.cin ?? 0) as 0 | 1;
  if (opts.mode === "eq") {
    const y = bitEq(opts.a, opts.b);
    return {
      mode: "eq",
      a: opts.a,
      b: opts.b,
      cin: 0,
      sum: 0,
      cout: 0,
      y,
      formula: "EQ = A XNOR B (= NOT(A XOR B))",
      blurb: y
        ? pt
          ? "Iguais — XNOR=1 (ou XOR=0 e inverte). Igualdade é diferença zero."
          : "Match — XNOR=1 (or XOR=0 then invert). Equality is zero difference."
        : pt
          ? "Diferentes — XNOR=0 (XOR=1). Compare detecta diferença."
          : "Mismatch — XNOR=0 (XOR=1). Compare detects difference.",
      title: pt ? "Bits iguais" : "Equal bits",
    };
  }
  if (opts.mode === "gt") {
    const y = bitGt(opts.a, opts.b);
    return {
      mode: "gt",
      a: opts.a,
      b: opts.b,
      cin: 0,
      sum: 0,
      cout: 0,
      y,
      formula: "GT = A AND NOT B",
      blurb: y
        ? pt
          ? "A é 1 e B é 0 — A maior neste bit."
          : "A is 1 and B is 0 - A greater on this bit."
        : pt
          ? "Não (A=1,B=0) — GT fica 0 para 1-bit sem sinal."
          : "Not (A=1,B=0) - GT stays 0 for 1-bit unsigned.",
      title: pt ? "Maior que" : "Greater than",
    };
  }
  if (opts.mode === "half") {
    const { sum, cout } = halfAdd(opts.a, opts.b);
    return {
      mode: "half",
      a: opts.a,
      b: opts.b,
      cin: 0,
      sum,
      cout,
      formula: "S=A XOR B · C=A AND B",
      blurb: cout
        ? pt
          ? "Ambos 1 → carry out. Bit de soma é 0 no Dispositivo Vivo — valor de posição vai à esquerda (lâmpada C)."
          : "Both 1 → carry out. Sum bit is 0 on Living Device — place-value moves left (C lamp)."
        : sum
          ? pt
            ? "Ímpares de uns → S=1 no Dispositivo Vivo, C=0 — XOR das entradas."
            : "Odd ones → S=1 on Living Device, C=0 — XOR of inputs."
          : pt
            ? "Zero uns → S e C quietos no Dispositivo Vivo (0,0)."
            : "Zero ones → S and C quiet on Living Device (0,0).",
      title: pt ? "Meio somador" : "Half adder",
    };
  }
  const { sum, cout } = fullAdd(opts.a, opts.b, cin);
  return {
    mode: "full",
    a: opts.a,
    b: opts.b,
    cin,
    sum,
    cout,
    formula: "S=A XOR B XOR Cin · Cout=majority(A,B,Cin)",
    blurb: cout
      ? pt
        ? "Dois ou três 1s entre A/B/Cin → Cout no Dispositivo Vivo. Encadeie somadores completos para largura ripple."
        : "Two or three 1s among A/B/Cin → Cout on Living Device. Chain full adders for ripple width."
      : pt
        ? "No máximo um 1 entre A/B/Cin → sem Cout no Dispositivo Vivo; S é a paridade dos três."
        : "At most one 1 among A/B/Cin → no Cout on Living Device; S is the parity of the three.",
    title: pt ? "Somador completo" : "Full adder",
  };
}

export function isAddCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.half-add" ||
    missionId === "sf.full-add" ||
    missionId === "sf.add2" ||
    missionId === "sf.cmp-eq" ||
    missionId === "sf.cmp-gt"
  ) {
    return true;
  }
  return (
    /half-?add|full-?add|ripple|cmp-eq|cmp-gt/i.test(missionId) && !/cla|w4|w8/i.test(missionId)
  );
}

export function addModeForMission(missionId: string | null | undefined): AddMode {
  if (!missionId) return "half";
  if (/cmp-eq|equal/i.test(missionId)) return "eq";
  if (/cmp-gt|greater/i.test(missionId)) return "gt";
  if (/full|add2/i.test(missionId) && !/half/i.test(missionId)) return "full";
  return "half";
}
