import { useEffect, useMemo, useRef, useState } from "react";
import { loadProject } from "../state/editor";
import { uid } from "../state/store";
import { SaveStatus } from "../ui/SaveStatus";
import { I } from "../ui/icons";
import type { Circuit, Wire } from "../model/types";
import type { Locale } from "../i18n";
import { Board, pinName } from "./Board";
import { useWireList, WireList } from "./accessibleWires";
import { Results } from "./Results";
import { firmware, goalMet, inspect, instruction, nextHint, patchLead, type Check } from "./checks";
import { address, assemble, changeCircuit, instances, kits, loadProgram } from "./hardware";
import { stageName, stages, type Journal, type PathProject, type Stage } from "./path";
import { downloadEvidence } from "./record";
import { brief, type Words } from "./words";

function traceWires(circuit: Circuit, id: Stage, output: string | undefined) {
  const visited = new Set<string>();
  const traced = new Set<string>();
  const visit = (key?: string) => {
    if (!key || visited.has(key)) return;
    visited.add(key);
    for (const w of circuit.wires) {
      if (w.to.part !== key || traced.has(w.id)) continue;
      traced.add(w.id);
      visit(w.from.part);
    }
  };
  if (output)
    visit(circuit.parts.find((part) => part.label === output && part.kind === "probe")?.id);
  const candidates = kits[id].leads.filter((w) => visited.has(w.to.part));
  const driver = (w: (typeof candidates)[number]) =>
    circuit.wires.find((actual) => address(actual.to) === address(w.to));
  const suspect =
    candidates.find((w) => !driver(w)) ??
    candidates.find((w) => address(driver(w)!.from) !== address(w.from));
  return { traced, pin: suspect && address(suspect.to) };
}

function transfer(project: PathProject, id: Stage) {
  const { computerPath: _journal, ...copy } = project;
  loadProject({
    ...copy,
    main: id,
    id: uid("p_"),
    updatedAt: Date.now(),
    name: stageName(id),
  });
}

interface MissionProps {
  id: Stage;
  project: PathProject;
  checks: Map<Stage, Check>;
  words: Words;
  locale: Locale;
  save(p: PathProject): void;
  proceed(): void;
  openProcessor(): void;
  revisit(id: Stage): void;
  unlocked?: Stage;
  blocked?: Stage;
}

