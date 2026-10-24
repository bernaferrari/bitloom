import { useMemo, type ReactNode } from "react";
import { ARC_MAX_STEPS, type ArcId } from "../../game/blueprintArc";
import { arcStatus, boardTiming, chipCopies, pinToPinGates } from "../../game/blueprintGoals";
import type { RunResult } from "../../game/runner";
import { LIBRARY } from "../../model/library";
import type { Project } from "../../model/types";
import { formatPs } from "../../sim/timing";
import { chipGlyph, chipUses, makeChipNow, repeatPart } from "../../state/chipLoop";
import { editor, emptyProject, enterChip, exitChip, loadProject, updateChipMeta } from "../../state/editor";
import { getProgress, saveProgress, saveProject } from "../../state/storage";
import { useStore } from "../../state/store";
import { I } from "../icons";
import { arcText, type ArcCopyKey } from "./arcCopy";
import "./arcSteps.css";

/*
 * The blueprint arc on the goal card: three short steps, each one a real gesture the player will
 * use forever after (select, ⌘G, Repeat, open a chip). Every step also has a button doing exactly
 * that gesture, so a phone or a hesitant player is never stuck, and ticks itself off by watching
 * the board, never by trusting a click.
 */

const touch = () => typeof window !== "undefined" && !!window.matchMedia?.("(pointer: coarse)").matches;

interface Step {
  key: string;
  title: string;
  how: string;
  done: boolean;
  action?: { label: string; icon: ReactNode; run: () => void; pressed?: boolean; disabled?: boolean };
}

const gateIds = (project: Project) =>
  project.circuits[project.main]!.parts.filter((part) => !part.locked && !LIBRARY[part.kind]?.boundary && part.kind !== "chip").map((part) => part.id);

