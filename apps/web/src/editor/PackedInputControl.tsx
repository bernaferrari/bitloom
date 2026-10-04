import type { PackedLogicValue } from "@signal-foundry/core";
import { createEffect, createSignal, createUniqueId, untrack } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { formatPackedInputValue, parsePackedInputValue } from "./simulation/packedInputValue";

type PackedInputControlProps = Readonly<{
  locale: LocaleId;
  value: PackedLogicValue;
  onChange: (value: PackedLogicValue) => void;
  readOnly?: boolean;
  ownerId?: string;
}>;

export function PackedInputControl(props: PackedInputControlProps) {
  const id = createUniqueId();
  let input: HTMLInputElement | undefined;
  let ownerId = props.ownerId;
  let width = props.value.width;
  const [draft, setDraft] = createSignal(formatPackedInputValue(props.value));
  const [error, setError] = createSignal("");
  const [dirty, setDirty] = createSignal(false);

  createEffect(() => {
    const next = formatPackedInputValue(props.value);
    if (
      ownerId !== props.ownerId ||
      width !== props.value.width ||
      props.readOnly ||
      !untrack(dirty) ||
      typeof document === "undefined" ||
      document.activeElement !== input
    ) {
      ownerId = props.ownerId;
      width = props.value.width;
      setDraft(next);
      setDirty(false);
      setError("");
    }
  });

  const commit = () => {
    if (props.readOnly || !dirty()) {
      setDraft(formatPackedInputValue(props.value));
      setDirty(false);
      setError("");
      return;
    }
    const result = parsePackedInputValue(draft(), props.value.width);
    if (!result.ok) {
      setError(t(`packedInput.${result.reason}`, props.locale));
      return;
    }
    setError("");
    setDraft(formatPackedInputValue(result.value));
    setDirty(false);
    props.onChange(result.value);
  };

  return (
    <div class="px-3 pb-3" data-packed-input-control>
      <label class="mb-1 block text-xs font-medium" for={`${id}-value`}>
        {t("packedInput.label", props.locale)}
      </label>
      <input
        ref={(element) => {
          input = element;
        }}
        id={`${id}-value`}
        class="cs-fig-input w-full font-mono"
        value={draft()}
        readOnly={props.readOnly}
        autocomplete="off"
        spellcheck={false}
        aria-invalid={!!error()}
        aria-describedby={`${id}-bits ${id}-error`}
        onInput={(event) => {
          if (props.readOnly) return;
          setDraft(event.currentTarget.value);
          setDirty(true);
          if (error()) {
            const result = parsePackedInputValue(draft(), props.value.width);
            setError(result.ok ? "" : t(`packedInput.${result.reason}`, props.locale));
          }
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();
            commit();
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            setDirty(false);
            setError("");
            setDraft(formatPackedInputValue(props.value));
            event.currentTarget.value = draft();
            event.currentTarget.blur();
          }
        }}
      />
      <div id={`${id}-bits`} class="mt-1 break-all font-mono text-xs text-muted-foreground">
        {props.value.bits.join("")}
      </div>
      <div
        id={`${id}-error`}
        class="mt-1 min-h-4 text-xs text-destructive"
        role={error() ? "alert" : undefined}
      >
        {error()}
      </div>
    </div>
  );
}
