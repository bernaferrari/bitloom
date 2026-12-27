import { useId, useMemo, useState, useSyncExternalStore } from "react";
import { editor, engine } from "../../state/editor";
import { useStore } from "../../state/store";
import { checkChallenge, challengeRows, shareView, storedChallenge, type ChallengeGoal } from "../../state/share";
import { electricalRevision } from "../../sim/electrics";
import { LIBRARY } from "../../model/library";
import { I } from "../icons";
import { BitArtMonitor } from "../BitArtMonitor";
import { shareText, type ShareCopyKey } from "./shareCopy";
import "./share.css";

const bin = (v: number, bits: number) => v.toString(2).padStart(bits, "0");

/**
 * A shared challenge's one goal card: how many switch combinations already light the lights like
 * the teacher's board, and the goal table one click away (a row sets the switches).
 */
export function ChallengeCard() {
  const project = useStore(editor, (s) => s.project);
  const active = useStore(editor, (s) => s.active);
  const locale = useStore(editor, (s) => s.locale);
  const view = useStore(shareView, (s) => s.view);
  const preview = view?.project.id === project.id && view.kind === "challenge" ? view.goal ?? null : null;
  const goal: ChallengeGoal | null = preview ?? (view?.project.id === project.id ? null : storedChallenge(project.id));
  if (!goal || active !== project.main) return null;
  return <Card goal={goal} preview={!!preview} locale={locale} />;
}

function Card({ goal, preview, locale }: { goal: ChallengeGoal; preview: boolean; locale: ReturnType<typeof editor.get>["locale"] }) {
  const project = useStore(editor, (s) => s.project);
  const [table, setTable] = useState(false);
  const id = useId();
  useSyncExternalStore(engine.subscribe, engine.getVersion);
  const text = (key: ShareCopyKey, vars?: Record<string, string | number>) => shareText(locale, key, vars);
  const revision = electricalRevision(project);
  const result = useMemo(() => (preview ? null : checkChallenge(goal, revision.source)), [goal, revision, preview]);
  const rows = useMemo(() => challengeRows(goal.inputs), [goal]);
  const right = result?.cases.filter((c) => c.pass).length ?? 0;
  const solved = !!result?.pass;
  const main = project.circuits[project.main]!;
  const inputPart = (label: string) => main.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === "input");
  const current = goal.inputs.map((io) => {
    const part = inputPart(io.label);
    return part ? engine.getInput(part.id) : 0;
  });
  const setRow = (row: number[]) => {
    goal.inputs.forEach((io, i) => {
      const part = inputPart(io.label);
      if (part) engine.setInput(part.id, row[i]!);
    });
  };

  const artCode = result && goal.artCode;
  return (
    <section className="cs-share-goal" data-solved={solved || undefined} data-art-goal={artCode ? "" : undefined} aria-labelledby={`${id}-title`}>
      {artCode && result ? (
        <BitArtMonitor id={`${id}-title`} code={artCode} result={result} locale={locale} current={current} setRow={setRow}/>
      ) : <>
      <header className="cs-share-goal-head">
        <span className="cs-share-goal-mark" aria-hidden>
          {solved ? <I.check size={16} /> : <I.flask size={16} />}
        </span>
        <div>
          <p className="cs-share-goal-kicker">{text("sharedChallenge")}</p>
          <h2 id={`${id}-title`} className="cs-share-goal-title">
            {solved ? text("solved") : text("goalTitle")}
          </h2>
        </div>
      </header>
      {!solved && <p className="cs-share-goal-body">{text("goalBody")}</p>}
      {result && (
        <div className="cs-share-goal-progress" role="status">
          <span className="cs-share-pips" aria-hidden>
            {result.cases.map((c, i) => (
              <span key={i} className="cs-share-pip" data-pass={c.pass || undefined} />
            ))}
          </span>
          <span className="cs-share-goal-count">{text("rowsRight", { n: right, total: result.cases.length })}</span>
        </div>
      )}
      </>}
      <button type="button" className="cs-share-goal-toggle" aria-expanded={table} aria-controls={`${id}-table`} onClick={() => setTable(!table)}>
        <span>{table ? text("hideTable") : text("showTable")}</span>
        <I.chevronDown size={14} aria-hidden className="cs-share-goal-caret" />
      </button>
      {table && (
        <div id={`${id}-table`} className="cs-share-goal-table-wrap">
          <table className="cs-share-goal-table">
            <thead>
              <tr>
                {goal.inputs.map((io) => (
                  <th key={`i-${io.label}`} scope="col">{io.label}</th>
                ))}
                {goal.outputs.map((io, i) => (
                  <th key={`o-${io.label}`} scope="col" className={i === 0 ? "cs-share-goal-split" : undefined}>{io.label}</th>
                ))}
                {result && (
                  <th scope="col">
                    <span className="cs-share-sr">{text("goal")}</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => {
                const live = row.every((v, i) => v === current[i]);
                const check = result?.cases[r];
                const pass = check?.pass;
                const inputs = row.map((v, i) => goal.inputs[i]!.label + "=" + v).join(", ");
                return (
                  <tr key={row.join(",")} data-live={live || undefined} onClick={() => setRow(row)}>
                    {row.map((v, i) => (
                      <td key={`i-${i}`} className="cs-share-mono">
                        {i === 0 ? (
                          <button type="button" aria-label={text("applyRow", { inputs })} aria-pressed={live}>
                            {bin(v, goal.inputs[i]!.bits ?? 1)}
                          </button>
                        ) : bin(v, goal.inputs[i]!.bits ?? 1)}
                      </td>
                    ))}
                    {goal.rows[r]!.map((v, i) => {
                      const { label, bits = 1 } = goal.outputs[i]!;
                      const got = check?.got[label];
                      const expected = bin(v, bits);
                      const actual = typeof got === "number" ? bin(got, bits) : got;
                      const mismatch = actual !== undefined && actual !== expected;
                      return (
                        <td key={`o-${i}`} className={i === 0 ? "cs-share-mono cs-share-goal-split" : "cs-share-mono"} data-high={v > 0 || undefined}>
                          {mismatch ? (
                            <>
                              <span className="cs-share-sr">{text("mismatch", { label, actual, expected })}</span>
                              <span aria-hidden="true"><del>{actual}</del>{expected}</span>
                            </>
                          ) : expected}
                        </td>
                      );
                    })}
                    {result && (
                      <td className="cs-share-goal-verdict" data-pass={pass || undefined}>
                        {pass ? <I.check size={13} aria-label={text("solved")} /> : <I.x size={13} aria-label={text("notSolved")} />}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
