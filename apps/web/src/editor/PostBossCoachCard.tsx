import { Show } from "solid-js";

const COACHED_MISSIONS = new Set([
  "sf.blink",
  "sf.first-light",
  "sf.inverter",
  "sf.and",
  "sf.mux21",
  "sf.half-add",
  "sf.full-add",
  "sf.cmp-eq",
  "sf.code-and",
  "sf.cmos-inv",
  "sf.or-static",
  "sf.voltage",
  "sf.fsm-door",
  "sf.fsm-toggle",
  "sf.shift-reg",
  "sf.gate1-boss",
  "sf.rv32i-sum",
  "sf.reg-hold",
  "sf.timing-delay",
  "sf.alu-or",
  "sf.kmap2",
  "sf.pla-sop",
  "sf.shift2",
  "sf.counter4",
  "sf.ring3",
  "sf.gray2",
  "sf.setup-hold",
  "sf.uart-shift",
  "sf.alu-w4",
  "sf.add-w4",
  "sf.alu-w8",
  "sf.reg-w4",
  "sf.datapath1",
  "sf.handshake",
  "sf.branch-pc",
  "sf.regfile2",
  "sf.rv-decode",
  "sf.rv32i-build",
  "sf.rv-explain",
  "sf.pipe-hazard",
  "sf.cpi-reflect",
  "sf.path-synth",
]);

export function shouldShowPostBossCoach(
  missionId: string | null,
  completed: ReadonlySet<string>,
  blocked: boolean,
  coreLabPassed: boolean,
): boolean {
  if (!missionId || blocked || completed.has(missionId) || !COACHED_MISSIONS.has(missionId))
    return false;
  return missionId !== "sf.rv32i-sum" || !coreLabPassed;
}

export function postBossCoachStage(
  missionId: string,
): "core" | "first" | "timing" | "register" | 1 | 2 | 3 | 4 | 5 | 6 {
  if (missionId === "sf.rv32i-sum") return "core";
  if (["sf.blink", "sf.first-light", "sf.inverter"].includes(missionId)) return "first";
  if (["sf.pipe-hazard", "sf.cpi-reflect", "sf.path-synth"].includes(missionId)) return 6;
  if (["sf.rv-decode", "sf.rv32i-build", "sf.rv-explain"].includes(missionId)) return 5;
  if (["sf.datapath1", "sf.branch-pc", "sf.regfile2", "sf.handshake"].includes(missionId)) return 4;
  if (["sf.alu-w4", "sf.add-w4", "sf.reg-w4", "sf.alu-w8"].includes(missionId)) return 3;
  if (["sf.counter4", "sf.gray2", "sf.setup-hold", "sf.uart-shift"].includes(missionId)) return 2;
  if (["sf.shift2", "sf.pla-sop", "sf.kmap2", "sf.alu-or"].includes(missionId)) return 1;
  return missionId === "sf.timing-delay" ? "timing" : "register";
}

export interface PostBossCoachCardProps {
  visible: boolean;
  kicker: string;
  title: string;
  action: string;
  onAction: () => void;
}

export function PostBossCoachCard(props: PostBossCoachCardProps) {
  return (
    <Show when={props.visible}>
      <div
        class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-24 z-40 flex justify-center"
        data-postboss-coach
      >
        <div
          class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2"
          role="status"
        >
          <div>
            <span class="cs-toast-kicker">{props.kicker}</span>
            <span class="cs-toast-title">{props.title}</span>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--sm w-full"
            data-wire-bridge
            data-postboss-cta
            onClick={props.onAction}
          >
            {props.action}
          </button>
        </div>
      </div>
    </Show>
  );
}
