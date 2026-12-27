import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { blind, matchRatings, report } from "./report";
import { validate } from "./protocol";

const [, , action, input, review] = process.argv;
if (!input || !review || (action !== "blind" && action !== "report")) {
  throw Error("Use review.mjs blind|report responses-folder private-review-folder");
}
const read = (dir: string, name: string) => JSON.parse(readFileSync(join(dir, name), "utf8"));
const write = (name: string, data: unknown) =>
  writeFileSync(join(review, name), JSON.stringify(data, null, 2) + "\n", {
    flag: "wx",
    mode: 0o600,
  });
const sessions = readdirSync(input)
  .filter((name) => name.endsWith(".json"))
  .map((name) => validate(read(input, name), name));
if (!sessions.length) throw Error("No session files");
if (action === "blind") {
  mkdirSync(review, { mode: 0o700 });
  const { key, cards } = blind(sessions);
  write("private-key.json", key);
  write("reviewer-a.json", cards);
  write("reviewer-b.json", cards);
  write("withdrawals.json", { editor: null, lesson: null, teacher: null });
  console.log("Only give each reviewer their individual packet. Keep the key and records private.");
} else {
  const ratings = matchRatings(
    sessions,
    read(review, "private-key.json"),
    read(review, "reviewer-a.json"),
    read(review, "reviewer-b.json"),
  );
  write("summary.json", report(sessions, ratings, read(review, "withdrawals.json")));
  console.log(
    "Wrote summary.json. Review missing, stopped and uncertain observations before interpretation.",
  );
}
