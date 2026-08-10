import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

export interface DurableDocumentStore {
  read(documentName: string): Promise<Uint8Array | null>;
  write(documentName: string, state: Uint8Array): Promise<void>;
}

export class FileDocumentStore implements DurableDocumentStore {
  constructor(private readonly directory: string) {}

  private path(documentName: string): string {
    const digest = createHash("sha256").update(documentName).digest("hex");
    return join(this.directory, `${digest}.yjs`);
  }

  async read(documentName: string): Promise<Uint8Array | null> {
    try {
      return new Uint8Array(await readFile(this.path(documentName)));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  async write(documentName: string, state: Uint8Array): Promise<void> {
    await mkdir(this.directory, { recursive: true });
    const destination = this.path(documentName);
    const temporary = `${destination}.${process.pid}.${randomUUID()}.tmp`;
    await writeFile(temporary, state);
    await rename(temporary, destination);
  }
}
