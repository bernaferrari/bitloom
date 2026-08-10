import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { FileDocumentStore } from "./documentStore";

const directories: string[] = [];

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

describe("FileDocumentStore", () => {
  it("round-trips identical Yjs binary across store instances", async () => {
    const directory = await mkdtemp(join(tmpdir(), "signal-foundry-collab-"));
    directories.push(directory);
    const binary = Uint8Array.of(0, 255, 17, 84, 0, 9);
    await new FileDocumentStore(directory).write("room/../unsafe", binary);
    const afterRestart = await new FileDocumentStore(directory).read("room/../unsafe");
    expect(afterRestart).toEqual(binary);
  });
});
