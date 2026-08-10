import { readServerEnvironment } from "./config.js";
import { createServerRuntime } from "./runtime.js";

const [command, roomId, userId] = process.argv.slice(2);
if (command !== "issue-session" || !roomId || !userId) {
  throw new Error("usage: pnpm admin issue-session <room-id> <user-id>");
}
const config = readServerEnvironment();
const { server, access } = await createServerRuntime(config);
try {
  process.stdout.write(`${await access.issueSessionCredential(roomId, userId, 15 * 60 * 1_000)}\n`);
} finally {
  await server.destroy();
}
