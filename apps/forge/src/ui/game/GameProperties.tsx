import { useId, useLayoutEffect, useRef, useState } from "react";
import { editor } from "../../state/editor";
import { useStore } from "../../state/store";
import { Inspector } from "../Inspector";
import { I } from "../icons";
import { useT } from "../useT";
import { InspectorNavigationContext } from "../inspectorNavigation";
import "./gameProperties.css";

/** Selecting a part reveals its ports; inspecting it is a separate, deliberate action. */
export function GameProperties() {
  const t = useT();
  const projectId = useStore(editor, (s) => s.project.id);
  const active = useStore(editor, (s) => s.active);
  const selection = useStore(editor, (s) => s.selection);
  const context = JSON.stringify([projectId, active, selection]);
  const [openedContext, setOpenedContext] = useState<string | null>(null);
  const open = selection.length > 0 && openedContext === context;
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const panelId = useId();
  const headingId = useId();

  // Document edits keep the same project identity, so typing a property does not close its editor.
  // A different design, circuit or external selection cannot inherit an open panel. Connection
  // navigation explicitly advances the open context before changing selection, keeping one session.
  useLayoutEffect(() => {
    restoreFocus.current = false;
    setOpenedContext((current) => current === context ? current : null);
  }, [context]);
  const navigateWithinInspector = (partId: string) => {
    const latest = editor.get();
    if (!open || JSON.stringify([latest.project.id, latest.active, latest.selection]) !== context ||
      !latest.project.circuits[latest.active]?.parts.some((part) => part.id === partId)) return false;
    setOpenedContext(JSON.stringify([projectId, active, [partId]]));
    editor.set({ selection: [partId] });
    return true;
  };
  const close = () => {
    restoreFocus.current = true;
    setOpenedContext(null);
  };
  useLayoutEffect(() => {
    if (!open) return;
    closeButton.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => {
      if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229
      )
        return;
      // Nested modal dialogs and input fields retain their own Escape/cancel behavior.
      if ((event.target as Element | null)?.closest?.("dialog[open], [aria-modal='true']")) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("keydown", escape);
      if (restoreFocus.current && trigger.current?.isConnected)
        trigger.current.focus({ preventScroll: true });
      restoreFocus.current = false;
    };
  }, [open]);

  if (!selection.length) return null;
  return (
    <>
      <button
        type="button"
        ref={trigger}
        className="cs-game-properties-trigger"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={open ? panelId : undefined}
        onClick={() => {
          if (open) close();
          else setOpenedContext(context);
        }}
      >
        <I.panel size={16} aria-hidden="true" />
        {t("selection.properties")}
      </button>
      {open && (
        <section
          id={panelId}
          className="gm-inspector cs-game-properties-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby={headingId}
        >
          <header className="cs-game-properties-header">
            <h2 id={headingId}>{t("selection.properties")}</h2>
            <button
              type="button"
              ref={closeButton}
              className="cs-game-properties-close"
              aria-label={t("gm.close")}
              onClick={close}
            >
              <I.x size={18} aria-hidden="true" />
            </button>
          </header>
          <InspectorNavigationContext.Provider value={navigateWithinInspector}>
            <Inspector />
          </InspectorNavigationContext.Provider>
        </section>
      )}
    </>
  );
}
