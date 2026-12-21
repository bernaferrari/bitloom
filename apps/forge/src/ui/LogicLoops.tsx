import { BeatCode } from "./BeatCode";
import type { Project } from "../model/types";
import { useMemo, useState, useRef, useEffect, type PointerEvent, type CSSProperties } from "react";
import type { Locale } from "../i18n";
import { label, ops, type artHardware } from "../game/bitArt";
import {
  checks,
  readLoops,
  saveLoops,
  playPatch,
  steps,
  on,
  rotate,
  nudge,
  packMix,
  unpackMix,
  type Mix,
  type Patch,
} from "../game/logicLoops";
import { loopWav, renderBar } from "../game/loopAudio";
import { studioCopy } from "./bitArtCopy";
import { machineText } from "./machineText";
import { repairCopy } from "./repairCopy";
import { loopCopy } from "./loopCopy";
import { I } from "./icons";
import { useLoopPlayer } from "./useLoopPlayer";
import "./logicLoops.css";

type Props = {
  locale: Locale;
  cpu?: Project;
  hardware: ReturnType<typeof artHardware>;
  back: () => void;
};
function download(masks: number[], bpm: number) {
  const data = loopWav(renderBar(masks, bpm));
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([data], { type: "audio/wav" }));
  link.download = "Logic-Loops-" + bpm + "bpm.wav";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
function Pads({
  mask,
  beat,
  edit,
  name,
  columns = steps,
}: {
  mask: number;
  beat: number;
  name: string;
  columns?: number[];
  edit?: (mask: number, remember: boolean) => void;
}) {
  const stroke = useRef<{ last: number; high: boolean; mask: number } | null>(null);
  function paint(e: PointerEvent<HTMLButtonElement>) {
    const line = stroke.current;
    if (!line || !edit || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const target = document.elementFromPoint(e.clientX, e.clientY);
    if (
      !(target instanceof HTMLButtonElement) ||
      target.parentElement !== e.currentTarget.parentElement
    )
      return;
    const end = Number(target.dataset.step);
    if (!Number.isInteger(end) || end === line.last) return;
    // Interpolate fast swipes and paint every touched step to the first pad's
    // state, so doubling back never erases a note.
    for (let i = Math.min(line.last, end); i <= Math.max(line.last, end); i++) {
      line.mask = line.high ? line.mask | (1 << i) : line.mask & ~(1 << i);
    }
    line.last = end;
    edit(line.mask, false);
  }
  return (
    <div
      data-pads=""
      aria-label={edit ? undefined : name + " " + columns.map((i) => on(mask, i)).join("")}
      role={edit ? undefined : "img"}
    >
      {columns.map((i) =>
        edit ? (
          <button
            type="button"
            key={i}
            data-step={i}
            aria-label={name + " " + (i + 1)}
            aria-pressed={!!on(mask, i)}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              stroke.current = { last: i, high: !on(mask, i), mask: mask ^ (1 << i) };
              edit(stroke.current.mask, true);
            }}
            onPointerMove={paint}
            onLostPointerCapture={() => {
              stroke.current = null;
            }}
            onClick={(event) => {
              if (event.detail === 0) edit(mask ^ (1 << i), true);
            }}
            data-now={beat === i}
          />
        ) : (
          <i key={i} data-on={!!on(mask, i)} data-now={beat === i} />
        ),
      )}
    </div>
  );
}

