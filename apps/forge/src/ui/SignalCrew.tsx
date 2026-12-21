import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { assemble } from "../cpu8/asm";
import { PALETTE } from "../cpu8/machine";
import { programUi, opPlain } from "../cpu8/programCopy";
import {
  campaignLength,
  crewMissions,
  crewSuites,
  ready,
  testCrew,
  type CrewBoard,
  type CrewFrame,
} from "../game/signalCrew";
import type { Locale } from "../i18n";
import type { Project } from "../model/types";
import { crewRecord, readCrew, saveCrew, type CrewSave } from "../state/signalCrew";
import { arcadeCopy } from "./arcadeCopy";
import { I } from "./icons";
import { machineText } from "./machineText";
import { crewCopy, crewDetails, crewRecords, masteryCopy } from "./signalCrewCopy";
import { guidedEdit, flow } from "./crewEditor";
import { sfx } from "./sound";
import "./signalCrew.css";

type Props = { locale: Locale; cpu?: Project; onOpen?: () => void };
const callsigns = ["Nova", "Pip", "Echo"];
const keys = ["↑", "→", "↓", "←", "↻"];
const atX = (cell: number) => (cell % 9) * 20 + 10;
const atY = (cell: number) => Math.floor(cell / 9) * 20 + 10;
const point = (cell: number) => String.fromCharCode(65 + (cell % 9)) + (1 + Math.floor(cell / 9));
function Badge({ index }: { index: number }) {
  return (
    <g fill="currentColor">
      {index === 0 ? (
        <path d="M-7-4h2v-2h4v-2h2v2h4v2h2v8H5v3H2V5h-4v2h-3V4h-2z" />
      ) : index === 1 ? (
        <path d="M-8-7h3v2h2v-1h6v1h2v-2h3v11H5v3H2V5h-4v2h-3V4h-3z" />
      ) : (
        <path d="M-4-7h8v2h2v3h3v5H6v2H3v2h-6V5h-3V3h-3v-5h3v-3h2z" />
      )}
      <rect x="-5" y="-3" width="10" height="6" rx="2" fill="var(--crew-sky)" />
      <path d="M-3-1h2v3h-2zm4 0h2v3H1z" />
    </g>
  );
}

function Board({
  board,
  frame,
  index,
  active,
  select,
  locale,
}: {
  board: CrewBoard;
  frame: CrewFrame;
  index: number;
  active: boolean;
  select: () => void;
  locale: Locale;
}) {
  const { run, outputs, read, fault } = frame;
  const w = crewCopy[locale];
  const cleared = !run.bolts.length && !fault;
  const name = callsigns[index]!;
  const gates = /[01]/.test(board.map);
  const gatePositions = Array.from(board.map, (cell, k) =>
    /[01]/.test(cell) ? point(k) + "=" + cell : "",
  )
    .filter(Boolean)
    .join(" ");
  const label = [
    name,
    point(run.position),
    w.left + " " + run.bolts.map(point).join(" "),
    gates ? "A=" + run.bit + " " + gatePositions : "",
    "IN " + board.inputs.join(" "),
    "OUT " + outputs.join(" "),
    w.slots + " " + outputs.length + "/" + board.limit,
    fault && w[fault],
  ]
    .filter(Boolean)
    .join(". ");
  return (
    <button
      type="button"
      data-crew-board={index}
      data-cleared={cleared}
      data-fault={fault}
      aria-pressed={active}
      aria-label={label}
      onClick={select}
    >
      <span data-crew-name="">
        <b>{name}</b>
        {gates && <span>A={run.bit}</span>}
        <strong>{fault ? "!" : cleared ? "✓" : "⚡" + run.bolts.length}</strong>
      </span>
      <svg viewBox="0 0 180 100" aria-hidden="true">
        {Array.from(board.map, (cell, i) => (
          <g key={i} transform={"translate(" + atX(i) + " " + atY(i) + ")"}>
            {cell === "#" ? (
              <>
                <rect x="-9" y="-9" width="18" height="18" rx="3" fill="var(--crew-wall)" />
                <path d="M-6-7H6" stroke="var(--crew-edge)" strokeWidth="2" />
              </>
            ) : cell === "0" || cell === "1" ? (
              <g data-crew-gate={run.bit === Number(cell)}>
                <rect
                  x="-8"
                  y="-8"
                  width="16"
                  height="16"
                  rx="2"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={run.bit === Number(cell) ? "3 2" : undefined}
                  strokeWidth="1.5"
                />
                <text x="0" y="4" textAnchor="middle" fontSize="12" fill="currentColor">
                  {cell}
                </text>
              </g>
            ) : run.bolts.includes(i) ? (
              <path d="M0-8H7L2-2H7L-4 8L-2 1H-7Z" fill="var(--crew-gold)" />
            ) : (
              <circle r="1.2" fill="var(--crew-edge)" />
            )}
          </g>
        ))}
        {run.previous.length > 0 && (
          <polyline
            points={[...run.previous, run]
              .map((s) => atX(s.position) + "," + atY(s.position))
              .join(" ")}
            fill="none"
            stroke="currentColor"
            opacity=".8"
            strokeWidth="1.75"
            strokeDasharray="4 3"
          />
        )}
        <g
          data-crew-bot=""
          style={
            {
              "--bot-x": atX(run.position) + "px",
              "--bot-y": atY(run.position) + "px",
            } as CSSProperties
          }
        >
          <Badge index={index} />
        </g>
      </svg>
      {board.inputs.length > 0 && (
        <span data-crew-tape="">
          <b>IN</b>
          {board.inputs.map((v, i) => (
            <span key={i} data-read={i < read} data-next={i === read}>
              {v}
            </span>
          ))}
        </span>
      )}
      <span data-crew-tape="">
        <b>OUT</b>
        {Array.from({ length: Math.max(board.limit, outputs.length) }, (_, i) => (
          <span key={i} data-command={outputs[i] !== undefined}>
            {keys[outputs[i]!] ?? outputs[i] ?? "·"}
          </span>
        ))}
      </span>
    </button>
  );
}

