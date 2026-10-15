import type { Text } from "../i18n";
import type { Circuit, Part, Project } from "../model/types";
import type { Engine } from "../sim/engine";
import { uid } from "../state/store";

/** A small, editable signal-to-framebuffer journey, separate from scored campaign levels. */
export const FIRST_PIXEL_MAIN = "first_pixel";

export const FIRST_PIXEL_IDS = {
  signal: "fp_signal",
  light: "fp_light",
  x: "fp_x",
  y: "fp_y",
  write: "fp_write",
  screen: "fp_screen",
} as const;

export type FirstPixelStage = "light" | "branch" | "store" | "complete";

export interface FirstPixelStep {
  id: Exclude<FirstPixelStage, "complete">;
  title: Text;
  instruction: Text;
  learned: Text;
}

export const FIRST_PIXEL_COPY = {
  name: { en: "From switch to pixel", pt: "Do interruptor ao pixel" },
  blurb: {
    en: "Make a signal, share it, then store your first pixel. A tiny beginning for a graphics machine.",
    pt: "Crie um sinal, compartilhe-o e guarde seu primeiro pixel. Um pequeno começo para uma máquina gráfica.",
  },
  complete: { en: "You made a pixel.", pt: "Você fez um pixel." },
  explore: {
    en: "Turn SIGNAL off: the light responds, but your pixel stays. Change X or Y, turn SIGNAL on, and press WRITE to draw more.",
    pt: "Desligue SIGNAL: a luz responde, mas seu pixel fica. Mude X ou Y, ligue SIGNAL e aperte WRITE para desenhar mais.",
  },
} satisfies Record<string, Text>;

export const FIRST_PIXEL_STEPS: readonly FirstPixelStep[] = [
  {
    id: "light",
    title: { en: "Wake a light", pt: "Acenda uma luz" },
    instruction: {
      en: "Connect SIGNAL to LIGHT, then turn SIGNAL on.",
      pt: "Ligue SIGNAL a LIGHT e depois ligue SIGNAL.",
    },
    learned: {
      en: "A wire carries a logic value: 0 or 1. The light shows the value it receives. X means an input is not known yet.",
      pt: "Um fio carrega um valor lógico: 0 ou 1. A luz mostra o valor que recebe. X significa que uma entrada ainda não é conhecida.",
    },
  },
  {
    id: "branch",
    title: { en: "Share the signal", pt: "Compartilhe o sinal" },
    instruction: {
      en: "Connect SIGNAL to the screen's C input. Keep the light connected too.",
      pt: "Ligue SIGNAL à entrada C da tela. Mantenha a luz conectada também.",
    },
    learned: {
      en: "One output can drive several inputs. A branch shares the same signal; it does not split the value in half.",
      pt: "Uma saída pode alimentar várias entradas. Uma ramificação compartilha o sinal; ela não divide o valor ao meio.",
    },
  },
  {
    id: "store",
    title: { en: "Make it stay", pt: "Faça o pixel ficar" },
    instruction: {
      en: "With SIGNAL on, press WRITE. The screen stores one bright pixel at (X, Y).",
      pt: "Com SIGNAL ligado, aperte WRITE. A tela guarda um pixel aceso em (X, Y).",
    },
    learned: {
      en: "X and Y choose the pixel. The rising edge of WRITE stores C there, so the image remains when the signal changes.",
      pt: "X e Y escolhem o pixel. A borda de subida de WRITE guarda C ali, então a imagem fica quando o sinal muda.",
    },
  },
];

/** Stable circuit identity survives save/reopen, renaming, and edits to the starter parts. */
export function isFirstPixelProject(project: Project): boolean {
  return project.main === FIRST_PIXEL_MAIN;
}

