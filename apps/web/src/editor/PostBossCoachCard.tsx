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
      <div class="cs-next-action-wrap" data-postboss-coach>
        <div class="cs-next-action" role="status">
          <div class="cs-next-action__copy">
            <span class="cs-toast-kicker">{props.kicker}</span>
            <span class="cs-toast-title">{props.title}</span>
          </div>
          <button
            type="button"
            class="cs-btn cs-btn--secondary cs-btn--sm cs-next-action__button"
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
