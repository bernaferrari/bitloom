import { LIBRARY } from "../model/library";
import { dependsOn } from "../model/chipDependencies";
import { platformCostText } from "../canvas/boardCopy";
import { chipMetrics } from "../state/chipLoop";
import { chipLoopText } from "../state/chipLoopCopy";
import { friendlyName } from "../render/PartBody";
import { editor, setView } from "../state/editor";
import { useStore } from "../state/store";
import { DND_TYPE } from "./LeftPanel";
import { PartPreview } from "./PartPreview";
import { startPlacing } from "./game/placing";
import { I } from "./icons";
import { editorChromeCopy } from "./editorChromeCopy";
import { usePartText } from "./useT";
import "./partsBar.css";

/** The nine parts almost every circuit starts with; number keys 1–9 pick them in free build. */
export const FREE_BUILD_PARTS = ["switch", "led", "and", "or", "not", "xor", "nand", "clock", "probe"] as const;

/** Pick (or put back) the part on a numbered tile, exactly as clicking the tile would. */
export function pickFreeBuildPart(index: number): boolean {
  const kind = FREE_BUILD_PARTS[index];
  if (!kind || !LIBRARY[kind]) return false;
  if (editor.get().view === "pcb") setView("2d");
  startPlacing({ kind });
  return true;
}

/** Shapez-style bar: big tiles with a real preview, a name and the number key. */
export function PartsBar({ onAllParts }: { onAllParts: () => void }) {
  const pt = usePartText();
  const locale = useStore(editor, (s) => s.locale);
  const placing = useStore(editor, (s) => s.placing);
  return (
    <nav className="cs-parts-bar" aria-label={editorChromeCopy(locale, "partsBar")}>
      <ul className="cs-parts-bar-list">
        {FREE_BUILD_PARTS.map((kind, index) => {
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
                className="cs-parts-tile tip"
                data-tip={plain ? `${name} · ${plain}` : name}
                aria-label={name}
                aria-keyshortcuts={key}
                aria-pressed={held}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind }));
                  event.dataTransfer.effectAllowed = "copy";
                }}
                onClick={() => pickFreeBuildPart(index)}
              >
                <kbd className="cs-parts-tile-key" aria-hidden="true">{key}</kbd>
                <span className="cs-parts-tile-art" aria-hidden="true">
                  <PartPreview kind={kind} />
                </span>
                <span className="cs-parts-tile-name">{name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <YourChips />
      <span className="cs-parts-bar-sep" aria-hidden="true" />
      <button type="button" className="cs-parts-tile cs-parts-all" aria-haspopup="dialog" onClick={onAllParts}>
        <span className="cs-parts-tile-art" aria-hidden="true">
          <I.grid size={24} />
        </span>
        <span className="cs-parts-tile-name">{editorChromeCopy(locale, "allParts")}</span>
      </button>
    </nav>
  );
}

/** Your chips sit right in the bar, newest first: build once, then reuse everywhere. */
function YourChips() {
  const locale = useStore(editor, (s) => s.locale);
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const placing = useStore(editor, (s) => s.placing);
  const chips = Object.values(project.circuits)
    .filter((c) => c.isChip && c.id !== active && !dependsOn(project.circuits, c.id, active))
    .sort((a, b) => (b.versions?.at(-1)?.at ?? 0) - (a.versions?.at(-1)?.at ?? 0))
    .slice(0, 4);
  if (!chips.length) return null;
  return (
    <>
      <span className="cs-parts-bar-sep" aria-hidden="true" />
      <ul className="cs-parts-bar-list cs-parts-bar-chips" aria-label={chipLoopText(locale, "yourChips")}>
        {chips.map((chip) => {
          const metrics = chipMetrics(chip, project);
          const version = chip.versions?.at(-1)?.v ?? 1;
          const cost = platformCostText(locale, metrics.gates, metrics.ps, metrics.um2);
          return (
            <li key={chip.id}>
              <button
                type="button"
                className="cs-parts-tile tip"
                data-tip={`${chip.name} · v${version}${cost ? ` · ${cost}` : ""}`}
                aria-label={chip.name}
                aria-pressed={!!placing && placing.chip === chip.id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData(DND_TYPE, JSON.stringify({ kind: "chip", chip: chip.id }));
                  event.dataTransfer.effectAllowed = "copy";
                }}
                onClick={() => startPlacing({ kind: "chip", chip })}
              >
                <span className="cs-parts-tile-version" aria-hidden="true">v{version}</span>
                <span className="cs-parts-tile-art" aria-hidden="true">
                  <PartPreview kind="chip" chip={chip} />
                </span>
                <span className="cs-parts-tile-name">{chip.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
