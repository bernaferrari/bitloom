export const DESKTOP_RELEASE_FORMAT = 1;
export const PROJECT_SCHEMA_GATE = "project-model-v1";

export type DesktopReleaseFile = Readonly<{
  path: string;
  bytes: number;
  sha256: string;
}>;

export type DesktopReleaseManifest = Readonly<{
  format: number;
  product: "signal-foundry";
  version: string;
  commit: string;
  schemaGate: typeof PROJECT_SCHEMA_GATE;
  files: readonly DesktopReleaseFile[];
}>;

export type ReleaseDecision = Readonly<{
  action: "apply" | "reject";
  reason: "compatible" | "invalid-manifest" | "project-schema-incompatible" | "same-version";
}>;

const VERSION = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
const SHA256 = /^[a-f0-9]{64}$/;

export function validateReleaseManifest(value: unknown): value is DesktopReleaseManifest {
  if (!value || typeof value !== "object") return false;
  const manifest = value as Partial<DesktopReleaseManifest>;
  if (
    manifest.format !== DESKTOP_RELEASE_FORMAT ||
    manifest.product !== "signal-foundry" ||
    typeof manifest.version !== "string" ||
    !VERSION.test(manifest.version) ||
    typeof manifest.commit !== "string" ||
    manifest.commit.length === 0 ||
    manifest.schemaGate !== PROJECT_SCHEMA_GATE ||
    !Array.isArray(manifest.files) ||
    manifest.files.length === 0
  )
    return false;
  const paths = new Set<string>();
  return manifest.files.every((file) => {
    if (!file || typeof file !== "object") return false;
    const entry = file as Partial<DesktopReleaseFile>;
    if (
      typeof entry.path !== "string" ||
      entry.path.length === 0 ||
      entry.path.startsWith("/") ||
      paths.has(entry.path)
    )
      return false;
    if (
      typeof entry.bytes !== "number" ||
      !Number.isSafeInteger(entry.bytes) ||
      entry.bytes < 0 ||
      typeof entry.sha256 !== "string" ||
      !SHA256.test(entry.sha256)
    )
      return false;
    paths.add(entry.path);
    return true;
  });
}

export function decideReleaseUpdate(
  current: DesktopReleaseManifest,
  candidate: unknown,
  projectSchemaVersion: number,
): ReleaseDecision {
  if (!validateReleaseManifest(current) || !validateReleaseManifest(candidate)) {
    return { action: "reject", reason: "invalid-manifest" };
  }
  if (candidate.version === current.version && candidate.commit === current.commit) {
    return { action: "reject", reason: "same-version" };
  }
  const expectedSchema = Number(candidate.schemaGate.replace("project-model-v", ""));
  if (!Number.isSafeInteger(projectSchemaVersion) || projectSchemaVersion !== expectedSchema) {
    return { action: "reject", reason: "project-schema-incompatible" };
  }
  return { action: "apply", reason: "compatible" };
}

export function selectRollbackManifest(
  current: DesktopReleaseManifest,
  candidates: readonly unknown[],
): DesktopReleaseManifest | null {
  const valid = candidates
    .filter(validateReleaseManifest)
    .filter((candidate) => candidate.version !== current.version);
  return valid.length ? valid[valid.length - 1]! : null;
}
