import { createInspectorFieldDraft } from "./inspectorFieldDraft";

export function InspectorCoordinate(props: {
  label: "X" | "Y";
  value: number;
  onChange: (value: number) => void;
  accessibleLabel?: string;
  disabled?: boolean;
  ownerId?: string;
}) {
  const draft = createInspectorFieldDraft({
    owner: () => props.ownerId ?? props.label,
    value: () => String(props.value),
    disabled: () => !!props.disabled,
    normalize: (value) =>
      value.trim() && Number.isFinite(Number(value)) ? String(Number(value)) : null,
    onCommit: (value) => props.onChange(Number(value)),
  });
  return (
    <label class="cs-fig-xy min-h-10">
      <span>{props.label}</span>
      <input
        class="cs-fig-input min-h-10 tabular-nums"
        type="number"
        step="any"
        value={draft.value()}
        disabled={props.disabled}
        aria-label={props.accessibleLabel ?? props.label}
        data-coordinate={props.label}
        onInput={(event) => draft.edit(event.currentTarget.value)}
        onChange={(event) => {
          if (event.currentTarget.value !== draft.value()) draft.edit(event.currentTarget.value);
          draft.commit();
          event.currentTarget.value = draft.value();
        }}
        onBlur={draft.commit}
        onKeyDown={(event) => {
          if (event.key !== "Escape" && event.key !== "Enter") return;
          event.preventDefault();
          event.stopPropagation();
          if (event.key === "Escape") draft.cancel();
          else draft.commit();
          event.currentTarget.value = draft.value();
          event.currentTarget.blur();
        }}
      />
    </label>
  );
}
