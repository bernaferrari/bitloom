import { readServerEnvironment } from "./config.js";
import { createServerRuntime } from "./runtime.js";

const config = readServerEnvironment();
const { server } = await createServerRuntime(config);
await server.listen();
process.stdout.write(`Signal Foundry collaboration server listening on ${server.webSocketURL}\n`);
process.stdout.write(`collaboration auth mode: ${config.authMode}\n`);

let stopping = false;
const stop = async () => {
  if (stopping) return;
  stopping = true;
  await server.destroy();
};
process.once("SIGINT", () => void stop());
process.once("SIGQUIT", () => void stop());
process.once("SIGTERM", () => void stop());
