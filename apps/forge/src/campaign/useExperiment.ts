import { useEffect, useRef, useState } from "react";
import type { Project } from "../model/types";
import type { Comparison } from "./experiment";
import type { ForwardChoice } from "./forwarding";
import type { ForwardReport } from "./forwardAssessment";
import ExperimentWorker from "./experiment.worker?worker&inline";

export type ExperimentRequest = { wide: Project; source: string; choices?: ForwardChoice[] };
type Run<T> = {
  report: T | undefined;
  busy: boolean;
  failed: boolean;
  run(): void;
  cancel(): void;
};

// Explanations and predictions do not invalidate a simulation. Every change to
// the hardware or executable input retires the previous run, even mid-flight.
export function useExperiment(wide: Project, source: string): Run<Comparison>;
export function useExperiment(
  wide: Project,
  source: string,
  choices: ForwardChoice[],
): Run<ForwardReport>;
export function useExperiment(wide: Project, source: string, choices?: ForwardChoice[]) {
  const [report, setReport] = useState<Comparison | ForwardReport>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const active = useRef<Worker | null>(null);
  function cancel() {
    active.current?.terminate();
    active.current = null;
    setBusy(false);
  }
  useEffect(() => {
    setReport(undefined);
    setBusy(false);
    setFailed(false);
    return () => {
      active.current?.terminate();
      active.current = null;
    };
  }, [wide, source, choices]);
  function run() {
    cancel();
    setReport(undefined);
    setFailed(false);
    setBusy(true);
    try {
      const worker = new ExperimentWorker();
      active.current = worker;
      worker.onmessage = ({ data }: MessageEvent<Comparison | ForwardReport>) => {
        if (active.current !== worker) return;
        cancel();
        setReport(data);
      };
      worker.onerror = worker.onmessageerror = () => {
        if (active.current !== worker) return;
        cancel();
        setFailed(true);
      };
      worker.postMessage({ wide, source, choices } satisfies ExperimentRequest);
    } catch {
      cancel();
      setFailed(true);
    }
  }
  return { run, cancel, busy, failed, report };
}
