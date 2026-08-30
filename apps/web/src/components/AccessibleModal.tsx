import type { JSX } from "solid-js";
import { Show, createEffect, onCleanup } from "solid-js";
import { Portal } from "solid-js/web";

type AccessibleModalProps = Readonly<{
  open: boolean;
  label: string;
  onDismiss: () => void;
  inertTarget?: () => HTMLElement | null | undefined;
  restoreFocus?: () => HTMLElement | null | undefined;
  overlayClass?: string;
  dialogClass?: string;
  children: JSX.Element;
}>;

const FOCUSABLE = [
  "button:not([disabled])",
  "a[href]",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function focusableElements(dialog: HTMLElement): HTMLElement[] {
  return [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (element) => !element.hidden && !element.closest("[hidden]") && element.ariaHidden !== "true",
  );
}

/** Focus-contained modal with explicit inerting and deterministic focus restoration. */
export function AccessibleModal(props: AccessibleModalProps) {
  let dialog: HTMLDivElement | undefined;

  createEffect(() => {
    if (!props.open) return;
    const returnFocus =
      document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement
        : null;
    const inertTarget = props.inertTarget?.() ?? null;
    const wasInert = inertTarget?.inert ?? false;
    const previousAriaHidden = inertTarget?.getAttribute("aria-hidden") ?? null;
    if (inertTarget) {
      inertTarget.inert = true;
      inertTarget.setAttribute("aria-hidden", "true");
    }

    const focusFirst = () => {
      if (!props.open || !dialog) return;
      (focusableElements(dialog)[0] ?? dialog).focus({ preventScroll: true });
    };
    queueMicrotask(focusFirst);

    const onKeyDown = (event: KeyboardEvent) => {
      if (!dialog) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        props.onDismiss();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = focusableElements(dialog);
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus({ preventScroll: true });
        return;
      }
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      } else if (!dialog.contains(document.activeElement)) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKeyDown, true);

    onCleanup(() => {
      document.removeEventListener("keydown", onKeyDown, true);
      if (inertTarget) {
        inertTarget.inert = wasInert;
        if (previousAriaHidden === null) inertTarget.removeAttribute("aria-hidden");
        else inertTarget.setAttribute("aria-hidden", previousAriaHidden);
      }
      queueMicrotask(() => {
        const target = props.restoreFocus?.() ?? returnFocus;
        if (target?.isConnected) target.focus({ preventScroll: true });
      });
    });
  });

  return (
    <Show when={props.open}>
      <Portal>
        <div class={props.overlayClass} data-modal-overlay>
          <div
            ref={dialog}
            class={props.dialogClass}
            data-accessible-modal
            role="dialog"
            aria-modal="true"
            aria-label={props.label}
            tabindex="-1"
          >
            {props.children}
          </div>
        </div>
      </Portal>
    </Show>
  );
}
