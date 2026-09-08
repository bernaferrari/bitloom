import { Show } from "solid-js";

/** Read only measured Q signals; unknown bits never become an invented number. */
export function SequentialOutputReadout(props: { values?: Record<string, string> | undefined }) {
  const outputs = () =>
    Object.entries(props.values ?? {})
      .filter(([name]) => /^Q\d*$/.test(name))
      .sort(([a], [b]) => Number(b.slice(1) || 0) - Number(a.slice(1) || 0));
  const bits = () =>
    outputs()
      .map(([, value]) => (value === "0" || value === "1" ? value : "X"))
      .join("");
  const decimal = () => {
    const names = outputs().map(([name]) => name);
    const complete =
      (names.length === 1 && names[0] === "Q") ||
      names.every((name, index) => name === `Q${names.length - index - 1}`);
    return complete && /^[01]+$/.test(bits()) ? BigInt(`0b${bits()}`).toString() : "—";
  };
  return (
    <Show when={outputs().length}>
      <div class="mb-3 rounded border border-border/50 p-2 font-mono" data-sequential-output>
        <div class="text-[12px] text-muted-foreground">
          {outputs()
            .map(([name]) => name)
            .join(" ")}
        </div>
        <div class="flex items-baseline justify-between gap-3">
          <span class="text-lg tracking-widest" data-sequential-output-bits>
            {bits()}
          </span>
          <span class="text-2xl tabular-nums" data-sequential-output-decimal>
            {decimal()}
          </span>
        </div>
      </div>
    </Show>
  );
}
