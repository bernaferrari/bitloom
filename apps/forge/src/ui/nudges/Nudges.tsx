import { useEffect, useRef, useState } from "react";
import { isArcLevel } from "../../game/blueprintArc";
import { levelById } from "../../game/levels";
import { canvasActivity } from "../../state/canvasActivity";
import { chainPins, makeChipNow } from "../../state/chipLoop";
import { editor } from "../../state/editor";
import { createStore, useStore } from "../../state/store";
import { I } from "../icons";
import { nudgeText } from "./nudgeCopy";
import { chipCounts, connectedSelection, placedThird } from "./nudgeRules";
import "./nudges.css";

/*
 * Discovery by doing: the reusable-block loop introduces itself at the moment it would help, once.
 *   - Two or more wired gates selected → "Make it a chip ⌘G".
 *   - The same chip placed by hand a third time → "Repeat ×N", with the chain it would wire.
 * (A chip's new version already announces itself with a toast.) Each hint shows once: after it was
 * used, dismissed, or on screen long enough to be read, it never comes back.
 */

type NudgeId = "chip" | "repeat";
const KEY = "forge:nudges";
const SEEN_AFTER_MS = 1800;

function readSeen(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, boolean>;
  } catch {
    return {};
  }
}
export const nudgeStore = createStore({ seen: readSeen() });
export function markNudge(id: NudgeId) {
  const seen = { ...nudgeStore.get().seen, [id]: true };
  nudgeStore.set({ seen });
  try {
    localStorage.setItem(KEY, JSON.stringify(seen));
  } catch {
    /* private mode: the hint just stays quiet for this session */
  }
}

const touch = () => typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches;

export function Nudges() {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const selection = useStore(editor, (s) => s.selection);
  const locale = useStore(editor, (s) => s.locale);
  const view = useStore(editor, (s) => s.view);
  const placing = useStore(editor, (s) => !!s.placing);
  const busy = useStore(canvasActivity, (s) => s.active);
  const seen = useStore(nudgeStore, (s) => s.seen);
  const [repeatChip, setRepeatChip] = useState<{ chip: string; part: string } | null>(null);
  const [settled, setSettled] = useState(false);
  const circuit = project.circuits[active];
  const level = levelById(project.levelId);

  // Remember the chip counts of the board in view, to notice a third copy placed by hand.
  const counts = useRef<{ key: string; counts: Map<string, number>; chips: number } | null>(null);
  useEffect(() => {
    if (!circuit) return;
    const key = `${project.id}:${active}`;
    const now = chipCounts(circuit);
    const chips = Object.values(project.circuits).filter((c) => c.isChip && !c.id.startsWith("lvl_")).length;
    const before = counts.current?.key === key ? counts.current : null;
    counts.current = { key, counts: now, chips };
    if (!before) return;
    // Anyone who made a chip, by any route, knows the gesture: the chip hint retires.
    if (chips > before.chips && !nudgeStore.get().seen.chip) markNudge("chip");
    const third = placedThird(before.counts, now);
    if (third) {
      const copy = [...circuit.parts].reverse().find((part) => part.kind === "chip" && String(part.props.circuit) === third);
      if (copy) setRepeatChip({ chip: third, part: copy.id });
    }
  }, [circuit, project.id, active, project.circuits]);

  // A hint waits for the hand to rest: never mid-drag, never the instant a box closes.
  useEffect(() => {
    setSettled(false);
    if (busy || placing) return;
    const timer = setTimeout(() => setSettled(true), 450);
    return () => clearTimeout(timer);
  }, [selection, busy, placing, circuit]);

  const allowChips = !level || (level.allowed.length > 0 && !isArcLevel(level.id));
  const chipReady = !seen.chip && allowChips && view === "2d" && !!circuit && connectedSelection(circuit, selection) >= 2;
  const repeatCopy = repeatChip ? circuit?.parts.find((part) => part.id === repeatChip.part) : undefined;
  const repeatReady = !seen.repeat && allowChips && view === "2d" && !!repeatCopy;
  const which: NudgeId | null = !settled ? null : chipReady ? "chip" : repeatReady ? "repeat" : null;

  // Read once: a hint that stayed up long enough to be read is retired when it goes away.
  const shownSince = useRef<{ id: NudgeId; at: number } | null>(null);
  useEffect(() => {
    const prev = shownSince.current;
    if (which && prev?.id !== which) shownSince.current = { id: which, at: Date.now() };
    if (!which && prev) {
      if (Date.now() - prev.at >= SEEN_AFTER_MS) markNudge(prev.id);
      shownSince.current = null;
      if (prev.id === "repeat") setRepeatChip(null);
    }
  }, [which]);

  if (!which || !circuit) return null;
  const close = () => {
    markNudge(which);
    if (which === "repeat") setRepeatChip(null);
  };

  if (which === "chip")
    return (
      <div className="cs-nudge" role="status" aria-label={nudgeText(locale, "label")}>
        <button
          type="button"
          className="cs-nudge-action"
          title={nudgeText(locale, "makeChipTip")}
          onClick={() => {
            markNudge("chip");
            makeChipNow();
          }}
        >
          <I.chip size={15} aria-hidden />
          {nudgeText(locale, "makeChip")}
          {!touch() && <kbd>⌘G</kbd>}
        </button>
        <button type="button" className="cs-nudge-close" aria-label={nudgeText(locale, "dismiss")} onClick={close}>
          <I.x size={14} aria-hidden />
        </button>
      </div>
    );

  const link = repeatCopy ? chainPins(repeatCopy, project)[0] : undefined;
  const chain = link ? nudgeText(locale, "repeatChain", { from: link.fromLabel, to: link.toLabel }) : "";
  return (
    <div className="cs-nudge cs-nudge-wide" role="status" aria-label={nudgeText(locale, "label")}>
      <I.copy size={15} aria-hidden className="cs-nudge-icon" />
      <span className="cs-nudge-text">{nudgeText(locale, "repeat", { chain })}</span>
      <button
        type="button"
        className="cs-nudge-action"
        onClick={() => {
          if (!repeatCopy) return;
          markNudge("repeat");
          setRepeatChip(null);
          editor.set({ selection: [repeatCopy.id] });
          // In a puzzle the part's card opens from the Properties button; open it so Repeat is right there.
          if (level) requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".cs-game-properties-trigger[aria-expanded='false']")?.click());
        }}
      >
        {nudgeText(locale, "showMe")}
      </button>
      <button type="button" className="cs-nudge-close" aria-label={nudgeText(locale, "dismiss")} onClick={close}>
        <I.x size={14} aria-hidden />
      </button>
    </div>
  );
}
