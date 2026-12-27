import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "../i18n";
import { I } from "../ui/icons";
import { useStore } from "../state/store";
import { desk, setNote, canDiscard } from "./reviewSession";
import {
  gradebook,
  gradebookCSV,
  matches,
  type Gradebook,
  type Selection,
  type Assignment,
  type Criterion,
} from "./gradebook";
import { FORWARD_CRITERIA, forwardingLabel } from "./forwarding";
import { forwardWords } from "./forwardWords";
import { stages, stageName, isStage } from "./path";
import { readEvidence } from "./record";
import { reviewWords } from "./reviewWords";
import { Submission } from "./Submission";
import "./studentWork.css";

type Props = { files: File[]; locale: Locale; invalid: string; close: string; reset: () => void };
type Result = Awaited<ReturnType<typeof readEvidence>>;
type Load =
  | { kind: "pending"; count: number }
  | { kind: "ready" }
  | { kind: "error"; reason: "limit" | "error" };

export default function ReviewDesk({ files, locale, invalid, close, reset }: Props) {
  const multi = files.length > 1;
  const { through, hardwareThrough, filter, index, rows: checked } = useStore(desk, (s) => s);
  const forward = through === "forwarding";
  const queued = forward
    ? (checked?.filter((row) => row.forwarding === "available").length ?? 0)
    : 0;
  const total = queued || files.length;
  const [batch, setBatch] = useState<Load>(
    checked && !queued ? { kind: "ready" } : { kind: "pending", count: 0 },
  );

  const [review, setReview] = useState<Result | "invalid">();
  const previous = useRef<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const w = reviewWords(locale);
  const canLeave = () => canDiscard(w("discard"));
  function changeAssignment(next: Assignment) {
    const waiting = next === "forwarding" && checked?.some((row) => row.forwarding === "available");
    setBatch(waiting ? { kind: "pending", count: 0 } : { kind: "ready" });
    desk.set({
      through: next,
      hardwareThrough: next === "forwarding" ? hardwareThrough : next,
      filter: "all",
    });
  }
  useEffect(() => {
    if (!multi || (checked && !queued)) return;
    const controller = new AbortController();
    const { signal } = controller;
    function progress(count: number) {
      if (!signal.aborted) setBatch({ kind: "pending", count });
    }
    void import("./cohort")
      .then(async ({ reviewCohort, replayForwarding, MAX_COHORT_FILES }) => {
        if (signal.aborted) return;
        if (files.length > MAX_COHORT_FILES) {
          setBatch({ kind: "error", reason: "limit" });
          return;
        }
        const rows: import("./cohort").CohortRow[] = checked
          ? await replayForwarding(files, checked, progress, signal)
          : [];
        if (!checked) {
          await reviewCohort(
            files,
            (row) => {
              rows[row.index] = row;
              progress(row.index + 1);
            },
            signal,
          );
        }
        if (!signal.aborted) {
          desk.set({ rows });
          setBatch({ kind: "ready" });
        }
      })
      .catch(() => {
        if (!signal.aborted) setBatch({ kind: "error", reason: "error" });
      });
    return () => controller.abort();
  }, [files, multi, checked, queued]);

  useEffect(() => {
    if (index === null) {
      if (previous.current !== null) {
        panel.current
          ?.querySelector<HTMLButtonElement>('[data-file-index="' + previous.current + '"]')
          ?.focus();
      }
      return;
    }
    let active = true;
    void readEvidence(files[index]!).then(
      (result) => {
        if (active) setReview(result);
      },
      () => {
        if (active) setReview("invalid");
      },
    );
    return () => {
      active = false;
    };
  }, [files, index]);
  const book = useMemo(
    () => (checked && !queued ? gradebook(checked, through) : null),
    [checked, through, queued],
  );
  const back = () => {
    if (!canLeave()) return;
    previous.current = index;
    setNote();
    desk.set({ index: null });
    setReview(undefined);
  };
  const pending = index !== null ? !review : batch.kind === "pending";
  return (
    <div ref={panel}>
      <div className="cs-review-heading">
        {multi && index === null && checked && (
          <>
            <label>
              {w("through")}
              <select
                value={through}
                onChange={(e) => {
                  changeAssignment(e.currentTarget.value as Assignment);
                }}
              >
                {stages.map((key, i) => (
                  <option key={key} value={key}>
                    {i + 1} · {stageName(key, locale)}
                  </option>
                ))}
                <option value="forwarding">{forwardingLabel(locale)}</option>
              </select>
            </label>
            {book && (
              <button className="btn" onClick={() => download(book)}>
                <I.download aria-hidden />
                {w("csv")}
              </button>
            )}
          </>
        )}
        <button
          className="btn"
          onClick={() => {
            if (queued) changeAssignment(hardwareThrough);
            else if (canLeave()) reset();
          }}
        >
          <I.x aria-hidden />
          {pending ? w("cancel") : queued ? w("back") : close}
        </button>
      </div>
      {pending && (
        <div className="cs-review-progress" role="status">
          {w(queued ? "replay" : "progress")}{" "}
          {multi && index === null && batch.kind === "pending" && (
            <>
              <progress
                aria-label={w(queued ? "replay" : "progress")}
                value={batch.count}
                max={total}
              />
              {batch.count}/{total}
            </>
          )}
        </div>
      )}
      {batch.kind === "error" && <p role="alert">{w(batch.reason)}</p>}
      {book && index === null && (
        <ClassTable
          {...{ locale, book, filter }}
          setFilter={(filter) => desk.set({ filter })}
          open={(index) => desk.set({ index })}
        />
      )}
      {review === "invalid" && (
        <>
          <p role="alert">{invalid}</p>
          {multi && (
            <button className="btn" onClick={back}>
              {w("back")}
            </button>
          )}
        </>
      )}
      {index !== null && review && review !== "invalid" && (
        <Submission
          key={index}
          {...{ locale, review }}
          through={multi ? through : undefined}
          forwarding={forward ? checked?.[index]?.forwarding : undefined}
          fileName={files[index]!.name}
          index={multi ? index : undefined}
          back={multi ? back : undefined}
        />
      )}
    </div>
  );
}

