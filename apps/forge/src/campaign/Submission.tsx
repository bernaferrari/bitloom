import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Locale } from "../i18n";
import { loadProject } from "../state/editor";
import { uid } from "../state/store";
import { I } from "../ui/icons";
import { stages, stageName, type Feedback, type Stage } from "./path";
import { firmware, instruction } from "./checks";
import { desk, setNote } from "./reviewSession";
import { FEEDBACK_LIMIT } from "./feedback";
import { downloadEvidence, type reviewEvidence } from "./record";
import { stageStatus } from "./rubric";
import { language } from "./words";
import { reviewWords } from "./reviewWords";
import { feedbackName, type Assignment } from "./gradebook";
import { forwardWords } from "./forwardWords";
import { forwardingLabel } from "./forwarding";

const InspectStage = lazy(() => import("./InspectStage"));
const ProcessorReview = lazy(() => import("./ProcessorReview"));

const labels = {
  en: [
    "Prediction",
    "Explanation",
    "Hints",
    "Program trace",
    "Open a copy in the editor",
    "Simulator version differs",
    "Draft differs from ROM",
    "First mismatch",
  ],
  pt: [
    "Previsão",
    "Explicação",
    "Dicas",
    "Execução",
    "Abrir uma cópia no editor",
    "Versão do simulador diferente",
    "Rascunho diferente da ROM",
    "Primeiro erro",
  ],
  fr: [
    "Prédiction",
    "Explication",
    "Indices",
    "Trace du programme",
    "Ouvrir une copie dans l’éditeur",
    "Version du simulateur différente",
    "Brouillon différent de la ROM",
    "Premier écart",
  ],
  hi: [
    "अनुमान",
    "व्याख्या",
    "संकेत",
    "प्रोग्राम ट्रेस",
    "एडिटर में कॉपी खोलें",
    "सिम्युलेटर का संस्करण अलग है",
    "मसौदा ROM से अलग है",
    "पहली त्रुटि",
  ],
  "zh-CN": [
    "预测",
    "解释",
    "提示",
    "程序轨迹",
    "在编辑器中打开副本",
    "模拟器版本不同",
    "草稿与 ROM 不同",
    "首个不符项",
  ],
  "zh-TW": [
    "預測",
    "說明",
    "提示",
    "程式軌跡",
    "在編輯器中開啟副本",
    "模擬器版本不同",
    "草稿與 ROM 不同",
    "首個不符項",
  ],
} as const;