export function buildFirstPixelProject(): Project {
  const part = (id: string, kind: string, x: number, y: number, label: string, props: Part["props"] = {}): Part => ({ id, kind, x, y, label, props, rot: 0 });
  const p = FIRST_PIXEL_IDS;
  const circuit: Circuit = {
    id: FIRST_PIXEL_MAIN,
    name: "First pixel",
    parts: [
      part(p.signal, "switch", -22, -9, "SIGNAL"),
      part(p.light, "led", -9, -9, "LIGHT"),
      part(p.x, "number", -9, -1, "X", { bits: 2 }),
      part(p.y, "number", -9, 2, "Y", { bits: 2 }),
      part(p.write, "button", -9, 11, "WRITE"),
      part(p.screen, "screen", 5, -2, "PIXELS", { res: 2, color: "mono" }),
    ],
    // The display is ready to accept a colour. The learner adds only the meaningful signal wires.
    wires: [
      { id: "fp_w_x", from: { part: p.x, pin: "o" }, to: { part: p.screen, pin: "x" } },
      { id: "fp_w_y", from: { part: p.y, pin: "o" }, to: { part: p.screen, pin: "y" } },
      { id: "fp_w_write", from: { part: p.write, pin: "o" }, to: { part: p.screen, pin: "clk" } },
    ],
    notes: [],
  };
  return {
    id: uid("p_"),
    name: FIRST_PIXEL_COPY.name.en,
    main: circuit.id,
    circuits: { [circuit.id]: circuit },
    sandbox: true,
    updatedAt: Date.now(),
  };
}

/** Records a real light-on observation; keeps later steps stable when the learner flips back to 0. */
export interface FirstPixelWatch {
  lightSeen: boolean;
}

export const newFirstPixelWatch = (): FirstPixelWatch => ({ lightSeen: false });

export interface FirstPixelObservation {
  stage: FirstPixelStage;
  completed: number;
  total: number;
  lightConnected: boolean;
  lightLit: boolean;
  colorConnected: boolean;
  writeConnected: boolean;
  color: number | null;
  cursor: { x: number; y: number } | null;
  /** A copy of the engine's actual framebuffer, row by row. */
  pixels: number[];
  painted: number;
  size: number;
}

/** Observes the actual engine and wiring. It never paints pixels or evaluates a second simulation. */
export function observeFirstPixel(engine: Engine, circuit: Circuit, watch: FirstPixelWatch): FirstPixelObservation {
  const p = FIRST_PIXEL_IDS;
  const exists = (id: string, kind: string) => circuit.parts.some((part) => part.id === id && part.kind === kind);
  const value = (id: string, pin: string, bits: number): number | null => {
    const net = engine.netAt(id, pin, "in");
    if (net < 0) return null;
    const { v, u } = engine.value(net, bits);
    return u ? null : v;
  };
  const signalNet = exists(p.signal, "switch") ? engine.netAt(p.signal, "o", "out") : -1;
  const lightConnected = exists(p.light, "led") && signalNet >= 0 && engine.netAt(p.light, "i", "in") === signalNet;
  const lightLit = lightConnected && value(p.light, "i", 1) === 1;
  const screen = exists(p.screen, "screen") ? engine.nodeByKey.get(p.screen) : undefined;
  const colorConnected = !!screen && signalNet >= 0 && engine.netAt(p.screen, "c", "in") === signalNet;
  const writeNet = exists(p.write, "button") ? engine.netAt(p.write, "o", "out") : -1;
  const writeConnected = !!screen && writeNet >= 0 && engine.netAt(p.screen, "clk", "in") === writeNet;
  const color = screen ? value(p.screen, "c", screen.props.color === "mono" ? 1 : 3) : null;
  const bits = Number(screen?.props.res ?? 2);
  const x = screen ? value(p.screen, "x", bits) : null;
  const y = screen ? value(p.screen, "y", bits) : null;
  const pixels = Array.from(screen?.state.fb ?? []);
  const painted = pixels.filter((pixel) => pixel !== 0).length;

  watch.lightSeen ||= lightLit;
  const stage: FirstPixelStage = !watch.lightSeen || !lightConnected ? "light" : !colorConnected ? "branch" : !writeConnected || painted === 0 ? "store" : "complete";
  return {
    stage,
    completed: stage === "light" ? 0 : stage === "branch" ? 1 : stage === "store" ? 2 : 3,
    total: FIRST_PIXEL_STEPS.length,
    lightConnected,
    lightLit,
    colorConnected,
    writeConnected,
    color,
    cursor: x === null || y === null ? null : { x, y },
    pixels,
    painted,
    size: 1 << bits,
  };
}