export function SignalCrewButton({
  locale,
  cpu,
  onOpen,
  renderButton,
}: Props & {
  renderButton?: (open: () => void, done: number, total: number) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(readCrew);
  const done = data.best.filter(Boolean).length;
  function update(value: CrewSave) {
    setData(value);
    saveCrew(value);
  }
  function launch() {
    onOpen?.();
    setOpen(true);
    sfx("pick");
  }
  return (
    <>
      {renderButton ? (
        renderButton(launch, done, crewMissions.length)
      ) : (
        <button type="button" data-crew-start="" onClick={launch}>
          <I.terminal />
          <span>
            Signal Crew · {done}/{crewMissions.length}
            <small>{crewCopy[locale].invite}</small>
          </span>
          <I.chevron />
        </button>
      )}
      {open &&
        createPortal(
          <Lab
            data={data}
            update={update}
            close={() => setOpen(false)}
            locale={locale}
            cpu={cpu}
          />,
          document.body,
        )}
    </>
  );
}

function Lab({
  data,
  update,
  close,
  locale,
  cpu,
}: Props & { data: CrewSave; update: (value: CrewSave) => void; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const report = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLPreElement>(null);
  const t = machineText(locale),
    w = crewCopy[locale],
    labels = crewDetails[locale];
  const { index, best, drafts } = data;
  const [page, setPage] = useState(0);
  const suite = crewSuites[index]!;
  const mission = suite[page]!;
  const total = suite.length * 3;
  const mastery = masteryCopy[locale];
  const fromScratch = index >= campaignLength;
  const names = [
    ...w.missions,
    ...mastery.levels.map(([name, goal, clue]) => [name, goal, mastery.blank, clue]),
  ];
  const [title, goal, idea, hint] = names[index]!;
  const [showOps, setShowOps] = useState(false);
  const campaignDone = best.slice(0, campaignLength).every(Boolean);
  const stars = best.filter((b, i) => b && b.size <= crewMissions[i]!.target).length;
  const missingStar = best.findIndex((b, i) => b && b.size > crewMissions[i]!.target);
  const [active, setActive] = useState(0);
  const [mine, setMine] = useState(!!cpu);
  const [preview, setPreview] = useState<string>();
  const [batch, setBatch] = useState<ReturnType<typeof testCrew>>();
  const result = batch?.runs[page];
  const [playing, setPlaying] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const source = preview ?? drafts[index]!;
  const record = best[index];
  const fastest = data.fastest[index];
  const [short, fast, slow, challenge] = crewRecords[locale];
  const count = best.filter(Boolean).length;
  const current = mission.boards.map((b, i) => {
    const lane = result?.lanes[i];
    return lane ? lane[Math.min(lane.length - 1, cursor)]! : ready(b);
  });
  const selected = current[active]!;
  const [editing, setEditing] = useState<number>();
  const edit = guidedEdit(mission, source);
  const line = result?.error?.line ?? selected.line ?? editing;
  const trace = result?.lanes[active];
  const signal = flow(selected, trace?.[Math.min(cursor, trace.length - 1) - 1]);
  const size = result?.size ?? assemble(source).words.length;
  const complete = !!result && cursor === result.cycles;
  const passed = complete && batch?.passed === true;
  const needTest = complete && result.passed && !passed;
  const faulty = current.findIndex((f) => f.fault);
  const problem = selected.fault ? active : faulty;
  const failure = current[problem];

  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  useLayoutEffect(() => {
    const area = box.current;
    if (!area || !line) return;
    const style = getComputedStyle(area);
    const h = parseFloat(style.lineHeight);
    const top = parseFloat(style.paddingTop) + h * (line - 1);
    if (top < area.scrollTop || top + h > area.scrollTop + area.clientHeight)
      area.scrollTop = top - (area.clientHeight - h) / 2;
  }, [line]);

  function seek(n: number, tests = batch, round = page) {
    if (!tests) return;
    const trace = tests.runs[round]!;
    setCursor(n);
    if (
      n !== trace.cycles &&
      n === cursor + 1 &&
      trace.lanes.some((l) => l[n]?.step?.out !== undefined)
    )
      sfx("tick");
    if (n === trace.cycles) {
      setPlaying(false);
      if (tests.passed) {
        const revised = crewRecord(data, source, tests);
        if (revised !== data) update(revised);
        sfx("success");
      } else {
        const bad = trace.lanes.findIndex((l) => l.at(-1)!.fault);
        const missing = trace.lanes.findIndex((l) => l.at(-1)!.run.bolts.length);
        if (bad >= 0 || missing >= 0) setActive(bad >= 0 ? bad : missing);
      }
    }
  }
  useEffect(() => {
    if (!playing || !result || complete) return;
    const timer = setTimeout(() => seek(cursor + 1), result.cycles > 25 ? 125 : 330);
    return () => clearTimeout(timer);
  });
  function execute(action: "run" | "step" | "check") {
    if (playing && action === "run") {
      setPlaying(false);
      return;
    }
    setEditing(undefined);
    const fresh = !result || complete;
    const tests = batch ?? testCrew(index, source, mine ? cpu : undefined);
    const round = action === "check" && tests.firstMiss >= 0 ? tests.firstMiss : page;
    const trace = tests.runs[round]!;
    setPage(round);
    setBatch(tests);
    setPlaying(action === "run" && trace.cycles > 0);
    const start = fresh ? 0 : cursor;
    seek(
      action === "check" ? trace.cycles : Math.min(trace.cycles, start + Number(action === "step")),
      tests,
      round,
    );
  }
  function reset() {
    setBatch(undefined);
    setPlaying(false);
    setCursor(0);
    setEditing(undefined);
  }
  function go(to: number) {
    reset();
    setPage(0);
    setPreview(undefined);
    setActive(0);
    setShowHint(false);
    setShowOps(false);
    update({ ...data, index: to });
    dialog.current?.scrollTo(0, 0);
    if (box.current) box.current.scrollTop = 0;
    sfx("pick");
  }
  function change(value: string, focusLine?: number) {
    if (value.length > 4096) return;
    reset();
    setEditing(focusLine);
    if (preview !== undefined) {
      setPreview(value);
      return;
    }
    const copies = drafts.slice();
    copies[index] = value;
    update({ ...data, drafts: copies });
  }
  function insert(template: string) {
    const area = box.current;
    if (!area) return;
    const before = source.slice(0, area.selectionStart),
      after = source.slice(area.selectionEnd);
    const text = (before && !before.endsWith("\n") ? "\n" : "") + template;
    const next = before + text + (after && !after.startsWith("\n") ? "\n" : "") + after;
    if (next.length > 4096) return;
    change(next);
    requestAnimationFrame(() => {
      area.focus();
      area.setSelectionRange(before.length + text.length, before.length + text.length);
    });
  }
  function previewSource(value?: string) {
    reset();
    setPreview(value);
  }
  const firstLoad = /^(\s*LDI\(\s*)\d+(\s*,\s*R0\s*\))/im;
  const instruction = source.match(firstLoad);
  const direction = instruction && Number(instruction[0].match(/\d+/)?.[0]);
  const message = result?.error
    ? programUi(locale, "line", { n: result.error.line }) + " · " + result.error.message
    : failure?.fault
      ? callsigns[problem] + " · " + w[failure.fault] + " " + (failure.detail ?? "")
      : passed
        ? count === crewMissions.length
          ? mastery.complete + " · ★ " + stars + "/" + crewMissions.length
          : campaignDone && !fromScratch
            ? w.all
            : labels.solved
        : needTest
          ? labels.missing
          : complete
            ? size
              ? w.wrong
              : fromScratch
                ? mastery.blank
                : w.empty
            : w.ready;
  const wonStar = passed && size <= mission.target;
  const showReport = () => {
    setPlaying(false);
    report.current?.showModal();
  };
  const viewMission = (i: number) => {
    report.current?.close();
    go(i);
  };
  const totalBoards = crewSuites.reduce((sum, suite) => sum + suite.length * 3, 0);
  const solvedBoards = crewSuites.reduce(
    (sum, suite, i) => sum + (best[i] ? suite.length * 3 : 0),
    0,
  );
  const nextIndex = crewMissions
    .map((_, i) => (index + 1 + i) % crewMissions.length)
    .find((n) => !best[n]);
  return (
    <dialog
      ref={dialog}
      data-crew=""
      role="dialog"
      aria-label="Signal Crew"
      onCancel={close}
      onKeyDown={(e) => {
        e.stopPropagation();
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
          e.preventDefault();
          execute("run");
        }
      }}
    >
      <dialog
        ref={report}
        role="dialog"
        data-crew-report=""
        aria-label={mastery.records}
        onCancel={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <header>
          <div>
            <small>Signal Crew</small>
            <h2>{count === crewMissions.length ? mastery.complete : mastery.records}</h2>
          </div>
          <button type="button" aria-label={t.close} onClick={() => report.current?.close()}>
            <I.x />
          </button>
        </header>
        <div data-crew-stats="">
          <b>
            ★ {stars}/{crewMissions.length}
          </b>
          <span>
            {labels.boards} · {solvedBoards}/{totalBoards}
          </span>
        </div>
        <div data-crew-results="">
          <div>
            <span></span>
            <b>{short}</b>
            <b>{fast}</b>
          </div>
          {crewMissions.map((entry, i) => {
            const record = best[i];
            const won = record && record.size <= entry.target;
            return (
              <button
                type="button"
                key={entry.id}
                data-earned={!!record}
                onClick={() => viewMission(i)}
              >
                <span>
                  <b>{record ? (won ? "★" : "✓") : i + 1}</b> {names[i]![0]}
                </span>
                <code>
                  {record?.size ?? "–"} / {entry.target}
                </code>
                <code>{data.fastest[i]?.cycles ?? "–"}</code>
              </button>
            );
          })}
        </div>
        <footer>
          <small>
            {short} · {w.units}
            <br />
            {fast} · {mastery.time}
          </small>
          {nextIndex !== undefined ? (
            <button type="button" data-crew-course="" onClick={() => viewMission(nextIndex)}>
              {nextIndex >= campaignLength ? mastery.action : t.next}
              <I.arrowRight />
            </button>
          ) : missingStar >= 0 ? (
            <button type="button" data-crew-course="" onClick={() => viewMission(missingStar)}>
              {mastery.review}
              <I.arrowRight />
            </button>
          ) : (
            <button type="button" data-crew-exit="" onClick={close}>
              {t.close} · Signal Crew
            </button>
          )}
        </footer>
      </dialog>
      <div data-crew-main="">
        <header data-crew-head="">
          <button type="button" data-crew-close="" onClick={close} aria-label={t.close}>
            <I.arrowLeft /> {t.close}
          </button>
          <button type="button" data-crew-summary="" title={mastery.records} onClick={showReport}>
            <b>Signal Crew</b>
            <small>
              {count}/{crewMissions.length}
            </small>
            <I.chevronDown size={16} />
          </button>
          <div data-crew-tabs="">
            {crewMissions.map((stage, i) => (
              <button
                type="button"
                key={stage.id}
                data-crew-master={i >= campaignLength}
                aria-label={i + 1 + " · " + names[i]![0]}
                title={names[i]![0]}
                aria-pressed={index === i}
                onClick={() => go(i)}
              >
                {best[i] ? (best[i]!.size <= stage.target ? "★" : "✓") : i + 1}
              </button>
            ))}
          </div>
        </header>
        <div data-crew-intro="">
          <div data-crew-title="">
            <h1>
              {fromScratch && <small>{mastery.heading}</small>}
              {title}
            </h1>
            {suite.length > 1 && (
              <div data-crew-pages="">
                <button
                  type="button"
                  aria-label={t.previous}
                  disabled={page === 0}
                  onClick={() => {
                    reset();
                    setPage(page - 1);
                  }}
                >
                  <I.arrowLeft size={16} />
                </button>
                <span>
                  {labels.boards} {page * 3 + 1}–{page * 3 + 3} / {total}
                </span>
                <button
                  type="button"
                  aria-label={t.next}
                  disabled={page === suite.length - 1}
                  onClick={() => {
                    reset();
                    setPage(page + 1);
                  }}
                >
                  <I.arrowRight size={16} />
                </button>
              </div>
            )}
          </div>
          <p>{goal}</p>
        </div>
        <div data-crew-stage="">
          {mission.boards.map((board, i) => (
            <Board
              key={mission.id + i}
              board={board}
              frame={current[i]!}
              index={i}
              active={active === i}
              select={() => setActive(i)}
              locale={locale}
            />
          ))}
        </div>
        <div
          data-crew-feedback=""
          data-success={passed}
          data-error={!!result && !passed && (complete || faulty >= 0)}
        >
          <span role="status">
            {passed && (wonStar ? "★ " : "✓ ")}
            {complete && size > 0 && !result.error && (
              <b>
                {batch!.cleared}/{total} ·{" "}
              </b>
            )}
            {message}
          </span>
          {needTest && (
            <button type="button" data-crew-next="" onClick={() => execute("check")}>
              {labels.failure}
              <I.arrowRight />
            </button>
          )}
          {passed && nextIndex !== undefined && (
            <button type="button" data-crew-next="" onClick={() => go(nextIndex)}>
              {nextIndex >= campaignLength && !fromScratch ? mastery.action : t.next}
              <I.arrowRight />
            </button>
          )}
          {passed && nextIndex === undefined && (
            <button type="button" data-crew-next="" onClick={showReport}>
              {mastery.records}
              <I.arrowRight />
            </button>
          )}
          {!passed && !needTest && (
            <div data-crew-legend="">
              {keys.map((symbol, i) =>
                index === 0 ? (
                  i < 4 && (
                    <button
                      type="button"
                      key={symbol}
                      aria-pressed={direction === i}
                      onClick={() =>
                        change(
                          instruction
                            ? source.replace(firstLoad, (_, a, b) => a + i + b)
                            : "LDI(" + i + ", R0)\n" + source,
                          1,
                        )
                      }
                    >
                      {i} {symbol}
                    </button>
                  )
                ) : (
                  <span key={symbol}>
                    {i} {i === 4 ? w.flip : symbol}
                  </span>
                ),
              )}
            </div>
          )}
        </div>
        <div data-crew-work="">
          <div data-crew-edit="">
            <div data-crew-tools="">
              <button type="button" data-crew-run="" onClick={() => execute("run")}>
                {playing ? <I.pause /> : <I.play />}
                {programUi(locale, playing ? "pause" : "run")}
              </button>
              <button
                type="button"
                data-crew-step=""
                disabled={playing}
                onClick={() => execute("step")}
              >
                <I.step />
                {t.step}
              </button>
              <button type="button" data-crew-check="" onClick={() => execute("check")}>
                <I.check />
                {labels.verify} · {total}
              </button>
              <button
                type="button"
                title={programUi(locale, "reset")}
                aria-label={programUi(locale, "reset")}
                onClick={reset}
              >
                <I.reset />
              </button>
            </div>
            <div data-crew-code="">
              <pre ref={gutter} aria-hidden="true">
                {source
                  .split("\n")
                  .map((_, i) => i + 1)
                  .join("\n")}
              </pre>
              <textarea
                ref={box}
                onScroll={(e) => {
                  if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
                }}
                wrap="off"
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                maxLength={4096}
                data-active-line={line}
                style={line ? ({ "--crew-line": line - 1 } as CSSProperties) : undefined}
                aria-label={programUi(locale, "code")}
                value={source}
                onChange={(e) => change(e.target.value)}
              />
            </div>
            {edit && (
              <div data-crew-choices="" data-choices={edit.options.length}>
                <small>{programUi(locale, "line", { n: edit.line })}</small>
                {edit.options.map(({ code, label }) => (
                  <button
                    type="button"
                    key={label}
                    aria-pressed={code === source}
                    onClick={() => change(code, edit.line)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <div data-crew-editor-foot="">
              {preview !== undefined ? (
                <>
                  <button type="button" onClick={() => previewSource()}>
                    <I.undo size={14} />
                    {arcadeCopy[locale][2]}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const copies = drafts.slice();
                      copies[index] = preview;
                      update({ ...data, drafts: copies });
                      setPreview(undefined);
                    }}
                  >
                    {labels.apply}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => previewSource(mission.starter)}
                    disabled={source === mission.starter}
                  >
                    {fromScratch ? mastery.clear : w.starter}
                  </button>
                  {record && (
                    <button
                      type="button"
                      data-crew-best=""
                      onClick={() => previewSource(record.source)}
                    >
                      {short} · {record.size}
                    </button>
                  )}
                  {fastest && fastest.source !== record?.source && (
                    <button
                      type="button"
                      data-crew-fast=""
                      onClick={() => previewSource(fastest.source)}
                    >
                      {fast} · {fastest.cycles}
                    </button>
                  )}
                </>
              )}
              {cpu ? (
                <label>
                  <input
                    type="checkbox"
                    checked={mine}
                    onChange={(e) => {
                      setMine(e.target.checked);
                      reset();
                    }}
                  />
                  {t.yourChip}
                </label>
              ) : (
                <small>Mini-Beta</small>
              )}
            </div>
          </div>
          <aside>
            <div data-crew-metrics="">
              <b>
                {w.size} · {size}
              </b>
              <span title={w.goal}>
                ★ ≤ {mission.target} {w.units}
              </span>
            </div>
            <div data-crew-registers="">
              <b>{callsigns[active]}</b>
              {selected.registers.map((v, i) => (
                <span key={i}>
                  R{i} <strong>{v}</strong>
                </span>
              ))}
            </div>
            {result && result.cycles > 0 ? (
              <div data-crew-scrub="">
                <small>{line && programUi(locale, "line", { n: line })}</small>
                <div data-crew-events="" style={{"--played":cursor/result.cycles*100+"%"} as CSSProperties}>
                  <div aria-hidden="true">
                    {trace?.map((frame, i) => frame.step?.out !== undefined && (
                      <span key={i} data-past={i <= cursor} style={{"--at":i/result.cycles*100+"%"} as CSSProperties}/>
                    ))}
                  </div>
                <input
                  type="range"
                  min={0}
                  max={result.cycles}
                  value={cursor}
                  aria-label={t.rewind}
                  aria-valuetext={cursor + " / " + result.cycles + (signal ? " · " + signal : "")}
                  onChange={(e) => {
                    setPlaying(false);
                    seek(e.target.valueAsNumber);
                  }}
                />
                </div>
                <small>
                  {cursor}/{result.cycles}
                </small>
              </div>
            ) : (
              <small>{w.guide}</small>
            )}
            {signal && <code data-crew-flow="">{signal}</code>}
            {passed && (
              <small data-crew-timing="">
                {slow} · {programUi(locale, "steps", { n: batch!.cycles })}
              </small>
            )}
            <p>{passed && mission.id === "loop" && batch!.cycles > 8 ? challenge : idea}</p>
            <div data-crew-help="">
              <button
                type="button"
                data-crew-hint=""
                aria-expanded={showHint}
                onClick={() => {
                  setShowHint(!showHint);
                  setShowOps(false);
                }}
              >
                <I.help size={15} />
                {w.hint}
                <I.chevronDown size={15} />
              </button>
              <button
                type="button"
                data-crew-ref=""
                aria-expanded={showOps}
                onClick={() => {
                  setShowOps(!showOps);
                  setShowHint(false);
                }}
              >
                <I.terminal size={15} />
                {programUi(locale, "instructions")}
                <I.chevronDown size={15} />
              </button>
            </div>
            {showHint && <p data-crew-clue="">{hint}</p>}
            {showOps && (
              <div data-crew-ops="">
                {PALETTE.map((op) => (
                  <button type="button" key={op.name} onClick={() => insert(op.template)}>
                    <code>{op.template}</code>
                    <span>{opPlain(locale, op.name)}</span>
                  </button>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </dialog>
  );
}
