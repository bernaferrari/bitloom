import { timingSafeEqual } from "node:crypto";
import type { IncomingMessage } from "node:http";
import { hashOwner } from "./classStore.js";
import { hashDevice } from "./store.js";
import { HttpError } from "./validate.js";

/** Optional identity from an institution's authenticated reverse proxy.
 * Require a private proxy credential on every classroom request. Never fall
 * back to device IDs or teacher bearer keys on a managed deployment. */
export function schoolIdentity(req: IncomingMessage, proxyKey: string | undefined) {
  if (proxyKey === undefined) return null;
  const key = req.headers["x-forge-proxy-key"];
  const subject = req.headers["x-forge-subject"];
  const role = req.headers["x-forge-role"];
  if (
    typeof key !== "string" ||
    Buffer.byteLength(key) !== Buffer.byteLength(proxyKey) ||
    !timingSafeEqual(Buffer.from(key), Buffer.from(proxyKey)) ||
    typeof subject !== "string" ||
    !/^[!-~]{1,256}$/.test(subject) ||
    (role !== "teacher" && role !== "student")
  ) {
    throw new HttpError(401, "school_login_required", "Sign in through the school portal.");
  }
  return {
    teacher: role === "teacher",
    owner: hashOwner("school:" + subject),
    device: hashDevice("school:" + subject),
  };
}
