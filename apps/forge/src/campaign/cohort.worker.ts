import type { CohortRequest } from "./cohort";
import { checkCohortFile } from "./cohortCheck";

self.onmessage = async ({ data }: MessageEvent<CohortRequest>) => {
  self.postMessage(await checkCohortFile(data));
};
