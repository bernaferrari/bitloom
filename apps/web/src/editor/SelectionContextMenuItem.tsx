import { Show, type JSX } from "solid-js";

export function SelectionContextMenuItem(props: {
  icon: JSX.Element;
  label: string;
  shortcut?: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      class="cs-selection-menu-item"
      classList={{ "is-danger": props.danger }}
      role="menuitem"
      onClick={props.onClick}
    >
      <span class="cs-selection-menu-icon" aria-hidden="true">
        {props.icon}
      </span>
      <span>{props.label}</span>
      <Show when={props.shortcut}>
        <kbd>{props.shortcut}</kbd>
      </Show>
    </button>
  );
}
