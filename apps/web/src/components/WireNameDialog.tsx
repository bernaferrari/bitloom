import { createEffect, on, Show } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";

type WireNameDialogProps = {
  open: boolean;
  locale: LocaleId;
  initialName: string;
  onCancel: () => void;
  onSave: (name: string) => void;
};

export function WireNameDialog(props: WireNameDialogProps) {
  let input: HTMLInputElement | undefined;
  createEffect(
    on(
      () => props.open,
      (open) => {
        if (open)
          queueMicrotask(() => {
            input?.focus({ preventScroll: true });
            input?.select();
          });
      },
    ),
  );

  return (
    <Show when={props.open}>
      <div
        class="cs-command-backdrop"
        role="presentation"
        onMouseDown={(event) => event.target === event.currentTarget && props.onCancel()}
      >
        <form
          class="cs-wire-name-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wire-name-title"
          onSubmit={(event) => {
            event.preventDefault();
            props.onSave(input?.value.trim() ?? "");
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              props.onCancel();
            } else if (event.key === "Tab") {
              const focusable = [
                ...event.currentTarget.querySelectorAll<HTMLElement>(
                  "input,button:not([disabled])",
                ),
              ];
              const current = focusable.indexOf(document.activeElement as HTMLElement);
              if (event.shiftKey && current <= 0) {
                event.preventDefault();
                focusable.at(-1)?.focus();
              } else if (!event.shiftKey && current === focusable.length - 1) {
                event.preventDefault();
                focusable[0]?.focus();
              }
            }
          }}
        >
          <label id="wire-name-title" for="wire-name-input">
            {t("wire.nameTitle", props.locale)}
          </label>
          <input
            id="wire-name-input"
            ref={input}
            value={props.initialName}
            autocomplete="off"
            spellcheck={false}
          />
          <div class="cs-wire-name-actions">
            <button type="button" onClick={props.onCancel}>
              {t("wire.nameCancel", props.locale)}
            </button>
            <button type="submit" class="is-primary">
              {t("wire.nameSave", props.locale)}
            </button>
          </div>
        </form>
      </div>
    </Show>
  );
}