type Props = {
  review: ReturnType<typeof reviewEvidence>;
  fileName: string;
  index?: number;
  locale: Locale;
  back?: () => void;
  through?: Assignment;
  forwarding?: "available" | boolean[];
};
export function Submission({ review, fileName, index, locale, back, through, forwarding }: Props) {
  const [prediction, explanation, hints, trace, copy, version, draft, mismatch] = labels[locale];
  const journal = review.project.computerPath;
  const program = review.checks.get("computer");
  const w = reviewWords(locale);
  const heading = useRef<HTMLHeadingElement>(null);
  const targets: Feedback["target"][] = [...review.checks.keys()];
  if (journal.processor) targets.push("processor");
  if (journal.processor?.forwarding) targets.push("forwarding");
  const advanced = through === "forwarding" || (!through && !!journal.processor?.forwarding);
  const assigned =
    through && through !== "forwarding"
      ? stages.slice(0, stages.indexOf(through) + 1).filter((key) => review.checks.has(key))
      : stages.filter((key) => review.checks.has(key));
  const first = assigned.find(
    (key) => stageStatus(key, review.checks.get(key), review.draft) === "failed",
  );
  const advancedTarget =
    advanced && journal.processor
      ? journal.processor.forwarding
        ? "forwarding"
        : "processor"
      : undefined;
  const [target, setTarget] = useState<Feedback["target"]>(
    desk.get().note?.target ??
      advancedTarget ??
      first ??
      (through ? assigned.at(-1) : undefined) ??
      (journal.processor ? "processor" : journal.current),
  );
  const [inspecting, setInspecting] = useState<Stage>();
  const [comment, setComment] = useState(desk.get().note?.comment ?? "");
  const [sent, setSent] = useState(false);
  const name = feedbackName(fileName, index);
  const targetName = (key: Feedback["target"]) =>
    key === "processor"
      ? "RV32I"
      : key === "forwarding"
        ? forwardingLabel(locale)
        : stageName(key, locale);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  function give() {
    downloadEvidence(
      {
        ...review.project,
        computerPath: { ...journal, feedback: { target, comment: comment.trim(), response: "" } },
      },
      name,
    );
    setNote();
    setSent(true);
  }
  const intro = (
    <>
      {review.draft && <p role="alert">{draft}</p>}
      <p>
        <b>{prediction} · 1 + 1</b> {journal.prediction ?? "—"}
      </p>
      {review.checks.has("half") && (
        <div className="cs-review-reply">
          <b>{language(locale)("halfQuestion")}</b>
          <p dir="auto">{journal.halfExplanation || "—"}</p>
        </div>
      )}
      {review.checks.has("alu") && (
        <p>
          <b>{explanation} · 7 + 1</b> {journal.flag ?? "—"} {journal.explanation}
        </p>
      )}
      <ol>
        {[...review.checks].map(([key, check]) => {
          const first = check.rows[check.first];
          const failed = first?.mismatch;
          return (
            <li key={key}>
              <button
                className="cs-review-stage"
                aria-expanded={inspecting === key}
                onClick={() => setInspecting(inspecting === key ? undefined : key)}
              >
                <I.chevron aria-hidden />
                {stageName(key, locale)}
              </button>
              <code>
                {stageStatus(key, check, review.draft) === "passed" ? "✓" : "×"} {check.right}/
                {check.rows.length}
              </code>
              <span>
                {hints} · {journal.hints[key] ?? 0}
              </span>
              {failed && first && (
                <samp>
                  {mismatch} #{check.first + 1} ·{" "}
                  {Object.entries(first.set)
                    .map(([k, v]) => k + "=" + v)
                    .join(" ")}{" "}
                  · {failed.label} {failed.actual} → {failed.expected}
                </samp>
              )}
              {check.diagnostic && <samp>{check.diagnostic}</samp>}
              {inspecting === key && (
                <Suspense fallback={<samp aria-busy="true">…</samp>}>
                  <InspectStage id={key} check={check} project={review.project} locale={locale} />
                </Suspense>
              )}
            </li>
          );
        })}
      </ol>
      {program && (
        <details open>
          <summary>{trace}</summary>
          {review.draft ? (
            <>
              <b>{draft}</b>
              <pre>{journal.program}</pre>
              <b>ROM</b>
              <pre>
                {firmware(review.project)
                  .split(" ")
                  .map((word) => instruction(parseInt(word, 16)))
                  .join("\n")}
              </pre>
            </>
          ) : (
            <pre>{journal.program}</pre>
          )}
          <output>{program.rows.map((row) => row.got.Value ?? "X").join(" → ")}</output>
        </details>
      )}
    </>
  );
  return (
    <article data-student-review="">
      <header className="cs-review-heading">
        <h3 ref={heading} tabIndex={-1}>
          {index !== undefined && "#" + (index + 1) + " · "}
          <bdi>{fileName}</bdi>
        </h3>
        {back && (
          <button className="btn" onClick={back}>
            <I.arrowLeft aria-hidden />
            {w("back")}
          </button>
        )}
      </header>
      {through && (
        <p>
          <b>{w("through")}</b> · {targetName(through)}
        </p>
      )}
      {journal.feedback && (
        <div className="cs-review-reply" data-review-feedback="">
          <b>
            {w("note")} · {targetName(journal.feedback.target)}
          </b>
          <p>{journal.feedback.comment}</p>
          <b>{w("response")}</b>
          <p>{journal.feedback.response || "—"}</p>
        </div>
      )}
      {!review.sameEngine && <p role="alert">{version}</p>}
      {through === "forwarding" &&
        (Array.isArray(forwarding) ? (
          <section data-forward-grade="">
            <h4>
              {w("autoPoints")} · {forwarding.filter(Boolean).length} / {forwarding.length}
            </h4>
            <dl>
              {forwardWords(locale).criteria.map((label, i) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd data-pass={forwarding[i]}>
                    {forwarding[i] ? "✓ " + w("passed") : "× " + w("failed")}
                  </dd>
                </div>
              ))}
            </dl>
            <p>{w("forwardScope")}</p>
          </section>
        ) : (
          <p>{w("missingLab")}</p>
        ))}
      {advanced ? (
        <details>
          <summary>{w("introChecks")}</summary>
          {intro}
        </details>
      ) : (
        intro
      )}
      {journal.processor && review.advisory && (
        <Suspense fallback={<p aria-busy="true">RV32I…</p>}>
          <ProcessorReview
            project={review.project}
            lab={journal.processor}
            locale={locale}
            check={review.advisory.adder32}
          />
        </Suspense>
      )}
      <section className="cs-review-note" aria-label={w("note")}>
        <h3>{w("note")}</h3>
        <label>
          {w("target")}
          <select
            value={target}
            onChange={(e) => {
              const next = e.currentTarget.value as Feedback["target"];
              setTarget(next);
              setNote({ target: next, comment });
              setSent(false);
            }}
          >
            {targets.map((key) => (
              <option key={key} value={key}>
                {targetName(key)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {w("comment")}
          <textarea
            rows={3}
            dir="auto"
            value={comment}
            maxLength={FEEDBACK_LIMIT}
            onChange={(e) => {
              setComment(e.currentTarget.value);
              setNote({ target, comment: e.currentTarget.value });
              setSent(false);
            }}
          />
        </label>
        <p>{w("privacy")}</p>
        <button className="btn primary" disabled={!comment.trim()} onClick={give}>
          <I.download aria-hidden />
          {w("give")}
        </button>
        <p role="status">
          {sent ? w("ready") + " · " + name : comment.trim() ? w("temporary") : ""}
        </p>
      </section>
      <button
        className="btn"
        onClick={() => {
          const { computerPath: _journal, ...project } = review.project;
          loadProject({
            ...project,
            name: stageName(journal.current, locale),
            id: uid("p_"),
            updatedAt: Date.now(),
          });
        }}
      >
        <I.schematic />
        {copy}
      </button>
    </article>
  );
}
