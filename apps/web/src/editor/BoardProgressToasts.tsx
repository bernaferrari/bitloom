import { Show } from "solid-js";

export type BoardTip = {
  missionId: string;
  goal: string;
  place: string;
  truth: string;
  blurb: string;
};

export type BoardCelebration = {
  fanfare: "clear" | "perfect" | "streak";
  kicker: string;
  title: string;
  budget: string;
  ghostBest: string | null;
  nextLabLabel: string | null;
};

export interface BoardProgressToastsProps {
  achievement: { id: string; title: string; blurb: string | undefined } | null;
  achievementKicker: string;
  achievementSaved: string;
  achievementSupport: string;
  ghost: { text: string; kicker: string; goalLabel: string; blurb: string; support: string } | null;
  celebration: BoardCelebration | null;
  celebrationTruthGreen: string;
  celebrationSupport: string;
  nextUnlock: { title: string; kicker: string; support: string } | null;
  seedRescue: {
    kicker: string;
    title: string;
    description: string;
    softlockTip: string;
    action: string;
    support: string;
  } | null;
  tip: BoardTip | null;
  onOpenSupport: (
    topic: "achievements" | "factory" | "progress" | "pathChoice" | "softlock",
  ) => void;
  onOpenNextLab: () => void;
  onSeedMission: () => void;
}

