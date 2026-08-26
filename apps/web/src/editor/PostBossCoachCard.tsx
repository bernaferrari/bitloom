import { Show } from "solid-js";

export { postBossCoachStage, shouldShowPostBossCoach } from "./postBossCoachModel";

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
