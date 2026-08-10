import { For, Show } from "solid-js";
import type { BoardTip } from "./BoardProgressToasts";

export interface BoardCoachOverlaysProps {
  primary: { verb: string; label: string; detail: string; support: string } | null;
  tip: BoardTip | null;
  tipSupport: string;
  hierarchy: {
    label: string;
    message: string;
    hint: string;
    fold: string;
    support: string;
    tipBlurb: string;
    tipSupport: string;
  } | null;
  mode: { kind: "stamp" | "wire" | "place"; goal: string; blurb: string; support: string } | null;
  inventory: {
    title: string;
    hint: string;
    support: string;
    modules: readonly { id: string; ref: string; name: string; armed: boolean; title: string }[];
  } | null;
  onPrimary: () => void;
  onFold: () => void;
  onArmModule: (id: string) => void;
  onOpenSupport: (
    topic: "progress" | "testStructure" | "hierarchy" | "factory" | "softlock",
  ) => void;
}

export function BoardCoachOverlays(props: BoardCoachOverlaysProps) {
  return (
    <>
      <Show when={props.primary} keyed>
        {(primary) => (
          <>
            <div class="pointer-events-auto absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-0.5">
              <button
                type="button"
                class="cs-btn cs-btn--sm"
                data-primary-next
                data-primary-next-verb={primary.verb}
                onClick={props.onPrimary}
              >
                {primary.label}
              </button>
              <div
                class="max-w-[min(280px,90vw)] text-center text-[12px] leading-snug text-muted-foreground opacity-90"
                data-primary-next-detail
              >
                {primary.detail}
              </div>
              <button
                type="button"
                class="cs-btn cs-btn--xs mt-0.5"
                data-primary-next-support-faq
                onClick={() => props.onOpenSupport("progress")}
              >
                {primary.support}
              </button>
            </div>
            <Show when={props.tip} keyed>
              {(tip) => (
                <div
                  class="pointer-events-none absolute bottom-14 left-1/2 z-30 max-w-[min(300px,92vw)] -translate-x-1/2 text-center text-[12px] leading-snug text-muted-foreground"
                  data-not-tip-primary
                  data-not-tip-primary-mission={tip.missionId}
                >
                  <div class="font-650 opacity-90" data-not-tip-primary-goal>
                    {tip.goal}
                  </div>
                  <div class="font-mono opacity-80" data-not-tip-primary-truth>
                    {tip.truth}
                  </div>
                  <div class="pointer-events-auto mt-1">
                    <button
                      type="button"
                      class="cs-btn cs-btn--xs mt-1 w-full"
                      data-not-tip-primary-support-faq
                      onClick={() => props.onOpenSupport("testStructure")}
                    >
                      {props.tipSupport}
                    </button>
                  </div>
                </div>
              )}
            </Show>
          </>
        )}
      </Show>
      <Show when={props.hierarchy} keyed>
        {(hierarchy) => (
          <div
            class="pointer-events-auto absolute left-3 top-14 z-30 max-w-xs rounded border border-amber-500/40 bg-background/95 p-2 text-[12px]"
            data-hierarchy-wall
          >
            <div class="font-650">{hierarchy.label}</div>
            <div class="mt-0.5 opacity-90" data-hierarchy-wall-msg>
              {hierarchy.message}
            </div>
            <div class="mt-0.5 text-[12px] opacity-80" data-hierarchy-wall-hint>
              {hierarchy.hint}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mt-1"
              data-hierarchy-fold
              data-stuck-fold
              onClick={props.onFold}
            >
              {hierarchy.fold}
            </button>
            <button
              type="button"
              class="cs-btn cs-btn--ghost cs-btn--xs mt-1 ml-1"
              data-hierarchy-support-faq
              onClick={() => props.onOpenSupport("hierarchy")}
            >
              {hierarchy.support}
            </button>
            <Show when={props.tip} keyed>
              {(tip) => (
                <div
                  class="mt-1 max-w-[220px] rounded border border-amber-500/25 bg-amber-500/10 px-2 py-1 text-[12px] leading-snug"
                  data-hierarchy-tip
                  data-hierarchy-tip-mission={tip.missionId}
                >
                  <div class="font-650 opacity-90" data-hierarchy-tip-goal>
                    {tip.goal}
                  </div>
                  <div class="opacity-85" data-hierarchy-tip-blurb>
                    {hierarchy.tipBlurb}
                  </div>
                  <button
                    type="button"
                    class="cs-btn cs-btn--xs mt-1 w-full"
                    data-hierarchy-tip-support-faq
                    onClick={() => props.onOpenSupport("hierarchy")}
                  >
                    {hierarchy.tipSupport}
                  </button>
                </div>
              )}
            </Show>
          </div>
        )}
      </Show>
      <Show when={props.mode} keyed>
        {(mode) => (
          <div
            class="pointer-events-none absolute left-1/2 top-3 z-30 max-w-[min(22rem,calc(100%-2rem))] -translate-x-1/2"
            data-stamp-mode-banner={mode.kind === "stamp" ? "" : undefined}
            data-wire-mode-banner={mode.kind === "wire" ? "" : undefined}
            data-place-mode-banner={mode.kind === "place" ? "" : undefined}
            role="status"
          >
            <div
              class={
                "rounded-xl border px-3 py-2 text-center shadow-lg backdrop-blur-sm " +
                (mode.kind === "stamp"
                  ? "border-emerald-400/40 bg-emerald-950/90"
                  : mode.kind === "wire"
                    ? "border-sky-400/40 bg-sky-950/90"
                    : "border-violet-400/40 bg-violet-950/90")
              }
            >
              <div
                class="text-[12px] font-700 tracking-wide text-white"
                data-stamp-mode-goal={mode.kind === "stamp" ? "" : undefined}
                data-wire-mode-goal={mode.kind === "wire" ? "" : undefined}
                data-place-mode-goal={mode.kind === "place" ? "" : undefined}
              >
                {mode.goal}
              </div>
              <div class="mt-0.5 text-[12px] leading-snug text-white/90">{mode.blurb}</div>
              <div class="pointer-events-auto mt-1.5">
                <button
                  type="button"
                  class="cs-btn cs-btn--sm w-full"
                  data-stamp-mode-support-faq={mode.kind === "stamp" ? "" : undefined}
                  data-wire-mode-support-faq={mode.kind === "wire" ? "" : undefined}
                  data-place-mode-support-faq={mode.kind === "place" ? "" : undefined}
                  onClick={() =>
                    props.onOpenSupport(mode.kind === "stamp" ? "factory" : "softlock")
                  }
                >
                  {mode.support}
                </button>
              </div>
            </div>
          </div>
        )}
      </Show>
      <Show when={props.inventory} keyed>
        {(inventory) => (
          <div
            class="pointer-events-auto absolute bottom-28 right-3 z-30 max-w-[min(16.5rem,calc(100%-1.5rem))]"
            data-foundry-inventory-panel
            data-foundry-inventory
          >
            <div class="mb-0.5 text-[12px] font-650 opacity-95" data-foundry-inv-title>
              {inventory.title}
            </div>
            <div class="mb-1 text-[12px] leading-snug opacity-75" data-foundry-inv-hint>
              {inventory.hint}
            </div>
            <button
              type="button"
              class="cs-btn cs-btn--xs mb-1 w-full"
              data-foundry-inv-support-faq
              onClick={() => props.onOpenSupport("factory")}
            >
              {inventory.support}
            </button>
            <div class="flex flex-wrap gap-1">
              <For each={inventory.modules}>
                {(module) => (
                  <button
                    type="button"
                    class={"cs-chip cs-chip--xs" + (module.armed ? " is-armed" : "")}
                    data-foundry-module={module.id}
                    data-foundry-module-ref={module.ref}
                    data-foundry-stamp-chip
                    data-stamp-armed={module.armed ? "1" : "0"}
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
    </>
  );
}
