import { createHash } from "node:crypto";

/** Shared by the server and offline CLI. Serialize only frozen grading inputs,
 * always in this order. These content IDs detect drift, not authorship. */
export const REPLAY_FORMAT = "forge-classroom-replay-v1";
export const contentVersion = (value: unknown) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");

export function testVersion({
  spec,
  starter,
  locked,
}: {
  spec: unknown;
  starter: unknown;
  locked: unknown;
}) {
  return contentVersion({ spec, starter, locked });
}
