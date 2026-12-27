import { useState, type CSSProperties } from "react";
import { LIBRARY } from "../model/library";
import { wrappedGate } from "../model/gateCircuit";
import { persistentProject } from "../state/explorationSnapshot";
import type { Circuit } from "../model/types";
import { dependsOn } from "../model/chipDependencies";
import { platformCostText } from "../canvas/boardCopy";
import { chipMetrics } from "../state/chipLoop";
import { chipLoopText } from "../state/chipLoopCopy";
import { friendlyName } from "../render/PartBody";
import { editor, setView } from "../state/editor";
import { createStore, useStore } from "../state/store";
import { DND_TYPE } from "./LeftPanel";
import { PartPreview } from "./PartPreview";
import { cancelPlacing, startPlacing } from "./game/placing";
import { I } from "./icons";
import { editorChromeCopy } from "./editorChromeCopy";
import { usePartText } from "./useT";
import "./partsBar.css";

/** The nine parts almost every circuit starts with; number keys 1–9 pick them in free build. */
export const FREE_BUILD_PARTS = [
  "switch",
  "led",
  "and",
  "or",
  "not",
  "xor",
  "nand",
  "clock",
  "probe",
] as const;

const PART_FAMILIES = [
  { label: "basicParts", parts: FREE_BUILD_PARTS },
  { label: "logicParts", parts: ["and", "or", "not", "xor", "xnor", "nand", "nor", "buf"] },
  { label: "arithmeticParts", parts: ["add", "cmp", "number", "probe"] },
  { label: "memoryParts", parts: ["dff", "reg", "counter", "ram", "rom", "clock"] },
] as const;
const HUE: Record<string, string> = { arith: "arithmetic" };
const partFamily = createStore({ index: 0 });

/** Pick (or put back) the part on a numbered tile, exactly as clicking the tile would. */
export function pickFreeBuildPart(index: number): boolean {
  const shelf = globalThis.matchMedia?.("(min-width: 1100px)").matches;
  const family = shelf ? 0 : partFamily.get().index;
  if (family === PART_FAMILIES.length) {
    const chips = reusableChips(editor.get());
    if (chips.length) {
      const chip = chips[index];
      if (!chip) return false;
      if (editor.get().view === "pcb") setView("2d");
      startPlacing({ kind: "chip", chip });
      return true;
    }
  }
  const kind = (PART_FAMILIES[family]?.parts ?? FREE_BUILD_PARTS)[index];
  if (!kind || !LIBRARY[kind]) return false;
  if (editor.get().view === "pcb") setView("2d");
  startPlacing({ kind });
  return true;
}

/**
 * A chip on a tile: a small package with legs and its glyph, in its own colour. Drawn to fit the
 * tile rather than scaled from the board, where a one-row chip is a long thin box that reads as a line.
 */
export function ChipTileArt({ chip }: { chip: Pick<Circuit, "glyph" | "name" | "color"> }) {
  const glyph = (chip.glyph || chip.name).slice(0, 5);
  const legs = [20, 32, 44];
  return (
    <svg viewBox="6 3 52 38" aria-hidden="true">
      <g className="cs-chip-tile-legs">
        {legs.map((x) => (
          <path key={x} d={`M${x} 5v4M${x} 35v4`} />
        ))}
      </g>
      <rect className="cs-chip-tile-body" x={8} y={9} width={48} height={26} rx={5} />
      <rect
        className="cs-chip-tile-band"
        x={12}
        y={12.5}
        width={40}
        height={3}
        rx={1.5}
        fill={chip.color ?? "var(--accent)"}
      />
      <text
        className="cs-chip-tile-glyph"
        x={32}
        y={25}
        textAnchor="middle"
        dominantBaseline="central"
      >
        {glyph}
      </text>
    </svg>
  );
}

