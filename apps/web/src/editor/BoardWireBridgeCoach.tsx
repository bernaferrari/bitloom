import { Show } from "solid-js";
import { coachToastCopy } from "../lib/coachToastCopy";
import { t, type LocaleId } from "../lib/i18n";

export type WireBridgeTip = {
  missionId: string;
  goal: string;
  place: string;
};

export type BoardWireBridgeCoachProps = {
  locale: LocaleId;
  missionId: string | null;
  scaffold: string | null;
  kind: string | null;
  bossStatic: boolean;
  cmosOpen: boolean;
  tip: WireBridgeTip | null;
  visible: boolean;
  onRun: () => void;
  onOpenSupport: () => void;
};

function bridgeLabel(props: BoardWireBridgeCoachProps): string {
  const copy: Record<string, string> = {
    "sf.and": "Wire A·B→AND→Y",
    "sf.mux21": "Wire A/B/S→MUX→Y",
    "sf.half-add": "Wire half-adder (XOR+AND)",
    "sf.full-add": "Build full-adder · lock Sum=0 Cout=0",
    "sf.cmp-eq": "Wire XNOR (XOR→NOT→Y)",
    "sf.code-and": "Write y = a and b",
    "sf.fsm-toggle": "Wire T-FF (XOR+REG)",
    "sf.shift-reg": "Wire shift chain (2×REG)",
    "sf.reg-hold": "Build register hold · lock Q=0",
    "sf.timing-delay": "Build timed NOT · lock Y=1",
    "sf.rv32i-sum": "Run Core lab Sum 1..3",
    "sf.alu-or": "Lock Y=0 · assemble ALU",
    "sf.kmap2": "Fill K-map notes · submit",
  };
  if (props.missionId === "sf.gate1-boss") {
    return props.bossStatic ? "Open Mission · boss static finale" : "Wire boss NAND";
  }
  if (props.missionId === "sf.cmos-inv") {
    return props.cmosOpen ? "Wire A→NOT→Y" : "Wire NOT + open CMOS depth";
  }
  if (props.scaffold === "blueprint" || props.kind === "static_cert") {
    return "Open Mission · static answer";
  }
  return copy[props.missionId ?? ""] ?? "Wire A→NOT→Y";
}

export function BoardWireBridgeCoach(props: BoardWireBridgeCoachProps) {
  return (
    <Show when={props.visible}>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-wire-bridge
        onClick={props.onRun}
      >
        {coachToastCopy(bridgeLabel(props), props.locale)}
      </button>
      <button
        type="button"
        class="cs-btn cs-btn--sm w-full"
        data-wire-bridge-support-faq
        onClick={props.onOpenSupport}
      >
        {t("coach.wireBridgeSupport", props.locale)}
      </button>
      <Show when={props.tip}>
        {(tip) => (
          <div
            class="mt-1 rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
            data-wire-bridge-tip
            data-wire-bridge-tip-mission={tip().missionId}
          >
            <div class="font-650 opacity-90" data-wire-bridge-tip-goal>
              {tip().goal}
            </div>
            <div class="opacity-85" data-wire-bridge-tip-place>
              {tip().place}
            </div>
          </div>
        )}
      </Show>
    </Show>
  );
}
