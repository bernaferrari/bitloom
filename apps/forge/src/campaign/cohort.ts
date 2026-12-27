import CohortWorker from "./cohort.worker?worker&inline";
import { MAX_EVIDENCE_BYTES } from "./evidence";
import type { StageStatus } from "./rubric";

export const MAX_COHORT_FILES = 200;

export interface CohortRow {
  index: number;
  fileName: string;
  digest: string | null;
  error: "invalid" | "size" | "unreadable" | null;
  /** In curriculum order. An invalid export has no outcomes, even if it claims a score. */
  outcomes: StageStatus[];
  submittedEngine: string | null;
  sameEngine: boolean;
  draft: boolean;
  adder: "pass" | "fail" | "absent";
  hasResponse: boolean;
  /** Only the class reviewer can request a replay. No source or author prose crosses this boundary. */
  forwarding?: "available" | boolean[];
  /** A file may become inaccessible between passes. Preserve its earlier hardware grade. */
  forwardingError?: NonNullable<CohortRow["error"]>;
}

export type CohortRequest = { index: number; fileName: string; forwarding?: boolean } & (
  | { bytes: ArrayBuffer }
  | { error: "size" | "unreadable" }
);

// Safari cannot always open a cloned File from a blob worker on file://.
// Read one bounded file asynchronously, then transfer ownership of its bytes.
async function prepare(file: File, index: number): Promise<CohortRequest> {
  const info = { index, fileName: file.name };
  if (file.size > MAX_EVIDENCE_BYTES) return { ...info, error: "size" };
  try {
    return { ...info, bytes: await file.arrayBuffer() };
  } catch {
    return { ...info, error: "unreadable" };
  }
}

/** One file in flight at a time. Keep simulation traces inside the worker and
 * terminate even in the middle of a synchronous simulation when cancelled. */
export async function reviewCohort(
  files: File[],
  onResult: (row: CohortRow) => void,
  signal: AbortSignal,
  mode: "computer" | "forwarding" = "computer",
): Promise<void> {
  signal.throwIfAborted();
  if (files.length > MAX_COHORT_FILES) throw new RangeError("Too many computer exports");
  if (!files.length) return;

  const worker = new CohortWorker();
  let abort: () => void;
  try {
    await new Promise<void>((resolve, reject) => {
      abort = () => reject(signal.reason);
      signal.addEventListener("abort", abort, { once: true });
      worker.onerror = worker.onmessageerror = () => reject(new Error("Cohort worker failed"));
      const send = (index: number) => {
        prepare(files[index]!, index)
          .then((request) => {
            if (!signal.aborted)
              worker.postMessage(
                { ...request, forwarding: mode === "forwarding" },
                "bytes" in request ? [request.bytes] : [],
              );
          })
          .catch(reject);
      };
      worker.onmessage = ({ data }: MessageEvent<CohortRow>) => {
        if (signal.aborted) return;
        try {
          onResult(data);
          if (signal.aborted) return;
          if (data.index + 1 < files.length) send(data.index + 1);
          else resolve();
        } catch (error) {
          reject(error);
        }
      };
      send(0);
    });
  } finally {
    signal.removeEventListener("abort", abort!);
    worker.terminate();
  }
}

// Reuse the first pass for missing and malformed files. Keep the original
// row numbers even if identical filenames flank a skipped file.
export async function replayForwarding(
  files: File[],
  rows: CohortRow[],
  onProgress: (count: number) => void,
  signal: AbortSignal,
): Promise<CohortRow[]> {
  const results = rows.slice();
  const queued = rows.filter((row) => row.forwarding === "available");
  await reviewCohort(
    queued.map((row) => files[row.index]!),
    (row) => {
      const original = queued[row.index]!;
      const changed = original.digest && row.digest && original.digest !== row.digest;
      const error = row.error ?? (changed ? "unreadable" : undefined);
      results[original.index] = {
        ...original,
        forwarding: error ? undefined : row.forwarding,
        forwardingError: error,
      };
      onProgress(row.index + 1);
    },
    signal,
    "forwarding",
  );
  return results;
}