/** Shapez-style bar: big tiles with a real preview, a name and the number key. */
export function PartsBar({ onAllParts }: { onAllParts: () => void }) {
  const pt = usePartText();
  const chosen = useStore(partFamily, (s) => s.index);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const chips = reusableChips({ project, active });
  const family = !chips.length && chosen === PART_FAMILIES.length ? 0 : chosen;
  const locale = useStore(editor, (s) => s.locale);
  const chipsLabel = chipLoopText(locale, "yourChips");
  const placing = useStore(editor, (s) => s.placing);
  return (
    <nav className="cs-parts-bar" aria-label={editorChromeCopy(locale, "partsBar")}>
      {family === PART_FAMILIES.length ? (
        <YourChips chips={chips} />
      ) : (
        <ul key={family} className="cs-parts-bar-list">
          {PART_FAMILIES[family]!.parts.map((kind, index) => {
            const def = LIBRARY[kind];
            if (!def) return null;
            const name = pt.name(kind, def.name);
            const plain = friendlyName(kind, locale);
            const held = !!placing && placing.kind === kind && !placing.chip;
            const key = String(index + 1);
            return (
              <li key={kind}>
                <button
                  type="button"
                  className="cs-parts-tile"
                  title={plain ? `${name} · ${plain}` : name}
                  aria-label={name}
                  aria-keyshortcuts={key}
                  aria-pressed={held}
                  style={{ "--tile-hue": `var(--forge-hue-${HUE[def.category] ?? def.category})` } as CSSProperties}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind }));
                    event.dataTransfer.effectAllowed = "copy";
                  }}
                  onClick={() => pickFreeBuildPart(index)}
                >
                  <kbd className="cs-parts-tile-key" aria-hidden="true">
                    {key}
                  </kbd>
                  <span className="cs-parts-tile-art" aria-hidden="true">
                    <PartPreview kind={kind} />
                  </span>
                  <span className="cs-parts-tile-name">{name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="cs-tray-foot">
      <div
        className="cs-tray-groups"
        role="group"
        aria-label={editorChromeCopy(locale, "partFamilies")}
      >
        {PART_FAMILIES.map((group, index) => (
          <button
            type="button"
            className="cs-tray-group"
            key={group.label}
            aria-pressed={family === index}
            onClick={() => {
              cancelPlacing();
              partFamily.set({ index });
            }}
          >
            {editorChromeCopy(locale, group.label)}
          </button>
        ))}
        {chips.length > 0 && (
          <button
            type="button"
            className="cs-tray-group"
            data-chip-family=""
            title={chipsLabel}
            aria-label={chipsLabel}
            aria-pressed={family === PART_FAMILIES.length}
            onClick={() => {
              cancelPlacing();
              partFamily.set({ index: PART_FAMILIES.length });
            }}
          >
            <span>{chipsLabel}</span>
          </button>
        )}
      </div>
      <button type="button" className="cs-tray-all" aria-haspopup="dialog" onClick={onAllParts}>
        <I.search size={14} aria-hidden="true" /> {editorChromeCopy(locale, "allParts")}
      </button>
      </div>
    </nav>
  );
}

function reusableChips({
  project,
  active,
}: Pick<ReturnType<typeof editor.get>, "project" | "active">) {
  return Object.values(persistentProject(project).circuits)
    .filter((c) => c.isChip && c.id !== active && !dependsOn(project.circuits, c.id, active))
    .filter(
      (c) =>
        !wrappedGate(
          { id: "preview", kind: "chip", x: 0, y: 0, rot: 0, props: { circuit: c.id } },
          project,
        ),
    )
    .sort((a, b) => (b.versions?.at(-1)?.at ?? 0) - (a.versions?.at(-1)?.at ?? 0));
}

function YourChips({ chips }: { chips: Circuit[] }) {
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const placing = useStore(editor, (s) => s.placing);
  // The strip scrolls past the nine numeric shortcuts. Only inspect timing
  // for the individual chip whose tooltip the learner wants to read.
  const [inspected, inspect] = useState<string>();
  return (
    <ul
      className="cs-parts-bar-list"
      aria-label={chipLoopText(locale, "yourChips")}
    >
      {chips.map((chip, index) => {
        const metrics = inspected === chip.id ? chipMetrics(chip, project) : undefined;
        const version = chip.versions?.at(-1)?.v ?? 1;
        const cost = metrics && platformCostText(locale, metrics.gates, metrics.ps, metrics.um2);
        return (
          <li key={chip.id}>
            <button
              type="button"
              className="cs-parts-tile"
              title={`${chip.name} · v${version}${cost ? ` · ${cost}` : ""}`}
              aria-label={chip.name}
              aria-keyshortcuts={index < 9 ? String(index + 1) : undefined}
              onPointerEnter={() => inspect(chip.id)}
              onFocus={() => inspect(chip.id)}
              aria-pressed={!!placing && placing.chip === chip.id}
              style={{ "--tile-hue": chip.color ?? "var(--forge-hue-chips)" } as CSSProperties}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData(
                  DND_TYPE,
                  JSON.stringify({ kind: "chip", chip: chip.id }),
                );
                event.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => startPlacing({ kind: "chip", chip })}
            >
              <span className="cs-parts-tile-version" aria-hidden="true">
                v{version}
              </span>
              <span className="cs-parts-tile-art" aria-hidden="true">
                <ChipTileArt chip={chip} />
              </span>
              <span className="cs-parts-tile-name">{chip.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
