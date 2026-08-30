import type { PackedLogicValue } from "@signal-foundry/core";
import { createEffect, createSignal, untrack } from "solid-js";
import { uiText as t, type LocaleId } from "../lib/i18n";
import { formatPackedInputValue, parsePackedInputValue } from "./simulation/packedInputValue";

type PackedInputControlProps = Readonly<{
  locale: LocaleId;
  value: PackedLogicValue;
  onChange: (value: PackedLogicValue) => void;
}>;

export function PackedInputControl(props: PackedInputControlProps) {
  let input: HTMLInputElement | undefined;
  const [draft, setDraft] = createSignal(formatPackedInputValue(props.value));
  const [error, setError] = createSignal("");
  const [dirty, setDirty] = createSignal(false);

  createEffect(() => {
    const next = formatPackedInputValue(props.value);
    if (!untrack(dirty) || typeof document === "undefined" || document.activeElement !== input) {
      setDraft(next);
      setDirty(false);
    }
  });

  const commit = () => {
    if (!dirty()) {
      setDraft(formatPackedInputValue(props.value));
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
      <label class="mb-1 block text-[12px] font-medium" for="packed-input-value">
        {t("packedInput.label", props.locale)}
      </label>
      <input
        ref={input}
        id="packed-input-value"
        class="cs-fig-input w-full font-mono"
        value={draft()}
        aria-invalid={!!error()}
        aria-describedby="packed-input-bits packed-input-error"
        onInput={(event) => {
          setDraft(event.currentTarget.value);
          setDirty(true);
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          }
        }}
      />
      <div
        id="packed-input-bits"
        class="mt-1 break-all font-mono text-[12px] text-muted-foreground"
      >
        {props.value.bits.join("")}
      </div>
      <div
        id="packed-input-error"
        class="mt-1 min-h-4 text-[12px] text-destructive"
        role={error() ? "alert" : undefined}
      >
        {error()}
      </div>
    </div>
  );
}