export function Mission({
  id,
  project,
  checks,
  words,
  locale,
  save,
  proceed,
  openProcessor,
  revisit,
  unlocked,
  blocked,
}: MissionProps) {
  const c = project.circuits[id]!;
  const journal = project.computerPath;
  const check = checks.get(id)!;
  const [selected, select] = useState<string>();
  const [error, setError] = useState("");
  const [guide, setGuide] = useState(false);
  const [fit, setFit] = useState(false);
  const [listed, switchView] = useWireList();
  const [tracing, setTracing] = useState(false);
  const [row, setRow] = useState(
    id === "half" ? (journal.observed ? 3 : 2) : id === "word" ? 241 : id === "not" ? 1 : 0,
  );
  const [clock, setClock] = useState(false);
  const [ran, setRan] = useState(false);
  const [undo, setUndo] = useState<Circuit[]>([]);
  const [redo, setRedo] = useState<Circuit[]>([]);
  const title = useRef<HTMLHeadingElement>(null);
  const index = Math.min(row, check.rows.length - 1);
  const live = useMemo(() => inspect(project, id, index), [project.circuits, id, index]);
  const hint = guide ? nextHint(c, id) : undefined;
  const predicted = id === "half" && !journal.prediction;
  const observe = id === "half" && check.pass && !journal.observed;
  const identify = id === "half" && check.pass && !!journal.observed && !journal.identified;
  const sequential = check.rows[0]?.instruction !== undefined;
  const final = id === "computer";
  const next = stages[stages.indexOf(id) + 1];
  const count = instances(project, id);
  const selectedWire = c.wires.find((w) => address(w.to) === selected);
  const mark = (part: string) => pinName(project, id, part);
  const tracingRow = check.rows[check.first];
  const trace = tracing ? traceWires(c, id, tracingRow?.mismatch?.label) : undefined;
  const compiled = assemble(journal.program);
  const needsLoad = final && compiled.data !== firmware(project);
  const affected = stages.filter(
    (key) =>
      key !== id &&
      project.circuits[key] &&
      stages.indexOf(key) > stages.indexOf(id) &&
      !checks.get(key)?.pass &&
      (key !== project.main || !checks.get(key)?.open),
  );
  const update = (patch: Partial<Journal>) =>
    save({ ...project, computerPath: { ...journal, ...patch, current: id } });
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    title.current?.closest(".cs-path")?.scrollTo(0, 0);
    const rail = document.querySelector(".cs-path-rail nav");
    const active = rail?.querySelector<HTMLElement>('[aria-current="step"]');
    if (rail && active && rail.scrollWidth > rail.clientWidth)
      rail.scrollLeft = Math.max(0, active.offsetLeft - 36);
  }, [predicted]);
  useEffect(() => {
    if (observe) setRow(2);
  }, [observe]);
  useEffect(() => {
    if (!clock) return;
    const timer = setTimeout(() => {
      if (row + 1 >= check.rows.length) {
        setClock(false);
        setRan(true);
      } else setRow(row + 1);
    }, 670);
    return () => clearTimeout(timer);
  }, [clock, row, check.rows.length]);

  function clear() {
    setError("");
    select(undefined);
    setGuide(false);
    setTracing(false);
  }
  function replace(next: Circuit) {
    setClock(false);
    setRan(false);
    clear();
    save(changeCircuit({ ...project, computerPath: { ...journal, current: id } }, next));
  }
  function edit(next: Circuit) {
    if (next === c) return;
    setUndo([...undo.slice(-99), c]);
    setRedo([]);
    replace(next);
  }
  function disconnect(wire: Wire) {
    edit({ ...c, wires: c.wires.filter((w) => w !== wire) });
  }
  function choose(key: string, first = selected) {
    if (identify) {
      const carry = c.wires.find((w) => w.to.part === "carry");
      if (carry && [address(carry.from), address(carry.to)].includes(key)) {
        clear();
        update({ identified: true });
      } else setError(words("lookAgain"));
      setRow(3);
      return;
    }
    setError("");
    if (!first || first === key) {
      select(first === key ? undefined : key);
      return;
    }
    const result = patchLead(project, id, first, key);
    if (result.project === project) {
      if (result.status === "already-connected") clear();
      else {
        setError(words(result.status === "loop" ? "loop" : "invalid"));
        if (result.status === "same-direction") {
          select(key);
        }
      }
      return;
    }
    edit(result.project.circuits[id]!);
  }
  function toggle(label: string) {
    if (identify) {
      setRow(3);
      setError(words(listed ? "identifySignal" : "locate"));
      return;
    }
    const current = check.rows[index]!.set;
    const limit = (id === "word" || id === "alu") && label !== "XOR?" ? 16 : 2;
    const value = (current[label]! + 1) % limit;
    let target = check.rows.findIndex((r) =>
      Object.keys(current).every((key) => r.set[key] === (key === label ? value : current[key])),
    );
    if (observe && label === "B") {
      clear();
      target = 3;
      update({ observed: true });
    }
    if (target >= 0) setRow(target);
    setTracing(false);
  }
  const step = stages.indexOf(id) + 1;
  const success = check.pass && !blocked;
  const ready = success && goalMet(project, id) && (!final || ran || journal.finished);
  const victory = final && ready && journal.finished;
  const restore = () => {
    if (undo.length) {
      setUndo(undo.slice(0, -1));
      setRedo([...redo, c]);
      replace(undo.at(-1)!);
    }
  };
  const repeat = () => {
    if (redo.length) {
      setRedo(redo.slice(0, -1));
      setUndo([...undo, c]);
      replace(redo.at(-1)!);
    }
  };
  function guidance() {
    if (error) return error;
    if (hint) return mark(address(hint.from)) + " → " + mark(address(hint.to));
    if (selected) return mark(selected) + " · " + words("choose");
    if (observe) return words("observe");
    if (identify) return words(listed ? "identifySignal" : "locate");
    if (tracing && tracingRow?.mismatch)
      return words("follow") + " " + (trace?.pin ? mark(trace.pin) : tracingRow.mismatch.label);
    if (id === "half" && journal.observed && check.pass)
      return words("guess") + " " + journal.prediction + " · 1 + 1 = 10₂";
    if (listed && !check.pass)
      return words("checks") + " · " + check.right + " / " + check.rows.length;
    return words(check.pass ? "passed" : "wire");
  }
  const rowData = check.rows[index]!;
  return (
    <main
      className="cs-path-main"
      onKeyDown={(event) => {
        if (event.key === "Escape") clear();
        if (
          (event.ctrlKey || event.metaKey) &&
          event.key.toLowerCase() === "z" &&
          !(event.target instanceof HTMLTextAreaElement)
        ) {
          event.preventDefault();
          if (event.shiftKey) repeat();
          else restore();
        }
      }}
    >
      <header className="cs-path-heading">
        <div>
          <p>
            {words("step")} {String(step).padStart(2, "0")} / 09
            {count > 0 && (
              <span>
                {" "}
                · {count} {words("uses")}
              </span>
            )}
          </p>
          <h1 ref={title} tabIndex={-1}>
            {victory ? words("victory") : stageName(id, locale)}
          </h1>
        </div>
        <SaveStatus project={project} />
        <button className="btn" onClick={() => downloadEvidence(project)}>
          <I.download />
          {words("evidence")}
        </button>
      </header>
      {victory ? (
        <section role="status" className="cs-path-victory">
          <I.chip size={28} aria-hidden />
          <div>
            <strong>
              {stages
                .map(
                  (key) =>
                    stageName(key, locale) +
                    (instances(project, key) > 1 ? " ×" + instances(project, key) : ""),
                )
                .join(" → ")}
            </strong>
            <output>{check.rows.map((r) => r.got.Value ?? "X").join(" → ")}</output>
            <button className="btn primary" onClick={openProcessor}>
              {words("processor")} <I.arrowRight />
            </button>
          </div>
        </section>
      ) : (
        <p className="cs-path-prompt">{brief(id, locale)}</p>
      )}
      {unlocked && !journal.finished && (
        <div className="cs-path-unlock" role="status">
          <I.chip />
          {words("added")} · {stageName(unlocked, locale)} ×{instances(project, unlocked)}
        </div>
      )}
      {blocked && (
        <button className="cs-path-repair" onClick={() => revisit(blocked)}>
          {words("repair")} · {stageName(blocked, locale)} <I.arrowRight />
        </button>
      )}
      {affected.length > 0 && (
        <p role="alert">
          {words("checks")} · {affected.map((key) => stageName(key, locale) + " ×").join(" · ")}
        </p>
      )}
      {predicted ? (
        <section className="cs-path-prediction">
          <I.chip size={32} aria-hidden />
          <h2>{words("predict")}</h2>
          <div>
            {["00", "01", "10", "11"].map((bits) => (
              <button className="btn" key={bits} onClick={() => update({ prediction: bits })}>
                {bits}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="cs-path-work">
            <section className="cs-path-bench">
              <div className="cs-path-tools">
                <button
                  data-wire-list=""
                  aria-pressed={listed}
                  onClick={() => {
                    clear();
                    switchView();
                  }}
                >
                  {words("wireList")}
                </button>
                <button aria-label={words("undo")} disabled={!undo.length} onClick={restore}>
                  <I.undo />
                </button>
                <button aria-label={words("redo")} disabled={!redo.length} onClick={repeat}>
                  <I.redo />
                </button>
                <button
                  title={words("reset")}
                  aria-label={words("reset")}
                  disabled={
                    !c.wires.some((w) =>
                      kits[id].leads.some((l) => address(l.to) === address(w.to)),
                    )
                  }
                  onClick={() => edit({ ...c, wires: kits[id].circuit.wires })}
                >
                  <I.reset />
                </button>
                {!listed && (
                  <button
                    aria-label={words("zoom")}
                    title={words("zoom")}
                    aria-pressed={fit}
                    onClick={() => setFit(!fit)}
                  >
                    <I.fit />
                  </button>
                )}
                {!check.pass && (
                  <button
                    data-hint-button=""
                    aria-pressed={guide}
                    onClick={() => {
                      if (!guide)
                        update({ hints: { ...journal.hints, [id]: (journal.hints[id] ?? 0) + 1 } });
                      setGuide(!guide);
                    }}
                  >
                    <I.wire />
                    {words("hint")}
                  </button>
                )}
              </div>
              {listed ? (
                <WireList
                  {...{ id, project, choose, toggle, revisit, words, identify, disconnect }}
                  highlight={hint ? address(hint.to) : trace?.pin}
                  engine={live}
                  running={clock}
                />
              ) : (
                <Board
                  {...{ id, project, selected, hint, fit, choose, toggle, revisit, words }}
                  trace={trace?.traced}
                  suspect={trace?.pin}
                  engine={live}
                />
              )}
              <div className="cs-path-instruction">
                <span id="path-guidance" role="status">
                  {guidance()}
                </span>
                {selectedWire && (
                  <button onClick={() => disconnect(selectedWire)}>{words("remove")}</button>
                )}
                {selected && <button onClick={clear}>{words("cancel")}</button>}
              </div>
              {sequential && (
                <div className="cs-path-clock">
                  <button
                    className="btn"
                    onClick={() => {
                      setRow(0);
                      setClock(false);
                      setRan(false);
                    }}
                    aria-label={words("restart")}
                  >
                    <I.reset />
                  </button>
                  <button
                    className="btn"
                    disabled={needsLoad}
                    onClick={() => {
                      setClock(false);
                      setRow((index + 1) % check.rows.length);
                      if (index + 2 === check.rows.length) setRan(true);
                    }}
                    aria-label={words("cycle")}
                  >
                    <I.step />
                  </button>
                  <button
                    className="btn primary"
                    disabled={needsLoad}
                    onClick={() => {
                      if (index === check.rows.length - 1) setRow(0);
                      setClock(!clock);
                    }}
                  >
                    {clock ? <I.pause /> : <I.play />}
                    {words(clock ? "pause" : "run")}
                  </button>
                  <output>
                    #{index + 1} · {words("fetch")} {instruction(rowData.instruction!)} ·{" "}
                    {words("execute")}{" "}
                    {rowData.executed == null ? "—" : instruction(rowData.executed)} →{" "}
                    {rowData.got.Value}
                  </output>
                </div>
              )}
            </section>
            <Results
              {...{ index, check, words }}
              pick={(i) => {
                setClock(false);
                setTracing(false);
                setRow(identify ? 3 : i);
              }}
              trace={() => {
                setRow(check.first);
                setTracing(true);
                setClock(false);
                setGuide(false);
              }}
            />
          </div>
          {id === "half" && (ready || journal.halfExplanation) && (
            <section className="cs-path-transfer">
              <h2>{words("halfNote")}</h2>
              <label>
                {words("halfQuestion")}
                <textarea
                  maxLength={1000}
                  rows={2}
                  dir="auto"
                  value={journal.halfExplanation ?? ""}
                  onChange={(e) => update({ halfExplanation: e.currentTarget.value })}
                />
              </label>
            </section>
          )}
          {id === "alu" && success && (
            <section className="cs-path-transfer">
              <h2>{words("question")}</h2>
              <div>
                {(["carry", "overflow", "both", "neither"] as const).map((key, i) => (
                  <button
                    className="btn"
                    key={key}
                    aria-pressed={journal.flag === key}
                    onClick={() => update({ flag: key })}
                  >
                    {["Carry", "Overflow", "Carry + Overflow", "0"][i]}
                  </button>
                ))}
              </div>
              {journal.flag && journal.flag !== "overflow" && <p role="status">{words("test")}</p>}
              {ready && <p role="status">{words("reasoning")}</p>}
              <label>
                {words("explain")}
                <textarea
                  maxLength={1000}
                  rows={2}
                  value={journal.explanation ?? ""}
                  onChange={(e) => update({ explanation: e.target.value })}
                />
              </label>
            </section>
          )}
          {final && (
            <section className="cs-path-program">
              <label>
                {words("source")}
                <textarea
                  spellCheck={false}
                  maxLength={1000}
                  rows={8}
                  value={journal.program}
                  onChange={(e) => {
                    setRan(false);
                    setClock(false);
                    update({ program: e.target.value, finished: false });
                  }}
                />
              </label>
              <div>
                <h2>ROM</h2>
                <code>{firmware(project)}</code>
                <p>ADD 0–15 · XOR 0–15</p>
                {needsLoad && !compiled.error && <p role="status">{words("pending")}</p>}
                {compiled.error && <p role="alert">#{compiled.error} · ADD 0–15 / XOR 0–15</p>}
                <button
                  className="btn"
                  disabled={!compiled.data || compiled.data === firmware(project)}
                  onClick={() => {
                    if (!compiled.data) return;
                    edit(loadProgram(project, compiled.data).circuits.computer!);
                    setRow(0);
                  }}
                >
                  {words("install")}
                </button>
              </div>
            </section>
          )}
          <footer className="cs-path-actions">
            <button className="btn" onClick={() => transfer(project, id)}>
              <I.schematic />
              {words("open")}
            </button>
            {next ? (
              <button
                className="btn primary"
                disabled={!ready}
                onClick={proceed}
                data-package-chip=""
              >
                <I.chip />
                {words(project.circuits[next] ? "next" : "package")} <I.arrowRight />{" "}
                {stageName(next, locale)}
              </button>
            ) : !victory ? (
              <button
                className="btn primary"
                disabled={!ready}
                onClick={proceed}
                data-package-chip=""
              >
                {words("finish")} <I.check />
              </button>
            ) : (
              <button className="btn primary" onClick={() => downloadEvidence(project)}>
                <I.download />
                {words("evidence")}
              </button>
            )}
          </footer>
        </>
      )}
    </main>
  );
}
