import { Show } from "solid-js";
import type { LocaleId } from "../lib/i18n";

/** Read only measured Q signals; unknown bits never become an invented number. */
export function SequentialOutputReadout(props: {
  locale?: LocaleId;
  values?: Record<string, string> | undefined;
}) {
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
      <div class="cs-simulation-readout" data-sequential-output>
        <div class="cs-simulation-readout__binary">
          <span class="cs-simulation-readout__label">
            {outputs()
              .map(([name]) => name)
              .join(" ")}
          </span>
          <span class="cs-simulation-readout__bits" data-sequential-output-bits>
            {bits()}
          </span>
        </div>
        <div class="cs-simulation-readout__value">
          <span class="cs-simulation-readout__label">
            {props.locale === "pt-BR" ? "Valor" : "Value"}
          </span>
          <span class="cs-simulation-readout__decimal" data-sequential-output-decimal>
            {decimal()}
          </span>
        </div>
      </div>
    </Show>
  );
}
