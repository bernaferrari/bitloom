import { createEffect, onCleanup, type Accessor, type JSX } from "solid-js";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "details > summary",
  "[contenteditable='true']",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

const dialogRestoreTargets = new WeakMap<HTMLElement, HTMLElement | null>();
let pendingDialogRestoreTarget: HTMLElement | null = null;
let pendingDialogRestoreToken = 0;

function canReceiveFocus(element: HTMLElement) {
  const closedDetails = element.closest("details:not([open])");
  if (closedDetails && element !== closedDetails.querySelector<HTMLElement>(":scope > summary"))
    return false;
  return (
    !element.classList.contains("hidden") &&
    !element.closest("[hidden], [inert], [aria-hidden='true']")
  );
}

function focusableElements(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(canReceiveFocus);
}

function focusWithoutScrolling(element: HTMLElement | null | undefined) {
  if (!element?.isConnected) return;
  element.focus({ preventScroll: true });
}

function restoreTargetFor(element: Element | null) {
  if (!(element instanceof HTMLElement) || element === document.body) return null;
  const owningMenu = element.closest<HTMLElement>("[role='menu']");
  const menuTrigger = owningMenu?.previousElementSibling;
  if (menuTrigger instanceof HTMLElement) return menuTrigger;
  const owningDialog = element.closest<HTMLElement>("[role='dialog']");
  return owningDialog && dialogRestoreTargets.has(owningDialog)
    ? (dialogRestoreTargets.get(owningDialog) ?? null)
    : element;
}

type DialogFocusOwnerOptions = {
  open: Accessor<boolean>;
  container: Accessor<HTMLElement | undefined>;
  onEscape: () => void;
  initialFocus?: Accessor<HTMLElement | null | undefined>;
};

export function createDialogFocusOwner(options: DialogFocusOwnerOptions) {
  let wasOpen = false;
  let restoreTarget: HTMLElement | null = null;

  const restore = () => {
    const target = restoreTarget;
    restoreTarget = null;
    const token = ++pendingDialogRestoreToken;
    pendingDialogRestoreTarget = target;
    queueMicrotask(() => {
      focusWithoutScrolling(target);
      if (pendingDialogRestoreToken === token) pendingDialogRestoreTarget = null;
    });
  };

  createEffect(() => {
    const open = options.open();
    if (open === wasOpen) return;
    wasOpen = open;
    if (open) {
      restoreTarget = restoreTargetFor(document.activeElement) ?? pendingDialogRestoreTarget;
      pendingDialogRestoreTarget = null;
      pendingDialogRestoreToken += 1;
      queueMicrotask(() => {
        if (!options.open()) return;
        const container = options.container();
        if (!container) return;
        dialogRestoreTargets.set(container, restoreTarget);
        focusWithoutScrolling(
          options.initialFocus?.() ?? focusableElements(container)[0] ?? container,
        );
      });
      return;
    }
    restore();
  });

  onCleanup(() => {
    if (wasOpen) restore();
  });

  const onKeyDown: JSX.EventHandler<HTMLElement, KeyboardEvent> = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      options.onEscape();
      return;
    }
    if (event.key !== "Tab") return;

    const container = options.container();
    if (!container) return;
    const items = focusableElements(container);
    if (items.length === 0) {
      event.preventDefault();
      focusWithoutScrolling(container);
      return;
    }

    const activeIndex = items.indexOf(document.activeElement as HTMLElement);
    if (event.shiftKey && activeIndex <= 0) {
      event.preventDefault();
      focusWithoutScrolling(items.at(-1));
    } else if (!event.shiftKey && activeIndex === items.length - 1) {
      event.preventDefault();
      focusWithoutScrolling(items[0]);
    } else if (activeIndex === -1) {
      event.preventDefault();
      focusWithoutScrolling(event.shiftKey ? items.at(-1) : items[0]);
    }
  };

  return { onKeyDown };
}

type MenuFocusOwnerOptions = {
  open: Accessor<boolean>;
  menu: Accessor<HTMLElement | undefined>;
  trigger?: Accessor<HTMLElement | undefined>;
  restoreFocus?: boolean;
  onClose: () => void;
};

function menuItems(menu: HTMLElement) {
  return [...menu.querySelectorAll<HTMLElement>("[role='menuitem']:not([disabled])")].filter(
    canReceiveFocus,
  );
}

function focusMenuItem(menu: HTMLElement, index: number) {
  const items = menuItems(menu);
  if (items.length === 0) return;
  const nextIndex = (index + items.length) % items.length;
  items.forEach((item, itemIndex) => (item.tabIndex = itemIndex === nextIndex ? 0 : -1));
  focusWithoutScrolling(items[nextIndex]);
}

export function createMenuFocusOwner(options: MenuFocusOwnerOptions) {
  let wasOpen = false;
  let triggerAtOpen: HTMLElement | null = null;

  const trigger = () =>
    options.trigger
      ? options.trigger()
      : (options.menu()?.previousElementSibling as HTMLElement | undefined);
  const restoreIfFocusWasLost = () => {
    if (options.restoreFocus === false) return;
    const menu = options.menu();
    const current = document.activeElement;
    queueMicrotask(() => {
      const nextCurrent = document.activeElement;
      if (
        nextCurrent === document.body ||
        nextCurrent == null ||
        (current instanceof Node && menu?.contains(current) && nextCurrent === current)
      ) {
        focusWithoutScrolling(triggerAtOpen ?? trigger());
      }
    });
  };

  createEffect(() => {
    const open = options.open();
    if (open === wasOpen) return;
    wasOpen = open;
    if (open) {
      triggerAtOpen = restoreTargetFor(document.activeElement) ?? trigger() ?? null;
      queueMicrotask(() => {
        if (!options.open()) return;
        const menu = options.menu();
        if (menu) focusMenuItem(menu, 0);
      });
      return;
    }
    restoreIfFocusWasLost();
  });

  const onPointerDown = (event: PointerEvent) => {
    if (!options.open()) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (options.menu()?.contains(target) || trigger()?.contains(target)) return;
    options.onClose();
  };
  document.addEventListener("pointerdown", onPointerDown, true);
  onCleanup(() => document.removeEventListener("pointerdown", onPointerDown, true));

  const onKeyDown: JSX.EventHandler<HTMLElement, KeyboardEvent> = (event) => {
    const menu = options.menu();
    if (!menu) return;
    const items = menuItems(menu);
    const index = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") nextIndex = index < 0 ? 0 : index + 1;
    else if (event.key === "ArrowUp") nextIndex = index < 0 ? items.length - 1 : index - 1;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;
    else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      options.onClose();
      if (options.restoreFocus !== false) {
        queueMicrotask(() => focusWithoutScrolling(triggerAtOpen ?? trigger()));
      }
      return;
    } else if (event.key === "Tab") {
      options.onClose();
      return;
    } else {
      return;
    }
    event.preventDefault();
    if (nextIndex != null) focusMenuItem(menu, nextIndex);
  };

  return { onKeyDown };
}
