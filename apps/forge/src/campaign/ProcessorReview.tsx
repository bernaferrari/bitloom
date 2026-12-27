import { lazy, Suspense, useMemo } from "react";
import type { Locale } from "../i18n";
import type { PathProject } from "./path";
import { type ProcessorLab, buildWide } from "./wide";
import { Summary, Trace } from "./ProcessorTrace";
import { useExperiment } from "./useExperiment";
import { processorWords } from "./processorWords";
import "./processor.css";

const ForwardLabView = lazy(() => import("./ForwardLabView"));

export default function ProcessorReview({
  project,
  lab,
  locale,
  check,
}: {
  project: PathProject;
  lab: ProcessorLab;
  locale: Locale;
  check: { pass: boolean; passed: number; total: number };
}) {
  const wide = useMemo(() => buildWide(project, lab.chain), [project, lab]);
  const w = processorWords(locale);
  const { report, busy, run, cancel, failed } = useExperiment(wide, lab.source);
  return (
    <section className="cs-processor cs-rv-review">
      {lab.forwarding && (
        <Suspense fallback={<p role="status">{w.running}</p>}>
          <ForwardLabView wide={wide} locale={locale} lab={lab.forwarding} ready={check.pass} />
        </Suspense>
      )}
      <h3>RV32I · {w.lab}</h3>
      <p data-good={check.pass}>
        ADD32 · {check.passed}/{check.total} {w.vectors}
      </p>
      <p>
        {w.prediction} · {lab.prediction === "same" ? w.same : (lab.prediction ?? "—")}
      </p>
      <pre tabIndex={0}>{lab.source}</pre>
      <p>{lab.explanation || w.noResponse}</p>
      <button className="btn" onClick={busy ? cancel : run} disabled={!check.pass}>
        {busy ? w.cancel : w.replay}
      </button>
      {failed && <p role="alert">{w.error}</p>}
      {report && <Summary report={report} w={w} />}
      {report?.passed && <Trace report={report} w={w} />}
    </section>
  );
}
