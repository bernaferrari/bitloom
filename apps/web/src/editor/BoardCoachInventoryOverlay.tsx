import { For, Show } from "solid-js";
import { BoardOverlayRegion } from "./BoardOverlayRegion";
import { boardModuleChipClass, boardStampArmedAttr } from "./boardCoachOverlaysModel";
import type { BoardCoachOverlaysProps } from "./BoardCoachOverlays";

export function BoardCoachInventoryOverlay(props: BoardCoachOverlaysProps) {
  return (
    <BoardOverlayRegion slot="coach-right">
      <div class="cs-board-overlay-stack cs-board-overlay-stack--coach">
        <Show when={props.inventory} keyed>
          {(inventory) => (
            <div
              class="cs-board-inventory"
              data-foundry-inventory-panel
              data-foundry-inventory
              data-overlay-item="inventory"
            >
              <div class="cs-board-inventory__title" data-foundry-inv-title>
                {inventory.title}
              </div>
              <div class="cs-board-inventory__hint" data-foundry-inv-hint>
                {inventory.hint}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs"
                data-foundry-inv-support-faq
                onClick={() => props.onOpenSupport("factory")}
              >
                {inventory.support}
              </button>
              <div class="cs-board-inventory__modules">
                <For each={inventory.modules}>
                  {(module) => (
                    <button
                      type="button"
                      class={boardModuleChipClass(module.armed)}
                      data-foundry-module={module.id}
                      data-foundry-module-ref={module.ref}
                      data-foundry-stamp-chip
                      data-stamp-armed={boardStampArmedAttr(module.armed)}
                      title={module.title}
                      onClick={() => props.onArmModule(module.id)}
                    >
                      {module.name}
                    </button>
                  )}
                </For>
              </div>
            </div>
          )}
        </Show>
        <Show when={props.primary} keyed>
          {(primary) => (
            <div class="cs-board-primary-action" data-overlay-item="primary">
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-primary-next
                data-primary-next-verb={primary.verb}
                title={primary.detail}
                onClick={props.onPrimary}
              >
                {primary.label}
                <span class="sr-only" data-primary-next-detail>
                  {primary.detail}
                </span>
              </button>
              <Show when={props.tip} keyed>
                {(tip) => (
                  <div
                    class="sr-only"
                    data-not-tip-primary
                    data-not-tip-primary-mission={tip.missionId}
                  >
                    <div data-not-tip-primary-goal>{tip.goal}</div>
                    <div data-not-tip-primary-truth>{tip.truth}</div>
                  </div>
                )}
              </Show>
            </div>
          )}
        </Show>
      </div>
    </BoardOverlayRegion>
  );
}
