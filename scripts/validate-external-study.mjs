#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const input = process.argv[2] ?? join(root, "test-vectors/external-study.empty.json");
const schema = JSON.parse(
  readFileSync(join(root, "test-vectors/external-study.schema.json"), "utf8"),
);
const data = JSON.parse(readFileSync(input, "utf8"));
const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
if (!validate(data)) {
  console.error("External study artifact validation failed:");
  for (const error of validate.errors ?? [])
    console.error(`  - ${error.instancePath || "/"} ${error.message}`);
  process.exit(1);
}
const errors = [];
const participantIds = new Set();
for (const participant of data.participants) {
  if (participantIds.has(participant.participantId))
    errors.push(`duplicate participant ${participant.participantId}`);
  participantIds.add(participant.participantId);
  if (participant.withdrawn && !participant.withdrawalReason)
    errors.push(`${participant.participantId}: withdrawalReason is required when withdrawn`);
}
const sessionIds = new Set();
for (const session of data.sessions) {
  if (sessionIds.has(session.sessionId)) errors.push(`duplicate session ${session.sessionId}`);
  sessionIds.add(session.sessionId);
  if (!participantIds.has(session.participantId))
    errors.push(`${session.sessionId}: unknown participant`);
}
for (const task of data.tasks)
  if (!sessionIds.has(task.sessionId)) errors.push(`${task.taskId}: unknown session`);
for (const response of data.sus)
  if (!sessionIds.has(response.sessionId))
    errors.push(`SUS response: unknown session ${response.sessionId}`);
for (const response of data.transfer)
  if (!participantIds.has(response.participantId))
    errors.push(`transfer: unknown participant ${response.participantId}`);
for (const event of data.adverseEvents)
  if (!sessionIds.has(event.sessionId))
    errors.push(`adverse event: unknown session ${event.sessionId}`);
if (errors.length > 0) {
  console.error("External study artifact semantic validation failed:");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(
  `OK: external study artifact schema v1 (${data.participants.length} participants, ${data.sessions.length} sessions)`,
);
