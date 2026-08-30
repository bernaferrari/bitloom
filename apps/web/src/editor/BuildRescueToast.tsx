import { Show, createEffect, createSignal } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { coachToastCopy } from "../lib/coachToastCopy";
import { FIRST_HOUR_SOFTLOCK_TIP } from "../lib/firstHour";
import { BoardOverlayRegion } from "./BoardOverlayRegion";

export type BuildRescueToastProps = {
  locale: LocaleId;
  visible: boolean;
  missionId: string | null;
  codeMode: boolean;
  wireReady: boolean;
  staticReview: boolean;
  bossStatic: boolean;
  recommendedType: string | null;
  predictionRequired: boolean;
  tip: { missionId: string; goal: string; place: string } | null;
  onOpenPrediction: () => void;
  onArmBuild: () => void;
  onOpenSupport: () => void;
};

function wireCopy(missionId: string | null, bossStatic: boolean, locale: LocaleId) {
  const copy: Record<string, [string, string]> = {
    "sf.and": [
      "AND is ready — wire the bridge",
      "Connect A and B into AND, AND out to Y — or one click below.",
    ],
    "sf.mux21": [
      "MUX is ready — wire the lanes",
      "Wire A, B, S into the mux and Y out — or one click below.",
    ],
    "sf.half-add": [
      "XOR+AND ready — wire sum & carry",
      "Fan A/B into XOR→Sum and AND→Carry — or one click below.",
    ],
    "sf.full-add": [
      "Full adder — assemble the netlist",
      "Two half-adders + OR. Predict first, then assemble the textbook circuit.",
    ],
    "sf.cmp-eq": ["XNOR ready — wire equality", "A,B → XOR → NOT → Y. Equal bits light Y."],
    "sf.code-and": [
      "Code block stub — write the AND",
      "Properties or one click: set body to y = a and b (I/O already wired).",
    ],
    "sf.cmos-inv": [
      "Open the silicon under NOT",
      "Place/wire NOT, then open CMOS depth (pMOS pull-up, nMOS pull-down).",
    ],
    "sf.fsm-toggle": [
      "T-FF — XOR feedback into the register",
      "D = T⊕Q into REGISTER, CLK on edge, Q out — or one click below.",
    ],
    "sf.shift-reg": [
      "Shift register — walk the bit",
      "Two registers: D→r0→r1, shared CLK, probe Q0/Q1 — or one click below.",
    ],
    "sf.reg-hold": [
      "Register — capture and hold",
      "D and CLK into REGISTER, Q out — holds between edges.",
    ],
    "sf.timing-delay": [
      "Transport delay is real",
      "Wire NOT A→Y; Test measures delay before Y flips.",
    ],
    "sf.rv32i-sum": [
      "Core lab — run the sum",
      "Arch → Core lab: Run Sum 1..3 until x5=6 (one click runs it).",
    ],
  };
  if (missionId === "sf.gate1-boss")
    return bossStatic
      ? ([
          coachToastCopy("Boss static finale", locale),
          coachToastCopy("Sim frozen — multi-domain static review in Mission.", locale),
        ] as const)
      : ([
          coachToastCopy("Boss living — NAND policy", locale),
          coachToastCopy("Y=NOT(A∧B): place/wire NAND, then static finale unlocks.", locale),
        ] as const);
  const selected = missionId ? copy[missionId] : undefined;
  return selected
    ? ([coachToastCopy(selected[0], locale), coachToastCopy(selected[1], locale)] as const)
    : ([
        coachToastCopy("NOT is ready — wire the bridge", locale),
        coachToastCopy("Connect A→NOT→Y (pin to pin), or use Wire A→NOT→Y below.", locale),
      ] as const);
}

export function BuildRescueToast(props: BuildRescueToastProps) {
  const copy = () => wireCopy(props.missionId, props.bossStatic, props.locale);
  const [dismissed, setDismissed] = createSignal(false);
  let previousKey = "";
  createEffect(() => {
    const key = props.visible ? (props.missionId ?? "free-play") : "";
    if (key !== previousKey) setDismissed(false);
    previousKey = key;
  });
  return (
    <Show when={props.visible && !dismissed()}>
      <BoardOverlayRegion slot="decision">
        <div class="cs-board-ack" data-build-rescue role="status" data-overlay-item="build-rescue">
          <div class="cs-board-ack__header">
            <span class="cs-toast-kicker">{t("toast.buildNext", props.locale)}</span>
            <button
              type="button"
              class="cs-board-ack__dismiss"
              aria-label={t("common.close", props.locale)}
              data-build-rescue-dismiss
              onClick={() => setDismissed(true)}
            >
              ×
            </button>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--sm w-full"
            data-build-rescue-arm
            onClick={props.onArmBuild}
          >
            {props.recommendedType
              ? t("status.armPlacement", props.locale).replace(
                  "{name}",
                  props.recommendedType.replace(/^C-/, ""),
                )
              : coachToastCopy("Focus Code block", props.locale)}
          </button>
          <details class="cs-board-ack__details">
            <summary>{t("coach.details", props.locale)}</summary>
            <div class="cs-board-ack__body">
              <div
                class="rounded border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug"
                data-build-rescue-softlock-tip
                data-first-hour-softlock-tip
              >
                {FIRST_HOUR_SOFTLOCK_TIP}
              </div>
              <Show
                when={props.codeMode}
                fallback={
                  <Show
                    when={props.wireReady}
                    fallback={
                      <>
                        <span class="cs-toast-title">{t("toast.ioReady", props.locale)}</span>
                        <span class="cs-toast-next">
                          {t("toast.gateArmed", props.locale).replace(
                            "{gate}",
                            props.recommendedType?.replace(/^C-/, "") ??
                              t("toast.gateFallback", props.locale),
                          )}
                        </span>
                      </>
                    }
                  >
                    <span class="cs-toast-title">
                      {props.staticReview
                        ? coachToastCopy("Static design review", props.locale)
                        : copy()[0]}
                    </span>
                    <span class="cs-toast-next">
                      {props.staticReview
                        ? coachToastCopy(
                            "No live board — write the transfer answer in Mission (teaching notes available).",
                            props.locale,
                          )
                        : copy()[1]}
                    </span>
                  </Show>
                }
              >
                <span class="cs-toast-title">{t("toast.editCodeStub", props.locale)}</span>
                <span class="cs-toast-next">
                  Select the Code block → Properties. Replace the stub body with the mission
                  equation, then lock prediction and Test.
                </span>
              </Show>
              <Show when={props.predictionRequired}>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-toast-lock-pred
                  onClick={props.onOpenPrediction}
                >
                  {t("cta.openQuestLock", props.locale)}
                </button>
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-build-rescue-support-faq
                onClick={props.onOpenSupport}
              >
                {t("coach.buildRescueSupport", props.locale)}
              </button>
              <Show when={props.tip}>
                {(tip) => (
                  <div
                    class="rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
                    data-build-rescue-tip
                    data-build-rescue-tip-mission={tip().missionId}
                  >
                    <div class="font-650 opacity-90" data-build-rescue-tip-goal>
                      {tip().goal}
                    </div>
                    <div class="opacity-85" data-build-rescue-tip-place>
                      {tip().place}
                    </div>
                  </div>
                )}
              </Show>
            </div>
          </details>
        </div>
      </BoardOverlayRegion>
    </Show>
  );
}
