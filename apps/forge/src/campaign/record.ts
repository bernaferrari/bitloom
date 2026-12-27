import { loadStored } from "../state/storage";
import { newPath } from "./hardware";
import { isPathProject, PATH_ID, type PathProject } from "./path";
import { evidence, MAX_EVIDENCE_BYTES, reviewEvidence } from "./evidence";

export { evidence, reviewEvidence };

export function readPath() {
  const p = loadStored(PATH_ID);
  return isPathProject(p) ? p : newPath();
}

export function downloadEvidence(p: PathProject, name = "my-computer.bitloom.json") {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(evidence(p), null, 2)], { type: "application/json" }),
  );
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export async function readEvidence(file: File) {
  if (file.size > MAX_EVIDENCE_BYTES) throw Error("size");
  const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
  return reviewEvidence(text);
}
