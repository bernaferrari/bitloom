// Each package keeps a regular editable 8×8 mark. At board scale, show the
// corresponding die illustration until the user replaces that mark.
const mark = (...rows: number[]) => rows.map((row) => row.toString(2).padStart(8, "0")).join("");
export const boardMarks = {
  main: mark(0, 96, 48, 24, 48, 96, 15, 0),
  gpu: mark(219, 219, 0, 219, 219, 0, 219, 219),
  fabric: mark(0, 4, 254, 4, 32, 127, 32, 0),
  sram: mark(0, 255, 189, 255, 0, 255, 189, 255),
  timing: mark(0, 0, 60, 36, 36, 231, 0, 0),
};

// The SVG editor and the WebGL texture atlas share one set of vector paths.
// The die is schematic. Pads on the outer package follow the editable pins.
function die(id: keyof typeof boardMarks) {
  const paths = new Map<string, string>();
  function rect(fill: string, x: number, y: number, w: number, h: number) {
    paths.set(fill, (paths.get(fill) ?? "") + `M${x} ${y}h${w}v${h}h-${w}Z`);
  }
  rect("#19283c", 0, 0, 104, 72);
  for (let i = 0; i < 12; i++) {
    rect("#ab956a", 8 + i * 8, 2, 4, 2);
    rect("#ab956a", 8 + i * 8, 68, 4, 2);
  }
  function bank(x: number, y: number, w: number, h: number, base: string, light: string) {
    rect(base, x, y, w, h);
    for (let i = 3; i < h - 1; i += 4) rect(light, x + 2, y + i, w - 4, 1.5);
  }
  switch (id) {
    case "main":
      // Five pipeline stages with the register file and memory above.
      bank(6, 7, 27, 19, "#3862a1", "#8bb7ff");
      bank(36, 7, 40, 19, "#3778cb", "#b7d4ff");
      rect("#81a9ed", 79, 7, 19, 19);
      for (let i = 0; i < 5; i++) {
        const x = 6 + i * 19;
        rect(i === 2 ? "#9bc4ff" : "#5087dc", x, 30, 16, 25);
        rect("#295091", x + 3, 34, 10, 7);
        rect("#305696", x + 3, 43, 4, 9);
      }
      rect("#679dea", 6, 59, 92, 5);
      break;
    case "gpu":
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          const x = 6 + i * 24,
            y = 7 + j * 15;
          rect("#9864cc", x, y, 20, 12);
          rect("#d3b4ff", x, y, 4, 12);
          rect("#613c94", x + 7, y + 3, 10, 6);
        }
      break;
    case "fabric":
      for (let i = 0; i < 3; i++) {
        rect("#4792d3", 6 + i * 18, 7, 15, 20);
        rect("#89cdff", 9 + i * 18, 11, 9, 5);
        rect("#70b9ee", 6, 31 + i * 5, 92, 2);
      }
      bank(60, 7, 38, 20, "#306699", "#71a5dc");
      bank(6, 47, 92, 18, "#335f9c", "#8bc8f2");
      break;
    case "sram":
      for (let i = 0; i < 4; i++) {
        bank(6 + i * 24, 7, 20, 26, "#24646d", "#73cfc7");
        bank(6 + i * 24, 39, 20, 26, "#23727b", "#83dbce");
      }
      rect("#68c1b5", 6, 35, 92, 2);
      break;
    case "timing":
      for (let i = 0; i < 2; i++) {
        const y = 12 + i * 28,
          step = 10 + i * 10;
        for (let x = 12; x < 92; x += step) {
          const high = ((x - 12) / step) % 2;
          rect("#8bb7ff", x, y + high * 14, step, 4);
          if (x > 12) rect("#8bb7ff", x, y, 4, 18);
        }
      }
  }
  return Array.from(paths, ([fill, d]) => ({ fill, d }));
}
const dies = new Map(Object.keys(boardMarks).map((k) => [k, die(k as keyof typeof boardMarks)]));
export function boardPackage(circuit: unknown, symbol: string, w: number, h: number) {
  if (typeof circuit !== "string" || boardMarks[circuit as keyof typeof boardMarks] !== symbol)
    return;
  const paths = dies.get(circuit);
  if (!paths) return;
  const scale = Math.min((w * 0.71) / 104, (h * 0.55) / 72);
  const x = (w - scale * 104) / 2,
    y = h * 0.105;
  return { paths, x, y, scale, baseline: h * 0.865 };
}
