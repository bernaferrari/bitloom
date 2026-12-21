import { Vault } from "../Vault";
import { useSyncExternalStore } from "react";
import type { Level } from "../../game/levels";
import type { CaseResult } from "../../game/runner";
import { engine } from "../../state/editor";
import { setUserInput } from "../../state/inputInteraction";
import { ChipTileArt } from "../PartsBar";
import { sfx } from "../sound";
import { useT } from "../useT";

export function EarnedChip({
  level,
  cases,
  locale,
}: {
  level: Level;
  cases?: CaseResult[];
  locale: import("../../i18n").Locale;
}) {
  const t = useT();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const chip = level.unlock;
  if (!chip) return null;
  const interactive =
    level.fn &&
    level.inputs.length <= 3 &&
    level.outputs.length <= 2 &&
    [...level.inputs, ...level.outputs].every((p) => (p.bits ?? 1) === 1);
  const values = level.inputs.map((p) => engine.getInput("io_" + p.label));
  const row =
    interactive &&
    cases?.find((c) => level.inputs.every(({ label }, i) => c.inputs[label] === values[i]));
  return (
    <section data-earned="">
      <div data-earned-demo="">
        {row && (
          <div>
            {level.inputs.map(({ label }, i) => (
              <button
                type="button"
                key={label}
                aria-pressed={values[i] === 1}
                onClick={() => {
                  const value = values[i] ? 0 : 1;
                  setUserInput("io_" + label, value);
                  sfx(value ? "on" : "off");
                }}
              >
                {label} <b>{values[i]}</b>
              </button>
            ))}
          </div>
        )}
        {level.id === "and3" && row ? (
          <Vault open={row.got.Y === 1} locale={locale} />
        ) : (
          <ChipTileArt chip={chip} />
        )}
        {row && (
          <div aria-live="polite">
            {level.outputs.map(({ label }) => (
              <span key={label} data-lit={row.got[label] === 1}>
                {label} <b>{row.got[label]}</b>
              </span>
            ))}
          </div>
        )}
      </div>
      <span>{t("game.chipEarned", { name: chip.name })}</span>
    </section>
  );
}
