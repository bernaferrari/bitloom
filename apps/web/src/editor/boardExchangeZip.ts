import { createBoardExchangeZipBytes, type BoardExchangeFile } from "@signal-foundry/project-model";
export type { BoardExchangeFile } from "@signal-foundry/project-model";
const encoder = new TextEncoder();
/** Browser download adapter; archive construction remains shared and platform independent. */
export function createBoardExchangeZip(files: readonly BoardExchangeFile[]): Blob {
  return new Blob([createBoardExchangeZipBytes(files, encoder)], { type: "application/zip" });
}
