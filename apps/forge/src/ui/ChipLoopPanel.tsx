import { type CSSProperties, useEffect, useState } from "react";
import { setChipFace } from "../state/chipFace";
import { Illustration } from "../render/ChipFace";
import type { Part } from "../model/types";
import { formatArea } from "../sim/area";
import { formatPs } from "../sim/timing";
import { chainPins, chipGlyph, chipUses, repeatPart, takeChipRename } from "../state/chipLoop";
import { chipLoopText } from "../state/chipLoopCopy";
import { startPlacing } from "./game/placing";
import { useT } from "./useT";
import { CHIP_COLORS, editor, enterChip, updateChipMeta } from "../state/editor";
import { useStore } from "../state/store";
import { I } from "./icons";
import { useNameField } from "./freshField";
import "./chipLoop.css";

/**
 * The reusable-block loop in the inspector: a chip's version and where it is used (improve it once,
 * every copy upgrades), and the repeat stamp that lays out N chained copies in one step.
 */
export function ChipLoopPanel({ part }: { part: Part }) {
  const t = useT();
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const [count, setCount] = useState(4);
  const say = (key: Parameters<typeof chipLoopText>[1], vars?: Record<string, string | number>) =>
    chipLoopText(locale, key, vars);
  const chip = part.kind === "chip" ? project.circuits[String(part.props.circuit)] : undefined;
  const links = chainPins(part, project);
  const canRepeat = !part.locked && (!!chip || links.length > 0);
  // One name for the definition: every copy shows it, the face carries its first letters.
  const nameField = useNameField(
    chip?.name ?? "",
    (name) => chip && updateChipMeta(chip.id, { name, glyph: chipGlyph(name) }),
  );
  const { grab } = nameField;
  // A chip made a moment ago takes the keyboard: type its real name ("Full adder") and press Enter,
  // or just keep building: the first shortcut or click goes to the board.
  useEffect(() => {
    if (chip && takeChipRename(chip.id)) grab();
  }, [chip, grab]);
  if (!chip && !canRepeat) return null;
  const versions = chip?.versions ?? [];
  const latest = versions[versions.length - 1];
  const uses = chip ? chipUses(project, chip.id) : 0;
  return (
    <section className="insp-section cs-chip-loop" aria-label={chip ? chip.name : say("repeat")}>
      {chip && (
        <div className="cs-chip-version">
          <label className="cs-chip-name">
            <span>{say("chipName")}</span>
            <input
              ref={nameField.ref}
              key={chip.id + chip.name}
              defaultValue={chip.name}
              aria-label={say("chipName")}
              spellCheck={false}
              {...nameField.props}
            />
          </label>
          {!part.locked && !project.levelId && !project.workshop && (
            <>
              <div data-chip-tools="">
                <button
                  type="button"
                  className="btn"
                  onClick={() => startPlacing({ kind: "chip", chip })}
                >
                  <I.plus size={14} />
                  Place another
                </button>
                <button type="button" className="btn primary" onClick={() => enterChip(part.id)}>
                  {t("inspector.openChip")}
                  <I.chevron size={14} />
                </button>
              </div>
              <details data-appearance="">
                <summary>
                  <span style={{ "--ink": chip.color ?? "var(--accent)" } as CSSProperties} />
                  Appearance
                  <I.chevronDown size={15} />
                </summary>
                <div data-face-tools="">
                  <button
                    type="button"
                    title="Compact chip"
                    aria-label="Compact chip"
                    aria-pressed={!chip.face}
                    onClick={() => setChipFace(chip.id, undefined)}
                  >
                    <I.chip size={18} />
                  </button>
                  {(["code", "bank", "math", "memory"] as const).map((key) => (
                    <button
                      type="button"
                      key={key}
                      aria-label={key + " illustration"}
                      title={"Large chip · " + key}
                      aria-pressed={chip.face === key}
                      onClick={() => setChipFace(chip.id, key)}
                    >
                      <svg viewBox="-55 -50 110 105" aria-hidden="true">
                        <Illustration face={key} color={chip.color ?? "#5267ea"} />
                      </svg>
                    </button>
                  ))}
                </div>
                <div data-chip-colors="">
                  {CHIP_COLORS.map((color) => (
                    <button
                      type="button"
                      key={color}
                      style={{ "--ink": color } as CSSProperties}
                      aria-label={t("inspector.color") + " " + color}
                      aria-pressed={chip.color === color}
                      onClick={() => updateChipMeta(chip.id, { color })}
                    />
                  ))}
                </div>
              </details>
            </>
          )}
          <div className="cs-chip-version-head">
            <strong>{say("version", { v: latest?.v ?? 1 })}</strong>
            <span>{uses === 1 ? say("place") : say("places", { n: uses })}</span>
          </div>
          {uses > 1 && <p className="hint">{say("upgradeHint")}</p>}
          {versions.length > 1 && (
            <details className="cs-chip-history">
              <summary>{say("history")}</summary>
              <ol>
                {[...versions].reverse().map((version) => (
                  <li key={version.v}>
                    <b>v{version.v}</b>
                    <span>
                      {version.gates} · {formatPs(version.ps)} · {formatArea(version.um2)}
                    </span>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
      )}
      {canRepeat && (
        <div className="cs-chip-repeat">
          <div className="cs-chip-repeat-row">
            <label className="cs-chip-repeat-count">
              <span>{say("copies")}</span>
              <input
                type="number"
                min={2}
                max={32}
                value={count}
                onChange={(event) =>
                  setCount(Math.max(2, Math.min(32, Number(event.target.value) || 2)))
                }
                onKeyDown={(event) => {
                  // Enter stamps the copies; Esc just lets go. Either way the board gets the keyboard back.
                  if (event.key === "Enter") {
                    event.currentTarget.blur();
                    repeatPart(part.id, count);
                  } else if (event.key === "Escape") event.currentTarget.blur();
                  else return;
                  event.preventDefault();
                  event.stopPropagation();
                }}
              />
            </label>
            <button type="button" className="btn" onClick={() => repeatPart(part.id, count)}>
              <I.copy size={14} /> {say("repeatButton", { n: count })}
            </button>
          </div>
          <p className="hint">
            {links[0]
              ? say("repeatChain", { from: links[0].fromLabel, to: links[0].toLabel })
              : say("repeatPlain")}
          </p>
        </div>
      )}
    </section>
  );
}
