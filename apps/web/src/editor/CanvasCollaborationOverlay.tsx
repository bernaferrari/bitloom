import { For, Show } from "solid-js";

export interface CanvasCollaborationOverlayProps {
  peers: readonly {
    id: number;
    name: string;
    color: string;
    tool: string | null;
    left: string;
    top: string;
  }[];
  threads: readonly { id: string; label: string; replyCount: number; left: string; top: string }[];
  onOpenThread: (id: string) => void;
}

export function CanvasCollaborationOverlay(props: CanvasCollaborationOverlayProps) {
  return (
    <>
      <For each={props.peers}>
        {(peer) => (
          <div
            class="cs-peer-cursor pointer-events-none absolute z-[6]"
            style={{ left: peer.left, top: peer.top, "--peer": peer.color }}
          >
            <svg
              class="cs-peer-arrow"
              width="14"
              height="18"
              viewBox="0 0 14 18"
              aria-hidden="true"
            >
              <path
                d="M1 1l11 7.2-5.2 1.3L5.5 16 1 1z"
                fill="var(--peer)"
                stroke="white"
                stroke-width="1.2"
                stroke-linejoin="round"
              />
            </svg>
            <div class="cs-peer-label">
              <span class="cs-peer-name">{peer.name}</span>
              <Show when={peer.tool}>
                <span class="cs-peer-tool">{peer.tool}</span>
              </Show>
            </div>
          </div>
        )}
      </For>
      <For each={props.threads}>
        {(thread) => (
          <button
            type="button"
            class="absolute z-[7] grid size-[22px] -translate-x-1/2 -translate-y-full place-items-center rounded-[999px_999px_999px_4px] border-2 bg-popover font-mono text-[11px] font-bold shadow-lg"
            style={{ left: thread.left, top: thread.top, "border-color": "#6c8cff" }}
            aria-label={thread.label}
            onClick={(event) => {
              event.stopPropagation();
              props.onOpenThread(thread.id);
            }}
          >
            {thread.replyCount}
          </button>
        )}
      </For>
    </>
  );
}
