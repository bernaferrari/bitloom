import type { JSX } from "solid-js";

export type ShellState = "normal" | "empty" | "loading" | "error" | "offline" | "permission";

export type StatePanelProps = {
  state: ShellState;
  title: string;
  description?: string | undefined;
  action?: JSX.Element | undefined;
};

const COPY: Record<Exclude<ShellState, "normal">, { title: string; description: string }> = {
  empty: {
    title: "Nothing here yet",
    description: "Create a project or circuit to get started.",
  },
  loading: {
    title: "Loading",
    description: "Preparing your workspace…",
  },
  error: {
    title: "Something went wrong",
    description: "We could not complete that action.",
  },
  offline: {
    title: "You are offline",
    description: "Changes will sync when the connection returns.",
  },
  permission: {
    title: "View only",
    description: "You do not have permission to edit this project.",
  },
};

export function StatePanel(props: StatePanelProps) {
  if (props.state === "normal") {
    return null;
  }

  const fallback = COPY[props.state];
  return (
    <div class="cs-panel" role="status" data-state={props.state} style={{ padding: "1.5rem" }}>
      <h2 style={{ margin: "0 0 0.35rem", "font-size": "1.1rem" }}>
        {props.title || fallback.title}
      </h2>
      <p class="cs-muted" style={{ margin: "0 0 1rem" }}>
        {props.description ?? fallback.description}
      </p>
      {props.action}
    </div>
  );
}
