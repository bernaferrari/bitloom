import { For } from "solid-js";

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
            class="cs-peer-cursor pointer-events-none absolute"
            style={{ "--peer-left": peer.left, "--peer-top": peer.top, "--peer-color": peer.color }}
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
                fill="var(--peer-color)"
                stroke="currentColor"
                stroke-width="1.2"
                stroke-linejoin="round"
              />
            </svg>
            <div class="cs-peer-label">
              <span class="cs-peer-name">{peer.name}</span>
            </div>
          </div>
        )}
      </For>
      <For each={props.threads}>
        {(thread) => (
          <button
            type="button"
            class="cs-collaboration-thread absolute grid size-10 -translate-x-1/2 -translate-y-full place-items-center rounded-full border bg-popover font-mono text-xs font-semibold shadow-sm"
            style={{ "--thread-left": thread.left, "--thread-top": thread.top }}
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
