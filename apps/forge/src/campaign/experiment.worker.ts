import { runComparison } from "./experiment";
import { runForwardLab } from "./forwardAssessment";
import type { ExperimentRequest } from "./useExperiment";

self.onmessage = ({ data }: MessageEvent<ExperimentRequest>) => {
  const { wide, source, choices } = data;
  self.postMessage(
    choices ? runForwardLab(wide, { choices, source }) : runComparison(wide, source),
  );
};
