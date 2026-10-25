import { createServer } from "node:http";
import { createApp } from "./app.js";
import { configFromEnv } from "./config.js";
import { loadGrader } from "./grader.js";

const config = configFromEnv();
const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? "0.0.0.0";

const { grader, source } = await loadGrader();
console.log(`[forge-server] classroom grading: ${grader ? source : "none (submissions are unverified)"}`);
const app = await createApp(config, { grader });
const server = createServer(app.handler);
// Slow-loris protection: bodies are small, so nobody needs long to send one.
server.requestTimeout = 30_000;
server.headersTimeout = 10_000;
server.keepAliveTimeout = 5_000;
server.listen(port, host, () => {
  const addr = server.address();
  const bound = typeof addr === "object" && addr ? addr.port : port;
  console.log(
    `[forge-server] listening on http://${host}:${bound} (data: ${config.dataDir}, cors: ${config.corsOrigins === "*" ? "*" : config.corsOrigins.join(",")})`,
  );
});

let stopping = false;
async function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`[forge-server] ${signal}: draining`);
  server.close();
  server.closeIdleConnections();
  await app.close();
  process.exit(0);
}
process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
