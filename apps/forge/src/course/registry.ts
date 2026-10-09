import type { ComponentType } from "react";
import type { WidgetProps } from "./kit";
import { Entropy, Hamming, Huffman, InfoBits, Numbers, Twos } from "./widgets/info";
import { CMOS, Noise, VTC } from "./widgets/circuits";
import { Adders, FSM, Pipeline, SetupHold, TruthTable } from "./widgets/logic";

/** Every interactive widget, by id. Topic modules add theirs with registerWidgets(). */
export const WIDGETS: Record<string, ComponentType<WidgetProps>> = {
  infobits: InfoBits,
  entropy: Entropy,
  numbers: Numbers,
  twos: Twos,
  huffman: Huffman,
  hamming: Hamming,
  noise: Noise,
  vtc: VTC,
  cmos: CMOS,
  truthtable: TruthTable,
  setuphold: SetupHold,
  fsm: FSM,
  pipeline: Pipeline,
  adders: Adders,
};

export function registerWidgets(w: Record<string, ComponentType<WidgetProps>>) {
  Object.assign(WIDGETS, w);
}