export function BoardProgressToasts(props: BoardProgressToastsProps) {
  return (
    <>
      <Show when={props.achievement} keyed>
        {(achievement) => (
          <div
            class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-24 z-40 flex justify-center"
            data-achievement-toast={achievement.id}
          >
            <div
              class="cs-toast"
              style="border-color: color-mix(in oklab, #fbbf24 45%, var(--border))"
            >
              <span class="cs-toast-kicker" style="color:#fcd34d">
                {props.achievementKicker}
              </span>
              <span class="cs-toast-title">{achievement.title}</span>
              <Show when={achievement.blurb}>
                <span class="cs-toast-next opacity-90" data-ach-toast-blurb>
                  {achievement.blurb}
                </span>
              </Show>
              <span class="cs-toast-next">{props.achievementSaved}</span>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-1 w-full pointer-events-auto"
                data-achievement-toast-support-faq
                onClick={() => props.onOpenSupport("achievements")}
              >
                {props.achievementSupport}
              </button>
            </div>
          </div>
        )}
      </Show>
      <Show when={props.ghost && !props.celebration ? props.ghost : null} keyed>
        {(ghost) => (
          <div
            class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center"
            data-ghost-cost="true"
          >
            <div class="cs-toast flex max-w-[min(360px,92vw)] flex-col gap-1" role="status">
              <span class="cs-toast-kicker">{ghost.kicker}</span>
              <span class="cs-toast-title">{ghost.text}</span>
              <Show when={props.tip} keyed>
                {(tip) => (
                  <div
                    class="rounded border border-violet-500/25 bg-violet-500/10 px-2 py-1 text-[12px] leading-snug"
                    data-ghost-tip
                    data-ghost-tip-mission={tip.missionId}
                  >
                    <div class="font-650 opacity-90" data-ghost-tip-goal>
                      {ghost.goalLabel} — {tip.place}
                    </div>
                    <div class="opacity-85" data-ghost-tip-blurb>
                      {ghost.blurb}
                    </div>
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-ghost-tip-support-faq
                      onClick={() => props.onOpenSupport("factory")}
                    >
                      {ghost.support}
                    </button>
                  </div>
                )}
              </Show>
            </div>
          </div>
        )}
      </Show>
      <Show when={props.celebration} keyed>
        {(celebration) => (
          <>
            <div
              class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-14 z-30 flex justify-center"
              data-bridge-clear="true"
            >
              <div
                class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2"
                role="status"
                aria-live="polite"
              >
                <div>
                  <span
                    class="cs-toast-kicker"
                    data-clear-perfect={celebration.fanfare === "perfect" ? "true" : "false"}
                    data-clear-streak={celebration.fanfare === "streak" ? "true" : "false"}
                  >
                    {celebration.kicker}
                  </span>
                  <span class="cs-toast-title">{celebration.title}</span>
                  <span class="cs-toast-next">{props.celebrationTruthGreen}</span>
                  <span class="cs-toast-budget" data-budget-coach>
                    {celebration.budget}
                  </span>
                  <Show when={props.tip} keyed>
                    {(tip) => (
                      <div
                        class="mt-1 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[12px] leading-snug"
                        data-celebrate-tip
                        data-celebrate-tip-mission={tip.missionId}
                      >
                        <div class="font-mono opacity-90" data-celebrate-tip-truth>
                          {tip.truth}
                        </div>
                        <div class="opacity-85" data-celebrate-tip-blurb>
                          {tip.blurb}
                        </div>
                      </div>
                    )}
                  </Show>
                  <Show when={celebration.ghostBest}>
                    <span class="cs-toast-next" data-ghost-best>
                      {celebration.ghostBest}
                    </span>
                  </Show>
                </div>
                <Show when={celebration.nextLabLabel}>
                  <button
                    type="button"
                    class="cs-btn cs-btn--sm w-full"
                    data-clear-next-lab
                    onClick={props.onOpenNextLab}
                  >
                    {celebration.nextLabLabel}
                  </button>
                </Show>
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-celebrate-support-faq
                  onClick={() => props.onOpenSupport("progress")}
                >
                  {props.celebrationSupport}
                </button>
              </div>
            </div>
            <div
              class={`cs-stress-flash${celebration.fanfare === "perfect" ? " cs-stress-flash--perfect" : celebration.fanfare === "streak" ? " cs-stress-flash--streak" : ""}`}
              data-fanfare={celebration.fanfare}
              aria-hidden="true"
            />
          </>
        )}
      </Show>
      <Show when={props.nextUnlock} keyed>
        {(unlock) => (
          <div
            class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-28 z-40 flex justify-center"
            data-next-unlock
          >
            <div
              class="cs-toast pointer-events-auto flex max-w-[min(360px,92vw)] flex-col gap-1"
              role="status"
            >
              <span class="cs-toast-kicker">{unlock.kicker}</span>
              <span class="cs-toast-title">{unlock.title}</span>
              <Show when={props.tip} keyed>
                {(tip) => (
                  <div
                    class="rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
                    data-next-unlock-tip
                    data-next-unlock-tip-mission={tip.missionId}
                  >
                    <div class="font-650 opacity-90" data-next-unlock-tip-goal>
                      {tip.goal}
                    </div>
                    <div class="opacity-85" data-next-unlock-tip-place>
                      {tip.place}
                    </div>
                  </div>
                )}
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-next-unlock-support-faq
                onClick={() => props.onOpenSupport("pathChoice")}
              >
                {unlock.support}
              </button>
            </div>
          </div>
        )}
      </Show>
      <Show when={props.seedRescue} keyed>
        {(rescue) => (
          <div
            class="cs-toast-wrap pointer-events-none absolute inset-x-0 top-24 z-40 flex justify-center"
            data-seed-rescue
          >
            <div
              class="cs-toast pointer-events-auto flex max-w-[min(400px,92vw)] flex-col gap-2"
              role="status"
            >
              <div>
                <span class="cs-toast-kicker">{rescue.kicker}</span>
                <span class="cs-toast-title">{rescue.title}</span>
                <span class="cs-toast-next">{rescue.description}</span>
              </div>
              <div
                class="rounded border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug"
                data-seed-rescue-softlock-tip
                data-first-hour-softlock-tip
              >
                {rescue.softlockTip}
              </div>
              <Show when={props.tip} keyed>
                {(tip) => (
                  <div
                    class="rounded border border-sky-500/20 bg-sky-500/10 px-2 py-1 text-[12px] leading-snug"
                    data-seed-rescue-tip
                    data-seed-rescue-tip-mission={tip.missionId}
                  >
                    <div class="font-650 opacity-90" data-seed-rescue-tip-goal>
                      {tip.goal}
                    </div>
                    <div class="opacity-85" data-seed-rescue-tip-place>
                      {tip.place}
                    </div>
                  </div>
                )}
              </Show>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-seed-rescue-go
                onClick={props.onSeedMission}
              >
                {rescue.action}
              </button>
              <button
                type="button"
                class="cs-btn cs-btn--sm w-full"
                data-seed-rescue-support-faq
                onClick={() => props.onOpenSupport("softlock")}
              >
                {rescue.support}
              </button>
            </div>
          </div>
        )}
      </Show>
    </>
  );
}
