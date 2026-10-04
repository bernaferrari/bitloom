import { createEffect, createSignal, untrack } from "solid-js";

/** Inline property edits commit as one operation and belong to one selected part. */
export function createInspectorFieldDraft(options: {
  owner: () => string;
  value: () => string;
  disabled: () => boolean;
  onCommit: (value: string) => void;
  normalize?: (value: string) => string | null;
}) {
  let owner = options.owner();
  const [value, setValue] = createSignal(options.value());
  const [dirty, setDirty] = createSignal(false);
  const cancel = () => {
    owner = options.owner();
    setDirty(false);
    setValue(options.value());
  };
  createEffect(() => {
    const nextOwner = options.owner();
    const nextValue = options.value();
    if (nextOwner !== owner || options.disabled() || !untrack(dirty)) {
      owner = nextOwner;
      setDirty(false);
      setValue(nextValue);
    }
  });
  return {
    value,
    cancel,
    edit: (next: string) => {
      if (options.disabled()) return;
      setDirty(true);
      setValue(next);
    },
    commit: () => {
      if (!dirty() || options.disabled() || owner !== options.owner()) return cancel();
      const next = options.normalize ? options.normalize(value()) : value();
      if (next === null) return cancel();
      setDirty(false);
      setValue(next);
      if (next !== options.value()) options.onCommit(next);
    },
  };
}