export function ArcSteps({ levelId, live }: { levelId: ArcId; live: RunResult | null }) {
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const selection = useStore(editor, (s) => s.selection);
  const showCritical = useStore(editor, (s) => s.showCritical);
  const say = (key: ArcCopyKey, vars?: Record<string, string | number>) => arcText(locale, key, vars);
  const status = arcStatus(levelId, project, { critical: live?.critical ?? 0 });
  const timing = useMemo(() => (levelId === "upgrade" ? boardTiming(project) : null), [levelId, project]);
  const main = project.circuits[project.main]!;
  const copies = chipCopies(main, project)[0]?.parts ?? [];
  const tableRight = !!live && live.cases.length > 0 && live.cases.every((c) => c.pass);
  const coarse = touch();

  let steps: Step[] = [];
  if (levelId === "chipit") {
    const gates = gateIds(project);
    const chosen = gates.length > 1 && gates.every((id) => selection.includes(id));
    steps = [
      {
        key: "select",
        title: say("selectGates"),
        how: say(coarse ? "selectGatesTouch" : "selectGatesHow"),
        done: chosen || status.copies > 0,
        action: { label: say("selectGatesButton"), icon: <I.select size={14} aria-hidden />, run: () => editor.set({ selection: gateIds(editor.get().project) }) },
      },
      {
        key: "chip",
        title: say("makeChip"),
        how: say(coarse ? "makeChipTouch" : "makeChipHow"),
        done: status.ok,
        action: { label: say("makeChipButton"), icon: <I.chip size={14} aria-hidden />, run: () => makeChipNow(), disabled: !chosen },
      },
    ];
  } else if (levelId === "repeat4") {
    const first = copies[0];
    const picked = !!first && copies.some((part) => selection.includes(part.id));
    steps = [
      {
        key: "pick",
        title: say("selectChip"),
        how: say("selectChipHow"),
        done: picked || status.copies >= 4,
        action: first ? { label: say("selectChipButton"), icon: <I.select size={14} aria-hidden />, run: () => editor.set({ selection: [first.id] }) } : undefined,
      },
      {
        key: "repeat",
        title: say("repeat"),
        how: say("repeatHow"),
        done: status.copies >= 4,
        action: first ? { label: say("repeatButton"), icon: <I.copy size={14} aria-hidden />, run: () => repeatPart(first.id, 4), disabled: !picked } : undefined,
      },
      { key: "wire", title: say("wireUp"), how: say("wireUpHow"), done: status.copies >= 4 && tableRight },
    ];
  } else {
    const fast = status.steps <= ARC_MAX_STEPS && status.copies >= 4;
    const opened = (status.chip?.versions?.length ?? 1) > 1 || fast;
    const carry = status.chip ? pinToPinGates(status.chip, project, "Cin", "Cout") : null;
    steps = [
      {
        key: "slow",
        title: say("findSlow"),
        how: say("findSlowHow", { n: status.steps, ps: formatPs(timing?.ps ?? 0), max: ARC_MAX_STEPS }),
        done: showCritical || opened,
        action: { label: say(showCritical ? "hideSlow" : "showSlow"), icon: <I.route size={14} aria-hidden />, run: () => editor.set({ showCritical: !editor.get().showCritical }), pressed: showCritical },
      },
      {
        key: "open",
        title: say("openChip"),
        how: say("openChipHow"),
        done: opened,
        action: copies[0] ? { label: say("openChipButton"), icon: <I.chip size={14} aria-hidden />, run: () => enterChip(copies[0]!.id) } : undefined,
      },
      { key: "fix", title: say("fixCarry"), how: say("fixCarryHow", { n: carry ?? "?" }), done: fast },
    ];
  }

  const current = steps.findIndex((step) => !step.done);
  const loose = levelId === "chipit" && status.copies > 0 && status.loose > 0;
  return (
    <>
    <ol className="cs-arc-steps" aria-label={say("stepsLabel")}>
      {steps.map((step, i) => {
        const state = step.done ? "done" : i === current ? "now" : "later";
        return (
          <li key={step.key} className={`cs-arc-step cs-arc-step-${state}`} aria-current={state === "now" ? "step" : undefined}>
            <span className="cs-arc-step-mark" aria-hidden>{step.done ? <I.check size={13} /> : i + 1}</span>
            <div className="cs-arc-step-body">
              <b>
                {step.title}
                {step.done && <span className="cs-arc-sr"> · {say("stepDone")}</span>}
              </b>
              {state === "now" && <span className="cs-arc-step-how">{step.how}</span>}
              {state === "now" && step.key === "chip" && loose && (
                <span className="cs-arc-step-warn" role="status">{status.loose === 1 ? say("looseOne") : say("loose", { n: status.loose })}</span>
              )}
              {state === "now" && step.action && (
                <button type="button" className="cs-arc-step-action" onClick={step.action.run} disabled={step.action.disabled} aria-pressed={step.action.pressed}>
                  {step.action.icon}
                  {step.action.label}
                  {step.key === "chip" && !coarse && <kbd>⌘G</kbd>}
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ol>
    {levelId === "upgrade" && (
      // The number the puzzle is about stays in view the whole time: it is what the upgrade changes.
      <div className={`cs-arc-meter${status.steps <= ARC_MAX_STEPS ? " cs-arc-meter-met" : ""}`} role="status">
        <span>{say("slowestLabel")}</span>
        <b>{say("carryGates", { n: status.steps })}</b>
        <small>{formatPs(timing?.ps ?? 0)}</small>
        <em>{say("goalLabel", { max: ARC_MAX_STEPS })}</em>
        {steps[0]!.done && (
          <button type="button" className="cs-arc-meter-toggle" aria-pressed={showCritical} onClick={() => editor.set({ showCritical: !editor.get().showCritical })}>
            <I.route size={14} aria-hidden />
            {say(showCritical ? "hideSlow" : "showSlow")}
          </button>
        )}
      </div>
    )}
    </>
  );
}

/** Inside the chip during the upgrade puzzle: one slim bar with what a change here means, the carry's length, and the way back. */
export function ArcInside({ chipId }: { chipId: string }) {
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const chip = project.circuits[chipId];
  const say = (key: ArcCopyKey, vars?: Record<string, string | number>) => arcText(locale, key, vars);
  if (!chip) return null;
  const carry = pinToPinGates(chip, project, "Cin", "Cout");
  const ready = carry !== null && carry <= 2;
  return (
    <section className="cs-arc-inside" aria-label={say("insideTitle", { name: chip.name })}>
      <div className="cs-arc-inside-text">
        <b>
          <I.chip size={15} aria-hidden /> {say("insideTitle", { name: chip.name })}
        </b>
        <span>{ready ? say("carryReady") : say("insideUses", { n: chipUses(project, chipId) })}</span>
      </div>
      <div className={`cs-arc-carry${ready ? " cs-arc-carry-ready" : ""}`} role="status">
        <span>{say("carryNow")}</span>
        <b>{carry === null ? "—" : say("carryGates", { n: carry })}</b>
        {ready ? <I.check size={14} aria-hidden /> : <small>{say("carryGoal")}</small>}
      </div>
      <button type="button" className={`btn${ready ? " primary" : ""} cs-arc-back`} onClick={exitChip}>
        <I.arrowLeft size={16} aria-hidden /> {say("back")}
      </button>
    </section>
  );
}

/** The arc's own win line: what the gesture just did, and for the upgrade, how much faster the whole adder got. */
export function ArcWin({ levelId }: { levelId: ArcId }) {
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const say = (key: ArcCopyKey, vars?: Record<string, string | number>) => arcText(locale, key, vars);
  const before = useMemo(() => {
    if (levelId !== "upgrade") return null;
    const earlier = getProgress().repeat4;
    return earlier ? boardTiming({ ...project, main: earlier.main, circuits: earlier.circuits }) : null;
  }, [levelId, project]);
  const after = useMemo(() => (levelId === "upgrade" ? boardTiming(project) : null), [levelId, project]);
  if (levelId === "chipit")
    return (
      <>
        <p>{say("winChipit")}</p>
        <NameChip levelId={levelId} />
      </>
    );
  if (levelId === "repeat4") return <p>{say("winRepeat")}</p>;
  const pct = before && after && before.ps > after.ps ? Math.round(((before.ps - after.ps) / before.ps) * 100) : 0;
  return (
    <>
      <p>{say("winUpgrade")}</p>
      {before && after && pct > 0 && (
        <p className="cs-arc-gain">
          <b>{say("winFaster", { before: formatPs(before.ps), after: formatPs(after.ps), pct })}</b>
          <span>{say("winSteps", { before: before.steps, after: after.steps })}</span>
        </p>
      )}
    </>
  );
}

/** A new chip is named after its outputs ("S + Cout"); this is the moment to give it a real name. */
function NameChip({ levelId }: { levelId: ArcId }) {
  const project = useStore(editor, (s) => s.project);
  const locale = useStore(editor, (s) => s.locale);
  const chip = chipCopies(project.circuits[project.main]!, project)[0]?.chip;
  if (!chip) return null;
  const rename = (name: string) => {
    if (!name || name === chip.name) return;
    updateChipMeta(chip.id, { name, glyph: chipGlyph(name) });
    // The next puzzle starts from this solution, so the name travels with it.
    const now = editor.get().project;
    const solved = getProgress()[levelId];
    if (solved) saveProgress(levelId, { ...solved, circuits: now.circuits });
    saveProject(now);
  };
  return (
    <label className="cs-arc-name">
      <span>{arcText(locale, "nameIt")}</span>
      <input
        key={chip.id + chip.name}
        defaultValue={chip.name}
        spellCheck={false}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            event.currentTarget.value = chip.name;
            event.currentTarget.blur();
          }
        }}
        onBlur={(event) => rename(event.currentTarget.value.trim())}
      />
      <small>{arcText(locale, "nameHint")}</small>
    </label>
  );
}

/** After the last arc puzzle: carry the habit into a blank board. */
export function ArcFreeBuild() {
  const locale = useStore(editor, (s) => s.locale);
  return (
    <button type="button" className="cs-goal-link cs-arc-free" onClick={() => loadProject(emptyProject())}>
      <I.filePlus size={14} aria-hidden />
      {arcText(locale, "freeBuild")}
    </button>
  );
}
