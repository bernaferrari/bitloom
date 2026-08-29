import { readServerEnvironment } from "./config.js";
import { createServerRuntime } from "./runtime.js";

const [command, first, second] = process.argv.slice(2);
if (
  (command !== "issue-session" || !first || !second) &&
  (command !== "issue-identity" || !first || second)
) {
  throw new Error("usage: pnpm admin issue-session <room-id> <user-id> | issue-identity <user-id>");
}
const config = readServerEnvironment();
const { server, access, signedIdentities } = await createServerRuntime(config);
try {
  const token =
    command === "issue-identity"
      ? signedIdentities.issue(first!)
      : await access.issueSessionCredential(first!, second!, 15 * 60 * 1_000);
  process.stdout.write(`${token}\n`);
} finally {
  await server.destroy();
}
