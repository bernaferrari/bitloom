import { useLayoutEffect, useRef } from "react";

const openDialogs = new Set<HTMLDialogElement>();
let sessionOpener: HTMLElement | null = null;
const focusableSelector =
  "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

function focusableWithin(dialog: HTMLDialogElement): HTMLElement[] {
  return [...dialog.querySelectorAll<HTMLElement>(focusableSelector)].filter((element) => {
    if (element.closest("[hidden], [inert]")) return false;
    const style = getComputedStyle(element);
    return style.display !== "none" && style.visibility !== "hidden";
  });
}

/**
 * A text field never gets the keyboard back when a dialog closes unless it really opened the dialog:
 * otherwise a sheet opened by a shortcut or a click (Safari leaves focus where it was on button
 * clicks) would hand focus back to a name field, and the next shortcut keys would be typed into it.
 */
function isTextEntry(element: Element | null): boolean {
  if (!(element instanceof HTMLElement)) return false;
  if (element.isContentEditable || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) return true;
  return element instanceof HTMLInputElement && !["button", "checkbox", "radio", "range", "color", "file", "submit", "reset", "image"].includes(element.type);
}

/** Capture a durable trigger before a temporary menu item unmounts. */
export function rememberModalOpener(element: HTMLElement | null) {
  if (!openDialogs.size && element?.isConnected) sessionOpener = element;
}

/** Native modality with keyboard focus and one opener preserved across successive dialogs. */
export function useModalDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    if (!sessionOpener) {
      const active = document.activeElement;
      if (isTextEntry(active)) (active as HTMLElement).blur();
      else sessionOpener = active instanceof HTMLElement ? active : null;
    }
    openDialogs.add(dialog);
    const isTop = () => [...openDialogs].at(-1) === dialog;
    const touch =
      typeof matchMedia === "function" && matchMedia("(hover: none) and (pointer: coarse)").matches;
    const keyboardOpening = document.activeElement instanceof HTMLElement && document.activeElement.matches(":focus-visible");
    const preferred = () =>
      touch && !keyboardOpening
        ? dialog
        : (dialog.querySelector<HTMLElement>("[data-modal-autofocus]") ??
          focusableWithin(dialog)[0] ??
          dialog);
    // Touch taps keep the shell focused; an attached keyboard follows the normal autofocus path.
    dialog.setAttribute("autofocus", "");
    if (!dialog.open) dialog.showModal();
    dialog.removeAttribute("autofocus");
    preferred().focus();

    const key = (event: KeyboardEvent) => {
      if (!isTop() || event.isComposing || event.keyCode === 229) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close.current();
      } else if (event.key === "Tab") {
        const items = focusableWithin(dialog);
        const first = items[0];
        const last = items.at(-1);
        if (!first || !last) {
          event.preventDefault();
          dialog.focus();
        } else if (
          event.shiftKey &&
          (document.activeElement === first || document.activeElement === dialog)
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last || document.activeElement === dialog)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const focus = (event: FocusEvent) => {
      if (isTop() && !dialog.contains(event.target as Node)) preferred().focus();
    };
    const cancel = (event: Event) => {
      event.preventDefault();
      close.current();
    };
    document.addEventListener("keydown", key, { capture: true });
    document.addEventListener("focusin", focus);
    dialog.addEventListener("cancel", cancel);
    return () => {
      openDialogs.delete(dialog);
      document.removeEventListener("keydown", key, { capture: true });
      document.removeEventListener("focusin", focus);
      dialog.removeEventListener("cancel", cancel);
      if (dialog.open) dialog.close();
      queueMicrotask(() => {
        if (openDialogs.size) return;
        const opener = sessionOpener;
        sessionOpener = null;
        if (opener?.isConnected) opener.focus({ preventScroll: true });
      });
    };
  }, [open]);
  return ref;
}