function download(book: Gradebook) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([gradebookCSV(book)], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "bitloom-through-" + book.through + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

const groups = ["all", "passed", "failed", "missing", "invalid", "warnings", "responses"] as const;

function ClassTable({
  book,
  locale,
  filter,
  setFilter,
  open,
}: {
  book: Gradebook;
  locale: Locale;
  filter: Selection;
  setFilter: (filter: Selection) => void;
  open: (index: number) => void;
}) {
  const w = reviewWords(locale);
  const forward = book.through === "forwarding";
  const criteria = forwardWords(locale).criteria;
  const criterionName = (key: Criterion) =>
    !forward && isStage(key)
      ? stageName(key, locale)
      : criteria[FORWARD_CRITERIA.findIndex((test) => test.id === key)];
  const points = w(forward ? "autoPoints" : "points");
  const groupName = (key: (typeof groups)[number]) =>
    w(forward && key === "missing" ? "missingLab" : key);
  const count = (key: Selection) => book.counts.get(key) ?? 0;
  const rows = book.entries.filter((row) => matches(row, filter));
  const issues = book.assigned.filter((key) => count(key) > 0);
  const labs = book.entries.filter((row) => Array.isArray(row.forwarding));
  return (
    <div className="cs-class-review">
      <p>{w(forward ? "forwardScope" : "scope")}</p>
      {!forward && book.entries.some((row) => row.forwarding) && (
        <p>
          <b>{w("found")}</b>
        </p>
      )}
      {forward && labs.length > 0 && (
        <details data-forward-totals="">
          <summary>{w("totals")}</summary>
          <dl>
            {FORWARD_CRITERIA.map((item, i) => {
              const passed = labs.filter((row) => row.outcomes[i] === "passed").length;
              return (
                <div key={item.id}>
                  <dt>{criteria[i]}</dt>
                  <dd>
                    <progress aria-label={criteria[i]} value={passed} max={labs.length} />
                    {passed} / {labs.length}
                  </dd>
                </div>
              );
            })}
          </dl>
        </details>
      )}
      <div className="cs-review-summary">
        {groups.slice(0, 5).map((key) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            disabled={!count(key)}
          >
            <b>{count(key)}</b>
            {groupName(key)}
          </button>
        ))}
      </div>
      <div className="cs-review-heading">
        <label>
          {w("filter")}
          <select value={filter} onChange={(e) => setFilter(e.currentTarget.value as Selection)}>
            {groups.map((key) => (
              <option key={key} value={key} disabled={!count(key)}>
                {groupName(key)} · {count(key)}
              </option>
            ))}
            {issues.length > 0 && (
              <optgroup label={w("first")}>
                {issues.map((key) => (
                  <option value={key} key={key}>
                    {criterionName(key)} · {count(key)}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
        <span role="status">
          {w("files")} · {rows.length} / {book.entries.length}
        </span>
      </div>
      <div className="cs-review-table" role="region" aria-label={w("files")} tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">{w("files")}</th>
              <th scope="col">{points}</th>
              <th scope="col">{w("first")}</th>
              <th scope="col">{w("warnings")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.index} data-outcome={row.group}>
                <th scope="row">
                  {row.error ? (
                    <span>
                      #{row.index + 1} · <bdi>{row.fileName}</bdi>
                    </span>
                  ) : (
                    <button data-file-index={row.index} onClick={() => open(row.index)}>
                      #{row.index + 1} · <bdi>{row.fileName}</bdi>
                      {row.hasResponse && <small>{w("response")}</small>}
                    </button>
                  )}
                </th>
                <td data-label={points}>
                  {row.score === undefined ? "—" : row.score + " / " + book.assigned.length}
                </td>
                <td data-label={w("first")}>
                  {row.error
                    ? w(row.error)
                    : row.issue
                      ? criterionName(row.issue) + " · " + groupName(row.group)
                      : row.group === "missing"
                        ? groupName("missing")
                        : "✓ " + w("passed")}
                </td>
                <td data-label={w("warnings")}>
                  {row.warnings.map((key) => w(key)).join(" · ") || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
