export function InspectorCoordinate(props: {
  label: "X" | "Y";
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label class="cs-fig-xy">
      <span>{props.label}</span>
      <input
        class="cs-fig-input"
        type="number"
        value={Math.round(props.value)}
        aria-label={props.label}
        onChange={(event) => {
          const value = Number(event.currentTarget.value);
          if (Number.isFinite(value)) props.onChange(value);
        }}
      />
    </label>
  );
}