const shortRows = [steps.slice(0, 8), steps.slice(8)];
function useShortRows() {
  const [small, setSmall] = useState(() => window.matchMedia("(max-width: 620px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 620px)");
    const change = () => setSmall(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  return small;
}
export function LogicLoops({ locale, hardware, back, cpu }: Props) {
  const short = useShortRows();
  const [coding, setCoding] = useState(false);
  const t = machineText(locale),
    r = repairCopy(locale),
    w = loopCopy(locale);
  const [save, setSave] = useState(readLoops);
  const [index, setIndex] = useState(() => checks[save.level]?.edit[0] ?? 0);
  const [target, setTarget] = useState(false);
  const [history, setHistory] = useState<Mix[]>([]);
  const [advice, setAdvice] = useState("");
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState("");
  const [pending, setPending] = useState<Mix>();
  const { level, wins } = save;
  const check = checks[level];
  const mix = check ? save.drafts[level]! : save.mix;
  const track = mix.tracks[index]!;
  const masks = useMemo(
    () => mix.tracks.map((p) => playPatch(p, hardware.gates)),
    [mix, hardware.gates],
  );
  const unsolved = checks.findIndex((_, n) => !wins.includes(n));
  const solved = check && masks.every((m, i) => m === check.goal[i]);
  const { playing, beat, error, toggle } = useLoopPlayer(
    check && target ? check.goal : masks,
    mix.bpm,
  );
  function store(next: typeof save) {
    setSave(next);
    saveLoops(next);
  }
  function go(next: number, studio = save.mix) {
    setCoding(false);
    store({ ...save, level: next, mix: studio });
    setTarget(false);
    setIndex(checks[next]?.edit[0] ?? 0);
    setAdvice("");
    setHistory([]);
    setOpen(false);
    setCode("");
    setPending(undefined);
    setCopied(false);
  }
  function update(value: Mix, remember = true) {
    if (remember) setHistory([...history.slice(-39), mix]);
    setTarget(false);
    setAdvice("");
    setCopied(false);
    if (!check) {
      store({ ...save, mix: value });
      return;
    }
    const drafts = save.drafts.slice();
    drafts[level] = value;
    const match = value.tracks.every((p, k) => playPatch(p, hardware.gates) === check.goal[k]);
    store({ ...save, drafts, wins: match && !wins.includes(level) ? [...wins, level] : wins });
  }
  function edit(changes: Partial<Patch>, remember = true) {
    const tracks = mix.tracks.slice();
    tracks[index] = { ...track, ...changes };
    update({ ...mix, tracks }, remember);
  }
  function hint() {
    if (!check) return;
    const k =
      masks[index] !== check.goal[index] ? index : masks.findIndex((m, i) => m !== check.goal[i]);
    if (k < 0) return;
    setIndex(k);
    const p = mix.tracks[k]!;
    const h = nudge(p, check.goal[k]!, check.shift);
    if (h)
      setAdvice(
        h.op !== undefined
          ? label[h.op]
          : w[12] + " " + ((h.offset - p.offset + 16) % 16 === 1 ? "→" : "←"),
      );
  }
  async function copy() {
    const text = packMix(mix);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCode(text);
      setOpen(true);
    }
  }
  const activeGoal = check?.goal[index];
  const trackName = w[2 + index]!;
  const codeMix = unpackMix(code);
  return (
    <section data-loops="">
      <div data-loop-title="">
        <h1>Logic Loops</h1>
        <div>
          {[w[0], w[1]].map((name, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={!coding && !!check === (i === 0)}
              onClick={() => go(i ? -1 : Math.max(0, unsolved))}
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={coding}
            onClick={() => {
              if (playing) toggle();
              go(-1);
              setCoding(true);
            }}
          >
            <I.code />
            Mini-Beta
          </button>
        </div>
        <button type="button" onClick={back}>
          <I.play /> Pixel Run
        </button>
      </div>
      {coding ? (
        <BeatCode
          locale={locale}
          cpu={cpu}
          masks={masks}
          bpm={mix.bpm}
          download={download}
          send={(next) => {
            go(-1, next);
            setHistory([save.mix]);
          }}
        />
      ) : (
        <>
          <p>{check ? (check.shift ? w[10] : w[9]) : w[11]}</p>
          <section data-mixer="">
            <div data-transport="">
              <button type="button" data-listen="" aria-pressed={playing} onClick={toggle}>
                {playing ? <I.pause /> : <I.play />}
                {playing ? w[6] : w[5]}
              </button>
              {check && (
                <div>
                  {[w[7], w[8]].map((name, i) => (
                    <button
                      type="button"
                      key={name}
                      aria-pressed={target === !!i}
                      onClick={() => setTarget(!!i)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
              <label>
                <input
                  type="range"
                  aria-label="BPM"
                  aria-valuetext={mix.bpm+" BPM"}
                  style={{"--played":((mix.bpm-60)/120)*100+"%"} as CSSProperties}
                  min={60}
                  max={180}
                  value={mix.bpm}
                  onChange={(e) => update({ ...mix, bpm: e.target.valueAsNumber }, false)}
                />
                <span data-tempo="">{mix.bpm} BPM</span>
              </label>
            </div>
            {error && <span role="alert">{w[17]}</span>}
            <div data-loop-timeline="" aria-hidden="true">
              <span>
                {check ? String(level + 1).padStart(2, "0") + " / " + checks.length : w[25]}
              </span>
              <div data-pads="">
                {steps.map((i) => (
                  <small key={i} data-current={beat === i}>
                    {i + 1}
                  </small>
                ))}
              </div>
            </div>
            <div data-track-rack="" role="group" aria-label={w[25]}>
              {mix.tracks.map((p, k) => {
                const editable = !check || check.edit.includes(k);
                const match = check && check.goal[k] === masks[k];
                return (
                  <button
                    type="button"
                    data-voice={k}
                    key={k}
                    aria-pressed={index === k}
                    disabled={!editable}
                    onClick={() => {
                      setIndex(k);
                      setAdvice("");
                    }}
                  >
                    <b>
                      {w[2 + k]}
                      {editable && (check ? (match ? " ✓" : " ●") : "")}
                    </b>
                    <Pads
                      mask={check && target ? check.goal[k]! : masks[k]!}
                      beat={beat}
                      name={w[2 + k]!}
                    />
                    <small>{label[p.op]}</small>
                  </button>
                );
              })}
            </div>
            <div data-patch="" data-voice={index}>
              <div data-track-head="">
                <b>{trackName}</b>
                {hardware.installed.has(track.op) && (
                  <span>
                    <I.chip />
                    {t.yourChip} · {label[track.op]}
                  </span>
                )}
                {(!check || check.shift) && (
                  <div>
                    <button
                      type="button"
                      aria-label={w[12] + " ←"}
                      onClick={() => edit({ offset: (track.offset + 15) % 16 })}
                    >
                      <I.arrowLeft />
                    </button>
                    <span>
                      {w[12]} · {track.offset}
                    </span>
                    <button
                      type="button"
                      aria-label={w[12] + " →"}
                      onClick={() => edit({ offset: (track.offset + 1) % 16 })}
                    >
                      <I.arrowRight />
                    </button>
                  </div>
                )}
              </div>
              {(short && !check ? shortRows : [steps]).map((columns) => (
                <div key={columns[0]} data-loop-slice={columns.length}>
                  {columns.length === 8 && (
                    <div data-line="numbers" aria-hidden="true">
                      <b />
                      <div data-pads="">
                        {columns.map((i) => (
                          <small key={i}>{i + 1}</small>
                        ))}
                      </div>
                    </div>
                  )}
                  {(
                    [
                      ["A", track.a],
                      ["B", rotate(track.b, track.offset)],
                      [label[track.op], masks[index]!],
                      [w[8], activeGoal],
                    ] as const
                  ).map(([name, mask], k) => {
                    if (mask === undefined) return null;
                    return (
                      <div key={k} data-line={k}>
                        <b>{name}</b>
                        <Pads
                          columns={columns}
                          mask={mask}
                          beat={beat}
                          name={name}
                          edit={
                            check || k > 1
                              ? undefined
                              : (value, remember) =>
                                  edit(
                                    k === 0
                                      ? { a: value }
                                      : { b: rotate(value, (16 - track.offset) % 16) },
                                    remember,
                                  )
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <div data-loop-ops="">
              {ops.map((op, i) => (
                <button
                  key={op}
                  type="button"
                  aria-pressed={op === track.op}
                  onClick={() => edit({ op })}
                >
                  <b>{label[op]}</b>
                  <span>{studioCopy[locale][6 + i]}</span>
                </button>
              ))}
            </div>
          </section>
          <div data-loop-actions="">
            <button
              type="button"
              disabled={!history.length}
              onClick={() => {
                update(history.at(-1)!, false);
                setHistory(history.slice(0, -1));
              }}
            >
              <I.undo />
              {w[24]}
            </button>
            {check ? (
              <>
                <button type="button" onClick={() => update(check.start)}>
                  <I.reset />
                  {r.reset}
                </button>
                {solved ? (
                  <>
                    <span role="status">✓ {w[30]}</span>
                    <button type="button" onClick={() => setPending(mix)}>
                      {w[26]}
                    </button>
                    <button
                      type="button"
                      data-loop-next=""
                      onClick={() =>
                        go(
                          checks
                            .map((_, i) => (level + 1 + i) % checks.length)
                            .find((n) => !wins.includes(n)) ?? -1,
                        )
                      }
                    >
                      {unsolved < 0 ? w[1] : t.next}
                      <I.arrowRight />
                    </button>
                  </>
                ) : (
                  <>
                    <span role="status">
                      {w[21]} ·{" "}
                      {steps.filter((i) => on(masks[index]!, i) === on(activeGoal!, i)).length}/16
                    </span>
                    <button type="button" onClick={hint}>
                      {advice || r.hint}
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <button type="button" onClick={copy}>
                  <I.copy />
                  {copied ? r.copied : w[14]}
                </button>
                <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
                  {w[13]}
                </button>
                <button type="button" onClick={() => download(masks, mix.bpm)}>
                  <I.download />
                  {w[23]}
                </button>
              </>
            )}
          </div>
          {check && (
            <div data-checks="">
              {checks.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={w[0] + " " + (i + 1)}
                  aria-pressed={i === level}
                  onClick={() => go(i)}
                >
                  {wins.includes(i) ? "✓ " : ""}
                  {String(i + 1).padStart(2, "0")}
                </button>
              ))}
            </div>
          )}
          {!check && open && (
            <div data-loop-import="">
              <input
                type="text"
                placeholder={w[15]}
                aria-label={w[15]}
                value={code}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  setCode(e.target.value);
                  setPending(undefined);
                }}
              />
              <button type="button" disabled={!codeMix} onClick={() => setPending(codeMix)}>
                {w[22]}
              </button>
              {code && !codeMix && <span role="alert">{w[16]}</span>}
            </div>
          )}
          {pending && (
            <div data-loop-import="">
              <strong>{w[27]}</strong>
              <button type="button" onClick={() => setPending(undefined)}>
                {w[28]}
              </button>
              <button
                type="button"
                data-loop-next=""
                onClick={() => {
                  go(-1, pending);
                  setHistory([save.mix]);
                }}
              >
                {w[22]}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
