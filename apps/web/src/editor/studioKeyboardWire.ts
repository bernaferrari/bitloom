import { uiText as t, type LocaleId } from "../lib/i18n";
import { planKeyboardWire, type KeyboardWirePin } from "./studioFinishWire";

export type StudioKeyboardWirePorts = Readonly<{
  locale: LocaleId;
  selected: readonly { id: string }[];
  pins: readonly {
    x: number;
    y: number;
    dir: "in" | "out" | "inout";
    width: number;
    compId: string;
    pinId: string;
  }[];
  originCompId: string | null;
  origin?: KeyboardWirePin | null;
  connected: (pin: { x: number; y: number }) => boolean;
  setOrigin: (
    origin: {
      x: number;
      y: number;
      compId: string;
      pinId: string;
      dir: "in" | "out" | "inout";
      width: number;
    } | null,
  ) => void;
  setWireActive: (active: boolean) => void;
  setWireDraft: (pts: { x: number; y: number }[] | null) => void;
  finish: (target: {
    x: number;
    y: number;
    compId: string;
    pinId: string;
    dir: "in" | "out" | "inout";
    width: number;
  }) => void;
  setStatus: (status: string) => void;
  refresh: () => void;
}>;

export function applyStudioKeyboardWire(p: StudioKeyboardWirePorts): void {
  const plan = planKeyboardWire({
    selectedCount: p.selected.length,
    pins: p.pins,
    originCompId: p.originCompId,
    ...(p.origin !== undefined ? { origin: p.origin } : {}),
    connected: p.connected,
  });
  if (plan.kind === "no-selection") {
    p.setStatus(t("wire.keyboardSelectEndpoints", p.locale));
    return;
  }
  if (plan.kind === "no-output") {
    p.setStatus(t("wire.keyboardNoOutput", p.locale));
    return;
  }
  if (plan.source) {
    p.setOrigin(plan.source);
    p.setWireActive(true);
    p.setWireDraft([{ x: plan.source.x, y: plan.source.y }]);
  }
  if (plan.kind === "finish" && plan.target) p.finish(plan.target);
  else if (plan.kind === "no-free") {
    if (plan.source) {
      p.setOrigin(null);
      p.setWireActive(false);
      p.setWireDraft(null);
    }
    p.setStatus(t("wire.keyboardNoFreeInput", p.locale));
  } else if (plan.kind === "need-target") p.setStatus(t("wire.keyboardSelectTarget", p.locale));
  else if (plan.kind === "need-input") p.setStatus(t("wire.keyboardTargetInput", p.locale));
  p.refresh();
}
